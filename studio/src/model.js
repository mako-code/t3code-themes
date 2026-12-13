import {
  compose,
  customize,
  roles,
  changed,
  describe,
  OPTIONS,
  NAME_LIMIT,
  CSS_LIMIT,
  toHex,
  parseLayers,
  readEffects,
  defaultEffects,
  contrast,
  parseColor,
} from '../customize.mjs'
import { FRAMES, roll, seedColours } from './fixtures'
import { all, kit, byId, getTheme as load, ensureThemes } from './catalogue'
export { all, kit, byId }
export const palettes = new Map(kit.palettes.map((p) => [p.id, p]))
export const art = new Map(kit.backdrops.flatMap((b) => b.all.map((id) => [id, b])))
export const pro = new Set(
  'Alloy Lucent Dialogue Keystroke Margin Duplex Optical Stillwater Drafting Diagnostics'.split(' '),
)
export const code = new Set([
  ...pro,
  ...'Workbench Nightshift Daybook Console Review Reading Unison Clarity Lowlight Manuscript Switchboard Changeset Monotype Sunroom Beacon Mineral'.split(
    ' ',
  ),
])
export const name = (id) => palettes.get(id)?.name
export const thumbnail = (id, mode) =>
  '../screenshots/' +
  id +
  '/' +
  (mode || (code.has(byId.get(id).group) ? palettes.get(id).appearance : 'new-thread')) +
  '.webp'
export const picture = (id, mode) => 'scenes/' + id + '-' + mode + '.webp'
export const seeds = ['#fa875e', '#ed5b88', '#b083ff', '#7489fa', '#3ca9e2', '#26b2a1', '#9ec157', '#ffbd5b']
export const studioUrl = 'https://mako-code.github.io/t3code-themes/studio/'
export function fresh(id = 't3-alpenglow', mode) {
  const p = palettes.get(id)
  return {
    id,
    mode: mode || p.appearance,
    frame: code.has(p.group) ? 'program' : 'draft',
    options: {},
    parts: {},
    own: false,
  }
}
export function generate(mode) {
  const id = roll(kit.palettes).id,
    accent = roll(seeds)
  return {
    ...fresh(id, mode),
    frame: 'draft',
    parts: { scene: roll(kit.backdrops).id },
    options: {
      name:
        roll(['Polar', 'Wandering', 'Crystal', 'Velvet', 'Wild', 'Blue']) +
        ' ' +
        roll(['Tide', 'Sky', 'Orchid', 'Lake', 'Bloom', 'Reef']),
      ...seedColours(accent, roll([40, 65, 155, 205, 315])),
    },
  }
}
let current
export function compile(s) {
  if (current?.state === s) return current.result
  const result = composeProject(s)
  current = { state: s, result }
  return result
}
const libraryNames = new Map(all.map(({ id, name }) => [name, id]))

function libraryId(theme) {
  const heading = theme.css?.match(/^\/\* (T3 Themes · [^:\n]+?)(?::| · T3 Code )/)?.[1]
  return libraryNames.get(heading) || libraryNames.get(theme.name) || 't3-plain'
}

function projectBase(s, palette) {
  const parts = Object.fromEntries(Object.entries(s.parts).map(([k, v]) => [k, load(v)]))
  if (!s.imported) return compose(palette, parts, { own: s.own })
  if (!Object.keys(parts).length) return s.imported

  const start = s.originalId || libraryId(s.imported)
  const css = s.imported.css || ''
  const original = load(start)
  const split = css.startsWith(original.css) ? original.css.length : css.indexOf('\n/* yours */')
  const native = css.includes('[data-workspace-area="conversation"]{isolation:isolate')
  const extra = !native ? css : split < 0 ? '' : css.slice(split)
  const artwork = {
    ...s.imported,
    css: native ? css.slice(0, css.length - extra.length) : original.css,
  }
  if (s.parts.scene === start) parts.scene = artwork
  const base = compose(s.id === start ? artwork : palette, parts, { own: s.own })
  return extra ? { ...base, css: base.css + '\n' + extra } : base
}

