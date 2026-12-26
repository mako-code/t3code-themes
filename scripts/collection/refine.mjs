// Maintenance pass for the original collection. Keep the existing palette, artwork
// and Studio mix as inputs so this can also run on another export of the originals.
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'
import { defaultEffects, mixCSS, roles } from '../../studio/customize.mjs'
import { legacy } from './legacy.mjs'
import { layout } from './layout.mjs'
import { latest } from '../../studio/src/families.mjs'
import { compactScene, postcard } from './postcards.mjs'
import { checks, mix, over, ratio } from './contrast.mjs'

const { values } = parseArgs({ options: { check: { type: 'boolean' } } })
const root = fileURLToPath(new URL('../..', import.meta.url))
const read = (file) => readFileSync(root + '/' + file, 'utf8')

// Move only as far as necessary, keeping the family tint instead of swapping in a neutral.
function separate(ink, towards, background, minimum) {
  for (let percent = 0; percent <= 100; percent++) {
    const value = mix(ink, towards, percent / 100)
    if (ratio(value, background) >= minimum) return value
  }
  throw Error(`Cannot separate ${ink} from ${background} using ${towards}`)
}

function palette(c, { group, id }) {
  c.terminalCursor = separate(c.terminalCursor, c.terminalForeground, c.terminalBackground, 4.8)
  if (ratio(c.toolbarControlHover, c.toolbarControl) < 1.07) {
    c.toolbarControlHover = separate(c.toolbarControl, c.focus, c.toolbarControl, 1.12)
  }
  if (ratio(c.messageSurface, c.canvas) < 1.09) {
    c.messageSurface = separate(c.messageSurface, c.messageAction, c.canvas, 1.15)
  }
  // Leave some contrast for grain, the light along the header and the art in
  // the lower sidebar. In Strata, the ridges run behind the last thread rows.
  const targets = {
    sidebarMutedForeground: group === 'Insomnia' || group === 'Pixel' ? 5.75 : 4.85,
    accentSurfaceForeground: 4.75, placeholder: 4.75,
    error: 4.75, errorForeground: 4.75, update: 4.75, updateForeground: 4.75,
  }
  if (group === 'Atelier') targets.mutedForeground = 5.98
  if (id === 't3-valentine' || id === 't3-pixel-cosmos') targets.placeholder = 5.35
  // The repeating stars in the dark sky can pass through an activity label.
  if (id === 't3-pixel-cosmos' && c.canvas === '#000000') targets.mutedForeground = 8.1
  if (id === 't3-pixel-metropolis' && c.canvas !== '#000000') {
    // At desktop widths the left margin meets the apartment windows.
    c.messageAction = separate(c.messageAction, c.text, c.canvas, 8.65)
    c.mutedForeground = separate(c.mutedForeground, c.text, c.canvas, 8.65)
  }
  if (group === 'Strata') {
    c.sidebarMutedForeground = separate(c.sidebarMutedForeground, c.text, c.sidebar, 6.35)
  }
  // Candor's original high-contrast palette was identical in the dark
  // appearance. In the light one only the hover tint was different.
  if (id === 't3-candor-high-contrast') {
    Object.assign(targets, {
      textMuted: 12, secondaryLabel: 12, toolbarForeground: 12, mutedForeground: 8,
      sidebarMutedForeground: 7.3, placeholder: 7.1, iconMuted: 6.5,
    })
    const dark = c.canvas === '#08090a'
    c.border = dark ? 'rgb(251 252 254 / 0.48)' : 'rgb(28 32 36 / 0.55)'
    c.sidebarBorder = c.toolbarBorder = dark ? 'rgb(251 252 254 / 0.39)' : 'rgb(28 32 36 / 0.49)'
    c.terminalScrollbar = c.border
  }
  for (const { ink, background } of checks(c)) {
    if (targets[ink]) c[ink] = separate(c[ink], c.text, background, targets[ink])
  }
  for (const { ink, surface, target, score } of checks(c)) {
    if (score < target) throw Error(`${ink} on ${surface} has contrast ${score}`)
  }
}

