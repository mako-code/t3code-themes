// The gate, windmill and other small landmarks are the existing emblems.
// Give each one a horizon and motion of its own.
import {
  at, box, defs, dot, draw, emblem, full, grad, ground, group, inset, line, num, oval, paint, path, pulse, random,
  repeat, shift, spin, symbol, use, wash, sky,
} from './drawing.mjs'

const snow = '#fff2de'
const ink = '#172238'
function streams(y, n, c, seed = 68) {
  const rand = random(seed)
  return [1, 2, 3].map(w =>
    line(repeat(n, () => `M${rand(1060) - 60} ${y + rand(640 - y)}h${rand(42) + 10}`), c, w, .12 + w * .04)
  ).join('')
}

function firs(x, y, n, space, c) {
  const rand = random(y)
  return path(repeat(n, i => {
    const h = 16 + rand(space * 5), w = Math.ceil(h / 5)
    return `M${x + i * space} ${y}l${w} -${h} ${w} ${h}Z`
  }), c)
}

function swallows(x, y, c) {
  const sign = path('M-18-6Q-5-7 0 0Q7-10 21-9Q6-5 0 5Q-4-1-18-6', c)
  return inset(x, y, 208, 118, group(shift(27, -10, 23) + sign + at(-34, -22, sign, .6) + at(42, -8, sign, .48)))
}

function ridge(d, fill, a) {
  return path(d + 'V640H0Z', fill, a)
}

function torii(dark, gate) {
  const [mountain, near, trees, paper, sun, haze, lake] = dark
    ? ['#435073', '#243355', '#111c37', '#c4cee1', '#ffbc89', '#e58782', '#697998']
    : ['#6589a0', '#446578', '#214451', snow, '#e95c39', '#ffba77', '#99c9ce']
  const bg = full(
    sky(dark ? ['#101831', ['#774a69', .32], ['#feaf86', .49], '#121d38'] :
      ['#f7d1b3', ['#fff0cf', .32], ['#ffd296', .48], '#cfdfdc']) +
    wash('glow', 247, 121, 178, sun, .4)
  )
  const mountainRange = path('M-5 307V265C65 243 120 207 165 136L179 138L193 134Q264 251 555 298L572 318H-5Z', mountain) +
    path('M-4 288Q111 244 165 152L109 258L134 244L50 302H-5Z', near, .58) +
    path('M119 193Q152 157 165 136L179 138L193 134Q214 166 248 192L209 177L220 198L187 169L182 189L172 166L145 200L150 178Z', paper) +
    path('M76 217H343L237 226H106ZM-4 179H123L82 186H-4ZM258 191L445 187L394 196H273Z', paper, .75) +
    path('M0 245L42 251L83 266L123 271L171 285L218 282L376 305H0ZM1000 207L946 225L912 226L869 258L826 262L772 279L561 310H1000Z', near) +
    path('M0 264L118 297L221 308H0ZM1000 246L934 267L794 298L674 305H1000Z', trees) +
    firs(921, 271, 10, 10, trees) + firs(-8, 283, 10, 12, trees) +
    defs(grad('lake', [lake, near, trees])) + box(0, 306, 1000, 340, paint('lake')) +
    path('M0 312L232 311L97 330L0 339ZM1000 315L670 311L896 326L932 324L999 354Z', trees, .42) +
    path('M0 548Q131 579 206 612L360 640H0ZM1000 532L887 574L628 640H1000Z', trees, .76) +
    streams(314, 18, paper) + streams(341, 8, trees, 155)
  const stone = path('M-91 0L-76-11H-45L-33 0ZM33 0L45-11H76L91 0Z', trees)
  const structure = at(0, -79, gate +
      path('M-51-21Q0 6 51-21Q0 10-51-21', ink) +
      path('M-36-14l-2 12 7-4 1 11 3-16ZM31-11l-2 12 7-4 1 9 2-20ZM-4-7V8L1 3L6 10V-7Z', paper) +
      path('M-71 73L-69 49H-51L-52 73ZM52 73L51 49H69L71 73Z', ink)) + stone
  const waves = line('M-122-1H122M-115 8H-47M41 6H103M-59 24H-30M-96 35H16M38 43H77M-43 60H45M42 70H107', paper, 2, .8)
  const reflection = group(structure, 'scale(1 -1)', .33)
  return {
    art: bg + inset(249, 121, 200, 202, dot(0, 0, 65, sun)) + full(mountainRange) +
      ground(850, 318, 252, 205, structure) + inset(850, 318, 270, 192, reflection + waves, 'top') +
      full(line('M-60 558H112M19 567H188M736 601H937M832 613H1010M29 616H339', haze, 3, .46)),
    actor: swallows(427, 103, dark ? '#251e38' : ink) +
      full(group(shift(19, 0, 11) + line('M48 471H203M144 481H225M692 514H881M806 521H987M178 570H349M-40 594H172', sun, 2, .62))),
  }
}

