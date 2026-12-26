import { at, box, defs, group, path, random, repeat, symbol, use } from './drawing.mjs'
import { cloud, grid, hill, icon, pixelCircle, pixelSky, sapling, sprite, stars, steps, sunPixel, tiles, woodland } from './pixels.mjs'
import { design } from './design.mjs'

const ink = '#161832', cream = '#fff1cb', honey = '#ffbd4a', red = '#ee503e'
const base = { x: ink, w: cream, y: honey, r: red, a: '#cdd5f0', g: '#71b97a', p: '#ef80ad', b: '#5366a0' }
const block = (x, y, w, h, c) => box(x, y, w, h, c)

function keep({ dark }) {
  const [top, mid, light, far, near, rock, green] = dark
    ? ['#201b43', '#695084', '#e9936a', '#52467a', '#292754', '#393454', '#348472']
    : ['#608ed1', '#ffbc87', '#ffe995', '#756998', '#464477', '#66547d', '#659750']
  const sword = tiles(base, `
    ............xxxx
    ...........xwawx
    ..........xwawax
    .........xwawax.
    ........xwawax..
    .......xwawax...
    ..xx..xwawax....
    .xyyxxwawax.....
    ..xyyxawax......
    ...xyyyax.......
    ...xxyyyxx......
    ..xrbxxyyyx.....
    .xrx...xxyx.....
    xxx......x......
    xyx.............
    .x..............`)
  const flag = path('M0 0V-12H1V0Z', ink) + path('M1-12H11V-10H7V-7H1Z', red)
  const spire = block(-6, -23, 12, 23, '#9a91aa') + block(0, -23, 6, 23, '#5e537b') +
    path('M-8-22V-25H-6V-28H-4V-31H-2V-35H0V-38H2V-34H4V-30H6V-26H8V-22Z', '#76334d') +
    path('M-8-22V-25H-6V-28H-4V-31H-2V-35H0V-22Z', red) +
    path('M-4-18h2v5h-2ZM2-18h2v5H2ZM-4-8h2v5h-2Z', honey) + block(-6, -22, 12, 1, ink) + at(0, -37, flag)
  const castle = defs(symbol('spire', spire)) + use('spire', 0, -17, 1.18) + use('spire', -14, -5, .96) +
    use('spire', 17, -4, .73) + path('M-27 0V-14H-23V-11H-19V-14H-15V-11H-11V-14H-7V-11H-3V-14H1V-11H5V-14H9V-11H13V-14H17V-11H21V-14H25V0Z', '#827e99') +
    path('M-6 0V-6H-4V-9H2V-6H4V0Z', ink) + block(-3, -6, 4, 6, honey)
  const knight = tiles(base, `
    ......xxxxr....
    ....xxrrrrxx...
    ....xrrxxxx....
    ...xxrxx.......
    ..xaaaaax......
    .xawwwaaax.....
    .xwaaxxxxx.....
    .xwaaxayax.....
    ..xaaaxxxx.....
    ..xrrrrrrx.....
    .xrrbaaaabx....
    .xrbbaawaxb....
    xrxbbaaaax.....
    xrrxbbbbbx.....
    .xxaxxxax......
    ..xxx.xxx......`)
  const grass = path('M0 126H21V122H48V126H82V130H133V132H160V128H213V123H250V164H0Z', ink) +
    path('M0 126H21V122H48V126H82V130H133V132H160V128H213V123H250V130H214V135H159V138H78V132H0Z', green) +
    path('M0 126H21V122H48V126H82V130H133V132H160V128H213V123H250V126H214V130H160V134H133V132H81V128H48V124H21V128H0Z', '#a2c560') +
    path(repeat(15, i => `M${i * 19 - 8} ${139 + (i * 7) % 17}h9v2h4v3h-10v-2h-3Z`), rock)
  const crystal = path('M0 0H-5V-3H-8V-12H-5V-16H-3V-20H3V-16H5V-12H8V-3H5V0Z', '#60ebf0') +
    path('M0 0V-19H3V-15H5V-11H8V-3H5V0Z', '#338cdb') + path('M-5-12h2v7h-2ZM-3-15h2v3h-2Z', cream)
  return {
    art: grid(pixelSky(top, mid, light, dark)) + sunPixel(196, 33, 17, '#e78a54', dark ? '#ffda8b' : '#fffad6') +
      grid(hill([[0, 68], [31, 75], [68, 51], [88, 66], [132, 58], [187, 80], [224, 52], [250, 62]], far) +
        hill([[0, 71], [64, 69], [91, 83], [125, 87], [156, 95], [203, 77], [250, 72]], near) +
        hill([[0, 72], [52, 72], [77, 102], [116, 113], [151, 110], [228, 90], [250, 85]], rock) +
        woodland(-2, 134, 19, 707, sapling(ink, ink, near)) +
        path('M0 71H61V75H56V87H48V94H32V103H19V123H0Z', ink) + block(0, 69, 60, 3, green) + grass) +
      sprite(32, 70, 67, 83, castle, 'base') +
      sprite(113, 132, 28, 26, at(-8, -19, knight, 1.2), 'base') +
      sprite(231, 124, 36, 16, path('M-17 0V-4H-10V-8H10V-4H17V0Z', '#a59ebd') + block(-9, -10, 18, 3, ink), 'base'),
    actor: sprite(231, 111, 38, 40, group(steps(0, -4, 3.2, 4) + crystal), 'base') +
      grid(group(steps(8, 0, 24) + at(72, 26, cloud(cream, light), .78, 0, .54))),
    hero: icon(sword, 16, 16),
  }
}


