// Wide travel prints. The sky and land use the full viewport, with lighthouses,
// trains, animals and suns drawn on separate layers where proportions matter.
import {
  at, box, defs, dot, emblem, full, grad, ground, group, inset, line, num, oval, paint,
  path, pulse, random, repeat, shift, sky, symbol, use, wash,
} from './drawing.mjs'
import { design } from './design.mjs'

const cream = '#fff3ce'
const ridge = (d, c, a) => path(d + 'V650H0Z', c, a)
function sparkle(seed, count, h, c, a = 1) {
  const rand = random(seed)
  return path(repeat(count, () => `M${rand(1000)} ${rand(h)}h2v2h-2Z`), c, a)
}
function surf(y, colour, seed) {
  const rand = random(seed)
  return line(repeat(46, () => `M${rand(1050) - 48} ${y + rand(640 - y)}h${7 + rand(49)}`), colour, 2.2, .5)
}
const swallow = c => path('M-28-9Q-14-12 0 0Q12-14 29-8Q8-6 0 8Q-12-5-28-9Z', c)
const birds = (x, y, c) => inset(x, y, 303, 196, group(shift(44, -15, 23) +
  at(-63, -29, swallow(c), .45, -19) + at(0, 0, swallow(c), .75, -9) + at(74, -12, swallow(c), .36, 12)))
const island = (d, c) => path(d + 'Z', c)
function sun(x, y, r, colour, glow = colour) {
  return inset(x, y, r * 3.8, r * 3.8,
    wash('sunlight', 0, 0, r * 1.89, glow, .7) + dot(0, 0, r, colour))
}

function railway({ dark, c }) {
  const [ink, forest, peak, rim, water, skyTop, skyBase, gold] = dark
    ? ['#09192c', '#163349', '#465376', '#ca7b77', '#306280', '#18213d', '#ffb17e', '#ffd699']
    : ['#143748', '#266462', '#457e8b', '#a5bba0', '#30a1b3', '#72c7df', '#ffedca', '#ffa954']
  const car = box(0, -31, 99, 26, '#bd3b2e', 1, 4) + box(0, -27, 99, 14, cream) +
    path(repeat(7, i => `M${5 + i * 13} -25h10v10h-10Z`), dark ? gold : ink) +
    path('M-2-29L3-34H95L101-29ZM-1-6H99V-2H-1Z', ink) + dot(16, -3, 5, ink) + dot(82, -3, 5, ink)
  const nose = path('M82-29L104-28Q123-27 131-9L129-4H82Z', '#d03c32') +
    path('M92-26H109L123-13H92Z', cream) + path('M97-24H107L116-16H97Z', ink) + dot(126, -9, 3, cream)
  const fir = path('M-41 0L-8-72L-32-53L-10-124L-22-113L0-206L26-110L12-123L31-57L10-69L41 0Z', ink)
  const bridge = box(0, 506, 1000, 15, ink) + line('M0 500H1000', ink, 3) +
    path(repeat(72, i => `M${i * 14} 498h2v9h-2Z`), ink) +
    path(repeat(9, i => `M${i * 124 - 24} 518h125v135h-13v-63a50 53 0 0 0-100 0v63h-12Z`), forest) +
    path(repeat(9, i => `M${i * 124 - 24} 523h125v130h-19v-64a45 47 0 0 0-90 0v64h-16Z`), ink) +
    line('M0 516H1000', rim, 2.5, .82)
  const bg = full(sky([skyTop, [skyBase, .56], water]) +
    (dark ? sparkle(49, 68, 109, cream, .68) : '') +
    path('M-8 93H165Q213 68 281 90H361L314 100H-8ZM603 148H770Q807 132 849 148H988L889 158H621Z', cream, .38)) +
    sun(795, 147, 68, gold) +
    full(ridge('M0 121L71 158L105 153L161 221L214 177L285 216L381 325L455 324L539 349L728 246L790 279L955 170L1000 214', peak) +
      island('M0 121L71 158L105 153L161 221L113 186L126 222L91 184L96 208L45 162L52 183L0 153', rim) +
      island('M871 224L955 170L1000 214L940 196L946 216L928 202', cream) +
      ridge('M0 192L162 269L195 313L353 379L591 384L854 293L963 280L1000 244', forest) +
      defs(grad('bay', [skyBase, water, peak]) + symbol('fir', fir)) +
      box(0, 365, 1000, 285, paint('bay')) +
      path('M0 387L300 383L199 401L94 405L53 435L0 433ZM1000 367H670L841 392L1000 402Z', forest) +
      surf(370, cream, 25) +
      path('M0 315L76 351L141 451L227 483L266 549L293 640H0ZM1000 299L946 309L900 403L832 443L759 591L697 640H1000Z', ink) +
      use('fir', 34, 415, 1.15) + use('fir', 113, 436, .87) + use('fir', 88, 441, .48) +
      use('fir', 973, 383, 1.31) + use('fir', 919, 422, .66) + use('fir', 850, 489, .39) + bridge)
  const carriage = defs(symbol('car', car)) + repeat(4, i => use('car', i * 102)) + at(306, 0, nose)
  // The viaduct fills the window. Travel across it in percentages while
  // scaling the train uniformly and keeping the wheels level with its deck.
  const train = "<svg x='20%' y='72.8125%' width='60%' height='6.25%' viewBox='-225 -42 450 42' preserveAspectRatio='xMidYMax meet'>" +
    "<animate attributeName='x' from='-61%' to='101%' dur='36s' begin='-17.5s' repeatCount='indefinite'/>" +
    at(-218, -2, carriage) + '</svg>'
  return {
    art: bg,
    actor: train + birds(392, 143, ink),
    hero: emblem(at(-42, 13, car + nose, .67) + line('M-46 17H48M-31 23H29', c.accent, 2.3)),
  }
}

