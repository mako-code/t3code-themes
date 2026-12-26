// The same sRGB math as Studio, with source-over blending for translucent T3 surfaces.
import { contrast, parseColor, toHex } from '../../studio/customize.mjs'

export function mix(from, to, amount) {
  const end = parseColor(to)
  return toHex(parseColor(from).map((value, i) => value + amount * (end[i] - value)))
}

export function over(colour, base) {
  const alpha = colour.startsWith('#')
    ? colour.length === 9 ? parseInt(colour.slice(-2), 16) / 255
      : colour.length === 5 ? parseInt(colour.slice(-1), 16) / 15 : 1
    : Number(colour.match(/\/\s*([.\d]+)/)?.[1] ?? 1)
  return alpha === 1 ? colour : mix(base, colour, alpha)
}

export const ratio = (ink, background) => contrast(parseColor(over(ink, background)), parseColor(background))

// One foreground may need to work against several fills. A slash means an overlay/base pair.
export const pairs = {
  text: 'canvas surface surfaceRaised surfaceOverlay input muted toolbar',
  textMuted: 'canvas surface surfaceRaised surfaceOverlay',
  toolbarForeground: 'toolbar',
  toolbarControlForeground: 'toolbarControl toolbarControlHover',
  accentForeground: 'accent',
  secondaryForeground: 'secondary',
  mutedForeground: 'muted codeBackground canvas',
  placeholder: 'input surface sidebarControlSurface',
  secondaryLabel: 'surface canvas',
  iconMuted: 'surface canvas',
  error: 'surface canvas errorSurface/codeBackground',
  errorForeground: 'errorSurface/canvas errorSurface/surface errorSurface/codeBackground',
  warning: 'surface canvas',
  warningForeground: 'warningSurface/canvas warningSurface/surface',
  update: 'surface canvas updateSurface/codeBackground terminalBackground',
  updateForeground: 'updateSurface/canvas updateSurface/surface updateSurface/codeBackground codeBackground',
  accentSurfaceForeground: 'accentSurface/canvas accentSurface/toolbar codeBackground',
  messageForeground: 'messageSurface',
  messageAction: 'canvas surface sidebarRowSelected/sidebar',
  messageActionForeground: 'messageAction messageActionHover',
  codeForeground: 'codeBackground errorSurface/codeBackground updateSurface/codeBackground',
  searchMatchForeground: 'searchMatchBackground/canvas searchMatchBackground/codeBackground',
  searchMatchActiveForeground: 'searchMatchActiveBackground',
  sidebarForeground: 'sidebar sidebarRowHover/sidebar sidebarRowSelected/sidebar sidebarRowActive/sidebar',
  sidebarMutedForeground: 'sidebar sidebarRowHover/sidebar sidebarRowSelected/sidebar sidebarRowActive/sidebar',
  terminalForeground: 'terminalBackground terminalSelection/terminalBackground',
  terminalCursor: 'terminalBackground',
  focus: 'surface canvas sidebar',
}

export function checks(c) {
  const result = []
  for (const [ink, surfaces] of Object.entries(pairs)) {
    const target = ['focus', 'iconMuted'].includes(ink) ? 3 : 4.5
    for (const surface of surfaces.split(' ')) {
      const [layer, base = 'canvas'] = surface.split('/')
      const background = over(c[layer], c[base])
      result.push({ ink, surface, background, target, score: ratio(c[ink], background) })
    }
  }
  return result
}
