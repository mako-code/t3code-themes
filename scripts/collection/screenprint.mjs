// Screen prints on tinted stock. Separate inks, a coarse dot screen and
// slightly offset impressions suggest the process, with no text in the art.
import { at, box, defs, dot, emblem, full, group, inset, line, num, oval, paint, path, pulse, repeat,
  shift, spin, symbol, use } from './drawing.mjs'
import { design } from './design.mjs'

const paper = '#fff1cb', black = '#131e28', red = '#ee462d', yellow = '#ffbd38', blue = '#2671a2'
function screen(c, size = 8, radius = 1.8) {
  return defs(`<pattern id='dots' patternUnits='userSpaceOnUse' width='${size}' height='${size}'>` +
    dot(size / 2, size / 2, radius, c) + '</pattern>')
}
const star = c => repeat(6, i => at(0, 0, box(-4, -38, 8, 76, c), 1, i * 30))
const circle = (r, c, w = 3) => line(`M0-${r}a${r} ${r} 0 1 1-.01 0Z`, c, w)
const lines = (n, gap, length, weight, tint) =>
  line(repeat(n, i => `M0 ${i * gap}h${length}`), tint, weight)
const cross = (c, a = 1) => group(line('M-16 0H16M0-16V16', c, 2) + circle(10, c, 1.5), '', a)
const tint = p => p.dark ? paper : black

function sunPress(p) {
  const cream = tint(p), tide = p.dark ? '#4c9fa7' : '#1f5a70', jet = p.dark ? '#131e31' : '#14334b'
  const orange = '#f27124'
  const sun = dot(2, 4, 125, yellow) + dot(0, -3, 125, red) + dot(-1, -3, 125, paint('dots'), .58) +
    repeat(5, i => {
      const y = 41 + i * 17
      const x = num(Math.sqrt(125 ** 2 - (y + 3) ** 2))
      return box(-x, y, x * 2, 3 + i * 1.5, p.c.canvas)
    })
  const cliff = path('M-174 104Q-127 64-96 66L-71 41L-47 50L-42 32L-27 21L-19 34L-7 32L10 50L55 53L131 88L64 106Z', jet) +
    path('M-147 104L-49 57L-25 43L-46 70L1 54L19 67L77 86L111 114Z', tide) +
    line('M-150 96L-28 91M-92 111L17 106M-54 101L44 100M39 121H122', cream, 3.8)
  const gull = path('M-42-10Q-18-15 0-3Q21-20 45-12Q18-11 0 10Q-15-6-42-10Z', cream)
  const horizon = box(0, 530, 1000, 110, tide) + box(0, 556, 1000, 85, paint('dots'), .7) +
    box(0, 604, 1000, 36, jet) + box(0, 612, 1000, 8, orange) +
    line('M29 547H210M315 547H459M416 576H697M151 589H238M54 589H112M819 549H940', paper, 4, .9)
  const boat = path('M-104-6H98L65 32H-56Z', black) + path('M-87-19L-9-24L-11-151Z', red) +
    path('M-4-19L2-143L82-19Z', paper) + path('M0-21L64-61L89-18Z', yellow) +
    line('M-68 12H42', red, 5)
  return {
    art: screen(orange) + full(horizon) +
      inset(179, 159, 359, 315, at(2, -15, sun) + at(6, 8, cliff)) +
      inset(790, 526, 332, 217, at(2, 49, boat, .82)) +
      inset(829, 136, 303, 212, at(45, 28, gull, 1.28, 12) + at(-42, -37, gull, .78, -8)),
    actor: inset(179, 159, 359, 315, group(shift(26, -8, 13) +
      at(-49, -78, group(gull, '', .88), .51, -6) + at(-3, -95, gull, .36, 11))),
    hero: emblem(dot(0, -5, 28, red) + path('M-36 11L-8-4L24 11Z', jet) +
      line('M-39 14H40M-31 22H30M-17 30H17', tide, 4.5)),
  }
}

