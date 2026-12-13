import { spawn } from 'node:child_process'
import { createWriteStream, mkdirSync, writeFileSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import { testSite } from './site.mjs'
process.chdir(fileURLToPath(new URL('../', import.meta.url)))
const out = resolve(process.env.STUDIO_REPORT || 'verification/latest')
const site = process.env.STUDIO_URL ? null : await testSite()
const env = {
  ...process.env,
  STUDIO_URL: process.env.STUDIO_URL || site.url,
  STUDIO_OLD_URL: process.env.STUDIO_OLD_URL || site?.old,
  GEOMETRY_OUT: resolve(out, 'geometry'),
  A11Y_OUT: resolve(out, 'accessibility'),
}
const suites = [
  'validate',
  'check',
  'extras',
  'overlays',
  'keyboard',
  'gestures',
  'motion',
  'preview-check',
  'popup-check',
  'popup-resize',
  'projects-check',
  'controls-check',
  'import-check',
  'migration-check',
  'loading-check',
  'workflow-check',
  'layout-check',
  'accessibility-check',
  'catalogue-check',
  'roles-check',
  'burst-check',
]
const checks = process.argv.length > 2 ? process.argv.slice(2) : suites
for (const check of checks) if (!suites.includes(check)) throw Error('Unknown test ' + check)
mkdirSync(out, { recursive: true })
const results = []
function run(name) {
  return new Promise((resolveStatus, reject) => {
    const file = resolve(out, name + '.log')
    const log = createWriteStream(file)
    log.on('error', reject)
    const proc = spawn(process.execPath, ['tests/' + name + (name === 'validate' ? '.mjs' : '.cjs')], {
      env,
      stdio: ['ignore', 'pipe', 'pipe'],
    })
    proc.stdout.pipe(log, { end: false })
    proc.stderr.pipe(log, { end: false })
    proc.on('error', reject)
    proc.on('close', (code) =>
      log.end(() => {
        if (code !== 0) {
          process.exitCode = 1
          console.error(readFileSync(file, 'utf8').slice(-2600))
        }
        console.log(name, code === 0 ? 'passed' : 'failed, see ' + file)
        results.push(name + ' ' + (code ?? 'interrupted'))
        writeFileSync(resolve(out, 'status.log'), results.join('\n') + '\n')
        resolveStatus()
      }),
    )
  })
}
async function worker() {
  while (checks.length) await run(checks.shift())
}
try {
  await Promise.all([worker(), worker()])
} finally {
  site?.close()
}
