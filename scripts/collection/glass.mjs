// Glass. Use gradients for volume, narrower bands for refraction, a sharp
// reflected strip light and a soft pool of coloured light below each object.
import {
  at, box, defs, dot, emblem, full, grad, group, inset, line, num, oval, paint,
  path, pulse, repeat, shift, sky, spin, symbol, use, wash,
} from './drawing.mjs'
import { design } from './design.mjs'
import { mix } from './contrast.mjs'

const white = '#ffffff', navy = '#101439'
const fade = (id, tint, a = 1) => grad(id, [[tint, 0, a], [tint, 1, 0]], 'radial')
const radial = (id, x, y, radius, stops) =>
  grad(id, stops, 'radial').replace("id='", `cx='${x}' cy='${y}' r='${radius}' id='`)
const ring = (radius, colour, weight, opacity) => line(`M0-${radius}a${radius} ${radius} 0 1 1-.01 0Z`, colour, weight, opacity)
const base = ({ c, dark }, a, b, x = 170, layers = '') => {
  const edge = mix(c.canvas, a, dark ? .21 : .17)
  const ground = mix(c.canvas, b, dark ? .27 : .19)
  return full(sky([edge, c.canvas, ground]) + wash('main', x, 178, 412, a, .31) +
    wash('opposite', 1000 - x, 607, 403, b, .34) + layers)
}
const glint = (x, y, r = 1) => at(x, y, path('M0-13Q1 0 12 0Q1 0 0 13Q-1 0-12 0Q-1 0 0-13Z', white) +
  dot(0, 0, 2.2, white), r)
const shadow = (x, y, w, h, opacity = .51) => oval(x, y, w, h, paint('shadow'), opacity)

function marble({ dark, c }) {
  const aqua = '#4dedd8', skyBlue = '#299ee0', ink = dark ? '#0c2960' : '#1f4c82', mint = '#c9fff6'
  const glass = radial('water', .33, .29, .77, [
    [mint, 0, .35], [skyBlue, .34, .82], [ink, .57], ['#1367ab', .74],
    [aqua, .91], [mint, .954], [ink, .99],
  ]) + grad('wave', [aqua, skyBlue, '#2041a2', '#37dbd6', mint], 'diagonal') +
    grad('strip', [[white, 0, .97], [mint, .45, .29], [aqua, 1, 0]]) +
    radial('rim', .5, .5, .5, [[mint, 0, 0], [mint, .74, 0], [aqua, .94, .36], [white, .99, .85]])
  const sphere = dot(0, 0, 99, paint('water')) + dot(0, 0, 99, paint('rim')) +
    path('M-97-9C-63 48 33-73 90-35C48-55 67 22 17 26C-19 31-63 40-97-9', paint('wave')) +
    path('M-93 17C-49 57-9 10 5 31Q35 72 92 19Q28 109-40 69C-74 52-78 26-93 17', paint('wave'), .86) +
    line('M-86-3Q-50 13-22-9C7-30 52-49 80-38M-37 60Q23 88 64 42', mint, 1.6, .82) +
    path('M-84-33A91 91 0 0 1 38-83Q-6-94-48-45Q-78-11-84-33', paint('strip')) +
    path('M58-70Q86-53 86-25L74-29Q72-46 58-70', white, .62) +
    at(-38, -66, oval(0, 0, 21, 6, white, .83), 1, -30) + dot(-65, -44, 5, white, .9) +
    line('M-73 56A92 92 0 0 0 53 76M85-8Q95 19 77 42', mint, 2.8, .83) +
    ring(99, white, 1.8, .74)
  const art = base({ dark, c }, '#25bcde', '#41e6bc', 188,
    line('M-20 558Q272 642 500 559T1040 507M400 680Q770 475 1100 549', aqua, 1.8, .28)) +
    defs(glass + fade('shadow', navy) + fade('pool', aqua) + symbol('ball', sphere)) +
    inset(193, 159, 386, 318, shadow(1, 87, 167, 47) + oval(39, 93, 147, 32, paint('pool'), .91) +
      use('ball', -21, -16, 1.12) + shadow(90, 101, 82, 19, .74) +
      use('ball', 92, 54, .49) + use('ball', 136, -55, .19)) +
    inset(811, 546, 375, 228, shadow(0, 59, 158, 33) + use('ball', 36, -4, .67) +
      at(-56, 20, use('ball'), .45, -32) + at(-121, 35, use('ball'), .29, -66)) +
    inset(884, 91, 220, 180, use('ball', 42, -32, .44, .7) + use('ball', -35, 29, .19, .58))
  return { art, actor: inset(193, 159, 386, 318, group(pulse(.21, .94, 6) +
    glint(-87, -101, 1.3) + glint(66, 14, .8)) + group(shift(10, 0, 8) +
    line('M-41 109Q8 124 48 107', white, 1.6, .73))),
    hero: emblem(defs(glass) + at(-6, -2, sphere, .34) + dot(30, 19, 9.5, paint('water')) + glint(-23, -29, .61)) }
}

