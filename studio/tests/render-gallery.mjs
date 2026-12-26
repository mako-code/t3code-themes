// Rebuild the local WebP gallery from the actual themes and Studio's fixtures.
// From the repository root, run node studio/tests/render-gallery.mjs [--out dir] [theme-id ...]
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'
import { chromium } from 'playwright-core'
import { code } from '../src/families.mjs'
import { image } from '../../scripts/collection/drawing.mjs'
import { stillFrame } from '../../scripts/collection/legacy.mjs'
import { makeStage, render } from './theme-stage.mjs'

const repo = fileURLToPath(new URL('../..', import.meta.url))
const read = file => JSON.parse(readFileSync(join(repo, file)))
const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: { out: { type: 'string' }, jobs: { type: 'string', default: '4' }, scenes: { type: 'boolean' } },
})
const out = resolve(values.out || repo)
const requested = new Set(positionals.map(id => id.startsWith('t3-') ? id : 't3-' + id))
const themes = read('themes.json').filter(t => !requested.size || requested.has(t.id))
const parts = read('studio/parts.json')
const backdrops = new Set(parts.backdrops.map(p => p.id))
const plain = new Set(parts.backdrops.find(p => p.id === 't3-plain').all)
if (requested.size > themes.length) throw Error('Unknown theme ID')
if (!Number.isInteger(+values.jobs) || +values.jobs < 1) throw Error('Invalid worker count')
const scenes = join(out, 'studio/scenes')
mkdirSync(scenes, { recursive: true })
const browser = await chromium.launch({ args: ['--disable-lcd-text'] })
const viewport = { width: 1200, height: 750 }
let next = 0, finished = 0, sceneCount = 0

// SVG animations inside CSS images run on independent clocks. Complete the
// stroke reveal in older emblems and hold moving subjects at their first pose.
function freeze(css) {
  // The early scenes use a shared mask for both appearances. A sorter with its
  // animation stripped would stack every bar at x=0. Use its actual still.
  const masks = [...css.matchAll(/:root\{--sx-(?:actor|m1):url\("[^}]+\}/g)]
  if (masks.length === 2) css = css.replace(masks[0][0], () => masks[1][0])
  // Use the authored pose for subjects travelling along a path. Removing the
  // animation alone would leave them all at the SVG's top-left corner.
  css = css.replace(/--sx-actor:url\("[^"]+"\);--sx-still:(url\("[^"]+"\))/g,
    '--sx-actor:$1;--sx-still:$1')
  return css.replace(/url\("data:image\/svg\+xml,([^"]+)"\)/g, (original, body) => {
    if (!body.includes('%3Canimate')) return original
    return image(stillFrame(decodeURIComponent(body)))
  })
}

// Compose the diagonal comparison from two lossless screenshots. Encode each
// WebP once, at its final resolution.
async function exportImage(page, file, a, b = '', scene = false) {
  const blob = await page.evaluate(async ({ a, b, scene }) => {
    const load = async (data) => {
      const img = new Image()
      img.src = 'data:image/png;base64,' + data
      await img.decode()
      return img
    }
    const primary = await load(a)
    const canvas = document.createElement('canvas')
    const width = canvas.width = scene ? 320 : b ? 960 : 1800
    const height = canvas.height = scene ? 205 : b ? 600 : 1125
    const ctx = canvas.getContext('2d', { alpha: false })
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(primary, 0, 0, width, height)
    if (b) {
      ctx.beginPath()
      ctx.moveTo(width * .6, 0)
      ctx.lineTo(width, 0)
      ctx.lineTo(width, height)
      ctx.lineTo(width * .4, height)
      ctx.closePath()
      ctx.clip()
      ctx.drawImage(await load(b), 0, 0, width, height)
    }
    const result = canvas.toDataURL('image/webp', scene ? .91 : b ? .87 : .85)
    if (!result.startsWith('data:image/webp;')) throw Error('No WebP encoder')
    return result.split(',')[1]
  }, { a, b, scene })
  writeFileSync(file, Buffer.from(blob, 'base64'))
}

// Make a miniature from the whole backdrop and the central emblem. Hide only
// the fixture controls. Keep the draft hook and both pseudo-element layers.
// The picker uses object-fit:cover in a 1.56 tile. Match it so the subjects
// at the edges survive, and scale the emblem itself as well as its box.
async function scenePreview(page, id, mode) {
  const clip = { x: 0, y: 0, width: 624, height: 400 }
  await page.evaluate(({ width, height }) => {
    const style = document.createElement('style')
    style.id = 'sample'
    style.textContent = `@layer proof {
      [data-workspace-area="conversation"]{position:fixed!important;inset:0 auto auto 0!important;
        width:${width}px!important;height:${height}px!important;z-index:10!important;padding:0!important}
      [data-workspace-area="conversation"]>*{visibility:hidden!important}
      .hero-wrap,.hero{position:static!important;transform:none!important;animation:none!important}
      .hero::before{position:absolute!important;visibility:visible!important;inset:50% auto auto 50%!important;
        margin:0!important;transform:translate(-50%,-50%)!important;width:192px!important;height:135px!important;
        background-size:contain!important;
        animation:none!important;opacity:1!important}
    }`
    document.head.prepend(style)
  }, clip)
  const png = await page.screenshot({ clip, scale: 'css' })
  await exportImage(page, join(scenes, id + '-' + mode + '.webp'), png.toString('base64'), '', true)
  sceneCount++
}

async function worker() {
  const page = await makeStage(browser, viewport, { scale: 1.5 })
  while (next < themes.length) {
    const { id, file, group, appearance } = themes[next++]
    if (values.scenes && !backdrops.has(id)) continue
    const theme = read(file)
    theme.css = freeze(theme.css)
    if (values.scenes) {
      for (const mode of ['dark', 'light']) {
        await render(page, theme, mode, 'draft')
        await scenePreview(page, id, mode)
      }
      continue
    }
    const dir = join(out, 'screenshots', id)
    mkdirSync(dir, { recursive: true })
    const shots = {}
    // Broad illustrations read best without a timeline. Quiet, emblem-led
    // families benefit from seeing the message, selection, and code colours.
    const showArt = !plain.has(id) && theme.css.includes('background:var(--sx-art) center/100% 100%')
    for (const mode of ['dark', 'light']) {
      const active = code.has(group) ? 'program' : 'working'
      await render(page, theme, mode, active)
      const png = (await page.screenshot()).toString('base64')
      await exportImage(page, join(dir, mode + '.webp'), png)
      shots[mode] = png
      if (mode === appearance || showArt || backdrops.has(id)) {
        await render(page, theme, mode, 'draft')
        const draft = (await page.screenshot()).toString('base64')
        if (mode === appearance) await exportImage(page, join(dir, 'new-thread.webp'), draft)
        if (showArt) shots[mode] = draft
        if (backdrops.has(id)) await scenePreview(page, id, mode)
      }
    }
    await exportImage(page, join(dir, 'preview.webp'), shots.dark, shots.light)
    if (++finished % 25 === 0) console.log(finished, 'of', themes.length)
  }
  await page.close()
}
try {
  await Promise.all(Array.from({ length: Math.min(themes.length, +values.jobs) }, worker))
  console.log(finished * 4, 'gallery pictures and', sceneCount, 'backdrop previews')
} finally {
  await browser.close()
}
