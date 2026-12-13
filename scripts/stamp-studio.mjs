// Give the Studio modules and theme requests one cache key on GitHub Pages.
// Strip the previous key before hashing so two runs give the same result.
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';

const files = [
  'studio/index.html', 'studio/assets/studio.js', 'studio/assets/index.css',
  'studio/stage.js', 'studio/customize.mjs', 'studio/parts.json', 'themes.json',
];
const imports = /(\.\.?\/(?:assets\/(?:studio\.js|index\.css)|stage\.js|customize\.mjs))\?v=[a-f0-9]+(?=["'])/g;
const hash = createHash('sha256');
const entries = [];
for (const file of files) {
  const path = new URL('../' + file, import.meta.url);
  const source = readFileSync(path, 'utf8');
  if (file === 'studio/index.html' || file === 'studio/assets/studio.js') {
    if (source.match(imports)?.length !== 2) throw Error('Check versioned imports in ' + file);
    entries.push({path, source});
    hash.update(source.replace(imports, '$1'));
  } else hash.update(source);
}
const key = hash.digest('hex').slice(0, 12);
for (const {path, source} of entries) {
  const stamped = source.replace(imports, '$1?v=' + key);
  if (source !== stamped) writeFileSync(path, stamped);
}
console.log('Studio cache key', key);