function desert(dark, cactus) {
  const [gold, red, terra, earth, darkSide, rim] = dark
    ? ['#ffcc7b', '#ce5c45', '#8e3d42', '#552b40', '#291933', '#ee8563']
    : ['#ffef9e', '#e98a4a', '#c15737', '#973f37', '#502138', '#ffbd6b']
  const mesa = path('M-146 0L-80-41L-65-57L-53-57L-46-126L-35-129L-33-158L-5-158L-4-143L18-143L24-134L32-77L40-79L42-103L53-101L61-60L84-37L143 0Z', terra) +
    path('M-146 0L-80-41L-65-57L-53-57L-46-126L-35-129L-33-158L-5-158L-11-151L-16-92L-33-81L-39-36L-71-21L-38-27L-61 0Z', red) +
    path('M-20 0L13-64L18-134L25-129L32-77L40-79L42-103L53-101L61-60L84-37L143 0Z', earth) +
    path('M-33-158H-5L-9-147H-35ZM-46-126L20-131L-9-123L-28-118H-46ZM-61-49H10L-21-46H-67ZM-79-35L-12-36L-82-31Z', rim) +
    line('M-38-113L-42-67M-30-110L-33-90M-69-27L-123-4M-17-40L-49-12', gold, 1.8, .68)
  const rand = random(31)
  const scrub = path(repeat(24, i =>
    `M${i * 46 + rand(9) - 25} ${580 + rand(75)}l-19-24 18 13 3-22 5 23 19-16-18 25Z`), darkSide, .78)
  return {
    art: full(sky(dark ? ['#201c3d', ['#b84250', .4], ['#ed8d65', .53], '#1d1326'] :
      ['#f7b190', ['#ffe2b6', .32], ['#f6c784', .53], '#d96741']) +
      wash('a', 793, 166, 236, gold, .42)) +
      inset(792, 161, 206, 206, dot(0, 0, 84, gold)) +
      full(path('M608 162H906L701 170ZM773 188H1001V194H849ZM0 97H211L126 104H0Z', snow, .43) +
        ridge('M0 250L48 234L66 213L73 167H101L103 213L199 260L323 243L336 199L362 195L400 259L713 242L771 175L788 174L799 218L868 256L1000 274', red, .7)) +
      ground(898, 291, 381, 267, at(0, 0, mesa, 1.28) + at(-128, 0, mesa, .49)) +
      full(ridge('M0 300L244 313L480 282L684 302L950 277L1000 279', terra) +
        path('M0 328Q183 338 357 314T817 325L1000 291V440H0', rim) +
        path('M0 410Q93 374 868 316Q930 300 1000 308V318Q845 313 68 420Z', earth, .6) +
        ridge('M0 281Q142 274 241 353Q306 424 557 442T1000 347', earth)) +
      ground(125, 320, 260, 320, at(0, -124, cactus, 1.37) + at(-87, -39, cactus, .4)) +
      full(ridge('M0 316Q102 289 194 316L332 450Q709 498 1000 363', darkSide) +
        ridge('M0 390Q521 552 1000 396', terra) +
        path('M0 535Q264 569 648 483L720 479Q404 573 0 574ZM562 536Q871 453 1000 470V496Q845 487 562 536Z', red) +
        ridge('M0 536Q137 632 481 571T1000 497', earth) + scrub +
        ridge('M0 628Q232 564 558 623T1000 545', darkSide)),
    actor: full(group(shift(42, 0, 31) + path('M-50 128H178L52 134H-50ZM221 150H311L241 156ZM567 70H860L698 76H541Z', gold, .56))) +
      swallows(281, 131, darkSide),
  }
}