function mushrooms({ dark }) {
  const [top, mid, light, far, near, ground, grass, leaf] = dark
    ? ['#112039', '#286765', '#82a875', '#194642', '#133337', '#231f36', '#499864', '#b6d554']
    : ['#86cce0', '#fdf9c1', '#ace399', '#81b985', '#377369', '#313753', '#78bb5e', '#e1ea78']
  const cap = tiles({ ...base, m: '#b12548', t: '#d89b76' }, `
    .......xxxxxxx.......
    .....xxrrrrrrrxx.....
    ...xxrwwwrrrrwwwxx...
    ..xrrrwwwrrrrwwwrrx..
    .xrrrrrwrrrrrrwrrrmx.
    .xrwrrrrrwwwrrrrrrmx.
    xwwwrwwrrwwwrrrrrrmmx
    xrrrwwwrrrwrwwwrrmmmx
    xrrrrwrrrrrrwwwmmmmmx
    .xmmmmmmmmmmmmmmmmmxx
    ..xxxxwwwwwwwwwxxx...
    .....xwwwwwwwwtx.....
    .....xwwxwwwxwtx.....
    .....xwwxwwwxwtx.....
    .....xwpwwwwwptx.....
    .....xwwwxxxwwtx.....
    .....xwwwwwwwttx.....
    ......xtttttttx......
    .......xxxxxxx.......`)
  const stem = path('M-21 0V-4H-18V-14H-15V-34H14V-14H18V-4H21V0Z', '#ffe1a0') +
    path('M5 0V-33H14V-14H18V-4H21V0Z', '#d08058') +
    path('M-9 0V-13H-7V-16H-2V-19H3V-16H6V-13H8V0Z', '#734036') +
    block(-5, -12, 9, 12, '#a95837') + block(1, -8, 2, 2, cream)
  const roof = path('M-32-27V-35H-29V-41H-26V-48H-21V-54H-15V-58H-9V-61H9V-58H17V-54H22V-48H27V-42H30V-35H33V-27Z', '#de3549') +
    path('M-32-27V-35H-27V-31H22V-37H27V-48H29V-41H31V-35H33V-27Z', '#972343') +
    path('M-22-44h8v9h-8ZM-11-55h7v6h-7ZM8-53h9v7H8ZM15-41h5v5h-5Z', cream) +
    block(-7, -47, 14, 14, ink) + block(-5, -45, 10, 10, honey) +
    path('M-1-45h2v10h-2ZM-5-41H5v2H-5Z', red)
  const canopy = repeat(14, i => path(`M${18 * i - 6} 0v${12 + i * 7 % 13}h13v-4h14V0Z`, i % 2 ? far : near))
  const rand = random(83)
  const earth = hill([[0, 118], [23, 116], [58, 124], [120, 132], [183, 124], [223, 114], [250, 121]], grass) +
    hill([[0, 125], [23, 123], [58, 130], [120, 139], [183, 131], [223, 121], [250, 127]], ground) +
    path(repeat(42, () => `M${rand(251)} ${135 + rand(26)}h5v2h-5Z`), near) +
    path(repeat(48, i => `M${rand(251)} ${146 + rand(17)}h2v-3h1v3h2v2h-5Z`), leaf)
  const trees = repeat(10, i => {
    const x = i * 27, y = 16 + (i * 13) % 21
    return path(`M${x} 135V${y}h3v7h3v-6h3v99h-1v22Z`, far, .55)
  })
  return {
    art: grid(pixelSky(top, mid, light, dark) + trees + canopy + path('M0 0H28V27H21V46H17V86H24V101H35V119H0ZM250 0H230V66H239V110H230V122H250Z', near) +
      hill([[0, 84], [51, 60], [117, 95], [162, 85], [225, 57], [250, 60]], far) +
      woodland(2, 131, 18, 719, sapling(ground, near, grass)) + earth) +
      sunPixel(49, 39, 13, honey, cream) +
      sprite(210, 67, 71, 72, stem + roof, 'base') + grid(path('M170 66H250V75H176V72H170Z', leaf) +
        path('M176 72H250V105H232V111H205V103H193V92H182V82H176Z', near) +
        path('M237 71H241V121H237ZM216 73H219V103H216Z', grass)) +
      sprite(41, 136, 72, 39, at(-33, -24, cap, 1.25) + at(3, -19, cap), 'base') +
      sprite(185, 136, 32, 33, at(-12, -23, cap, 1.2), 'base'),
    actor: grid(group(steps(3, -5, 6) + stars(32, cream, 104, 151))),
    hero: icon(cap, 21, 19, 3),
  }
}

