// A small paper theatre. Cast two short, crisp shadows from the cut edge and
// leave a line of lighter stock showing on the opposite side.
import {
  at, box, defs, dot, emblem, full, grad, ground, group, inset, line, num,
  oval, paint, path, pulse, random, repeat, shift, sky, symbol, use, wash,
} from './drawing.mjs'
import { design } from './design.mjs'
import { mix } from './contrast.mjs'

const ink = '#1c1832', white = '#fffaeb', butter = '#ffdf91', gold = '#ffb848', coral = '#f2715c'
function cut(id, d, colour, depth = 1) {
  const layer = (x, y, fill, opacity) =>
    `<use href='#${id}' x='${num(x * depth)}' y='${num(y * depth)}' fill='${fill}' opacity='${opacity}'/>`
  return defs(`<path id='${id}' d='${d}'/>`) + layer(5, 8, ink, .15) + layer(2, 4, ink, .28) +
    layer(-.8, -1.65, white, .65) + layer(0, 0, colour, 1)
}
const star = (c = butter) => path('M0-15L4-4L15 0L4 4L0 15L-4 4L-15 0L-4-4Z', c) +
  path('M0-15L4-4L15 0H0V15L-4 4L-15 0H0Z', white, .66)
const edge = (d, c) => at(2, 3, path(d, ink, .29)) + path(d, c)
const pine = (dark, side) => path('M0 0L-39 1L-18-35L-30-32L-12-68L-21-66L0-108L21-66L12-68L30-32L18-35L39 1Z', dark) +
  path('M0 1L-39 1L-18-35L-30-32L-12-68L-21-66L0-108Z', side)
function crescent(c, dark) {
  const d = 'M15-38C-42-34-15 38 32 12C3 68-72 7-24-31Q-6-44 15-38'
  return edge(d, c) + path('M-34-11Q-29 31 25 21C-7 58-52 17-34-11', dark)
}
function clouds(c, trim) {
  const d = 'M-104 13Q-110-14-73-14Q-39-69 7-23Q64-53 72-8Q114-14 120 18H-87Q-104 19-104 13Z'
  return edge(d, c) + line('M-88 11H7M22 11H97', trim, 2.4, .45)
}
const corner = (x, y, w, h, body) => inset(x, y, w, h, body, 'top')

