import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { build } from 'esbuild'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { customize, defaultEffects, readEffects } from '../customize.mjs'

process.chdir(fileURLToPath(new URL('../', import.meta.url)))
const read = (path) => JSON.parse(readFileSync(path, 'utf8'))
globalThis.fetch = async (path) => ({ ok: true, json: () => read(path.split('?')[0]) })
const out = await build({
  stdin: {
    contents: `
import {all,kit,art,compile,fresh,picture,thumbnail, importedProject, roleHex} from './src/model'
import {EFFECTS} from './customize.mjs'
import {sampleArt} from './src/samples'
export {all,kit,art,compile,fresh,picture,thumbnail,EFFECTS,sampleArt, importedProject, roleHex}
`,
    resolveDir: process.cwd(),
  },
  bundle: true,
  format: 'esm',
  write: false,
  platform: 'node',
  define: { THEME_REVISION: JSON.stringify('validation') },
})
const { all, kit, art, compile, fresh, picture, thumbnail, EFFECTS, sampleArt, importedProject, roleHex } =
  await import('data:text/javascript;base64,' + Buffer.from(out.outputFiles[0].contents).toString('base64'))
const asset = (path) => assert.ok(existsSync(resolve(path)), path)
// A scene can include a second set of pictures for reduced motion. Check the
// actual exported SVGs in both sets, including responsive width="100%" roots.
function scenePictures(css) {
  const pictures = []
  for (const [block] of css.matchAll(/\{--sx-canvas:[^}]*\}/g)) {
    for (const [, layer, uri] of block.matchAll(/--sx-([\w-]+):url\("data:image\/svg\+xml,([^"]+)"\)/g)) {
      const svg = decodeURIComponent(uri)
      const root = svg.match(/^<svg\b[^>]*>/)[0]
      const alpha = Number(root.match(/ opacity='([\d.]+)'/)?.[1] ?? 1)
      if (layer === 'still') assert.doesNotMatch(svg, /<animate|<set\b/)
      pictures.push({ layer, svg, alpha })
    }
  }
  return pictures
}
let layers = 0, inlays = 0
function checkArtwork(source) {
  // Family-specific overrides and presets used to draw through the last
  // visible character of long lines, even with an exterior base border.
  for (const [rule] of source.css.matchAll(/\.chat-markdown-codeblock[^{}]*\{[^}]*\}/g)) {
    assert.doesNotMatch(rule, /box-shadow:var\(--sx-edge\)|outline-offset:-|box-shadow:inset 0 0 0/, source.name)
  }
  const pictures = scenePictures(source.css)
  const diluted = scenePictures(customize(source, { backdrop: 0.5 }).css)
  assert.equal(diluted.length, pictures.length, source.name)
  for (const [i, picture] of pictures.entries()) {
    assert.equal(diluted[i].layer, picture.layer)
    if (picture.layer === 'hero') assert.equal(diluted[i].svg, picture.svg)
    else {
      assert.ok(Math.abs(diluted[i].alpha - picture.alpha / 2) < 0.001, source.name + ' ' + picture.layer)
      layers++
    }
  }
  const hidden = scenePictures(customize(source, { backdrop: 0 }).css)
  assert.deepEqual(hidden, pictures.filter(p => p.layer === 'hero'), source.name)
  if (readEffects(defaultEffects(source)).some(e => e.slot === 'inlay')) {
    assert.match(source.css, /background-size:480px 96px!important/)
    assert.match(source.css, /background-position:right 24px bottom/)
    assert.match(source.css, /background-position:right 264px bottom/)
    inlays++
  }
}
const rgbThemes = new Set()
let roleCount = 0
for (const t of all) {
  assert(art.has(t.id))
  const source = read('../' + t.file)
  checkArtwork(source)
  const { state: imported } = await importedProject(structuredClone(source))
  assert.equal(imported.id, t.id)
  assert.equal(imported.imported, undefined)
  assert.deepEqual(compile(imported).theme, source)
  const custom = {
    ...source,
    name: 'Local file',
    css: source.css + '\n.chat-markdown { letter-spacing: 1px; }',
  }
  assert.deepEqual(compile((await importedProject(custom)).state).theme, custom)
  asset(thumbnail(t.id))
  for (const m of ['light', 'dark']) {
    asset(thumbnail(t.id, m))
    const state = fresh(t.id, m),
      model = compile(state)
    assert(model.c.accent && model.c.canvas && model.theme.name)
    for (const value of Object.values(model.c)) {
      if (value.startsWith('rgb')) rgbThemes.add(t.id)
      assert.match(roleHex(value), /^#[\da-f]{6}([\da-f]{2})?$/i)
      roleCount++
    }
  }
}
for (const t of kit.backdrops) {
  if (t.id !== 't3-plain') for (const m of ['light', 'dark']) asset(picture(t.id, m))
  compile({ ...fresh(), parts: { scene: t.id } })
}
globalThis.document = { documentElement: { classList: { contains: () => false } } }
for (const e of EFFECTS) {
  assert.ok(sampleArt(e).includes('<style>'))
  compile({ ...fresh(), options: { effects: e.id } })
}
console.log(
  all.length,
  'themes in both modes with exact and custom JSON round trips,',
  kit.backdrops.length,
  'backdrops,',
  EFFECTS.length,
  'effects passed',
)
console.log(roleCount, 'role values in both appearances, including RGB in', rgbThemes.size, 'themes passed')
console.log(layers, 'backdrop layers at full, half and zero strength,', inlays, 'composer inlays passed')
