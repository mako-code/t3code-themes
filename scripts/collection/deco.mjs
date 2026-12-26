// Geometric metalwork, lacquer and marquetry. Fine rules remain light at
// normal zoom. The centres of the panels are reserved for the project name.
import {
  anchored, at, box, defs, dot, emblem, full, grad, group, inset, line, num, oval, paint, path,
  pulse, repeat, sky, symbol, use, wash,
} from './drawing.mjs'
import { mix } from './contrast.mjs'
import { design } from './design.mjs'

const shine = paint('foil')
const flare = c => path('M0-15Q1-1 12 0Q1 1 0 15Q-1 1-12 0Q-1-1 0-15', c)
const diamond = (x, y, w, h, c, a) => path(`M${x} ${y - h}l${w} ${h} -${w} ${h} -${w} -${h}Z`, c, a)
function metal(ink, light, shadow) {
  return defs(grad('foil', [shadow, light, ink, light, shadow, ink], 'diagonal'))
}
function flashes(c, points) {
  return points.map(([x, y, s, ax = x, ay = y], i) =>
    anchored(ax, ay, at(x, y, group(pulse(.21, 1, 4 + i * 1.65) + flare(c)), s))).join('')
}
function corners(shape) {
  return shape + group(shape, 'translate(1000 0) scale(-1 1)') +
    group(shape, 'translate(0 640) scale(1 -1)') + group(shape, 'translate(1000 640) scale(-1 -1)')
}
function outline(c, margin, alpha) {
  const x = margin, w = 1000 - 2 * x, h = 640 - 2 * x
  return line(`M${x} ${x}h${w}v${h}h-${w}Z`, c, 1.35, alpha)
}
function fan(c, bg, w, light) {
  // A scalloped shell made of curved, individually engraved ribs.
  return repeat(11, i => {
    const angle = (i - 5) * 13.5
    return at(0, 0,
      path('M0 0L-14-87Q-12-114 0-120Q12-114 14-87Z', i % 2 ? bg : w) +
      line('M0 0L-14-87Q-12-114 0-120Q12-114 14-87Z', c, 1.8) +
      path('M0-12L-3-93L0-108L3-93Z', light, .75), 1 - .04 * Math.abs(i - 5), angle)
  }) + dot(0, 0, 15, bg) + dot(0, 0, 8, c)
}

function hotel({ c, accent2, dark }) {
  const ground = c.canvas, gold = c.accent
  const glint = dark ? '#fff1be' : '#f6c974'
  const bronze = dark ? '#805126' : '#80501d'
  const panel = mix(ground, accent2, .24)
  const frame = line('M24 226V73H49V48H74V24H410M35 221V83H60V58H85V35H331', shine, 2.4) +
    line('M17 277V17H482M74 24V73H24M86 34V85H35M47 48L85 86L168 86L94 160V263', gold, 1.1, .84) +
    path('M27 27H65V42H43V66H27ZM56 56H69V69H56Z', shine) +
    repeat(5, i => line(`M${48 + 11 * i} 293V${166 + i * 5}L${167 + 28 * i} 48H276`, gold, 1.2, .43))
  const shell = defs(symbol('fan', fan(gold, ground, panel, glint)))
  const ceiling = repeat(9, i =>
    line(`M${136 + i * 12} 0L409 ${110 + i * 7}L500 ${191 + i * 6}L591 ${110 + i * 7}L${864 - i * 12} 0`, gold, 1.5, .58))
  return {
    art: full(sky([panel, ground, panel]) + metal(gold, glint, bronze) + shell +
      outline(gold, 12, .5) + defs(symbol('frame', frame)) + corners(use('frame')) +
      line('M17 260V380M983 260V380M31 236V404M969 236V404', gold, 1.5, .83) +
      diamond(31, 320, 9, 47, shine) + diamond(969, 320, 9, 47, shine)) +
      anchored(500, 0, ceiling + use('fan', 500, 140, 1.13) + diamond(500, 144, 9, 17, gold)) +
      anchored(500, 640, group(ceiling + use('fan', 500, 106, .86), 'translate(0 640) scale(1 -1)') +
        diamond(500, 539, 7, 14, gold)),
    actor: flashes(glint, [[49, 48, 1.2], [951, 592, 1], [500, 144, .85, 500, 0], [968, 320, .78]]),
    hero: emblem(at(0, 23, fan(gold, ground, panel, gold), .48)),
  }
}