function giant({ dark, c }) {
  const [stone, ridge, brow, shadow, deep, low] = dark
    ? ['#6c70a5', '#474876', '#9c92c5', '#313857', '#142839', '#0d3d4a']
    : ['#a291b5', '#887a99', '#d2bbbf', '#725c7c', '#224052', '#396a70']
  const tint = dark ? '#db7192' : '#f48569'
  const sun = dark ? '#ffb97b' : '#ffba44'
  const high = dark ? '#3d3158' : '#ffc99d'
  const mountain = 'M6 38L65-40L102-22L181-91L247-30L297-65L336-4L352-15L395 70L134 78Z'
  const face = 'M6 38L105-44Q130-91 181-87L218-69L207-49L253-64L261-37L281-30L291-14L313-14L320 12Q338 15 355 24L390 69L178 84L66 59Z'
  const cap = 'M101-34L126-71Q172-114 219-70L208-47L194-53L178-26L165-42L132-21L129-42Z'
  const detail = path('M6 38L104-44L52 58M220-47L260-36L242-9L197 19L163 16M300-10L334 65H187L273 4', ridge) +
    path('M212-49L253-64L260-37L240-44L215-21M268-33L281-30L291-14L262-19Z', brow) +
    line('M157-37Q179-16 193-39M179-27L181-19M168-29L166-22M189-31L193-25', ink, 3.2) +
    path('M95-22L55 67L90 31L71 77L145-19L130-28', brow)
  const forest = repeat(14, i => {
    const s = [1.01, .72, .46, .91, .54, .62, .39][i % 7]
    return use('fir', i * 41 - 20, 32 + 11 * Math.sin(i * 1.25), s)
  })
  const skyLayer = sky([high, mix(c.canvas, tint, dark ? .51 : .49), c.canvas, low]) +
    wash('sunlight', 816, 139, 280, sun, .51)
  const hills = cut('far', 'M-10 530Q130 427 253 467T478 496Q584 425 755 469L1010 366V660H-10Z', ridge) +
    cut('low', 'M-10 450Q219 534 339 498Q507 446 762 517Q882 547 1010 493V660H-10Z', low) +
    cut('near', 'M-10 566Q151 512 348 581Q547 638 723 554Q941 472 1010 517V660H-10Z', deep)
  const legend = inset(199, 144, 406, 287, at(-185, -11,
    cut('peaks', mountain, shadow) + cut('sleeper', face, stone) + detail + cut('snow', cap, white, .81) +
    at(93, 7, clouds(white, tint), .81) + at(270, 56, clouds(brow, stone), 1.18) +
    cut('chest', 'M6 38Q82 6 177 55Q265 98 393 65L293 99L156 114L62 76Z', low) +
    cut('beard', 'M24 49Q88 32 187 80L342 81L276 102L176 129L89 90Z', deep) +
    at(113, 90, clouds(brow, stone), .91) + at(237, 112, clouds(white, tint), .62), .94))
  const art = full(skyLayer) + defs(symbol('fir', pine(deep, low))) +
    inset(818, 147, 288, 290, dot(4, 5, 94, ink, .18) + dot(0, 0, 94, sun) +
      path('M-93 14A94 94 0 0 0 93 14Z', tint) +
      line('M-91 20H90M-75 34H82M-66 49H74', sun, 4.7)) + legend +
    full(hills) + ground(194, 640, 476, 177, at(-234, -37, forest, .93)) +
    ground(829, 640, 363, 194, at(-180, -22, forest, 1.1))
  const traveller = edge('M-37 25L-7-30L5-12L14-24L43 25Z', stone) +
    path('M-21-4L-7-30L5-12L-7-7L-12-12M3-6L14-24L26-3L17-8L12 0', white) +
    at(-23, 24, pine(deep, low), .44)
  return { art, actor: inset(783, 182, 422, 223, group(shift(22, -4, 17) +
    at(42, -38, clouds(white, coral), .74) + at(-121, 37, clouds(white, tint), .51))),
    hero: emblem(dot(15, -12, 21, sun) + traveller) }
}

