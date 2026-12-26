// Small models assembled from shaded, dimensioned solids and planar decals.
import {
  at, defs, dot, group, line, oval, path, pulse, repeat, shift, spin, symbol, use, wash,
} from './drawing.mjs'
import { block, contact, cylinder, face, floor, on, orb, pad, seal, set, wire } from './isometric.mjs'
import { mix } from './contrast.mjs'
import { design } from './design.mjs'

const ink = '#1c2542', white = '#fcf2da', sun = '#ffd569', clay = '#c95b43'
function tree(green, dark, h = 44) {
  return contact(-13, -12, 0, 27, 24, 12) +
    block(-3, -3, 0, 6, 6, 27, '#975941') +
    block(-14, -14, 17, 28, 28, h / 2, dark) +
    block(-18, -17, 26, 34, 33, h / 2, green, true) +
    block(-11, -11, 26 + h / 2, 22, 21, 12, mix(green, sun, .25), true)
}

function park(p) {
  const jade = '#39ad73', deep = '#157a69', tile = '#e9c892', lawn = '#9bcb66'
  const treeOne = tree(jade, deep, 60)
  const treeTwo = tree('#e99b47', clay, 40)
  const bench = contact(-17, -8, 0, 38, 17) + block(-14, -5, 0, 4, 9, 8, ink) + block(10, -5, 0, 4, 9, 8, ink) +
    block(-18, -7, 7, 36, 14, 3, '#d67c45') + block(-18, -7, 9, 36, 3, 9, '#e78f4c', true)
  const pond = floor(22, 11, 0, 40, 48, tile) + floor(25, 14, .2, 34, 42, '#3ba9bf') +
    wire([[25, 56, .3], [25, 14, .3], [59, 14, .3]], '#25708c', 2) +
    floor(35, 18, .4, 13, 3, '#7ce6dd') + floor(48, 23, .4, 7, 2, white) + floor(28, 44, .4, 16, 2, white)
  const model = defs(symbol('elm', treeOne)) + pad(144, 18, lawn, tile, '#786147') +
    floor(-72, -10, 0, 144, 21, tile) + floor(-12, -72, 0, 24, 144, tile) +
    repeat(8, i => wire([[i * 18 - 63, -10, 0], [i * 18 - 63, 11, 0]], '#fdf2d2', 1.2)) +
    pond + on(-36, -36, 0, use('elm')) + on(-53, -8, 0, use('elm'), .61) +
    on(32, -40, 0, treeTwo) + on(47, -16, 0, bench) +
    on(-39, 38, 0, use('elm'), .9) + on(-19, 51, 0, use('elm'), .49) +
    cylinder(12, 15, 0, 3, 41, ink, 'post') + orb(12, 15, 43, 7, sun, 'bulb') +
    on(48, 47, 0, oval(0, 0, 5, 2.8, deep) + dot(0, -2, 2.2, '#fff3df'))
  const satellite = pad(96, 14, lawn, tile, '#865850') + floor(-48, -11, 0, 96, 24, tile) +
    on(-15, -25, 0, treeTwo) + on(5, 9, 0, bench, 1.2) + on(29, -17, 0, use('elm'), .61)
  const butterflies = path('M0 0Q-5-9-10-5Q-11 0-5 2Q-8 9 0 4Q8 9 5 2Q11 0 10-5Q5-9 0 0Z', '#fff3b0')
  return set(p, {
    model, satellite, moving: group(shift(-13, 8, 7) + at(91, -84, butterflies, .73) + at(60, -68, butterflies, .49)) +
      group(pulse(.21, .85, 6) + wash('light', -3, -29, 21, sun, .49)),
    hero: seal(pad(48, 8, lawn, tile, '#786147') + treeOne, .7, 12),
  })
}

