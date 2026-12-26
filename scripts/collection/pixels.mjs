// Pixel runs are vector paths with integral coordinates, never a bitmap font.
// The ground spans 250 × 160 cells and each sprite retains its own square grid.
import { at, box, defs, emblem, full, grad, group, inset, paint, path, random, repeat, symbol, use } from './drawing.mjs'

const crisp = " shape-rendering='crispEdges'"
export const grid = body => full(group(body, 'scale(4)'), crisp)
export const sprite = (x, y, w, h, body, anchor = 'center') =>
  inset(x * 4, y * 4, w * 4, h * 4, at(0, 0, body, 4), anchor).replace('<svg ', '<svg' + crisp + ' ')
export const icon = (body, w, h, scale = 4) =>
  emblem(group(body, `translate(${-w * scale / 2} ${-h * scale / 2}) scale(${scale})`)).replace('<svg ', '<svg' + crisp + ' ')

export function tiles(palette, rows) {
  const paths = {}
  rows.trim().split('\n').forEach((line, y) => {
    const row = line.trim()
    for (const { index, 0: run } of row.matchAll(/([^.])\1*/g)) {
      if (!palette[run[0]]) throw Error('Missing sprite colour ' + run[0])
      paths[run[0]] = (paths[run[0]] || '') + `M${index} ${y}h${run.length}v1h-${run.length}Z`
    }
  })
  return Object.entries(paths).map(([key, data]) => path(data, palette[key])).join('')
}
export function pixelCircle(x, y, radius, colour, a) {
  const edge = repeat(2 * radius, i => {
    const d = i + .5 - radius
    const w = Math.round(Math.sqrt(radius ** 2 - d ** 2))
    return `M${x - w} ${y + i - radius}h${2 * w}v1h-${2 * w}Z`
  })
  return path(edge, colour, a)
}
export function sunPixel(x, y, r, warm, light) {
  return sprite(x, y, r * 3, r * 3, pixelCircle(0, 0, r + 4, warm, .19) +
    pixelCircle(0, 0, r + 2, warm, .35) + pixelCircle(0, 0, r, light))
}
export function hill(points, c, base = 161) {
  let [x, y] = points[0]
  let d = `M${x} ${y}`
  for (const [tx, ty] of points.slice(1)) {
    const n = Math.abs(ty - y)
    if (n) {
      for (let i = 1; i <= n; i++) d += `H${Math.round(x + i * (tx - x) / n)}v${Math.sign(ty - y)}`
    } else d += `H${tx}`
    x = tx
    y = ty
  }
  return path(d + `V${base}H${points[0][0]}Z`, c)
}
export const stars = (count, c, seed = 41, height = 100) => {
  const rand = random(seed)
  return path(repeat(count, i => `M${rand(251)} ${rand(height)}` +
    (i % 7 ? 'h1v1h-1Z' : 'v2h2v1h-2v2h-1v-2h-2v-1h2v-2Z')), c, .86)
}
export const steps = (dx, dy, duration, count = 6) => {
  const points = Array.from({ length: count }, (_, i) =>
    `${Math.round(dx * i / count)} ${Math.round(dy * i / count)}`)
  return `<animateTransform attributeName='transform' type='translate' calcMode='discrete' values='${points.concat(points.slice().reverse()).join(';')}' dur='${duration}s' repeatCount='indefinite'/>`
}
export function cloud(c, shade) {
  return path('M0 10V8H4V6H9V3H12V1H18V3H20V6H23V4H29V7H32V8H38V10Z', c) +
    path('M-3 10H36V12H1V11H-3ZM12 8H23V9H12ZM36 8H42V9H36Z', shade)
}

export function pixelSky(top, mid, light, night = false) {
  return defs(grad('upper', [top, [mid, .46], light])) + box(0, 0, 250, 160, paint('upper')) +
    (night ? stars(59, '#f0d7b6') : '')
}

export const sapling = (trunk, green, tip) =>
  box(-1, -8, 3, 10, trunk) +
  path('M-8-4V-7H-6V-10H-4V-13H-6V-15H-4V-19H-2V-23H0V-26H1V-23H3V-19H5V-15H7V-13H5V-10H7V-7H9V-4Z', green) +
  path('M-8-4V-7H-6V-10H-4V-13H-6V-15H-4V-19H-2V-23H0V-26H1V-18H0V-13H2V-8H0V-6H-5V-4Z', tip)

export function woodland(x, y, n, seed, tree) {
  const rand = random(seed)
  return defs(symbol('pine' + seed, tree)) + repeat(n, i =>
    use('pine' + seed, x + i * 15, y, (rand(7) + 7) / 10))
}