function forest({ dark, c }) {
  const rust = '#cd4622', orange = '#f1782d', ochre = '#ffbb52', wine = '#8a312c'
  const [deep, green, moss, pale] = dark ? ['#0c2b34', '#155342', '#5a834c', '#b5c676'] :
    ['#214739', '#468353', '#86a457', '#dfc867']
  const brush = cut('bush', 'M-119 0Q-145-58-64-58Q-60-104-9-90Q48-110 54-57Q123-65 128 11L110 70L-121 71Z', green)
  const leaf = (hue, reverse) => path('M0 5Q-46-54 0-98Q43-70 0 5Z', hue) +
    path('M0 5Q-46-54 0-98Z', reverse) + line('M0 12V-68', deep, 1.7)
  const fox = cut('fluff', 'M-99 31Q-107-28-70-53Q-12-98 59-38C132 8 64 87-51 64Q-88 58-99 31Z', rust) +
    path('M-78-36Q-19-99 52-41Q-24-52-43 2L-64 8Z', orange) +
    at(-35, 40, oval(0, 0, 53, 18, wine), 1, 21) +
    path('M-22-26L-25-84L10-62Q30-70 51-61L85-78L82-24L48 7L13 14Z', orange) +
    path('M-14-39L-18-72L4-54M60-49L77-68L76-40', wine) +
    path('M-22-26Q9-35 29-8Q56-41 82-24L34 16L22 15Z', white) +
    line('M0-32Q9-22 18-31M42-30Q53-21 62-34', ink, 3.6) +
    path('M21-8Q30-14 38-7L30 2Z', ink) +
    cut('tail', 'M89-4C48 50 10 5-66 27L-34 45L-59 58C0 104 130 62 89-4', orange) +
    path('M-66 27Q-42 17-15 20L9 39L-12 44L9 66Q-34 78-59 58L-34 45Z', white)
  const cap = at(0, 0, path('M-7 4L-11 38H10L6 4Z', white) +
    edge('M-39 10Q-27-33 0-31Q25-29 38 10Z', coral) + dot(-13, -12, 5, white) +
    dot(0, -23, 3, white) + dot(19, -4, 5.4, white) + dot(-1, 0, 4, white))
  const bank = cut('earth', 'M-10 560Q97 480 245 540T545 562L1010 476V661H-10Z', moss) +
    cut('grass', 'M-10 563Q113 512 311 589C521 666 677 534 1010 550V660H-10Z', green)
  const surround = defs(symbol('leaf', leaf(moss, pale)) + symbol('leaf2', leaf(green, deep))) +
    repeat(8, i => at(-76 + 23 * i, 51, use(i % 2 ? 'leaf2' : 'leaf'), 1.2 + i % 3 * .32, -68 + 21 * i)) +
    at(-13, 26, cap, 1.35, -11) + at(54, 38, use('leaf'), .78, 20) + at(66, 34, cap, .71, 16)
  const den = at(0, 0, brush, 1.32) + oval(0, 11, 124, 92, deep) +
    oval(-7, 18, 106, 77, '#2b202c') + at(-2, 15, fox, 1.06, -6) +
    repeat(4, i => at(-143 + 34 * i, 106, use(i % 2 ? 'leaf' : 'leaf2'), .96, i * 25 - 39)) +
    at(112, 93, use('leaf'), 1.08, 12) + at(110, 93, use('leaf2'), .96, 48)
  const art = full(sky([mix(c.canvas, moss, .45), c.canvas, mix(c.canvas, green, .37)]) +
    wash('forest', 807, 129, 421, ochre, .36) + bank) +
    ground(183, 640, 383, 242, at(-2, -73, surround)) +
    inset(806, 151, 386, 299, den) + corner(135, 0, 274, 176,
      at(-79, -20, use('leaf2'), 1.64, 162) + at(-121, -5, use('leaf'), 1.25, 115) +
      at(-71, -9, use('leaf'), 1.08, 176))
  const drifting = at(0, 0, leaf(ochre, orange), .46, 60)
  return { art, actor: inset(226, 161, 216, 205, group(shift(-13, 16, 11) +
    at(32, -20, drifting) + at(-50, 25, drifting, .63, 53))) +
    inset(769, 556, 190, 157, group(shift(14, -6, 8) + at(31, 37, drifting, .91, -88))),
    hero: emblem(at(0, 0, cap, .91, 8) + at(-29, 33, leaf(moss, green), .36, -19)) }
}

function sparkle(seed, colour, count) {
  const rand = random(seed)
  return repeat(count, () => {
    const x = rand(1000), y = rand(620)
    return dot(x, y, .94 + rand(24) / 10, colour, .37 + rand(55) / 100)
  })
}