function orbital({ dark }) {
  const [top, mid, light, blue, glow, grey, violet] = dark
    ? ['#070d26', '#252250', '#663466', '#3c3a6e', '#64e8f5', '#96a6cf', '#885092']
    : ['#a691d3', '#ffbc9b', '#ffdfa8', '#504d81', '#5bcce1', '#c4ccda', '#ad688d']
  const cosmonaut = tiles({ ...base, l: '#4accfa', t: '#255792' }, `
    ....xxxxxxxx....
    ...xwwwwwwwwx...
    ..xwaaaaaaaawx..
    .xwxxxxxxxxxxwx.
    .xwxllwtttttxax.
    .xwxlwttttttxax.
    .xwxttttttttxax.
    .xwxxbbbbbbxxax.
    ..xwxxxxxxxxax..
    .xxawwwwwwwaaxx.
    xwwxwwxxxxwwxwwx
    xwaxwaxylxwaxwax
    xaaxwaxxxxwaxaax
    .xxxaawwwwaaxxx.
    ...xwwwxxwwwx...
    ...xaaaxxaaax...
    ...xxxx..xxxx...`)
  const shuttle = tiles({ ...base, s: '#5877ba', f: '#ff8239' }, `
    .......xxx.......
    ......xwwax......
    .....xwwaaax.....
    .....xwwaaax.....
    ....xwwwaaaax....
    ....xwxxxxxsx....
    ....xwxbbbsxx....
    ....xaxxsxsxx....
    ....xaaaaassx....
    ...xwwwwaaaasx...
    ..xrwrwwaaassrx..
    .xrrwaaaaaassrrx.
    xrrrwaaaaaassrrrx
    xrrxxxxxxxxxxxrrx
    xrx..xaaaaax..xrx
    xx...xxxxxxx...xx
    ......rfffr......
    ......fwywf......
    .......fyf.......
    ........y........`)
  const globe = pixelCircle(0, 0, 21, '#e57354') +
    path('M-16-13H16V-11H-17ZM-20-5H20V-2H-20ZM-16 12H17V14H-15ZM-10 17H11V19H-10Z', honey) +
    path('M-39 6H-34V3H-28V0H-20V2H-27V5H-32V8H-27V9H-10V7H5V4H18V1H25V-2H30V-5H21V-7H32V-6H36V-2H32V1H25V4H18V7H6V10H-9V12H-29V11H-39Z', cream)
  const tower = path('M0 0H19V-10H11V-79H9V-92H7V-79H0V-63H-6V-55H0Z', ink) +
    block(2, -78, 4, 69, grey) + block(-6, -63, 23, 3, grey) + block(6, -94, 4, 3, red) +
    path(repeat(6, i => `M0 ${-17 - 9 * i}h12v2H0Z`), blue)
  const pier = path('M0 111H95V127H148V113H250V160H0Z', ink) +
    path('M0 111H95V116H0ZM148 113H250V119H148ZM75 141H195V146H75Z', grey) +
    path('M0 115H95V118H0ZM148 117H250V120H148ZM0 148H250V154H0Z', blue) +
    path(repeat(22, i => `M${11 * i + 5} 150h7v2h-7Z`), violet) +
    path(repeat(13, i => `M${(i < 6 ? 4 : 66) + i * 14} 122h7v2h-7Z`), glow) +
    path('M9 112V98H36V101H44V112ZM56 112V104H79V112ZM184 113V97H192V87H217V113Z', blue) +
    path('M14 101H33V104H14ZM193 95H214V90H193ZM186 104H201V107H186Z', honey)
  const rand = random(31)
  return {
    art: grid(pixelSky(top, mid, light, true) + stars(62, cream, 386, 128) +
      hill([[0, 91], [32, 82], [66, 94], [139, 103], [194, 81], [250, 94]], violet) +
      path(repeat(33, i => `M${i * 8} 132v-${12 + rand(31)}h7v58Z`), blue) +
      at(20, 112, tower) + at(227, 117, tower, .64) + pier) +
      sprite(187, 39, 93, 54, globe) +
      sprite(94, 142, 45, 37, at(-12, -26, cosmonaut, 1.5), 'base'),
    actor: sprite(51, 41, 49, 73, group(steps(1, -6, 8) + at(-17, -16, shuttle, 2))) +
      grid(group(steps(3, 0, 4, 3) + path('M114 138h9v3h-9ZM142 138h9v3h-9ZM128 138h9v3h-9Z', honey))),
    hero: icon(cosmonaut, 16, 17),
  }
}

