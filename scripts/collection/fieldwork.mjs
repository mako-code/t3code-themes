// Fieldwork. Each plate has a specimen, an environment and a small identifying
// detail above the prompt. Individual subjects keep their proportions even in
// a very narrow pane. Extend the large branches right through the outer edges.
import {
  at, defs, dot, emblem, full, grad, ground, group, inset, line, num, oval, paint,
  path, pulse, random, repeat, shift, sky, symbol, use, wash,
} from './drawing.mjs'
import { design } from './design.mjs'
import { mix } from './contrast.mjs'

const ink = '#182637', cream = '#fff6db', lemon = '#ffd368', red = '#e55841'
const leaf = (front, back, rib = cream) =>
  path('M0 0C-12-29 2-61 36-79C47-45 38-15 0 0', back) +
  path('M0 0C-12-29 2-61 36-79Q9-35 0 0', front) +
  line('M-3 7Q10-38 36-79M9-26L6-43M14-36L32-45M20-50L20-59', rib, 1.25, .65)
function sprig(front, back) {
  return defs(symbol('frond', leaf(front, back))) +
    line('M-6 7Q40-24 64-88', back, 3) +
    at(0, 0, use('frond'), .8, -56) + at(17, -15, use('frond'), .76, 63) +
    at(39, -44, use('frond'), .66, -43) + at(53, -65, use('frond'), .58, 30) +
    at(63, -87, use('frond'), .62, -18)
}
const eye = (x, y, r) =>
  dot(x, y, r + 1.2, cream) + dot(x, y, r, '#101725') + dot(x + .24 * r, y - .35 * r, r * .27, '#ffffff')
const ring = (x, y, r, c, w = 1.5, a = 1) =>
  line(`M${x} ${y - r}a${r} ${r} 0 1 1-.01 0Z`, c, w, a)
function margin(side, y, w, h, body) {
  const corner = side === 'right'
  const top = h < 250 && y <= h / 2 + 3, bottom = y + h / 2 >= 640
  const start = top ? 0 : bottom ? 640 - h : y - h / 2
  const align = top ? 'Min' : bottom ? 'Max' : 'Mid'
  return `<svg x='${corner ? 100 - w / 10 : 0}%' y='${num(start / 6.4)}%' width='${w / 10}%' height='${num(h / 6.4)}%' viewBox='${corner ? -w : 0} ${-h / 2} ${w} ${h}' preserveAspectRatio='x${corner ? 'Max' : 'Min'}Y${align} meet'>${body}</svg>`
}
const foreground = (x, w, h, body) => ground(x, 640, w, h, at(0, -h / 2, body))
function paper({ c, dark }, { x, y = 148, sun, ground, tint, edges = '' }) {
  const randomInt = random(x)
  const base = c.canvas
  const halo = mix(base, sun, dark ? .33 : .46)
  const shade = mix(base, ground, dark ? .3 : .21)
  const texture = repeat(19, () => {
    const sx = randomInt(1000), sy = randomInt(640)
    return dot(sx, sy, randomInt(2) + .96, sx < 300 ? ground : sun, .4)
  })
  return full(sky([mix(base, tint, .12), base, shade]) + wash('sunlight', x, y, 415, sun, .27) +
    wash('green', 990 - x, 577, 298, ground, .16) + edges + texture) +
    inset(x, y, 370, 310, dot(0, 0, 123, halo, .75) + ring(0, 0, 132, sun, 1.1, .53))
}

function seeds(a, b) {
  return full(group(shift(9, -18, 14) + dot(691, 116, 3.2, a, .79) + dot(749, 91, 2.4, b) +
    dot(763, 152, 3, a, .95)) +
    group(shift(-7, 11, 12) + dot(291, 110, 3.1, a) + dot(314, 75, 2.3, b, .72)) +
    group(shift(7, -13, 16) + dot(120, 497, 2.6, a) + dot(90, 529, 3.3, b, .93) + dot(53, 515, 2.8, a)))
}