function caldera({ dark, c }) {
  const [sea, shore, roof, wall, lit, side, skyTop, horizon, flowers] = dark
    ? ['#145b79', '#0a2945', '#3284b7', '#b1bac6', '#ffd188', '#567196', '#172542', '#e1a58f', '#dc5588']
    : ['#1eafc5', '#164f83', '#1264bd', '#fffdf1', '#fff5ca', '#b4cfe1', '#70cce5', '#fff3cd', '#d31b66']
  const door = path('M-12 0V-30A12 12 0 0 1 12-30V0Z', roof)
  const villa = box(-54, -74, 108, 74, wall) + path('M11-74H54V0H11Z', side) +
    at(-25, 0, door) + box(22, -56, 20, 26, dark ? lit : shore) +
    line('M-58-73H57', lit, 6)
  const chapel = box(-60, -92, 120, 94, wall) + path('M15-92H60V2H15Z', side) +
    path('M-62-92A62 67 0 0 1 62-92Z', roof) +
    path('M-62-92Q-48-164 4-158Q-30-137-27-92Z', lit, .37) +
    line('M-65-91H64', lit, 5) + line('M0-158V-185M-10-176H10', lit, 5) +
    at(-20, 0, door, 1.34) + path('M26-46V-65A9 9 0 0 1 44-65V-46Z', dark ? lit : shore)
  const houses = at(75, -34, villa) + at(10, -92, chapel, 1.06) + at(-87, -32, villa, 1.15) +
    at(42, -16, villa, 1.4) + at(-28, 0, villa, .95)
  const sail = path('M0 0V-74L-42 0ZM6 0V-62L38 0Z', cream) + path('M-49 5H43L30 17H-31Z', shore)
  const vine = line('M-12 137Q97 145 179 40Q181 135 273 120M56 263Q44 160 121 97M13 68Q145 103 187-15', shore, 9)
  const rand = random(918)
  const blossom = defs(symbol('flower', dot(-8, -5, 11, flowers) + dot(6, -6, 9, flowers) +
    dot(0, 8, 11, flowers) + dot(-2, -2, 3.6, lit)))
  const clusters = [[40, 158], [105, 117], [179, 78], [35, 241], [238, 124], [147, 31]].map(([x, y]) =>
    repeat(4, i => use('flower', x + rand(55) - 28, y + rand(48) - 24, .69 + rand(69) / 100, i % 2 ? .78 : 1))).join('')
  return {
    art: full(sky([skyTop, [horizon, .47], sea]) + (dark ? sparkle(414, 100, 145, lit) : '') +
      path('M0 243L149 252L184 238L341 293L464 292L520 321H0ZM586 314L759 243L814 265L945 201L1000 196V321Z', side) +
      defs(grad('sea', [skyTop, sea, shore])) + box(0, 313, 1000, 336, paint('sea')) +
      path('M0 269L97 278L182 307L153 316L0 321ZM1000 194Q773 253 672 339L743 361L1000 372Z', shore) +
      surf(325, wall, 771)) +
      sun(630, 137, 54, dark ? cream : '#ffb651') +
      ground(866, 357, 307, 326, houses) +
      full(ridge('M0 531L88 562L183 599L291 660L466 672L688 482L823 425L820 303L1000 296', side) +
        path('M0 548L420 651H0ZM1000 325L843 342L840 375L921 384L626 538L504 641H1000Z', wall) +
        path(repeat(8, i => `M${592 + i * 28} ${624 - i * 22}h189v10h-189Z`), roof) +
        path('M811 476H1000V640H632L732 564L811 536Z', wall) +
        path('M0 564L194 607H290L368 640H0ZM0 484L108 502L105 552L0 529Z', wall) +
        at(965, 535, chapel, .8) + at(871, 584, villa) + at(934, 640, villa, 1.3) +
        at(42, 601, villa, 1.19) + at(157, 630, villa, .92) + at(64, 666, chapel, .72)) +
      inset(125, 125, 360, 375, at(-125, -125, blossom + vine +
        path('M84 136Q2 20 24 118Q49 156 84 136M158 80Q217-7 121 51Q116 76 158 80M54 209Q91 123 119 198Q87 187 54 209M197 111Q213 68 243 71Q238 120 197 111', '#34694f') + clusters)),
    actor: birds(391, 92, shore) + ground(319, 540, 257, 150,
      group(shift(33, -2, 14) + at(0, -20, sail) + at(-99, -29, sail, .5) + line('M-65-1H45M-111-17H-74', cream, 2.6))),
    hero: emblem(at(0, 31, chapel, .36) + line('M-34 34H34', c.accent, 2.5)),
  }
}