function opal(p) {
  const lavender = '#a380f2', pink = '#ff99ac', blue = '#5276de', peach = '#ffd099', green = '#61f6d7'
  const shade = p.dark ? '#4a328b' : '#8b64c6'
  const glass = radial('opal', .61, .49, .6, [
    [peach, 0], [pink, .23], [lavender, .49], [blue, .7], [green, .87], [shade, .99],
  ]) + grad('fire', [[green, 0, 0], [green, .3, .88], [white, .57], [peach, .68], [pink, .86], [pink, 1, 0]], 'diagonal') +
    grad('lilac', [[shade, 0], [lavender, .4, .56], [white, .74, .92], [green, .92]], 'diagonal') +
    grad('light', [white, [white, .65, .67], [white, 1, 0]], 'diagonal')
  const pebble = path('M-119-19C-109-86-6-130 67-85S140 45 68 85Q16 125-59 83Q-136 42-119-19', paint('opal')) +
    path('M-106-30C-78-64-15-16 7-63S84-83 111-28Q100-49 67-12C0 49-33-45-106-30', paint('fire'), .66) +
    path('M-105 28Q-63-2 2 47C51 91 53-20 111-11Q112 27 96 48C30 134-80 95-105 28', paint('lilac'), .73) +
    path('M-113 0Q-82 57-9 29Q20 24 72-20C113-62 128 26 74 61Q94 11 57 23Q-32 99-113 0', paint('fire'), .66) +
    path('M-108-27Q-62-121 62-79Q-35-81-67-18Q-97 20-108-27', paint('light'), .86) +
    path('M-105 16Q-54 101 73 66Q8 124-88 47', white, .32) +
    line('M-94-44Q-59-89-17-88M97-49Q115-20 109-2M-65 71Q-14 102 36 94', white, 4, .86) +
    at(-64, -64, oval(0, 0, 22, 6, white), 1, -27) + dot(-87, -41, 5, white)
  const flares = path('M-20 248C339 628 657-92 1034 136L1080 0L-34 0Z', paint('haze'), .37) +
    line('M-20 248C339 628 657-92 1034 136M-20 270C331 664 623-75 1029 171', white, 1.7, .45)
  const art = base(p, pink, lavender, 831, defs(grad('haze', [[green, 0, 0], [pink, .54], [peach, 1]], 'diagonal')) + flares) +
    defs(glass + symbol('stone', pebble) + fade('shadow', shade)) +
    inset(815, 168, 370, 329, shadow(-9, 94, 183, 46, .74) +
      at(4, -26, use('stone'), 1.18, -28) + at(-108, 12, use('stone'), .51, -53) +
      at(69, 92, use('stone'), .37, 17)) +
    inset(175, 530, 343, 254, shadow(3, 73, 158, 43) +
      at(-13, -9, use('stone'), .85, 17) + at(77, 54, use('stone'), .41, -21)) +
    inset(122, 102, 240, 193, at(-23, -6, use('stone'), .58, 51))
  const actor = inset(815, 168, 370, 329, group(shift(-7, -13, 9) +
    group(pulse(.29, 1, 6) + glint(-104, -48, 1.55) + glint(55, 37, .88)) + glint(-10, -85, .45)))
  return { art, actor, hero: emblem(defs(glass) + at(0, 0, pebble, .35, -11) + glint(-21, -19, .69)) }
}