function sailor({ dark, c }) {
  const [navy, blue, tide, wake, dusk] = dark
    ? ['#191e49', '#37489b', '#3384ba', '#61cacc', '#644994']
    : ['#343684', '#585dda', '#66a7dc', '#a8e7ea', '#dac1eb']
  const sunset = dark ? '#f98676' : '#f9997d'
  const moon = dark ? butter : '#ffba39'
  const origami = edge('M-144-27L0 6L139-39L73 33L-74 35Z', coral) +
    path('M-144-27L-65-43L82-46L139-39L-3 15Z', '#d2375c') +
    path('M-87-24L-7-119L62-22L0 7Z', white) +
    path('M-7-119L62-22L0 7Z', butter) +
    path('M-144-27L0 6L-74 35Z', '#ff9360') + path('M-74 35L139-39L73 33Z', '#f6595b') +
    line('M-144-27L0 6M-74 35L139-39', white, 2.4, .9)
  const wave = cut('wake', 'M-169 14Q-119 53-61 36Q-11 21 41 37Q100 55 171 6C126 89-79 121-169 14', tide) +
    cut('foam', 'M-124 44Q-86 73-36 59T86 45Q5 129-124 44', wake) +
    cut('spray', 'M39 78Q108 35 159 32Q131 71 39 78', blue)
  const sea = cut('far', 'M-12 465C186 550 278 463 416 481S720 533 808 496Q913 455 1013 481V665H-20Z', tide) +
    cut('mid', 'M-18 518Q72 477 279 540T563 526Q709 492 799 544Q932 597 1012 512V664H-15Z', blue) +
    cut('shore', 'M-15 588Q104 546 294 594T664 590Q859 552 1019 609V661H-19Z', navy) +
    cut('shoreline', 'M-30 590Q194 664 386 607Q425 651 725 623Q923 661 1030 555V660H-10Z', dusk)
  const skyLayer = sky([mix(c.canvas, dusk, dark ? .51 : .64), c.canvas, mix(c.canvas, sunset, .57)]) +
    wash('fire', 806, 124, 267, moon, .37) + sparkle(76, dark ? white : blue, 44)
  const art = full(skyLayer) + inset(825, 139, 344, 270, at(0, -15, crescent(moon, gold), 2.62, -6) +
    at(52, 48, clouds(dark ? dusk : white, blue), .82) + at(19, -48, star(moon), 1.14)) +
    inset(184, 155, 366, 303, at(4, 17, origami, 1.01, -8) + at(-2, 13, wave, 1.02, -3)) +
    full(sea) + inset(749, 542, 371, 193, at(46, 26, origami, .62, 11) +
      at(48, 22, `<use href='#wake' fill='${wake}'/>`, .7))
  const actor = inset(349, 102, 236, 178, group(shift(-13, 9, 10) +
    at(-13, -2, star(moon), 1.57) + at(53, -42, star(coral), .78))) +
    inset(803, 158, 271, 288, group(pulse(.21, 1, 5) +
      at(-97, -79, star(moon), .92) + at(100, 94, star(moon), .67)))
  return { art, actor, hero: emblem(at(0, 0, star(moon), 2.32, 13) + at(29, -23, star(coral), .83) +
    at(-32, 17, star(wake), .74)) }
}