function shore({ dark }) {
  const [top, mid, light, sea, shallows, sand, foam, hilltop] = dark
    ? ['#221948', '#a34c72', '#ff9c6d', '#185578', '#269b9b', '#db9565', '#ffdfac', '#185056']
    : ['#59c0e8', '#98e6ee', '#fff1aa', '#218cbb', '#42d4c6', '#ffce80', '#fff4cd', '#2f897e']
  const crab = tiles({ ...base, m: '#b52746', f: '#ff8446' }, `
    .x.x...........x.x.
    xrxrx.........xrxrx
    xrrrx..xx.xx..xrrrx
    .xrx..xwxxwx...xrx.
    .xfx..xxxxxx..xfx..
    ..xrrrffffffrrrx...
    ...xrrrrrrrrrrx....
    ..xrwrxrwrxrwrx....
    .xrxxrrrrrrrxxrx...
    .x..xxmmmmmxx..x...
    ...xrxxxxxxxrx.....
    ...x.........x.....`)
  const palm = path('M0 0V-16H-2V-30H-6V-43H-11V-51H-5V-42H0V-32H3V-17H6V-7H9V0Z', '#683846') +
    path('M-4-31H0V-28H-4ZM-2-20H3V-17H-2ZM2-11H6V-8H2Z', honey) +
    path('M-8-51H-14V-55H-24V-56H-36V-54H-42V-50H-21V-47H-16V-43H-12V-39H-9V-45H-4V-47H15V-44H22V-40H26V-48H21V-52H13V-57H4V-58H-4V-62H-9V-66H-17V-69H-28V-67H-22V-64H-17V-60H-13V-55H-8Z', hilltop) +
    path('M-8-49V-57H-2V-62H3V-65H14V-63H19V-60H10V-58H4V-55H-2V-49ZM-8-48H-21V-45H-27V-41H-31V-33H-28V-36H-22V-40H-16V-43H-8ZM-3-47H6V-42H11V-34H8V-37H3V-40H-3Z', '#4cac72') +
    block(-13, -48, 5, 5, '#904333') + block(-6, -45, 4, 4, '#a35f36')
  const foamLine = 'M0 112H40V116H66V119H89V118H124V116H187V111H221V108H250'
  const rand = random(1992)
  const coast = block(0, 79, 250, 83, sea) +
    path('M0 89H17V91H57V93H117V92H167V89H190V91H236V87H250V133H0Z', shallows) +
    path(repeat(37, () => `M${rand(260) - 9} ${79 + rand(37)}h${7 + rand(9)}v1h-12Z`), foam, .66) +
    path(foamLine + 'V160H0Z', foam) + group(path(foamLine + 'V160H0Z', sand), 'translate(0 3)') +
    path('M0 146H43V144H111V148H180V143H222V141H250V160H0Z', '#dc895d') +
    path(repeat(33, () => `M${rand(250)} ${126 + rand(28)}h${1 + rand(4)}v1h-3Z`), foam)
  const sail = path('M-11 0H11V2H8V4H-7V2H-11ZM-1-20H0V0H-1Z', ink) +
    path('M-2-18V-2H-11V-6H-9V-10H-6V-14H-4V-18ZM1-15H3V-11H5V-8H7V-5H9V-2H1Z', cream)
  return {
    art: grid(pixelSky(top, mid, light, dark)) + sunPixel(53, 41, 18, honey, cream) +
      grid(hill([[0, 62], [15, 59], [33, 72], [63, 77], [83, 83], [157, 85], [191, 73], [226, 68], [250, 53]], hilltop) +
        coast + at(232, 122, palm, 1.28) + at(203, 121, palm, .86) +
        path('M0 139H7V133H24V129H29V133H40V140H55V142H22V146H0Z', hilltop)) +
      sprite(65, 141, 45, 28, at(-19, -24, crab, 2), 'base') + sprite(107, 136, 29, 19, at(-10, -12, crab), 'base'),
    actor: grid(group(steps(8, 0, 21) + at(4, 23, cloud(cream, light)) + at(134, 16, cloud(cream, light), .64))) +
      sprite(28, 79, 53, 57, group(steps(6, 1, 15) + at(0, 5, sail, 1.4))),
    hero: icon(crab, 19, 12, 4),
  }
}