function composeProject(s) {
  const palette = load(s.id)
  const original = s.imported || load(s.originalId || s.id)
  const base = projectBase(s, palette)
  const theme = customize(base, s.options)
  const colours = (t) => roles(t)[s.mode] || t.colors
  const c = { ...colours(palette), ...colours(theme) }
  const info = describe(base)
  const baseColors = { ...colours(palette), ...colours(base) }
  const contrastScore = contrast(parseColor(c.text), parseColor(c.canvas)).toFixed(1)
  const values = {
    ...info,
    corners: 1,
    leading: 1.5,
    messagePad: 12,
    messageWidth: 85,
    weight: 400,
    codeSize: 13,
    composerCorners: info.corners.card,
    rowCorners: info.corners.control,
    tint: toHex(parseColor(baseColors.canvas)),
    accent: toHex(parseColor(baseColors.accent)),
    cardCorners: info.corners.card,
    buttonCorners: info.corners.button,
    controlCorners: info.corners.control,
    ...s.options,
  }
  return {
    original,
    base,
    theme,
    c,
    contrastScore,
    values,
    layers: parseLayers(s.options.layers),
    mix: readEffects(s.options.effects || defaultEffects(theme)),
  }
}
const record = (value) => value !== null && typeof value === 'object' && !Array.isArray(value)

export function roleHex(value, keepAlpha = true) {
  const rgb = toHex(parseColor(value))
  if (!keepAlpha) return rgb
  if (value.startsWith('#')) {
    if (value.length === 5) return rgb + value[4].repeat(2)
    return rgb + value.slice(7)
  }
  const alpha = value.match(/\/\s*([.\d]+)\s*\)$/)?.[1]
  return alpha === undefined
    ? rgb
    : rgb +
        Math.round(Number(alpha) * 255)
          .toString(16)
          .padStart(2, '0')
}

export function roleOverrides(source, modes) {
  const entries = new Map()
  for (const edit of (source || '').split(/[,;\s]+/).filter(Boolean)) {
    const [key, colour] = edit.split('=')
    if (key.includes('.')) entries.set(key, colour)
    else for (const mode of modes) entries.set(mode + '.' + key, colour)
  }
  return entries
}