function hiFi(p) {
  const teak = '#b46b47', fabric = '#e08045', warm = '#fcdfa6', surround = '#426168'
  const record = dot(0, 0, 16, '#172238') + dot(0, 0, 13, '#343449') + dot(0, 0, 11, '#1d2131') +
    dot(0, 0, 5, clay) + dot(0, 0, 1.3, white)
  const floorboards = repeat(9, i => wire([[-70, -55 + i * 14, 0], [70, -55 + i * 14, 0]], '#915440', 1.1))
  const walls = block(-72, -72, 0, 144, 5, 86, surround, true) + block(-72, -67, 0, 5, 139, 86, '#edb06d', true)
  const art = face([[-66, -41, 30], [-66, 14, 30], [-66, 14, 74], [-66, -41, 74]], white) +
    face([[-66, -37, 34], [-66, 10, 34], [-66, 10, 70], [-66, -37, 70]], '#275169') +
    on(-65, -12, 56, oval(0, 0, 8, 9.2, sun)) +
    face([[-65, -37, 34], [-65, -20, 52], [-65, 1, 39], [-65, 10, 51], [-65, 10, 34]], '#f38f5b')
  const rug = floor(-30, -23, .4, 78, 71, '#1b4858') + floor(-26, -19, .5, 70, 63, '#edb570') +
    floor(-24, -17, .6, 66, 59, '#48817b') +
    repeat(5, i => floor(-18 + i * 13, -16, .7, 2, 57, '#71a097'))
  const console = block(-18, -64, 0, 78, 28, 32, teak, true) + block(-15, -36, 4, 72, 1, 23, ink) +
    repeat(8, i => wire([[-10 + i * 4, -34, 6], [-10 + i * 4, -34, 24]], [white, sun, '#f78755', '#638fa4'][i % 4], 2.5)) +
    on(40, -34, 16, oval(0, 0, 9.5, 11, '#090e1e') + oval(0, 0, 6.8, 8, '#5d6060') + oval(0, 0, 4, 5, ink)) +
    block(2, -63, 32, 38, 26, 4, ink) +
    on(18, -50, 37, group(record, 'scale(.91 .58)')) + wire([[36, -57, 38], [33, -47, 39], [20, -44, 39]], white, 2.2)
  const chair = contact(-23, -18, 0, 45, 37, 8) + block(-22, -18, 1, 43, 35, 9, teak) +
    block(-22, -19, 7, 45, 37, 15, fabric, true) + block(-22, -19, 17, 45, 10, 23, fabric, true) +
    block(-22, -11, 17, 8, 31, 14, clay) + block(15, -11, 17, 8, 31, 14, clay) +
    block(-13, -9, 21, 26, 28, 3, '#f8aa58', true)
  const speaker = block(-18, -12, 0, 36, 24, 53, teak, true) +
    block(-16, 12, 2, 32, 1, 49, ink) +
    on(0, 13, 19, group(dot(0, 0, 13, warm) + dot(0, 0, 10, '#495067') + dot(0, 0, 5, ink) +
      dot(0, -21, 5, fabric) + dot(0, -21, 2.5, warm), 'matrix(.866 .5 0 1 0 0)'))
  const lamp = cylinder(-45, -49, 0, 11, 4, ink, 'lampbase') +
    cylinder(-45, -49, 4, 2, 44, '#ae8644', 'pole') + cylinder(-45, -49, 48, 15, 19, warm, 'shade1')
  const table = cylinder(38, 17, 0, 19, 6, ink, 'leg') + cylinder(38, 17, 5, 4, 15, ink, 'stalk') +
    cylinder(38, 17, 18, 21, 4, white, 'round') + cylinder(40, 14, 23, 5, 7, '#ec8643', 'tea')
  const setTop = block(-40, -34, 0, 80, 68, 13, teak, true) + block(-38, -32, 13, 76, 64, 4, ink) +
    on(-4, 0, 18, group(record, 'scale(2 1.17)')) + wire([[27, -22, 22], [28, 7, 22], [10, 17, 22]], white, 4.5)
  return set(p, {
    right: true, model: pad(144, 11, '#cb8454', ink, teak) + floorboards + rug + walls + art + lamp + console +
      on(-24, 20, 0, chair, 1.16) + table,
    satellite: pad(98, 14, '#845238', sun, ink) + setTop,
    moving: group(pulse(.64, 1, 8) + wash('lamp', 4, -104, 49, sun, .37)),
    extra: on(-4, 0, 19, group(group(spin(9) + dot(-7, 1, 2, white)), 'scale(1 .58)')),
    hero: seal(speaker, .9, 24),
  })
}

