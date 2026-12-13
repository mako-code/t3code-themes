import { useId, useLayoutEffect, useRef, useState } from 'react'
import { ChoiceMenu } from '../vendor/somnus.js'
import { Check, ChevronDown, ChevronRight, Search, Type, X } from 'lucide-react'
import { FONTS, fontStack } from '../customize.mjs'
import { Panel, ScrollArea } from './panels'
import { kit, palettes } from './model'

const readable = (text) => text[0].toUpperCase() + text.slice(1)
const fontChoices = [
  ['', 'Theme default'],
  ...Object.keys(FONTS).map((key) => [key, readable(key), { font: FONTS[key] }]),
]
const asPair = (item) => (Array.isArray(item) ? item : [item, item])

export const paletteOptions = kit.palettes.map((p) => [p.id, p.name, { detail: p.group, colours: p }])
export const shapeOptions = [
  ['', 'Original'],
  ...kit.shapes.map((part) => [
    part.id,
    palettes.get(part.id).name,
    { detail: part.kind + ' · ' + part.r[0] + ' px', radii: part.r },
  ]),
]
export const motionOptions = [
  ['', 'Original'],
  ...kit.feels.map((part) => [
    part.id,
    palettes.get(part.id).name,
    { detail: part.feel + ' · ' + part.ms + ' ms', motion: part },
  ]),
]

function MotionSample({ motion }) {
  const points = motion.pop
    .slice(7, -1)
    .split(',')
    .map((p, i, all) => {
      const [y, percent] = p.trim().split(/\s+/).map(parseFloat)
      return [i === 0 ? 0 : i === all.length - 1 ? 64 : percent * 0.64, 23 - y * 19].join(',')
    })
  return (
    <svg
      className="motionSample"
      aria-hidden="true"
      viewBox="-4 -2 72 30"
      width="72"
      height="30"
      style={{ '--duration': motion.ms + 'ms', '--spring': motion.pop }}
    >
      <path d="M0 23h64M0 4h64" stroke="currentColor" opacity=".18" />
      <polyline
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={points.join(' ')}
      />
      <g>
        <circle r="2.75" cx="64" cy="4" fill="currentColor" />
      </g>
    </svg>
  )
}

function Sample({ sample, mode }) {
  if (sample?.font)
    return (
      <span className="typeSample" aria-hidden="true" style={{ fontFamily: sample.font }}>
        Ag 123
      </span>
    )
  if (sample?.colours) {
    const swatches = sample.colours[mode || sample.colours.appearance]
    const stops = swatches.map((c, i) => c + ' ' + i * 20 + '% ' + (i + 1) * 20 + '%')
    return (
      <span
        aria-hidden="true"
        className="pickerColours"
        style={{ background: 'linear-gradient(90deg,' + stops.join(',') + ')' }}
      />
    )
  }
  if (sample?.motion) return <MotionSample motion={sample.motion} />
  if (sample?.radii)
    return (
      <span className="shapeSample" aria-hidden="true">
        {sample.radii.map((r, i) => (
          <i key={i} style={{ borderRadius: r * 0.5 }} />
        ))}
      </span>
    )
  return null
}

// Keep the active option in the accessibility tree even when the user flings the list.
const block = 20
function WindowedRows({ items, cursor, children }) {
  const space = useRef(null)
  const [page, setPage] = useState(Math.floor(cursor / block))
  const count = items.length
  useLayoutEffect(() => {
    const sheet = space.current
    const box = sheet.parentElement
    function update() {
      const stride = sheet.offsetHeight / count
      if (stride) setPage(Math.max(0, Math.floor(box.scrollTop / (block * stride))))
    }
    const observer = new ResizeObserver(update)
    observer.observe(sheet)
    box.addEventListener('scroll', update, { passive: true })
    return () => {
      box.removeEventListener('scroll', update)
      observer.disconnect()
    }
  }, [count])
  const first = Math.max(0, (page - 1) * block)
  const last = Math.min(count, (page + 2) * block)
  const rows = []
  for (let i = first; i < last; i++) rows.push(children(items[i], i))
  if (cursor < first && items[cursor]) rows.unshift(children(items[cursor], cursor))
  if (cursor >= last && items[cursor]) rows.push(children(items[cursor], cursor))
  return (
    <div ref={space} role="presentation" className="paletteRows" style={{ '--size': count }}>
      {rows}
    </div>
  )
}

