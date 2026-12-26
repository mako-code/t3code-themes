// Orthographic projection for the small models. X and Y run along the floor,
// positive Z is up. Back-to-front construction keeps cutaways and open rooms
// legible. Project contact shadows on the supporting plane before each solid.
import { at, defs, dot, emblem, full, grad, group, inset, line, num, oval, paint, path, repeat, sky, wash } from './drawing.mjs'
import { mix } from './contrast.mjs'

const paper = '#fff9df'
const dark = '#11132e'
export const point = (x, y, z) => [num((x - y) * .8660254), num((x + y) / 2 - z)]
const points = vertices => 'M' + vertices.map(p => point(...p).join(' ')).join('L')
export const face = (vertices, c, opacity) => path(points(vertices) + 'Z', c, opacity)
export const wire = (vertices, c, width = 1, opacity) => line(points(vertices), c, width, opacity)
export const on = (x, y, z, body, scale = 1) => at(...point(x, y, z), body, scale)
export const floor = (x, y, z, w, d, c, opacity) =>
  face([[x, y, z], [x + w, y, z], [x + w, y + d, z], [x, y + d, z]], c, opacity)
export const contact = (x, y, z, w, d, spread = 3, amount = .24) =>
  floor(x - 1, y - 1, z, w + spread + 1, d + spread / 2 + 1, dark, amount)

// A material can override the ordinary top, left and right lighting.
export function block(x, y, z, w, d, h, material, rim = false) {
  const [cap, left, right] = Array.isArray(material) ? material :
    [mix(material, paper, .16), mix(material, dark, .15), mix(material, dark, .37)]
  const a = x + w, b = y + d, t = z + h
  return face([[x, b, t], [a, b, t], [a, b, z], [x, b, z]], left) +
    face([[a, y, t], [a, b, t], [a, b, z], [a, y, z]], right) +
    floor(x, y, t, w, d, cap) +
    (rim ? wire([[x, b, t], [a, b, t], [a, y, t]], '#fffaeb', 1.15, .61) +
      wire([[a, b, t], [a, b, z]], '#fffaeb', .85, .45) : '')
}

export function pad(side, thickness, cap, edge, under) {
  const corner = -side / 2
  return block(corner + 4, corner + 4, -thickness - 10, side - 8, side - 8, 11, under) +
    block(corner + 2, corner + 2, -thickness - 3, side - 4, side - 4, 5, edge) +
    block(corner, corner, -thickness, side, side, thickness, cap, true)
}

export function cylinder(x, y, z, r, h, colour, id) {
  const [u, v] = point(x, y, z)
  const half = num(r * .58)
  const shade = mix(colour, dark, .42)
  return defs(grad(id, [colour, mix(colour, paper, .28), colour, shade], 'right')) +
    at(u, v, path(`M-${r} 0A${r} ${half} 0 0 0 ${r} 0v-${h}h-${2 * r}Z`, paint(id)) +
      oval(0, -h, r, half, mix(colour, paper, .42)))
}

export function orb(x, y, z, r, c, id) {
  return defs(grad(id, [mix(c, paper, .62), c, mix(c, dark, .41)], 'radial')
    .replace("id='", "cx='.36' cy='.26' r='.78' id='")) +
    on(x, y, z, dot(0, 0, r, paint(id)) + dot(-r * .34, -r * .46, r * .17, paper, .76))
}

export const seal = (body, scale, dy = 0) => emblem(at(0, dy, body, scale))

// Keep the main and secondary plinths proportional on very tall screens.
// The actors use the very same local origin as their model.
export function set({ c, dark: night, accent2 }, config) {
  const { model, satellite, moving, extra, hero, right = false, offset = 0, size = 1 } = config
  const side = right ? 812 : 188
  const lower = right ? 182 : 818
  const place = body => inset(side, 165, 376, 326, at(0, 24 + offset, body, 1.14 * size))
  const placeSmall = body => inset(lower, 535, 312, 220, at(0, 16, body, .87))
  const grid = repeat(20, i => {
    const x = i * 122 - 675
    return `M${x} 0l1108 640M${x} 640L${x + 1108} 0`
  })
  const hue = config.hue || c.accent
  const light = config.light || accent2
  const bg = full(sky([mix(c.canvas, light, night ? .22 : .16), c.canvas, mix(c.canvas, hue, night ? .18 : .23)]) +
    wash('pool', side, 210, 363, light, night ? .16 : .21) + wash('a', lower, 542, 298, hue, .25) +
    line(grid, light, 1.1, night ? .12 : .15) +
    line(right ? 'M0 374L518 675M543-40L1020 238M420 0L1204 453' :
      'M1000 374L482 675M457-40L-20 238M580 0L-204 453', hue, 2, .28))
  const groundShade = defs(grad('shade', [[dark, 0, .45], [dark, 1, 0]], 'radial'))
  const artwork = bg + groundShade +
    place(oval(8, 91, 147, 45, paint('shade')) + model) +
    placeSmall(oval(4, 69, 118, 37, paint('shade')) + satellite)
  return { art: artwork, actor: (moving ? place(moving) : '') + (extra ? placeSmall(extra) : ''), hero }
}
