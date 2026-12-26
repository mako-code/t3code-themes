// Many of the earlier scenes share one elastic drawing surface. A skyline can
// stretch across any conversation, but a clock dial should always be round.
// Move selected objects into proportional viewports. Their anchors still track
// the underlying terrain as a fraction of the available width and height.
import { image, num } from './drawing.mjs'

// This handles the generator's own single-line SVG fragments only. Keep the
// original strings, including <defs>, layer order and animation parameters.
function children(svg) {
  let start = 0, depth = 0
  const parts = []
  for (const match of svg.matchAll(/<[^>]+>/g)) {
    const tag = match[0]
    if (tag.startsWith('</')) depth--
    else if (!tag.endsWith('/>')) depth++
    if (depth < 0) throw Error('Unbalanced illustration')
    if (depth === 0) {
      const stop = match.index + tag.length
      parts.push(svg.slice(start, stop))
      start = stop
    }
  }
  if (depth || start !== svg.length) throw Error('Unexpected artwork')
  return parts
}
const inner = element => element.slice(element.indexOf('>') + 1, element.lastIndexOf('</'))

// In drawing order, inclusive. Moving and still versions use the same cuts.
// Optional offsets move the anchor itself (e.g. to clear the composer).
const pin = (first, last, x, y, dx = 0, dy = 0, zoom = 1) => ({ first, last, x, y, dx, dy, zoom })
const one = (n, ...point) => pin(n, n, ...point)
const whole = (...point) => pin(0, -1, ...point)
const clouds = (at = 8) => [one(at, 8, 44), one(at + 1, 216, 20), one(at + 2, 267, 69)]

// A marble (or cable car) must keep its shape while following a track that
// stretches in both directions. Animate the position of its viewport along the
// original lines and quadratic curves. Time the stops by distance travelled.
function track(...segments) {
  const points = [segments.shift()]
  for (const segment of segments) {
    if (segment.length === 2) {
      points.push(segment)
      continue
    }
    const [x0, y0] = points.at(-1), [cx, cy, x1, y1] = segment
    for (let i = 1; i <= 8; i++) {
      const t = i / 8, u = 1 - t
      points.push([u*u*x0 + 2*t*u*cx + t*t*x1, u*u*y0 + 2*t*u*cy + t*t*y1])
    }
  }
  let distance = 0
  const stops = points.map(([x, y], i) => {
    if (i) distance += Math.hypot(x - points[i - 1][0], y - points[i - 1][1])
    return distance
  })
  const keyTimes = stops.map(d => +(d / distance).toFixed(4)).join(';')
  return (n, duration, begin) => {
    const motion = ['x', 'y'].map((axis, i) => {
      const values = points.map(p => num(p[i] / (i ? 6.4 : 10) - 50) + '%').join(';')
      return `<animate data-track='1' attributeName='${axis}' values='${values}' keyTimes='${keyTimes}' dur='${duration}s' begin='${begin}s' repeatCount='indefinite'/>`
    }).join('')
    return { ...one(n, 0, 0, ...points[0]), motion }
  }
}
const pinball = track([33, 511], [33, 133], [33, 40, 126, 40], [823, 40], [959, 40, 959, 175],
  [959, 503], [959, 604, 876, 604], [151, 604], [33, 604, 33, 511])
const marble = track([67, 76], [776, 76], [920, 76, 920, 172], [920, 465], [920, 539, 839, 543],
  [195, 591], [83, 607, 83, 517], [83, 374], [83, 347, 42, 341], [42, 124], [42, 76, 67, 76])
const aerial = track([0, 306], [540, 154, 1000, 29], [540, 154, 0, 306])