function market({ dark }) {
  const [top, mid, light, roof, wall, blue, road, awning, peach] = dark
    ? ['#150f38', '#4b3264', '#d86465', '#852650', '#281840', '#38dcda', '#2b2149', '#ec4665', '#ffb162']
    : ['#7f82be', '#f8aaac', '#ffe4ab', '#8e335e', '#3c2b54', '#75ecec', '#765985', '#ed4267', '#ffbf77']
  const bowl = tiles(base, `
    ....w..w..w.....
    ...w..w..w....ww
    ....w..w..w.ww..
    .......g..ww....
    ...gryygyygww...
    ..yyggyywwyyyg..
    .xxxxxxxxxxxxxx.
    xwwwwwwwwwwwwwwx
    xrrrrrrrrrrrrrrx
    .xwwwwwwwwwwwwx.
    .xrrxrrxxrrxrrx.
    ..xwwwwwwwwwwx..
    ...xaaaaaaaax...
    ....xxxxxxxx....
    .....xwwwwx.....
    ......xxxx......`)
  const cat = tiles(base, `
    .xx.....xx...
    .xwx...xwx...
    .xwwxxxwwx...
    .xwwwwwwwx...
    .xwxwwwxwx...
    .xwwwpwwwx...
    ..xwwwwwx..xx
    .xwwwwwwwx.xw
    .xwwwwwwwx.xw
    .xawwwwwwxxaw
    .xaawawaaxaa.
    .xxxxxxxxxx..`)
  const lantern = block(-1, -3, 2, 5, ink) + block(-4, 1, 8, 14, roof) +
    block(-5, 3, 10, 10, awning) + block(-3, 3, 6, 9, peach) + block(-1, 4, 2, 7, cream) +
    path('M-3 15H3V17H-3ZM-3 0H3V2H-3Z', wall)
  const stall = block(0, -55, 60, 55, wall) + block(3, -48, 53, 28, peach) +
    block(7, -44, 44, 20, cream) + path('M9-20V-34H14V-40H28V-20ZM37-20V-31H48V-20Z', '#9c4a4b') +
    path('M-2-55H63V-51H65V-47H67V-45H-4V-51H-2Z', roof) +
    path(repeat(6, i => `M${i * 11} -51h8v10h-8Z`), awning) +
    path('M3-40H6V-19H3ZM52-43H55V-18H52ZM0-20H64V-17H0ZM2-6H57V-3H2Z', blue) +
    path('M8-58V-63H46V-58ZM12-12H22V-8H12ZM46-12H54V-8H46Z', honey) +
    block(41, -48, 8, 22, wall) + block(43, -46, 4, 16, red)
  const rand = random(54)
  const towerBlocks = repeat(14, i => {
    const x = i * 19, y = 31 + rand(48)
    return block(x, y, 18, 83, i % 2 ? wall : roof) +
      path(repeat(6, j => `M${x + 2 + j % 3 * 5} ${y + 3 + Math.floor(j / 3) * 5}h3v2h-3Z`), i % 3 ? peach : blue)
  })
  const stand = path('M0 122L57 115H186L250 122V162H0Z', road) +
    path(repeat(17, i => `M${i * 15 - 8} ${130 + rand(26)}h${8 + rand(16)}v2h-16Z`), roof) +
    path('M2 142H43V144H2ZM172 145H209V146H172ZM218 134H250V137H218Z', peach) +
    path('M17 148H39V150H17ZM68 129H94V131H68ZM189 152H211V154H189Z', blue)
  return {
    art: grid(pixelSky(top, mid, light, true) + towerBlocks + stand +
      defs(symbol('stall', stall) + symbol('light', lantern)) + use('stall', -10, 122) +
      group(use('stall', -8, 124), 'translate(250 0) scale(-1 1)') +
      path('M0 3H21V6H38V9H66V12H93V14H157V12H184V9H212V6H229V3H250V4H229V7H212V10H184V13H157V15H93V13H66V10H38V7H21V4H0Z', ink) +
      repeat(11, i => use('light', 10 + i * 23, 6 + Math.round(10 * Math.sin(i / 10 * Math.PI)), i % 2 ? .77 : 1)) +
      block(52, 133, 34, 3, ink) + block(57, 136, 3, 7, roof) + block(79, 136, 3, 7, roof)) +
      sprite(68, 133, 27, 24, at(-12, -22, cat, 1.8), 'base') +
      sprite(177, 139, 34, 30, at(-12, -24, bowl, 1.5), 'base'),
    actor: grid(group(steps(0, -3, 5, 3) + path('M17 84h2v4h-2v4h-1v-5h1ZM25 85h1v3h-1v3h-1v-4h1ZM233 85h2v4h-2v4h-1v-5h1Z', cream))),
    hero: icon(bowl, 16, 16),
  }
}

