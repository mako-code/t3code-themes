// Rebuild the README and link previews from a fresh Studio build.
// Run after render-gallery.mjs. Use --out DIR for a separate assets folder.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'
import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { testSite } from './site.mjs'
import { latest } from '../src/families.mjs'

const { values } = parseArgs({ options: { out: { type: 'string' }, card: { type: 'boolean' } } })
const repo = fileURLToPath(new URL('../..', import.meta.url))
const output = join(values.out ? resolve(values.out) : repo, 'assets')
mkdirSync(output, { recursive: true })
const read = file => readFileSync(join(repo, file), 'utf8')
const themes = JSON.parse(read('themes.json'))
const count = themes.filter(t => latest.has(t.group)).length
const daydream = read('README.md').match(/^\[daydream\]: .*?(#.+)$/m)[1]

process.chdir(join(repo, 'studio'))
const browser = await chromium.launch()
const site = await testSite()

// Catch failed assets, blank previews and catalog counts that have fallen
// behind. Capture the selected tool after the type and illustrations settle.
async function capture(hash, steps, width = 1440, height = 890) {
  const page = await browser.newPage({
    viewport: { width, height }, deviceScaleFactor: 1.5, reducedMotion: 'reduce', colorScheme: 'dark',
  })
  const errors = []
  page.on('pageerror', err => errors.push(err.message))
  page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text().slice(0, 200)) })
  try {
    console.log('Opening', hash.split('?')[0] || 'Explore', width, '×', height)
    await page.goto(site.url + 'index.html' + hash)
    if (!hash) {
      await page.getByRole('group', { name: 'Collection' }).getByRole('button', { name: 'New', exact: true }).click()
      await page.locator('.sectionTitle span').filter({ hasText: new RegExp('^' + count + '$') }).waitFor()
      const extent = await page.evaluate(() => {
        const list = document.querySelector('.galleryPage')
        const title = document.querySelector('.sectionTitle').getBoundingClientRect()
        const mast = document.querySelector('.mast').getBoundingClientRect()
        list.scrollTop += title.top - mast.bottom - 21
        return Math.round(document.querySelectorAll('.galleryCard')[11].getBoundingClientRect().bottom + 19)
      })
      await page.setViewportSize({ width, height: extent })
      // Lazy images can load out of order. Twelve ready cards somewhere
      // in the gallery may include cards below the fold.
      await page.waitForFunction(() => {
        const cards = [...document.querySelectorAll('.galleryCard img')].slice(0, 12)
        return cards.length === 12 && cards.every(img => img.classList.contains('ready') &&
          img.naturalWidth && getComputedStyle(img).opacity === '1')
      })
    } else {
      await page.locator('.editor').waitFor()
      for (const name of steps) await page.getByRole('button', { name, exact: true }).first().click()
      await page.waitForFunction(() => [...document.querySelectorAll('.screen iframe')].some(f => {
        const doc = f.contentDocument
        return doc?.fonts.size === 3 && doc.getElementById('theme')?.textContent.length
      }))
      console.log('Studio viewport', await page.locator('.screen iframe').last().evaluate(el =>
        el.contentWindow.innerWidth + ' × ' + el.contentWindow.innerHeight))
    }
    await page.mouse.move(1, 1)
    await page.evaluate(async () => {
      await document.fonts.ready
      // Some rows of the backdrop grid are inside the window but clipped
      // by the scroller. A lazy image there might never start loading.
      if (document.images.length) {
        const visible = await new Promise(resolve => {
          const observer = new IntersectionObserver(entries => {
            observer.disconnect()
            resolve(entries.filter(e => e.isIntersecting).map(e => e.target))
          })
          for (const image of document.images) observer.observe(image)
        })
        await Promise.all(visible.map(image => {
          image.decoding = 'sync'
          return image.decode()
        }))
      }
      for (const animation of document.getAnimations()) {
        if (animation.timeline === document.timeline && Number.isFinite(animation.effect.getComputedTiming().endTime)) {
          animation.finish()
        }
      }
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
    })
    let png = await page.screenshot()
    if (!hash) {
      // Screenshots can lead Chromium's compositor on a busy machine.
      // Publish only the frame we checked, never a later snapshot.
      const deadline = Date.now() + 5000
      let blank = await unpaintedCards(page, png)
      while (blank.length && Date.now() < deadline) {
        png = await page.screenshot()
        blank = await unpaintedCards(page, png)
      }
      assert.deepEqual(blank, [], 'Unpainted gallery cards ' + blank.join(', '))
    }
    assert.deepEqual(errors, [])
    return png.toString('base64')
  } finally {
    await page.close()
  }
}