function chrome(css, colours, id) {
  // Keep the focus indicator on the shape of the whole composer, away
  // from the last line of the prompt. Leave keyboard focus on individual
  // toolbar buttons, invalid fields and forced-colour mode to the host.
  const caret = '[data-slot="composer-host"] .composer-tiptap,[data-slot="input"]{caret-color:var(--sx-accent-ink)}'
  const editing = '[data-slot="composer-host"]:not([aria-invalid="true"]):has(.composer-tiptap:focus-visible)'
  const ring = `@media (forced-colors:none){${editing}{outline:2px solid var(--focus,var(--sx-ring));outline-offset:-1px}${editing} .composer-tiptap:focus-visible{outline:none!important}}`
  const anchor = css.indexOf(caret) + caret.length
  if (anchor < caret.length) throw Error('Missing composer caret rule')
  const next = css.indexOf('\n', anchor + 1)
  const replace = css.startsWith('\n@media (forced-colors:none){' + editing, anchor)
  css = css.slice(0, anchor) + '\n' + ring + css.slice(replace ? next : anchor)
  const clean = css
    // The existing one-pixel card shadow and toolbar border already draw these edges.
    .replace('[data-slot="composer-host"]{position:relative}\n[data-slot="composer-host"],[data-thread-details-card]',
      '[data-slot="composer-host"]{position:relative}\n@media (forced-colors:none){[data-slot="composer-host"]:not(:focus-within,[aria-invalid="true"]){border-color:transparent}}\n[data-slot="composer-host"],[data-thread-details-card]')
    .replace('var(--sx-canvas))!important;box-shadow:inset 0 -1px var(--sx-line)}', 'var(--sx-canvas))!important}')
    .replace('[data-thread-terminal-drawer]{box-shadow:inset 0 1px var(--sx-line)}\n', '')
    // A horizontally scrolling token can extend to the last visible pixel.
    // Keep the frame outside the scrollport, even with a high-contrast edge.
    .replace(/(\.chat-markdown-codeblock\{(?:border-radius:var\(--sx-r-md\)!important;)?box-shadow:)var\(--sx-edge\)(?:,0 0 0 1px var\(--sx-line\))?!important/,
      (_, head) => head + '0 0 0 1px var(--sx-line)!important')
    // Keep family-specific typography, pixel shadows and focus rings from
    // reintroducing an inset stroke over the first or last visible glyph.
    .replace('.chat-markdown-codeblock{font-variant-numeric:tabular-nums;box-shadow:var(--sx-edge)!important}',
      '.chat-markdown-codeblock{font-variant-numeric:tabular-nums}')
    .replace('.chat-markdown-codeblock{box-shadow:var(--sx-edge),2px 2px',
      '.chat-markdown-codeblock{box-shadow:0 0 0 1px var(--sx-line),2px 2px')
    .replace('.chat-markdown-codeblock,[data-thread-details-card]{box-shadow:var(--sx-edge)!important}',
      '[data-thread-details-card]{box-shadow:var(--sx-edge)!important}')
    .replace('.chat-markdown-codeblock:focus-within,[data-thread-details-card]:focus-within{box-shadow:var(--sx-edge),',
      '.chat-markdown-codeblock:focus-within{box-shadow:0 0 0 2px var(--sx-ring)!important}\n[data-thread-details-card]:focus-within{box-shadow:var(--sx-edge),')
    // Let punctuation clear the one-pixel ring around inline code.
    .replace('.chat-markdown :not(pre)>code{box-shadow:0 0 0 1px var(--sx-line);',
      '.chat-markdown :not(pre)>code{margin-inline:2px;box-shadow:0 0 0 1px var(--sx-line);')
    // Let long identifiers wrap in prose. WebKit needs the prefixed form
    // to repeat the padding and rounded corners on the continuation line.
    .replace('.chat-markdown :where(:not(pre)>code){box-decoration-break:clone;',
      '.chat-markdown :where(:not(pre)>code){overflow-wrap:anywhere;-webkit-box-decoration-break:clone;box-decoration-break:clone;')
    .replace('border-radius:calc(var(--sx-r-md) - 3px)', 'border-radius:max(0px,calc(var(--sx-r-md) - 3px))')
  return clean.replace(/^(\.dark|:root:not\(\.dark\))\{--sx-r-card:.*$/gm, (line, selector) => {
    const c = colours[selector === '.dark' ? 'dark' : 'light']
    if (id === 't3-candor-high-contrast') {
      line = line.replace(/--sx-line:[^;}]+/, '--sx-line:' + c.border)
        .replace(/--sx-fg-2:[^;}]+/, '--sx-fg-2:' + c.textMuted)
        .replace(/--sx-fg-3:[^;}]+/, '--sx-fg-3:' + c.mutedForeground)
        .replace(/--sx-fg-4:[^;}]+/, '--sx-fg-4:' + c.placeholder)
    }
    const selected = over(c.sidebarRowSelected, c.sidebar)
    const faint = ratio(selected, c.sidebar) < 1.17 || ratio(selected, over(c.sidebarRowHover, c.sidebar)) < 1.05
    return line
      .replace(/--sx-accent-ink:([^;}]+)/, (token, ink) => {
        const label = separate(ink, c.text, selected, 4.85)
        return '--sx-accent-ink:' + separate(label, c.text, c.canvas, 5)
      })
      .replace(/--sx-ring:([^;}]+)/, (token, ink) => ratio(ink, c.canvas) < 3 ? '--sx-ring:' + c.focus : token)
      .replace(/--sx-fg-4:([^;}]+)/, (token, ink) => ratio(ink, c.input) < 3
        ? '--sx-fg-4:' + separate(ink, c.text, c.input, 3.25) : token)
      .replace(/--sx-pill:([^;}]+)/, (token, shadow) => {
        if (!faint || shadow.includes('inset 3px 0')) return token
        return '--sx-pill:inset 3px 0 var(--sx-accent-ink)' + (shadow === 'none' ? '' : ',' + shadow)
      })
  })
}

function refine(t, item) {
  const colours = roles(t)
  for (const c of Object.values(colours)) palette(c, item)
  let css = chrome(t.css, colours, item.id)
  css = legacy(css, item)
  css = layout(css, item)
  if (item.group === 'Postcards') css = postcard(css, item.id.slice(3))
  css = compactScene(css, item.id)
  const recipe = defaultEffects(t)
  t.css = css.replace(/\/\* Studio mix [\w,:-]+ \*\/[\s\S]*?\/\* End mix \*\//, () => mixCSS(recipe))
  return t
}

let changes = 0
for (const item of JSON.parse(read('themes.json'))) {
  if (latest.has(item.group)) continue
  const original = read(item.file)
  try {
    const t = refine(JSON.parse(original), item)
    const contents = JSON.stringify(t, null, 2) + '\n'
    if (contents === original) continue
    if (values.check) throw Error('Run node scripts/collection/refine.mjs to update ' + item.file)
    if (JSON.stringify(refine(structuredClone(t), item)) !== JSON.stringify(t)) throw Error('Not idempotent')
    writeFileSync(root + '/' + item.file, contents)
    changes++
  } catch (error) {
    throw Error(item.id + ': ' + error.message, { cause: error })
  }
}
console.log(changes, 'themes updated')