function potions({ dark }) {
  const [top, mid, light, plank, steel, edge, glow, acid] = dark
    ? ['#19102e', '#35224b', '#553257', '#643753', '#342b54', '#be7658', '#81f8bf', '#36bf8d']
    : ['#b2a1cf', '#edd2d4', '#f3bd9e', '#743e58', '#594371', '#eea36c', '#95efbb', '#1d997e']
  const bottle = tiles({ ...base, e: glow, s: acid }, `
    .....xxxxxx.....
    .....xyyyyx.....
    ....xxxxxxxx....
    ....xwaaaaax....
    .....xwaax......
    .....xwaax......
    ....xwaaaax.....
    ...xwaaaaaax....
    ..xweeeeeeex....
    .xweewweeessx...
    .xweewweesssx...
    .xaeeeeessssx...
    .xasssssssssx...
    ..xssssssssx....
    ...xxxxxxxx.....`)
  const pot = tiles({ ...base, s: steel, e: glow, d: acid }, `
    ......e......d........
    .....eee....ee........
    .......ee..eee..e.....
    ....deeeedeeeeddee....
    ..xxxxxxxxxxxxxxxxxx..
    ..xssssssssssssssssx..
    ...xxxxxxxxxxxxxxxx...
    ..xssssssssssssssssx..
    .xsbsssssssssssssssx..
    xsbsssssssssssssssssxx
    xsbsssssssxyxsssssxsxx
    xsbbssssssxyxssssssxx.
    .xsbsssssssssssssssx..
    ..xsssssssssssssssx...
    ...xxxxxxxxxxxxxx.....
    ...xx..........xx.....`)
  const flask = block(0, -13, 9, 13, ink) + block(1, -12, 7, 11, '#7e76aa') +
    block(2, -15, 5, 3, edge) + block(1, -7, 7, 6, red) + block(2, -10, 1, 6, cream)
  const shelf = path('M-4-70H47V-68H49V-66H51V2H-4Z', plank) + block(-2, -66, 49, 64, ink) +
    repeat(3, i => {
      const y = 21 * i - 48
      return block(-3, y, 54, 3, edge) + use('jar', 0, y) + use('flask', 19, y) +
        block(31, y - 11, 4, 11, '#66619d') + block(36, y - 13, 4, 13, red) +
        block(41, y - 10, 3, 10, '#c7a049') + block(31, y - 7, 13, 2, honey)
    })
  const window = path('M-19 0V-29H-17V-35H-13V-39H-8V-43H8V-39H13V-35H17V-29H19V0Z', ink) +
    path('M-16-3V-29H-14V-34H-10V-37H-6V-40H6V-37H10V-34H14V-29H16V-3Z', '#626cb8') +
    pixelCircle(7, -26, 6, honey) + pixelCircle(9, -28, 5, '#6565a8') +
    path('M-1 0V-41H1V0ZM-18-17H18V-15H-18Z', ink)
  return {
    art: grid(pixelSky(top, mid, light) +
      defs(symbol('flask', flask) + symbol('jar', at(0, -15, bottle)) + symbol('shelf', shelf) + symbol('win', window)) +
      path(repeat(13, i => `M${20 * i} 0v114h1V0Z`), plank, .33) +
      path('M0 0H250V6H0ZM0 55H250V58H0ZM0 116H250V162H0Z', plank) +
      use('win', 29, 51) + use('win', 220, 51) +
      use('shelf', 0, 123) + group(use('shelf', 0, 123), 'translate(250 0) scale(-1 1)') +
      block(0, 122, 250, 4, edge) + block(0, 126, 250, 2, ink) +
      path('M0 134H145V136H0ZM198 142H250V144H198ZM53 152H174V154H53Z', edge) +
      use('flask', 75, 135) + use('jar', 47, 150, 1.45) + use('jar', 196, 146, 1.4) +
      path('M86 147H155V150H86ZM94 151H166V155H94Z', ink, .72)) +
      sprite(125, 150, 61, 43, at(-26, -38, pot, 2.4), 'base'),
    actor: grid(group(steps(2, -5, 5) + path('M107 117h3v3h-3ZM126 111h2v2h-2ZM115 103h2v2h-2ZM134 121h3v3h-3ZM143 110h3v3h-3Z', glow))),
    hero: icon(bottle, 15, 15),
  }
}