function monsoon({ dark, c, accent2 }) {
  const [ink, face, back, far, light, blue, red, street] = dark
    ? ['#121331', '#29224c', '#574378', '#8170a0', '#ffcf83', '#5bcce6', '#ff5559', '#1b2949']
    : ['#20334b', '#405474', '#6e859e', '#abc4d1', '#fff1aa', '#66c4ca', '#e23c39', '#587991']
  const lantern = line('M0-32V-15M0 19V31', ink, 2.4) +
    box(-9, -23, 18, 44, ink, 1, 3) + oval(0, 0, 17, 21, red) + oval(-3, 0, 11, 19, '#ff962e') +
    path('M-3-15Q4-8-3 15Q-10-8-3-15Z', light) +
    line('M-12-13H12M-16-5H16M-16 5H16M-12 13H12', ink, 1.4, .44)
  const rand = random(174)
  const city = repeat(23, i => {
    const x = i * 48 - 19, y = 81 + rand(148)
    return `M${x} 393V${y}h17v-16h12v16h24V393Z`
  })
  const building = path('M0 0L216 78V397L0 516Z', ink) +
    path('M11 39L202 111V191L11 156ZM10 286L192 278V388L10 447Z', face) +
    path('M30 82L140 116V168L30 153ZM24 316L113 306V419L24 446Z', light) +
    path('M30 82L75 94V159L30 153ZM24 316L55 313V436L24 446Z', red, .78) +
    line('M63 92V158M101 106V163M50 311V440M84 309V428M22 379L120 357', ink, 6) +
    path('M0 188L191 203L229 253L0 264Z', back) + path('M0 209L196 219L229 253L0 264Z', face) +
    path('M0 237L214 241L229 253L0 264Z', red) + line('M0 263L231 254M4 23L243 98', blue, 4) +
    box(154, 96, 38, 133, ink) + box(158, 100, 30, 124, red, .85, 4) +
    repeat(3, i => at(173, 120 + 40 * i, line('M0-11L8 0L0 11L-8 0Z', light, 2.3) + dot(0, 0, 2.1, light))) +
    at(138, 295, lantern, .84) + at(179, 291, lantern, .71)
  const reflections = repeat(9, i => {
    const x = i * 124 + rand(48)
    return path(repeat(10, j => `M${x - rand(76)} ${451 + j * 20 + rand(14)}h${16 + rand(103)}l-15 ${2 + rand(6)}h-43Z`),
      [red, blue, light, far][i % 4], .57)
  })
  const umbrella = path('M0-19Q-32-19-43 9Q-31 2-17 9Q0 3 17 9Q31 2 43 9Q32-19 0-19Z', red) +
    path('M0-19Q-13-17-17 9Q0 3 17 9Q13-17 0-19Z', dark ? '#ff9067' : '#f47551') +
    line('M0-25V-18M0 7V26Q-1 35-10 29', c.accent, 3.5)
  const rain = path(repeat(62, () => `M${rand(1100)} ${rand(700) - 48}l-1 1-7 32Z`), cream, .43)
  return {
    art: full(sky([dark ? '#201434' : '#9dabbf', [far, .31], [blue, .59], street]) +
      path(city, back, .68) + path('M0 164L326 202V401H0ZM1000 118L755 166V390H1000Z', face, .62) +
      box(0, 370, 1000, 280, street) + path('M0 640L380 369H614L1000 640Z', far, .45) +
      path('M0 584L316 407L194 501L0 629ZM1000 521L687 410L930 546L1000 565Z', blue, .57) +
      defs(symbol('shop', building) + symbol('lamp', lantern)) + use('shop', 205, 143, .49) +
      group(use('shop', 188, 96, .64), 'translate(1000 0) scale(-1 1)') +
      use('shop', -31, -8, .97) + group(use('shop', -26, 0, 1.04), 'translate(1000 0) scale(-1 1)') +
      line('M156 57Q505 207 867 65M733 0L659 64Q477 114 206 15', ink, 3) +
      repeat(9, i => {
        const t = (i + 1) / 10
        return use('lamp', 156 + 711 * t, 80 + 300 * t * (1 - t) + 8 * t, .85 - .24 * Math.sin(t * Math.PI))
      }) +
      reflections + line('M0 565L130 505M1000 615L726 436M256 620H418M477 547H555M640 592H912', light, 2, .54) +
      wash('a', 100, 235, 171, red, .48) + wash('b', 868, 214, 133, red, .37)),
    actor: full(group("<animateTransform attributeName='transform' type='translate' values='12 -62;-15 65' dur='2.5s' repeatCount='indefinite'/>" + rain) +
      group(pulse(.21, .87, 4) + line('M0 215L176 229M800 267L1000 277M21 542H105M809 602H941', light, 4))),
    hero: emblem(umbrella + line('M-33-23L-36-16M25-29L22-22M40-19L37-12', accent2, 2.5)),
  }
}