function solar(p) {
  const jade = '#51ae89', grass = '#aad078', blue = '#254d8d', glass = '#a1e9fa'
  const panel = contact(-18, -12, 0, 36, 24) + block(-13, -9, 0, 3, 5, 14, ink) + block(10, -9, 0, 3, 5, 14, ink) +
    face([[-19, 13, 3], [19, 13, 3], [19, 13, 7], [-19, 13, 7]], ink) +
    face([[19, 13, 3], [19, -13, 14], [19, -13, 18], [19, 13, 7]], '#2b4576') +
    face([[-19, -13, 18], [19, -13, 18], [19, 13, 7], [-19, 13, 7]], blue) +
    repeat(5, i => wire([[i * 9.5 - 19, -13, 18], [i * 9.5 - 19, 13, 7]], glass, .64)) +
    repeat(3, i => wire([[-19, i * 13 - 13, 18 - i * 5.5], [19, i * 13 - 13, 18 - i * 5.5]], glass, .64))
  const propeller = repeat(3, i => at(0, 0, path('M-3 0L-5-17L2-49L5-52L3-21L3-7Z', white) +
    path('M-3 0L-5-17L2-49L4-50L-1-16L1 0Z', p.dark ? '#a8cfdf' : '#50769a') +
    path('M-1-36L2-49L5-52L4-36Z', clay), 1, i * 120)) + dot(0, 0, 6, '#759cb5') + dot(-1, -1, 3.8, '#ffffff')
  const blade = group(propeller, 'matrix(.93 .13 0 1 0 0)')
  const mast = on(-9, -27, 0, oval(12, 3, 25, 9, ink, .19) +
    path('M-6 0L-3-88H3L7 0Q0 6-6 0Z', white) + path('M0 3L1-88H3L7 0Z', '#93acbc') +
    path('M-5-14L6-12V-18L-5-20Z', clay)) + block(-15, -39, 82, 12, 16, 11, white)
  const model = defs(symbol('panel', panel)) + pad(144, 15, grass, white, '#557b6d') +
    floor(-72, -3, 0, 144, 11, '#f1deb1') + floor(-2, -72, 0, 12, 144, '#f1deb1') +
    on(-50, -42, 0, tree(jade, '#2b836c', 34), .72) + mast +
    on(32, -40, 0, use('panel')) + on(34, -9, 0, use('panel')) +
    on(-40, 27, 0, use('panel')) + on(9, 39, 0, use('panel')) +
    on(49, 26, 0, tree(jade, '#1b7968', 42), .57)
  const satellite = pad(93, 14, grass, white, '#557b6d') + floor(-5, -46, 0, 16, 93, '#f0d992') +
    block(-36, -34, 0, 36, 34, 31, white, true) + block(-38, -36, 32, 40, 38, 4, '#457295') +
    block(-31, -1, 6, 12, 2, 17, '#314361') + on(11, 12, 0, use('panel'), 1.15)
  return set(p, {
    model, satellite, moving: on(-8, -20, 92, group(spin(16) + blade)), offset: 10, size: .92,
    hero: seal(at(0, 0, propeller, 1, -12), .8, 4),
  })
}