const plans = {
  // Journeys. The cabin, lighthouse and waterline each share the coordinates
  // of their surroundings. The birds can cross the sky independently.
  alpenglow: { actor: [aerial(0, 96, -34)], still: [whole(770, 92)] },
  breakwater: {
    art: [one(9, 940, 425, -23, -153), pin(10, 12, 872, 431, -23, -153)],
    actor: [pin(1, 3, 940, 425, -23, -153), one(4, 50, 498, 41, -119, 1.24)],
  },
  'silk-road': {
    art: [pin(10, 12, 903, 446), one(13, 787, 479)],
    actor: [whole(183, 524)],
  },
  cypress: {
    art: [pin(7, 11, 889, 336), pin(12, 19, 156, 354), pin(25, 27, 820, 449), pin(30, 32, 100, 550)],
    actor: [whole(500, 101)],
  },
  canopy: {
    art: [pin(5, 7, 0, 0), pin(8, 9, 1000, 0), pin(10, 16, 1000, 640), pin(17, 21, 0, 640)],
    actor: [whole(829, 232)],
  },

  // Arcade uses a 320 × 200 grid. Keep the sprites' paths horizontal while
  // anchoring the landings to the track, ice floe, and flag on the island.
  'cloud-courier': {
    art: [one(6, 249, 36), ...clouds(), one(12, 26, 81), one(13, 295, 97), one(14, 225, 57),
      pin(15, 20, 160, 181), one(22, 59, 167), pin(23, 25, 270, 183)],
    actor: [whole(160, 27)],
  },
  'moon-pool': {
    art: [pin(5, 6, 20, 156), pin(7, 8, 280, 174), pin(14, 15, 12, 164), pin(16, 17, 302, 174)],
    actor: [whole(244, 51)],
  },
  'matcha-run': {
    art: [one(6, 58, 41), ...clouds(), pin(16, 18, 282, 105), one(19, 11, 130), one(20, 282, 105),
      pin(22, 38, 160, 159), pin(41, 57, 160, 195)],
    actor: [whole(160, 165)],
  },
  outrider: {
    art: [pin(7, 13, 74, 49), pin(16, 19, 160, 112), pin(26, 29, 160, 169)],
    actor: [whole(158, 174)],
  },
  'cold-storage': {
    art: [one(6, 53, 42), ...clouds(), one(14, 0, 127), one(15, 89, 131), one(16, 320, 130),
      one(18, 245, 154), one(19, 321, 199), one(20, 0, 184), one(21, 178, 167)],
    actor: [one(0, 85, 170)],
  },
  'star-orchard': {
    art: [...clouds(7), one(10, 134, 22), pin(12, 14, 274, 82), pin(16, 19, 160, 130), pin(23, 29, 160, 178)],
    actor: [one(0, 274, 82), one(1, 71, 53)],
  },
  'dungeon-post': { actor: [one(0, 160, 30)] },
  'magma-lift': { actor: [one(0, 160, 160)] },

  // Signal. One coordinate system per instrument keeps moving needles on
  // their scale, patch cables on their sockets and lights over their keys.
  'b-side': { art: [one(0, 140, 81)] },
  'patch-bay': {
    art: [pin(1, 14, 500, 94), pin(15, 17, 500, 552)],
    actor: [one(0, 500, 94), one(1, 500, 552)],
  },
  'sixteen-steps': {
    art: [pin(8, 25, 500, 560), pin(27, 40, 500, 76)],
    actor: [whole(500, 560)],
  },
  shortwave: { art: [pin(1, 3, 500, 90)], actor: [whole(500, 90)] },
  'tape-echo': { art: [whole(500, 571)] },

  // Neon signs, flippers, paired machines, and the cars on the viaduct.
  'night-owl': {
    art: [one(30, 128, 303), pin(31, 35, 918, 112)],
    actor: [whole(500, 550)],
  },
  waypoint: { art: [one(31, 906, 398)], actor: [one(0, 183, 125)] },
  'spin-cycle': {
    art: [one(4, 83, 37, 0, -4), one(5, 147, 60, 0, -4), one(6, 823, 91, 0, -3),
      one(10, 37, 568), one(11, 951, 543)],
    actor: [one(0, 37, 568), one(1, 951, 543), one(2, 500, 176)],
  },
  'high-score': {
    art: [one(12, 121, 179), one(13, 237, 105), one(14, 903, 225), one(15, 794, 113),
      one(16, 791, 504), one(17, 227, 506), pin(18, 22, 500, 539)],
    actor: [pinball(0, 41, -7), one(1, 121, 179), one(2, 794, 113)],
    still: [whole(302, 40)],
  },
  'noodle-bar': { art: [pin(4, 7, 108, 86), pin(8, 12, 900, 0)], actor: [whole(108, 86)] },
  'last-train': { actor: [whole(500, 510)] },
  'blue-note': { art: [one(4, 144, 164), one(7, 949, 587)] },
  'drive-in': {
    art: [one(30, 839, 229), pin(31, 32, 133, 167), pin(36, 39, 500, 549)],
    actor: [whole(839, 229)],
  },

  // Folded paper. Anchor the stag's hooves and the cat's windowsill to the
  // slope and the sunbeam. Boats, birds and butterflies keep their own scale.
  'red-crown': { actor: [whole(494, 147)] },
  foxglove: { art: [one(12, 164, 589)] },
  'paper-whale': { actor: [whole(807, 178)] },
  'moon-rabbit': { art: [one(2, 848, 578)] },
  regatta: { actor: [one(0, 379, 569), one(1, 847, 544), one(2, 312, 86)] },
  'window-seat': { art: [one(0, 854, 336)], actor: [whole(121, 103)] },
  glasswing: {
    art: [pin(5, 6, 902, 527), pin(7, 8, 117, 153), one(9, 736, 49)],
    actor: [one(0, 869, 151), one(1, 237, 550)],
  },
  'frost-hart': { art: [one(15, 856, 344), pin(20, 21, 64, 640)] },

  // Kiln. Keep steam, blossoms, pouring glaze and reflections on their pots.
  celadon: {
    art: [one(5, 106, 577), one(6, 840, 580), one(7, 960, 198)],
    actor: [one(0, 106, 577), one(1, 840, 580)],
  },
  kintsugi: { art: [pin(4, 5, 825, 594)], actor: [one(1, 825, 594)] },
  sgraffito: {
    art: [pin(5, 8, 91, 594), one(9, 843, 572), one(10, 587, 589)],
    actor: [whole(948, 33)],
  },
  'indigo-ware': { art: [pin(4, 5, 925, 573)], actor: [whole(925, 573)] },
  raku: { art: [one(4, 93, 596), pin(5, 7, 875, 586)], actor: [whole(875, 586)] },
  sandstone: { art: [one(4, 102, 582), one(5, 916, 586)], actor: [whole(916, 586)] },
  tenmoku: { art: [one(0, 842, 585)], actor: [one(0, 842, 585)] },
  slipstream: { art: [one(4, 861, 583), one(5, 93, 600), pin(6, 9, 713, 564)], actor: [whole(861, 583)] },

  // Botanical plates. Keep full-height stems connected by anchoring blossoms
  // at the stem tips, and float the visiting insects separately.
  maidenhair: {
    art: [pin(1, 3, 0, 640), pin(4, 6, 1000, 640), one(7, 82, 615), one(8, 897, 658),
      one(9, 0, 0), one(10, 1000, 0)],
    actor: [whole(229, 143)],
  },
  ginkgo: {
    art: [one(4, 947, 170), one(5, 850, 227), one(6, 734, 203), one(7, 727, 62),
      one(8, 791, 103), one(9, 911, 95), one(10, 87, 380), one(11, 183, 361),
      one(12, 245, 464), one(13, 88, 497), one(14, 176, 567), one(15, 41, 571), one(16, 273, 526)],
  },
  lavandula: {
    art: [pin(2, 8, 20, 640), pin(9, 17, 980, 640)],
    actor: [whole(768, 168)],
  },
  'bitter-orange': {
    art: [one(4, 862, 42), one(5, 902, 147), one(6, 942, 213), one(7, 958, 294),
      one(8, 55, 420), one(9, 103, 522), one(10, 119, 584), one(11, 157, 600),
      one(12, 954, 87), one(13, 817, 204), one(14, 99, 558), one(15, 187, 449),
      one(16, 41, 442), one(17, 813, 82), one(18, 973, 278)],
    actor: [one(0, 206, 315), one(1, 746, 439)],
  },
  'water-garden': {
    art: [pin(3, 5, 83, 114), one(6, 896, 562), one(7, 966, 384), one(8, 739, 605),
      one(9, 83, 114), one(10, 896, 562), one(11, 966, 384)],
    actor: [one(0, 806, 144), one(1, 194, 519)],
  },
  'saffron-cap': {
    art: [one(2, 900, 45), one(3, 192, 135), pin(4, 5, 120, 612), pin(6, 7, 918, 612)],
  },
  'blue-thistle': {
    art: [pin(2, 3, 110, 640), pin(4, 5, 931, 640)],
    actor: [whole(712, 137)],
  },
  'corn-poppy': {
    art: [one(3, 91, 157), one(4, 935, 350), one(5, 782, 221), one(6, 913, 71),
      one(7, 281, 369), one(8, 68, 309)],
  },

  // Bookplate. The thin double rules grow with the page. Fit the illustrations
  // and seals in their own local coordinate systems.
  apothecary: {
    art: [one(1, 61, 306), one(2, 338, 73), one(3, 929, 572), one(4, 697, 567)],
  },
  cartographer: { art: [one(1, 154, 522)] },
  scriptorium: { art: [one(3, 879, 218), one(4, 118, 562)] },
  noctua: { art: [one(2, 0, 0, 30, 36, .86), one(3, 1000, 640, -30, -36, .86)] },
  'red-letter': {
    art: [one(0, 178, 165), one(1, 744, 493), one(2, 880, 136)],
    actor: [whole(880, 136)],
  },

  // Kinetic. Keep the hanging mobiles attached to the ceiling and ensure the
  // wheel, vanes, escapements and bearings are round at any aspect ratio.
  'newton-cradle': { art: [one(3, 97, 74), one(4, 941, 559)] },
  sandglass: { art: [one(5, 882, 122)] },
  cantilever: {
    art: [one(2, 852, 0), pin(3, 4, 819, 586), one(5, 113, 586)],
    actor: [whole(212, 0)],
  },
  'marble-run': {
    art: [pin(6, 9, 845, 158), pin(10, 21, 500, 115), one(22, 851, 225),
      one(23, 152, 494, 0, 15), one(24, 239, 511, 0, 31)],
    actor: [marble(1, 39, 0), marble(2, 39, -9.75), marble(3, 39, -19.5), marble(4, 39, -29.25)],
    still: [one(1, 305, 76), one(2, 701, 76), one(3, 650, 557), one(4, 42, 244)],
  },
  pinwheel: { actor: [one(1, 137, 168), one(2, 845, 215), one(3, 939, 358)] },
  'punch-card': {
    art: [pin(0, 3, 500, 98), one(5, 500, 522)],
    actor: [pin(0, 1, 500, 98)],
  },
  crankshaft: { art: [one(4, 82, 73), one(5, 865, 539), one(6, 884, 476)] },
  millpond: { art: [one(5, 912, 368, -46, -135, .76)], actor: [pin(0, 1, 912, 368, -46, -135, .76)] },
}