function polar({ dark, c }) {
  const [deep, ice, blue, light, teal, peak, orange, steel] = dark
    ? ['#0b2440', '#a8d1dd', '#4b85a8', '#e6f4e7', '#4da9bb', '#37688e', '#ff683e', '#243e5d']
    : ['#15446a', '#e3f7ff', '#7daed4', '#fffdf1', '#71c9d3', '#5c82b1', '#ef562a', '#294767']
  const station = line('M-94 0V-65M-69 0V-59M70 0V-65M95 0V-65M-89-5L-67-40M95-5L70-40M-44-11H54M-45-24H54', steel, 8) +
    box(-115, -109, 230, 75, orange, 1, 7) + path('M68-109H115V-34H68Z', '#b62f23') +
    path('M-120-99L-113-116H102L121-99Z', light) +
    path('M-127-42H127V-31H-127ZM-89-92H-24V-62H-89ZM5-93H41V-42H5Z', deep) +
    box(-86, -89, 59, 24, '#ffe49b') + line('M-67-90V-65M-46-90V-65M-105-108V-160M50-108V-178', steel, 4) +
    path('M50-179L98-171L50-160Z', orange) + dot(-105, -163, 5, orange) +
    at(-38, -111, path('M-9 0L0-33L12 0Z', deep) + path('M-41-57Q-28 2 21-25Z', light) + line('M-24-18L-3-54', steel, 3))
  const penguin = oval(0, 0, 22, 6, '#ef7638') + path('M-19 0C-28-63-8-93 9-82Q31-73 19 0Z', '#101c2c') +
    oval(4, -35, 14, 33, light) + path('M19-73L35-67L19-66ZM-7-65L17-64L7-55Z', '#f9aa46') +
    path('M-13-55Q-29-47-31-16Q-15-23-8-50', '#142538') + dot(10, -73, 2.2, light)
  const berg = path('M0 276L79 307L126 320L204 335L294 293L403 344L583 329L703 255L745 272L820 175L912 249L952 195L1000 224V420H0Z', peak) +
    path('M697 260L820 175L912 249L952 195L1000 224V278L957 241L940 274L909 254L899 309L817 234L816 301L790 241L767 295L739 271Z', ice) +
    path('M820 175L903 242L816 209L801 244L786 216L738 258ZM952 195L1000 224L968 216L950 245Z', light) +
    path('M793 254L798 313L826 332L823 253L888 352L805 351L740 303L730 335L664 339L701 288L757 308Z', teal)
  const drift = path('M0 435L220 436L400 458L348 503L199 529L73 511L0 534ZM1000 438L948 459L959 477L1000 480Z', blue) +
    path('M0 528L58 491L209 513L395 480L488 499L383 544L529 575L737 507L920 528L1000 505V644H0Z', ice) +
    path('M0 579L195 555L358 601L268 613L0 593ZM634 617L907 550L1000 566V637Z', light) +
    path('M0 632L140 611L356 641ZM482 640L733 581L793 589L609 644ZM737 514L803 540L1000 519V507Z', blue)
  const rand = random(18)
  return {
    art: full(sky(dark ? ['#0c1937', ['#22557c', .29], ['#ecad91', .54], deep] :
      ['#8fc5e4', ['#ffccaf', .46], light]) + sparkle(91, 82, 242, light, .86)) +
      sun(786, 147, 63, dark ? cream : '#fff8d8') +
      full(berg + defs(grad('floe', [blue, teal, deep])) +
        box(0, 336, 1000, 315, paint('floe')) + surf(340, light, 492) +
        path('M0 262Q154 286 238 285L411 324L375 375L0 391ZM1000 301L953 312L891 318L838 367L1000 389Z', ice) +
        path('M0 306Q181 305 401 353L365 387L293 421L0 472ZM1000 349L833 366L868 410L1000 407Z', blue) +
        path('M0 320L160 342L178 382L194 356L216 385L237 368L286 377L305 418L265 413L240 454L118 425L0 447Z', teal) + drift) +
      ground(157, 285, 284, 217, station) +
      ground(832, 585, 287, 146, at(-73, -13, penguin, 1.32) + at(-13, -3, penguin, .8) +
        group(at(-52, -13, penguin, 1.18), 'scale(-1 1)')),
    actor: full(group(shift(9, 20, 19) + path(repeat(48, () => `M${rand(1000)} ${rand(625)}h3v3h-3Z`), light, .81))),
    hero: emblem(at(0, 35, penguin, .85) + at(32, -19, path('M0-11L2-2L10 0L2 2L0 11L-2 2L-10 0L-2-2Z', c.accent))),
  }
}