function prism(p) {
  const jade = '#55e6e2', corn = '#6369fa', lilac = '#ce8dfd', pink = '#ffaeec'
  const blue = p.dark ? '#244fc8' : '#365bbd'
  function film(key, a, b) {
    return grad('top' + key, [[white, 0, .86], [a, .43, .73], [b, .8, .86], [a, 1, .95]], 'diagonal') +
      grad('edge' + key, [[white, 0], [a, .05], [b, .41], [white, .49], [a, .5], [blue, .57], [b, .97], [white, 1]], 'right')
  }
  function panel(key) {
    const top = 'M-131-7L-10-66Q0-71 10-66L131-7Q142-1 131 5L10 65Q0 70-10 65L-131 5Q-141-1-131-7Z'
    return path('M-136-2V15Q-136 21-131 24L-10 84Q0 90 10 84L131 24Q136 21 136 15V-2L0 56Z', paint('edge' + key), .9) +
      path(top, paint('top' + key)) +
      path('M-92-22L-51-42L70 35L27 56M-44-45L-30-52L91 25L76 32', white, .26) +
      line(top, white, 2, .92) + line('M-132 18L-9 79Q0 84 9 79L132 18M0 68V85', white, 1.7, .82)
  }
  const material = film('j', jade, corn) + film('p', pink, lilac)
  const sheets = defs(material + symbol('j', panel('j')) + symbol('p', panel('p')) + fade('shadow', blue)) +
    inset(197, 162, 393, 324, shadow(1, 106, 192, 49) + use('j', 0, 40) +
      use('p', 0, -21, 1, .92) + use('j', 0, -82, 1, .88)) +
    inset(806, 539, 373, 211, shadow(24, 55, 152, 41) +
      use('p', 44, -18, .8) + use('j', -64, 18, .56))
  const rays = repeat(3, i => {
    const y = 116 + 52 * i
    return path(`M195 ${y}L1010 ${y - 206}V${y - 181}Z`, [jade, pink, lilac][i], .25)
  })
  const beam = line('M-136-10L-12 53Q-2 59 12 54L135-10', white, 3.2, .58)
  return {
    art: base(p, jade, lilac, 197, rays +
      line('M0 661L1039 338M-35 647L1039 317M207 159L1061 3', white, 1.6, .35)) + sheets,
    actor: inset(197, 162, 393, 324, group(pulse(.21, 1, 4) + at(0, -71, beam) +
      glint(-136, -82, 1.13) + glint(124, -13))) + inset(806, 539, 373, 211, group(pulse(.86, .16, 5) +
      glint(-125, 29, .85) + glint(43, -66))),
    hero: emblem(defs(material) + at(0, 11, panel('p'), .31) + at(0, -12, panel('j'), .31)),
  }
}

function helix(p) {
  const pink = '#fb609e', light = '#ffdcde', violet = '#6557ea', blue = '#43cffa'
  const cold = ['#3366d4', blue, '#e3ffff', '#9c96f9', violet, '#3042bd']
  const hot = ['#8c2c79', pink, light, '#ffb57d', pink, '#ae336e']
  const tube = (id, paintKey) => {
    const curve = 'M-100-75C-12-75 12 75 100 75'
    return symbol(id, line(curve, paint(paintKey), 44) +
      at(0, -6, line(curve, white, 3.8, .57)) +
      at(0, 13, line(curve, navy, 2.3, .25)) + at(0, 18, line(curve, light, 1.7, .85)))
  }
  const material = grad('blue', cold) + grad('pink', hot) +
    grad('wire', [violet, light, '#a685dd', white, blue], 'right') + tube('back', 'blue') + tube('front', 'pink')
  const rungs = symbol('wirework', [-100, -65, -35, 35, 65].map(x => {
    const h = Math.abs(x) === 35 ? 43 : Math.abs(x) === 65 ? 65 : 75
    return box(x - 3.5, -h, 7, 2 * h, paint('wire'), .91, 4)
  }).join(''))
  const first = use('wirework') + group(use('back'), 'scale(-1 1)') + use('front')
  const second = use('wirework') + group(use('front'), 'scale(-1 1)') + use('back')
  const assembly = defs(material + rungs + symbol('first', first) + symbol('second', second)) +
    repeat(5, i => use(i % 2 ? 'second' : 'first', (i - 2) * 200))
  const filament = line('M-10 376Q171 257 361-12M-10 395Q192 261 389-12', white, 1.2, .28) +
    line('M604 658Q784 391 1011 253M631 658Q807 397 1011 277', blue, 1.4, .38)
  const art = full(at(98, 102, assembly, 1.07, -42)) +
    full(at(900, 538, repeat(5, i => use(i % 2 ? 'first' : 'second', (i - 2) * 200)), 1.07, -42))
  const trails = group(shift(9, -4, 9) + glint(76, 158, 1.3) + glint(243, 81, .93) +
    glint(767, 556, .83) + glint(856, 607, 1.19))
  return { art: base(p, violet, pink, 150, filament) + art,
    actor: full(group(pulse(.19, .94, 6) + trails)),
    hero: emblem(defs(material + rungs) + at(0, 0, first, .35, -8)) }
}