function terrace(p) {
  const aqua = '#52cad1', lemon = '#efb34b', deep = '#28677c', tile = '#e48b6a'
  const pool = (x, y) => floor(x, y, .5, 77, 42, deep) +
    floor(x + 2, y + 3, .7, 75, 38, aqua) + floor(x + 35, y + 4, .8, 40, 36, '#399bc1', .58) +
    floor(x + 9, y + 9, .9, 18, 3, white, .7) + floor(x + 39, y + 30, .9, 28, 2, white, .7) +
    repeat(3, i => floor(x + 53, y + i * 5 + 2, .9, 22, 4, '#97f7ed', .53))
  const cabana = block(-56, -51, 0, 109, 47, 42, '#fff0d9', true) +
    block(-48, -5, 0, 82, 2, 36, deep) +
    repeat(3, i => block(-44 + i * 26, -3, 1, 21, 1, 33, '#64bdc4')) +
    block(-59, -55, 42, 118, 61, 6, white, true) + block(-51, -50, 48, 42, 41, 28, '#fff8e4') +
    block(-54, -53, 76, 48, 49, 5, tile) + block(-42, -9, 55, 23, 1, 15, deep) +
    block(43, -49, 48, 5, 43, 7, white)
  const parasol = cylinder(0, 0, 0, 2, 33, deep, 'umb') +
    repeat(8, i => {
      const spoke = n => [Math.cos(n * Math.PI / 4) * 22, Math.sin(n * Math.PI / 4) * 22, 34]
      return face([[0, 0, 45], spoke(i), spoke(i + 1)], i % 2 ? lemon : white)
    })
  const frond = path('M0 0Q2-22 34-30Q37-7 0 0Z', '#278475') + path('M0 0L34-30Q21-1 0 0Z', '#7ec877')
  const pot = cylinder(0, 0, 0, 12, 17, clay, 'vase') +
    repeat(5, i => at(0, -17, frond, i % 2 ? .74 : .63, i * 32 - 115))
  const model = defs(symbol('pot', pot)) + pad(148, 14, white, tile, deep) + pool(-58, 19) + cabana +
    on(-57, 8, 0, use('pot'), .87) + on(47, 23, 0, oval(0, 0, 27, 14, ink, .17)) +
    block(31, 22, 0, 16, 41, 6, '#e48850', true) + block(31, 22, 6, 16, 11, 3, white) + on(56, 20, 0, parasol)
  const satellite = pad(101, 12, '#f4c989', white, deep) + pool(-44, 2) +
    block(-44, -30, 0, 31, 16, 6, white) + on(21, -22, 0, use('pot'))
  return set(p, {
    right: true, model, satellite, hue: aqua, light: lemon, hero: seal(pot, 1.46, 25),
    moving: group(shift(5, -2, 7) + on(-22, 50, 2, oval(0, 0, 11, 7, '#ec684d') + oval(0, 0, 6, 3.8, aqua))),
  })
}

function vault(p) {
  const bright = '#64eff6', purple = '#9b7cf1', casework = '#313368'
  const rack = contact(-16, -16, 0, 32, 32, 6) +
    block(-16, -16, 0, 32, 32, 74, ['#747db1', '#1d224b', '#161838'], true) +
    repeat(5, i => {
      const z = i * 13 + 7
      return face([[-13, 16, z], [13, 16, z], [13, 16, z + 10], [-13, 16, z + 10]], casework) +
        wire([[-8, 16, z + 5], [3, 16, z + 5]], i % 2 ? bright : purple, 2.5) +
        on(9, 16, z + 5, dot(0, 0, 1.45, white))
    }) + repeat(5, i => wire([[16, i * 5 - 10, 4], [16, i * 5 - 10, 67]], '#3b4175', 2.3)) +
    floor(-10, -10, 75, 20, 20, casework)
  const chip = block(-27, -27, 0, 54, 54, 10, '#325576') +
    block(-22, -22, 10, 44, 44, 6, purple) + block(-17, -17, 16, 34, 34, 5, ink, true) +
    repeat(6, i => {
      const t = -19 + i * 7
      return wire([[-36, t, 0], [-32, t, 0], [-32, t, 6], [-27, t, 6]], bright, 3) +
        wire([[t, 27, 6], [t, 33, 6], [t, 33, 0], [t, 36, 0]], sun, 3) +
        wire([[27, t, 6], [33, t, 6], [33, t, 0], [36, t, 0]], bright, 3)
    })
  const model = defs(symbol('rack', rack) + symbol('chip', chip)) + pad(144, 17, '#474a82', bright, '#332955') +
    repeat(6, i => wire([[-61 + i * 4, 70, 0], [-61 + i * 4, -12 + i * 6, 0], [70, -12 + i * 6, 0]], i % 2 ? purple : bright, 1.55)) +
    on(-40, -36, 0, use('rack'), 1.24) + on(0, -34, 0, use('rack'), 1.09) + on(43, -34, 0, use('rack'), .86) +
    on(-33, 27, 0, use('rack'), .72) + on(27, 39, 0, use('chip'), .7)
  const satellite = pad(98, 13, '#454880', purple, ink) + group(use('chip'), 'scale(1.16)')
  const core = block(-11, -11, 0, 22, 22, 23, ['#d3fcff', '#50c7f7', '#826dec'], true)
  return set(p, {
    model, satellite, hero: seal(chip, .9, 2), moving: group(pulse(.21, .94, 4) +
      on(-40, -36, 94, wash('electric', 0, 0, 26, bright, .71))),
    extra: group(shift(0, -8, 7) + on(0, 0, 35, core)), offset: 8,
  })
}