function forest({ dark, c, accent2 }) {
  const [ink, canopy, moss, leaf, sunlit, fall, river, mist] = dark
    ? ['#061f25', '#10403a', '#226753', '#65ad67', '#ecbf67', '#a8e7d6', '#297d77', '#627b70']
    : ['#103b32', '#1d6450', '#4b9461', '#a9c954', '#ffd460', '#fffcdc', '#55b6ab', '#94c8ab']
  const frond = path('M0 0C-51-46-34-132 0-158C42-136 46-49 0 0Z', moss) +
    path('M0 0C-51-46-34-132 0-158L4-120L-1-42Z', leaf) +
    path('M-28-63L-2-29L-29-49ZM-29-97L-3-69L-31-80ZM26-88L3-57L31-72ZM26-120L2-99L29-109Z', canopy) +
    line('M0 17Q4-85 0-151', sunlit, 1.8, .75)
  const tuft = repeat(6, i => at(0, 0, use('frond'), i % 2 ? .72 : .96, i * 27 - 74))
  const bridge = line('M-5 420Q506 620 1003 417', ink, 17) +
    line('M-5 417Q506 617 1003 414', '#d09052', 6) +
    line('M-5 365Q506 560 1003 362', ink, 4) + line('M-5 361Q506 556 1003 358', sunlit, 1.5) +
    line(repeat(31, i => `M${i * 34} ${num(364 + 386 * i / 30 * (1 - i / 30) - i / 12)}v63`), ink, 4)
  const falls = path('M90 208H234L198 540H68Z', river) +
    path('M108 216H195L172 552H55L87 415ZM209 220H230L198 500H184Z', fall, .76) +
    path('M111 221H132L69 537L101 319ZM163 225H189L163 487L156 411Z', mist, .85)
  const parrot = path('M-5 2L22 95L2 84L-15 28Z', '#cb3e2d') +
    path('M-20 1Q-33-36 4-59Q34-62 31-31L24 15Q16 32 0 27Q-22 19-20 1', '#fb6a37') +
    path('M10-41Q28-62 43-34L17-18Z', cream) +
    path('M30-44Q64-43 50-16L43-23L29-29Z', ink) + dot(23, -38, 4, '#101f2a') +
    path('M-14-24Q-46-11-40 43L-26 72L8 4Z', '#238eb6') +
    path('M-17-20Q-38-11-35 22L5 0Z', '#ffcc45')
  const rand = random(807)
  const foam = repeat(9, i => oval(54 + i * 19, 546 - rand(25), 25, 16, fall, .67))
  return {
    art: full(sky([dark ? '#102f34' : '#9ad9c9', [mist, .4], river]) +
      defs(symbol('frond', frond) + symbol('leaves', tuft)) +
      ridge('M0 82Q255 153 353 248T674 167T1000 91', moss, .62) +
      ridge('M0 134L294 207L339 387L510 436L681 371L709 230L1000 162', canopy) +
      ridge('M0 226L211 196L253 234L289 424L519 476L769 377L843 239L1000 198', ink, .78) +
      box(0, 532, 1000, 108, river) + falls + foam + surf(554, fall, 328) +
      path('M0 59L91 133L122 218L78 349L128 498L98 585L0 610ZM1000 0L916 0Q987 246 840 330L797 455L927 532L1000 512Z', ink) +
      line('M0 214Q175 169 245 231M1000 152Q838 204 697 153', canopy, 20) +
      bridge + use('leaves', 41, 646, 1.14) + use('leaves', 188, 675, .69) + use('leaves', 965, 651, 1.51) + use('leaves', 790, 644, .81) +
      group(use('leaves', 0, 0, 1.6), 'translate(64 -2) rotate(151)') +
      group(use('leaves', 0, 0, 1.25), 'translate(954 0) rotate(221)') +
      line('M26 0Q230 304 311-9M145 0Q318 216 366-12M587 0Q643 269 887-11', ink, 5, .82)) +
      inset(791, 158, 218, 222, group(at(0, -5, parrot, 1.07), 'scale(-1 1)')),
    actor: full(group(shift(-6, 48, 4.7) +
      line('M121 233L101 323M144 269L135 396M177 261L168 395M155 351L144 450M209 279L199 401', fall, 3.2, .8)) +
      group(pulse(.21, .71, 8) + sparkle(48, 62, 547, sunlit))),
    hero: emblem(at(0, 28, frond, .38, 24) + line('M-9 24L-16 32', c.accent, 2.4) +
      at(-19, -10, path('M0-12L2-2L11 0L2 2L0 12L-2 2L-11 0L-2-2Z', accent2))),
  }
}