function kingfisher(p) {
  const blue = '#147c9b', night = '#163d67', jade = '#21c2c8', orange = '#f48832', gold = '#ffbd59'
  const green = '#398475', mint = '#85b77d'
  const perch = path('M-8 80Q102 105 232 53L282 16L268 37L315 26L305 33L278 39L246 62Q98 124-8 110Z', '#61443b') +
    path('M-8 79Q98 104 233 51L281 16L235 59Q116 108-8 95', '#bd8156') +
    line('M41 102Q114 111 211 75M245 51L267 37', '#eec37e', 2)
  const bird = path('M-48 21L-102 59L-77 61L-88 72L-32 44Z', night) +
    path('M-44 36L-90 61L-48 47', jade) +
    line('M-20 35L-16 68L-6 72M4 35L10 65L21 70', red, 6) +
    line('M-29 70Q-24 65-10 70M1 69Q6 63 17 67', '#a5362c', 3) +
    path('M-81 53Q-55-27 4-42Q59-49 57-1C55 58 9 87-42 38Z', blue) +
    path('M21-40C70-27 72 49 5 61Q-25 57-39 40Q22 1 21-40', orange) +
    path('M50-18Q70 33 11 57Q31 44 31 16Z', gold) +
    path('M-23-33Q-41-55-12-82C17-109 63-98 77-69L73-32L42-3Q21-33-23-33Z', night) +
    path('M-25-47C-8-112 57-101 77-69Q34-96-25-47', jade) +
    path('M68-67L144-48L69-53L43-56Z', ink) + path('M68-59L144-48L69-51Z', '#a1482d') +
    path('M8-58Q19-74 57-60L47-40L12-39', '#e66b25') +
    path('M-19-38L6-56L20-37L44-32L67-52L55-15Q35-7 19-28Z', cream) +
    path('M-72 41Q-46-17 1-28Q30-19 2 17Q-30 46-72 41Z', night) +
    path('M-77 46Q-52-15-6-27Q16-30 16-9Q-14-25-77 46', jade) +
    line('M-58 35Q-18 25-2 7M-48 25Q-19 15-6 2M-34 7L-12-4', blue, 4) +
    repeat(5, i => at(-7 + 11 * i, [ -57, -65, -71, -75, -76 ][i],
      line('M0-3L4 2', '#89eeee', 3), 1, i * 5)) +
    eye(50, -62, 7) + path('M30-67L39-72L43-69L38-65', cream)
  const water = 'M0 465H165M213 465H277M50 509H427M476 509H632M0 550H297M363 550H840M91 594H458M622 594H892M425 616H1000'
  const reed = path('M0 0Q-48-134-32-201Q-31-106 0-51Q5-104 129-147Q31-105 0 0', green) +
    line('M6 3Q36-72 29-165M-6 0Q-16-64-79-136', mint, 4) +
    at(29, -157, oval(0, 0, 7, 28, '#b96538'), 1, -3) + at(-77, -134, oval(0, 0, 6, 24, '#bc8753'), 1, -37)
  const feather = path('M0 34Q-3 15-11-3Q-14-20 0-39Q23-17 12 3L6 10L10 9Z', blue) +
    path('M0 33Q-4 9-11-3Q-14-20 0-39Z', jade) +
    path('M0 22L-7 8L0 10L11 7L5 18Z', gold) + line('M0 38V-24', cream, 1.8)
  const art = paper(p, { x: 171, sun: '#f5bb60', ground: blue, tint: mint,
    edges: line(water, jade, 2, .36) + line('M0 486H128M201 529H318M468 576H544M649 545H790', cream, 2, .56) }) +
    margin('left', 160, 360, 318, perch + at(44, 86, sprig(mint, green), .82, -44) + at(171, 13, bird)) +
    foreground(855, 290, 252, at(21, 135, reed, 1.08) + at(-14, 132, reed, .61, -22)) +
    margin('right', 79, 217, 153, at(8, -51, use('frond'), 1.7, 211) + at(-30, -85, use('frond'), 1.29, 173))
  return { art, actor: full(group(shift(-37, 0, 16) + line('M89 532h48m13 0h19M409 612h96M697 498h60', cream, 2.8, .83))),
    hero: emblem(at(0, 0, feather, 1.03, 35)) }
}