// Check the captured pixels too. An unpainted card is a solid canvas colour
// even if the image has decoded in the document.
async function unpaintedCards(page, png) {
  return page.evaluate(async data => {
    const snapshot = new Image()
    snapshot.src = 'data:image/png;base64,' + data
    await snapshot.decode()
    const canvas = document.createElement('canvas')
    canvas.width = 48
    canvas.height = 30
    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    const scale = devicePixelRatio
    const empty = []
    for (const card of [...document.querySelectorAll('.galleryCard')].slice(0, 12)) {
      const { x, y, width, height } = card.querySelector('.shot').getBoundingClientRect()
      // Skip the rounded corners, border and hover controls.
      ctx.drawImage(snapshot, (x + 25) * scale, (y + 25) * scale,
        (width - 50) * scale, (height - 50) * scale, 0, 0, 48, 30)
      const pixels = ctx.getImageData(0, 0, 48, 30).data
      if (!pixels.some((v, i) => Math.abs(v - pixels[i % 4]) > 12)) {
        empty.push(card.querySelector('strong').textContent)
      }
    }
    return empty
  }, png.toString('base64'))
}

async function documentation() {
  const page = await browser.newPage({ offline: true })
  for (const [name, hash, steps] of [
    ['library', '', []],
    ['studio', daydream, ['Colour']],
    ['presets', '#moon-jelly?presets=1', ['Your mix']],
    ['advanced', '#sea-turtle', ['Layers', 'Aurora']],
  ]) {
    const png = await capture(hash, steps)
    const webp = await page.evaluate(async source => {
      const image = new Image()
      image.src = 'data:image/png;base64,' + source
      await image.decode()
      const canvas = document.createElement('canvas')
      canvas.width = image.naturalWidth
      canvas.height = image.naturalHeight
      canvas.getContext('2d', { alpha: false }).drawImage(image, 0, 0)
      return canvas.toDataURL('image/webp', .94).split(',')[1]
    }, png)
    writeFileSync(join(output, name + '.webp'), Buffer.from(webp, 'base64'))
    console.log(name + '.webp')
  }
  await page.close()
}

async function linkPreview() {
  const desktop = await capture('#pacific-line?frame=draft', ['Colour'], 1310, 880)
  const phone = await capture('#save-point?frame=draft', ['Art'], 390, 844)
  const page = await browser.newPage({ viewport: { width: 1280, height: 640 }, offline: true })
  const font = name => readFileSync('assets/' + name + '.woff2').toString('base64')
  await page.setContent(`<!doctype html><meta charset="utf-8"><style>
    @font-face{font-family:Geist;src:url(data:font/woff2;base64,${font('geist')});font-weight:100 900}
    @font-face{font-family:Newsreader;src:url(data:font/woff2;base64,${font('newsreader-latin-opsz-italic')});font-style:italic;font-weight:200 800}
    body{margin:0;overflow:hidden;background:#111b2b;color:#fff4e8;font:500 32px Geist}
    main{position:absolute;inset:0;overflow:hidden;background:
      radial-gradient(ellipse at 86% 22%,#ffa46899,transparent 58%),
      radial-gradient(ellipse at 76% 93%,#5a74a7aa,transparent 56%),
      linear-gradient(119deg,#101726 2%,#262237 44%,#ad5d4d)}
    .rays{position:absolute;inset:-65%;background:repeating-conic-gradient(from 258deg at 81% 58%,#ffffff09 0 7deg,transparent 7deg 14deg);mask-image:linear-gradient(90deg,transparent 24%,black 65%)}
    header{position:absolute;left:59px;top:76px}
    svg{width:76px;height:76px;display:block;margin-left:-3px}
    h1{font-size:91px;line-height:1;letter-spacing:-.049em;word-spacing:.04em;font-weight:675;margin:39px 0 0}
    em{display:block;color:transparent;width:max-content;padding:0 12px 6px 1px;font:italic 525 154px/1.02 Newsreader;letter-spacing:-.044em;background:linear-gradient(100deg,#ff9865,#ffe4a6);background-clip:text}
    p{margin:30px 0 0;font-size:33px;line-height:1.35;letter-spacing:-.037em}
    span{display:block;color:#ffba8d}
    img{position:absolute;border-radius:17px;box-shadow:0 0 0 1px #ffffff42,0 6px 12px #02041542,0 25px 46px #100f2355}
    .desktop{width:687px;left:550px;top:77px;transform:rotate(-4deg)}
    .phone{width:184px;left:507px;top:190px;transform:rotate(5deg)}
  </style><main><div class="rays"></div><header>${read('studio/swatches.svg')}
    <h1>T3 Theme<em>Studio</em></h1>
    <p>${themes.length} themes for T3 Code.<span>Create your own.</span></p>
  </header><img class="desktop" src="data:image/png;base64,${desktop}">
  <img class="phone" src="data:image/png;base64,${phone}"></main>`)
  await page.evaluate(async () => {
    await document.fonts.ready
    await Promise.all([...document.images].map(el => el.decode()))
    if (document.querySelector('header').getBoundingClientRect().right > 530) throw Error('Title overlaps Studio')
  })
  await page.screenshot({ path: join(output, 'social-preview.png') })
  await page.screenshot({ path: join(output, 'social-preview.jpg'), quality: 95 })
  console.log('Social previews,', themes.length, 'themes')
  await page.close()
}

try {
  if (!values.card) await documentation()
  await linkPreview()
} finally {
  await browser.close()
  site.close()
}