function atlas({ dark, c }) {
  const [bg, haze, blue, tile, shade, stone, wall, lamp] = dark
    ? ['#141d3c', '#d67875', '#3c4571', '#b75535', '#431f35', '#d88151', '#21182e', '#ffda83']
    : ['#609ec3', '#f7d99d', '#567293', '#c65231', '#773932', '#ffb358', '#623035', '#fff3af']
  const windows = path(repeat(3, i => `M${-22 + 15 * i} -64v-12q5-13 9 0v12Z`), lamp)
  const tower = box(-33, -120, 66, 120, stone) + path('M0-120H33V0H0Z', tile) +
    path('M-37-123H-28V-117H-19V-123H-10V-117H-1V-123H8V-117H17V-123H26V-117H36V-112H-37Z', shade) +
    path('M-16-122V-152H16V-122ZM-22-154H22L0-172Z', tile) +
    line('M0-172V-192M-33-101H33M-33-96H33', shade, 2.6) + dot(0, -184, 4, lamp) +
    windows + at(0, 38, windows)
  const domes = path('M-77-50Q-57-106 0-124Q62-104 77-50Z', tile) +
    box(-74, -51, 148, 51, stone) + path('M-3-121Q57-98 77-50H15Z', shade) +
    at(0, 0, windows, .62)
  const houses = repeat(20, i => {
    const h = 47 + ((i * 193) % 70)
    return `M${i * 53} 504v-${h}h51v${h}Z`
  })
  const frame = path('M0 640V0H1000V640H927V237Q904 124 711 88Q553 61 500 15Q447 61 289 88Q96 124 73 237V640Z', wall) +
    line('M58 640V237Q74 104 285 74Q433 52 500 0Q567 52 715 74Q926 104 942 237V640', stone, 5) +
    line('M44 640V237Q59 88 284 63Q420 38 462 0M956 640V237Q941 88 716 63Q580 38 538 0', stone, 1.65) +
    repeat(8, i => {
      const y = 228 + i * 52
      return line(`M24 ${y}l14 23-14 23-14-23ZM976 ${y}l14 23-14 23-14-23Z`, stone, 1.8, .79)
    })
  const lampShape = line('M0-118V-37', wall, 2.8) +
    path('M-22-18L0-42L22-18L19 19L0 42L-19 19Z', wall) + path('M-16-15H16V15H-16Z', lamp) +
    line('M-8-15V17M8-15V17M-16 2H16', tile, 2) + dot(0, 43, 4, stone)
  return {
    art: full(sky([bg, [haze, .42], [lamp, .52], tile]) +
      (dark ? sparkle(711, 76, 254, cream) : '') +
      ridge('M0 295L166 219L204 248L239 225L411 315L663 290L872 161L954 237L1000 254', blue)) +
      sun(317, 150, 42, lamp) +
      full(ridge('M0 291L211 245L504 381L909 270L1000 287', shade, .57) +
        defs(symbol('tower', tower) + symbol('dome', domes)) +
        use('tower', 188, 327, .88) + use('dome', 246, 357, .94) + use('tower', 765, 390, 1.04) + use('dome', 843, 329, .8) +
        use('tower', 850, 330, 1.23) + use('dome', 699, 394, .64) +
        ridge('M0 307L188 288L363 361L553 421L670 369L841 301L1000 318', tile) +
        path(houses, stone) + path('M0 403L336 448L603 473L855 381L1000 359V570H0Z', shade) +
        repeat(13, i => at(87 + i * 71, 529 + (i % 3) * 13, windows, .82)) +
        path('M0 483L119 523L374 499L627 491L907 519L1000 501V647H0Z', tile) +
        path('M0 552L139 503L387 513Q217 543 344 640H0ZM1000 553L916 471L641 503L605 640H1000Z', wall) +
        path('M297 640C170 543 488 552 491 487Q496 539 741 604L807 640Z', stone) +
        repeat(8, i => line(`M${302 + i * 21} ${632 - i * 16}h${455 - i * 54}`, shade, i < 4 ? 5 : 3)) +
        frame + at(111, 218, lampShape) + at(893, 218, lampShape)),
    actor: full(group(pulse(.33, .77, 7) + wash('left', 111, 218, 73, lamp, .69) + wash('right', 893, 218, 73, lamp, .69))) +
      birds(619, 116, wall),
    hero: emblem(at(0, 0, path('M-26 31V-4Q-24-25 0-36Q24-25 26-4V31Z', c.accent) +
      path('M-18 31V-3Q-14-18 0-25Q14-18 18-3V31Z', c.canvas) +
      path('M0-10L4 0L12 3L4 6L0 18L-4 6L-12 3L-4 0Z', c.accent) + line('M-34 34H34', c.accent, 2))),
  }
}

