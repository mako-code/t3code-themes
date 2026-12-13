export const storageKey = {
  drafts: 't3Drafts',
  stars: 't3ThemesSaved',
  effects: 'studioPresetStars',
  surface: 'studioSurface',
  calm: 'studioMotion',
}
const appearances = { light: 'Light', dark: 'Dark', auto: 'System' }

function withId(entry, index) {
  if (entry?.id) return entry
  // Older desktop copies have no ID. Give them one in memory until the next real edit.
  return { ...entry, id: 'legacy-' + entry?.time + '-' + index }
}

export function get(key, fallback) {
  try {
    const raw = localStorage.getItem(storageKey[key])
    if (raw === null) return fallback
    if (key === 'surface') return Object.hasOwn(appearances, raw) ? appearances[raw] : fallback
    if (key === 'calm') return raw === 'off'
    const list = JSON.parse(raw)
    if (!Array.isArray(list)) return fallback
    return key === 'drafts' ? list.map(withId) : list
  } catch {
    return fallback
  }
}

export function save(key, value) {
  try {
    const raw =
      key === 'surface'
        ? value === 'System'
          ? 'auto'
          : value.toLowerCase()
        : key === 'calm'
          ? value
            ? 'off'
            : 'on'
          : JSON.stringify(value)
    localStorage.setItem(storageKey[key], raw)
    return true
  } catch {
    return false
  }
}