function monarch(p) {
  const edge = '#2c1f29', orange = '#ff842f', honey = '#ffbe3c', coral = '#ef6540'
  const sage = '#547865', pale = '#9eb675'
  const wing = path('M-3-6C-13-36-89-103-122-91C-135-78-113-20-86-8C-122 17-64 91-32 75Q-11 64-3 19Z', edge) +
    path('M-9-13Q-40-58-104-78Q-117-78-108-55Q-96-23-80-16L-13-4Z', orange) +
    path('M-12 1C-35-9-94-16-84 10Q-73 45-45 58Q-25 64-13 30Z', honey) +
    path('M-13 1Q-53 3-81 19Q-54 76-25 55Q-12 41-13 1Z', orange) +
    path('M-40-16Q-72-60-104-63Q-103-32-82-23', coral) +
    line('M-13-6L-74-53L-91-73M-37-23L-41-41M-72-51L-107-44M-59-41L-95-30M-37-24L-62-14M-78-56L-107-59M-80-17L-65-5M-10 2Q-53 12-84 8M-30 6L-53-10M-35 7L-76 28M-34 7L-67 41M-25 6L-49 57M-15 5L-29 57', edge, 3.2) +
    path('M-115-72Q-99-79-81-68Q-69-64-60-52L-65-46L-79-56Q-99-57-108-48Z', edge) +
    oval(-102, -65, 7.5, 3, cream) + oval(-85, -61, 4.7, 2.8, cream) +
    repeat(5, i => dot(-112 + i * 10, [-85, -83, -79, -75, -69][i], 2.8 - i * .12, cream)) +
    repeat(5, i => dot([-120, -118, -115, -109, -102][i], i * 10 - 65, 2.25, cream)) +
    repeat(6, i => dot(-78 + i * 9, [39, 50, 59, 65, 67, 65][i], 3.1, cream)) +
    dot(-88, 14, 3.7, cream) + dot(-85, 25, 2.75, cream)
  const insect = wing + group(wing, 'scale(-1 1)') +
    oval(0, 0, 9.5, 28, edge) + oval(0, 23, 6, 32, edge) + dot(0, -26, 7.2, edge) +
    dot(-3, -18, 2, cream) + dot(3, -18, 2, cream) +
    line('M0-28Q-7-61-27-68M0-28Q7-61 27-68', edge, 2.6) +
    dot(-27, -68, 3.3, edge) + dot(27, -68, 3.3, edge)
  const flower = repeat(7, i => at(0, 0, oval(0, -14, 7, 17, cream), 1, i * 360 / 7)) +
    dot(0, 0, 9, honey) + dot(3, 2, 4, '#df802a')
  const art = paper(p, { x: 810, y: 157, sun: '#ffa443', ground: sage, tint: coral }) +
    inset(810, 160, 390, 320, at(-2, 4, insect, 1.12, -21)) +
    defs(symbol('bloom', flower)) +
    foreground(152, 304, 232, at(21, 119, sprig(pale, sage), 1.28, 12) +
      at(-79, 116, group(use('frond') + use('frond', -36, 34)), 1.34, -22) +
      line('M-57 122Q-51-26 24-33M-86 132Q-53 33-49 12', sage, 5) +
      at(21, -32, use('bloom'), 1.6, 16) + at(-55, 27, use('bloom'), 1.12) + at(-64, 87, use('bloom'), .79)) +
    margin('left', 90, 225, 180, at(-18, -57, use('frond'), 1.43, 76) +
      at(-4, -15, use('frond'), 1.18, 110) + at(65, -91, use('bloom'), 1.53))
  const little = path('M0-2Q-37-32-29-8Q-28-3-18 1Q-22 20 0 8Q22 20 18 1Q28-3 29-8Q37-32 0-2', p.dark ? honey : coral) +
    oval(0, 1, 2.6, 12, edge)
  return { art, actor: inset(313, 140, 172, 172, group(shift(22, -11, 12) +
    at(0, 0, little, 1.03, 25) + at(-57, 48, little, .53, 12))),
    hero: emblem(at(0, 0, insect, .36, 7)) }
}

