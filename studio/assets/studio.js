/*! T3 Theme Studio · Copyright (c) 2026 mako (https://github.com/mako-code) · SPDX-License-Identifier: MIT */
import {
  TARGET_VIEWS as targetsByView,
  EFFECTS,
  EFFECT_SLOTS,
  readEffects,
  writeEffects,
  effectCSS,
  defaultEffects,
  CSS_LIMIT,
  BLENDS,
  TARGETS,
  FILLS,
  parseLayers,
  layerFill,
  compose,
  customize,
  describe,
  OPTIONS,
  FONTS,
  PRESETS,
  customId,
  mixId,
  command,
  changed,
  roles,
  contrast,
  parseColor,
  toHex,
} from '../customize.mjs?v=b605adbd8cfb'
import { FRAMES, paint, stageDocument } from '../stage.js?v=b605adbd8cfb'
const $ = (s) => document.querySelector(s),
  all = (s) => [...document.querySelectorAll(s)]
const esc = (s) => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;')
const paths = {
  image: 'M3 4H21V20H3ZM3 17L9 11L13 15L16 12L21 17M16 8H16.1',
  sparkle: 'M10 3Q11 12 19 13Q11 14 10 22Q9 14 1 13Q9 12 10 3ZM19 2V8M16 5H22',
  grid: 'M4 4H10V10H4ZM14 4H20V10H14ZM4 14H10V20H4ZM14 14H20V20H14Z',
  list: 'M3 5H5V7H3ZM3 11H5V13H3ZM3 17H5V19H3ZM9 6H21M9 12H21M9 18H21',
  up: 'M6 14L12 8L18 14',
  down: 'M6 10L12 16L18 10',
  folder: 'M3 6Q3 4 5 4H10L13 7H19Q21 7 21 9V18Q21 20 19 20H5Q3 20 3 18ZM3 10H21',
  plus: 'M12 5V19M5 12H19',
  layers: 'M3 8L12 3L21 8L12 13ZM3 12L12 17L21 12M3 16L12 21L21 16',
  save: 'M6 4Q6 3 7 3H17Q18 3 18 4V21L12 17L6 21Z',
  reset: 'M4 4V10H10M4 10A8.3 8.3 0 1 1 5 17',
  check: 'M4 13L9 18L20 6',
  target:
    'M12 2V6M12 18V22M2 12H6M18 12H22M20 12A8 8 0 1 1 4 12A8 8 0 1 1 20 12M14 12A2 2 0 1 1 10 12A2 2 0 1 1 14 12',

  search: 'M20 20L15 15M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0',
  heart: 'M12 21L3 12C-3 3 8-1 12 7C16-1 27 3 21 12Z',
  undo: 'M8 4L3 9 8 14M3 9H15a5 5 0 0 1 0 10h-4',
  redo: 'M16 4L21 9 16 14M21 9H9a5 5 0 0 0 0 10h4',
  share: 'M10 14a5 5 0 0 0 7 0l4-4a5 5 0 0 0-7-7l-2 2M14 10a5 5 0 0 0-7 0l-4 4a5 5 0 0 0 7 7l2-2',
  download: 'M12 3V16M7 11L12 16 17 11M4 16V21H20V16',
  sun: 'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2V4M12 20V22M2 12H4M20 12H22M5 5L6 6M18 18L19 19M5 19L6 18M18 6L19 5',
  moon: 'M20.5 14A9 9 0 0 1 10 3 9.2 9.2 0 1 0 20.5 14Z',
  left: 'M15 5L8 12 15 19',
  right: 'M9 5L16 12 9 19',
  close: 'M5 5L19 19M5 19L19 5',
  compare: 'M3 5H21V19H3ZM12 2V22M7 9V15',
  expand: 'M4 10V4H10M14 4H20V10M20 14V20H14M10 20H4V14',
  shuffle: 'M3 6H5C12 6 12 18 18 18H21M18 15L21 18 18 21M3 18H5Q8 18 10 14M14 9Q16 6 18 6H21M18 3L21 6 18 9',
  edit: 'M3 7H8M13 7H21M3 17H13M18 17H21M13 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M18 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0',
  library: 'M4 4H8V20H4ZM12 4V20M15 5L20 20',
  help: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 5 2Q12 12 12 14M12 17v.1',
}
const icon = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[k]}"/></svg>`
const btn = (id, label, k = id, txt = '') =>
  `<button id="${id}" title="${label}" aria-label="${label}">${icon(k)}${txt ? '<span>' + txt + '</span>' : ''}</button>`
const opt = (v, s, sel) => `<option value="${esc(v)}" ${sel === v ? 'selected' : ''}>${esc(s)}</option>`
const logo = `<svg class="logo" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><g transform="rotate(90 9 31)"><rect x="2" y="2" width="14" height="36" rx="3.5" fill="#42698c"/><path d="M2 5.5Q2 2 5.5 2h7Q16 2 16 5.5V14H2Z" fill="#81b6cb"/></g><g transform="rotate(45 9 31)"><rect x="2" y="2" width="14" height="36" rx="3.5" fill="#dd943e"/><path d="M2 5.5Q2 2 5.5 2h7Q16 2 16 5.5V14H2Z" fill="#ffca71"/></g><g transform="rotate(0 9 31)"><rect x="2" y="2" width="14" height="36" rx="3.5" fill="#be492d"/><path d="M2 5.5Q2 2 5.5 2h7Q16 2 16 5.5V14H2Z" fill="#f77752"/></g><circle cx="9" cy="31" r="2.35" fill="#fff5df"/></svg>`
// A settings fixture for selectors that are not present in the conversation.
for (const f of Object.values(FRAMES)) {
  f.html = f.html.replace(
    '<b>',
    '<span data-slot="project-monogram" style="background:var(--accentSurface);color:var(--accentSurfaceForeground);border-radius:5px;font:600 11px/21px system-ui;min-width:21px;text-align:center">W</span><b>',
  )
}
FRAMES.controls = {
  label: 'Controls',
  html: `<style>
body{background:var(--canvas);color:var(--text);font:16px/1.5 system-ui}
.showroom{display:grid;grid-template-columns:1.55fr 1fr;width:min(910px,94vw);margin:0 auto;height:100vh;gap:26px;align-content:center}
.showroom section{display:grid;align-content:center;gap:23px}
.showroom article{padding:27px;border:1px solid var(--border);background:var(--surfaceRaised);border-radius:16px;position:relative}
.showroom h2{margin:0 0 25px;font-size:23px}.showroom b{font-weight:550}
.showroom label,.showroom p{display:flex;align-items:center;justify-content:space-between;gap:20px;margin:17px 0}
.showroom button,.showroom input{color:inherit;font:inherit;background:var(--input);border:1px solid var(--border);padding:9px 14px;max-width:48%}
.showroom [data-slot=button],.showroom [data-slot=switch]{background:var(--accent);color:var(--accentForeground);border:0}
.showroom [data-slot=switch]{display:flex;justify-content:end;width:45px;padding:4px;border-radius:20px}
.showroom [data-slot=switch] span{width:17px;height:17px;background:var(--accentForeground);border-radius:20px}
.showroom small{color:var(--textMuted)}.showroom [data-slot=tooltip-popup]{background:var(--text);color:var(--canvas);padding:7px 13px;width:fit-content;font-size:14px}
.showroom [data-slot=menu-popup] p{margin:7px 0}
.showroom [data-slot=scroll-area-scrollbar]{position:absolute;inset:30px 6px 30px auto;width:7px;background:var(--surface)}
.showroom [data-slot=scroll-area-thumb]{height:38%;background:var(--border)}
</style><main class="showroom" data-settings-page-scroll>
<section><article data-slot="dialog-popup"><h2>Appearance</h2><label>Theme <button data-slot="select-trigger">Custom ⌄</button></label>
<label>Name <input data-slot="input" value="My theme"></label><label>Follow system <button data-slot="switch"><span data-slot="switch-thumb"></span></button></label>
<p><small>Light and dark</small><button data-slot="button">Save changes</button></p><div data-slot="scroll-area-scrollbar"><div data-slot="scroll-area-thumb"></div></div></article></section>
<section><article data-slot="menu-popup"><b>Workspace</b><p>New thread <small>⌘ N</small></p><p>Search <small>⌘ K</small></p><p>Settings <small>⌘ ,</small></p></article>
<article data-slot="popover-popup">Theme saved<br><small>Available in Appearance</small></article><div data-slot="tooltip-popup">Show shortcuts</div></section></main>`,
}

$('#root').innerHTML =
  `<header><div class="brand">${logo}<span>T3 Theme Studio</span><strong id="activeTitle"></strong></div><div class="tools">${btn('undo', 'Undo') + btn('redo', 'Redo')}<i></i>${btn('help', 'Shortcuts and help') + btn('share', 'Copy link') + btn('keep', 'Save project', 'save', 'Save') + btn('download', 'Get theme', 'download', 'Get theme')}</div></header>
<div id="space"><aside id="collection"><h2>Library <small id="count" aria-live="polite"></small>${btn('locate', 'Show current theme', 'target') + btn('layout', 'Show grid', 'grid') + btn('closeLib', 'Close library', 'close')}</h2>
<label class="search">${icon('search')}<input type="search" placeholder="Search themes" aria-label="Search themes" id="query"><kbd>/</kbd></label>
<div class="libraryTools"><select id="family" aria-label="Filter by family"></select>
<div id="filters" role="group" aria-label="Filter themes">${['All', 'New', 'Code', 'Favourites'].map((x) => '<button data-filter="' + x + '" aria-label="' + x + '" title="' + x + '">' + (x === 'Favourites' ? icon('heart') : x) + '</button>').join('')}</div></div><div id="rows"></div></aside>
<main><div class="mobile">${btn('library', 'Library', 'library', 'Library') + btn('edit', 'Edit', 'edit', 'Edit')}</div>
<section id="title"><div><h1></h1><button id="tones" aria-label="View and copy palette" title="View and copy palette"></button></div><div class="tools">${btn('heart', 'Favourite base theme') + btn('shuffle', 'Random theme')}</div></section>
<p id="about"></p>
<div id="stage"><div id="screen"><div id="after"></div><div id="before"></div><input id="divider" aria-label="Compare original on left with edit on right" type="range" min="0" max="100" value="50"><b id="orig">Original</b><b id="mine">Yours</b></div></div>
<div class="bar"><select id="frame" aria-label="Preview content">${['draft', 'working', 'resting', 'program', 'controls'].map((k) => opt(k, FRAMES[k].label)).join('')}</select><div class="seg">${btn('dark', 'Dark', 'moon') + btn('light', 'Light', 'sun')}</div><div class="tools">${btn('compare', 'Compare with original', 'compare', 'Compare') + btn('expand', 'Focus preview')}</div></div>
<button id="customizeTheme" class="primary">${icon('edit')}Customize this theme</button><section id="paletteBar"><h2>Generated palette <small id="legible"></small></h2><div id="colourLine"></div><button id="tune">Advanced controls ${icon('right')}</button></section><section id="related"><h2><span id="near"></span><small id="pos"></small><button id="allThemes"><span></span>${icon('right')}</button>${btn('left', 'Previous theme') + btn('right', 'Next theme')}</h2><div id="strip"></div></section></main>
<aside id="panel"><h2>Customize <button id="reset">${icon('reset')}Reset</button>${btn('closePanel', 'Close editor', 'close')}</h2>
<div class="seg" id="tabs"><button>Design</button><button>Colour</button><button>Layers</button><button>Type</button><button>Motion</button><button>CSS</button></div><div id="controls"></div><div id="stats"></div></aside></div>
<dialog><div class="tools">${btn('close', 'Close')}</div><div id="dialogBody"></div><div id="dialogStatus" role="status"></div></dialog><div role="status" id="toast"></div>`
// The entry module and the two library indexes must agree on the theme IDs.
const release = new URL(import.meta.url).search
const json = async (path) => {
  const r = await fetch(path + release)
  if (!r.ok) throw Error('Could not load ' + path)
  return r.json()
}
const [index, kit] = await Promise.all([json('../themes.json'), json('parts.json')]).catch((e) => {
  $('main').textContent = 'The library could not load. Check your connection and reload.'
  throw e
})
const byId = Object.fromEntries(index.map((x) => [x.id, x])),
  pal = Object.fromEntries(kit.palettes.map((x) => [x.id, x]))
const professional = new Set(
  'Alloy Lucent Dialogue Keystroke Margin Duplex Optical Stillwater Drafting Diagnostics'.split(' '),
)
const dev = new Set(
  'Workbench Nightshift Daybook Console Review Reading Unison Clarity Lowlight Manuscript Switchboard Changeset Monotype Sunroom Beacon Mineral'.split(
    ' ',
  ),
)
for (const family of professional) dev.add(family)
const recent = professional
const name = (id) => pal[id].name,
  short = (id) => id.slice(3),
  idFor = (raw) => {
    return [raw, 't3-' + raw, raw?.replace(/^[^-]+-/, 't3-')].find((v) => Object.hasOwn(byId, v)) || null
  }
$('#allThemes span').textContent = 'All ' + index.length + ' themes'
$('#collection').setAttribute('aria-label', 'Theme library')
const cache = new Map()
function load(id) {
  if (!cache.has(id))
    cache.set(
      id,
      json('../' + byId[id].file).catch((e) => {
        cache.delete(id)
        throw e
      }),
    )
  return cache.get(id)
}
let manualMode = new URLSearchParams(location.hash.split('?')[1]).has('mode'),
  filter = 'All',
  tab = 'Design',
  items = [],
  saved = [],
  state,
  base,
  out,
  original,
  version = 0,
  timer,
  past = [],
  future = [],
  last = '',
  ready = false