// Keep the scenery above the composer in both orientations. Move the banks as
// well as the buildings so the wheel meets the pond and the tower sits on rock.
const adjustments = {
  millpond: [
    ['M0 358Q105 241 300 368T778 274L1000 333V640H0Z', 'M0 223Q105 106 300 233T778 139L1000 198V640H0Z'],
    ['M0 339Q213 413 436 410T807 342L1000 343V640H0Z', 'M0 204Q213 278 436 238T807 207L1000 208V640H0Z'],
    ["y='368' width='1000' height='272'", "y='233' width='1000' height='407'"],
    ['translate(88 417) scale(0.82)', 'translate(88 292) scale(0.82)'],
  ],
  breakwater: [
    ["cx='891' cy='291'", "cx='940' cy='275'"],
    ['M0 375Q130 415 194 468L326 502H0ZM1000 318L858 426 752 465 668 506H1000Z',
      'M0 253Q113 272 194 323L326 355H0ZM1000 165L858 273 752 312 668 353H1000Z'],
    ["y='492' width='1000' height='148'", "y='339' width='1000' height='301'"],
    ['M1000 407L966 398 895 414 836 449 811 478 765 484 731 543 819 561 1000 558Z',
      'M1000 254L946 245 870 261 811 296 770 322 743 331 708 383 819 362 1000 368Z'],
    ['M815 483L851 489 879 429 895 501 951 478 967 415 1000 436 1000 562 792 553Z',
      'M790 330L826 336 854 276 870 348 926 325 942 262 1000 283 1000 369 767 363Z'],
    ['M0 532Q65 520 163 554T378 577Q344 579 330 550Q370 574 428 562T727 564Q704 535 764 510Q745 525 752 542Q803 511 873 537T1000 501V640H0Z',
      'M0 531Q105 542 177 557T347 558Q410 534 480 551T672 550Q775 502 870 527T1000 503V640H0Z'],
    ['M0 562Q90 622 179 586T455 602Q534 639 661 595T865 580Q947 572 1000 551V640H0Z',
      'M0 574Q104 563 193 592T434 597Q604 557 707 590T1000 559V640H0Z'],
    ['M0 542Q95 531 172 563T345 578M716 565Q703 530 765 510Q746 522 752 542Q792 518 850 534M0 562Q90 622 179 586T333 570M745 576Q808 566 865 580',
      'M0 531Q105 542 177 557T347 558M466 548Q560 574 655 554M702 537Q789 506 870 527T1000 503M67 573Q121 572 193 592M659 578Q797 606 917 589'],
  ],
  'newton-cradle': [
    ["x='-6%25' y='40%25' width='47%25' height='71.205%25'", "x='2%25' y='67%25' width='25%25' height='31%25'"],
  ],
  crankshaft: [
    ["x='48%25' y='-6%25' width='57%25' height='51%25'", "x='49%25' y='2%25' width='49%25' height='39%25'"],
    ["x='-8%25' y='37%25' width='44%25' height='66.66%25'", "x='1%25' y='66%25' width='24%25' height='32%25'"],
  ],
  'tape-echo': [
    ["x='0%25' y='-4%25' width='100%25' height='65%25' viewBox='0 0 1000 400'",
      "x='9%25' y='2%25' width='82%25' height='31%25' viewBox='0 0 1000 400'"],
  ],
}