function frog(p) {
  const acid = '#c9e744', lime = '#8ed042', emerald = '#3e984d', deep = '#17634b', mint = '#9ad9ac'
  const skyBlue = '#2b92b9', toe = '#ff9425'
  const pad = (x, y, d) => at(x, y, path('M-4 0Q-7-29 0-30Q7-30 4 0', toe) +
    oval(0, -30, 7, 8, '#f68626') + oval(-1, -32, 4, 3, '#ffd156'), 1, d)
  const toes = pad(0, 0, -42) + pad(0, 0, 12) + pad(0, 0, 58) + dot(0, 0, 8, toe)
  const frogEye = dot(0, 0, 25, deep) + dot(-1, -1, 23, lime) + dot(0, 0, 20, '#fb5124') +
    path('M-1-18Q15-4 0 19Q-13 1-1-18', '#162133') + dot(-7, -9, 5.2, '#fff') + dot(9, -5, 2.7, cream)
  const animal = at(-82, 50, toes, .84, 214) +
    path('M-76 49C-120-26-55-64 13-16Q40 15 19 52Q-16 65-76 49', lime) +
    path('M-64 36Q-73-2-29-16Q-6-21 25-2L17 39Z', skyBlue) +
    line('M-52 28Q-54-4-42-10M-34 30Q-38-3-26-16M-13 34Q-13-6-5-13', lemon, 7) +
    path('M-86 38Q-48-33-29 18Q-24 47-72 54M-20 1Q-10 50 51 53C100 40 95 19 80-10', cream) +
    path('M-80 49C-85 28-63-7-45 3Q-27 18-61 38L-30 45L-58 58Q-86 59-80 49', emerald) +
    path('M-88 38Q-64-14-43 8Q-50 13-82 45', lime) +
    path('M-26-33C-1-76 59-83 89-47C115-14 106 18 57 29C13 42-46 6-26-33', lime) +
    path('M-23-18Q-7-33 38-42Q75-50 88-38Q128 7 62 19Q-1 35-23-18', acid) +
    at(68, -53, frogEye, .89, 11) + at(1, -58, frogEye, 1.17, -8) +
    line('M-9 6Q49 36 96-3', deep, 3.2) + oval(68, -15, 2.1, 3.3, deep) + oval(80, -17, 2, 3, deep) +
    line('M-16 7Q-43 61-5 65M65 36L102 41', emerald, 19) +
    line('M-19 6Q-37 47-15 59M68 33L99 38', acid, 9.5) +
    at(100, 46, toes, .87, 161) + at(-4, 65, toes, 1.08, 155)
  const dewdrop = defs(grad('rain', [[cream, 0, .87], [mint, .38, .41], ['#174963', .84, .82], [mint, 1]])) +
    dot(0, 0, 13, paint('rain')) + oval(-3, -6.5, 5.5, 3, '#fff') + dot(4, -5, 1.5, cream)
  const branch = path('M-6 129C103 7 246 27 364 34Q280 43 213 99C140 148 72 173-6 170', deep) +
    path('M-6 129C95 27 210 11 364 34Q176 54-6 154', '#56b965') +
    line('M-10 162Q146 52 364 34M49 120L70 78M89 102L134 46M149 74L181 37M206 57L234 35M84 105L152 130M139 84L203 105M193 63L249 73', mint, 2.6, .77)
  const art = paper(p, { x: 195, sun: '#c4e871', ground: '#147760', tint: '#43b49f' }) +
    margin('left', 170, 390, 344, branch + at(179, -3, animal, 1.16, -9)) +
    defs(symbol('drop', dewdrop)) +
    foreground(856, 289, 222, at(42, 136, sprig('#468e65', deep), 1.53, -46) +
      use('drop', -6, -6, 1.33) + use('drop', -22, 19, .57) + use('drop', 78, 56, .87)) +
    margin('right', 94, 250, 188, at(4, -98, use('frond'), 2.47, 208) +
      at(9, -64, use('frond'), 1.76, 182) + use('drop', -88, -14))
  return { art, actor: full(group(shift(0, 20, 7) + dot(893, 172, 4, mint) +
    dot(866, 204, 2, mint)) + group(pulse(.05, 1, 5) + dot(124, 101, 2, lemon))),
    hero: emblem(at(-16, 33, leaf(lime, emerald), .81, -2) +
      at(6, 0, dewdrop, .94)) }
}