try {
  saved = JSON.parse(localStorage.t3ThemesSaved || '[]').filter((x) => byId[x])
} catch {}
const notify = (text) => {
  clearTimeout(timer)
  const message = modal.open ? $('#dialogStatus') : $('#toast')
  message.textContent = text
  timer = setTimeout(() => (message.textContent = ''), 2900)
}
const keys = ['scene', 'form', 'feel']
function read() {
  const [slug, q] = location.hash.slice(1).split('?'),
    id = idFor(slug) || 't3-alpenglow',
    params = new URLSearchParams(q)
  const options = {},
    parts = {}
  for (let [k, v] of params) {
    if (keys.includes(k) && idFor(v)) parts[k] = idFor(v)
    if (k === 'effects') {
      try {
        readEffects(v)
        options.effects = v
      } catch {}
      continue
    }
    if (k === 'layers') {
      try {
        const clean = compact(parseLayers(v))
        if (clean !== '[]') options.layers = clean
      } catch {}
      continue
    }
    const o = Object.hasOwn(OPTIONS, k) && OPTIONS[k]
    if (o && k !== 'css' && (o.kind !== 'color' || /^#[0-9a-f]{6}$/i.test(v)))
      options[k] =
        o.kind === 'boolean'
          ? v !== 'false' && v !== '0'
          : o.kind === 'number'
            ? Math.max(o.min, Math.min(o.max, +v || 0))
            : v
  }
  return {
    id,
    parts,
    options,
    own: params.get('own') === '1',
    mode: ['dark', 'light'].includes(params.get('mode')) ? params.get('mode') : pal[id].appearance,
    frame: Object.hasOwn(FRAMES, params.get('frame'))
      ? params.get('frame')
      : dev.has(pal[id].group)
        ? 'program'
        : 'draft',
  }
}
function hash() {
  const { id, parts, own, mode, frame, options } = state,
    q = new URLSearchParams({ mode, frame })
  for (let k of keys) if (parts[k]) q.set(k, short(parts[k]))
  if (making) q.set('create', '1')
  if (mixing) q.set('presets', '1')
  if (depth === 'advanced') q.set('advanced', '1')
  else q.set('simple', '1')
  if (own) q.set('own', '1')
  for (let [k, v] of Object.entries(changed(options)))
    if (k === 'layers') {
      const safe = compact(stack())
      if (safe !== '[]') q.set(k, safe)
    } else if (k !== 'css') q.set(k, v)
  return '#' + short(id) + '?' + q
}
function remember(key = '') {
  if (!key || key !== last) {
    past.push({ state: structuredClone(state), making, depth, tab, draftId })
    if (past.length > 80) past.shift()
  }
  last = key
  future = []
}
function historyMove(from, to) {
  if (!from.length) return
  last = ''
  const currentId = draftId
  if (draftId !== from.at(-1).draftId && !leaveDraft()) return
  to.push({ state, making, depth, tab, draftId: currentId })
  const previous = from.pop()
  state = previous.state
  draftId = previous.draftId
  if (making !== previous.making) {
    depth = previous.depth
    tab = previous.tab
    mode(previous.making)
    if (making && phone.matches) editorTool(depth === 'advanced' ? 'advanced' : 'home')
  }
  render()
}
const pressed = (el, b) => el.setAttribute('aria-pressed', String(b))
const chips = (id, m) => pal[id][m].map((c) => `<i style="background:${c}"></i>`).join('')
let renderedLibrary = ''
function loadThumbnails(options) {
  return new IntersectionObserver((entries, observer) => {
    for (const { target, isIntersecting } of entries)
      if (isIntersecting && target.isConnected) {
        target.src = target.dataset.thumb
        observer.unobserve(target)
      }
  }, options)
}
const thumbs = loadThumbnails({ rootMargin: '120px' })
const track = $('#strip')
const stripThumbs = loadThumbnails({ root: track, rootMargin: '0px 240px' })
let renderedStrip = ''
// Show the artwork where it exists and the real conversation for code themes.
const artFor = new Map(kit.backdrops.flatMap((scene) => scene.all.map((id) => [id, scene])))
function thumbnail(id) {
  const t = byId[id]
  const view = dev.has(t.group) || ['Quiet', 'Plain'].includes(t.group) || manualMode ? state.mode : 'new-thread'
  return '../screenshots/' + id + '/' + view + '.webp'
}
let gridView
function libraryLayout(grid) {
  gridView = grid
  $('#rows').classList.toggle('grid', grid)
  const b = $('#layout')
  b.innerHTML = icon(grid ? 'list' : 'grid')
  b.title = grid ? 'Show list' : 'Show grid'
  b.setAttribute('aria-label', b.title)
}
function revealTheme() {
  const rows = $('#rows'),
    hit = rows.querySelector('[aria-pressed=true]')
  if (!hit) return
  // Start on a full row, keeping the selected theme in sight.
  const stride = hit.offsetHeight + parseFloat(getComputedStyle(rows).rowGap)
  rows.scrollTop = hit.offsetTop - Math.floor(rows.clientHeight / (stride * 3)) * stride
}
function clearFilters() {
  $('#query').value = $('#family').value = ''
  filter = 'All'
  list()
  revealTheme()
}
$('#locate').onclick = clearFilters
$('#layout').onclick = () => {
  libraryLayout(!gridView)
  if (items.some((t) => t.id === state.id)) revealTheme()
  else $('#rows').scrollTop = 0
}
function list(scroll = false) {
  const q = $('#query').value.toLowerCase().trim().split(/\s+/),
    family = $('#family').value
  const matches = index.filter(
    (t) =>
      (filter === 'All' ||
        (filter === 'Code' ? dev.has(t.group) : filter === 'New' ? recent.has(t.group) : saved.includes(t.id))) &&
      q.every((s) =>
        (
          t.id +
          ' ' +
          t.name +
          ' ' +
          t.group +
          ' ' +
          t.about +
          (professional.has(t.group) ? ' professional developer' : '')
        )
          .toLowerCase()
          .includes(s),
      ),
  )
  const groups = [...new Set(matches.map((t) => t.group))].sort()
  $('#family').innerHTML = opt('', 'All families') + groups.map((g) => opt(g, g, family)).join('')
  items = matches.filter((t) => !$('#family').value || t.group === $('#family').value)
  $('#count').textContent = items.length
  all('#filters button').forEach((b) => pressed(b, b.dataset.filter === filter))
  strip()
  // The phone library is closed most of the time. Render thumbnails on demand.
  if (artOpen || (phone.matches && document.body.dataset.panel !== 'library')) return
  const rows = $('#rows'),
    previousTop = rows.scrollTop
  const fingerprint = JSON.stringify([filter, family, q, manualMode, state.mode, saved])
  if (fingerprint !== renderedLibrary) {
    renderedLibrary = fingerprint
    thumbs.disconnect()
    const focused = rows.contains(document.activeElement) ? document.activeElement.dataset.theme : null
    rows.innerHTML =
      items
        .map(
          ({ id, group }) => `<button data-theme="${id}" aria-pressed="${id === state.id}">
 <img alt="" data-thumb="${thumbnail(id)}"><span>${name(id)}<small>${group}</small></span>${saved.includes(id) ? icon('heart') : ''}</button>`,
        )
        .join('') ||
      `<div class="noResults"><b>${filter === 'Favourites' && !saved.length ? 'No favourites yet' : 'No matching themes'}</b><p>${filter === 'Favourites' && !saved.length ? 'Tap the heart next to a theme to keep it here.' : 'Try another name, colour or family.'}</p><button id="showAll">Show all themes</button></div>`
    if ($('#showAll')) $('#showAll').onclick = clearFilters
    if (focused) rows.querySelector('[data-theme="' + focused + '"]')?.focus({ preventScroll: true })
    rows.scrollTop = previousTop
    for (const image of all('#rows [data-thumb]')) thumbs.observe(image)
  } else {
    const prev = rows.querySelector('[aria-pressed=true]'),
      next = rows.querySelector('[data-theme="' + state.id + '"]')
    if (prev !== next) {
      if (prev) pressed(prev, false)
      if (next) pressed(next, true)
    }
  }
  const selected = rows.querySelector('[aria-pressed=true]')
  if (
    scroll &&
    selected &&
    (!previousTop ||
      selected.offsetTop < previousTop ||
      selected.offsetTop + selected.offsetHeight > previousTop + rows.clientHeight)
  )
    revealTheme()
}

function centerStrip() {
  const active = track.querySelector('[aria-pressed=true]')
  if (active && track.clientWidth) track.scrollLeft = active.offsetLeft + (active.offsetWidth - track.clientWidth) / 2
}
// On phones the strip is hidden while choosing a theme from the library.
new ResizeObserver(centerStrip).observe(track)
function strip() {
  const n = items.findIndex((t) => t.id === state.id)
  $('#near').textContent = !items.length ? 'No matches' : items.length === index.length ? 'Themes' : 'Results'
  $('#pos').textContent = n < 0 ? items.length : n + 1 + ' / ' + items.length
  $('#left').disabled = $('#right').disabled = !items.length || (n === 0 && items.length === 1)

  // Keep the full rail scrollable without rebuilding it on each step.
  const key = JSON.stringify([manualMode, state.mode, items.map((t) => t.id)])
  const focused = track.contains(document.activeElement)
  if (renderedStrip !== key) {
    renderedStrip = key
    stripThumbs.disconnect()
    track.innerHTML = items
      .map(
        ({ id }) =>
          `<button data-theme="${id}" tabindex="-1" aria-pressed="false"><img alt="" data-thumb="${thumbnail(id)}"><span>${name(id)}</span></button>`,
      )
      .join('')
    for (const image of track.querySelectorAll('img')) stripThumbs.observe(image)
    track.scrollLeft = 0
  }
  const prev = track.querySelector('[tabindex="0"]')
  const next = track.children[Math.max(0, n)]
  if (prev && prev !== next) {
    prev.tabIndex = -1
    pressed(prev, false)
  }
  if (next) {
    next.tabIndex = 0
    pressed(next, n >= 0)
    if (focused) next.focus({ preventScroll: true })
  }
  centerStrip()
}
const modal = $('dialog')
let artOpen = false,
  baseSecond
const phone = matchMedia('(max-width:800px), (max-width:1000px) and (max-height:500px)')
libraryLayout(phone.matches)
function closePanels() {
  delete document.body.dataset.panel
  setExpanded(false)
  pressed($('#library'), false)
  pressed($('#edit'), false)
  syncNavigation()
}
function libraryView(art) {
  artOpen = art
  document.body.classList.toggle('artOpen', art)
  if (art) showArt()
  else list(true)
}
function openPanel(panel) {
  const repeat = innerWidth <= 1100 && document.body.dataset.panel === panel
  if (mixing && phone.matches) toggleMix(false)
  closePanels()
  if (repeat) return
  document.body.dataset.panel = panel
  pressed($('#library'), panel === 'library')
  pressed($('#edit'), panel === 'edit')
  if (panel === 'library') libraryView(artOpen)
  syncNavigation()
}
function select(id) {
  if (making && !leaveDraft()) return
  if (phone.matches && making) returnTo = null
  const browsing = phone.matches && document.body.dataset.panel === 'library' && !artOpen
  const expanded = document.body.classList.contains('expanded')
  if (!browsing) closePanels()
  if (id === state.id && !making) {
    if (browsing) closePanels()
    return
  }
  remember()
  if (making) {
    mode(false)
    if (browsing) {
      openPanel('library')
      setExpanded(expanded)
    }
  }
  state.id = id
  if (state.options.name || phone.matches) state.options = {}
  if (!manualMode) state.mode = pal[id].appearance
  state.parts = {}
  state.own = false
  state.frame = dev.has(pal[id].group) ? 'program' : state.frame === 'program' ? 'draft' : state.frame
  render()
}
function cycle(dir) {
  if (making) {
    const p = scenes.indexOf(state.parts.scene)
    setScene(scenes[(p + dir + scenes.length) % scenes.length])
    return
  }
  if (!items.length) return
  const n = items.findIndex((t) => t.id === state.id)
  // A new filter can leave the preview outside the results. Enter from either end.
  const next = n < 0 ? (dir > 0 ? 0 : items.length - 1) : (n + dir + items.length) % items.length
  if (next !== n) select(items[next].id)
}
function fit() {
  const el = $('#screen'),
    w = el.clientWidth,
    h = el.clientHeight
  if (!w || !h || !state) return
  // On a phone, use the narrow conversation layout even with the inspector open.
  const factor =
    phone.matches && state.frame !== 'controls'
      ? Math.min(1, w / 428, Math.max(w / 800, h / (state.frame === 'draft' ? 440 : 565)))
      : Math.min(1.42, w / (w < 490 ? 580 : 1100), h / (state.frame === 'program' ? 746 : 680))
  for (let a of all('iframe'))
    Object.assign(a.style, {
      width: Math.ceil(w / factor) + 'px',
      height: Math.ceil(h / factor) + 'px',
      transform: 'scale(' + factor + ')',
    })
}
new ResizeObserver(fit).observe($('#screen'))
function preview(container, theme) {
  transitionPreview(container)
  let frame = $(container + ' iframe')
  if (!frame || frame.dataset.key !== state.frame) {
    frame = document.createElement('iframe')
    frame.title = 'T3 Code preview'
    frame.tabIndex = -1
    frame.dataset.key = state.frame
    frame.setAttribute('sandbox', 'allow-same-origin')
    $(container).replaceChildren(frame)
    const doc = frame.contentDocument
    doc.open()
    doc.write(
      stageDocument(state.frame).replace(
        '<head>',
        '<head><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; img-src data:; style-src \'unsafe-inline\'; font-src data:">',
      ),
    )
    doc.close()
  }
  const showFocus =
    mixing && container === '#after' && currentPicks().some((p) => p.trigger === 'focus' && p.id === picked)
  paint(
    frame.contentDocument,
    showFocus
      ? { ...theme, css: theme.css.replaceAll(':root:has([data-slot="composer-host"]:focus-within) ', ':root ') }
      : theme,
    state.mode,
  )
  fit()
}
function update() {
  try {
    out = customize(base, state.options)
    preview('#after', out)
    if ($('#screen').classList.contains('compare')) preview('#before', original)
    const c = roles(out)[state.mode]
    decorate(c)
    const score = (a, b) => contrast(parseColor(c[a]), parseColor(c[b])).toFixed(1)
    $('#stats').innerHTML = [
      ['Text', 'text', 'canvas'],
      ['Code', 'codeForeground', 'codeBackground'],
      ['Terminal', 'terminalForeground', 'terminalBackground'],
    ]
      .map(
        ([n, a, b]) =>
          `<span>${n}<strong class="${score(a, b) < 4.5 ? 'low' : ''}">${score(a, b)}:1</strong></span>`,
      )
      .join('')
    syncRole()
    paintGuide()
    if ($('#budget')) {
      $('#budget').textContent =
        out.css.length.toLocaleString() + ' / ' + CSS_LIMIT.toLocaleString() + ' CSS characters'
      $('#sizeMeter').value = out.css.length
    }
    if ($('#viewFile')) $('#viewFile').disabled = false
    history.replaceState(draftId ? { draftId } : null, '', hash())
    ready = true
    scheduleDraft()
    syncNavigation()
  } catch (e) {
    ready = false
    $('#stats').textContent = e.message
    if ($('#viewFile')) $('#viewFile').disabled = true
    if ($('#budget')) $('#budget').textContent = e.message
  }
  $('#activeTitle').textContent = state.options.name || name(state.id)
  $('#title h1').toggleAttribute('data-long', $('#activeTitle').textContent.length > 13)
  $('#tones').disabled = $('#keep').disabled = $('#download').disabled = $('#share').disabled = !ready
  $('#undo').disabled = !past.length
  $('#redo').disabled = !future.length
  syncMix(!$('#mixSlot').childElementCount)
}
async function render() {
  const n = ++version,
    { id, parts, own } = state
  ready = false
  $('#tones').disabled = $('#keep').disabled = $('#download').disabled = $('#share').disabled = true
  $('#maker').inert = $('#controls').inert = true
  try {
    const [t, ...mix] = await Promise.all([load(id), ...keys.map((k) => (parts[k] ? load(parts[k]) : null))])
    if (n !== version) return
    original = t
    base = compose(t, Object.fromEntries(keys.map((k, i) => [k, mix[i] || undefined])), { own })
    baseSecond = describe(base).accent2
    const entry = byId[id]
    $('h1').textContent = state.options.name || name(id)
    $('#about').textContent = state.parts.scene
      ? name(id) + ' colours with the ' + name(state.parts.scene) + ' backdrop. ' + byId[state.parts.scene].about
      : entry.about
    document.title = (state.options.name || name(id)) + ' · T3 Theme Studio'
    pressed($('#heart'), saved.includes(id))
    $('#frame').value = state.frame
    for (let v of ['dark', 'light']) pressed($('#' + v), state.mode === v)
    list(true)
    controls()
    guide()
    update()
    drawRoles()
    document.documentElement.dataset.ready = id
  } catch (e) {
    if (n === version) {
      $('#stats').textContent = e.message
      notify(e.message)
    }
  } finally {
    if (n === version) $('#maker').inert = $('#controls').inert = false
  }
}
const sections = {
  Design: [
    ['Surfaces', 'corners glass glaze outline pills'],
    ['Geometry', 'cardCorners controlCorners buttonCorners shadows lines'],
    ['Components', 'composerCorners rowCorners messageWidth messagePad'],
  ],
  Colour: [
    ['Palette', 'accent accent2 tint hue saturation'],
    ['Lighting', 'wash glow trail'],
    ['Linked overrides', 'colors'],
  ],
  Type: [
    ['Typefaces', 'font readingFont headingFont codeFont'],
    ['Reading', 'textSize leading tracking weight'],
    ['Code', 'codeSize ligatures'],
  ],
  Motion: [
    ['Backdrop', 'motion backdrop speed emblem'],
    ['Interface', 'pace bounce'],
  ],
}
function field(k, values) {
  const o = OPTIONS[k],
    v = state.options[k] ?? values[k] ?? o.default ?? o.min,
    attr = 'data-option="' + k + '" title="' + esc(o.help) + '"',
    label = '<span>' + o.label + '</span>'
  let control
  if (o.kind === 'number')
    control = `<output>${v}${o.unit}</output><input type="range" ${attr} min="${o.min}" max="${o.max}" step="${o.step}" value="${v}">`
  else if (o.kind === 'boolean') control = `<input type="checkbox" ${attr} ${v ? 'checked' : ''}>`
  else if (o.kind === 'color') control = `<code>${v}</code><input type="color" ${attr} value="${v}">`
  else if (o.kind === 'font')
    control = `<input list="fonts" ${attr} placeholder="Default" value="${esc(v || '')}">`
  else
    control = `<textarea ${attr} placeholder="${k === 'css' ? '.chat-markdown { … }' : 'dark.canvas=#111318'}">${esc(v || '')}</textarea>`
  return `<div class="setting"><label class="field ${o.kind}">${label}${control}</label><button data-unset="${k}" title="Reset ${o.label}" aria-label="Reset ${o.label}" ${Object.hasOwn(state.options, k) ? '' : 'disabled'}>↺</button></div>`
}
const sets = { scene: kit.backdrops, form: kit.shapes, feel: kit.feels }
let depth = 'simple',
  activeLayer = 0,
  roleFilter = '',
  group = 'All',
  both = false
const roleFamilies = ['All', 'Interface', 'Sidebar', 'Messages', 'Code', 'Terminal', 'Feedback', 'Edited']
const family = (k) =>
  /^sidebar/.test(k)
    ? 'Sidebar'
    : /^terminal/.test(k)
      ? 'Terminal'
      : /^message/.test(k)
        ? 'Messages'
        : /^(code|search)/.test(k)
          ? 'Code'
          : /^(error|warning|update)/.test(k)
            ? 'Feedback'
            : 'Interface'
const human = (k) =>
  k
    .replace(/^./, (x) => x.toUpperCase())
    .replace(/[A-Z]/g, (m) => ' ' + m.toLowerCase())
    .trim()
    .replace(/^./, (x) => x.toUpperCase())
const tokenMap = () =>
  new Map(
    (state.options.tokens || '')
      .split(',')
      .filter(Boolean)
      .map((e) => e.split('=')),
  )
function applyRole(key, value) {
  const entries = tokenMap()
  remember(value ? 'role' + state.mode + key : '')
  for (const m of both ? ['dark', 'light'] : [state.mode]) {
    const id = m + '.' + key
    if (value) entries.set(id, value)
    else entries.delete(id)
  }
  if (entries.size) state.options.tokens = Array.from(entries, ([k, v]) => k + '=' + v).join(',')
  else delete state.options.tokens
  update()
}
function roleBrowser() {
  return `<section class="inks"><h3>Individual colours</h3>
 <div class="tokens-top"><input type="search" id="findRole" placeholder="Find a colour" aria-label="Find a colour role" value="${esc(roleFilter)}">
 <select id="group" aria-label="Colour group">${roleFamilies.map((k) => opt(k, k, group)).join('')}</select></div>
 <label class="field boolean">Apply edits to both modes<input type="checkbox" id="both" ${both ? 'checked' : ''}></label>
 <small id="rolesNote"></small><div id="roleList"></div></section>`
}
function drawRoles() {
  if (!$('#roleList') || !out) return
  const c = roles(out)[state.mode],
    entries = tokenMap(),
    filter = roleFilter.toLowerCase().replaceAll(' ', '')
  const keys = Object.keys(c).filter(
    (k) =>
      (group === 'All' || group === family(k) || (group === 'Edited' && entries.has(state.mode + '.' + k))) &&
      k.toLowerCase().includes(filter),
  )
  $('#roleList').innerHTML =
    keys
      .map((k) => {
        const label = human(k)
        return `<div class="ink" data-role="${k}"><input type="color" aria-label="Pick ${label}"><label title="${k}">${label}<input aria-label="${label} hex" maxlength="9" spellcheck="false"></label><button data-clear="${k}" aria-label="Reset ${label}" title="Reset ${label}">↺</button></div>`
      })
      .join('') || '<p>No matching colours.</p>'
  syncRole()
}
function syncRole() {
  if (!$('#roleList') || !out) return
  const c = roles(out)[state.mode],
    entries = tokenMap()
  $('#rolesNote').textContent =
    Object.keys(c).length +
    ' roles · ' +
    (both ? 'Both appearances' : human(state.mode) + ' mode') +
    ' · Hex or hex with alpha'
  for (const row of all('.ink')) {
    const k = row.dataset.role,
      v = c[k]
    const [ink, hex] = row.querySelectorAll('input')
    ink.value = v.slice(0, 7)
    if (document.activeElement !== hex) hex.value = v
    row.querySelector('button').disabled =
      !entries.has(state.mode + '.' + k) &&
      !(both && entries.has((state.mode === 'dark' ? 'light' : 'dark') + '.' + k))
  }
}
function tokenInput(x) {
  if (x.id === 'findRole') {
    roleFilter = x.value
    drawRoles()
    return true
  }
  if (x.id === 'group') {
    group = x.value
    drawRoles()
    return true
  }
  if (x.id === 'both') {
    both = x.checked
    last = ''
    syncRole()
    return true
  }
  const row = x.closest('.ink')
  if (!row) return false
  const k = row.dataset.role
  let v = x.value
  if (x.type === 'color') v += roles(out)[state.mode][k].slice(7)
  if (!v.startsWith('#')) v = '#' + v
  const valid = /^#[\da-f]{6}([\da-f]{2})?$/i.test(v)
  x.setAttribute('aria-invalid', String(!valid))
  if (valid) applyRole(k, v)
  return true
}
function paletteChooser() {
  return `<div class="duet">${['dark', 'light'].map((m) => `<button data-variant="${m}" aria-pressed="${state.mode === m}">${icon(m === 'dark' ? 'moon' : 'sun')}${human(m)}</button>`).join('')}</div>`
}
function stack() {
  return parseLayers(state.options.layers)
}
const compact = (list) => JSON.stringify(list.filter((l) => l.kind !== 'Image'))
function setStack(list, key = '') {
  remember(key)
  if (list.length) state.options.layers = JSON.stringify(list)
  else delete state.options.layers
  activeLayer = Math.max(0, Math.min(activeLayer, list.length - 1))
  if (!key) controls()
  update()
}
function newLayer(kind, src) {
  const c = roles(out || base)[state.mode]
  const next = {
    kind,
    target: 'Conversation',
    mode: 'both',
    blend: 'normal',
    a: c.accent.slice(0, 7),
    b: state.options.accent2 || harmony(c.accent.slice(0, 7), 96),
    x: 22,
    y: 24,
    angle: 140,
    opacity: kind === 'Image' ? 100 : kind === 'Dots' || kind === 'Grid' ? 14 : 34,
    size: kind === 'Image' ? 100 : kind === 'Dots' || kind === 'Grid' ? 24 : 82,
  }
  if (src) next.src = src
  activeLayer = 0
  setStack([next, ...stack()])
  $('#controls').scrollTop = 0
  enter($('.layerAdjust'), 0, 8)
}
const selectFor = (k, label, options, sel) =>
  `<label class="part">${label}<select data-layer="${k}">${options.map((n) => opt(n, human(n), sel)).join('')}</select></label>`
function layerPanel() {
  const layers = stack()
  activeLayer = Math.max(0, Math.min(activeLayer, layers.length - 1))
  const l = layers[activeLayer]
  const range = (key, label, min, max, unit) =>
    `<label class="field number"><span>${label}</span><output>${l[key]}${unit}</output><input type="range" min="${min}" max="${max}" data-layer="${key}" data-unit="${unit}" value="${l[key]}"></label>`
  const paint = (k, label) =>
    `<div class="field layerPaint"><span>${label}</span><input aria-label="${label} hex value" data-hex="${k}" value="${l[k]}" maxlength="7" spellcheck="false"><input type="color" aria-label="${label}" value="${l[k]}" data-layer="${k}"></div>`
  const tile = (kind, i) =>
    `<button data-fill="${kind}" title="Add ${kind}"><i class="fill-${i}"></i>${kind}</button>`
  return `<div class="fills">${FILLS.map(tile).join('')}</div><input type="file" id="picture" accept="image/png,image/jpeg,image/webp" hidden>
 <small>Stack fills over your palette. Images stay on this device and travel with the JSON.</small>
 ${
   layers.length
     ? `<h3>Layers · ${layers.length}</h3><div class="stack">${layers
         .map(
           (l, i) => `<div class="stack-row" data-index="${i}" aria-current="${i === activeLayer}">
 <button data-layer-action="select" aria-pressed="${i === activeLayer}"><i style="background:${esc(layerFill(l))}"></i><span>${l.kind}<small>${l.target}</small></span></button>
 <button data-layer-action="hide" title="${l.hidden ? 'Show' : 'Hide'} ${l.kind}">${l.hidden ? 'Show' : 'Hide'}</button>
 <button data-layer-action="up" aria-label="Move ${l.kind} up" ${i ? '' : 'disabled'}>↑</button><button data-layer-action="down" aria-label="Move ${l.kind} down" ${i === layers.length - 1 ? 'disabled' : ''}>↓</button>
 <button data-layer-action="remove" aria-label="Remove ${l.kind}">${icon('close')}</button></div>`,
         )
         .join('')}</div>
 <div class="layerAdjust">
 <h3>${l.kind}<button data-layer-action="duplicate">Duplicate</button></h3>
 ${selectFor('target', 'Apply to', Object.keys(TARGETS), l.target) + selectFor('mode', 'Mode', ['both', 'dark', 'light'], l.mode) + selectFor('blend', 'Blend', BLENDS, l.blend)}
 ${l.kind === 'Image' ? '<small>100% fills the available area.</small>' + range('opacity', 'Opacity', 0, 100, '%') : paint('a', 'Colour') + (l.kind === 'Dots' ? '' : paint('b', 'Second')) + range('opacity', 'Opacity', 0, 100, '%')}
 ${['Gradient', 'Sweep', 'Stripes'].includes(l.kind) ? range('angle', 'Angle', 0, 360, '°') : ''}
 ${['Gradient', 'Sweep'].includes(l.kind) ? '' : range('size', 'Scale', 2, 300, ['Grid', 'Dots', 'Stripes'].includes(l.kind) ? 'px' : '%')}
 ${['Gradient', 'Stripes'].includes(l.kind) ? '' : layerPad(l) + range('x', 'Horizontal', 0, 100, '%') + range('y', 'Vertical', 0, 100, '%')}
 </div>`
     : ''
 }`
}
function actLayer(x) {
  const list = stack(),
    idx = +(x.closest('[data-index]')?.dataset.index ?? activeLayer),
    item = list[idx],
    action = x.dataset.layerAction
  activeLayer = idx
  if (action === 'select') {
    controls()
    return
  }
  if (action === 'remove') list.splice(idx, 1)
  if (action === 'hide') item.hidden = !item.hidden
  if (action === 'duplicate') list.splice(idx, 0, { ...item })
  if (action === 'up' || action === 'down') {
    activeLayer = idx + (action === 'up' ? -1 : 1)
    list.splice(idx, 1)
    list.splice(activeLayer, 0, item)
  }
  setStack(list)
}
function layerPad(l) {
  return `<div class="position-label">Position <small>Drag to place</small></div>
 <div id="positionPad" aria-hidden="true" style="background:${esc(layerFill(l))};background-color:${roles(out || base)[state.mode].canvas}"><i style="left:${l.x}%;top:${l.y}%"></i></div>`
}
function showFill(l) {
  const bg = layerFill(l),
    pad = $('#positionPad')
  $('.stack-row[aria-current=true] i').style.background = bg
  if (!pad) return
  pad.style.background = bg
  pad.style.backgroundColor = roles(out || base)[state.mode].canvas
  pad.firstChild.style.left = l.x + '%'
  pad.firstChild.style.top = l.y + '%'
}
$('#controls').addEventListener('pointerdown', (e) => {
  const pad = e.target.closest('#positionPad')
  if (!pad || !e.isPrimary || e.button !== 0) return
  e.preventDefault()
  pad.setPointerCapture(e.pointerId)
  const list = stack(),
    item = list[activeLayer]
  const apply = (ev) => {
    const r = pad.getBoundingClientRect()
    for (const [k, v] of [
      ['x', (ev.clientX - r.left) / r.width],
      ['y', (ev.clientY - r.top) / r.height],
    ]) {
      const el = $('[data-layer=' + k + ']')
      el.value = item[k] = Math.max(0, Math.min(100, Math.round(v * 100)))
      el.previousElementSibling.textContent = item[k] + '%'
    }
    showFill(item)
    setStack(list, 'place' + activeLayer)
  }
  last = ''
  apply(e)
  pad.onpointermove = apply
  pad.onlostpointercapture = () => {
    last = ''
    pad.onpointermove = null
  }
})

function layerInput(x) {
  if (x.dataset.hex) {
    const value = x.value.trim().replace(/^#/, '')
    const valid = /^[a-f\d]{6}$/i.test(value)
    x.setAttribute('aria-invalid', String(!valid))
    if (!valid) return true
    const picker = x.nextElementSibling
    picker.value = '#' + value
    x = picker
  }
  if (!x.dataset.layer) return false
  const list = stack(),
    key = x.dataset.layer,
    l = list[activeLayer]
  l[key] = x.type === 'range' ? +x.value : x.value
  if (x.type === 'range') x.previousElementSibling.textContent = x.value + (x.dataset.unit || '')
  if (x.type === 'color' && x.previousElementSibling !== document.activeElement)
    x.previousElementSibling.value = x.value
  showFill(l)
  if (key === 'target') {
    $('.stack-row[aria-current=true] small').textContent = x.value
    const scene = Object.keys(targetsByView).find((v) => Object.hasOwn(targetsByView[v], x.value))
    if (scene && !$('#after iframe').contentDocument.querySelector(TARGETS[x.value])) {
      state.frame = scene
      $('#frame').value = scene
    }
  }
  setStack(list, 'layer' + activeLayer + key)
  return true
}
async function picture(file) {
  if (!file || !ready) return
  let bitmap
  const prior = state,
    at = version
  try {
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) throw Error()
    bitmap = await createImageBitmap(file)
    if (at !== version || prior !== state || !ready) return
    const el = document.createElement('canvas'),
      ctx = el.getContext('2d')
    const room = CSS_LIMIT - out.css.length - 400
    for (const size of [1366, 1024, 840, 640, 512, 384, 256, 192, 128]) {
      const k = Math.min(1, size / Math.max(bitmap.width, bitmap.height))
      el.width = Math.max(1, Math.round(bitmap.width * k))
      el.height = Math.max(1, Math.round(bitmap.height * k))
      ctx.imageSmoothingQuality = 'high'
      ctx.drawImage(bitmap, 0, 0, el.width, el.height)
      for (const q of [0.84, 0.65, 0.46]) {
        let src = el.toDataURL('image/webp', q)
        if (src.length < room) {
          newLayer('Image', src)
          notify('Embedded image · ' + el.width + ' × ' + el.height)
          return
        }
      }
    }
    notify('No room for this image. Try a simpler backdrop or shorter CSS.')
  } catch {
    notify('Choose a PNG, JPEG or WebP image.')
  } finally {
    bitmap?.close()
  }
}
const examples = {
  'Chat text': '.chat-markdown {\n  letter-spacing: 0.015em;\n  line-height: 1.65;\n}',
  Composer: '[data-slot="composer-shell"] {\n  border-radius: 20px !important;\n}',
  Messages: '[data-user-message-bubble] {\n  padding: 14px 18px !important;\n}',
  Sidebar: '[data-slot="sidebar-inner"] {\n  font-size: 13px;\n}',
  Code: 'pre, code {\n  font-variant-ligatures: none;\n}',
  Terminal: '[data-thread-terminal-drawer] {\n  opacity: .94;\n}',
}
// Public T3 hooks, plus refinements used by the current composer, sidebar and markdown.
const allTargets = TARGETS
const properties = {
  'background-color': 'color-mix(in srgb, var(--sx-accent) 15%, var(--sx-card-bg))',
  'background-image': 'linear-gradient(125deg, var(--sx-tint), transparent)',
  color: 'var(--sx-accent-ink)',
  'font-size': '15px',
  'font-weight': '540',
  'line-height': '1.6',
  'letter-spacing': '0.02em',
  'text-shadow': '0 1px 5px #0001',
  border: '1px solid var(--sx-line-3)',
  'border-radius': '14px',
  'box-shadow': '0 0 0 1px var(--sx-line), 0 8px 26px #0002',
  outline: '2px solid var(--sx-accent)',
  padding: '10px 16px',
  margin: '8px',
  gap: '12px',
  'max-width': '80%',
  'backdrop-filter': 'blur(16px)',
  opacity: '0.85',
  transition: 'background-color .2s ease',
  animation: 'none',
}
function ruleBuilder() {
  return `<details id="ruleBuilder" open><summary>Style a component</summary>
 <label>Component<select id="ruleTarget">${Object.entries(targetsByView)
   .map(
     ([v, group]) =>
       '<optgroup label="' +
       FRAMES[v].label +
       '">' +
       Object.keys(group)
         .map((k) => opt(k, k, 'Composer'))
         .join('') +
       '</optgroup>',
   )
   .join('')}</select></label>
 <div class="pair"><label>State<select id="ruleState">${[
   ['', 'Default'],
   [':hover', 'Hover'],
   [':focus-visible', 'Focus'],
   [':focus-within', 'Focus inside'],
   [':active', 'Pressed'],
   [':disabled', 'Disabled'],
   ['::before', 'Before'],
   ['::after', 'After'],
   ['::selection', 'Selection'],
 ]
   .map(([v, k]) => opt(v, k))
   .join('')}</select></label>
 <label>Appearance<select id="ruleMode">${opt('', 'Both') + opt('.dark ', 'Dark') + opt(':root:not(.dark) ', 'Light')}</select></label></div>
 <label>Property<input id="ruleProp" list="ruleProps" value="background-color" spellcheck="false"><datalist id="ruleProps">${Object.keys(
   properties,
 )
   .map((k) => opt(k, k))
   .join('')}</datalist></label>
 <label>Value<input id="ruleValue" value="${properties['background-color']}" spellcheck="false"></label>
 <code id="rulePreview">${esc(allTargets['Composer'])}</code>
 <button id="ruleAdd" class="primary">Add rule</button></details>`
}
function ruleText() {
  const sel = allTargets[$('#ruleTarget').value],
    mode = $('#ruleMode').value,
    pseudo = $('#ruleState').value
  return (
    mode +
    sel +
    pseudo +
    ' {\n  ' +
    $('#ruleProp').value.trim() +
    ': ' +
    $('#ruleValue').value.trim() +
    ' !important;\n}'
  )
}
function ruleInput(x) {
  if (!x.closest('#ruleBuilder')) return false
  if (x.id === 'ruleProp' && Object.hasOwn(properties, x.value)) $('#ruleValue').value = properties[x.value]
  const sel = $('#ruleTarget').value
  $('#rulePreview').textContent = allTargets[sel] + $('#ruleState').value
  return true
}
function addRule() {
  const prop = $('#ruleProp').value.trim(),
    v = $('#ruleValue').value.trim()
  if (!prop || !v || !CSS.supports(prop, v)) {
    notify('Check the CSS property and value.')
    return
  }
  const target = $('#ruleTarget').value
  const area = $('#cssEditor')
  area.value += (area.value ? '\n\n' : '') + ruleText()
  const frame = Object.keys(targetsByView).find((k) => Object.hasOwn(targetsByView[k], target))
  const mode = $('#ruleMode').value
  last = ''
  area.dispatchEvent(new Event('input', { bubbles: true }))
  last = ''
  if (mode) {
    state.mode = mode === '.dark ' ? 'dark' : 'light'
    for (const k of ['light', 'dark']) pressed($('#' + k), k === state.mode)
  }
  state.frame = frame
  $('#frame').value = frame
  update()
  area.scrollTop = area.scrollHeight
  notify('Added a rule for ' + target.toLowerCase())
}

function codePanel() {
  return `<h3>Custom CSS</h3><small>Rendered live in the preview. Saved with local versions and the downloaded theme.</small>
 ${ruleBuilder()}<label class="part">Insert<select id="snippets">${
   opt('', 'Choose a selector') +
   Object.keys(examples)
     .map((n) => opt(n, n))
     .join('')
 }</select></label>
 <textarea data-option="css" id="cssEditor" aria-label="Custom CSS" placeholder=".chat-markdown { … }" autocapitalize="off" spellcheck="false">${esc(state.options.css || '')}</textarea>
 <small id="budget"></small><meter id="sizeMeter" min="0" max="${CSS_LIMIT}" low="85000" high="96000" optimum="0"></meter>
 <h3>Theme file</h3><button class="viewFile" id="viewFile">Inspect generated JSON ${icon('right')}</button>`
}
function showCode() {
  if (!ready) return
  show(
    '<h1>Theme JSON</h1><p>Both appearances and all custom layers are included.</p><textarea id="fullJSON" aria-label="Generated theme JSON" readonly></textarea><button id="copyJSON" class="primary">Copy JSON</button>',
  )
  $('#fullJSON').value = JSON.stringify(out, null, 2)
  $('#copyJSON').onclick = () => copy($('#fullJSON').value)
}

function controls() {
  const el = $('#controls'),
    top = el.scrollTop,
    info = describe(base),
    c = roles(base)[state.mode]
  const values = {
    ...info,
    corners: 1,
    leading: 1.5,
    messagePad: 12,
    messageWidth: 85,
    weight: 400,
    codeSize: 13,
    composerCorners: info.corners.card,
    rowCorners: info.corners.control,
    tint: c.canvas,
    accent: c.accent,
    cardCorners: info.corners.card,
    buttonCorners: info.corners.button,
    controlCorners: info.corners.control,
  }
  all('#tabs button').forEach((b) => pressed(b, b.textContent === tab))
  const part = (k, l) =>
    `<label class="part">${l}<select data-part="${k}">${opt('', 'Original') + sets[k].map((p, i) => opt(p.id, p.name || (p.feel ? p.feel + ' · ' + p.ms + 'ms' : p.kind + ' · ' + p.r[0] + 'px') + ' · ' + name(p.id), sets[k].find((b) => b.all.includes(state.parts[k]))?.id)).join('')}</select></label>`
  const scene = sets.scene.find((b) => b.all.includes(state.parts.scene || state.id))
  const label = `<label class="caption">Name<input id="advName" maxlength="48" value="${esc(state.options.name || '')}" placeholder="${esc(name(state.id))}"></label>`
  if (tab === 'Layers') el.innerHTML = layerPanel()
  else if (tab === 'CSS') el.innerHTML = codePanel()
  else
    el.innerHTML =
      (tab === 'Design'
        ? label +
          `<h3>Mix parts</h3><label class="part">Palette<select id="palette">${kit.palettes.map((p) => opt(p.id, p.name, state.id)).join('')}</select></label><div class="back">${scene.id === 't3-plain' ? '<div class="blank">Aa</div>' : '<img alt="" src="scenes/' + scene.id + '-' + state.mode + '.webp">'}${part('scene', 'Backdrop')}</div>
 ${state.parts.scene ? '<label class="field boolean">Keep drawing colours<input id="own" type="checkbox" ' + (state.own ? 'checked' : '') + '></label>' : ''}
 ${part('form', 'Shape') + part('feel', 'Motion')}
 <label class="part">Preset<select id="preset">${
   opt('', 'Apply…') +
   Object.entries(PRESETS)
     .filter(([id]) => id !== 'shipped')
     .map(([v, p]) => opt(v, p.label))
     .join('')
 }</select></label>`
        : '') +
      sections[tab]
        .map(
          ([label, fields]) =>
            '<h3>' +
            label +
            '</h3>' +
            fields
              .split(' ')
              .map((k) =>
                k === 'colors'
                  ? '<details><summary>Replace matching colours</summary><small>Recolour all roles and artwork that use the same value.</small>' +
                    field(k, values) +
                    '</details>'
                  : field(k, values),
              )
              .join(''),
        )
        .join('') +
      (tab === 'Type'
        ? '<datalist id="fonts">' +
          Object.keys(FONTS)
            .map((f) => opt(f, f))
            .join('') +
          '</datalist>'
        : '')
  if (tab === 'Colour')
    el.insertAdjacentHTML(
      'afterbegin',
      paletteChooser() +
        roleBrowser() +
        '<details id="colourTools"><summary>Palette and lighting</summary></details>',
    )
  if (tab === 'Colour') {
    const group = $('#colourTools')
    while (group.nextElementSibling) group.append(group.nextElementSibling)
    $('.inks').before(group)
    drawRoles()
  }
  el.scrollTop = top
  syncRole()
}
$('#controls').oninput = (e) => {
  const x = e.target,
    k = x.dataset.option
  if (ruleInput(x) || tokenInput(x) || layerInput(x)) return
  if (x.id === 'advName') {
    setTitle(x.value)
    return
  }
  if (x.id === 'snippets' && x.value) {
    const area = $('#cssEditor')
    area.value += (area.value ? '\n\n' : '') + examples[x.value]
    x.value = ''
    last = ''
    area.dispatchEvent(new Event('input', { bubbles: true }))
    area.focus()
    area.scrollTop = area.scrollHeight
    return
  }
  if (!k) return
  remember(x.type === 'checkbox' ? '' : k)
  const o = OPTIONS[k],
    v = x.type === 'checkbox' ? x.checked : x.type === 'range' ? +x.value : x.value
  if (v === '') delete state.options[k]
  else state.options[k] = v
  const undo = x.closest('.setting')?.querySelector('[data-unset]')
  if (undo) undo.disabled = v === ''
  if (o.kind === 'number') x.previousElementSibling.textContent = v + o.unit
  if (o.kind === 'color') x.previousElementSibling.textContent = v
  update()
}
$('#controls').onclick = (e) => {
  const b = e.target.closest('button')
  if (!b) return
  const d = b.dataset
  if (d.clear) {
    applyRole(d.clear, null)
    drawRoles()
  }
  if (d.unset) {
    remember()
    delete state.options[d.unset]
    render()
  }
  if (d.variant) $('#' + d.variant).click()
  if (d.fill) {
    if (d.fill === 'Image') $('#picture').click()
    else newLayer(d.fill)
  }
  if (d.layerAction) actLayer(b)
  if (b.id === 'ruleAdd') addRule()
  if (b.id === 'viewFile') showCode()
}
$('#controls').onchange = (e) => {
  const x = e.target,
    k = x.dataset.part
  if (x.dataset.hex) {
    x.value = x.nextElementSibling.value
    x.removeAttribute('aria-invalid')
    last = ''
    return
  }
  if (x.id === 'picture') {
    picture(x.files[0])
    x.value = ''
    return
  }
  if (x.closest('.ink')) {
    last = ''
    x.value = roles(out)[state.mode][x.closest('.ink').dataset.role]
    x.removeAttribute('aria-invalid')
    return
  }
  if (x.id === 'palette') {
    remember()
    for (const part of keys) {
      const use = state.parts[part] || state.id
      if (use === x.value) delete state.parts[part]
      else state.parts[part] = use
    }
    state.id = x.value
    render()
    return
  }
  if (!k && !['preset', 'own'].includes(x.id)) {
    last = ''
    return
  }
  remember()
  if (k) {
    if (x.value) state.parts[k] = x.value
    else delete state.parts[k]
  } else if (x.id === 'own') state.own = x.checked
  else if (x.value) state.options = { ...state.options, ...PRESETS[x.value].options }
  render()
}
function show(html) {
  $('#toast').textContent = $('#dialogStatus').textContent = ''
  $('#dialogBody').innerHTML = html
  modal.setAttribute('aria-label', $('#dialogBody h1')?.textContent || 'Studio')
  modal.showModal()
  modal.scrollTop = 0
}
async function copy(text) {
  try {
    await navigator.clipboard.writeText(text)
    notify('Copied')
    return true
  } catch {
    window.prompt('Copy this text', text)
    return false
  }
}
function getTheme() {
  const { id, parts, own, options } = state,
    mixed = keys.some((k) => parts[k]),
    modified = Object.keys(changed(options)).length > 0
  const file = modified || mixed ? customId(mixed ? mixId(id, parts) : id, options, mixed) : id
  const mobile = phone.matches
  show(`<h1>${mobile ? 'Export & share' : 'Get theme'}</h1>
 <p>${mobile ? 'Send the JSON file to your computer to install both light and dark modes.' : 'One JSON file includes light and dark modes.'}</p>
 <label>Theme name<input id="exportName" maxlength="48" value="${esc(out.name)}"></label>
 <button class="primary" id="save">${icon('download')}Download JSON</button>
 ${mobile && navigator.share ? '<button id="sendFile">' + icon('share') + 'Share theme file</button>' : ''}
 <button id="copyLink">${icon('share')}Copy Studio link</button>
 ${options.css || stack().some((l) => l.kind === 'Image') ? '<p>Links omit local images and custom CSS. Download the JSON to keep both.</p>' : ''}
 ${mobile ? '<p>Copy a Studio link to keep editing on another device.</p>' : ''}
 <p class="guideText">In T3 Code on desktop, open <b>Settings → Appearance → Add theme</b> and choose the file.</p>
 <details><summary>Install from a terminal</summary><textarea readonly id="cmd" aria-label="Installation command"></textarea><button id="copyCmd">Copy command</button><p>T3 Code reads up to 32 theme files.</p></details>`)
  $('#copyLink').onclick = async () => {
    const url = new URL(location.href)
    const [slug, query] = hash().slice(1).split('?')
    const params = new URLSearchParams(query)
    if ($('#exportName').value.trim() !== out.name) params.set('name', $('#exportName').value.trim())
    url.hash = slug + '?' + params
    if (await copy(url.href)) $('#copyLink').innerHTML = icon('check') + 'Link copied'
  }
  const settings = () =>
    $('#exportName').value.trim() === out.name ? options : { ...options, name: $('#exportName').value.trim() }
  const refresh = () => {
    const valid = !!$('#exportName').value.trim()
    if ($('#sendFile')) $('#sendFile').disabled = !valid
    $('#copyLink').disabled = $('#save').disabled = $('#copyCmd').disabled = !valid
    $('#copyLink').innerHTML = icon('share') + 'Copy Studio link'
    $('#cmd').value = valid ? command(id, settings(), { remote: true, parts, own }) : ''
  }
  $('#exportName').oninput = refresh
  refresh()
  function themeFile() {
    const opts = settings()
    const filename = (opts === options ? file : customId(id, opts)) + '.json'
    return new File([JSON.stringify(customize(base, opts), null, 2) + '\n'], filename, { type: 'application/json' })
  }
  if ($('#sendFile')) {
    if (!navigator.canShare?.({ files: [themeFile()] })) $('#sendFile').remove()
    else
      $('#sendFile').onclick = async () => {
        try {
          await navigator.share({ files: [themeFile()] })
        } catch (e) {
          if (e.name !== 'AbortError') notify('Could not share the file. Download the JSON instead.')
        }
      }
  }
  $('#save').onclick = () => {
    const data = themeFile()
    const a = document.createElement('a')
    a.download = data.name
    a.href = URL.createObjectURL(data)
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 3000)
    modal.close()
  }
  $('#copyCmd').onclick = () => copy($('#cmd').value)
}
function toggleCompare() {
  const active = $('#screen').classList.toggle('compare')
  pressed($('#compare'), active)
  if (active) preview('#before', original)
  else $('#before').replaceChildren()
}
const actions = {
  close: () => modal.close(),
  download: getTheme,
  share: async () => {
    if ((await copy(location.href)) && (state.options.css || stack().some((l) => l.kind === 'Image')))
      notify('Link excludes local CSS and images. Share JSON for the complete theme.')
  },
  reset: () => {
    remember()
    state.options = phone.matches && making ? { name: state.options.name || name(state.id) } : {}
    state.parts = {}
    state.own = false
    render()
  },
  left: () => cycle(-1),
  right: () => cycle(1),
  shuffle: () => {
    if (making) {
      if (phone.matches) return randomProject()
      generate()
      return
    }
    const others = items.filter((t) => t.id !== state.id)
    if (others.length) select(others[Math.floor(Math.random() * others.length)].id)
    else notify('Try a broader filter')
  },
  undo: () => historyMove(past, future),
  redo: () => historyMove(future, past),
  expand: focusView,
  compare: toggleCompare,
  library: () => (phone.matches ? discover() : openPanel('library')),
  edit: () => openPanel('edit'),
  closePanel: closePanels,
  closeLib: closePanels,
  heart: () => {
    const id = state.id
    saved = saved.includes(id) ? saved.filter((x) => x !== id) : [...saved, id]
    try {
      localStorage.t3ThemesSaved = JSON.stringify(saved)
    } catch {
      notify('Saved for this session only')
    }
    pressed($('#heart'), saved.includes(id))
    list()
    notify(saved.includes(id) ? 'Added to favourites' : 'Removed from favourites')
  },
  help: () => {
    if (phone.matches) {
      show(`<h1>Studio guide</h1>
      <p><b>Discover</b> themes by swiping the preview. Tap Discover again to search the library. Tap the heart to keep a favourite.</p>
      <p><b>Customize this theme</b> edits a copy. Use Create to start from scratch. Tap a tool to edit, the up arrow for more space or the expand icon for a full preview.</p>
      <p><b>My themes</b> keeps drafts and favourites in this browser. Download a project file to back up your work.</p>
      <p><b>Export</b> lets you share a link or download a theme for T3 Code on desktop.</p>`)
      return
    }
    show(
      '<h1>Studio guide</h1><p>Use Presets to mix artwork, edge lights, animation and finishes. Select a chip in Your mix to fine-tune it. Use Create to generate a palette, choose a backdrop and name your theme. Choose Quick edits for quick decisions or Advanced for independent colours, layers, typography, motion and CSS. Switch at any time to keep editing the same theme. Save stores a version under My themes in this browser.</p><p>Choose a base in Library. Use the arrows or swipe the preview on a phone to browse all themes. Searches and filters narrow the selection. The editor keeps your adjustments as you switch themes. Compare splits the preview between the original and your version. Drag the divider to reveal either side.</p><p>Hearts save base themes on this device. Copy a link to keep a mix. Links leave out custom CSS and local images. Use Get theme to include them in the JSON. My themes can export an editable project to use on another device.</p><p><kbd>/</kbd> Search · <kbd>← →</kbd> Previous / next theme · <kbd>F</kbd> Focus · <kbd>C</kbd> Compare · <kbd>⌘ / Ctrl Z</kbd> Undo</p><p>Previews use a mock T3 Code window. Text, code and terminal ratios use the foreground and background colours before artwork.</p><a href="https://github.com/mako-code/t3code-themes" target="_blank" rel="noopener">Repository and installation guide ↗</a>',
    )
  },
}
for (let [id, fn] of Object.entries(actions)) $('#' + id).onclick = fn
for (let m of ['light', 'dark'])
  $('#' + m).onclick = () => {
    manualMode = true
    state.mode = m
    render()
  }
$('#frame').onchange = (e) => {
  state.frame = e.target.value
  render()
}
$('#divider').oninput = (e) => $('#screen').style.setProperty('--split', e.target.value + '%')
$('#query').oninput = () => {
  list()
  $('#rows').scrollTop = 0
}
$('#query').onkeydown = (e) => {
  if (e.key === 'Enter' && items.length) {
    select(items[0].id)
    closePanels()
    $('#query').blur()
  }
}
$('#family').onchange = $('#query').oninput
document.addEventListener('click', (e) => {
  const hit = e.target.closest('[data-theme]')
  if (hit) {
    select(hit.dataset.theme)
    if (hit.closest('#rows') && phone.matches) closePanels()
  }
  if (e.target.matches('#tabs button')) {
    tab = e.target.textContent
    controls()
    $('#controls').scrollTop = 0
  }
  const filterButton = e.target.closest('#filters button')
  if (filterButton) {
    filter = filterButton.dataset.filter
    $('#family').value = ''
    list()
    $('#rows').scrollTop = 0
  }
})
document.addEventListener('keydown', (e) => {
  if (modal.open) return
  if (e.key === 'Escape' && document.body.classList.contains('expanded')) {
    setExpanded(false)
    return
  }
  if (e.key === 'Escape' && mixing && !document.body.classList.contains('focus')) {
    toggleMix(false)
    return
  }
  if (e.key === 'Escape') {
    if (document.body.classList.contains('focus')) actions.expand()
    else if (
      phone.matches &&
      making &&
      (document.body.dataset.panel === 'library' || document.body.dataset.tool !== 'home')
    )
      editorTool()
    else closePanels()
    return
  }
  if (e.target.matches('input,select,textarea')) return
  if (e.ctrlKey || e.metaKey) {
    if (e.key.toLowerCase() === 'z') {
      e.preventDefault()
      e.shiftKey ? actions.redo() : actions.undo()
    }
    return
  }
  if (e.key === '/') {
    e.preventDefault()
    if (phone.matches && mixing) showMixSettings(false)
    if (mixing) {
      $('#mixSearch').focus()
      return
    }
    if (document.body.classList.contains('focus')) actions.expand()
    if (document.body.dataset.panel !== 'library') openPanel('library')
    $(artOpen ? '#findArt' : '#query').focus()
  }
  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
    e.preventDefault()
    cycle(e.key === 'ArrowRight' ? 1 : -1)
  }
  if (e.key === 'f') actions.expand()
  if (e.key === 'c' && ready) toggleCompare()
})

