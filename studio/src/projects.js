import { useState, useRef, useEffect } from 'react'
import { NAME_LIMIT } from '../customize.mjs'
import { compile, name } from './model'
import { get, save, storageKey } from './storage'

export const uid = () => crypto.randomUUID?.() ?? crypto.getRandomValues(new Uint32Array(4)).join('-')
export const titleOf = (s) => s.options.name?.trim() || s.imported?.name || name(s.originalId || s.id)

export function availableTitle(source, records) {
  const taken = new Set(records.map((record) => record.title))
  let title = source
  for (let i = 1; taken.has(title); i++) {
    const suffix = i === 1 ? ' copy' : ' copy ' + i
    title = source.slice(0, NAME_LIMIT - suffix.length).trimEnd() + suffix
  }
  return title
}

function sameValues(a, b) {
  return (
    a === b || (Object.keys(a).length === Object.keys(b).length && Object.keys(a).every((k) => a[k] === b[k]))
  )
}

export function sameDesign(a, b) {
  return (
    a === b ||
    (a.id === b.id &&
      a.originalId === b.originalId &&
      a.imported === b.imported &&
      a.own === b.own &&
      sameValues(a.parts, b.parts) &&
      sameValues(a.options, b.options))
  )
}

function useCollection(key, notify) {
  const [values, set] = useState(() => get(key, []))
  useEffect(() => {
    function sync(event) {
      if (event.key === storageKey[key] || event.key === null) set(get(key, []))
    }
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [key])
  function toggle(id) {
    const current = get(key, values)
    const next = current.includes(id) ? current.filter((v) => v !== id) : [...current, id]
    set(next)
    if (!save(key, next)) notify('Favourite saved for this session only.')
  }
  return [values, set, toggle]
}

const revision = (record) => record?.revision ?? record?.time

export function useProjects(restored, notify) {
  const [drafts, setDrafts] = useCollection('drafts', notify)
  const [stars, , star] = useCollection('stars', notify)
  const [liked, , favFX] = useCollection('effects', notify)
  const saved = useRef(restored)
  const [savedStatus, report] = useState(restored ? 'Saved locally' : '')
  function openProject(id) {
    saved.current = drafts.find((entry) => entry.id === id)
    report(saved.current ? 'Saved locally' : '')
  }
  function store(s, id, advanced, copy = false) {
    const previous = copy ? null : saved.current
    if (previous?.id === id && sameDesign(s, previous.state)) {
      report('Saved locally')
      return previous
    }
    const records = get('drafts', drafts)
    const current = records.find((entry) => entry.id === id)
    const conflict = previous?.id === id && (!current || revision(current) !== revision(previous))
    if (conflict) id = uid()
    const source = titleOf(s)
    const title = conflict ? availableTitle(source, records) : source
    const state =
      title === s.options.name || (s.options.name === undefined && title === source)
        ? s
        : { ...s, options: { ...s.options, name: title } }
    const c = compile(state).c
    const record = {
      id,
      state,
      depth: advanced ? 'advanced' : 'simple',
      revision: uid(),
      time: Date.now(),
      colors: [c.canvas, c.surfaceRaised, c.accent, c.text],
      title,
    }
    const next = [record, ...records.filter((entry) => entry.id !== id)]
    if (!save('drafts', next)) {
      if (!copy) report('Unsaved')
      notify('Storage full. Back up your project before leaving.')
      return null
    }
    setDrafts(next)
    if (!copy) {
      saved.current = conflict ? record : { ...record, state: s }
      report('Saved locally')
      if (conflict) notify('This project changed in another tab. Your edits are saved separately.')
    }
    return record
  }
  function remove(record) {
    const records = get('drafts', drafts)
    const current = records.find((entry) => entry.id === record.id)
    if (current && revision(record) !== revision(current)) {
      setDrafts(records)
      notify('This project changed in another tab. Review it before deleting.')
      return false
    }
    const next = records.filter((entry) => entry.id !== record.id)
    if (!save('drafts', next)) {
      notify('Could not update projects.')
      return false
    }
    setDrafts(next)
    return true
  }
  return {
    drafts: drafts.filter((entry) => entry.state && name(entry.state.id) && Array.isArray(entry.colors)),
    stars,
    star,
    liked,
    favFX,
    savedStatus,
    report,
    openProject,
    store,
    remove,
  }
}
