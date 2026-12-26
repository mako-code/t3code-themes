// Check possible text positions between the lines sampled in render-themes.
// A long reply can scroll across any part of the drawing behind the timeline.
// node studio/tests/backdrop-text.mjs [--viewport 430x932] [pixel-dungeon ...]
import { readFileSync } from 'node:fs'
import { parseArgs } from 'node:util'
import { chromium } from 'playwright-core'
import { makeStage, render } from './theme-stage.mjs'

const read = path => JSON.parse(readFileSync(new URL('../../' + path, import.meta.url)))
const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    viewport: { type: 'string', multiple: true },
    jobs: { type: 'string', default: '2' },
  },
})
const sizes = values.viewport || ['375x667', '768x1024', '1200x750']
const workers = Number(values.jobs)
if (!Number.isInteger(workers) || workers < 1) throw Error('Invalid worker count')
const library = new Map(read('themes.json').map(t => [t.id, t.file]))
const ids = positionals.length
  ? positionals.map(id => id.startsWith('t3-') ? id : 't3-' + id)
  : read('studio/parts.json').backdrops.map(t => t.id)
const themes = ids.map(id => {
  if (!library.has(id)) throw Error('Unknown theme ' + id)
  return read(library.get(id))
})

function measure() {
  const timeline = document.querySelector('.tl')
  const label = timeline.querySelector('.done')
  const colour = element => {
    const style = getComputedStyle(element)
    const rgb = (style.webkitTextFillColor || style.color).match(/[\d.]+/g).map(Number)
    if (rgb.length < 3) throw Error('Expected RGB foreground')
    rgb[3] ??= 1
    for (let el = element; el; el = el.parentElement) rgb[3] *= Number(getComputedStyle(el).opacity)
    return rgb
  }
  const labels = [
    { name: 'reply', colour: colour(timeline.querySelector('.chat-markdown p')), width: 74 },
    { name: 'activity', colour: colour(label), width: 80 },
    { name: 'active file', colour: colour(timeline.querySelector('.live-tool-shine')), width: 150 },
  ]
  const bounds = timeline.getBoundingClientRect()
  const left = Math.ceil(label.getBoundingClientRect().left)
  const right = Math.floor(bounds.right - parseFloat(getComputedStyle(timeline).paddingRight))
  const top = Math.ceil(bounds.top) + 4
  const bottom = Math.floor(bounds.bottom) - 2
  if (right - left < 150 || bottom - top < 14) throw Error('Timeline too small to sample')
  // Preserve hooks such as :has([data-streaming]) that switch on active art.
  timeline.style.visibility = 'hidden'
  return { labels, left, top, right, bottom }
}

async function scan({ png, labels, left, top, right, bottom }) {
  const image = new Image()
  image.src = 'data:image/png;base64,' + png
  await image.decode()
  const canvas = document.createElement('canvas')
  canvas.width = image.width
  canvas.height = image.height
  const ctx = canvas.getContext('2d')
  ctx.drawImage(image, 0, 0)
  const { data } = ctx.getImageData(0, 0, image.width, image.height)
  const linear = Array.from({ length: 256 }, (_, i) => {
    const v = i / 255
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
  })
  const lum = (r, g, b) => 0.05 + 0.2126 * linear[r] + 0.7152 * linear[g] + 0.0722 * linear[b]
  const failures = []
  for (const { name, colour: [r, g, b, alpha], width } of labels) {
    // Reply text can wrap anywhere. Activity labels start at the left margin.
    const end = name === 'reply' ? right : left + width
    const stride = end - left + 1
    const area = new Uint32Array(stride * (bottom - top + 1))
    const text = lum(r, g, b)
    const height = 14
    let worst = 0, x, y
    // A summed-area table makes each additional placement a four-corner lookup.
    for (let j = top; j < bottom; j++) {
      let count = 0
      for (let i = left; i < end; i++) {
        const pos = (j * image.width + i) * 4
        const red = data[pos], green = data[pos + 1], blue = data[pos + 2]
        const bg = lum(red, green, blue)
        const fg = alpha === 1 ? text : lum(
          Math.round(red + (r - red) * alpha),
          Math.round(green + (g - green) * alpha),
          Math.round(blue + (b - blue) * alpha),
        )
        if (Math.max(fg / bg, bg / fg) < 4.5) count++
        const at = (j - top + 1) * stride + i - left + 1
        area[at] = area[at - stride] + count
        if (i - left + 1 < width || j - top + 1 < height) continue
        const row = at - height * stride
        const low = area[at] - area[at - width] - area[row] + area[row - width]
        if (low > worst) {
          worst = low
          x = i - width + 1
          y = j - height + 1
        }
      }
    }
    const percent = 100 * worst / (height * width)
    if (percent > 5) failures.push({ name, x, y, percent: +percent.toFixed(2) })
  }
  return failures
}

const browser = await chromium.launch()
let failed = 0
try {
  for (const size of sizes) {
    if (!/^[1-9]\d{2,3}x[1-9]\d{2,3}$/.test(size)) throw Error('Expected WIDTHxHEIGHT')
    const [width, height] = size.split('x').map(Number)
    let next = 0
    async function worker() {
      const page = await makeStage(browser, { width, height }, { reduced: true })
      while (next < themes.length) {
        const i = next++
        for (const mode of ['dark', 'light']) {
          await render(page, themes[i], mode, 'working')
          const info = await page.evaluate(measure)
          const png = (await page.screenshot()).toString('base64')
          const hits = await page.evaluate(scan, { ...info, png })
          for (const { name, x, y, percent } of hits) {
            failed++
            console.error(size, ids[i], mode, name, 'at', x, y, percent + '% below 4.5')
          }
        }
      }
      await page.close()
    }
    await Promise.all(Array.from({ length: Math.min(workers, themes.length) }, worker))
    console.log(size, themes.length * 2, 'backdrops checked')
  }
} finally {
  await browser.close()
}
console.log(failed, 'text placement checks failed')
if (failed) process.exitCode = 1