function PickerList({ label, options, value, choose, fonts, mode, onCustom }) {
  const searchable = !fonts && options.length > 10
  const [query, filter] = useState('')
  const words = query.trim().toLowerCase().split(/\s+/)
  const items = query
    ? options.filter(([key, title, sample]) => {
        const term = [title, key, sample?.detail].join(' ').toLowerCase()
        return words.every((w) => term.includes(w))
      })
    : options
  const windowed = label === 'Palette' && items.length > 80
  const [cursor, move] = useState(() =>
    Math.max(
      0,
      items.findIndex(([key]) => key === value),
    ),
  )
  const list = useRef(null)
  const input = useRef(null)
  const prefix = useRef({ word: '', at: 0 })
  const id = useId()
  const active = items[cursor] ? id + '-' + cursor : undefined
  function search(next) {
    filter(next)
    move(0)
    list.current.scrollTop = 0
  }
  useLayoutEffect(() => {
    const box = list.current
    function reveal() {
      const row = document.getElementById(id + '-' + cursor)
      if (!row) return
      const edge = box.clientHeight > row.offsetHeight + 32 ? 12 : 0
      const top = row.offsetTop
      if (top < box.scrollTop + edge) box.scrollTop = top - edge
      else if (top + row.offsetHeight > box.scrollTop + box.clientHeight - edge) {
        box.scrollTop = top + row.offsetHeight + edge - box.clientHeight
      }
    }
    reveal()
    const resize = new ResizeObserver(reveal)
    resize.observe(box)
    return () => resize.disconnect()
  }, [cursor, query, id])
  function onKey(e) {
    if (e.nativeEvent.isComposing || e.ctrlKey || e.metaKey || e.altKey || !items.length) return
    const typing = e.target === input.current
    let next = cursor
    const across = !typing && getComputedStyle(list.current).display === 'grid'
    const step = across ? 2 : 1
    if (e.key === 'ArrowDown') next = Math.min(cursor + step, items.length - 1)
    else if (e.key === 'ArrowUp') next = Math.max(0, cursor - step)
    else if (across && e.key === 'ArrowRight') next = Math.min(cursor + 1, items.length - 1)
    else if (across && e.key === 'ArrowLeft') next = Math.max(cursor - 1, 0)
    else if (e.key === 'PageUp' || e.key === 'PageDown') {
      const row = document.getElementById(active)
      const rows = Math.max(1, Math.floor(list.current.clientHeight / row.offsetHeight) - 1)
      next = Math.max(0, Math.min(cursor + rows * step * (e.key === 'PageUp' ? -1 : 1), items.length - 1))
    } else if (!typing && e.key === 'Home') next = 0
    else if (!typing && e.key === 'End') next = items.length - 1
    else if ((e.key === 'Enter' || (!typing && e.key === ' ')) && items[cursor]) choose(items[cursor][0])
    else if (!typing && e.key.length === 1) {
      const now = performance.now()
      const word = (now - prefix.current.at > 650 ? '' : prefix.current.word) + e.key.toLowerCase()
      prefix.current = { word, at: now }
      const i = items.findIndex(([, title]) => title.toLowerCase().startsWith(word))
      if (i >= 0) next = i
    } else return
    e.preventDefault()
    move(next)
  }
  function renderOption([key, title, sample], i) {
    const current = value === key
    return (
      <button
        type="button"
        role="option"
        tabIndex={-1}
        aria-selected={current}
        key={key}
        aria-posinset={i + 1}
        aria-setsize={items.length}
        aria-describedby={sample?.detail ? id + '-detail-' + i : undefined}
        data-active={i === cursor || undefined}
        id={id + '-' + i}
        style={windowed ? { '--row': i } : undefined}
        onClick={() => choose(key)}
      >
        <span className="pickerLabel">
          {title}
          {sample?.detail && (
            <small id={id + '-detail-' + i} aria-hidden="true">
              {sample.detail}
            </small>
          )}
        </span>
        <Sample sample={sample} mode={mode} />
        <span className="pickerMark">{current && <Check size={17} strokeWidth={2.2} />}</span>
      </button>
    )
  }
  const hint =
    {
      Palette: 'Search ' + options.length + ' palettes',
      Family: 'Search families',
      Motion: 'Search theme, style or ms',
      Shape: 'Search by theme or shape',
      Component: 'Search components',
      'Layer target': 'Search targets',
      'Apply preset': 'Search presets',
    }[label] || 'Search options'
  const desktopSearch = searchable && matchMedia('(pointer: fine) and (min-width: 851px)').matches
  return (
    <>
      {searchable && (
        <div className="pickerFilter">
          <Search size={17} aria-hidden="true" />
          <input
            ref={input}
            role="combobox"
            aria-expanded="true"
            aria-controls={id}
            aria-activedescendant={active}
            aria-label={'Search ' + label.toLowerCase()}
            data-focus={desktopSearch ? '' : undefined}
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            autoCapitalize="none"
            inputMode="search"
            placeholder={hint}
            value={query}
            onChange={(e) => search(e.target.value)}
            onKeyDown={onKey}
          />
          {query && (
            <button
              type="button"
              className="modalIcon"
              aria-label="Clear search"
              onClick={() => {
                search('')
                input.current.focus({ preventScroll: true })
              }}
            >
              <X size={16} />
            </button>
          )}
        </div>
      )}
      <ScrollArea
        className="pickerList"
        ref={list}
        id={id}
        role="listbox"
        aria-label={label}
        data-focus={!desktopSearch ? '' : undefined}
        tabIndex={0}
        aria-activedescendant={active}
        onKeyDown={onKey}
      >
        {windowed ? (
          <WindowedRows key={query} items={items} cursor={cursor}>
            {renderOption}
          </WindowedRows>
        ) : (
          items.map(renderOption)
        )}
      </ScrollArea>
      {!items.length && (
        <p className="pickerEmpty" role="status">
          No matches. Try a different name.
        </p>
      )}
      {fonts && (
        <div className="modalFooter">
          <button type="button" className="customType" onClick={onCustom}>
            <Type size={17} />
            {value && !Object.hasOwn(FONTS, value) ? 'Edit custom font' : 'Custom font'}
            <ChevronRight size={16} />
          </button>
        </div>
      )}
    </>
  )
}