function otter(p) {
  const fur = '#864a30', paws = '#4c302b', guard = '#b16a3b', chin = '#ffdbab', brow = '#e9b579'
  const kelp = '#246661', pale = '#79b888', sea = '#27acbf', pearl = p.dark ? '#80dddc' : '#228d98'
  const shell = path('M-16 21L-28 31H26L16 21Q59-13 25-26Q15-38 0-30Q-15-38-25-26Q-59-13-16 21', '#e56558') +
    path('M0 25L-32-14Q-31-27-21-26L-13-30L-6-27L0-33Q16-36 20-23Q31-26 35-12Z', '#ffaa75') +
    line('M-9 23L-37-12M-4 23L-22-26M0 23V-31M4 23L20-25M9 23L37-12', cream, 3.2)
  const foot = oval(0, 0, 14, 27, paws) + repeat(3, i => at(i * 7 - 7, 18, oval(0, 0, 5, 10, paws), 1, 21 - i * 19)) +
    oval(0, 4, 8, 11, guard) + repeat(3, i => dot(i * 7 - 7, 19, 2.8, guard))
  const animal =
    path('M-28 58C-28 117 67 104 83 80C90 141-66 128-51 63Z', fur) +
    path('M-65 27C-59-86 42-108 50 12C63 122-61 116-65 27Z', fur) +
    path('M-52 15Q-38-54 15-48C53-41 57 59 12 70Q-49 57-52 15Z', guard) +
    path('M-42-34Q-30-63 25-50L38-27Q21 27-16 41Q-51-1-42-34', brow) +
    at(-38, 70, foot, 1, -24) + at(14, 76, foot, 1.08, 12) +
    dot(-50, -99, 14, paws) + dot(47, -99, 14, paws) +
    oval(0, -72, 60, 49, guard) +
    path('M-56-75Q-54-101-29-99Q0-87 27-99Q52-101 55-76Q62-21 0-20Q-63-22-56-75', chin) +
    eye(-27, -77, 6.6) + eye(27, -77, 6.6) +
    oval(-9, -60, 15, 13, cream) + oval(9, -60, 15, 13, cream) +
    path('M-12-71Q0-77 12-71Q12-59 0-60Q-12-61-12-71', paws) +
    line('M0-63V-56Q-4-50-9-56M0-56Q4-50 9-56', ink, 2.3) +
    line('M-19-59L-61-64M-17-55L-61-51M-14-51L-52-39M19-59L61-64M17-55L61-51M14-51L52-39', cream, 2.3) +
    at(0, 6, shell, .82, 6) +
    path('M-48-25Q-77-4-45 19L-24 13Q-40-4-36-16M39-24Q71-6 39 22L20 16Q25-18 39-24', fur) +
    at(-25, 12, oval(0, 0, 19, 12, paws), 1, 19) + at(19, 15, oval(0, 0, 19, 12, paws), 1, -23)
  const ribbon = path('M0 0C-113-115 70-89-8-207C99-139-69-86 0 0', kelp) +
    line('M-1 0C-63-106 82-117-8-207', pale, 3.4)
  const bed = defs(symbol('kelp', ribbon)) +
    at(50, 134, use('kelp'), 1.11, 12) + at(-17, 138, use('kelp'), .91, -15) +
    at(11, 155, use('kelp'), .86, 9) + at(104, 119, use('kelp'), .81, 19)
  const waves = repeat(9, i => `M${i % 2 ? 110 : -95} ${(i + 1) * 62}` +
    repeat(8, () => 'q44-18 81 0t81 0'))
  const shimmer = ring(0, 0, 162, pearl, 1.4, .45) +
    line('M-116-107A154 154 0 0 1 124-96M127 75A158 158 0 0 1-112 109', cream, 3.2, .55)
  const art = paper(p, { x: 809, y: 170, sun: '#4bd8ca', ground: '#148796', tint: sea,
    edges: line(waves, pearl, 1.25, .16) }) +
    inset(809, 170, 375, 336, at(0, 0, shimmer, .97) + at(0, 0, animal, 1.11, 29)) +
    foreground(180, 345, 251, bed) +
    margin('left', 86, 211, 170, at(56, -91, use('kelp'), .81, 132) + at(22, -86, use('kelp'), .89, 175))
  const bubbles = ring(0, 0, 11, pearl, 2) + ring(25, -31, 5, pearl, 1.8) + dot(-2, -4, 2.2, cream)
  return { art, actor: inset(280, 496, 130, 170, group(shift(0, -26, 13) + at(13, 37, bubbles, 1.22))) +
    inset(695, 114, 139, 158, group(shift(-5, -12, 9) + at(0, -6, bubbles, .85, -25))),
    hero: emblem(at(0, 0, shell, 1, -12)) }
}