function overprint(p) {
  const cyan = p.dark ? '#50c7f1' : '#00aacc'
  const magenta = p.dark ? '#fa6093' : '#f1216a'
  const ink = tint(p)
  const purple = p.dark ? '#714baf' : '#59358e'
  const gold = '#ffbf18'
  const registration = cross(ink, .86)
  const diagram = dot(-44, 0, 79, cyan) + dot(44, 0, 79, magenta) +
    path('M0-65.61A79 79 0 0 1 0 65.61A79 79 0 0 1 0-65.61', purple) +
    dot(0, 68, 51, gold, .94) + dot(-44, 0, 79, paint('dots'), .47) +
    at(0, 66, circle(58, ink, 2.5)) + line('M-48-85L45-85M-41-91L-41-79M42-91L42-79', ink, 2.4)
  const blocks = box(-139, -59, 88, 122, magenta) + box(-61, -58, 110, 122, cyan, .89) +
    box(42, -59, 92, 122, gold) + box(51, -52, 94, 122, paint('dots')) +
    box(-60, -57, 8, 120, purple) + box(42, -57, 7, 120, '#308852') +
    at(-38, -40, lines(8, 12, 60, 6, paper))
  const tabs = repeat(3, i => box(750 + i * 71, 0, 68, [85, 138, 106][i], [cyan, magenta, gold][i]))
  const art = screen(ink, 9, 2.2) + full(tabs + box(0, 489, 197, 98, paint('dots'), .86) +
    box(96, 508, 15, 137, cyan) + box(114, 509, 18, 139, magenta)) +
    inset(182, 152, 364, 300, at(4, -19, diagram, 1.2, -9)) +
    inset(791, 535, 407, 208, at(0, 0, blocks, 1.1, -8)) +
    inset(330, 529, 182, 146, at(15, 4, registration, 1.61))
  return { art, actor: inset(775, 151, 291, 230, group(shift(7, -4, 14) + at(-85, -14, registration))),
    hero: emblem(at(0, -5, dot(-14, 1, 21, cyan) + dot(14, 1, 21, magenta) +
      path('M0-14.65A21 21 0 0 1 0 16.65A21 21 0 0 1 0-14.65', purple) +
      dot(0, 15, 15, gold, .9) + at(0, 1, circle(37, ink, 1.7)))) }
}

function matchbook(p) {
  const coal = '#142125', ivory = '#fff2c2', teal = '#0b897d', clay = '#e74626'
  const contrast = p.dark ? paper : coal
  const head = path('M-52-44L-21-26Q0-31 23-25L56-49L50 4Q38 41 2 44Q-41 42-49 8Z', coal) +
    path('M-42-1Q-33-10-13 2Q-23 23-42-1M42-1Q33-10 13 2Q23 23 42-1', yellow) +
    oval(-27, 1, 3, 9, coal) + oval(27, 1, 3, 9, coal) +
    path('M-6 10H6L0 17Z', ivory) + line('M-15 22L-68 13M-18 25L-61 30M15 22L68 13M18 25L61 30', coal, 3.7)
  const bow = path('M0 0L-28-13V14L0 2L28 14V-13Z', red) + dot(0, 1, 7, yellow)
  const packet = box(-93, -122, 200, 257, coal, 1, 4) + box(-103, -131, 197, 251, ivory, 1, 4) +
    box(-96, -123, 184, 197, clay) + box(-96, 81, 184, 31, coal) + box(-96, 81, 184, 31, paint('dots')) +
    dot(-2, -20, 72, yellow) + at(-7, -17, head, 1.16, -11) + at(1, 39, bow, 1.16, -11) +
    at(-65, -93, star(ivory), .52) + at(59, -58, star(ivory), .31) +
    line('M-66 63H-33M31 63H58M-41-102H36', ivory, 4)
  const match = box(-5, -12, 10, 168, '#e99f47') + box(-5, -12, 3.6, 168, ivory) +
    oval(0, -8, 11, 19, red)
  const blaze = path('M-16-5Q-55-39 3-114Q1-77 21-62L34-86Q61-32 19-4Z', clay) +
    path('M-14-6Q-30-45 0-66Q2-46 19-41L24-50Q32-25 13-6Z', yellow) +
    path('M-8-6Q-13-24 0-34Q12-24 9-6Z', ivory)
  const art = screen(ivory, 7, 1.35) + inset(801, 167, 368, 325, at(17, -9, packet, .99, 14) +
    at(-127, -44, match, 1.03, -13)) +
    full(box(0, 534, 1000, 23, teal) + box(0, 560, 1000, 80, teal) + box(0, 590, 1000, 50, paint('dots'), .85)) +
    inset(184, 548, 345, 201, at(-74, 1, match, .65, 24) + at(4, -15, match, .79, -26) +
      at(1, -14, blaze, .66, -24)) +
    inset(160, 120, 313, 238, at(-33, 5, star(red), 2.09) + at(81, 57, star(yellow), .87) + at(64, -57, star(contrast), .38))
  return { art, actor: inset(184, 548, 345, 201, at(1, -14, group(pulse(.21, 1, 4) +
    line('M-69-64L-49-55M-45-123L-28-105M54-91L67-114', yellow, 4)), .66, -24)),
    hero: emblem(dot(0, 0, 36, yellow) + at(0, 0, head, .68, 7) + at(-6, 29, bow, .78, 7)) }
}

