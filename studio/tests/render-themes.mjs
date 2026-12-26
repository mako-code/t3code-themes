// Render actual theme files with Studio's fixtures in an offline browser.
// node studio/tests/render-themes.mjs [--scan] [--mobile | --viewport 320x568] [--frames list] [theme-id ...]
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs'
import { resolve, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'
import { chromium, webkit } from 'playwright-core'
import { makeStage, render, views } from './theme-stage.mjs'

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    scan: { type: 'boolean' },
    mobile: { type: 'boolean' },
    viewport: { type: 'string' },
    'no-images': { type: 'boolean' },
    'system-fonts': { type: 'boolean' },
    webkit: { type: 'boolean' },
    typing: { type: 'boolean' },
    fields: { type: 'boolean' },
    'long-code': { type: 'boolean' },
    frames: { type: 'string' },
    reduced: { type: 'boolean' },
    root: { type: 'string' },
    out: { type: 'string' },
    jobs: { type: 'string', default: '4' },
  },
})
const repo = fileURLToPath(new URL('../..', import.meta.url))
const root = resolve(values.root || repo)
const out = resolve(values.out || join(repo, 'studio/verification/render'))
const read = (file) => JSON.parse(readFileSync(join(root, file)))
const requested = new Set(positionals.map(id => id.startsWith('t3-') ? id : 't3-' + id))
const themes = read('themes.json').filter(t => !requested.size || requested.has(t.id))
if (requested.size > themes.length) throw Error('Unknown theme ID')
if (!themes.length || !Number.isInteger(+values.jobs) || +values.jobs < 1) throw Error('No themes or workers')
const defaults = values['long-code'] ? 'working' : values.fields ? 'working,controls' : 'draft,working,program'
const frames = (values.frames || defaults).split(',')
if (frames.some(frame => !views.includes(frame))) throw Error('Unknown view in ' + frames)
const dimensions = values.viewport || (values.mobile ? '390x760' : '1200x750')
if (!/^[1-9]\d{2,3}x[1-9]\d{2,3}$/.test(dimensions) || (values.viewport && values.mobile)) {
  throw Error('Use --mobile or --viewport WIDTHxHEIGHT')
}
const [width, height] = dimensions.split('x').map(Number)
const viewport = { width, height }
const browser = await (values.webkit ? webkit : chromium).launch()
const results = []
let next = 0, finished = 0