function bumblebee(p) {
  const golden = '#ffb924', brown = '#4a3030', orange = '#df671e', pollen = '#ffdc47'
  const wings = p.dark ? '#bee2ec' : '#97cdda'
  const spruce = '#397657', jade = '#80ad61'
  const plant = path('M-12 202Q-17 74 0 0H6Q-8 118-2 202', spruce) +
    at(-9, 148, leaf(jade, spruce), 1.2, -91) + at(-4, 119, leaf(jade, spruce), .92, 40)
  const dome = path('M-49 0Q-43-36 0-39Q43-36 49 0Q0 21-49 0', '#af4321') +
    path('M-48-6Q-32-48 12-35Q4-9-48-6', orange) +
    repeat(14, i => {
      const row = i < 8 ? i : i - 7
      return dot(row * 10 - 36, (i < 8 ? -18 : -29) + (row - 3.5) ** 2 * .87, 2.6, pollen)
    })
  const bloom = plant + repeat(11, i => {
    const x = (i - 5) * 8
    return at(x, -6, path('M0 0Q-21 28-13 53Q-9 76 1 74Q23 70 13 32Q8 9 0 0', i % 2 ? '#f27770' : '#d45660') +
      line('M0 13Q-7 39 0 60', '#ffbc8f', 2, .6), i % 2 ? .98 : .81, -12 * (i - 5))
  }) + dome
  const wing = path('M0 0C-76-24-92-99-45-84C-17-75-3-31 0 0', wings, .89) +
    line('M-1 0C-76-24-92-99-45-84C-17-75-3-31-1 0M-5-8L-57-79M-23-33L-21-57M-42-56L-66-61', cream, 2.1, .84)
  const bee = at(-9, -14, wing, 1, 65) + at(-16, -16, wing, 1.13, -16) +
    line('M-7 23L-14 55L-37 60M16 21L19 51L32 57M45 14L64 38L84 34', ink, 5.3) +
    dot(-14, 48, 12, orange) +
    path('M-71 21L-97 27L-75 7C-57-40-19-49 20-28Q66-3 21 24C-10 45-51 43-71 21Z', ink) +
    path('M-58-10Q-42-27-30-31Q-55 0-35 36L-54 31Q-67 10-58-10M-10-33Q4-35 19-28Q-7-10 9 32L-15 38Q-31-5-10-33', golden) +
    oval(11, -2, 31, 35, brown) + repeat(12, i => at(11, -2, line('M-7-31L4-37', brown, 5), 1, i * 30)) +
    path('M-8-29Q13-55 38-25L25-14Q17-21-4-21Z', pollen) +
    dot(50, -1, 26, ink) + eye(59, -6, 8) +
    line('M42-18Q34-51 53-59M58-22Q75-51 91-45', ink, 4.3) +
    dot(53, -59, 5, brown) + dot(90, -44, 5, brown) + line('M68 13L82 26', brown, 4)
  const art = paper(p, { x: 206, y: 149, sun: '#ffd343', ground: jade, tint: '#fac37d' }) +
    inset(210, 144, 364, 286, at(0, 31, bee, 1.24, 14)) +
    foreground(802, 396, 208, at(-62, -37, bloom, 1.1, -9) + at(87, 6, bloom, .87, 12)) +
    margin('left', 557, 310, 168, at(37, -5, bloom, 1.21, 20)) +
    margin('right', 102, 210, 204, at(7, -73, sprig(jade, spruce), 1.23, -163))
  const cell = path('M0-18L15.6-9V9L0 18L-15.6 9V-9Z', golden) +
    path('M0-18L15.6-9L0 0L-15.6-9Z', pollen) + path('M0 0L15.6-9V9L0 18Z', orange)
  return { art, actor: seeds(golden, pollen) + inset(210, 144, 364, 286,
    at(0, 31, group(pulse(.21, .94, 4) + line('M-70-79Q-47-57-31-26M26-77Q22-54 8-29', cream, 3)), 1.24, 14)),
    hero: emblem(at(0, -14, cell) + at(-18, 16, cell) + at(18, 16, cell)) }
}