function winter(dark, cottage) {
  const [skyline, trees, pine, ice, shade, aurora, star] = dark
    ? ['#416384', '#1d455a', '#0d2737', '#b0d1db', '#6998b7', '#53ffd2', '#ffeca8']
    : ['#7298b1', '#346379', '#1a374e', '#fcfff9', '#accbd6', '#3ec7be', '#fffaff']
  const rnd = random(22)
  const points = path(repeat(83, () => `M${rnd(1000)} ${rnd(240)}h2v2h-2Z`), star, .74)
  const chimney = line('M30-59C66-85-7-84 23-111S-38-126 0-152', snow, 9, .32)
  const home = cottage + path('M3-50L81 10V73H59V12Z', '#682a2d', .56) +
    line('M-44 25V59M47 25V59M-61 42H-27M30 42H64', pine, 2) +
    line('M-72 18H69M-74 66H72', '#782b31', 3, .6) +
    path('M-46 75L-78 93H62L34 73ZM-92 82L-85 72L-23 69L18 76L74 69L103 84Z', ice) +
    wash('lit', 40, 48, 77, '#ffc865', .39)
  const tree = path('M-31-8L-11-44L-25-38L-7-73L-18-68L0-127L18-68L7-73L25-38L11-44L31-8Z', pine) +
    path('M0-127L8-74L-4-82L-18-68ZM-25-38L-7-73L-14-50L-3-54ZM-31-8L-11-44L-21-17L-8-21Z', ice)
  const glint = path('M0-20L3-4L21 0L3 3L0 24L-3 3L-23 0L-3-3Z', star)
  return {
    art: full(sky(dark ? ['#07152f', ['#176478', .31], '#729bbd'] : ['#82bdcf', ['#ffd6c4', .4], ice]) +
      defs(grad('ribbon', [[aurora, 0, 0], [aurora, .87, .62], [star, 1, .6]])) +
      path('M0 0H840C560 87 682 214 418 124S224 88 0 217Z', paint('ribbon'), dark ? .86 : .43) +
      path('M0 0H870C731 31 669 210 521 98S294 2 0 165Z', paint('ribbon'), .46) +
      points + wash('light', 820, 119, 102, star, .52) +
      ridge('M0 207L83 251L140 199L318 322L644 200L695 246L814 154L1000 271', skyline) +
      path('M710 240L814 154L926 225L855 200L861 221L824 186L812 213L800 189L762 232L777 204ZM92 241L140 199L186 232L151 217L157 235L129 214Z', ice) +
      firs(-12, 326, 50, 22, trees) + ridge('M0 274Q240 341 546 344T1000 263', ice) +
      ridge('M0 322Q273 408 522 376T1000 302', shade) +
      firs(641, 375, 21, 21, pine)) +
      ground(171, 334, 396, 231, at(-131, -23, tree, 1.48) + at(-82, -16, tree, 1.05) + at(0, -83, home, 1.1) + at(119, 8, tree, .78)) +
      full(ridge('M0 365Q157 284 430 383T1000 337', ice) +
        ridge('M0 399C150 621 593 415 1000 482', shade) +
        ridge('M0 567Q165 416 556 529T1000 423', ice) +
        path('M904 481Q746 583 380 531Q732 612 904 481', shade, .52) +
        ridge('M0 489C114 472 148 664 544 576Q846 510 1000 588', skyline, .52) +
        firs(-24, 628, 42, 27, trees) + firs(-23, 654, 33, 35, pine) +
        ridge('M0 577Q447 662 635 603T1000 582', ice)),
    actor: inset(820, 119, 64, 64, group(pulse(.55, 1, 4) + glint)) +
      ground(171, 334, 396, 273, at(0, -83, group(shift(10, -5, 9) + chimney), 1.1)),
  }
}

function cypress(c) {
  return path('M0-110C8-84 16-33 10-19Q6-13 2-14V0H-2V-14Q-19-9 0-110Z', c)
}