// Each range covers one piece of text, excluding child nodes (e.g. highlighted syntax).
// Measure the background once more with glyphs hidden to include artwork and translucent fills.
function inspect({ longCode, fields }) {
  const regions = []
  const problems = window.motion.map(name => 'motion ' + name)
  // An unresolved colour in a layered gradient invalidates the entire
  // background. Losing the illustration can make contrast look better.
  const sidebar = document.querySelector('[data-slot=sidebar-inner]')
  if (sidebar?.clientWidth) {
    const side = getComputedStyle(sidebar)
    if (side.getPropertyValue('--sx-strata').trim().startsWith('url(') &&
        !side.backgroundImage.includes('data:image/svg+xml')) problems.push('missing sidebar ridges')
  }
  if (longCode) {
    const inline = document.querySelector('.chat-markdown p code')
    const block = document.querySelector('.chat-markdown-codeblock')
    const bounds = inline.closest('.tl').getBoundingClientRect()
    const style = getComputedStyle(inline)
    if ((style.boxDecorationBreak || style.webkitBoxDecorationBreak) !== 'clone') {
      problems.push('missing padding on wrapped code')
    }
    if ([...inline.getClientRects()].some(r => r.left < bounds.left || r.right > bounds.right)) {
      problems.push('inline code runs outside the conversation')
    }
    if (getComputedStyle(block).whiteSpace !== 'pre') problems.push('code block lost preformatted text')
  }
  const field = document.querySelector('.composer-tiptap:focus')
  if (field) {
    const composer = field.closest('[data-slot=composer-host]')
    const box = getComputedStyle(composer, '::before')
    if (getComputedStyle(field).outlineStyle !== 'none' || getComputedStyle(composer).outlineWidth !== '2px') {
      problems.push('expected one focus ring around the composer')
    }
    if (box.backgroundSize === '480px 96px' &&
        (+box.opacity > .33 || (box.animationName !== 'none' && box.animationPlayState !== 'paused'))) {
      problems.push('composer illustration still active while typing')
    }
  }
  const opacity = new WeakMap()
  function alpha(el) {
    if (!el) return 1
    if (!opacity.has(el)) opacity.set(el, Number(getComputedStyle(el).opacity) * alpha(el.parentElement))
    return opacity.get(el)
  }
  function ink(el, style) {
    const colour = style.webkitTextFillColor || style.color
    if (!/^rgba?\(/.test(colour)) throw Error('Unsupported foreground colour ' + colour)
    const rgb = colour.match(/[\d.]+/g).map(Number)
    rgb[3] = (rgb[3] ?? 1) * alpha(el)
    return rgb
  }
  // Form values and placeholder pseudo-elements have no text nodes. Measure
  // the single line inside each field using its actual typeface and insets.
  if (fields) {
    const ctx = document.createElement('canvas').getContext('2d')
    for (const el of document.querySelectorAll('input')) {
      const label = el.value || el.placeholder
      if (!label || !el.checkVisibility()) continue
      const base = getComputedStyle(el)
      const style = el.value ? base : getComputedStyle(el, '::placeholder')
      const rgb = ink(el, style)
      if (!el.value) rgb[3] *= Number(style.opacity)
      ctx.font = style.fontWeight + ' ' + style.fontSize + ' ' + style.fontFamily
      ctx.letterSpacing = style.letterSpacing === 'normal' ? '0px' : style.letterSpacing
      const width = ctx.measureText(label).width
      const height = parseFloat(style.fontSize)
      const box = el.getBoundingClientRect()
      const left = parseFloat(base.paddingLeft)
      if (width > el.clientWidth - left - parseFloat(base.paddingRight) + 1) problems.push('narrow field ' + label)
      const x = box.left + el.clientLeft + left, y = box.top + (box.height - height) / 2
      if (y >= 0 && y + height <= innerHeight) {
        regions.push({ label: 'Field · ' + label, rgb, x, y, right: x + width, bottom: y + height })
      }
    }
  }
  // SVG animations inside a CSS background are absent from getAnimations().
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    for (const el of document.querySelectorAll('.hero,[data-workspace-area],[data-slot=sidebar-inner],[data-slot=composer-host],[data-chat-composer-form]')) {
      if (!el.checkVisibility()) continue
      for (const pseudo of [null, '::before', '::after']) {
        const style = getComputedStyle(el, pseudo)
        if (style.display === 'none' || (pseudo && style.content === 'none')) continue
        if (/%3C(?:animate|set\b)/i.test(style.backgroundImage + style.maskImage)) {
          problems.push('animated picture on ' + (el.dataset.slot || el.className || el.tagName) + (pseudo || ''))
        }
      }
    }
  }
  const tree = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
  const range = document.createRange()
  while (tree.nextNode()) {
    const node = tree.currentNode
    if (!node.textContent.trim()) continue
    const el = node.parentElement
    const style = getComputedStyle(el)
    if (!el.checkVisibility() || style.visibility === 'hidden') continue
    const rgb = ink(el, style)
    if (rgb[3] === 0) continue
    const label = node.textContent.trim().slice(0, 27)
    // Whitespace at an inline code boundary can extend over its neighbouring
    // border. There are no glyphs there to measure.
    range.setStart(node, node.textContent.length - node.textContent.trimStart().length)
    range.setEnd(node, node.textContent.trimEnd().length)
    for (const rect of range.getClientRects()) {
      if (rect.width < 2 || rect.height < 2) continue
      let { x, y, right, bottom } = rect
      // Short screens show only the top of the timeline. Text below its
      // overflow edge is invisible, even though its Range can extend behind
      // the composer. Keep the visible part of a partially clipped line.
      const timeline = el.closest('.tl')
      if (timeline) {
        const clip = timeline.getBoundingClientRect()
        y = Math.max(y, clip.top)
        bottom = Math.min(bottom, clip.bottom)
        if (bottom - y < 2) continue
      }
      // Code scrolls horizontally. A range can extend past its scrollport
      // and onto a contrasting stroke or artwork outside the block.
      const code = el.closest('.chat-markdown-codeblock')
      if (code && getComputedStyle(code).overflowX !== 'visible') {
        const left = code.getBoundingClientRect().left + code.clientLeft
        x = Math.max(x, left)
        right = Math.min(right, left + code.clientWidth)
        if (right - x < 2) continue
      }
      if (x < -1 || right > innerWidth + 1 || y < -1 || bottom > innerHeight + 1) {
        if (!el.closest('.chat-markdown-codeblock,pre,.tl')) problems.push('clipped ' + label)
        continue
      }
      regions.push({ label, rgb, x, y, right, bottom })
    }
  }
  for (const el of document.querySelectorAll('.bar,.hero,[data-slot=composer-host],.hdr,[data-chat-header]')) {
    if (el.scrollWidth > el.clientWidth + 2) problems.push('overflow ' + (el.className || el.tagName))
  }
  const shell = document.querySelector('[data-chat-composer-form]')
  const timeline = document.querySelector('.tl')
  if (shell && timeline) {
    const companion = getComputedStyle(shell, '::after')
    if (companion.content !== 'none' && companion.zIndex === '11' && companion.backgroundImage !== 'none') {
      const gap = shell.getBoundingClientRect().top - timeline.getBoundingClientRect().bottom
      if (gap < parseFloat(companion.height) + 3) problems.push('companion reaches into conversation')
    }
  }
  for (const el of document.querySelectorAll('.showroom section > * + *')) {
    if (el.previousElementSibling.getBoundingClientRect().bottom > el.getBoundingClientRect().top) {
      problems.push('overlap ' + el.dataset.slot)
    }
  }
  for (const el of document.querySelectorAll('[data-slot=switch-thumb]')) {
    const track = el.parentElement.getBoundingClientRect()
    const knob = el.getBoundingClientRect()
    if (knob.left < track.left || knob.right > track.right || knob.top < track.top || knob.bottom > track.bottom ||
        Math.abs(knob.top + knob.bottom - track.top - track.bottom) > 1) problems.push('misaligned switch')
  }
  if (document.documentElement.scrollWidth > innerWidth) problems.push('page overflow')
  return { regions, problems }
}