function counterpoint(p) {
  const plum = '#502968', purple = '#9b6ee4', cream = tint(p), mango = '#ffa633'
  const note = c => oval(-11, 21, 14, 10, c) + box(-3, -27, 6, 48, c) +
    path('M-3-27Q29-22 23 14Q20-11 0-5Z', c)
  const instrument = path('M-21-46Q-68-42-55-1Q-32 19-59 32C-101 82-40 118 3 109C60 113 89 73 56 33Q31 20 53-4Q63-43 21-46Z', black) +
    path('M-10-47Q-68-44-44-1Q-27 21-47 34C-94 88-26 111 5 102L29 69L4-47Z', mango) +
    box(-6, -134, 12, 192, black) + path('M-14-144L15-144L8-98H-8Z', black) +
    line('M-16-133H21M-21-120H16', cream, 4) + box(-17, 44, 34, 6, black) +
    path('M-15 76L0 111L15 76Z', p.dark ? paper : purple) +
    line('M-3-136V83M2-136V83M-34 7Q-12 0-27 31Q-35 45-23 42M32 6Q15 6 26 31Q34 42 21 41', paper, 2.67)
  const keys = repeat(14, i => {
    const x = i * 36
    return box(x, 0, 33, 134, paper) + ([1, 2, 4, 5, 6].includes(i % 7) ? box(x - 9, 0, 16, 77, black) : '')
  })
  const record = dot(0, 0, 101, p.dark ? '#2b1639' : black) +
    repeat(5, i => circle(i * 11 + 42, purple, 1.7)) + dot(0, 0, 35, mango) + dot(0, 0, 6, plum) +
    path('M-61-44L-15-97L-32-53L-62-30M-47-17L-23-32L-34-19', paper, .52)
  const art = screen(mango, 10, 2.2) + full(path('M0 0H529L0 247Z', plum) +
    path('M0 0H516L0 252Z', paint('dots')) +
    at(537, 591, box(-4, -15, 533, 155, black) + keys, 1.06, -12)) +
    inset(195, 161, 390, 322, dot(-23, -10, 124, red) + at(9, 15, instrument, 1.14, 22)) +
    inset(818, 128, 340, 250, at(21, 2, record) + at(-84, -27, note(cream), 1.27, -16)) +
    inset(163, 520, 311, 221, at(-93, -20, lines(5, 17, 226, 4, purple), .95, -8) +
      at(0, -4, note(cream), 1.95, 14) + at(-76, 26, note(mango), .96, -18))
  return { art, actor: inset(818, 128, 340, 250, at(21, 2, group(spin(16) +
    box(6, -17, 18, 8, red) + dot(-18, 0, 5, red)))),
    hero: emblem(at(4, -1, note(cream), 1.07, 15) + at(25, 16, note(red), .61, -17)) }
}

