// Public, deterministic builder for the new families. The existing JSON themes
// are the source for interaction rules, so Studio can still mix every component.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'
import { mixCSS, readEffects, writeEffects, CSS_LIMIT } from '../../studio/customize.mjs'
import { latest, code } from '../../studio/src/families.mjs'
import { paintPalette, surround, tokenBlock } from './palette.mjs'
import { scene } from './drawing.mjs'
import { compactScene, frameScene, panelSelector } from './postcards.mjs'
import { office, bindery } from './desk.mjs'
import { deco } from './deco.mjs'
import { panorama } from './panorama.mjs'
import { bitmaps } from './bitmaps.mjs'
import { diorama } from './diorama.mjs'
import { fieldwork } from './fieldwork.mjs'
import { glass } from './glass.mjs'
import { papercraft } from './papercraft.mjs'
import { screenprint } from './screenprint.mjs'

const families = {
  Office: office,
  Bindery: bindery,
  Deco: deco,
  Panorama: panorama,
  Bitmaps: bitmaps,
  Diorama: diorama,
  Fieldwork: fieldwork,
  Glass: glass,
  Papercraft: papercraft,
  Screenprint: screenprint,
}
const root = fileURLToPath(new URL('../..', import.meta.url))
const { values } = parseArgs({ options: { check: { type: 'boolean' }, out: { type: 'string' } } })
const out = values.out ? resolve(values.out) : root
const read = f => JSON.parse(readFileSync(join(root, f)))
const json = data => JSON.stringify(data, null, 2) + '\n'
let changes = 0
function save(file, content) {
  const full = join(out, file)
  if (existsSync(full) && readFileSync(full, 'utf8') === content) return
  if (values.check) throw Error('Rebuild ' + file + ' with node scripts/collection/build.mjs')
  mkdirSync(dirname(full), { recursive: true })
  writeFileSync(full, content)
  changes++
}

function recipe(spec, palette) {
  const { c, accent2 } = palette
  const layers = readEffects(spec.effects.split(' ').join(','))
  for (const layer of layers) {
    if (['rim', 'inlay', 'halo'].includes(layer.slot)) {
      layer.one = c.accent.slice(1)
      layer.two = accent2.slice(1)
      layer.rate = layer.slot === 'inlay' ? 56 : 75
      layer.amount = layer.slot === 'rim' ? 62 : 54
    }
    if (layer.slot === 'rim') layer.trigger = 'working'
    if (layer.slot === 'halo') layer.trigger = 'focus'
    if (layer.slot === 'row') layer.amount = 65
    if (layer.slot === 'print') layer.amount = 37
    // Keep fine textures behind the syntax, especially the graph-paper grid.
    if (['code-graph-paper', 'code-linen'].includes(layer.id)) layer.amount = 53
  }
  return mixCSS(writeEffects(layers))
}

