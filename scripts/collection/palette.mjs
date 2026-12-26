// Colour recipes use three art-directed inks per appearance (ground, primary,
// secondary), plus an optional sidebar. Derive T3's interface roles separately
// for each side, including overlays, syntax, diffs, search and the terminal.
import { parseColor } from '../../studio/customize.mjs'
import { checks, mix, over, ratio } from './contrast.mjs'

const black = '#090b11'
const white = '#ffffff'

function readable(colour, target, backgrounds, min) {
  for (let i = 0; i <= 100; i++) {
    const value = mix(colour, target, i / 100)
    if (backgrounds.every(bg => ratio(value, bg) >= min)) return value
  }
  throw Error(`No legible value for ${colour} on ${backgrounds.join(', ')}`)
}

export function paintPalette(recipe, dark, group) {
  const values = recipe.split(' ')
  if (values.length < 3 || values.length > 4 || values.some(v => !/^[0-9a-f]{6}$/.test(v))) {
    throw Error('Expected three or four sRGB colours in ' + recipe)
  }
  const [canvas, brand, second, side] = values.map(v => '#' + v)
  const paper = group === 'Bindery'
  const high = group === 'Office'
  const text = dark ? mix(white, canvas, high ? .04 : .07) : mix(black, canvas, high ? .045 : .066)
  const sidebar = side ?? (dark ? mix(canvas, '#000000', .21) : mix(canvas, second, .075))
  const toolbar = mix(canvas, sidebar, .56)
  const surface = dark ? mix(mix(canvas, brand, .035), text, .046) : mix(canvas, white, paper ? .53 : .82)
  const surfaceRaised = dark ? mix(surface, text, .052) : white
  const surfaceOverlay = dark ? mix(surface, text, .078) : mix(white, canvas, .13)
  const input = dark ? mix(canvas, '#000000', .2) : mix(canvas, second, .045)
  const terminal = dark ? mix(input, '#000000', .13) : mix(input, text, .022)
  const bases = [canvas, surface, input, sidebar, surfaceRaised, surfaceOverlay, terminal]
  const accent = readable(brand, text, [canvas, surface, input, sidebar], 5.65)
  const accent2 = readable(second, text, [canvas, input, surface], 5.2)
  const selected = mix(sidebar, accent, dark ? .19 : .132)
  const hover = mix(sidebar, text, dark ? .065 : .049)
  const active = mix(sidebar, text, dark ? .115 : .093)
  const muted = readable(mix(canvas, text, dark ? .67 : .69), text, bases, high ? 6.6 : 5.9)
  const low = readable(mix(canvas, text, dark ? .61 : .65), text, bases, 5.45)
  // The scene follows the whole viewport. At the left edge, an activity
  // label can pass in front of a bridge or a pixel palm as the user scrolls.
  const scenery = !dark && ['Panorama', 'Bitmaps', 'Screenprint'].includes(group)
  const mutedForeground = scenery ? readable(low, text, bases, 6.05) : low
  const accentSurface = accent + (dark ? '22' : '1b')
  const tinted = [canvas, toolbar, surface].map(bg => over(accentSurface, bg))
  const accentInk = readable(accent, text, [...tinted, ...bases, selected, active], 5.17)
  const accentForeground = dark ? black : white
  const semantic = (tone, amount) => {
    const fill = tone + amount
    const front = readable(tone, text, [...bases, ...[canvas, input, surface].map(bg => over(fill, bg))], 5.05)
    return [front, fill]
  }
  const [error, errorSurface] = semantic(dark ? '#ff9097' : '#b3223b', '1d')
  const [warning, warningSurface] = semantic(dark ? '#faca7b' : '#895810', '1d')
  const [update, updateSurface] = semantic(dark ? '#73ddad' : '#08704c', '1c')
  const line = text + (dark ? '30' : '2b')
  const edge = text + (dark ? '20' : '21')
  const controlHover = mix(surface, accent, dark ? .133 : .09)
  const content = {
    canvas, chrome: sidebar, toolbar, toolbarForeground: muted, toolbarBorder: edge,
    toolbarControl: surface, toolbarControlForeground: text, toolbarControlHover: controlHover,
    surface, surfaceRaised, surfaceOverlay, text, textMuted: muted, border: line, input, focus: accentInk,
    accent, accentForeground, secondary: surfaceRaised, secondaryForeground: text,
    muted: input, mutedForeground, placeholder: low, secondaryLabel: muted, iconMuted: low,
    error, errorForeground: error, errorSurface,
    warning, warningForeground: warning, warningSurface,
    update, updateForeground: update, updateSurface,
    accentSurface, accentSurfaceForeground: accentInk,
    messageSurface: mix(canvas, accent, dark ? .15 : .105), messageForeground: text,
    messageAction: accentInk, messageActionForeground: accentForeground, messageActionHover: mix(accentInk, text, .13),
    codeBackground: input, codeForeground: text,
    searchMatchBackground: accent2 + (dark ? '47' : '36'), searchMatchForeground: text,
    searchMatchActiveBackground: accent, searchMatchActiveForeground: accentForeground,
    sidebar, sidebarForeground: text,
    sidebarMutedForeground: readable(low, text, [sidebar, selected, hover, active], 5.14),
    sidebarControlSurface: surface, sidebarRowHover: hover, sidebarRowActive: active,
    sidebarRowSelected: selected, sidebarBorder: edge,
    terminalBackground: terminal, terminalForeground: text, terminalCursor: accent2, terminalSelection: accent + '38',
    terminalScrollbar: text + '33', terminalScrollbarHover: text + '64',
  }
  const bad = checks(content).filter(({ target, score }) => score < target)
  if (bad.length) throw Error(recipe + ' ' + JSON.stringify(bad))
  return { c: content, accent2, dark }
}