export const panorama = [
  design('Pacific Line', 'A cream and vermilion train runs above the bay on a long arched viaduct.',
    'breakwater', 'dark', '101e33 fdb17a 7ad8da', 'edf6f1 9d361c 125473',
    'inlay-night-train rim-sundown row-frost', railway),
  design('Caldera', 'Whitewashed houses and blue domes above the water, framed by bougainvillea.',
    'water-garden', 'light', '10253c 84cdec f9a7aa', 'fff9e9 1356a1 9c2452',
    'inlay-seabreeze rim-sea-glass row-wash', caldera, true),
  design('Monsoon Walk', 'Strings of lanterns light the wet pavement of a narrow shopping street.',
    'tape-echo', 'dark', '17162e ff9072 78cfe5', 'f7efe9 972835 165b72',
    'inlay-rooftops rim-neon-circuit row-frost', monsoon),
  design('Polar Station', 'An orange field station looks out over a family of penguins on the ice.',
    'cold-storage', 'light', '10263a 8cdbea ffab81', 'f1f8ff 184f82 9a381c',
    'inlay-alpine-lake rim-cold-front row-fine-outline', polar, true),
  design('Canopy Walk', 'A macaw guards the far end of a rope bridge beside a tropical waterfall.',
    'maidenhair', 'dark', '0b2623 91da98 fdc566', 'f1f8dc 16563a 855515',
    'inlay-night-garden rim-twin-trails row-frost', forest),
  design('High Atlas', 'A lantern-lit arch opens onto ochre rooftops and a distant mountain range.',
    'lyra', 'dark', '211a32 f5b66e e79798', 'fff0dd 8f361d 3e527b',
    'inlay-sand-sea rim-gilt-edge row-inkwell', atlas),
]
