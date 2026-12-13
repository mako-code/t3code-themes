import { build } from 'esbuild'
import { createHash } from 'node:crypto'
import { copyFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

process.chdir(fileURLToPath(new URL('.', import.meta.url)))
const text = (file) => readFileSync(file, 'utf8')
const themes = JSON.parse(text('../themes.json'))
const themeHash = createHash('sha256')
for (const { file } of themes) themeHash.update(text('../' + file))

const result = await build({
  absWorkingDir: process.cwd(),
  entryPoints: ['src/app.jsx'],
  outfile: 'assets/studio.js',
  bundle: true,
  format: 'esm',
  jsx: 'automatic',
  target: 'es2022',
  supported: { 'template-literal': false },
  minify: true,
  legalComments: 'eof',
  metafile: true,
  external: ['node:*'],
  banner: {
    js: '/*! T3 Theme Studio · Copyright (c) 2026 mako · SPDX-License-Identifier: MIT\n * Includes Somnus components and third-party software. See ../vendor/SOMNUS-LICENSE.txt and ../NOTICES.txt. */',
  },
  define: {
    'process.env.NODE_ENV': '"production"',
    THEME_REVISION: JSON.stringify(themeHash.digest('hex').slice(0, 12)),
  },
})
copyFileSync(
  'node_modules/@fontsource-variable/geist/files/geist-latin-wght-normal.woff2',
  'assets/geist.woff2',
)
const css = ['somnus', 'gallery', 'panels'].map((name) => text('src/' + name + '.css')).join('\n')
writeFileSync('assets/index.css', css)

const deps = new Set(['@fontsource-variable/geist'])
for (const [file, input] of Object.entries(result.metafile.outputs['assets/studio.js'].inputs)) {
  const match = file.match(/^node_modules\/((?:@[^/]+\/)?[^/]+)\//)
  if (match && input.bytesInOutput) deps.add(match[1])
}
const notices = new Map()
for (const name of [...deps].sort()) {
  const folder = 'node_modules/' + name + '/'
  const licence = ['LICENSE', 'LICENSE.txt', 'LICENSE.md', 'LICENSE.MD', 'LICENSE.TXT']
    .map((file) => folder + file)
    .find(existsSync)
  if (!licence) throw Error('Missing licence for ' + name)
  const content = text(licence)
    .trim()
    .replace(/\r\n?/g, '\n')
    .replace(/[ \t]+$/gm, '')
  if (!notices.has(content)) notices.set(content, [])
  notices.get(content).push(name)
}
writeFileSync(
  'NOTICES.txt',
  [...notices].map(([content, names]) => names.join(', ') + '\n\n' + content).join('\n\n') + '\n',
)

const assets = /(\.\/assets\/(?:studio\.js|index\.css))\?v=[0-9a-f]{12}/g
const page = text('index.html').replace(assets, '$1?v=000000000000')
if (page.match(assets)?.length !== 2) throw Error('Missing versioned Studio script or stylesheet')
const key = createHash('sha256')
  .update(page)
  .update(text('assets/studio.js'))
  .update(css)
  .digest('hex')
  .slice(0, 12)
writeFileSync('index.html', page.replace(assets, '$1?v=' + key))
console.log('Studio cache key', key)
