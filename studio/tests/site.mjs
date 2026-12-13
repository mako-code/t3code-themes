import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname, resolve } from 'node:path'

const types = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.js': 'text/javascript',
  '.mjs': 'text/javascript',
  '.json': 'application/json',
}

export async function testSite() {
  const roots = new Map([['t3code-themes', resolve('..')]])
  if (process.env.STUDIO_OLD_ROOT) roots.set('previous', resolve(process.env.STUDIO_OLD_ROOT))
  const server = createServer(async (req, res) => {
    const { pathname, searchParams } = new URL(req.url, 'http://localhost')
    const [, prefix, ...parts] = pathname.split('/')
    const root = roots.get(prefix)
    let file = parts.join('/')
    if (!file || file.endsWith('/')) file += 'index.html'
    const type = types[extname(file)]
    // Catch stale unversioned app, theme and stylesheet requests on the Pages subpath.
    const allowed =
      /^(?:studio\/(?:assets\/[^/]+|scenes\/[^/]+|(?:index\.html|stage\.js|customize\.mjs|parts\.json|swatches\.svg))|themes\/[^/]+\.json|screenshots\/[^/]+\/[^/]+\.webp|themes\.json|index\.html)$/
    const versioned = /\.(m?js|css|json)$/.test(file)
    if (!root || !type || !allowed.test(file) || (versioned && !searchParams.get('v'))) {
      res.writeHead(404).end()
      return
    }
    try {
      const data = await readFile(resolve(root, file))
      res.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'no-store' })
      res.end(data)
    } catch {
      res.writeHead(404).end()
    }
  })
  await new Promise((ok, fail) => server.once('error', fail).listen(0, '127.0.0.1', ok))
  const host = 'http://127.0.0.1:' + server.address().port
  return {
    url: host + '/t3code-themes/studio/',
    old: roots.has('previous') ? host + '/previous/studio/' : undefined,
    close: () => server.close(),
  }
}