function globe({ c, dark }) {
  const [skyBlue, cyan, snow, blue, pineGreen] = dark
    ? ['#293a6a', '#74d9dc', '#cce4ff', '#425499', '#126474']
    : ['#91c7ea', '#2ab4b4', '#ffffff', '#548ac9', '#1d775e']
  const timber = '#874043'
  const house = box(-25, -31, 51, 36, '#f27150') + path('M-27 4L-27-33L-4-55L0-33V4', '#b23e46') +
    box(9, -69, 8, 24, '#aa3951') + path('M-5-61H17L38-27H-3L-9-53L-32-26L-38-31Z', white) +
    box(4, -20, 12, 12, gold) + box(-22, -19, 12, 12, butter) +
    line('M-16-20V-6M-22-13H-10M9-20V-6M2-13H16', white, 1.6)
  const tree = pine(pineGreen, cyan)
  const bubble = defs(grad('ball', [skyBlue, blue, cyan]) + grad('foot', [timber, coral, timber])) +
    dot(0, -7, 114, ink, .24) + dot(0, -12, 115, white) + dot(0, -12, 110, paint('ball')) +
    dot(31, -59, 31, butter) + path('M-104 18Q-81-3-60-6L-13-36L73-3L107 9Q93 84 2 97Q-78 93-104 18', snow) +
    at(-59, 33, tree, .95, -2) + at(-20, 33, tree, .68) + at(73, 21, tree, .63) +
    at(24, 45, house, 1.28) + path('M-93 42Q-61 28 3 39Q51 54 100 30Q51 126-50 86Z', white) +
    path('M-81 84Q0 68 81 84L105 122H-105Z', paint('foot')) +
    box(-93, 79, 186, 10, timber, 1, 4) + box(-108, 116, 216, 11, timber, 1, 4) +
    box(-99, 110, 198, 4, gold) + at(0, 99, star(butter), .77) +
    line('M-99-42Q-86-91-29-110M-103-27L-104-19M98-48Q107-23 95 6', white, 5.3, .88)
  const flake = repeat(6, i => at(0, 0, line('M0 0V-35M-9-25L0-17L9-25M-7-35L0-29L7-35', cyan, 3.8) +
    dot(0, -38, 2.8, blue), 1, i * 60))
  const canopy = cut('snow', 'M-10 494Q112 500 238 555Q402 573 540 536T852 510Q956 485 1010 466V665H-10Z', skyBlue) +
    cut('deep', 'M-10 579Q161 465 395 590Q534 626 684 567Q834 524 1011 606V660H-10Z', snow)
  const art = full(sky([mix(c.canvas, blue, .44), c.canvas, mix(c.canvas, cyan, .39)]) +
    wash('aurora', 805, 141, 344, cyan, .44) + sparkle(129, white, 47) + canopy) +
    inset(812, 157, 336, 312, at(0, -5, bubble, 1.09)) +
    inset(171, 138, 336, 253, at(-61, -7, flake, 1.78, -13) + at(84, 55, flake, .76, 11)) +
    ground(165, 619, 311, 171, at(-70, -8, tree, 1.32) + at(-6, -7, tree, .76) +
      at(84, -19, tree, .94) + at(6, -2, house, 1.26))
  const snowflakes = repeat(14, i => {
    const x = i * 37 % 144 - 72
    return dot(x, i * 47 % 119 - 87, i % 2 ? 2.5 : 3.1, white, .93)
  })
  return { art, actor: inset(812, 157, 336, 312, group(shift(6, 14, 14) + snowflakes)) +
    full(group(shift(2, 24, 13) + sparkle(726, dark ? white : blue, 11))),
    hero: emblem(at(0, 0, flake, .9, 12)) }
}

function theatre({ dark, c }) {
  const berry = dark ? '#972752' : '#c3445a'
  const velvet = dark ? '#501839' : '#941538'
  const curtain = dark ? '#d34a6c' : '#ed725e'
  const trim = dark ? butter : '#fbba48'
  const skyBlue = dark ? '#443774' : '#e1c2ed'
  const drapes = cut('back', 'M-12-10H437Q73 51 84 235Q182 472 133 670H-12Z', velvet) +
    cut('fold', 'M-12-10H349Q61 75 78 244Q157 445 84 665H-12Z', berry) +
    cut('wing', 'M-12-10H196Q30 73 66 242Q64 564 31 657H-12Z', curtain) +
    line('M-3 238L90 224M-3 251L89 237', gold, 8) +
    path('M82 229Q124 242 110 275L99 293L89 266L95 253Z', butter) +
    cut('swag', 'M-12-8H514Q388 107 234 43Q128 146-12 121Z', berry) +
    line('M-11 110Q127 133 229 32Q395 94 508-6', gold, 3.5) +
    line('M-11 105Q127 128 228 24Q388 85 489-8', butter, 2.4) +
    path('M-4-10L263-7Q184 30 88 34L186 35Q95 74-4 49', curtain)
  const medallion = edge('M0-29L9-10L31-9L14 5L19 25L0 15L-19 25L-14 5L-31-9L-9-10Z', trim) +
    path('M0-29V15L-19 25L-7 1L-31-9L-9-10Z', gold) +
    line('M0-29L0 3L-19 25M-31-9L0 3L31-9', white, 1.4)
  const moon = crescent(butter, gold) + line('M-31-9Q-25-3-21-10M-22 14Q-18 17-11 12', velvet, 1.65) +
    oval(-27, 1, 4.5, 2.6, coral)
  const orchestra = repeat(23, i => {
    const x = 119 + i * 35
    return dot(x, 615, 10.5, velvet) + dot(x, 613, 7.5, trim) + dot(x - 1, 611, 3.4, white)
  })
  const front = cut('floor', 'M-9 598H1010V658H-8Z', velvet) + box(0, 593, 1000, 6, trim) +
    box(0, 630, 1000, 3, gold) + orchestra
  const screen = sky([mix(c.canvas, skyBlue, .73), c.canvas, mix(c.canvas, berry, .37)]) +
    wash('glow', 711, 131, 197, gold, .32) + sparkle(1918, dark ? butter : ink, 26) +
    line('M261 0V166M174 0V200M816 0V174M723 0V104', trim, 2.2, .88)
  const art = full(screen) + inset(723, 152, 238, 233, at(0, 5, moon, 2.06, -6)) +
    inset(249, 167, 229, 198, at(13, 0, medallion, 1.82) + at(-75, 35, medallion, .74)) +
    inset(816, 188, 108, 108, at(0, 4, medallion, 1.08)) +
    full(front + defs(symbol('drape', drapes)) + use('drape') + group(use('drape'), 'translate(1000 0) scale(-1 1)'))
  return { art, actor: inset(717, 164, 301, 237,
    group(pulse(.21, 1, 6) + at(-87, 72, star(trim), .72) + at(27, -17, star(trim), 1.13))),
    hero: emblem(at(0, 1, medallion, 1.22)) }
}