function quarry(p) {
  const [cap, glint, glow] = p.dark ? ['#466592', '#c4f6ff', '#8b90fb'] : ['#a8c9ea', '#fdfcec', '#7698e5']
  function crystal(r, h, material) {
    const colours = [mix(material, ink, .12), material, mix(material, white, .55)]
    const vertex = (i, z) => [r * Math.cos(i * Math.PI / 3), r * Math.sin(i * Math.PI / 3), z]
    const tip = [r * .26, -r * .13, h + 1.6 * r]
    return on(0, 0, 0, oval(4, 2, r * 1.3, r * .71, ink, .35)) +
      [2, 1, 0, -1].map((i, k) => {
        const a = vertex(i, h), b = vertex(i + 1, h)
        return face([vertex(i, 0), vertex(i + 1, 0), b, a], colours[(k + 1) % 3], .94) +
          face([a, b, tip], mix(material, glint, k % 2 ? .35 : .65)) +
          wire([vertex(i, 0), a, tip], glint, .93, .76)
      }).join('')
  }
  const main = crystal(22, 70, glow)
  const small = crystal(15, 31, '#4bc4dd')
  const model = defs(symbol('small', small)) + pad(138, 23, cap, '#58e0d9', '#44628c') +
    block(-62, -60, 0, 87, 67, 21, cap, true) + block(26, -32, 0, 35, 44, 9, glint) +
    block(-28, 17, 0, 81, 44, 7, '#6d9ecd') + floor(-25, 18, 7, 75, 34, '#47ccdc') +
    floor(-17, 31, 7.1, 33, 3, glint) + floor(14, 43, 7.1, 18, 2, glint) +
    on(-26, -19, 21, main) + on(1, -41, 21, use('small'), 1.16) +
    on(-53, 15, 0, use('small'), 1.01) + on(38, -14, 9, use('small'), .8) +
    on(-34, 34, 0, use('small'), .68) + on(35, 24, 7, use('small'), .46)
  const satellite = pad(94, 14, cap, glint, '#435283') + on(12, -9, 0, main, .96) +
    on(-17, 9, 0, use('small')) + on(8, 16, 0, use('small'), .64)
  const glimmer = path('M0-12L2-2L10 0L2 2L0 12L-2 2L-10 0L-2-2Z', white)
  return set(p, {
    model, satellite, right: true, offset: 3, hero: seal(main, .62, 29),
    moving: group(pulse(.15, .95, 4) + at(-37, -96, glimmer) + at(65, -44, glimmer, .72)) +
      group(pulse(.93, .2, 7) + at(28, -132, glimmer, .92)),
  })
}
export const diorama = [
  design('Pocket Park', 'Tiny trees shade a tiled path, a wooden bench and a square lily pond.',
    'water-garden', 'light', '102a29 91db9f f4cb70', 'f5f8e6 135545 85521b',
    'inlay-glass-blocks row-pillow rim-sea-glass', park),
  design('Listening Room', 'An open-sided listening room with a lit floor lamp, a rust armchair and a turntable.',
    'tape-echo', 'dark', '211b20 fab17b 7fd2c4', 'fff3de 933715 1c5756',
    'inlay-vinyl row-soft-lift code-pressed', hiFi),
  design('Solar Works', 'A white turbine turns above rows of blue photovoltaic panels.',
    'tape-echo', 'light', '102637 86dfe7 fbd586', 'f4faf6 185684 25674e',
    'inlay-vector-paths row-clarity rim-cold-front', solar),
  design('Lagoon House', 'A sunlit modern villa, a striped umbrella and a drifting pool float.',
    'alcazar', 'light', '102b35 72dfde ffad88', 'fff8ea 00616c 933e24',
    'inlay-high-tide row-frost rim-sea-glass', terrace),
  design('Data Vault', 'An island of indigo server racks and a floating processor core.',
    'strobe-print', 'dark', '10132d 74e8f4 c4a0ff', 'f1f4ff 3d4295 125772',
    'inlay-vector-paths row-clarity rim-neon-circuit', vault),
  design('Ice Quarry', 'Faceted crystals and turquoise meltwater on stepped permafrost.',
    'moon-jelly', 'dark', '141f3d abc4ff 74e1d8', 'eef7ff 344988 00626b',
    'inlay-glass-blocks row-frost rim-northern-arc', quarry),
]