async function sample({ regions, png }) {
  const img = new Image()
  img.src = 'data:image/png;base64,' + png
  await img.decode()
  const canvas = document.createElement('canvas')
  canvas.width = innerWidth
  canvas.height = innerHeight
  const ctx = canvas.getContext('2d')
  ctx.drawImage(img, 0, 0, innerWidth, innerHeight)
  const { data } = ctx.getImageData(0, 0, innerWidth, innerHeight)
  const lin = Array.from({ length: 256 }, (_, i) => {
    const n = i / 255
    return n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4
  })
  const lum = (r, g, b) => 0.05 + 0.2126 * lin[r] + 0.7152 * lin[g] + 0.0722 * lin[b]
  const scores = {}
  for (const { label, rgb, x, right, y, bottom } of regions) {
    const opaque = rgb[3] === 1 ? lum(...rgb) : 0
    const blend = (v, i) => Math.round(v + (rgb[i] - v) * rgb[3])
    const ratios = []
    for (let j = Math.ceil(y + 1); j < bottom - 1; j++) {
      for (let i = Math.ceil(x); i < right; i++) {
        const pos = (j * innerWidth + i) * 4
        const r = data[pos], g = data[pos + 1], b = data[pos + 2]
        const bg = lum(r, g, b)
        const fg = opaque || lum(blend(r, 0), blend(g, 1), blend(b, 2))
        ratios.push(Math.max(fg / bg, bg / fg))
      }
    }
    if (!ratios.length) continue
    // Discard isolated antialiased edges and tiny moving highlights.
    ratios.sort((a, b) => a - b)
    const score = ratios[Math.floor(ratios.length * 0.05)]
    scores[label] = Math.min(scores[label] ?? 21, +score.toFixed(3))
  }
  return scores
}

async function worker() {
  const page = await makeStage(browser, viewport, { reduced: values.reduced, systemFonts: values['system-fonts'] })
  while (next < themes.length) {
    const item = themes[next++]
    const theme = read(item.file)
    const folder = join(out, item.id)
    if (!values['no-images']) mkdirSync(folder, { recursive: true })
    for (const mode of ['dark', 'light']) {
      for (const frame of frames) {
        await render(page, theme, mode, frame, { typing: values.typing, longCode: values['long-code'] })
        if (!values['no-images']) await page.screenshot({ path: join(folder, mode + '-' + frame + '.png') })
        let png
        if (values.scan) {
          await page.evaluate(() => {
            const style = document.createElement('style')
            style.id = 'sample'
            style.textContent = '@layer proof {*,input::placeholder{-webkit-text-fill-color:transparent!important;text-shadow:none!important;text-decoration:none!important}}'
            document.head.append(style)
          })
          png = (await page.screenshot()).toString('base64')
          await page.evaluate(() => document.getElementById('sample').remove())
        }
        // Taking a snapshot can settle the horizontal scrollbar in WebKit,
        // shifting all subsequent rows. Read the ranges after that reflow.
        const { regions, problems } = await page.evaluate(inspect, { longCode: values['long-code'], fields: values.fields })
        const scores = png ? await page.evaluate(sample, { regions, png }) : undefined
        results.push({ id: item.id, mode, frame, problems, scores })
      }
    }
    if (++finished % 25 === 0) console.log(finished, 'of', themes.length, 'themes')
  }
  await page.close()
}
try {
  mkdirSync(out, { recursive: true })
  await Promise.all(Array.from({ length: Math.min(themes.length, +values.jobs) }, worker))
  results.sort((a, b) => a.id.localeCompare(b.id) || a.mode.localeCompare(b.mode) || a.frame.localeCompare(b.frame))
  writeFileSync(join(out, 'report.json'), JSON.stringify(results, null, 2) + '\n')
  const problems = results.filter((r) => r.problems.length)
  console.log(themes.length, 'themes,', results.length, 'renders,', problems.length, 'frames with layout issues')
  if (values.scan) {
    let pairs = 0, minimum = 21
    const failures = []
    for (const { id, mode, frame, scores } of results) {
      for (const [label, ratio] of Object.entries(scores)) {
        pairs++
        minimum = Math.min(minimum, ratio)
        if (!Number.isFinite(ratio) || ratio < 4.5) failures.push({ id, mode, frame, label, ratio })
      }
    }
    console.log(pairs, 'text samples,', failures.length, 'under 4.5, minimum', minimum)
    if (failures.length || results.some(r => !Object.keys(r.scores).length)) {
      console.error(failures.sort((a, b) => a.ratio - b.ratio).slice(0, 5))
      process.exitCode = 1
    }
  }
  if (problems.length) {
    console.error(problems.slice(0, 3).map(({ id, mode, frame, problems }) => ({ id, mode, frame, problems })))
    process.exitCode = 1
  }
} finally {
  await browser.close()
}