function dinosaur({ c, dark }) {
  const jade = '#46ac84', green = '#1b6b5b', scale = '#9bce64', peach = '#ffae6d'
  const spruce = dark ? '#0d3a3b' : '#295c49'
  const ridge = dark ? '#25565a' : '#72ae91'
  const skyBlue = dark ? '#246780' : '#84d8cc'
  const sun = dark ? '#ffb859' : '#ffe680'
  const leaf = path('M0 0Q-39-56 0-122Q44-51 0 0Z', scale) +
    path('M0 0Q-36-57 0-122L2-99L-7-84L0-85L1-69L-11-55L0-57Z', jade)
  const trunks = path('M0 0Q34-111 7-220Q61-180 20 0', spruce) +
    repeat(6, i => at(21, -178, use('fern'), 1.16, -131 + i * 50))
  const cliff = cut('ridges', 'M-14 499L145 439L264 523L376 494L492 550L702 484L807 520L945 423L1015 449V661H-14Z', ridge)
  const grove = cut('grasses', 'M-12 529Q183 512 291 578Q434 493 625 581Q750 555 1010 506V653H-11Z', green) +
    cut('forest', 'M-10 596Q152 546 344 605T686 581T1010 569V661H-10Z', spruce)
  const dino = path('M-71 0L-64 75L-30 75L-33 10M5 11L13 75L47 75L51 11', green) +
    repeat(7, i => at(-87 + i * 21, [2, -15, -28, -35, -33, -29, -28][i],
      path('M-12 6L0-22L15 1Z', peach), 1, -28 + i * 8)) +
    cut('longneck', 'M-154-7Q-104 32-75-12Q-44-52 10-29Q44-13 51-38L59-82Q52-114 84-117Q119-123 125-90Q141-89 143-75Q139-53 93-57L80-8Q72 16 69 36V87H38L33 44L-49 45V87H-82L-88 36Q-131 38-154-7Z', jade) +
    path('M-76 21Q10 51 52 3L65-32L74-75Q119-56 138-66Q131-52 93-57L80-8Q72 16 69 36L31 48H-37Z', scale) +
    line('M117-71Q125-65 140-72', ink, 2) + dot(101, -92, 6, ink) + dot(103, -94, 2, white) +
    dot(132, -78, 2, spruce) + oval(98, -79, 7, 4, peach) +
    dot(-52, -6, 10, green) + dot(-28, 8, 6, green) + dot(6, -7, 8, green) + dot(-31, -18, 5, green) +
    at(-68, 87, line('M-9 0V-8M0 0V-8M8 0V-8', scale, 4)) + at(55, 87, line('M-9 0V-8M0 0V-8M8 0V-8', scale, 4))
  const meadow = cut('meadow', 'M-159 75Q-102 69-85 61Q11 52 85 61Q144 59 159 84Q137 139-22 133Q-125 133-159 75', green) +
    oval(-9, 79, 91, 13, spruce, .64)
  const egg = edge('M-25 3Q-23-23 0-35Q22-34 25 3Q28 33 0 35Q-28 33-25 3Z', white) +
    dot(-8, -14, 7, jade) + dot(12, -6, 5.3, scale) + dot(5, 17, 7, jade) + dot(-14, 9, 4, green)
  const art = full(sky([mix(c.canvas, skyBlue, .42), c.canvas, mix(c.canvas, ridge, .58)]) +
    wash('sunshine', 164, 155, 349, peach, .4) + cliff + grove) +
    defs(symbol('fern', leaf)) + inset(197, 149, 393, 298, dot(4, -2, 124, sun) +
      meadow + at(0, -9, dino, 1.03, -3) + at(116, 117, use('fern'), 1.05, 29) +
      at(-106, 113, use('fern'), .61, -51) + at(-123, 116, use('fern'), .88, -16)) +
    ground(833, 640, 333, 224, at(30, 21, trunks, .81, 4) + at(-55, -29, egg, 1.71, -12) +
      at(6, -4, egg, 1.42, 16) + at(89, 11, use('fern'), 1.05, 31)) +
    corner(890, 0, 220, 183, at(119, -23, use('fern'), 1.63, -118) + at(114, -7, use('fern'), 1.39, -147))
  return { art, actor: inset(774, 154, 410, 227, group(shift(-21, 2, 19) +
    at(42, -31, clouds(white, skyBlue), .97) + at(-80, 46, clouds(white, ridge), .56))),
    hero: emblem(at(0, -1, egg, .94, 11)) }
}

