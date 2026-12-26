// A 1000 × 640 drawing surface. Let a landscape fill the panel, but keep little
// subjects, planets and instruments in their own undistorted view boxes.
const ns = "xmlns='http://www.w3.org/2000/svg'"
export const num = n => +n.toFixed(2)
export const repeat = (size, fn) => Array.from({ length: size }, (_, i) => fn(i)).join('')
export function random(seed) {
  return (range = 1) => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return Math.floor((seed / 2 ** 32) * range)
  }
}
const opacity = a => a < 1 ? ` opacity='${num(a)}'` : ''
export const path = (d, c, a) => `<path d='${d}' fill='${c}'${opacity(a)}/>`
export const line = (d, c, w = 1, a) =>
  `<path d='${d}' fill='none' stroke='${c}' stroke-width='${w}'${opacity(a)}/>`
export const dot = (x, y, r, c, a) => `<circle cx='${num(x)}' cy='${num(y)}' r='${num(r)}' fill='${c}'${opacity(a)}/>`
export const oval = (x, y, rx, ry, c, a) =>
  `<ellipse cx='${num(x)}' cy='${num(y)}' rx='${num(rx)}' ry='${num(ry)}' fill='${c}'${opacity(a)}/>`
export const box = (x, y, w, h, c, a, r = 0) =>
  `<rect x='${num(x)}' y='${num(y)}' width='${num(w)}' height='${num(h)}'${r ? ` rx='${r}'` : ''} fill='${c}'${opacity(a)}/>`
export const group = (children, transform = '', a) =>
  `<g${transform ? ` transform='${transform}'` : ''}${opacity(a)}>${children}</g>`
export const at = (x, y, body, scale = 1, angle = 0, a) =>
  group(body, `translate(${num(x)} ${num(y)})` + (scale === 1 ? '' : ` scale(${num(scale)})`) + (angle ? ` rotate(${num(angle)})` : ''), a)
export const defs = children => `<defs>${children}</defs>`
export const symbol = (id, children) => `<g id='${id}'>${children}</g>`
export const use = (id, x = 0, y = 0, scale = 1, a) =>
  `<use href='#${id}' transform='translate(${num(x)} ${num(y)})${scale === 1 ? '' : ` scale(${num(scale)})`}'${opacity(a)}/>`
export const paint = id => `url(#${id})`
export const grad = (id, stops, direction = 'down') => {
  const shape = direction === 'radial' ? 'radialGradient' : 'linearGradient'
  const axis = { down: " x2='0' y2='1'", right: '', diagonal: " x2='1' y2='1'", radial: '' }[direction]
  const inks = stops.map((s, i) => {
    const [colour, offset = i / (stops.length - 1), alpha = 1] = Array.isArray(s) ? s : [s]
    return `<stop offset='${num(offset)}' stop-color='${colour}'${alpha === 1 ? '' : ` stop-opacity='${alpha}'`}/>`
  }).join('')
  return `<${shape} id='${id}'${axis}>${inks}</${shape}>`
}
export const sky = stops => defs(grad('sky', stops)) + box(0, 0, 1000, 640, paint('sky'))
export const wash = (id, x, y, r, c, a) =>
  defs(grad(id, [c, [c, 1, 0]], 'radial')) + dot(x, y, r, paint(id), a)
export const shift = (dx, dy, seconds) =>
  `<animateTransform attributeName='transform' type='translate' values='0 0;${dx} ${dy};0 0' dur='${seconds}s' repeatCount='indefinite'/>`
export const spin = (seconds, x = 0, y = 0) =>
  `<animateTransform attributeName='transform' type='rotate' from='0 ${x} ${y}' to='360 ${x} ${y}' dur='${seconds}s' repeatCount='indefinite'/>`
export const pulse = (from, to, seconds) =>
  `<animate attributeName='opacity' values='${from};${to};${from}' dur='${seconds}s' repeatCount='indefinite'/>`
export const still = body => body
  .replace(/<animateMotion [^>]*><mpath [^>]+\/><\/animateMotion>/g, '')
  .replace(/<animate(?:Transform|Motion)? [^>]+\/>/g, '')
export const full = (body, extra = '') =>
  `<svg width='100%' height='100%' viewBox='0 0 1000 640' preserveAspectRatio='none'${extra}>${body}</svg>`

// Keep a decoration in the same 1000 × 640 coordinates as the surrounding
// frame. The anchor stays on the frame even when its aspect ratio changes.
export const anchored = (x, y, body) =>
  `<svg x='${num(x / 10 - 50)}%' y='${num(y / 6.4 - 50)}%' width='100%' height='100%' viewBox='${x - 500} ${y - 320} 1000 640' overflow='visible'>${body}</svg>`

// Anchor coordinates in the panel. Local drawing coordinates are centred on the
// anchor in x, and centred in y or aligned to a ground line at y = 0.
export function inset(x, y, w, h, body, align = 'center') {
  const dy = align === 'base' ? h : align === 'top' ? 0 : h / 2
  const aspect = { base: 'YMax', center: 'YMid', top: 'YMin' }[align]
  return `<svg x='${(x - w / 2) / 10}%' y='${num((y - dy) / 6.4)}%' width='${w / 10}%' height='${num(h / 6.4)}%' viewBox='${-w / 2} ${-dy} ${w} ${h}' preserveAspectRatio='xMid${aspect} meet'>${body}</svg>`
}
export const ground = (x, y, w, h, body) => inset(x, y, w, h, body, 'base')
export const emblem = (body, view = '-60 -42 120 84') => `<svg ${ns} viewBox='${view}'>${body}</svg>`
const panel = content => `<svg ${ns} width='100%' height='100%'>${content}</svg>`
export function image(svg) {
  if (!svg.startsWith('<svg') || /["{}]|NaN|undefined/.test(svg)) throw Error('Invalid SVG')
  return 'url("data:image/svg+xml,' + svg.replaceAll('%', '%25').replaceAll('#', '%23').replaceAll('<', '%3C').replaceAll('>', '%3E') + '")'
}

export function scene({ art, actor, hero }) {
  return {
    art: image(panel(art)),
    ...(hero ? { hero: image(hero) } : {}),
    actor: actor ? image(panel(actor)) : 'none',
    still: actor ? image(panel(still(actor))) : 'none',
  }
}

export function draw(css, illustration) {
  return css.replace(/^(\.dark|:root:not\(\.dark\))\{(--sx-canvas:[^}]+)\}$/gm, (_, selector, content) => {
    const isDark = selector === '.dark'
    const hero = decodeURIComponent(content.match(/--sx-hero:url\("data:image\/svg\+xml,([^"]+)"\)/)[1])
    const layers = scene(illustration(isDark, hero))
    const result = content.split(/;(?=--sx-)/).map(d => {
      const key = d.slice(5, d.indexOf(':'))
      return key in layers ? `--sx-${key}:${layers[key]}` : d
    })
    return selector + '{' + result.join(';') + '}'
  })
}