function town(dark, tower) {
  const [stone, tile, shadows, slate, gold, grove, ochre, field] = dark
    ? ['#d58056', '#a34341', '#643753', '#443361', '#ffcc75', '#1d213e', '#c77a46', '#8e5853']
    : ['#ffd393', '#c7472e', '#994c42', '#8c777a', '#ffefc2', '#2f4740', '#edac44', '#ac923d']
  const house = box(-31, -42, 62, 42, stone) + path('M-34-40L-24-54H24L34-40Z', tile) +
    path('M3-40H31V0H3Z', shadows, .56) + path('M-21-32H-12V-19H-21ZM-4-32H5V-19H-4ZM13-32H22V-19H13ZM-13 0V-12H-4V0Z', dark ? gold : grove)
  const village = at(-77, -29, house, .74) + at(57, -22, house, .88) +
    at(0, -89, tower) + at(-42, 0, house, 1.17) + at(45, 0, house, .83) +
    at(97, 8, cypress(grove), .76) + at(114, 1, cypress(grove), .92) + at(-111, 0, cypress(grove), 1.23)
  return {
    art: full(sky(dark ? ['#231c4d', ['#b65562', .36], ['#ffb96a', .6], field] :
      ['#a8c9cd', ['#fff0c8', .37], ['#ffbd73', .55], field]) +
      wash('a', 214, 157, 170, gold, .57)) +
      inset(214, 157, 172, 172, dot(0, 0, 67, gold)) +
      full(ridge('M0 148C158 216 163 257 361 226S625 120 868 227L1000 201', slate, .72) +
        ridge('M0 277Q55 216 181 246T601 263T1000 276', shadows, .68) +
        ridge('M0 246Q234 327 581 299T1000 254', field)) +
      ground(862, 295, 284, 240, village) +
      ground(112, 319, 288, 187, at(-61, -12, cypress(grove), 1.56) + at(-27, -16, cypress(grove), 1.25) + at(23, 0, house) + at(74, 0, house, .68)) +
      full(ridge('M0 288Q236 343 529 323T1000 273', ochre) +
        ridge('M0 378Q280 292 620 369T1000 418', field) +
        ridge('M0 388Q165 423 467 362T1000 348', tile, .7) +
        ridge('M0 403Q337 475 658 427T1000 387', ochre) +
        path('M0 431L217 461L642 446L753 464L0 509ZM1000 420L765 458L888 472L1000 465Z', field) +
        path('M426 418C268 471 811 432 492 535L454 540C796 434 234 488 415 418Z', gold) +
        ridge('M0 462Q337 444 666 545L1000 571', field) +
        repeat(13, i => line(`M${i * 34 - 111} 462Q${i * 51} 478 ${219 + i * 19} 572`, grove, 4, .52)) +
        ridge('M0 499Q254 468 584 525T1000 506', ochre) +
        ridge('M0 547Q254 634 631 527T1000 456', shadows) +
        path('M0 640V575Q215 598 372 620Q212 561 0 552V526Q323 558 623 640Z', tile) +
        path('M433 640Q708 578 1000 466V640Z', grove, .83) +
        repeat(11, i => at(705 + 29 * i, 558 - i * 7, cypress(grove), .43 + i * .06)) +
        ridge('M0 566Q252 577 522 646T1000 563', grove)),
    actor: swallows(322, 108, grove) + full(group(shift(-32, 0, 29) +
      path('M-9 138H106Q135 126 186 138H305L253 144H-9ZM570 76H644Q702 62 731 75H864L767 81H586Z', gold, .38))),
  }
}

function terraces(dark, hall) {
  const [haze, shale, grove, shadow, bright, tea, sun] = dark
    ? ['#afc7a6', '#326565', '#133a37', '#071f27', '#a4bf61', '#48835a', '#f8cc77']
    : ['#fffccb', '#72a699', '#28584e', '#133534', '#d2df75', '#7ba84c', '#ed8658']
  const slopes = path('M0 167Q49 119 79 162T119 196Q167 61 203 116T287 269Q322 233 347 166T423 260L560 363H0Z', shale) +
    path('M0 203Q30 203 74 251T139 216Q196 116 208 186T280 247L339 312H0ZM601 373Q697 227 778 248T1000 164V373Z', grove) +
    path('M0 212H173L134 220H0ZM112 158H347L310 165H145ZM228 233H469L348 243H201ZM669 185H976L820 190H704Z', haze, .79)
  const foliage = (c, y) => {
    const rand = random(320 - y)
    return repeat(16, i => dot(i * 19 - 143, y + rand(16), 10 + rand(13), c))
  }
  const temple = foliage(grove, -42) + at(0, -86, hall, 1.12) + foliage(shadow, -12)
  const rows = repeat(9, i => {
    const y = 316 + i * 41
    const d = `M0 ${y + 60}Q124 ${y - 97} 357 ${y + 16}T786 ${y - 4}Q879 ${y - 92} 1000 ${y - 43}`
    return ridge(d, i % 2 ? tea : grove) + line(d, bright, 9 + i * .7, .82) + line(d, haze, 2, .79)
  })
  return {
    art: full(sky(dark ? ['#0c282d', ['#698e79', .38], '#93b369'] : ['#98cebb', ['#fffaca', .36], '#d0d977']) +
      wash('h', 260, 155, 159, sun, .52)) +
      inset(260, 155, 178, 169, dot(0, 0, 73, sun)) +
      full(slopes) + ground(863, 292, 342, 252, temple) +
      full(rows + path('M603 640Q946 608 1000 392V640ZM0 535Q62 629 379 640H0Z', shadow)) +
      ground(892, 650, 310, 184, at(21, 0, cypress(shadow), 1.4, 17) + at(48, 0, cypress(shadow), 1.6, 21)),
    actor: full(group(shift(53, 0, 30) + path('M-67 233H103L22 241H-67ZM192 188H371L297 193H173ZM584 115H881L732 122H518Z', haze, .68))) +
      swallows(645, 152, shadow),
  }
}