// The guided editor and the detailed inspector both edit the export state.
const seeds = ['#f18158', '#d95878', '#bc81ef', '#737cdb', '#388aba', '#1b9d92', '#80aa53', '#d7972e']
const styles = [
  ['Quiet', 'coal-dust', 'Subdued surfaces'],
  ['Crisp', 'ultramarine', 'Sharp contrast'],
  ['Warm', 'apricot-jam', 'Soft paper tones'],
  ['Deep', 'plunge', 'Rich shadows'],
]
const scenes = [
  'plain',
  'alpenglow',
  'moon-jelly',
  'torii',
  'ginkgo',
  'canopy',
  'pixel-overworld',
  'chromatic',
  'wind-country',
  'hanami',
  'longplay',
  'sea-turtle',
].map((x) => 't3-' + x)
let making = false,
  sceneQuery = '',
  drafts = []
function readDrafts() {
  try {
    return JSON.parse(localStorage.t3Drafts || '[]').filter((d) => d.state && Object.hasOwn(byId, d.state.id))
  } catch {
    return drafts
  }
}
drafts = readDrafts()
const makeNav = `<nav class="workspace" aria-label="Workspace">${btn('browse', 'Browse', 'library', 'Browse') + btn('create', 'Create', 'plus', 'Create') + btn('presets', 'Presets', 'layers', 'Presets') + btn('drafts', 'My themes', 'folder', 'My themes')}</nav>`
$('.brand').insertAdjacentHTML('afterend', makeNav)
$('.mobile').insertAdjacentHTML(
  'afterbegin',
  btn('createSmall', 'Create', 'plus', 'Create') +
    btn('presetsSmall', 'Presets', 'layers', 'Presets') +
    btn('draftsSmall', 'My themes', 'folder', 'My themes'),
)
$('#panel').insertAdjacentHTML(
  'afterend',
  '<aside id="builder"><h2><span id="desktopTitle">Create a theme</span><button id="toolBack" aria-label="All editing tools" hidden>' +
    icon('left') +
    '</button><span id="toolTitle">Create</span><small role="status" id="draftStatus"></small><button id="closeBuild" aria-label="Close controls">' +
    icon('close') +
    '</button></h2><div id="maker"></div></aside>',
)
$('#collection').insertAdjacentHTML(
  'afterend',
  '<aside id="gallery"><h2>Backdrops <small>' +
    kit.backdrops.length +
    '</small><button id="closeArt" aria-label="Close backdrops">' +
    icon('close') +
    '</button></h2><label class="search">' +
    icon('search') +
    '<input id="findArt" placeholder="Find a backdrop" type="search" aria-label="Search backdrops"></label><div id="art"></div></aside>',
)
$('#gallery h2').insertAdjacentHTML('afterbegin', btn('backThemes', 'Back to themes', 'left'))
$('#backThemes').onclick = () => (phone.matches && making ? editorTool() : libraryView(false))
$('#closeLib').insertAdjacentHTML(
  'beforebegin',
  '<button id="browseArt" title="Browse backdrops">Backdrops ' + icon('right') + '</button>',
)
$('#browseArt').onclick = () => libraryView(true)
const depthSwitch = document.createElement('div')
depthSwitch.className = 'seg'
depthSwitch.id = 'depth'
depthSwitch.setAttribute('role', 'group')
depthSwitch.setAttribute('aria-label', 'Editor mode')
depthSwitch.innerHTML = '<button id="simple">Quick edits</button><button id="advanced">Advanced</button>'
const shared = [depthSwitch, $('#maker'), $('#tabs'), $('#controls'), $('#stats')]
function setDepth(value) {
  depth = value
  document.body.classList.toggle('detailed', value === 'advanced')
  for (const v of ['simple', 'advanced']) pressed($('#' + v), v === value)
  $('#tune').innerHTML =
    (phone.matches ? 'Edit theme' : value === 'simple' ? 'Advanced controls' : 'Quick edits') + ' ' + icon('right')
}
function switchDepth(v) {
  if (v === depth) return
  setDepth(v)
  last = ''
  controls()
  guide()
  update()
  enter($(v === 'simple' ? '#maker' : '#controls'), 0, 12)
}
depthSwitch.onclick = (e) => {
  const b = e.target.closest('button')
  if (b) switchDepth(b.id)
}
// A mobile project keeps its own draft while Discover stays on the original theme.
const newDraftId = () => crypto.getRandomValues(new Uint32Array(4)).join('-')
let draftId = null,
  returnTo = null,
  pendingDraft,
  saveTimer