const board = (w, h) => `<svg x='0%' y='0%' width='100%' height='100%' viewBox='0 0 ${w} ${h}' preserveAspectRatio='none'>`
function panel(svg, locations) {
  const tiles = children(inner(svg))
  const index = tiles.findLastIndex(t => t.startsWith('<g data-plane=') ||
    (t.startsWith('<svg ') && t.slice(0, t.indexOf('>')).includes("preserveAspectRatio='none'")))
  if (index < 0) throw Error('Missing drawing surface')
  const tile = tiles[index]
  const pixel = tile.includes("shape-rendering='crispEdges'")
  const [w, h] = pixel ? [320, 200] : [1000, 640]
  const wrap = pixel ? "<g shape-rendering='crispEdges'>" : ''
  // The group retains the original layer boundaries on a second pass.
  const body = tile.startsWith('<g data-plane=')
    ? children(inner(tile)).map(c => pixel ? inner(inner(c)) : inner(c)).join('').replace(/<animate data-track='1' [^>]+\/>/g, '')
    : pixel ? inner(inner(tile)) : inner(tile)
  if (!tile.startsWith('<g data-plane=') && !tile.startsWith(board(w, h) + wrap)) {
    throw Error('Unexpected drawing surface ' + tile.slice(0, 159))
  }
  const shapes = children(body)
  // Four paths of stars follow the sky gradient in the night version only.
  if (pixel && shapes[0].includes("id='fade'") && !shapes[3]?.startsWith("<path d='M44 23")) {
    locations = locations.map(p => ({ ...p, first: p.first - 4, last: p.last - 4 }))
  }
  const framed = (a, b) => wrap + shapes.slice(a, b).join('') + (pixel ? '</g>' : '') + '</svg>'
  let start = 0, result = ''
  for (const { first, last, x, y, dx, dy, zoom, motion } of locations) {
    const end = last < 0 ? shapes.length : last + 1
    if (first < start || end <= first || end > shapes.length) throw Error('Unexpected drawing order')
    if (first > start) result += board(w, h) + framed(start, first)
    const vx = num(100 * (x + dx) / w - zoom * 50)
    const vy = num(100 * (y + dy) / h - zoom * 50)
    const size = num(zoom * 100)
    const contents = framed(first, end)
    result += `<svg x='${vx}%' y='${vy}%' width='${size}%' height='${size}%' viewBox='${x - w / 2} ${y - h / 2} ${w} ${h}' overflow='visible'>` +
      (motion ? motion + contents.replace(/<animateMotion [^>]+\/>/g, '') : contents)
    start = end
  }
  if (start < shapes.length) result += board(w, h) + framed(start)
  tiles[index] = `<g data-plane='${w}'>${result}</g>`
  return svg.slice(0, svg.indexOf('>') + 1) + tiles.join('') + '</svg>'
}