function basin(dark, sails) {
  const [deep, far, near, sun, mist, edge] = dark
    ? ['#112940', '#816397', '#2c3c6c', '#ffcc95', '#a4bed9', '#77b4cb']
    : ['#417498', '#95aac9', '#426b98', '#ffb264', '#fffcf5', '#c2ebed']
  const horizon = 264
  const alpine = path('M0 121L46 149L102 107L119 115L142 102L219 178L267 147L344 214L369 213L452 264H0ZM1000 76L922 149L883 141L832 190L802 184L681 258L612 264H1000Z', far) +
    path('M0 121L46 149L102 107L119 115L142 102L214 172L142 141L124 156L106 131L77 163L82 140L46 163L0 139ZM1000 76L922 149L883 141L832 190L888 166L906 185L929 163L935 176L971 123L972 155L1000 107Z', mist) +
    path('M0 156L123 232L161 207L204 248L353 251L452 264H0ZM1000 148L953 187L931 190L877 235L798 221L701 258L536 264H1000Z', near)
  const boats = at(0, -60, sails + line('M-8-106V23M-82-23V47M68-23V47', near, 2), 1.08)
  return {
    art: full(sky(dark ? ['#112344', ['#eb8386', .32], ['#ffcc91', .42], deep] :
      ['#86cce1', ['#fce9ce', .28], ['#fee1c2', .43], deep]) + wash('sun', 724, 163, 201, sun, .58)) +
      inset(724, 163, 166, 160, dot(0, 0, 69, sun)) +
      full(defs(symbol('crags', alpine) + grad('water', [mist, edge, deep])) +
        use('crags') + box(0, horizon, 1000, 380, paint('water')) +
        group(use('crags'), 'translate(0 528) scale(1 -1)', .56) +
        line('M0 264H1000', snow, 2.5, .82) +
        streams(281, 19, mist, 797) + streams(403, 13, near) +
        path('M0 497L78 518L160 530L34 539L206 589L537 640H0ZM1000 517L943 529L992 539L797 554L715 584L1000 561Z', edge) +
        path('M0 503L78 518L126 531L29 528L86 536L0 536ZM0 542L102 586L263 605L490 640H0ZM1000 536L852 547L730 579L1000 543Z', mist)) +
      ground(213, 327, 272, 209, boats) +
      inset(213, 327, 268, 170, group(boats, 'scale(1 -1)', .26) +
        line('M-134 0H113M-71 6H69M-99 18H-11M-90 32H115M42 13H89', mist, 2, .87), 'top'),
    actor: swallows(436, 147, deep) + full(group(shift(-22, 0, 12) + streams(330, 7, snow, 322))),
  }
}

function country(dark, mill) {
  const [ink, far, skyTop, skyBase, gold, grove, land, poppy] = dark
    ? ['#141f30', '#356078', '#131e37', '#e69777', '#f7b762', '#183e44', '#6d814f', '#cb5246']
    : ['#28343e', '#81b1ae', '#78bfcd', '#fff2ca', '#f4c450', '#28584d', '#a8b457', '#df5336']
  const arms = repeat(4, i => at(0, 0,
    path('M-17-87H4V0H-1V-27H-17Z', ink) + line('M-13-81H0M-13-68H0M-13-55H0M-13-42H0M-8-83V-32', gold, 1.6, .76), 1, i * 90)) + dot(0, 0, 8, gold)
  const sails = at(0, -117, group(spin(29) + arms), 1.07, 27)
  const clouds = path('M-150 0Q-134-32-82-23Q-50-76-3-47Q17-33 20-21Q58-33 81-8Q107-12 145 0Z', snow, dark ? .36 : .82)
  const rand = random(798)
  const flowers = repeat(35, i => {
    const x = i * 31 + rand(16), y = 543 + rand(75)
    return `M${x} ${y}q8-11 13-1q12-6 10 5q-5 17-17 10Z`
  })
  return {
    art: full(sky([skyTop, [skyBase, .46], land]) + wash('a', 189, 147, 165, gold, .55)) +
      inset(189, 147, 159, 159, dot(0, 0, 64, dark ? snow : gold)) +
      full(ridge('M0 233Q259 142 563 279T1000 185', far) +
        ridge('M0 268Q205 170 539 291T1000 221', grove)) +
      ground(141, 309, 235, 180, at(-21, -47, mill, .55) + at(-21, -63, arms, .56, -18) +
        at(-77, 0, cypress(ink), 1.04) + at(38, 0, cypress(ink), .77)) +
      ground(840, 311, 300, 267, at(0, -88, mill) + at(78, -2, cypress(ink), .84) + at(100, 8, cypress(ink), 1.06)) +
      full(ridge('M0 281Q234 319 464 302T1000 312', land) +
        path('M0 346L289 311L522 318L0 402ZM1000 318L633 312L918 402H1000ZM370 513L98 484L570 318H600Z', gold) +
        path('M0 416L474 319L491 324L0 451ZM701 319L1000 408V441ZM756 505L607 327L1000 471V494Z', grove) +
        ridge('M0 492Q347 441 633 481T1000 431', gold) +
        ridge('M0 475Q287 562 592 500T1000 504', land) +
        repeat(13, i => line(`M${i * 13 + 619} 493L${i * 92 + 140} 607`, grove, 7, .69)) +
        ridge('M0 487Q284 538 545 566T1000 498', grove) +
        path(flowers, poppy) +
        ridge('M0 584Q250 567 597 621T1000 566', ink)),
    actor: ground(840, 311, 300, 267, sails) +
      full(group(shift(53, 0, 41) + at(109, 154, clouds, .91) + at(744, 109, clouds, .68) + at(337, 96, clouds, .52))),
  }
}