function panda(p) {
  const pumpkin = '#ec6933', body = '#c74a22', rust = '#90351f', brown = '#522828', paw = '#37202b', white = '#fff4dc'
  const green = '#547845', citrine = '#b7bd58'
  const ear = path('M-54-13Q-81-62-61-65Q-38-68-15-39L-31-12Z', white) +
    path('M-49-20Q-65-54-56-54Q-45-55-27-36L-37-15Z', brown)
  const half = ear +
    path('M-3-47C-57-52-71-9-67 3L-76 6L-67 12L-70 20Q-47 55-2 53L3 14Z', pumpkin) +
    path('M-69 1L-42-9Q-14 3-9 22L0 29V51Q-49 61-70 18L-65 11L-75 7Z', white) +
    path('M-49-12Q-22-20-10 9L-35 47Q-55 43-59 35L-45 21Q-64 8-49-12Z', rust) +
    path('M-47-21Q-37-34-18-28Q-7-25-13-14L-26-16L-36-14Q-41-12-47-21Z', white) +
    eye(-32, 3, 8)
  const head = group(half + group(half, 'scale(-1 1)') +
    path('M-8-45L0-56L8-46L10 15H-10Z', pumpkin) +
    oval(0, 29, 28, 21, white) + path('M-12 17Q0 11 12 17Q12 28 0 29Q-12 28-12 17Z', paw) +
    line('M0 26V32Q-8 39-13 32M0 32Q8 39 13 32', paw, 2.4) +
    line('M-60 12L-85 8M-60 19L-86 21M60 12L85 8M60 19L86 21', cream, 1.65))
  const tail = path('M-20-10C60-109 149-34 134 27S60 121-4 94C-28 85-16 60 8 61C102 62 73 3 39 5L-20 11Z', pumpkin) +
    path('M105-38Q128-26 135-3L72 10L47-18ZM135 22Q132 44 117 62L69 37L74 17ZM98 81Q79 97 55 99L48 56L64 47ZM28 59L20 101Q-43 92 1 61Z', rust)
  const arm = path('M-9-4Q-31 45 4 46Q25 46 21 9Q13-13-9-4Z', paw) +
    line('M-9 37L-9 44M1 38L1 46M11 37L11 44', '#bd7959', 2)
  const animal = tail + oval(13, 1, 81, 57, body) + oval(20, 2, 64, 46, brown) +
    path('M-42-29Q-3-74 41-48Q23-7 54 28L-25 16Z', pumpkin) +
    path('M-186 75L-110 48Q24 78 203-1V28Q14 91-118 58L-184 81Z', '#654337') +
    line('M-110 50Q17 69 192 3', '#c6935a', 5) +
    at(25, 30, arm, 1.01, 3) + at(-95, 29, arm, 1.05, 18) + at(-42, -4, head, 1.08, 12)
  const art = paper(p, { x: 810, y: 145, sun: '#f9bd6c', ground: green, tint: '#ec8049' }) +
    margin('right', 136, 405, 272, at(-184, 0, animal, 1.06)) +
    margin('left', 536, 286, 208, at(-50, 201, sprig(citrine, green), 2.04, 4) + at(14, 123, use('frond'), 1.89, 49) +
      at(20, 33, use('frond'), 1.42, 37)) +
    margin('left', 68, 238, 136, at(-14, -42, use('frond'), 1.78, 70) + at(16, -71, use('frond'), 1.43, 109) +
      at(105, -78, use('frond'), 1.05, 97))
  const drifting = leaf('#ed9a36', body)
  return { art, actor: inset(229, 167, 274, 266, group(shift(9, 18, 12) + at(-10, -49, drifting, .66, 149) +
    at(41, 61, drifting, .46, -87))) +
    inset(824, 528, 212, 171, group(shift(19, -6, 12) + at(41, 39, drifting, .88, -79))),
    hero: emblem(at(0, 1, head, .59)) }
}