export function reframe(css, name) {
  const plan = plans[name]
  if (!plan) return css
  for (const [from, to] of adjustments[name] || []) css = css.replaceAll(from, to)
  if (name === 'window-seat' || name === 'frost-hart') {
    const pane = ':root:has([data-draft-project-trigger]) [data-workspace-area="conversation"]'
    const rule = '@media(max-width:40rem){' + pane + '::before,' + pane + '::after{inset:-32% 0 0;' +
      'opacity:.85;mask-image:linear-gradient(#000 52%,#0001 60%,#0001 72%,#000 85%)}}'
    if (!css.includes(rule)) css = css.replace('@media (prefers-reduced-motion:no-preference){\n[data-workspace-area="conversation"]::before', rule + '\n$&')
  }
  return css.replace(/--sx-(art|actor|still):url\("data:image\/svg\+xml,([^"]+)"\)/g, (original, key, encoded) => {
    const locations = plan[key] || (key === 'still' && plan.actor)
    if (!locations) return original
    let svg = decodeURIComponent(encoded)
    // Each lit bumper needs the same anchor as the unlit bumper below it.
    if (name === 'high-score' && key === 'actor') {
      svg = svg.replace(/<g>(<g transform='translate\(121 179\)'.*?<\/g>)(<g transform=.*?<\/g>)(<animate [^>]+\/>)<\/g>/,
        '<g>$1$3</g><g>$2$3</g>')
    }
    return '--sx-' + key + ':' + image(panel(svg, locations))
  })
}
