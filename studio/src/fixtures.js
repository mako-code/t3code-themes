import { FRAMES } from '../stage.js'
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

export { FRAMES }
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
function seedColours(hex, turn) {
  return { accent: hex, accent2: harmony(hex, turn), tint: hex }
}
export { roll, harmony, seedColours }