export function tokenBlock(body, { c, accent2, dark }) {
  // Retain the construction of the selected shape (including offset ink
  // shadows). Give its hairlines the new ink and leave its radius intact.
  const tokens = new Map(body.split(';').map(d => d.split(':')))
  const tint = v => v.replace(/#([0-9a-f]{6})([0-9a-f]{2})?/gi, (_, rgb, alpha = '') =>
    (rgb === '000000' || rgb === 'ffffff' ? '#' + rgb : c.text) + alpha)
  const remap = {
    accent: c.accent, 'accent-2': accent2, 'accent-ink': c.accentSurfaceForeground,
    'accent-fill': c.accent, 'accent-fg': c.accentForeground, 'side-base': c.sidebar,
    bar: c.toolbar, selected: c.sidebarRowSelected,
    glow: tokens.get('--sx-glow') === 'transparent' ? 'transparent' :
      `color-mix(in srgb,${c.accent} calc(32% * var(--sx-glow-k)), transparent)`,
    'rim-c': `linear-gradient(105deg,${accent2},${c.accent} 48%,${accent2})`,
    tint: c.accent + '28', ring: c.focus, line: c.border, 'line-3': c.text + '50', fg: c.text,
    'card-bg': c.surface, 'fg-2': c.textMuted, 'fg-3': c.mutedForeground, 'fg-4': c.placeholder,
    sunken: c.input, raised: c.surfaceRaised, hover: c.sidebarRowHover,
    veil: dark ? '#0000006e' : '#00000036',
  }
  return [...tokens].map(([token, raw]) => {
    const key = token.slice(5)
    let value = remap[key] ?? tint(raw)
    if (key === 'pill' && ratio(c.sidebarRowSelected, c.sidebarRowHover) < 1.09 && !raw.includes('inset 3px 0')) {
      value = 'inset 3px 0 var(--sx-accent-ink)' + (value === 'none' ? '' : ',' + value)
    }
    return token + ':' + value
  }).join(';')
}

export function surround({ c, accent2, dark }) {
  const tint = (ink, a) => `rgb(${parseColor(ink).join(' ')} / ${a})`
  return `--sx-sky:${tint(accent2, dark ? .061 : .041)};--sx-reflection:${tint(c.accent, dark ? .073 : .052)}`
}