function peacock({ c, accent2, dark }) {
  const { accent: gold, canvas: ground } = c
  const [ink, jade, blue, silk] = dark
    ? ['#061f2c', '#127461', '#18618e', '#97ece0']
    : ['#142c41', '#42887a', '#296597', '#abdbc3']
  const feather = path('M0 0C-72-66-72-151 0-193C72-151 72-66 0 0Z', jade) +
    path('M0 0Q-81-100 0-190Z', blue, .8) +
    line('M0 0C-72-66-72-151 0-193C72-151 72-66 0 0ZM0-12V-115', gold, 2.2) +
    repeat(8, i => {
      const w = Math.round(33 + 16 * Math.sin(i / 8 * Math.PI))
      return line(`M0 ${-14 - 10 * i}Q${w - 19} ${-33 - 9 * i} ${w} ${-61 - 11 * i}M0 ${-14 - 10 * i}Q${-w + 19} ${-33 - 9 * i} -${w} ${-61 - 11 * i}`, silk, 1.4, .58)
    }) +
    oval(0, -127, 34, 45, gold) + oval(0, -124, 29, 38, ink) + oval(0, -121, 21, 26, blue) +
    path('M0-102Q-32-127 0-137Q32-127 0-102', silk) + dot(0, -119, 10, ink)
  const spray = [85, 59, 33, 7, -19, -45].map((deg, i) => at(0, 0, use('plume'), 1.57 - .105 * i, deg)).join('')
  const crest = at(0, 29, feather, .34)
  return {
    art: full(sky([mix(ground, accent2, .14), ground, mix(ground, jade, .26)]) +
      defs(symbol('plume', feather) + symbol('spray', spray)) +
      repeat(12, i => {
        const r = 65 + i * 18
        return line(`M0 ${220 + i * 14}A${r} ${r} 0 0 1 ${r} ${206 + i * 12}T${2 * r} 0M1000 ${421 - i * 14}Q${1000 - r} 469 ${1000 - 2 * r} 640`, gold, 1.4, .42)
      })) +
      anchored(1000, 0, group(use('spray'), 'translate(1006 -7) rotate(180)')) +
      anchored(0, 640, use('spray', -6, 647)) +
      anchored(1000, 640, group(use('plume', 0, 0, .66), 'translate(894 602) rotate(35)')) +
      anchored(0, 0, group(use('plume', 0, 0, .66), 'translate(106 38) rotate(215)')) +
      full(outline(gold, 23, .6) + outline(gold, 29, .45)),
    actor: flashes(dark ? '#fff1c1' : gold, [[137, 519, 1.3, 0, 640], [946, 192, 1.1, 1000, 0], [831, 73, .7, 1000, 0]]),
    hero: emblem(crest),
  }
}