function airMail(p) {
  const redInk = '#e44639', navy = '#193b75', pale = '#fef7dc', base = tint(p)
  const colour = p.dark ? '#88ccfa' : blue
  const stripe = repeat(18, i => {
    const x = i * 59
    return path(`M${x} 0l17 25h28L${x + 29} 0Z`, i % 2 ? redInk : blue)
  })
  const stamp = box(-72, -91, 144, 182, pale) + repeat(11, i =>
    dot(-72, -80 + i * 16, 4.7, p.c.canvas) + dot(72, -80 + i * 16, 4.7, p.c.canvas)) +
    repeat(9, i => dot(-63 + i * 16, -91, 4.7, p.c.canvas) + dot(-63 + i * 16, 91, 4.7, p.c.canvas)) +
    box(-60, -79, 120, 157, navy) + dot(-5, -12, 49, redInk) +
    path('M-38 39L-28 1L-42-12L-11-3Q21-33 42-19L54-11L39-9Q13 11-2 5L-28 38Z', pale) +
    path('M21-5L-31-48L-23-18L-29-24L-20-4L-24-9L-16 9Q-6 15 21-5', '#55bfd3') +
    dot(34, -17, 2.6, navy) + at(-39, 49, lines(3, 5, 78, 2, pale))
  const envelope = box(-124, -83, 248, 166, redInk) + box(-130, -89, 248, 166, pale) +
    line('M-130-89H118V77H-130Z', navy, 3.2) +
    line('M-122-76L-5 3L109-76M-115 70L-34-17M105 69L24-17', navy, 3.8) +
    path('M-121-73L-5 11L110-73L-5 3Z', blue) +
    dot(-5, 0, 23, redInk) + path('M-7-13L-4-3L11-4L-1 4L1 13L-8 7L-17 13L-15 4L-24-4L-11-3Z', paper)
  const postmark = circle(62, base, 4) + circle(55, base, 1.5) +
    line('M-54-16L52-16M-53 20H51', base, 4) +
    at(1, -34, star(base), .35) + at(-36, -4, lines(2, 10, 72, 4, base)) +
    repeat(4, i => at(62, -23 + i * 16, line('M0 0Q24-18 54 0T114 0T189 0', base, 3)))
  const dart = path('M-42-5L48-30L10 34L-4 9Z', redInk) +
    path('M-4 9L48-30L4 13L-7 32Z', navy) + path('M-42-5L48-30L-4 9Z', p.dark ? pale : '#f78b59')
  return {
    art: full(stripe + at(-22, 615, stripe) +
      `<path d='M-3 552Q174 423 408 572T872 553' fill='none' stroke='${colour}' stroke-width='3' stroke-dasharray='12 11'/>`) +
      inset(179, 159, 358, 264, at(3, 8, envelope, 1.01, -13)) +
      inset(813, 166, 363, 286, at(42, -4, stamp, 1.22, 13) + at(-31, 49, postmark, .73, -7, .83)) +
      inset(185, 543, 331, 168, at(-52, -2, postmark, .86, 2)),
    actor: inset(757, 529, 407, 178, group(shift(-13, 9, 12) + at(67, -4, dart, 1.47, 5))),
    hero: emblem(at(0, -3, dart, .97, -7)),
  }
}