function mars(dark, dish) {
  const [space, planet, stars, rock, light, soil, rim, night] = dark
    ? ['#15132e', '#ff804d', '#ffe4ba', '#813548', '#ffb35a', '#b8483c', '#f77344', '#260f2c']
    : ['#ad91a4', '#b04345', '#ffeacc', '#84334a', '#ffd19a', '#e1633e', '#ff9856', '#441c34']
  const rnd = random(137)
  const orb = defs(grad('crust', [light, planet, rock, night], 'diagonal')) +
    dot(0, 0, 68, paint('crust')) + at(0, 0, oval(0, 0, 137, 16, 'none') +
      line('M-65-13C-146-12-173 6-84 14S137 18 137 0Q133-11 66-13', light, 6, .86) +
      line('M-66-9C-161-7-145 16 21 13Q161 10 113-7', stars, 2, .78), 1, -22) +
    dot(-102, 65, 12, stars) + dot(79, -58, 6, rim)
  const boulders = path('M0 459L53 445L62 456L80 451L105 487L257 510L408 557L517 579L805 602L1000 551V640H0Z', rock) +
    path('M0 477L52 464L85 491L190 519L241 535L267 540L313 570L590 640H0ZM704 640L827 608L845 583L911 588L949 550L999 539V640Z', night) +
    path('M0 474L53 454L94 483L52 468ZM226 526L273 531L309 555L260 547ZM841 602L845 583L911 588L876 595ZM909 586L945 543L1000 535L968 551Z', rim)
  return {
    art: full(sky([space, [rock, .3], [rim, .48], [light, .56], soil]) + wash('h', 177, 143, 226, planet, .59) +
      path(repeat(104, () => `M${rnd(1000)} ${rnd(275)}h2v2h-2Z`), stars, .81)) +
      inset(178, 157, 309, 239, orb) +
      full(ridge('M0 307L117 290L173 254L286 295L473 261L599 283L793 232L866 258L1000 199', rock, .67) +
        ridge('M0 334L97 312Q220 331 352 315T725 269L898 312L1000 231', soil) +
        path('M0 339L226 328L0 363ZM626 278L506 296L551 296Z', light, .76)) +
      ground(854, 302, 290, 252, at(0, -83, dish) +
        path('M-103 0H107L96-13H-77ZM-81-11V-53H-55V-11M69-12V-26H99V-12', night) +
        line('M-74-52V-87M84-19V-68', night, 3) + dot(84, -67, 3, stars)) +
      full(ridge('M0 411L356 360L521 367L665 338L734 313L826 300L921 302L950 314L1000 319', night) +
        ridge('M0 386Q260 433 536 388L785 351L1000 367', soil) +
        path('M0 407Q244 469 538 407L914 364L576 430Q236 492 0 427ZM226 524L1000 419V465L512 561Z', rim) +
        path('M180 474Q479 457 535 501L968 461L433 587ZM704 541L1000 492V518Z', rock) + boulders),
    actor: full(group(shift(121, -33, 23) + path('M246 87L353 61L258 89Z', stars, .81)) +
      group(shift(-77, 17, 26) + path('M689 145L775 119L764 127Z', light, .8))) +
      ground(854, 302, 290, 252, group(pulse(.21, 1, 4) + dot(-30, -175, 6, light))),
  }
}