function rings(p) {
  const fire = '#ff9241', rose = '#fb5cab', green = '#73fbc6', blue = '#6579fd', gold = '#ffd57b'
  const lens = radial('foil', .48, .5, .52, [
    '#16132c', '#060f26', '#246871', '#0a2558', '#593165', '#aa414d',
    '#edb06e', '#e6faad', '#43cab0', '#204684', '#792f6a', '#f28148', '#90b759', '#214170', '#180c23',
  ]) + grad('spectrum', [blue, green, gold, fire, rose, blue, green], 'diagonal') +
    grad('coating', [[white, 0, .85], [white, .21, .19], [blue, .32, .03],
      [navy, .48, .75], [fire, .62, 0], [gold, .92, .6], [white, 1]], 'diagonal') +
    grad('brass', ['#785453', gold, '#8e4642', '#ffd77d', '#a0653e', '#ffedbc'], 'right')
  const optic = dot(0, 0, 113, paint('brass')) + dot(0, 0, 110, '#080714') + dot(0, 0, 105, paint('foil')) +
    ring(108, white, 1.65, .9) + ring(30, paint('spectrum'), 3, .83) +
    dot(0, 0, 105, paint('coating')) + ring(72, paint('spectrum'), 2.5, .82) +
    line('M-93-29A99 99 0 0 1-24-94M49 85A96 96 0 0 0 90 36', white, 2.8, .92)
  const plate = defs(fade('shadow', navy) + lens + symbol('optic', optic)) +
    inset(816, 164, 366, 320, shadow(0, 105, 163, 40, .78) + at(0, -4, group(use('optic'), 'scale(.94 1)'), 1.17, 29) +
      at(-79, 83, group(use('optic'), 'scale(1 .42)'), .73, -7)) +
    inset(166, 534, 327, 213, shadow(8, 72, 152, 35, .89) + at(4, 7, group(use('optic'), 'scale(1 .6)'), 1.17, 9)) +
    inset(184, 116, 343, 218, group(at(23, 0, ring(123, paint('spectrum'), 1.4) +
      ring(109, paint('spectrum'), 1.6) + ring(61, paint('spectrum'), 2.1) +
      use('optic', 0, 0, .41), 1.02, -28), 'scale(1 .65)'))
  const rays = path('M820 138L-42 295V338Z', gold, .15) + path('M833 143L-19 335V371Z', rose, .18) +
    path('M827 147L-45 393V434Z', blue, .17)
  const arc = line('M-90-7A93 93 0 0 1-24-89M-79-11A83 83 0 0 1-21-76', white, 2.1, .75)
  return { art: base(p, fire, blue, 805, rays) + plate,
    actor: inset(816, 164, 366, 320, at(0, -4, group(spin(46) + arc + glint(-90, -7, .81)), 1.16)),
    hero: emblem(defs(lens) + at(0, 0, optic, .34)) }
}