function quartz({ c, accent2, dark }) {
  const [bg, rose, violet, amber, mist, edge] = dark
    ? [c.canvas, '#bd6d89', '#795671', '#edb995', '#fff1d2', '#431c3b']
    : [c.canvas, '#ecabb3', '#bd8b9b', '#a86342', '#fff9ee', '#80344f']
  const gem = path('M-42-10L-24-28H24L42-10L0 32Z', rose) +
    path('M-42-10H-16L0 32ZM-24-28H0L-16-10Z', violet) +
    path('M0 32L16-10H42ZM24-28H0L16-10Z', mist, .78) +
    line('M-42-10L-24-28H24L42-10L0 32ZM-42-10H42M0 32L-16-10L0-28L16-10ZM-24-28L-16-10M24-28L16-10', c.accent, 1.55)
  const prism = path('M0 0H420L211 93L123 221L0 291Z', rose) +
    path('M0 0L211 93L123 221L0 291ZM420 0L211 93L161 0Z', violet) +
    path('M0 0H161L211 93ZM0 291V99L123 221Z', mist, .54) +
    path('M0 99V0L82 39L123 221Z', edge, .39) +
    path('M82 39L211 93L123 221Z', amber, .52) +
    line('M0 291L123 221L211 93L420 0M0 0L211 93L161 0M0 99L123 221L82 39', mist, 2.2, .85) +
    line('M0 303L133 228L218 103L443 0M0 324L142 239L230 115L476 0', amber, 1.65) +
    line('M37 0L285 204H113L291 0M19 93V19H286', shine, 2.3)
  return {
    art: full(sky([mix(bg, rose, .18), bg, mix(bg, violet, .17)]) + metal(amber, mist, edge) + defs(symbol('shard', prism)) +
      use('shard') + group(use('shard'), 'translate(1000 640) rotate(180)') + outline(amber, 19, .65) +
      repeat(7, i => {
        const k = i * 16
        return line(`M${706 - k} 0L1000 ${229 + k}M0 ${411 - k}L${294 + k} 640`, rose, i === 3 ? 9 : 1.8, .77)
      }) +
      group(use('shard', 0, 0, .43), 'translate(1000 0) scale(-1 1)') +
      group(use('shard', 0, 0, .43), 'translate(0 640) scale(1 -1)')),
    actor: flashes(mist, [[211, 93, 1.32], [789, 547, 1.6], [123, 221, .72], [947, 94, .94]]),
    hero: emblem(gem),
  }
}

function walnut({ c, accent2, dark }) {
  const brass = dark ? '#e2b070' : '#9d5924'
  const wood = dark ? ['#221621', '#56312e', '#914932', '#bd7955', '#4b2725'] :
    ['#67402c', '#9d5b39', '#d39967', '#edc391', '#985d46']
  const ring = (radius, colour, w) => line(`M0-${radius}A${radius} ${radius} 0 1 1-.01-${radius}Z`, colour, w)
  const dial = dot(0, 0, 184, wood[1]) + ring(176, brass, 6) + ring(139, wood[0], 58) +
    repeat(48, i => at(0, 0, line(i % 4 ? 'M0-162V-149' : 'M0-162V-139', brass, i % 4 ? 1.5 : 3.2), 1, i * 7.5)) +
    dot(0, 0, 107, wood[2]) + ring(102, brass, 2.7) +
    repeat(20, i => at(0, 0, path('M0 0L-13-93Q0-101 13-93Z', i % 2 ? wood[1] : wood[3]), 1, i * 18)) +
    dot(0, 0, 55, wood[0]) + dot(0, 0, 47, brass) + dot(0, 0, 41, wood[1]) +
    dot(-10, -11, 24, wood[2]) + dot(-18, -18, 8, wood[3])
  const carving = path('M0 0H330L242 32H33V258L0 308Z', wood[1]) +
    path('M0 0H330L242 32H33ZM0 308L33 258V32Z', wood[3], .68) +
    repeat(8, i => {
      const n = 43 + i * 13, m = 318 - i * 21
      return line(`M${n} ${m}V${n}H${m}`, i % 2 ? wood[2] : brass, i % 2 ? 10 : 4)
    })
  const needle = path('M-3-3L-2-145Q0-164 2-145L3-3Z', '#fff1be') + dot(0, 0, 10, wood[0]) + dot(0, 0, 6, brass)
  return {
    art: full(sky([mix(c.canvas, wood[2], .33), c.canvas, mix(c.canvas, wood[3], .27)]) +
      defs(symbol('carving', carving) + symbol('dial', dial)) + corners(use('carving')) +
      outline(brass, 14, .92) + outline(brass, 20, .58) +
      repeat(14, i => line(`M0 ${98 + i * 32}q144 -60 256 2t270 0t264 0t270 0`, wood[3], 1, .2))) +
      inset(126, 128, 389, 389, use('dial')) + inset(861, 540, 348, 348, use('dial', 0, 0, .92)),
    actor: inset(126, 128, 389, 389, group(
      "<animateTransform attributeName='transform' type='rotate' values='-54;35;12;52;-54' dur='25s' repeatCount='indefinite'/>" + needle)),
    hero: emblem(repeat(4, i => at(0, 0, path('M0-1Q-28-24 0-35Q28-24 0-1', i % 2 ? accent2 : c.accent) +
      path('M0-4Q-16-26 0-30', c.canvas, .76), 1, i * 90)) + dot(0, 0, 5, brass)),
  }
}