export const fieldwork = [
  design('Kingfisher', 'An ink-blue kingfisher watches the water from a low branch above the reeds.',
    'water-garden', 'dark', '09252c 7be4d9 f6b56c', 'eef8f1 075d78 883b19',
    'inlay-high-tide rim-sea-glass row-clarity', kingfisher),
  design('Monarch', 'A monarch traced in tangerine and charcoal over a bank of daisies.',
    'bitter-orange', 'light', '241d20 ffba67 97daa2', 'fff3de 99340f 315c3f',
    'inlay-dahlia rim-sundown row-wash', monarch),
  design('Tree Frog', 'A red-eyed tree frog grips a rain-dappled leaf with its bright orange toes.',
    'moon-jelly', 'dark', '0a2521 c2e987 69dfc3', 'f1f8e6 285d29 00665a',
    'inlay-night-garden row-pillow rim-northern-arc', frog),
  design('Sea Otter', 'A floating otter cradles a shell in a circle of sea foam.',
    'water-garden', 'dark', '092537 6cdcd4 f9b685', 'e9f8f6 14567b 8b3724',
    'inlay-seabreeze rim-cold-front row-soft-lift', otter),
  design('Bumblebee', 'A pollen-laden bee visits pink coneflowers under a honey-coloured sun.',
    'maidenhair', 'light', '271f16 ffcc69 f89980', 'fff8df 7b420c 8c362e',
    'inlay-dahlia rim-gilt-edge row-pillow', bumblebee),
  design('Red Panda', 'A red panda curls its striped tail over a branch among falling leaves.',
    'red-crown', 'light', '211b1b fca87e c0d97c', 'fff3db 963915 365326',
    'inlay-cedar-grove row-soft-lift rim-sundown', panda),
]