const mode = selector => selector === '.dark' ? 'dark' : 'light'
function build(group, spec) {
  const { appearance, illustration } = spec
  if (!latest.has(group) || Boolean(illustration) === code.has(group)) throw Error('Unexpected artwork for ' + group)
  const other = appearance === 'dark' ? 'light' : 'dark'
  const name = 'T3 Themes · ' + spec.name
  const base = read('themes/' + spec.base + '.json')
  const palettes = { dark: paintPalette(spec.dark, true, group), light: paintPalette(spec.light, false, group) }
  const main = palettes[appearance].c
  const swatch = ({ c, accent2 }) => [c.canvas, c.surfaceRaised, c.accent, accent2, c.text]
  let css = base.css.split('/* Studio mix ')[0]
    .replaceAll(base.name, name)
    .replace(/\/\* ===== Scene · .*? ===== \*\//, `/* ===== Scene · ${illustration ? spec.name : 'Plain'} ===== */`)
    .replace(/^(\.dark|:root:not\(\.dark\))\{(--sx-r-card:[^}]+)\}$/gm, (_, sel, body) =>
      sel + '{' + tokenBlock(body, palettes[mode(sel)]) + '}')
    .replace(/^(\.dark|:root:not\(\.dark\))\{--sx-canvas:[^}]+\}$/gm, (_, sel) => {
      const p = palettes[mode(sel)]
      const head = sel + '{--sx-canvas:' + p.c.canvas
      if (!illustration) return head + ';--sx-hero:none}'
      const { art, hero, actor, still } = scene(illustration(p))
      if (!hero) throw Error('Missing emblem for ' + name)
      return head + `;--sx-art:${art};--sx-hero:${hero};${surround(p)};--sx-actor:${actor};--sx-still:${still}}`
    })
  if (illustration) {
    if (!css.includes('background:var(--sx-art)') || !css.includes('var(--sx-still,none)')) {
      throw Error('Use an illustrated base for ' + name)
    }
    // A few templates use a second mask for very dense line drawings. Here
    // both layers must share the same mask so moving parts stay attached.
    css = css.replace(panelSelector + '::before{mask-image:radial-gradient(ellipse 66% 57% at 50% 48%,transparent 30%,rgba(0,0,0,.08) 58%,#000 102%)}\n', '')
    css = frameScene(css, spec.raise, ['Diorama', 'Fieldwork', 'Papercraft', 'Glass', 'Screenprint'].includes(group))
    css = compactScene(css, spec.id)
  }
  css = css.trimEnd() + '\n' + recipe(spec, palettes[appearance]) + '\n'
  if (css.length > CSS_LIMIT || /undefined|NaN/.test(css)) throw Error(`Invalid CSS in ${spec.id} (${css.length})`)
  const theme = {
    version: 1, name, appearance, canvas: main.canvas, accent: main.accent,
    colors: main, variants: { [other]: palettes[other].c }, css,
  }
  const palette = { id: spec.id, name: spec.name, group, appearance, dark: swatch(palettes.dark), light: swatch(palettes.light) }
  return { theme, palette }
}

const index = read('themes.json').filter(t => !latest.has(t.group))
const kit = read('studio/parts.json')
const existing = new Set(index.map(t => t.id))
const keep = p => existing.has(p.id)
kit.palettes = kit.palettes.filter(keep)
kit.backdrops = kit.backdrops.filter(keep)
for (const part of [...kit.feels, ...kit.shapes, ...kit.backdrops]) part.all = part.all.filter(id => existing.has(id))
const plain = kit.backdrops.find(p => p.id === 't3-plain')
const additions = []
for (const [group, designs] of Object.entries(families)) {
  for (const spec of designs) {
    const { id, name, about, appearance, base } = spec
    if (existing.has(id)) throw Error('Name collision for ' + id)
    existing.add(id)
    const { theme, palette } = build(group, spec)
    const file = 'themes/' + id + '.json', preview = 'screenshots/' + id + '/preview.webp'
    additions.push({ id, name: theme.name, group, appearance, about, file, preview })
    save(file, json(theme))
    kit.palettes.push(palette)
    for (const parts of [kit.feels, kit.shapes]) {
      const shared = parts.find(p => p.all.includes(base))
      shared.all.push(id)
    }
    if (!spec.illustration) plain.all.push(id)
    else kit.backdrops.push({ id, name, about, preview, group, also: [], all: [id] })
  }
}
const names = new Map(kit.palettes.map(p => [p.id, p.name]))
for (const part of [...kit.feels, ...kit.shapes]) {
  const labels = [...new Set(part.all.map(id => names.get(id).split(' ')[0]))]
  part.of = labels.length <= 2 ? labels.join(' and ') : labels[0] + ' and ' + (labels.length - 1) + ' more'
}
plain.also = plain.all.filter(id => id !== plain.id).map(id => names.get(id))
if (out === root) {
  index.push(...additions)
  save('themes.json', json(index))
  save('themes.tsv', index.map(t => [t.id, t.group, t.appearance, t.name, t.about].join('\t')).join('\n') + '\n')
  save('studio/parts.json', JSON.stringify(kit) + '\n')
} else {
  save('themes.json', json(additions))
}
console.log(additions.length, 'designs across', Object.keys(families).length, 'families,', changes, 'files changed')