function lift({ c, dark }) {
  const [ink, steel, brass, edge, skyTop] = dark
    ? ['#0d162a', '#2c405a', '#ffc581', '#6493ae', '#284565']
    : ['#223c54', '#59728d', '#fbcb86', '#b5cddb', '#a8cfdd']
  const spire = path('M-77 0V-153H-61V-210H-43V-243H-25V-274H-8L0-356L8-274H25V-243H43V-210H61V-153H77V0Z', ink) +
    path('M0 0V-355L8-274H25V-243H43V-210H61V-153H77V0Z', steel) +
    repeat(4, i => {
      const n = 9 + i * 18, h = [275, 242, 210, 151][i]
      return line(`M-${n} -9V-${h}H${n}V-9`, edge, 2.8) +
        line(`M-${n} -${h - 7}L0 -${h + 8}L${n} -${h - 7}`, brass, 4)
    }) +
    path(repeat(7, k => repeat(k > 1 && k < 5 ? 13 : 7, j =>
      `M${(k - 3) * 18 - 2} ${-33 - 15 * j}v-8h4v8h-4Z`)), brass, .7)
  const motif = line('M0 114H189V70H227V46H273V24H444L500 78L556 24H727V46H773V70H811V114H1000', c.accent, 2.4) +
    line('M0 126H202V82H240V58H286V36H438L500 96L562 36H714V58H760V82H798V126H1000', c.accent, 1.5)
  return {
    art: full(sky([skyTop, c.canvas, mix(c.canvas, brass, .21)]) +
      wash('a', 500, 60, 350, brass, .24) + motif + diamond(500, 50, 15, 21, brass) +
      repeat(6, i => {
        const x = 70 + 27 * i
        return line(`M${x} 640V${238 + 18 * i}L332 123H668L${1000 - x} ${238 + 18 * i}V640`, edge, 2.3, .64)
      }) +
      defs(symbol('tower', spire))) +
      anchored(0, 640, use('tower', 238, 641, .59, .82) + use('tower', 115, 642, 1.29) + use('tower', 15, 642, .88)) +
      anchored(1000, 640, use('tower', 744, 642, .46, .74) + use('tower', 886, 642, 1.18) + use('tower', 993, 642, .92)) +
      repeat(11, i => {
        const x = 267 + i * 47
        return anchored(x, 640, use('tower', x, 643, .19 + .038 * (i * 3 % 5)))
      }) + full(outline(brass, 14, .78)),
    actor: flashes(brass, [[115, 181, 1.27, 0, 640], [886, 220, 1, 1000, 640], [500, 50, .79]]),
    hero: emblem(at(0, 34, spire, .2) + line('M-36 33H36M-25 27H25', c.accent, 2.1)),
  }
}