const toolLabels = { home: 'Create', colours: 'Colours', type: 'Typography', look: 'Appearance', advanced: 'Advanced' }
function draftStatus(text) {
  $('#draftStatus').textContent = text
}
function flushDraft() {
  clearTimeout(saveTimer)
  if (!pendingDraft) return true
  const draft = pendingDraft
  // Other Studio tabs may have saved versions while this one was open.
  const next = [draft, ...readDrafts().filter((d) => d.id !== draft.id)]
  if (!persist(next)) {
    draftStatus('Unsaved')
    return false
  }
  pendingDraft = null
  draftStatus('Saved locally')
  return true
}
function scheduleDraft() {
  if (!draftId || !ready || !making) return
  const colors = roles(out)[state.mode]
  pendingDraft = {
    id: draftId,
    title: state.options.name || name(state.id),
    depth,
    time: Date.now(),
    state: structuredClone(state),
    colors: ['canvas', 'surfaceRaised', 'accent', 'text'].map((k) => colors[k]),
  }
  clearTimeout(saveTimer)
  draftStatus('Saving…')
  saveTimer = setTimeout(flushDraft, 350)
}
window.addEventListener('pagehide', flushDraft)
document.addEventListener('visibilitychange', () => {
  if (document.hidden) flushDraft()
})
function leaveDraft() {
  if (!flushDraft() && !confirm('This draft could not be saved. Leave it and lose unsaved changes?')) return false
  pendingDraft = null
  draftId = null
  return true
}
function syncNavigation() {
  if (!phone.matches) return
  pressed($('#library'), !making && !mixing)
  pressed($('#createSmall'), making || mixing)
  const resume = making && !mixing && !document.body.dataset.panel
  $('#createSmall span').textContent = resume ? 'Edit theme' : 'Create'
  $('#createSmall').setAttribute('aria-label', resume ? 'Edit theme' : 'Create')
  $('#library').setAttribute('aria-label', making || mixing ? 'Discover' : 'Discover themes')
}
function editorTool(tool = 'home') {
  if (mixing) toggleMix(false)
  const expanded = document.body.classList.contains('expanded')
  if (document.body.dataset.panel !== 'edit') openPanel('edit')
  setExpanded(expanded)
  document.body.dataset.tool = tool
  $('#toolTitle').textContent = toolLabels[tool]
  $('#toolBack').hidden = tool === 'home'
  $('#builder').scrollTop = $('#maker').scrollTop = 0
  switchDepth(tool === 'advanced' ? 'advanced' : 'simple')
  syncNavigation()
}
function startEditing(project) {
  if (!ready || !leaveDraft()) return
  if (!making) returnTo = structuredClone(state)
  // Undo stays inside the project. Discover restores the original separately.
  past = []
  future = []
  last = ''
  if (mixing) toggleMix(false)
  if (project) state = structuredClone(project.state)
  state.options.name ||= name(state.id)
  depth = project?.depth || 'simple'
  draftId = project?.id || newDraftId()
  mode(true)
  editorTool(depth === 'advanced' ? 'advanced' : 'home')
  render()
}
function blankProject() {
  startEditing({
    state: {
      id: 't3-plain',
      mode: state.mode,
      frame: 'draft',
      parts: {},
      own: false,
      options: { name: 'Untitled theme' },
    },
  })
}
function chooseStart() {
  show(`<h1>Create a theme</h1>
    <p>Start with the theme on screen or a plain canvas. Your edits save automatically in this browser.</p>
    <button class="startChoice" id="useCurrent"><img alt="" src="${thumbnail(state.id)}"><span>Customize ${esc(state.options.name || name(state.id))}</span>${icon('right')}</button>
    <button class="startChoice" id="newProject"><i>${icon('plus')}</i>Start from scratch${icon('right')}</button>
    <button class="startChoice" id="randomProject"><i>${icon('shuffle')}</i>Surprise me${icon('right')}</button>`)
  $('#useCurrent').onclick = () => {
    modal.close()
    startEditing()
  }
  $('#newProject').onclick = () => {
    modal.close()
    blankProject()
  }
  $('#randomProject').onclick = () => {
    modal.close()
    randomProject()
  }
}
function randomProject() {
  if (!ready || !leaveDraft()) return
  if (!making) returnTo = structuredClone(state)
  draftId = newDraftId()
  depth = 'simple'
  generate()
  past = []
  editorTool()
}
function discover() {
  if (making || mixing) {
    if (!leaveDraft()) return
    const id = state.id
    mode(false)
    state = returnTo || { id, mode: state.mode, frame: 'draft', options: {}, parts: {}, own: false }
    returnTo = null
    past = []
    future = []
    last = ''
    render()
  } else {
    artOpen = false
    openPanel('library')
  }
  syncNavigation()
}
function editorHome() {
  const scene = artFor.get(state.parts.scene || state.id)
  const tile = (key, label, art) => `<button data-tool="${key}"><span>${art}</span>${label}</button>`
  return `<div id="toolGrid">
    ${tile('colours', 'Colours', '<i class="swatchBook"><i></i><i></i><i></i></i>')}
    ${tile('background', 'Background', scene && scene.id !== 't3-plain' ? '<img alt="" src="scenes/' + scene.id + '-' + state.mode + '.webp">' : icon('image'))}
    ${tile('type', 'Typography', '<b>Aa</b>')}
    ${tile('look', 'Appearance', icon('sun'))}
    ${tile('effects', 'Effects', icon('sparkle'))}
    ${tile('advanced', 'Advanced', icon('edit'))}
  </div>`
}
function openTool(key) {
  if (key === 'background') {
    sceneQuery = $('#findArt').value = ''
    artOpen = true
    openPanel('library')
    $('#art').scrollTop = 0
  } else if (key === 'effects') toggleMix(true)
  else {
    if (key === 'type' && state.frame === 'draft') {
      state.frame = $('#frame').value = 'resting'
      update()
    }
    editorTool(key)
  }
}

