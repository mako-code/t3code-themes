// Repeat the 68 renders per theme in docs/theme-audit.md. Keep the underlying
// per-label reports separate so the lowest result can be inspected afterwards.
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: { out: { type: 'string' }, jobs: { type: 'string', default: '4' } },
})
const studio = fileURLToPath(new URL('../', import.meta.url))
const out = resolve(values.out || join(studio, 'verification/audit'))
const catalogue = JSON.parse(readFileSync(join(studio, '../themes.json')))
const ids = new Set(positionals.map(id => id.startsWith('t3-') ? id : 't3-' + id))
const selected = catalogue.filter(t => !ids.size || ids.has(t.id))
const missing = [...ids].filter(id => !selected.some(t => t.id === id))
if (missing.length) throw Error('Unknown theme IDs: ' + missing.join(', '))

const all = 'draft,working,program,resting,controls'
const cases = [
  ['desktop', '1200x750', all],
  ['phone', '390x760', all],
  ['small', '320x568', all, '--reduced'],
  ['webkit-desktop', '1200x750', all, '--webkit', '--reduced'],
  ['webkit-phone', '390x760', all, '--webkit', '--reduced'],
  ['compact', '585x440', 'draft', '--reduced'],
  ['typing', '390x760', 'draft,working', '--typing'],
  ['wrap', '390x760', 'working', '--long-code'],
  ['wrap-small', '320x568', 'working', '--long-code', '--reduced'],
  ['webkit-wrap-small', '320x568', 'working', '--webkit', '--long-code', '--reduced'],
  ['fields', '1200x750', 'working,controls', '--fields', '--reduced'],
  ['fields-small', '320x568', 'controls', '--fields', '--reduced'],
]

const results = new Map(selected.map(({ id }) => [id, { id, frames: 0, samples: 0, minimum: Infinity }]))
for (const [name, size, frames, ...flags] of cases) {
  const dir = join(out, name)
  console.log(name, size, frames, ...flags)
  const run = spawnSync(process.execPath, [
    join(studio, 'tests/render-themes.mjs'), '--scan', '--no-images', '--jobs', values.jobs,
    '--out', dir, '--viewport', size, '--frames', frames, ...flags, ...ids,
  ], { stdio: 'inherit' })
  if (run.error) throw run.error
  if (run.status !== 0) throw Error(name + ' failed. See ' + dir)

  const seen = new Set()
  for (const { id, frame, mode, scores } of JSON.parse(readFileSync(join(dir, 'report.json')))) {
    const row = results.get(id)
    const key = [id, mode, frame].join(' ')
    assert.ok(row && !seen.has(key), 'Unexpected render ' + key)
    seen.add(key)
    row.frames++
    if (flags.includes('--fields')) {
      assert.ok(Object.keys(scores).some(k => k.startsWith('Field ·')), 'No form text in ' + key)
    }
    for (const [label, score] of Object.entries(scores)) {
      row.samples++
      if (score < row.minimum) Object.assign(row, { minimum: score, test: name, mode, frame, label })
    }
  }
  for (const { id } of selected) {
    for (const mode of ['dark', 'light']) {
      for (const frame of frames.split(',')) {
        const key = [id, mode, frame].join(' ')
        assert.ok(seen.has(key), 'Missing render ' + key)
      }
    }
  }
}

const themes = [...results.values()]
const total = field => themes.reduce((sum, row) => sum + row[field], 0)
const minimum = Math.min(...themes.map(t => t.minimum))
const summary = { frames: total('frames'), samples: total('samples'), minimum, themes }
writeFileSync(join(out, 'summary.json'), JSON.stringify(summary, null, 2) + '\n')
console.log(themes.length, 'themes,', summary.frames, 'renders,', summary.samples, 'samples, minimum', minimum)