export const papercraft = [
  design('Sleeping Giant', 'A snowcap slips over a sleeping mountain, with a folded forest below.',
    'red-crown', 'light', '1d203b ffb693 bbadff', 'fff3ee 8c3555 3e4587',
    'inlay-paper-peaks row-soft-lift rim-sundown', giant),
  design('Bramble Den', 'A napping fox curls around a white-tipped tail in a little woodland theatre.',
    'bitter-orange', 'dark', '11281e ffb664 b2db83', 'fbf7e4 914020 2a5c35',
    'inlay-cedar-grove rim-gilt-edge row-pillow', forest),
  design('Star Sailor', 'Folded coral boats bob over lilac waves, guided by a paper moon.',
    'paper-whale', 'dark', '171934 9dc5ff f8ae94', 'fcf2fc 404797 9c342f',
    'inlay-seabreeze rim-northern-arc row-wash', sailor),
  design('Snow Globe', 'Flakes float above a tiny red cottage in a wooden snow globe.',
    'moon-jelly', 'light', '15243d 88dae6 fdafa0', 'f4faff 235194 195d62',
    'inlay-alpine-lake rim-cold-front row-pillow', globe),
  design('Lunar Theatre', 'A crescent moon and gilt stars take a bow between berry-coloured curtains.',
    'lyra', 'dark', '21162e f7ce84 ff92b3', 'fff3ed 8e214c 713b76',
    'inlay-moon-phases rim-gilt-edge row-inkwell', theatre),
  design('Dinosaur Club', 'A long-necked green dinosaur, spotted eggs and a jungle of cut leaves.',
    'paper-whale', 'light', '0c2b2c 9add99 ffbb6d', 'f4f9e3 155e4b 8b4416',
    'inlay-night-garden rim-sea-glass row-pillow', dinosaur),
]