// Keep the postcard landmarks independent of the smaller heading illustrations.
function landmark(key, dark) {
  const black = dark ? '#090e1e' : '#222b35'
  const red = '#d15c38', white = '#f4ece1', gold = '#ffcb75'
  switch (key) {
    case 'torii':
      return path('M-105-87Q0-60 105-87L99-70Q0-49-99-70Z', black) +
        path('M-88-67H88V-54H-88ZM-59-62H-44L-52 73H-71ZM44-62H59L71 73H52ZM-88-32H88V-21H-88ZM-7-61H7V-27H-7Z', '#e04426') +
        box(-9, -54, 18, 24, black) + box(-5, -50, 10, 16, dark ? '#ffcd81' : '#ef9b41')
    case 'high-desert':
      return path('M-13 88V-4Q-70 0-70-53Q-59-75-49-53Q-55-23-14-26V-87Q0-108 14-87V-6Q48-3 43-34Q54-52 65-34Q72 20 14 17V88Z', black) +
        line('M-4-78V80M-63-51Q-59-19-24-16', dark ? '#d68a5e' : '#ecae68', 4)
    case 'north-star':
      return path('M-81 10V73H81V10L0-56Z', red) + box(21, -60, 18, 48, black) +
        path('M-105 14L0-78 105 14H83L0-50-83 14Z', white) +
        box(-61, 26, 34, 32, gold) + box(30, 26, 34, 32, gold) + box(-12, 33, 24, 40, black)
    case 'bell-tower':
      return box(-42, -40, 84, 124, '#efb372') + path('M-52-40L0-105 52-40Z', red) +
        repeat(3, i => box(-33 + 25 * i, -34, 16, 42, black, 1, 8)) +
        dot(0, 40, 23, white) + line('M0 22V40L12 44', black, 4)
    case 'tea-terraces':
      return repeat(3, i => at(0, 50 - i * 49, box(-53, -25, 106, 47, '#e04426') +
        box(-30, -18, 60, 40, black) + path('M-94-31Q-55-10 0-70Q55-10 94-31L75-18H-75Z', black) +
        path('M-21-9H-10V13H-21ZM10-9H21V13H10Z', gold), 1 - .16 * i))
    case 'salt-flats': {
      const boat = path('M-8-86V38H-61ZM0-57L55 38H0Z', white) +
        path('M-8-86V38H-16ZM0-57L55 38H44Z', '#d2bdaf') + path('M-68 44H60L39 59H-48Z', red)
      return at(-78, 24, boat, .55) + at(-3, -20, boat) + at(72, 24, boat, .55)
    }
    case 'wind-country':
      return path('M-46 85L-27-48H27L46 85Z', white) + path('M-36-46L0-91 36-46Z', red) +
        path('M15-46L27-48L46 85H28Z', '#c4b4af') + box(-13, 40, 26, 45, black) + box(-6, 9, 12, 14, black)
    case 'red-planet':
      return path('M-45 82L0-6 44 82H25L0 28-25 82Z', black) + path('M-93-34Q0 88 71-102Z', white) +
        line('M-82-38L-30-92 59-93M-30-92L-3-39', black, 4) + dot(-30, -92, 8, red)
  }
}

function stamp(key, dark) {
  const red = dark ? '#fc956f' : '#bf442e'
  const amber = dark ? '#ffd48c' : '#c47232'
  const cool = dark ? '#97d3d9' : '#266778'
  const deep = dark ? '#ffeddc' : '#222b35'
  const leaf = dark ? '#a4cd88' : '#366b45'
  switch (key) {
    case 'torii':
      return repeat(5, i => at(0, 0,
        path('M0 1C-11-3-23-25-5-33L0-26L5-33C23-25 11-3 0 1Z', red) +
        line('M0-2V-16', deep, 1.5) + dot(0, -16, 2, deep), 1, i * 72)) + dot(0, 0, 6, amber)
    case 'high-desert':
      return repeat(11, i => at(0, 5, line('M0-25V-36', amber, 2.8), 1, i * 16 - 80)) +
        path('M-20 5A20 20 0 0 1 20 5Z', red) +
        line('M-38 10H38M-31 16H31M-23 22H23M-11 28H11', amber, 3)
    case 'north-star':
      return repeat(8, i => at(0, 0, path('M0-38L7-7L0 0L-7-7Z', cool) +
        path('M0-38L7-7L0 0Z', deep), i % 2 ? .55 : 1, i * 45)) + dot(0, 0, 5, amber)
    case 'bell-tower':
      return line('M-27 21Q-24-4 23-25', leaf, 2.4) +
        repeat(3, i => at(-21 + i * 13, 6 - i * 12,
          path('M0 0Q-16-9-5-24Q5-15 0 0M3 0Q14-7 27 0Q22 10 3 0', leaf), 1 - i * .1, 11)) +
        oval(9, 13, 7, 9, amber) + oval(-5, 15, 7, 10, red)
    case 'tea-terraces':
      return path('M0 24L-41-1Q0-56 41-1Z', leaf) +
        repeat(9, i => at(0, 24, line('M0 1V-45', amber, 1.6), 1, i * 14 - 56)) +
        path('M-11 17L0 24L11 17Q0 7-11 17', deep) + dot(0, 24, 3, amber)
    case 'salt-flats':
      return line('M0-25A25 25 0 1 0 .1-25Z', cool, 1.8) +
        repeat(4, i => at(0, 0, path('M0-37L7-5L0 0L-7-5Z', i ? cool : red) +
          path('M0-37L7-5L0 0Z', deep, .54), 1, i * 90)) + dot(0, 0, 5, deep)
    case 'wind-country':
      return path('M0 34Q-28 29-29 5Q-4 5 0 34Q4 5 29 5Q28 29 0 34Z', leaf) +
        box(-1.6, -6, 3.2, 39, leaf) + path('M-18-27L-8-19L0-34L8-19L18-27Q23 3 0 4Q-23 3-18-27Z', red) +
        path('M-18-27L-8-19Q-1-12 0 4Q-23 3-18-27', amber)
    case 'red-planet':
      return dot(0, 0, 19, red) + path('M-4-18Q14-5 5 18A19 19 0 0 0-4-18', amber) +
        at(0, 0, line('M-18-7C-56-5-47 15 15 9Q56 5 23-7', deep, 2.5), 1, -24) +
        dot(-26, -19, 4, deep) + dot(27, 21, 3, amber)
  }
}