export const bitmaps = [
  design('Save Point', 'A little knight rests near a floating crystal below the castle.',
    'dungeon-post', 'dark', '17162e ffa86a 7ee3ec', 'f9f2e7 76305e 315581',
    'inlay-vermilion-canyon row-fine-outline caret-hop', keep),
  design('Mushroom Vale', 'A spotted cottage among the firs, drifting spores and tiny mushroom neighbours.',
    'star-orchard', 'light', '12292b f4b67f 94dd98', 'f4f9dd 9d2b37 216645',
    'inlay-cedar-grove row-wash caret-ball', mushrooms),
  design('Orbital Dock', 'A shuttle hovers over a floodlit spaceport beneath a banded planet.',
    'outrider', 'dark', '101329 8ce5ff feb388', 'f6efff 484193 8a3c2c',
    'inlay-pixel-avenue rim-neon-circuit row-fine-outline', orbital),
  design('Crab Cove', 'Two red crabs cross a sunlit beach beneath pixel palms.',
    'cloud-courier', 'light', '18213a ffa585 79dfdb', 'fff6df 9e321b 06576d',
    'inlay-high-tide row-wash caret-wink', shore),
  design('Night Market', 'A white cat waits beside the supper stalls under a string of lanterns.',
    'magma-lift', 'dark', '211630 ff98a6 6adddf', 'fff0e8 982653 354993',
    'inlay-rooftops rim-sundown row-soft-lift', market),
  design('Potion Shop', 'Bottles of emerald tonic, crescent windows and a bubbling cauldron.',
    'moon-pool', 'dark', '21172e 98e8b3 f1a0d4', 'fff1f4 6d3487 1c624f',
    'inlay-glass-blocks row-wash caret-ripple', potions),
]
