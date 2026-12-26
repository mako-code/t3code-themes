// Use Studio's bundled faces for consistent theme previews across systems.
// Only Studio loads these fixed assets. A theme cannot supply a URL.
export const faces = [
  ['Inter', 'inter-latin-opsz-normal.woff2'],
  ['Geist Mono', 'geist-mono-latin-wght-normal.woff2'],
  ['Newsreader', 'newsreader-latin-opsz-normal.woff2'],
]
export const fallbacks = ':root{--font-sans:Inter,system-ui,sans-serif;--font-mono:"Geist Mono",ui-monospace,monospace}'

const loaded = new Map()
export function previewType(doc) {
  const style = doc.createElement('style')
  style.textContent = fallbacks
  doc.head.insertBefore(style, doc.getElementById('roles'))
  for (const [family, file] of faces) {
    if (!loaded.has(file)) {
      const face = new FontFace(family, `url("./assets/${file}")`, { weight: '100 900' })
      loaded.set(file, face.load().catch(() => null))
    }
    loaded.get(file).then(face => {
      if (face && style.isConnected) doc.fonts.add(face)
    })
  }
}