function murano(p) {
  const jade = '#2cceaf', garnet = '#af184f', amber = '#fc9c31', plum = '#502046'
  const colours = [jade, garnet, amber]
  const glass = colours.map((c, i) => {
    const shadow = mix(c, plum, .61)
    const bright = mix(c, white, .69)
    return grad('wall' + i, [shadow, [c, .09], [bright, .18, .86], [c, .28, .84], [c, .6, .48],
      [shadow, .83], [c, .95], [bright, 1]], 'right') + grad('foot' + i, [shadow, c, white, c, shadow])
  }).join('') + grad('shine', [[white, 0, 0], [white, .52, .87], [white, .73, .67], [white, 1, 0]])
  function vessel(i, neck, h, curve, stripe) {
    const lip = oval(0, -h, neck + 2, 5, paint('foot' + i)) + oval(0, -h, neck - 3, 2.8, plum, .79)
    const foot = oval(0, 0, 42, 8, paint('foot' + i))
    // Each segment ends at the starting point of its mirror. Reverse the
    // controls as well as the endpoints to preserve the tangent at the lip.
    let left = `M-${neck} -${h}`, right = ''
    let previous = [neck, -h]
    for (const section of curve) {
      const command = section.length === 2 ? 'Q' : 'C'
      left += command + section.map(([x, y]) => `${-x} ${y}`).join(' ')
      const flipped = [...section.slice(0, -1).reverse(), previous]
      right = command + flipped.map(point => point.join(' ')).join(' ') + right
      previous = section.at(-1)
    }
    const silhouette = left + 'Q0 15 42 0' + right + 'Z'
    const sheen = line(left, paint('shine'), 7)
    return foot + path(silhouette, paint('wall' + i), .96) +
      group(sheen, 'scale(.72 .95)') + group(sheen, 'scale(-.89 .91)', .46) +
      line(stripe, '#ffe592', 3, .92) + at(0, 6, line(stripe, white, 1.5, .76)) +
      line(silhouette, white, 1, .61) + lip
  }
  const decanter = vessel(0, 15, 230, [[[11, -141], [19, -158], [53, -102]], [[78, -63], [58, -16], [42, 0]]], 'M-60-81Q0-60 61-81')
  const ball = vessel(1, 28, 122, [[[17, -102], [37, -95]], [[77, -66], [47, -3], [42, 0]]], 'M-55-63Q6-45 54-66')
  const flask = vessel(2, 18, 176, [[[27, -133], [48, -113]], [[69, -94], [46, -16], [42, 0]]], 'M-49-110Q4-89 49-110')
  const vessels = defs(glass + fade('shadow', navy) + symbol('tall', decanter) + symbol('low', ball) + symbol('flask', flask))
  const table = path('M-50 237L1180 313V640H-50Z', p.dark ? '#582e2c' : '#f5bc8b', .3) +
    line('M-80 236L1050 305M-100 244L1060 310', amber, 1.8, .36)
  const art = base(p, amber, garnet, 199, table) + vessels +
    inset(193, 157, 386, 314, shadow(-6, 97, 185, 33, .71) +
      use('flask', 69, 94, 1.05) + use('tall', -39, 101, 1.04) + use('low', -104, 119, .96) +
      group(use('tall', -39, 0) + use('low', -104, -13), 'translate(0 120) scale(1 -.22)', .12)) +
    inset(816, 534, 349, 240, shadow(1, 72, 152, 33, .67) +
      use('flask', -34, 69, .93) + use('low', 50, 84, 1.03))
  return { art, actor: inset(193, 157, 386, 314, group(pulse(.21, 1, 7) + glint(-50, -138, .88) +
    glint(58, -89, .75) + glint(-119, -1, .57))), hero: emblem(defs(glass) + at(-10, 34, decanter, .31) + at(15, 35, ball, .34)) }
}

export const glass = [
  design('Sea Marble', 'Polished blue marbles with clear curling ribbons and a pool of turquoise light.',
    'water-garden', 'dark', '081a2b 61e9e4 80baff', 'effbfa 005c6d 2b5396',
    'inlay-high-tide rim-mercury row-gloss glass-frosted', marble),
  design('Opal', 'Iridescent cabochons suspended in a wash of lilac, apricot and mint.',
    'moon-jelly', 'light', '1d1530 dbb4ff f5bf9e', 'fbf5ff 62449f 982d58',
    'inlay-woven-silk rim-prism-shift row-gloss', opal),
  design('Prism Stack', 'Suspended optical plates split a narrow beam into cyan, violet and rose.',
    'tape-echo', 'dark', '111832 98beff 72eadc', 'f1f8ff 32469d 04586c',
    'inlay-glass-blocks rim-split-beam row-gloss', prism),
  design('Helix', 'Two sculpted ribbons of pink and blue glass twist across the corners.',
    'strobe-print', 'light', '201531 fb9aca 87deff', 'fef2fa 943364 354999',
    'inlay-woven-silk rim-twin-trails row-soft-lift', helix),
  design('Newton Rings', 'Thin films of colour shimmer on brass-rimmed lenses.',
    'raku', 'dark', '191723 fdc780 b7b6ff', 'fff9ef 89421b 484289',
    'inlay-vinyl rim-spectral row-clarity', rings),
  design('Murano', 'A still life of hand-blown glass in amber, garnet and lagoon green.',
    'bitter-orange', 'light', '241822 f5b489 88e7cd', 'fff4e8 91314e 145f54',
    'inlay-afterimage rim-gilt-edge row-emboss', murano),
]