const scenes = {
  torii, 'high-desert': desert, 'north-star': winter, 'bell-tower': town,
  'tea-terraces': terraces, 'salt-flats': basin, 'wind-country': country, 'red-planet': mars,
}

export const panelSelector = ':root:has([data-draft-project-trigger]) [data-workspace-area="conversation"]'

// Studio's phone editor can put a 585 × 440 preview above the tools.
// The full-size emblem disappears here, moving the title up into the sky.
// Re-centre the fade on the title and use a small emblem while there's room.
export function compactScene(css, id) {
  if (!css.includes('background:var(--sx-art) center/100% 100%')) return css
  const railway = id === 't3-pacific-line'
  const ground = railway ? '0 0 clamp(-48px,32% - 156px,0px)' :
    ['t3-save-point', 't3-night-market', 't3-crab-cove'].includes(id) ? '0 0 -9%' :
    id === 't3-polar-station' ? '0 0 -5%' : '0'
  const layers = `${panelSelector}::before,${panelSelector}::after`
  const prefix = `@media(max-height:34rem){${layers}`
  const mask = 'radial-gradient(ellipse 336px 122px at 50% calc(50% - var(--sx-draft-rise,65px)),#0001 28%,#0002 53%,#000a 83%,#000 100%)'
  // The train roof sits 74% down the artwork. Keep it below the composer
  // as the emblem switches between its compact and full sizes. Move the
  // viaduct and carriage together and leave a lip of deck even in landscape.
  const rail = railway ? `@media(34rem < height < 42rem){${layers}{bottom:min(0px,32% - 200px)}}` : ''
  const rule = `${prefix}{inset:${ground};opacity:.86;mask-image:${mask}}}` + rail +
    `@media(min-height:23rem) and (max-height:34rem){${panelSelector}{--sx-draft-rise:51px}` +
    'h1:has([data-draft-project-trigger])::before{content:"";height:50px;background-size:72px 50px;margin-top:-30px}}'
  // An illustrated template may have its own placement. Replace that line
  // instead of collecting duplicate media queries on subsequent exports.
  const start = css.indexOf(prefix)
  if (start >= 0) return css.slice(0, start) + rule + css.slice(css.indexOf('\n', start))
  const at = css.indexOf('@media(forced-colors:active){[data-workspace-area="conversation"]')
  if (at < 0) throw Error('Missing end of scene in ' + id)
  return css.slice(0, at) + rule + '\n' + css.slice(at)
}

export function frameScene(css, raise = false, isolated = false) {
  const framed = css.replace(
    'ellipse 52% 43% at 50% 49%,rgba(0,0,0,.08) 8%,rgba(0,0,0,.21) 49%,#000 100%',
    (isolated ? 'ellipse 34% 34%' : 'ellipse 43% 37%') +
      ' at 50% 49%,rgba(0,0,0,.035) 24%,rgba(0,0,0,.12) 48%,rgba(0,0,0,.9) 86%,#000',
  )
  const small = `@media(max-width:40rem){${panelSelector}::before,${panelSelector}::after{${raise ? 'inset:-16% 0 0;' : ''}opacity:.81;mask-image:linear-gradient(#000 ${raise ? 42 : 30}%,rgba(0,0,0,.08) ${raise ? 53 : 44}%,rgba(0,0,0,.08) 63%,#000 86%)}}`
  if (framed.includes(small)) return framed
  return framed.replace('@media (prefers-reduced-motion:no-preference){\n[data-workspace-area="conversation"]::before', small + '\n$&')
}

export function postcard(css, key) {
  return draw(frameScene(css, true), (dark) => ({
    ...scenes[key](dark, landmark(key, dark)),
    hero: emblem(stamp(key, dark)),
  }))
}
