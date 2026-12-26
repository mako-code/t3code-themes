import { reframe } from './reframe.mjs'

// Move small subjects out from under the draft controls. A placement may occur
// in both appearances, and in both the animated and the still foreground.
const placement = {
  'patch-bay': [
    ['M58 141C-3 328 293 401 953 141', 'M58 141C8 247 279 209 953 141'],
    ['M168 193Q224 652 897 245', 'M168 193Q217 800 897 245'],
  ],
  'window-seat': [
    ['translate(719 28) scale(0.99)', 'translate(747 28) scale(0.84)'],
    ['M1001 401L645 640H211L720 400Z', 'M976 338L645 640H211L736 338Z'],
  ],
  'blue-note': [['translate(946 423) scale(1.48)', 'translate(949 461) scale(1.19)']],
  // The foot of the lighthouse has to stay on its rock. Move the lamp and its beam together.
  breakwater: [
    ['translate(891 286)', 'translate(940 270)'],
    ['translate(891 291)', 'translate(940 275)'],
    ["x='913' y='396'", "x='847' y='406'"],
    ["x='937' y='405'", "x='871' y='415'"],
    ['M906 397L936 376 980 397Z', 'M840 407L870 386 914 407Z'],
  ],
  // Shelve the vessels lower down. Reposition the associated leaves, steam and drops with them.
  celadon: [
    ['translate(97 547)', 'translate(106 577)'],
    ['translate(95 434)', 'translate(106 471)'],
  ],
  sgraffito: [
    ['translate(148 552) scale(1.045)', 'translate(91 594) scale(0.82)'],
    ['translate(143 320) rotate(-35)', 'translate(89 411) scale(0.84) rotate(-22)'],
    ['translate(148 334) scale(1.21) rotate(5)', 'translate(92 419) scale(1.05) rotate(1)'],
    ['translate(145 313) scale(0.87) rotate(36)', 'translate(92 411) scale(0.76) rotate(24)'],
  ],
  'indigo-ware': [
    ['translate(899 552) scale(1.27)', 'translate(925 573) scale(0.87)'],
    ['translate(899 233) scale(0.93)', 'translate(925 357) scale(0.86)'],
  ],
  raku: [
    ['translate(137 535) scale(1.43)', 'translate(93 596) scale(0.86)'],
    ['translate(913 560) scale(1.05)', 'translate(875 586) scale(0.95)'],
    ['M908 448L953 184', 'M890 478L953 184'],
  ],
  sandstone: [
    ['translate(159 544) scale(1.12)', 'translate(102 582) scale(0.79)'],
    ['translate(894 583) scale(0.793)', 'translate(916 586) scale(0.69)'],
    ['translate(890 379)', 'translate(917 415)'],
  ],
  tenmoku: [
    ['translate(860 566) scale(1.23)', 'translate(842 585) scale(1.04)'],
    ['translate(919 415)', 'translate(876 460)'],
  ],
  kintsugi: [
    ['translate(825 580) scale(1.15)', 'translate(825 594) scale(1.04)'],
    ['translate(881 461)', 'translate(875 487)'],
  ],
  slipstream: [
    ['translate(860 542) scale(1.1)', 'translate(861 583) scale(0.82)'],
    ['translate(98 589) scale(0.87)', 'translate(93 600) scale(0.71)'],
    ['translate(722 325)', 'translate(737 422)'],
    ['values=\'0 0;0 235;0 235;0 235;0 235;0 235;0 235\'', 'values=\'0 0;0 142;0 142;0 142;0 142;0 142;0 142\''],
  ],
  cartographer: [['translate(159 501) scale(1.12)', 'translate(154 522) scale(0.83)']],
}

const lowerPlate = {
  lyra: [[1, 53, 5, 68, 20]],
  lapidary: [[1, 52, 4, 68, 19], [72, 62, 74, 69, 19]],
  cartographer: [[67, 50, 72, 66, 21]],
  nautilus: [[3, 50, 5, 65, 22]],
}

export function layout(css, item) {
  const name = item.id.slice(3)
  // The wide ambient light and the much stronger lamp reused a gradient ID.
  if (name === 'darkroom') {
    css = css.replace(/id='mist'(?=[^"]{0,90}stop-opacity='0\.36')/g, "id='ambient'")
      .replaceAll("r='469' fill='url(%23mist)'", "r='469' fill='url(%23ambient)'")
  }
  for (const [from, to] of placement[name] || []) css = css.replaceAll(from, to)
  for (const [x, y, nx, ny, w] of lowerPlate[name] || []) {
    const rect = new RegExp(`x='${x}%25' y='${y}%25' width='[\\d.]+%25' height='[\\d.]+%25'`, 'g')
    css = css.replace(rect, `x='${nx}%25' y='${ny}%25' width='${w}%25' height='${+(w * 1.52).toFixed(2)}%25'`)
  }
  if (['patch-bay', 'interchange', 'cartographer'].includes(name)) {
    css = css.replace('rgba(0,0,0,.08) 8%,rgba(0,0,0,.21) 49%', 'transparent 26%,rgba(0,0,0,.08) 45%')
  }
  // Keep the landscape in the conversation. Subdue the layer shared with
  // the sidebar so short project names remain clear over ridges or seaweed.
  if (item.group === 'Strata' || name === 'atoll') {
    const atoll = name === 'atoll'
    const ink = 'var(--sx-canvas)'
    const layer = atoll ? 'var(--sx-actor-2)' : 'var(--sx-strata)'
    const height = atoll ? '130px' : '170px'
    const selector = '[data-slot="sidebar-inner"]{background-image:'
    const start = css.indexOf(selector + layer + ',')
    if (start >= 0) {
      const end = css.indexOf('}', start)
      const declaration = css.slice(start, end)
        .replace(selector, selector + `linear-gradient(color-mix(in srgb,${ink} 51%,transparent) 0 100%),`)
        .replace('background-size:', `background-size:100% ${height},`)
        .replace('background-position:', 'background-position:0 100%,')
        .replace('background-repeat:', 'background-repeat:no-repeat,')
      css = css.slice(0, start) + declaration + css.slice(end)
    }
  }
  return reframe(css, name)
}