function lacquer({ c, dark }) {
  const [ground, gilt, red, blue, linen] = dark
    ? ['#0e1114', '#e7bf74', '#ba3027', '#28484d', '#ffecce']
    : ['#f8e9d4', '#a4742b', '#a52e26', '#213f44', '#fff4dc']
  const rings = repeat(14, i => {
    const n = i * 9 + 12
    return line(`M-${n} 0A${n} ${n} 0 0 1 ${n} 0`, gilt, 2)
  })
  const leaf = path('M0 0Q-3-27-36-40Q-35-56-20-62Q-4-67 0-46Q10-69 27-58Q38-52 37-41Q6-30 0 0Z', shine) +
    line('M0 13Q0-19-24-50M0-5Q9-35 26-51M0-10L-6-53M0-12L14-54', blue, 1.2, .74)
  const branch = line('M-20 247Q57 101 202 47Q99 84 52 21M87 116Q109 42 57-4M135 81Q164 159 213 149', gilt, 2.7) +
    at(126, 84, leaf, 1.18, 25) + at(179, 54, leaf, .95, 62) +
    at(83, 91, leaf, .94, -57) + at(113, 90, leaf, 1.32, 113) +
    at(50, 156, leaf, 1.3, 104) + at(61, 144, leaf, 1.03, -36)
  return {
    art: full(sky([mix(ground, red, .21), ground, mix(ground, blue, .18)]) + metal(gilt, linen, '#986324') +
      defs(symbol('branch', path('M0 0H219L64 253L0 306Z', red, .83) + branch) + symbol('wave', rings))) +
      anchored(0, 0, use('branch')) +
      anchored(1000, 640, group(use('branch'), 'translate(1000 640) rotate(180)')) +
      anchored(1000, 0, use('wave', 858, 208, 1.13) + dot(857, 162, 56, red) +
        line('M698 208H1000M782 222H962', gilt, 1.65)) +
      anchored(0, 640, use('wave', 155, 640, 1.28) + line('M18 505H380M61 523H315', gilt, 1.65)) +
      full(outline(gilt, 15, .95)),
    actor: flashes(gilt, [[60, 146, 1.2, 0, 0], [884, 561, .95, 1000, 640], [170, 508, .74, 0, 640]]),
    hero: emblem(metal(gilt, linen, '#926126') + dot(0, 0, 32, red) + at(-10, 16, leaf, .67, 25)),
  }
}

export const deco = [
  design('Hotel Regent', 'Brass fans and an engraved border on deep navy or warm ivory.',
    'lyra', 'dark', '111d2b e7bf78 5fb9b4', 'fff3d8 845421 245d65',
    'inlay-scallop rim-gilt-edge row-emboss code-bookplate', hotel),
  design('Peacock Hall', 'Overlapping jewelled feathers in emerald, blue and gold.',
    'alcazar', 'dark', '092627 f1cc7d 73d1bf', 'f4f1d8 825319 195856',
    'inlay-woven-silk rim-sea-glass row-frost', peacock),
  design('Rose Quartz', 'Mirrored pink facets and glints of champagne around a cut stone.',
    'bitter-orange', 'light', '2b1928 f0b48d ff97b1', 'fff2ef 7e304d 9b4239',
    'inlay-folded-paper rim-rose-wire row-soft-lift', quartz),
  design('Marquetry', 'A walnut cabinet with inlaid corners, radial dials and a fine brass needle.',
    'shortwave', 'dark', '251916 edbf80 de8e78', 'fbefda 773a21 8d4127',
    'inlay-vinyl row-inkwell code-pressed', walnut),
  design('Midnight Lift', 'A stepped skyline seen through a brass elevator grille.',
    'strobe-print', 'dark', '10182c f1c488 83c7ed', 'eff4f4 204b6d 925216',
    'inlay-across-town rim-gilt-edge row-fine-outline', lift),
  design('Black Lacquer', 'Gilt ginkgo leaves and rippling arches on vermilion lacquer.',
    'raku', 'dark', '101315 f59679 edc781', 'f8eedc 98281c 644414',
    'inlay-scallop rim-rose-wire row-inkwell', lacquer),
]