function racing(p) {
  const coral = '#ea3527', azure = '#17a3ad', ink = tint(p), deep = '#141a21'
  const flag = defs(`<pattern id='checks' patternUnits='userSpaceOnUse' width='16' height='16'>` +
    box(0, 0, 16, 16, paper) + box(0, 0, 8, 8, deep) + box(8, 8, 8, 8, deep) + '</pattern>')
  const wheel = dot(0, 0, 32, deep) + circle(21, paper, 2.2) + dot(0, 0, 16, '#51616f') +
    repeat(5, i => at(0, 0, box(-1.9, -20, 3.8, 24, paper), 1, i * 72)) + dot(0, 0, 6, coral)
  const body = oval(0, 51, 154, 8, deep, .54) + box(-151, 0, 296, 21, deep) +
    path('M-169-36L-99-42L-67-18L-6-10Q28-33 125-4L171 18H90L57 34H-58L-73-9L-151-8Z', coral) +
    path('M-71 13L84 12L55 32H-58Z', '#ae191a') +
    path('M-162-48H-97L-87-33H-155ZM120 12L170 11L177 24L115 28Z', paper) +
    path('M-65-23L-6-16Q14-59 47-24L55-15L-62-6Z', deep) +
    path('M-47-22Q-42-53-16-50Q1-47 1-27L-6-18Z', yellow) +
    path('M-23-39L4-35L0-27L-22-29Z', black) +
    box(-60, 1, 116, 5, paper) + dot(13, 3, 19, paper) + path('M4-9H21L14 17H8L15-3H4Z', deep) +
    at(-104, 13, wheel, 1.22) + at(111, 21, wheel, .96)
  const badge = path('M-23 23V-32H34V9H-19', paint('checks')) + line('M-25 34V-32', ink, 5)
  const art = flag + full(path('M-13 264L1014 12V88L-13 340Z', azure) +
    path('M-12 346L1014 95V114L-12 364Z', coral) +
    path('M-20 518H376L268 657H-20Z', coral) +
    at(0, 564, box(-4, 0, 93, 51, paint('checks')), 2.98, -10) +
    line('M369 546H1000M532 555H1000M510 593H1000', ink, 3.4)) +
    inset(814, 142, 362, 282, dot(-2, -6, 113, coral) + at(0, 0, badge, 2.91, -15)) +
    inset(195, 187, 391, 247, at(0, 3, body, 1.03, -13)) +
    inset(823, 552, 318, 202, at(-5, 0, wheel, 2.67))
  return { art, actor: inset(823, 552, 318, 202, at(-5, 0,
    group(spin(13) + path('M-6-30H6L5-24H-6Z', yellow) + box(-6, 24, 11, 5, paper)), 2.67)),
    hero: emblem(flag + at(-2, 0, badge, .99, -12)) }
}

export const screenprint = [
  design('Sun Press', 'A striped tangerine sun and a single sail on a turquoise sea.',
    'shortwave', 'light', '152934 ffad72 71dfdc', 'fff3d4 a33218 005865',
    'inlay-low-sun row-underline code-pressed', sunPress),
  design('Overprint', 'Offset inks, registration marks and halftone dots in process colours.',
    'strobe-print', 'light', '1d1e2b 61d3ed f7a0bd', 'fff7e6 005970 9d1c53',
    'inlay-risograph row-fine-outline rim-split-beam', overprint),
  design('Matchbook', 'A black cat in a bow tie guards a book of matches on a teal counter.',
    'b-side', 'dark', '1a2122 ffbd55 73dacf', 'fff1cd 9b3118 005845',
    'inlay-risograph row-inkwell rim-sundown', matchbook),
  design('Counterpoint', 'An upright bass and a spinning label on a violet and persimmon jazz poster.',
    'tape-echo', 'dark', '21162b ffbb66 cdacff', 'fdf2d9 8c280e 5b327d',
    'inlay-vinyl row-soft-lift code-pressed', counterpoint),
  design('Air Mail', 'A swallow stamp, a wavy postmark and a red paper plane between striped edges.',
    'red-crown', 'light', '15243b 92caff ffaa8b', 'fffae9 143f78 a52d1c',
    'inlay-folded-paper row-inkwell send-paper-dart', airMail),
  design('Grand Prix', 'A scarlet open-wheel racer, a chequered flag and a sweep of teal.',
    'strobe-print', 'dark', '161d25 ff9581 61dade', 'fff3de a52314 00595f',
    'inlay-afterimage rim-twin-trails row-fine-outline', racing),
]
