import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { build } from 'esbuild'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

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
const rgbThemes = new Set()
let roleCount = 0
for (const t of all) {
  assert(art.has(t.id))
  const source = read('../' + t.file)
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
