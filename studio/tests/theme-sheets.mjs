// Labelled contact sheets for GALLERY.md. Run after render-gallery.mjs.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'
import { chromium } from 'playwright-core'
import { code, latest } from '../src/families.mjs'

const repo = fileURLToPath(new URL('../..', import.meta.url))
const { values } = parseArgs({ options: {
  out: { type: 'string' },
  new: { type: 'boolean' },
} })
const out = resolve(values.out || repo)
mkdirSync(join(out, 'assets'), { recursive: true })
const json = file => JSON.parse(readFileSync(join(repo, file)))
const themes = json('themes.json')
const { palettes, backdrops } = json('studio/parts.json')
const plain = new Set(backdrops.find(part => part.id === 't3-plain').all)
const swatches = new Map(palettes.map(p => [p.id, p]))
const font = readFileSync(join(repo, 'studio/assets/geist.woff2')).toString('base64')
const browser = await chromium.launch()
const page = await browser.newPage({ offline: true })

async function drawSheet(file, list, familyRows) {
  const size = familyRows
    ? { cols: 6, w: 285, h: 202, label: 40, gap: 18, heading: 51, margin: 38 }
    : { cols: 10, w: 210, h: 144, label: 31, gap: 13, heading: 0, margin: 26 }
  const { cols, w, h, label, gap, heading, margin } = size
  const rows = familyRows ? Object.values(Object.groupBy(list, item => item.group)) :
    Array.from({ length: Math.ceil(list.length / cols) }, (_, i) => list.slice(i * cols, i * cols + cols))
  const width = 2 * margin + (w + gap) * cols - gap
  const height = 2 * margin + (h + label + gap + heading) * rows.length - gap
  await page.evaluate(async ({ width, height, font }) => {
    const face = await new FontFace('Geist', 'url(data:font/woff2;base64,' + font + ')',
      { weight: '100 900' }).load()
    document.fonts.add(face)
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const ctx = window.ctx = canvas.getContext('2d', { alpha: false })
    ctx.fillStyle = '#101115'
    ctx.fillRect(0, 0, width, height)
    ctx.imageSmoothingQuality = 'high'
  }, { width, height, font })
  for (const [row, entries] of rows.entries()) {
    if (entries.length > cols) throw Error('Too many themes in ' + entries[0].group)
    const cards = entries.map(({ id, group, appearance }) => {
      const isCode = code.has(group)
      const swatch = swatches.get(id)
      const file = isCode || plain.has(id) ? appearance : 'new-thread'
      const picture = readFileSync(join(out, 'screenshots', id, file + '.webp'))
      return { title: swatch.name, group, colours: swatch[appearance], data: picture.toString('base64') }
    })
    await page.evaluate(async ({ cards, size, row }) => {
      const { cols, w, h, label, gap, heading, margin } = size
      const { ctx } = window
      const y = margin + (h + label + gap + heading) * row + heading
      if (heading) {
        ctx.fillStyle = '#ecedf1'
        ctx.font = '590 25px Geist'
        ctx.fillText(cards[0].group, margin, y - 18)
        const start = margin + ctx.measureText(cards[0].group).width + 23
        ctx.fillStyle = '#373942'
        ctx.fillRect(start, y - 25, ctx.canvas.width - margin - start, 1)
      }
      for (const [col, card] of cards.entries()) {
        const image = new Image()
        image.src = 'data:image/webp;base64,' + card.data
        await image.decode()
        const x = margin + (col + (cols - cards.length) / 2) * (w + gap)
        // Crop the sidebar and header to keep drawings and code legible.
        const sx = 378
        const sy = 60
        const sw = image.naturalWidth - sx
        const sh = image.naturalHeight - sy
        const scale = Math.max(w / sw, h / sh)
        ctx.save()
        ctx.beginPath()
        ctx.roundRect(x, y, w, h + label, heading ? 10 : 7)
        ctx.clip()
        ctx.drawImage(image, sx, sy, sw, sh, x + (w - sw * scale) / 2,
          y + (h - sh * scale) / 2, sw * scale, sh * scale)
        ctx.fillStyle = '#212329'
        ctx.fillRect(x, y + h, w, label)
        ctx.restore()
        const r = heading ? 5.3 : 3.8
        const spacing = 2 * r + 4
        const mid = y + h + label / 2
        ctx.font = heading ? '540 17px Geist' : '510 13px Geist'
        ctx.fillStyle = '#f3f4f7'
        ctx.fillText(card.title, x + 11, mid + (heading ? 6 : 5), w - 24 - 3 * spacing)
        card.colours.slice(2).forEach((colour, i) => {
          ctx.fillStyle = colour
          ctx.beginPath()
          ctx.arc(x + w - 12 - (2 - i) * spacing, mid, r, 0, Math.PI * 2)
          ctx.fill()
          ctx.strokeStyle = '#ffffff52'
          ctx.lineWidth = 1
          ctx.stroke()
        })
      }
    }, { cards, size, row })
  }
  const webp = await page.evaluate(() => window.ctx.canvas.toDataURL('image/webp', .9).split(',')[1])
  writeFileSync(join(out, 'assets', file), Buffer.from(webp, 'base64'))
  console.log(file, list.length, 'themes', width, '×', height)
}
try {
  await drawSheet('new-themes.webp', themes.filter(t => latest.has(t.group)), true)
  if (!values.new) await drawSheet('all-themes.webp', themes, false)
} finally {
  await browser.close()
}