function CustomFont({ value, choose, mono }) {
  const [draft, setDraft] = useState(value)
  const text = draft.trim()
  let family
  if (
    text &&
    text.split(',').every((part) => part.trim() && part.trim().length <= 60) &&
    !/["'`;:{}()<>\\\n\r]/.test(text)
  ) {
    try {
      family = fontStack(text, mono ? 'mono' : 'system')
    } catch {}
  }
  return (
    <form
      className="fontForm"
      onSubmit={(e) => {
        e.preventDefault()
        if (family) choose(text)
      }}
    >
      <ScrollArea>
        <label>
          <span>Font name</span>
          <input
            aria-label="Font name"
            className="sn-field"
            value={draft}
            placeholder={mono ? 'JetBrains Mono' : 'Avenir Next'}
            onChange={(e) => setDraft(e.target.value)}
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="done"
            autoCapitalize="words"
            aria-invalid={!!text && !family}
            data-focus=""
          />
        </label>
        {text && !family ? (
          <p role="alert">Enter font names of up to 60 characters each, separated by commas.</p>
        ) : (
          <p>
            Use a font installed on the device running T3 Code. The preview uses a fallback if it’s missing
            here.
          </p>
        )}
        <div className="fontProof" style={{ fontFamily: family || (mono ? FONTS.mono : FONTS.system) }}>
          {mono ? 'const theme = 42' : 'The quick brown fox'}
        </div>
      </ScrollArea>
      <div className="modalFooter">
        <button type="submit" className="sn-btn sn-solid" disabled={!family}>
          Apply font
        </button>
      </div>
    </form>
  )
}

function SheetMenu({ label, options, onChange, value, fonts = false, mono, mode }) {
  const [open, show] = useState(false)
  const [custom, edit] = useState(false)
  const selected = options.find(([key]) => value === key)
  function showPicker(next) {
    if (next) edit(false)
    show(next)
  }
  function choose(key) {
    if (key !== value) onChange(key)
    show(false)
  }
  const button = (
    <button
      className={'sn-field menu sn-choice' + (fonts ? ' font-trigger' : '')}
      type="button"
      role="combobox"
      aria-label={label}
      aria-haspopup="dialog"
      onKeyDown={(e) => {
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          e.preventDefault()
          showPicker(true)
        }
      }}
    >
      {fonts && (
        <span aria-hidden="true" className="typeGlyph" style={{ fontFamily: selected?.[2]?.font }}>
          Aa
        </span>
      )}
      <span className="menuValue">{selected?.[1] || 'Choose…'}</span>
      <ChevronDown className="sn-chevron" size={15} />
    </button>
  )
  return (
    <Panel
      title={custom ? 'Custom font' : label}
      className={
        'pickerPanel' +
        (fonts ? ' fontPanel' : options.length >= 5 && options.length <= 10 ? ' gridPanel' : '') +
        (!fonts && options.length > 10 ? ' searchable' : '')
      }
      trigger={button}
      open={open}
      onOpenChange={showPicker}
      onBack={custom ? () => edit(false) : undefined}
    >
      {custom ? (
        <CustomFont choose={choose} value={Object.hasOwn(FONTS, value) ? '' : value} mono={mono} />
      ) : (
        <PickerList {...{ label, options, value, choose, fonts, mode }} onCustom={() => edit(true)} />
      )}
    </Panel>
  )
}

export function FontField({ label, value, onChange, mono = false }) {
  const key = String(value || '').trim()
  const builtIn = Object.hasOwn(FONTS, key.toLowerCase())
  const options =
    key && !builtIn
      ? [...fontChoices, [key, key, { font: fontStack(key, mono ? 'mono' : 'system') }]]
      : fontChoices
  return (
    <div className="fontField">
      <span>{label}</span>
      <SheetMenu
        fonts
        mono={mono}
        label={label}
        value={builtIn ? key.toLowerCase() : key}
        options={options}
        onChange={(v) => onChange(v || undefined)}
      />
    </div>
  )
}

export function Menu({ label, value, onChange, options, mode }) {
  const items = options.map(asPair)
  if (
    options.length > 10 ||
    matchMedia('(max-width: 850px), (pointer: coarse), (max-height: 520px)').matches
  ) {
    return <SheetMenu {...{ label, value, onChange, mode }} options={items} />
  }
  return (
    <ChoiceMenu className="sn-field menu" aria-label={label} value={value} onValueChange={onChange}>
      {items.map(([key, title]) => (
        <option value={key} key={key}>
          {title}
        </option>
      ))}
    </ChoiceMenu>
  )
}
