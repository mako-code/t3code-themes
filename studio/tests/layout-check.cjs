const fs = require('node:fs')
const { chromium, webkit } = require('playwright-core')
const base = process.env.STUDIO_URL
const out = process.env.GEOMETRY_OUT || 'verification/geometry'
fs.mkdirSync(out, { recursive: true })
const screens = [
  [320, 568],
  [360, 640],
  [390, 844],
  [448, 874],
  [568, 320],
  [667, 375],
  [844, 390],
  [852, 393],
  [956, 440],
  [768, 1024],
  [851, 650],
  [1024, 768],
  [1280, 720],
  [1440, 900],
  [375, 667],
  [393, 852, 54, 34, 0],
  [430, 932, 59, 34, 0],
  [812, 375, 0, 21, 44],
  [852, 393, 0, 21, 54],
  [932, 430, 0, 21, 59],
  [1024, 1366, 23, 20, 0],
  [1366, 1024, 23, 20, 0],
  [1280, 480],
  [600, 960],
  [768, 540],
  [667, 320],
  [1180, 820],
  [1280, 800],
  [1920, 1080],
]
function sample() {
  let cls = (e) => e?.className?.baseVal || e?.className || e?.nodeName
  let rect = (e) => {
    let b = e.getBoundingClientRect()
    return [b.x, b.y, b.width, b.height].map(Math.round)
  }
  const metrics = {}
  for (const s of [
    '.editHead',
    '.projectTitle',
    '.feature',
    '.wall',
    '.story',
    '.story .row',
    '.slideControls',
    '.rack',
    '.canvas',
    '.viewbar',
    '.viewbar .icon',
    '.stage',
    '.tray',
    '.panelTitle h2',
    '.scroller',
    '.fields>h3',
    '.artWall',
    '.fxPanel',
    '.tiles',
    '.panelTitle>.icon',
    '.surface',
    '.foot',
    '.modal',
    '.modalBody',
    '.slider',
    '.handle button',
    '.galleryCard .love',
    '.seeds button',
    '.sn-switch',
  ]) {
    let node = document.querySelector(s)
    if (node) metrics[s] = rect(node)
  }
  let overflow = [],
    blocked = [],
    small = []
  for (const el of document.querySelectorAll(
    'header,.tray,.foot,.surface,.panelTitle,.scroller,.rack,.viewbar,.feature,.modal,.modalBody,.fxPanel,.tiles,.artWall,button,[role=tab],.sn,summary,h1,h2,h3,label,.projectTitle,.fields,.fields>div,.row,.title,.seeds,.caption,.wall,.galleryPage,.editor,.galleryCard,.sheet,.popover,input,textarea,.panelTitle,.galleryCard strong,.tiles span,.artWall span,a',
  )) {
    const [x, y, w, h] = rect(el)
    if (!w || !h || el.closest('[aria-hidden=true]') || el.matches('.sr-only')) continue
    const interactive = el.matches('button,input,[role=tab],a') && el.type !== 'hidden'
    let label = (el.getAttribute('aria-label') || el.innerText || el.title || cls(el)).slice(0, 40)
    const sw = el.scrollWidth - el.clientWidth
    if (sw > 2 && el.tagName !== 'INPUT' && getComputedStyle(el).overflowX !== 'auto')
      overflow.push([label, sw])
    if (x < -2 || x + w > innerWidth + 2) blocked.push([label, 'x', x, x + w, innerWidth])
    if (!interactive || el.disabled || el.closest('[inert]')) continue
    if (w < 36 || h < 36) small.push([label, w, h])
    let n = el.parentNode
    while (n && n !== document) {
      if (['hidden', 'clip'].includes(getComputedStyle(n).overflowY)) {
        const [xx, yy, ww, hh] = rect(n)
        if (y < yy - 2 || y + h > yy + hh + 2) blocked.push([label, cls(n), y, y + h, yy, yy + hh])
      }
      if (['auto', 'scroll'].includes(getComputedStyle(n).overflowY)) break
      n = n.parentNode
    }
  }
  return {
    metrics,
    overflow: overflow.slice(0, 6),
    blocked: blocked.slice(0, 5),
    small: small.slice(0, 13),
  }
}
async function inspect(engine, w, h, top = 0, bottom = 0, side = 0) {
  const mobile = w <= 850 || (h < 500 && w <= 1050) || !!top,
    p = await engine.newPage({
      viewport: { width: w, height: h },
      isMobile: mobile,
      hasTouch: mobile,
      reducedMotion: 'reduce',
    })
  const result = {},
    tag = engine.browserType().name() + '-' + w + 'x' + h + (top || side ? '-safe' : '')
  let failed = false
  const fail = (...values) => {
    failed = true
    process.exitCode = 1
    console.error(tag, ...values)
  }
  p.setDefaultTimeout(4600)
  p.on('pageerror', (e) => fail(e.message))
  const btn = (t) => p.getByRole('button', { name: t, exact: true }).first()
  async function shot(key) {
    await p.evaluate(() => document.fonts.ready)
    await p.waitForTimeout(95)
    result[key] = await p.evaluate(sample)
    const { metrics, overflow, blocked } = result[key]
    if (blocked.length || overflow.length) fail(key, JSON.stringify([blocked, overflow]).slice(0, 300))
    const rect = (selector) => metrics[selector]
    if (key === 'colour' && Math.abs(rect('.panelTitle h2')[0] - rect('.fields>h3')[0]) > 1)
      fail(key, 'Misaligned heading')
    if (key === 'layers') {
      const reachable = await p.locator('.layerTools').evaluate((el) => {
        const row = el.getBoundingClientRect(),
          view = el.closest('.scroller').getBoundingClientRect()
        return row.top >= view.top - 1 && row.bottom <= view.bottom + 1
      })
      if (!reachable) fail(key, 'New layer controls outside viewport')
    }
    for (const selector of ['.editHead', '.stage', '.rack', '.modal', '.viewbar', '.feature']) {
      const r = rect(selector)
      if (!r || !r[2] || !r[3]) continue
      const [x, y, width, height] = r
      const edge = selector === '.modal' ? 0 : side
      if (
        x < edge - 2 ||
        x + width > w - edge + 2 ||
        y < top - 2 ||
        (selector !== '.feature' && y + height > h + 2)
      )
        fail(key, selector, r, 'outside visible region')
    }
    const bar = rect('.viewbar .icon')
    if (bar && Math.min(bar[2], bar[3]) < 36) fail(key, 'small preview button', bar)
    if (key !== 'export' && key !== 'gallery') {
      const hit = await p.evaluate(
        ({ top, bottom, side }) => {
          const nodes = [
            ...document.querySelectorAll(
              '.rack .sn-dock button,.viewbar button,.editHead button,.panelTitle button',
            ),
          ]
          return nodes.flatMap((button) => {
            const box = button.getBoundingClientRect()
            if (!box.width || !box.height) return []
            const center = document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2)
            const visible =
              box.y >= top - 1 &&
              box.bottom <= innerHeight - bottom + 1 &&
              box.x >= side - 1 &&
              box.right <= innerWidth - side + 1
            return visible && (button.disabled || button.contains(center))
              ? []
              : [button.ariaLabel || button.textContent]
          })
        },
        { top, bottom, side },
      )
      if (hit.length) fail(key, 'Unreachable controls', hit)
    }
    if (process.env.GEOMETRY_SHOTS) await p.screenshot({ path: out + '/' + tag + '-' + key + '.png' })
  }
  try {
    await p.goto(base + 'index.html')
    if (top || side)
      await p.addStyleTag({
        content:
          ':root {--safe-top:' +
          top +
          'px;--safe-bottom:' +
          bottom +
          'px;--safe-left:' +
          side +
          'px;--safe-right:' +
          side +
          'px}',
      })
    await btn('Open theme').waitFor()
    await shot('gallery')
    await btn('Open theme').click()
    await shot('colour')
    for (const t of ['Art', 'Style', 'Effects', 'Layers', 'More', 'Export']) {
      await btn(t).click()
      if (t === 'Layers') await btn('Gradient').click()
      await shot(t.toLowerCase())
    }
    if (!failed) console.log(tag, 'passed')
  } catch (e) {
    fail(e.message.split('\n')[0])
  } finally {
    fs.writeFileSync(out + '/' + tag + '.json', JSON.stringify(result, null, 2))
    await p.close()
  }
}
;(async () => {
  for (const engine of [chromium, webkit].filter(
    (e) => !process.env.STUDIO_ENGINE || process.env.STUDIO_ENGINE === e.name(),
  )) {
    const b = await engine.launch()
    let todo = screens.filter((q) => !process.argv[2] || process.argv.slice(2).includes('' + q[0]))
    try {
      while (todo.length) await Promise.all(todo.splice(0, 3).map((s) => inspect(b, ...s)))
    } finally {
      await b.close()
    }
  }
})()