function validColour(value) {
  if (typeof value !== 'string') return false
  if (/^#(?:[\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/i.test(value)) return true
  const rgb = /^rgb\((\d{1,3}) (\d{1,3}) (\d{1,3})(?: \/ (?:0|1|0?\.\d+))?\)$/i.exec(value)
  return rgb && rgb.slice(1).every((n) => +n <= 255)
}

function validateCSS(css) {
  if (typeof css !== 'string' || css.length > CSS_LIMIT) throw Error('Invalid or oversized theme CSS.')
  const plain = css
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\\([\da-f]{1,6})\s?|%([\da-f]{2})/gi, (_, a, b) => String.fromCharCode(parseInt(a || b, 16)))
    .replace(/\\(.)/g, '$1')
  if (
    /@import|<\/?(?:script|style|foreignObject)\b|\bon\w+\s*=|javascript\s*:|(?:expression|image-set|image|src)\s*\(/i.test(
      plain,
    ) ||
    /url\s*\([\s'"]*(?![\s'"]|#|data:image\/(?:svg\+xml,|(?:jpeg|png|gif|webp);base64,))/i.test(plain)
  )
    throw Error('Choose a theme with local images and no active or external content.')
}

function validateTheme(t) {
  if (
    !record(t) ||
    (t.version !== undefined && t.version !== 1) ||
    !['dark', 'light'].includes(t.appearance) ||
    !record(t.colors) ||
    typeof t.name !== 'string' ||
    !t.name.trim() ||
    t.name.length > NAME_LIMIT ||
    (t.canvas !== undefined && !validColour(t.canvas)) ||
    (t.accent !== undefined && !validColour(t.accent)) ||
    (t.variants !== undefined && !record(t.variants))
  )
    throw Error('Choose a valid T3 theme JSON file.')
  const opposite = t.appearance === 'dark' ? 'light' : 'dark'
  if (Object.keys(t.variants || {}).some((mode) => mode !== opposite))
    throw Error('Invalid theme appearance.')
  for (const colours of [t.colors, ...Object.values(t.variants || {})]) {
    if (!record(colours) || !Object.keys(colours).some((key) => Object.hasOwn(load('t3-plain').colors, key)))
      throw Error('No matching colour roles.')
    for (const [key, value] of Object.entries(colours))
      if (!/^[a-z][a-z0-9]*$/i.test(key) || !validColour(value)) throw Error('Invalid theme colour.')
  }
  if (t.css !== undefined) validateCSS(t.css)
}

function identical(a, b) {
  return (
    a === b ||
    (record(a) &&
      record(b) &&
      Object.keys(a).length === Object.keys(b).length &&
      Object.keys(b).every((key) => Object.hasOwn(a, key) && identical(a[key], b[key])))
  )
}

export async function importedProject(source) {
  if (source?.format === 't3studio') {
    if (source.version !== 1) throw Error('Unsupported Studio project version.')
    const state = source.state
    if (state?.imported !== undefined) validateTheme(state.imported)
    if (state?.options?.css !== undefined) validateCSS(state.options.css)
    await ensureThemes(state)
    return { state: checked(state), advanced: source.depth === 'advanced' }
  }
  validateTheme(source)
  const id = libraryId(source)
  const state = fresh(id, source.appearance)
  await ensureThemes(state)
  if (!identical(source, load(id))) {
    state.imported = source
    state.options.name = source.name
  }
  return { state: checked(state), advanced: true }
}

function validateState(s) {
  if (
    !byId.has(s?.id) ||
    (s.originalId !== undefined && !byId.has(s.originalId)) ||
    (s.own !== undefined && typeof s.own !== 'boolean') ||
    !['dark', 'light'].includes(s.mode) ||
    typeof s.frame !== 'string' ||
    !Object.hasOwn(FRAMES, s.frame) ||
    !record(s.parts) ||
    !record(s.options)
  )
    throw Error('Choose a Studio project or a T3 theme JSON file.')
  for (const [k, v] of Object.entries(s.parts))
    if (!['scene', 'form', 'feel'].includes(k) || !byId.has(v)) throw Error('Invalid theme part.')
  for (const [k, v] of Object.entries(s.options)) {
    const spec = OPTIONS[k]
    if (
      !Object.hasOwn(OPTIONS, k) ||
      (spec.kind === 'number' && (!Number.isFinite(v) || v < spec.min || v > spec.max)) ||
      (spec.kind === 'color' && !/^#[\da-f]{6}$/i.test(v)) ||
      typeof v !== (spec.kind === 'boolean' ? 'boolean' : spec.kind === 'number' ? 'number' : 'string')
    )
      throw Error('Invalid setting ' + k)
  }
  return s
}

export function checked(s) {
  validateState(s)
  compile(s)
  return s
}
export function openHash() {
  const [slug, q] = location.hash.slice(1).split('?'),
    p = new URLSearchParams(q)
  const resolve = (x) => [x, 't3-' + x, x.replace(/^[^-]+-/, 't3-')].find((i) => byId.has(i))
  const s = fresh(resolve(slug) || 't3-alpenglow')
  for (const [k, v] of p) {
    if (k === 'mode' && ['dark', 'light'].includes(v)) s.mode = v
    if (k === 'frame' && Object.hasOwn(FRAMES, v)) s.frame = v
    if (k === 'own') s.own = v === '1'
    if (['scene', 'form', 'feel'].includes(k) && resolve(v)) s.parts[k] = resolve(v)
    if (!Object.hasOwn(OPTIONS, k) || k === 'css') continue
    const spec = OPTIONS[k]
    if (k === 'layers' || k === 'effects') {
      try {
        if (k === 'layers') {
          const layers = parseLayers(v).filter((layer) => layer.kind !== 'Image')
          if (layers.length) s.options.layers = JSON.stringify(layers)
        } else {
          readEffects(v)
          s.options.effects = v
        }
      } catch {}
      continue
    }
    if (spec.kind === 'color' && !/^#[a-f0-9]{6}$/i.test(v)) continue
    s.options[k] =
      spec.kind === 'boolean'
        ? !['false', '0'].includes(v)
        : spec.kind === 'number'
          ? Math.min(spec.max, Math.max(spec.min, Number(v) || 0))
          : v
  }
  try {
    return {
      state: validateState(s),
      create: p.has('create'),
      page: p.has('presets') ? 2 : p.has('create') ? 1 : 0,
      advanced: p.has('advanced'),
    }
  } catch {
    return { state: fresh(s.id), page: 0 }
  }
}
export function hash(s, page, advanced, create = !!page) {
  const p = new URLSearchParams({ mode: s.mode, frame: s.frame })
  for (const [k, v] of Object.entries(s.parts)) p.set(k, v.slice(3))
  if (create) p.set('create', 1)
  if (page === 2) p.set('presets', 1)
  if (advanced) p.set('advanced', 1)
  if (s.own) p.set('own', 1)
  for (let [k, v] of Object.entries(changed(s.options))) {
    if (k === 'css') continue
    if (k === 'layers') {
      v = JSON.stringify(parseLayers(v).filter((l) => l.kind !== 'Image'))
      if (v === '[]') continue
    }
    p.set(k, v)
  }
  return '#' + s.id.slice(3) + '?' + p
}
export function download(data, file) {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(
    new Blob([JSON.stringify(data, null, 2) + '\n'], { type: 'application/json' }),
  )
  link.download = file
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 3000)
}
