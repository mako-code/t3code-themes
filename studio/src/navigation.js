const recoveryKey = 't3StudioResume'
let useHashOnly = false
let current

export function readDraftId() {
  if (current) return current.id
  try {
    const saved = JSON.parse(sessionStorage.getItem(recoveryKey))
    sessionStorage.removeItem(recoveryKey)
    if (saved?.url === location.href) return saved.id
  } catch {}
  return history.state?.draftId
}

export function writeLocation(link, id) {
  if (current?.link === link && current.id === id) return
  current = { link, id }
  const url = location.href.split('#')[0] + link
  if (!useHashOnly) {
    try {
      history.replaceState({ draftId: id }, '', url)
      if (history.state?.draftId === id && location.href === url) return
      useHashOnly = true
    } catch {
      useHashOnly = true
    }
  }
  const target = link ? url : url + '#'
  try {
    sessionStorage.setItem(recoveryKey, JSON.stringify({ url: target, id }))
  } catch {}
  if (location.href !== target) location.replace(target)
}

export function followExternalHash() {
  if (location.hash !== current?.link) location.reload()
}