function setTitle(text) {
  remember('name')
  const v = text.trim()
  if (v) state.options.name = v
  else delete state.options.name
  $('#title h1').textContent = v || name(state.id)
  document.title = (v || name(state.id)) + ' · T3 Theme Studio'
  update()
}
const roll = (xs) => xs[Math.floor(Math.random() * xs.length)]
function harmony(hex, deg) {
  const [r, g, b] = hex
      .slice(1)
      .match(/../g)
      .map((x) => parseInt(x, 16) / 255),
    max = Math.max(r, g, b),
    delta = max - Math.min(r, g, b)
  if (delta < 0.025) return hex
  const hue = (max === r ? (g - b) / delta : max === g ? 2 + (b - r) / delta : 4 + (r - g) / delta) * 60 + deg
  return (
    '#' +
    [0, 8, 4]
      .map((n) => {
        const k = (n + hue / 30 + 24) % 12
        return Math.round(255 * (0.57 - 0.29 * Math.max(-1, Math.min(k - 3, 9 - k, 1))))
          .toString(16)
          .padStart(2, '0')
      })
      .join('')
  )
}
function useSeed(hex, turn) {
  Object.assign(state.options, { accent: hex, accent2: harmony(hex, turn), tint: hex })
}
function mode(on) {
  if (mixing && base) toggleMix(false)
  if (document.body.classList.contains('focus')) focusView()
  const switched = making !== on
  making = on
  pressed($('#browse'), !on)
  artOpen = on
  document.body.classList.toggle('artOpen', on)
  document.body.classList.toggle('creating', on)
  closePanels()
  pressed($('#create'), on)
  $('#shuffle').title = on ? 'Generate another combination' : 'Random theme'
  $('#shuffle').setAttribute('aria-label', $('#shuffle').title)
  const dock = $(on ? '#builder' : '#panel')
  dock.append(...shared)
  dock.querySelector('h2').insertBefore($('#reset'), dock.querySelector('.sheetSize'))
  setDepth(depth)
  if (!on) $('#art').replaceChildren()
  if (switched) shiftMode(on)
}
function generate(first = false) {
  remember()
  const id = 't3-' + roll(styles)[1],
    scene = first ? 't3-moon-jelly' : roll(scenes)
  const title =
    roll(['Velvet', 'Wild', 'Still', 'Northern', 'Blue', 'Silver', 'Summer', 'Soft', 'Quiet']) +
    ' ' +
    roll(['Tide', 'Sky', 'Orchid', 'Lake', 'Bloom', 'Hour', 'Light', 'Reef', 'Mist'])
  state = {
    id,
    mode: state.mode,
    frame: scene === 't3-plain' ? 'program' : 'draft',
    parts: { scene },
    own: false,
    options: {
      name: first ? 'Blue Lagoon' : title,
      corners: first ? 1 : roll([0, 1, 1.6]),
      font: first ? 'system' : roll(['system', 'serif', 'mono']),
    },
  }
  if (first) state.id = 't3-plunge'
  useSeed(first ? '#388aba' : roll(seeds), first ? 48 : roll([40, 65, 155, 205, 315]))
  if (first) {
    depth = 'simple'
    tab = 'Design'
  }
  mode(true)
  render()
}
function showArt() {
  const q = sceneQuery.trim().toLowerCase(),
    chosen = artFor.get(state.parts.scene || state.id).id,
    grid = $('#art'),
    key = state.mode + ':' + q
  // Keep the same buttons, focus and scroll position while previewing backdrops.
  if (grid.hasChildNodes() && grid.dataset.view === key) {
    const previous = grid.querySelector('[aria-pressed=true]')
    const next = grid.querySelector('[data-scene="' + chosen + '"]')
    if (previous !== next) {
      if (previous) pressed(previous, false)
      if (next) pressed(next, true)
    }
    return
  }
  grid.dataset.view = key
  const sorted = [...sets.scene].sort(
    (a, b) =>
      (scenes.includes(a.id) ? scenes.indexOf(a.id) : 999) - (scenes.includes(b.id) ? scenes.indexOf(b.id) : 999),
  )
  const matches = sorted.filter((s) =>
    (s.name + ' ' + s.group + ' ' + s.about + (s.id === 't3-plain' ? ' none blank' : ''))
      .toLowerCase()
      .includes(q),
  )
  $('#gallery h2 small').textContent = matches.length
  grid.innerHTML =
    matches
      .map(
        (s) =>
          `<button data-scene="${s.id}" aria-pressed="${s.id === chosen}">${s.id === 't3-plain' ? '<div class="plain">∅</div>' : '<img loading="lazy" alt="" src="scenes/' + s.id + '-' + state.mode + '.webp">'}<span>${s.id === 't3-plain' ? 'None' : esc(s.name)}</span></button>`,
      )
      .join('') || '<p>No backdrops found.</p>'
}
$('#findArt').oninput = (e) => {
  sceneQuery = e.target.value
  showArt()
  $('#art').scrollTop = 0
}
function setScene(id) {
  const frame = id === 't3-plain' ? 'program' : 'draft'
  if (state.parts.scene === id && state.frame === frame) return
  remember()
  state.parts.scene = id
  state.frame = frame
  render()
}
$('#art').onclick = (e) => {
  const hit = e.target.closest('[data-scene]')
  if (!hit) return
  if (document.body.classList.contains('expanded')) {
    setExpanded(false)
    hit.scrollIntoView({ block: 'nearest' })
  }
  setScene(hit.dataset.scene)
}
function swatches() {
  const c = roles(out)[state.mode]
  return ['canvas', 'surfaceRaised', 'accent', 'text']
    .map(
      (k) =>
        '<button title="Copy ' +
        k +
        ' colour" aria-label="Copy ' +
        k +
        ' ' +
        c[k] +
        '" data-copy="' +
        c[k] +
        '" style="background:' +
        c[k] +
        ';color:' +
        (contrast(parseColor(c[k]), [255, 255, 255]) > 4.5 ? 'white' : 'black') +
        '">' +
        c[k].slice(0, 7) +
        '</button>',
    )
    .join('')
}
$('#colourLine').onclick = (e) => {
  if (e.target.dataset.copy) copy(e.target.dataset.copy)
}
$('#tones').onclick = () => {
  if (!ready) return
  const c = roles(out)[state.mode]
  const colours = [
    ['Canvas', 'canvas'],
    ['Surface', 'surfaceRaised'],
    ['Accent', 'accent'],
    ['Text', 'text'],
  ]
  show(`<h1>Theme colours</h1><p>${esc(state.options.name || name(state.id))} · ${state.mode} mode</p>
 <div id="copyPalette">${colours.map(([label, key]) => `<button data-copy="${c[key]}" title="Copy ${c[key]}"><i style="background:${c[key]}"></i>${label}<code>${c[key]}</code></button>`).join('')}</div>
 <button class="primary" id="editColours">${icon('edit')}Edit colours</button>`)
  $('#copyPalette').onclick = (e) => {
    const b = e.target.closest('button')
    if (b) copy(b.dataset.copy)
  }
  $('#editColours').onclick = () => {
    modal.close()
    if (mixing) toggleMix(false)
    tab = 'Colour'
    setDepth('advanced')
    controls()
    $('#controls').scrollTop = 0
    if (innerWidth <= 1100 && document.body.dataset.panel !== 'edit') openPanel('edit')
  }
}
function paintGuide() {
  const c = roles(out)[state.mode]
  $('#colourLine').innerHTML = swatches()
  $('#tones').innerHTML = ['canvas', 'surfaceRaised', 'accent', 'text']
    .map((k) => '<i style="background:' + c[k] + '"></i>')
    .join('')
  const ratio = contrast(parseColor(c.text), parseColor(c.canvas))
  $('#second').value = state.options.accent2 || baseSecond || c.accent.slice(0, 7)
  if (document.activeElement !== $('#secondHex')) $('#secondHex').value = $('#second').value
  $('#legible').textContent = ratio.toFixed(1) + ':1 · ' + (ratio < 4.5 ? 'Check text contrast' : 'Text contrast')
  if ($('#toolGrid')) {
    const colors = [c.accent, c.text, c.surfaceRaised]
    all('#toolGrid .swatchBook i').forEach((el, i) => (el.style.background = colors[i]))
  }
  if (making)
    $('#about').textContent =
      name(state.id) +
      ' palette · ' +
      (state.parts.scene === 't3-plain' ? 'No backdrop' : name(state.parts.scene || state.id) + ' backdrop')
}
function guide() {
  if (artOpen && (!phone.matches || document.body.dataset.panel === 'library')) showArt()
  const o = state.options,
    el = $('#maker'),
    top = el.scrollTop
  const choice = (key, values, selected) =>
    `<div class="seg">${values.map(([value, label]) => `<button data-set="${key}" data-pick="${value}" aria-pressed="${value === selected}">${label}</button>`).join('')}</div>`
  const scene = artFor.get(state.parts.scene || state.id)
  const seed = o.accent || roles(base)[state.mode].accent.slice(0, 7)
  const mobile = making && phone.matches
  const extraChoices = (title, key, values, fallback) =>
    mobile ? '<h3>' + title + '</h3>' + choice(key, values, o[key] ?? fallback) : ''
  el.innerHTML = `<div class="guideHome"><label class="caption">Name<input id="projectName" maxlength="48" value="${esc(o.name || '')}" placeholder="${esc(name(state.id))}"></label>
 ${mobile ? editorHome() : ''}</div>
 <div class="guideColours">
 ${making ? `<h3>Starting palette</h3><div id="styles">${styles.map(([label, slug, desc]) => `<button data-style="t3-${slug}" title="${desc}" aria-pressed="${state.id === 't3-' + slug}"><span class="sample">${chips('t3-' + slug, state.mode)}</span>${label}</button>`).join('')}</div>` : ''}
 <h3 class="accentHead">Accent colour</h3><div id="seeds">${seeds.map((s) => `<button data-seed="${s}" aria-label="Use ${s}" aria-pressed="${s === seed}" style="--seed:${s}"></button>`).join('')}</div>
 ${mobile ? '<div class="pickerRow"><label for="customSeed">Main</label>' : ''}
 <div class="hex"><input id="customSeed" type="color" aria-label="Pick an accent" value="${seed}"><input id="hexSeed" aria-label="Accent hex" maxlength="7" spellcheck="false" value="${seed}">${mobile ? '' : '<button id="pair">New pairing</button>'}</div>
 <div class="field color"><label for="second">${mobile ? 'Second' : 'Second accent'}</label><input id="secondHex" aria-label="Second accent hex" maxlength="7" spellcheck="false"><input id="second" type="color"></div>
 ${mobile ? '<button id="pair">New pairing</button></div><button id="showHex" aria-expanded="false">Edit hex codes</button>' : ''}
 </div><div class="guideBackground"><h3>Backdrop</h3>
 <button id="chooseArt">${scene.id === 't3-plain' ? '<span class="plain">∅</span>' : '<img alt="" src="scenes/' + scene.id + '-' + state.mode + '.webp">'}<span>${scene.id === 't3-plain' ? 'None' : esc(scene.name)}</span>${icon('right')}</button>
 </div><div class="guideType"><h3>Typeface</h3>${choice(
   'font',
   [
     ['system', 'System'],
     ['serif', 'Serif'],
     ['mono', 'Mono'],
   ],
   o.font || 'system',
 )}
 ${extraChoices(
   'Reading size',
   'textSize',
   [
     [0.9, 'Small'],
     [1, 'Default'],
     [1.2, 'Large'],
   ],
   1,
 )}
 </div><div class="guideLook"><h3>Corners</h3>${choice(
   'corners',
   [
     [0, 'Square'],
     [1, 'Soft'],
     [1.6, 'Round'],
   ],
   o.corners ?? 1,
 )}
 ${extraChoices(
   'Shadows',
   'shadows',
   [
     [0, 'Flat'],
     [1, 'Soft'],
     [2, 'Deep'],
   ],
   1,
 )}
 ${mobile ? '<label class="field boolean">Frosted glass<input id="frosted" type="checkbox" ' + (o.glass ? 'checked' : '') + '></label>' : ''}
 <label class="field boolean">Motion<input id="animate" type="checkbox" ${o.motion === false ? '' : 'checked'}></label>
 </div>${making && !mobile ? '<button class="primary" id="surprise">' + icon('shuffle') + ' Generate another</button>' : ''}`
  el.scrollTop = top
  $('#projectName').oninput = (e) => setTitle(e.target.value)
  $('#second').oninput = (e) => {
    remember('second')
    o.accent2 = e.target.value
    update()
  }
  if ($('#frosted'))
    $('#frosted').onchange = (e) => {
      remember()
      o.glass = e.target.checked
      update()
    }
  $('#animate').onchange = (e) => {
    remember()
    o.motion = e.target.checked
    update()
  }
  $('#customSeed').oninput = (e) => {
    remember('seed')
    useSeed(e.target.value, 55)
    $('#hexSeed').value = e.target.value
    all('[data-seed]').forEach((x) => pressed(x, x.dataset.seed === e.target.value))
    update()
  }
  for (const [text, picker] of [
    ['#hexSeed', '#customSeed'],
    ['#secondHex', '#second'],
  ])
    $(text).oninput = (e) => {
      const v = e.target.value.replace(/^#/, '')
      if (!/^[a-f0-9]{6}$/i.test(v)) {
        e.target.setAttribute('aria-invalid', 'true')
        return
      }
      e.target.removeAttribute('aria-invalid')
      $(picker).value = '#' + v
      $(picker).dispatchEvent(new Event('input'))
    }
  el.onchange = (e) => {
    last = ''
    if (e.target.matches('#hexSeed,#secondHex')) {
      e.target.removeAttribute('aria-invalid')
      e.target.value = $(e.target.id === 'hexSeed' ? '#customSeed' : '#second').value
    }
  }
  el.onclick = (e) => {
    const x = e.target.closest('button')
    if (!x) return
    const d = x.dataset
    if (d.tool) return openTool(d.tool)
    if (x.id === 'showHex') {
      const shown = x.getAttribute('aria-expanded') !== 'true'
      x.setAttribute('aria-expanded', shown)
      x.textContent = shown ? 'Hide hex codes' : 'Edit hex codes'
      if (shown) $('#hexSeed').focus()
      return
    }
    if (x.id === 'chooseArt') {
      artOpen = true
      if (innerWidth <= 1100) openPanel('library')
      else {
        libraryView(true)
        $('#findArt').focus()
      }
      return
    }
    if (x.id === 'surprise') {
      generate()
      return
    }
    remember()
    if (d.style) {
      if (mobile && !state.parts.scene) state.parts.scene = state.id
      state.id = d.style
    }
    if (d.seed) useSeed(d.seed, d.seed === '#f18158' ? -48 : 55)
    if (d.set) o[d.set] = d.set === 'font' ? d.pick : +d.pick
    if (x.id === 'pair') {
      const colour = $('#customSeed').value
      o.accent2 = harmony(colour, roll([37, 90, 153, 225, 314].filter((n) => harmony(colour, n) !== o.accent2)))
    }
    render()
  }
}
function persist(list) {
  try {
    localStorage.setItem('t3Drafts', JSON.stringify(list))
    drafts = list
    return true
  } catch {
    notify('Unable to save in this browser. Download the JSON instead.')
    return false
  }
}
function saveDraft() {
  if (!ready) return
  flushDraft()
  drafts = readDrafts()
  show(
    `<h1>Save project</h1><p>Stored in this browser, including both appearances and your local CSS.</p><form id="saveForm"><label>Name<input id="versionName" maxlength="48" required value="${esc(state.options.name || name(state.id))}"></label><button class="primary">Save to My themes</button></form>`,
  )
  $('#versionName').select()
  $('#saveForm').onsubmit = (e) => {
    e.preventDefault()
    const title = $('#versionName').value.trim()
    if (!title) return
    const copy = structuredClone(state)
    copy.options.name = title
    const saved = {
      title,
      depth,
      state: copy,
      time: Date.now(),
      colors: ['canvas', 'surfaceRaised', 'accent', 'text'].map((k) => roles(out)[state.mode][k]),
    }
    modal.close()
    if (persist([saved, ...drafts])) {
      if (phone.matches) {
        notify('Copy saved to My themes')
        return
      }
      remember()
      state = structuredClone(copy)
      render()
      notify('Saved to My themes')
    }
  }
}
function exportProject() {
  if (!ready) return
  const body = JSON.stringify({ format: 't3studio', version: 1, depth, state }, null, 2)
  const a = document.createElement('a')
  a.download = customId(state.id, { name: out.name }) + '.t3studio'
  a.href = URL.createObjectURL(new Blob([body], { type: 'application/json' }))
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 3000)
}
async function openProject(file) {
  if (!file) return
  const status = $('#fileStatus')
  try {
    if (file.size > 2e6) throw Error('Choose a project under 2 MB.')
    const src = JSON.parse(await file.text())
    let next,
      view = 'advanced',
      page = 'Design'
    const invalid = () => {
      throw Error('Choose a valid Studio project or T3 theme JSON.')
    }
    if (src.format === 't3studio') {
      const s = src.state
      if (
        src.version !== 1 ||
        !s ||
        !Object.hasOwn(byId, s.id) ||
        !Object.hasOwn(FRAMES, s.frame) ||
        !['dark', 'light'].includes(s.mode)
      )
        invalid()
      const parts = {},
        options = {}
      for (const k of keys)
        if (s.parts?.[k]) {
          if (typeof s.parts[k] !== 'string' || !Object.hasOwn(byId, s.parts[k])) invalid()
          parts[k] = s.parts[k]
        }
      for (const [k, v] of Object.entries(s.options || {})) {
        if (!Object.hasOwn(OPTIONS, k)) invalid()
        const o = OPTIONS[k]
        if (o.kind === 'number' && (!Number.isFinite(v) || v < o.min || v > o.max)) invalid()
        if (o.kind === 'boolean' && typeof v !== 'boolean') invalid()
        if (!['number', 'boolean'].includes(o.kind) && typeof v !== 'string') invalid()
        if (o.kind === 'color' && !/^#[0-9a-f]{6}$/i.test(v)) invalid()
        if (k === 'effects') readEffects(v)
        options[k] = v
      }
      next = { id: s.id, frame: s.frame, mode: s.mode, own: !!s.own, parts, options }
      if (src.depth === 'simple') view = 'simple'
    } else {
      if (!src.colors || !['dark', 'light'].includes(src.appearance)) invalid()
      const entries = []
      for (const [mode, colors] of Object.entries(roles(out || base))) {
        const input = mode === src.appearance ? src.colors : src.variants?.[mode]
        for (const k of Object.keys(colors))
          if (typeof input?.[k] === 'string' && /^#[a-f\d]{6}([a-f\d]{2})?$/i.test(input[k]))
            entries.push(mode + '.' + k + '=' + input[k])
      }
      if (!entries.length) invalid()
      next = structuredClone(state)
      next.options.tokens = entries.join(',')
      if (typeof src.name === 'string') next.options.name = src.name.slice(0, 48)
      page = 'Colour'
    }
    const [theme, ...mix] = await Promise.all([
      load(next.id),
      ...keys.map((k) => (next.parts[k] ? load(next.parts[k]) : null)),
    ])
    customize(
      compose(theme, Object.fromEntries(keys.map((k, i) => [k, mix[i] || undefined])), { own: next.own }),
      next.options,
    )
    if (!modal.open || !status.isConnected) return
    modal.close()
    if (!leaveDraft()) return
    if (phone.matches) {
      if (!making) returnTo = structuredClone(state)
      if (mixing) toggleMix(false)
      past = []
      future = []
      last = ''
      draftId = newDraftId()
    } else remember()
    state = next
    tab = page
    depth = view
    roleFilter = ''
    group = 'All'
    both = false
    activeLayer = 0
    mode(true)
    if (phone.matches) editorTool(depth === 'advanced' ? 'advanced' : 'home')
    await render()
    $('#controls').scrollTop = 0
    notify(src.format === 't3studio' ? 'Opened project' : 'Imported palette')
  } catch (e) {
    status.textContent = e.name === 'SyntaxError' ? 'This file could not be read as JSON.' : e.message
  } finally {
    if ($('#openProject')) $('#openProject').value = ''
  }
}

function versions() {
  flushDraft()
  drafts = readDrafts()
  const mobile = phone.matches
  const favourites = saved
    .map(
      (id) =>
        `<button data-favourite="${id}"><img loading="lazy" src="${thumbnail(id)}" alt=""><span>${esc(name(id))}</span></button>`,
    )
    .join('')
  show(
    `<h1>My themes</h1><p>Drafts and saved versions stay in this browser.</p>
    <div id="versions"></div>
    ${mobile ? '<h2>Favourites</h2><div id="favourites">' + (favourites || '<p>Tap the heart on a theme to find it here.</p>') + '</div>' : ''}
    <h2>Current theme</h2>
    ${mobile ? '<div class="projectTools"><button id="saveCopy">Save a copy</button><button id="shareDraft">Export theme</button></div>' : ''}
    <div class="projectTools"><button id="openFile">Open file</button><button id="port" ${ready ? '' : 'disabled'}>${mobile ? 'Back up project' : 'Export project'}</button><input id="openProject" type="file" accept=".t3studio,.json" hidden></div><p id="fileStatus" role="status">${mobile ? 'A project file keeps all your editable settings, images and CSS. Open it in Studio on any device.' : 'Open a Studio project or use a T3 theme JSON as a palette.'}</p><button id="fresh" class="primary">Create a theme</button>`,
  )
  const draw = () =>
    ($('#versions').innerHTML =
      drafts
        .map(
          ({ title, time, state: s, colors, id }, i) =>
            `<div><button data-load="${i}"><span class="sample">${colors?.every((x) => /^#[0-9a-f]{6}$/i.test(x)) ? colors.map((c) => `<i style="background:${c}"></i>`).join('') : chips(s.id, s.mode)}</span><span>${esc(title)}<small>${id ? 'Draft' : 'Version'} · ${new Date(time).toLocaleString()}</small></span></button><button data-delete="${i}">Delete</button></div>`,
        )
        .join('') ||
      (mobile
        ? '<p>Customize a theme or create one to start your first draft.</p>'
        : '<p>Choose Save in the toolbar to keep your first project here.</p>'))
  draw()
  if (mobile) {
    $('#shareDraft').disabled = $('#saveCopy').disabled = !ready
    $('#saveCopy').onclick = () => {
      modal.close()
      saveDraft()
    }
    $('#shareDraft').onclick = () => {
      modal.close()
      getTheme()
    }
    $('#favourites').onclick = (e) => {
      const hit = e.target.closest('[data-favourite]')
      if (!hit) return
      modal.close()
      if (making || mixing) {
        discover()
        if (making || mixing) return
      }
      clearFilters()
      select(hit.dataset.favourite)
      closePanels()
    }
  }
  $('#port').onclick = exportProject
  $('#openFile').onclick = () => $('#openProject').click()
  $('#openProject').onchange = (e) => openProject(e.target.files[0])
  $('#fresh').onclick = () => {
    modal.close()
    if (mobile) blankProject()
    else generate(true)
  }
  $('#versions').onclick = (e) => {
    const hit = e.target.closest('button')
    if (!hit) return
    if (hit.dataset.load) {
      const d = drafts[+hit.dataset.load]
      modal.close()
      if (mobile) return startEditing(d)
      if (!leaveDraft()) return
      remember()
      depth = d.depth || 'advanced'
      mode(true)
      state = structuredClone(d.state)
      render()
      return
    }
    if (hit.dataset.delete) {
      if (hit.textContent !== 'Confirm') {
        hit.textContent = 'Confirm'
        return
      }
      const removed = drafts[+hit.dataset.delete]
      if (persist(drafts.filter((_, i) => i !== +hit.dataset.delete))) {
        if (removed.id && removed.id === draftId) {
          draftId = newDraftId()
          draftStatus('Draft deleted')
        }
        draw()
      }
    }
  }
}
$('#keep').onclick = saveDraft
$('#drafts').onclick = $('#draftsSmall').onclick = versions
$('#browse').onclick = () => {
  if (making) {
    if (!leaveDraft()) return
    mode(false)
    render()
  } else libraryView(false)
  if (innerWidth <= 1100) openPanel('library')
}
$('#allThemes').onclick = () => {
  artOpen = false
  openPanel('library')
  clearFilters()
  if (phone.matches && innerHeight > 500) setExpanded(true)
}
$('#create').onclick = () => {
  if (!making) $('#createSmall').click()
}
$('#createSmall').onclick = () => {
  if (phone.matches) {
    if (making) editorTool()
    else chooseStart()
    return
  }
  if (!making) {
    if (!Object.keys(changed(state.options)).length && !Object.keys(state.parts).length) generate(true)
    else {
      mode(true)
      render()
    }
  }
  if (innerWidth <= 1100) openPanel('edit')
}

$('#customizeTheme').onclick = () => startEditing()
$('#toolBack').onclick = () => editorTool()
$('#closeBuild').onclick = closePanels
$('#closeArt').onclick = () => (phone.matches && making ? editorTool() : closePanels())

$('#tune').onclick = () => {
  if (phone.matches && making) return editorTool()
  switchDepth(depth === 'simple' ? 'advanced' : 'simple')
  if (innerWidth <= 1100 && document.body.dataset.panel !== 'edit') openPanel('edit')
}

// Visual preferences control the workbench independently of the exported theme.
const root = document.documentElement
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
let preference = 'dark',
  calm = false
try {
  preference = localStorage.studioSurface || 'dark'
  calm = localStorage.studioMotion === 'off'
} catch {}
const motionOK = () => !reduced.matches && !calm
function surface() {
  root.dataset.surface = preference
  root.classList.toggle('still', !motionOK())
  if (document.body.classList.contains('mixing')) filterMix(false)
  $('#prefs').innerHTML = icon(preference === 'light' ? 'sun' : 'moon')
  try {
    localStorage.studioSurface = preference
    localStorage.studioMotion = calm ? 'off' : 'on'
  } catch {}
}
$('#help').insertAdjacentHTML('beforebegin', btn('prefs', 'Studio appearance', 'moon'))
surface()
reduced.onchange = surface
$('#prefs').onclick = () => {
  show(
    `<h1>Appearance</h1><p>Change the Studio interface. Your theme and export stay the same.</p><div class="seg" id="surfaces"><button value="dark">Dark</button><button value="light">Light</button><button value="auto">System</button></div><label class="field boolean">Studio animations<input id="animateStudio" type="checkbox" ${motionOK() ? 'checked' : ''} ${reduced.matches ? 'disabled' : ''}></label>${reduced.matches ? '<p>Reduced motion is enabled on this device.</p>' : ''}`,
  )
  const sync = () => all('#surfaces button').forEach((x) => pressed(x, x.value === preference))
  sync()
  $('#surfaces').onclick = (e) => {
    if (e.target.value) {
      preference = e.target.value
      surface()
      sync()
    }
  }
  $('#animateStudio').onchange = (e) => {
    calm = !e.target.checked
    surface()
  }
}
const curve = 'cubic-bezier(.19,.85,.25,1)'
function animate(el, frames, duration = 420, delay = 0) {
  if (!el || !motionOK() || !el.getClientRects().length) return
  return el.animate(frames, { duration, easing: curve, delay, fill: 'backwards' })
}
function enter(el, dx = 0, dy = 12, d = 0) {
  // Horizontal translation widens a narrow scroller until the animation finishes.
  if (innerWidth <= 1100) return animate(el, [{ opacity: 0.55 }, { opacity: 1 }], 160)

  animate(
    el,
    [
      { opacity: 0.08, translate: dx + 'px ' + dy + 'px', filter: 'blur(3px)' },
      { opacity: 1, translate: '0px 0px', filter: 'blur(0px)' },
    ],
    460,
    d,
  )
}
function shiftMode(on) {
  enter($(artOpen ? '#gallery' : '#collection'), -23, 0)
  enter($(on ? '#builder' : '#panel'), 23, 0, 45)
  enter($(on ? '#paletteBar' : '#related'), 0, 20, 65)
  animate(
    $('#stage'),
    [
      { scale: '.968', borderRadius: '46px' },
      { scale: '1', borderRadius: '21px' },
    ],
    550,
  )
}
let lastScene = '',
  lastTitle = '',
  lastArt = '',
  lastShift = ''
function decorate(c) {
  const art = state.parts.scene || state.id
  root.style.setProperty('--tone', c.accent)
  root.style.setProperty('--tone2', state.options.accent2 || pal[state.id][state.mode][3])
  const signature = art + state.mode
  if (signature !== lastArt) {
    lastArt = signature
    const scene = sets.scene.find((s) => s.all.includes(art))
    const src =
      scene && scene.id !== 't3-plain'
        ? './scenes/' + scene.id + '-' + state.mode + '.webp'
        : '../screenshots/' + state.id + '/' + state.mode + '.webp'
    const layer = new Image()
    layer.alt = ''
    layer.className = 'aura'
    layer.onload = () => {
      if (signature !== lastArt) return
      const old = all('#stage .aura').at(-1)
      all('#stage .aura')
        .slice(0, -1)
        .forEach((n) => n.remove())
      $('#stage').append(layer)
      const a = animate(
        layer,
        [
          { opacity: 0, scale: '1.24' },
          { opacity: 0.78, scale: '1.07' },
        ],
        580,
      )
      if (a) a.onfinish = () => old?.remove()
      else old?.remove()
    }
    layer.src = src
  }
  if (lastTitle !== state.id) {
    lastTitle = state.id
    enter($('#title h1'), 0, 14)
    enter($('#about'), 0, 9, 38)
  }
  const layout = state.id + '-' + state.mode + '-' + state.frame
  if (lastShift !== layout) {
    lastShift = layout
    animate($('#screen'), [{ scale: '.982' }, { scale: '1' }], 500)
  }
}
function transitionPreview(container) {
  if (container !== '#after' || phone.matches) return
  const next = JSON.stringify([state.id, state.parts, state.frame, state.mode, state.options.accent])
  if (next === lastScene) return
  lastScene = next
  const old = $('#after iframe')
  if (!old || !motionOK() || document.activeElement?.type === 'color' || document.activeElement?.id === 'hexSeed')
    return
  $('#ghost')?.remove()
  const ghost = document.createElement('div')
  // Keep the previous live frame in its original DOM position until the reveal ends.
  const host = $('#after')
  host.id = 'ghost'
  ghost.id = 'after'
  host.before(ghost)
  const a = animate(
    host,
    [
      { clipPath: 'inset(0 0 0 0 round 0px)', opacity: 1 },
      { clipPath: 'inset(0 0 0 100% round 36px)', opacity: 0.12 },
    ],
    510,
  )
  if (a) a.onfinish = () => host.remove()
  else host.remove()
}
function glider(button) {
  if (!button || !motionOK()) return
  const host = button.closest('.seg')
  if (!host) return
  const prev = host.querySelector('[aria-pressed=true]')
  if (!prev || prev === button) return
  const a = prev.getBoundingClientRect(),
    b = button.getBoundingClientRect()
  const chip = document.createElement('i')
  chip.className = 'slider'
  host.append(chip)
  Object.assign(chip.style, {
    left: button.offsetLeft + 'px',
    top: button.offsetTop + 'px',
    width: b.width + 'px',
    height: b.height + 'px',
  })
  const p = animate(
    chip,
    [
      { transform: 'translateX(' + (a.left - b.left) + 'px) scaleX(' + a.width / b.width + ')' },
      { transform: 'translateX(0) scaleX(1)' },
    ],
    315,
  )
  if (p) p.onfinish = () => chip.remove()
  else chip.remove()
}
document.addEventListener(
  'click',
  (e) => {
    const hit = e.target.closest('button')
    if (!hit) return
    glider(hit)
    if (hit.closest('#tabs')) requestAnimationFrame(() => enter($('#controls'), 9, 0))
    if (hit.matches('#edit,#library'))
      requestAnimationFrame(() =>
        enter(
          $(hit.id === 'edit' ? (making ? '#builder' : '#panel') : artOpen ? '#gallery' : '#collection'),
          0,
          20,
        ),
      )
    if (hit.id === 'shuffle' || hit.id === 'surprise')
      animate(hit.querySelector('svg'), [{ rotate: '0deg' }, { rotate: '360deg' }], 530)
    if (hit.id === 'heart') animate(hit.querySelector('svg'), [{ scale: 1 }, { scale: 1.28 }, { scale: 1 }], 330)
    if (hit.closest('#filters')) requestAnimationFrame(() => enter($('#rows'), 0, 11))
  },
  true,
)
$('#screen').insertAdjacentHTML('beforeend', '<span id="handle">‹ ›</span>')

function focusView() {
  const el = $('#stage'),
    a = el.getBoundingClientRect()
  const focused = document.body.classList.toggle('focus')
  pressed($('#expand'), focused)
  $('#expand').title = focused ? 'Exit focus' : 'Focus preview'
  $('#expand').setAttribute('aria-label', $('#expand').title)
  // The tool sheet returns immediately on small screens. Keep the preview
  // inside its new bounds even when focus is toggled twice in quick succession.
  if (innerWidth <= 1100) {
    animate(el, [{ opacity: 0.75 }, { opacity: 1 }], 160)
    return
  }
  const b = el.getBoundingClientRect()
  animate(
    el,
    [
      {
        transformOrigin: '0 0',
        transform:
          'translate(' +
          (a.left - b.left) +
          'px,' +
          (a.top - b.top) +
          'px) scale(' +
          a.width / b.width +
          ',' +
          a.height / b.height +
          ')',
        borderRadius: '34px',
      },
      { transformOrigin: '0 0', transform: 'translate(0,0) scale(1)', borderRadius: '21px' },
    ],
    490,
  )
  if (!focused) shiftMode(making)
}

// The same standalone CSS renderer paints thumbnails, the live stage and downloads.
const effects = new Map(EFFECTS.map((e) => [e.id, e]))
let mixing = false,
  category = 'Composer',
  picked = '',
  activeOnly = false,
  starredOnly = false,
  favs = new Set()
try {
  favs = new Set(JSON.parse(localStorage.studioPresetStars || '[]').filter((id) => effects.has(id)))
} catch {}
const currentPicks = () => readEffects(state.options.effects || defaultEffects(out || base))
const slots = Object.entries(EFFECT_SLOTS)
const groups = ['All', ...new Set(slots.map(([, s]) => s[1]))]
$('#space').insertAdjacentHTML(
  'beforeend',
  `<aside id="mixLibrary" aria-label="Preset library">
 <h2>Presets <small id="mixCount"></small>${btn('closeMix', 'Close presets', 'close')}</h2>
 <label class="search">${icon('search')}<input type="search" id="mixSearch" placeholder="Search all ${EFFECTS.length} presets" aria-label="Search presets"><kbd>/</kbd></label>
 <div class="seg" id="mixGroups">${groups.map((g) => '<button>' + g + '</button>').join('')}</div>
 <div class="mixFilters"><select id="mixSlot" aria-label="Filter by component"></select><button id="mixStar" title="Favourites" aria-label="Favourite presets">${icon('heart')}</button><button id="mixApplied">In use</button></div>
 <div id="mixResults"></div></aside>`,
)
$('.bar').insertAdjacentHTML(
  'afterend',
  `<section id="mixShelf" aria-label="Your mix">
 <div class="mixTools"><h2>Your mix <small id="mixTotal"></small></h2><button id="replayMix" title="Replay animations">Replay</button><button id="mixRestore">Restore defaults</button><button id="mixClear">Clear</button></div>
 <div id="mixPicks"></div><div id="mixParams"></div><div id="mixError" role="status"></div>
 </section>`,
)
const sampleArt = (e) => {
  const { slot } = e
  const content = {
    field: '',
    weather: '',
    title: '<h1>New <span data-draft-project-trigger>thread</span></h1>',
    pop: '<div data-slot="menu-popup">⌘ &nbsp; Commands</div>',
    glass: '<div data-slot="menu-popup">⌘ &nbsp; Commands</div>',
    row: '<div data-sidebar-row>New thread &nbsp; <small>2m</small></div>',
    type: '<div class="chat-markdown"><h2>Aa Bb</h2>Type sample</div>',
    code: '<pre class="chat-markdown-codeblock"><b>const</b> x = <i>42</i></pre>',
    message: '<div data-message-role="user"><div data-user-message-bubble>Make it yours</div></div>',
    reply: '<div class="chat-markdown" data-streaming><p>Working on it</p></div>',
    caret: '<div class="chat-markdown" data-streaming><p>Writing</p></div>',
  }
  content.print = content.message
  const box = `<form data-chat-composer-form><div data-slot="composer-host"><span></span><i>＋</i><button type="submit" tabindex="-1"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M8 13V3M3 8l5-5 5 5"/></svg></button></div></form>`
  const css = effectCSS(e, { sample: true, motion: motionOK() }).replace(':is(:hover,:focus-visible)', '')
  return `<style>
 :host{--sx-card-bg:#292c40;--sx-accent:#96ceff;--sx-accent-2:#b59af7;--sx-accent-ink:#91ccff;display:block;width:100%;height:100%;font:500 12px/1.35 Inter,system-ui;color:#ecf0ff;pointer-events:none}
 *{box-sizing:border-box}section{display:grid;place-items:center;position:relative;width:100%;height:100%;isolation:isolate;background:radial-gradient(ellipse at 60% 120%,#363858,#171a28 80%);overflow:hidden}
 form{width:76%;margin-top:${slot === 'companion' ? 22 : 0}px}
 [data-slot="composer-host"]{border-radius:11px;background:#282c3e;box-shadow:0 0 0 1px #ffffff40,0 6px 12px #07071166;height:47px;display:flex;align-items:end;justify-content:space-between;padding:6px;position:relative}
 [data-slot="composer-host"] span{position:absolute;height:3px;top:10px;left:8px;width:42%;border-radius:4px;background:#bfc7e9a1}
 button{background:#dce1ff;color:#181928;border-radius:20px;display:grid;place-items:center;width:18px;height:18px;padding:2px;border:0}svg{width:13px}i{color:#d7e3ff;font-style:normal}
 [data-user-message-bubble],[data-slot="menu-popup"],[data-sidebar-row],pre{margin:0;padding:10px;background:#313449;border-radius:8px}pre{font:11px Mono,monospace}b{color:#bfa6ff}h1{font-size:16px}h2{font-size:23px;margin:0}h1 span{color:#96ceff}
 ${css}
 </style><section data-workspace-area="conversation">${content[slot] ?? box}</section>`
}
const samples = new IntersectionObserver(
  (items) => {
    for (const item of items) {
      const el = item.target
      if (!el.isConnected) continue
      if (!item.isIntersecting) {
        el.shadowRoot?.replaceChildren()
        continue
      }
      const tree = el.shadowRoot || el.attachShadow({ mode: 'open' })
      tree.innerHTML = sampleArt(effects.get(el.dataset.sample))
    }
  },
  { root: $('#mixResults'), rootMargin: '60px' },
)
function filterMix(reset = true) {
  if (!mixing) return
  samples.disconnect()
  const slot = $('#mixSlot').value,
    words = $('#mixSearch').value.toLowerCase().trim().split(/\s+/)
  const picks = new Set(currentPicks().map((e) => e.id))
  for (const el of all('#mixGroups button')) pressed(el, el.textContent === category)
  pressed($('#mixStar'), starredOnly)
  pressed($('#mixApplied'), activeOnly)
  const host = $('#mixResults')
  const visible = slots.filter(
    ([key, [, group]]) => (category === 'All' || group === category) && (!slot || slot === key),
  )
  let total = 0
  host.innerHTML =
    visible
      .map(([key, [label, group]]) => {
        const list = EFFECTS.filter(
          (e) =>
            e.slot === key &&
            (!activeOnly || picks.has(e.id)) &&
            (!starredOnly || favs.has(e.id)) &&
            words.every((w) =>
              (e.label + ' ' + e.tags + ' ' + label + ' ' + group + ' ' + key).toLowerCase().includes(w),
            ),
        )
        if (!list.length) return ''
        total += list.length
        return `<h3>${label} <small>${list.length}</small></h3><div class="samples">${list.map((e) => `<div><button class="tile" data-pick="${e.id}" aria-pressed="${picks.has(e.id)}" aria-label="${e.label} · ${label}"><span class="swatch" aria-hidden="true" data-sample="${e.id}"></span><span>${e.label}</span></button><button data-fav="${e.id}" aria-pressed="${favs.has(e.id)}" aria-label="Favourite ${e.label}">${icon('heart')}</button></div>`).join('')}</div>`
      })
      .join('') || '<p>No matching presets. <button id="mixShowAll">Show all presets</button></p>'
  $('#mixCount').textContent = total + ' of ' + EFFECTS.length
  for (const el of host.querySelectorAll('[data-sample]')) samples.observe(el)
  if (reset) host.scrollTop = 0
}
function setGroup(group) {
  category = group
  $('#mixSlot').innerHTML =
    opt('', 'All components') +
    slots
      .filter(([, a]) => group === 'All' || group === a[1])
      .map(([s, [label]]) => opt(s, label))
      .join('')
  filterMix()
}
function toggleMix(on) {
  mixing = on
  closePanels()
  showMixSettings(false)
  pressed($('#presetsSmall'), on)
  if (document.body.classList.contains('focus')) focusView()
  document.body.classList.toggle('mixing', on)
  pressed($('#presets'), on)
  pressed($('#browse'), !on && !making)
  pressed($('#create'), !on && making)
  if (on && base) {
    syncMix(true)
    enter($('#mixLibrary'), 14, 0)
    if (innerWidth > 800 && !phone.matches) $('#mixSearch').focus({ preventScroll: true })
  }
  if (!on) {
    samples.disconnect()
    $('#mixResults').replaceChildren()
    list(true)
    if (base) {
      controls()
      guide()
    }
    fit()
  }
  if (ready) update()
}
function effectParams(pick) {
  const { id, slot, rate, amount, trigger } = pick,
    e = effects.get(id)
  const [title] = EFFECT_SLOTS[slot]
  const range = (key, name, min, max, value) =>
    `<label>${name} <output>${value}%</output><input type="range" min="${min}" max="${max}" value="${value}" data-tweak="${key}" aria-label="${name}"></label>`
  const action = ['inlay', 'field', 'weather', 'companion', 'halo', 'rim', 'box', 'send'].includes(slot)
  const still = ['type', 'row', 'glass', 'print', 'code'].includes(slot)
  const amountOK =
    ['inlay', 'field', 'weather', 'companion', 'halo', 'rim'].includes(slot) ||
    (['row', 'glass', 'print', 'code'].includes(slot) && e.art.includes('--ts-'))
  return `<div class="mixLabel"><strong>${e.label}</strong><small>${title}</small></div>
 ${e.ink.length ? '<div class="mixInks">' + e.ink.map((c, i) => `<input type="color" aria-label="Ink ${i + 1}" data-tweak="${i ? 'two' : 'one'}" value="${pick[i ? 'two' : 'one'] ? '#' + pick[i ? 'two' : 'one'] : c}">`).join('') + '</div>' : ''}
 ${amountOK ? range('amount', slot === 'companion' ? 'Size' : 'Strength', 5, 180, amount) : ''}
 ${still ? '' : range('rate', 'Speed', 20, 300, rate)}
 ${action ? '<select data-tweak="trigger" aria-label="When to show">' + opt('all', 'Always', trigger) + opt('focus', 'While typing', trigger) + opt('working', 'While working', trigger) + '</select>' : ''}
 <button id="removePick" aria-label="Remove ${e.label}" title="Remove ${e.label}">${icon('close')}</button>`
}
let mixView = ''
function syncMix(force = false) {
  if (!mixing) return
  const picks = currentPicks(),
    ids = picks.map((e) => e.id)
  if (!ids.includes(picked)) picked = ids[0] || ''
  $('#mixError').textContent = !ready
    ? $('#stats').textContent
    : state.options.motion === false
      ? 'Motion is off in this theme. Enable it under Motion to see animations.'
      : reduced.matches
        ? 'System reduced motion is enabled.'
        : ''
  const key = writeEffects(picks) + '|' + picked
  if (force) {
    setGroup(category)
  }
  if (force || key !== mixView) {
    mixView = key
    if (activeOnly && !force) filterMix(false)
    for (const el of all('#mixResults [data-pick]')) pressed(el, ids.includes(el.dataset.pick))
    $('#mixTotal').textContent = picks.length
    $('#adjustMix').textContent = 'Your mix · ' + picks.length
    $('#mixRestore').disabled = !state.options.effects
    $('#mixClear').disabled = !ids.length
    $('#mixPicks').innerHTML =
      picks
        .map(
          (p) =>
            `<button data-adjust="${p.id}" aria-pressed="${p.id === picked}" title="${EFFECT_SLOTS[p.slot][0]}">${effects.get(p.id).label}</button>`,
        )
        .join('') || '<small>Choose a preset to start. Combine one per component.</small>'
    const el = $('#mixPicks [aria-pressed=true]')
    if (el) {
      const row = $('#mixPicks')
      if (el.offsetLeft < row.scrollLeft || el.offsetLeft + el.offsetWidth > row.scrollLeft + row.clientWidth)
        row.scrollLeft = el.offsetLeft - 16
    }
    $('#mixParams').innerHTML = picked ? effectParams(picks.find((p) => p.id === picked)) : ''
  }
}
function editPicks(next, focus = '', frame = '') {
  remember()
  picked = focus
  if (next) state.options.effects = writeEffects(next) || 'none'
  else delete state.options.effects
  if (frame) {
    state.frame = frame
    $('#frame').value = frame
  }
  update()
}
function replayMix() {
  if (!motionOK()) return
  for (const a of $('#after iframe')?.contentDocument.getAnimations() || [])
    if (a.animationName?.startsWith('ts-') && a.timeline === a.effect.target.ownerDocument.timeline) {
      a.currentTime = 0
      a.play()
    }
}
function changePick(id) {
  const e = effects.get(id),
    prev = currentPicks(),
    active = prev.some((p) => p.id === id)
  const kept = prev.filter((p) => p.slot !== e.slot)
  if (!active) kept.push(readEffects(id)[0])
  editPicks(kept, active ? '' : id, active ? '' : EFFECT_SLOTS[e.slot][2])
  if (!active) {
    replayMix()
    enter($('#mixParams'), 0, 5)
  }
}
$('#mixShelf').onclick = (ev) => {
  const el = ev.target.closest('button')
  if (!el) return
  if (el.dataset.adjust) {
    picked = el.dataset.adjust
    const p = currentPicks().find((p) => p.id === picked)
    state.frame = p.trigger === 'working' ? 'working' : EFFECT_SLOTS[p.slot][2]
    $('#frame').value = state.frame
    update()
    return
  }
  if (el.id === 'removePick') changePick(picked)
  if (el.id === 'mixClear') editPicks([])
  if (el.id === 'mixRestore') editPicks(null)
  if (el.id === 'replayMix') replayMix()
}
$('#mixParams').oninput = (ev) => {
  const x = ev.target,
    key = x.dataset.tweak
  if (!key) return
  const picks = currentPicks(),
    item = picks.find((p) => p.id === picked)
  remember(picked + key)
  item[key] = x.type === 'range' ? +x.value : x.value.replace('#', '')
  if (x.type === 'range') x.previousElementSibling.textContent = x.value + '%'
  state.options.effects = writeEffects(picks)
  if (key === 'trigger') {
    state.frame = item.trigger === 'working' ? 'working' : EFFECT_SLOTS[item.slot][2]
    $('#frame').value = state.frame
  }
  $('#mixRestore').disabled = false
  mixView = state.options.effects + '|' + picked
  update()
}
$('#mixParams').onchange = () => {
  last = ''
  replayMix()
}
$('#mixResults').onclick = (ev) => {
  const el = ev.target.closest('button')
  if (!el) return
  const { pick, fav } = el.dataset
  if (pick) changePick(pick)
  if (fav) {
    if (favs.has(fav)) favs.delete(fav)
    else favs.add(fav)
    try {
      localStorage.studioPresetStars = JSON.stringify([...favs])
    } catch {
      notify('Saved for this session only')
    }
    if (starredOnly) filterMix(false)
    else pressed(el, favs.has(fav))
  }
  if (el.id === 'mixShowAll') {
    activeOnly = starredOnly = false
    $('#mixSearch').value = ''
    setGroup('All')
  }
}
$('#mixGroups').onclick = (e) => {
  if (e.target.matches('button')) {
    $('#mixSearch').value = ''
    activeOnly = starredOnly = false
    setGroup(e.target.textContent)
  }
}
$('#mixApplied').onclick = () => {
  activeOnly = !activeOnly
  starredOnly = false
  $('#mixSearch').value = ''
  setGroup('All')
}
$('#mixStar').onclick = () => {
  starredOnly = !starredOnly
  activeOnly = false
  $('#mixSearch').value = ''
  setGroup('All')
}
$('#mixSearch').oninput = () => {
  activeOnly = starredOnly = false
  setGroup('All')
}
$('#mixSlot').onchange = () => filterMix()
$('#presets').onclick = $('#presetsSmall').onclick = () => toggleMix(!mixing)
$('#closeMix').onclick = () => (phone.matches && making ? editorTool() : toggleMix(false))
for (const name of ['browse', 'create', 'createSmall'])
  $('#' + name).addEventListener(
    'click',
    () => {
      if (mixing) toggleMix(false)
    },
    true,
  )

function openLink() {
  flushDraft()
  const q = new URLSearchParams(location.hash.split('?')[1])
  depth = q.has('advanced') ? 'advanced' : 'simple'
  mode(q.has('create') || (phone.matches && q.has('presets')))
  manualMode = new URLSearchParams(location.hash.split('?')[1]).has('mode')
  returnTo = null
  state = read()
  draftId = null
  if (making && phone.matches) {
    const current = history.state?.draftId && readDrafts().find((d) => d.id === history.state.draftId)
    if (current) state = current.state
    draftId = current?.id || newDraftId()
  }
  past = []
  future = []
  ready = false
  mixing = q.has('presets')
  document.body.classList.toggle('mixing', mixing)
  pressed($('#presets'), mixing)
  pressed($('#browse'), !making && !mixing)
  pressed($('#create'), making && !mixing)
  pressed($('#presetsSmall'), mixing)
  showMixSettings(false)
  $('#mixSlot').replaceChildren()
  if (making && phone.matches && !mixing) editorTool(depth === 'advanced' ? 'advanced' : 'home')
  render()
}
// Keep the same editor state and controls across rotations and tablet breakpoints.
// Swiping the preview follows the library results. Leave Compare and pinch-to-zoom alone.
let swipe
$('#stage').addEventListener(
  'touchstart',
  (e) => {
    swipe =
      phone.matches &&
      ready &&
      !mixing &&
      !making &&
      !document.body.dataset.panel &&
      !$('#screen').classList.contains('compare') &&
      e.touches.length === 1
        ? e.touches[0]
        : null
  },
  { passive: true },
)
$('#stage').addEventListener(
  'touchend',
  (e) => {
    if (!swipe) return
    const dx = e.changedTouches[0].clientX - swipe.clientX,
      dy = e.changedTouches[0].clientY - swipe.clientY
    swipe = null
    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.6) cycle(dx < 0 ? 1 : -1)
  },
  { passive: true },
)
const dock = $('.mobile'),
  shelf = $('#mixShelf'),
  presetsPanel = $('#mixLibrary')
dock.setAttribute('role', 'navigation')
dock.setAttribute('aria-label', 'Studio')
const chooser = document.createElement('div')
chooser.id = 'chooseMix'
chooser.className = 'seg'
chooser.innerHTML = '<button id="browseMix">Presets</button><button id="adjustMix">Your mix</button>'
presetsPanel.querySelector('h2').prepend(chooser)
function showMixSettings(adjust) {
  presetsPanel.classList.toggle('adjust', adjust)
  pressed($('#adjustMix'), adjust)
  pressed($('#browseMix'), !adjust)
}
$('#browseMix').onclick = () => showMixSettings(false)
$('#adjustMix').onclick = () => showMixSettings(true)
function setExpanded(on) {
  document.body.classList.toggle('expanded', on)
  for (const el of all('.sheetSize')) {
    el.setAttribute('aria-expanded', on)
    el.setAttribute('aria-label', on ? 'Show preview' : 'Expand controls')
  }
}
for (const pane of all('#space>aside')) {
  const handle = document.createElement('button')
  handle.className = 'sheetSize'
  handle.innerHTML = icon('up') + icon('down')
  handle.onclick = (e) => {
    if (!e.detail || !dragged) setExpanded(!document.body.classList.contains('expanded'))
  }
  let start,
    dragged = false
  handle.onpointerdown = (e) => {
    dragged = false
    start = e.clientY
    handle.setPointerCapture(e.pointerId)
  }
  handle.onpointerup = (e) => {
    const delta = e.clientY - start
    if (Math.abs(delta) < 28) return
    dragged = true
    if (delta < 0) setExpanded(true)
    else if (document.body.classList.contains('expanded')) setExpanded(false)
    else if (mixing) toggleMix(false)
    else closePanels()
  }
  pane.querySelector('h2').insertBefore(handle, pane.querySelector('h2').lastElementChild)
}
function placeTools() {
  closePanels()
  $('#closeBuild').setAttribute('aria-label', phone.matches ? 'Preview theme' : 'Close controls')
  $('#closeBuild').innerHTML = phone.matches ? 'Preview' : icon('close')
  $('#backThemes').setAttribute('aria-label', phone.matches ? 'Back to editing tools' : 'Back to themes')
  $('#library span').textContent = phone.matches ? 'Discover' : 'Library'
  $('#library').title = phone.matches ? 'Discover themes' : 'Library'
  $('#download').title = phone.matches ? 'Export or share theme' : 'Get theme'
  $('#library').setAttribute('aria-label', phone.matches ? 'Discover' : 'Library')
  $('#download span').textContent = phone.matches ? 'Export' : 'Get theme'
  $('#download').setAttribute('aria-label', $('#download').title)
  if (phone.matches) {
    $('#root').append(dock)
    presetsPanel.append(shelf)
    dock.prepend($('#library'), $('#edit'))
  } else {
    $('main').prepend(dock)
    dock.append($('#library'), $('#edit'))
    $('.bar').after(shelf)
  }
  fit()
}
phone.onchange = () => {
  libraryLayout(phone.matches)
  placeTools()
  setDepth(depth)
  if (ready) {
    if (making && phone.matches && !mixing) {
      draftId ||= newDraftId()
      editorTool(depth === 'advanced' ? 'advanced' : 'home')
      scheduleDraft()
    }
    list(true)
    guide()
    paintGuide()
  }
}
placeTools()
// Keep the focused field above the software keyboard without resizing on pinch zoom.
function viewport() {
  const v = window.visualViewport
  const active = phone.matches && v && v.scale === 1 && innerHeight - v.height > 110
  root.classList.toggle('keyboard', !!active)
  if (active) root.style.setProperty('--visible', v.height + 'px')
  else root.style.removeProperty('--visible')
}
window.visualViewport?.addEventListener('resize', viewport)
phone.addEventListener('change', viewport)
window.onhashchange = openLink
openLink()
