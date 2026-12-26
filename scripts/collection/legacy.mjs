// Tune the earlier drawings in place. Keep their palettes, animation paths and
// transparent areas, including the rail, game sprites and growing bonsai.
import { image, num, still } from './drawing.mjs'

const heading = 'h1:has([data-draft-project-trigger])::before'
const panel = '[data-workspace-area="conversation"]'
const side = '[data-slot="sidebar-inner"]'
const picture = /--sx-([\w-]+):url\("data:image\/svg\+xml,([^"]+)"\)/g
const animated = /<animate(?:Transform|Motion)? /
const firstLook = (svg) => {
  if (svg.includes("id='underlay'") || !svg.includes("attributeName='stroke-dashoffset'")) return svg
  // With a slow stroke reveal, start from a faint drawing so that even a
  // first paint (or a static thumbnail) reads as the intended silhouette.
  const strokes = [...svg.matchAll(/<path ([^>]+?) stroke-dasharray='[^']+'[^>]*><animate attributeName='stroke-dashoffset'[^>]*fill='freeze'/g)]
  if (!strokes.length) return svg
  const underlay = strokes.map(([, attrs]) => `<path ${attrs}/>`).join('')
  return svg.replace(strokes[0][0], `<g id='underlay' opacity='.45'>${underlay}</g>` + strokes[0][0])
    .replace(/\b(dur|begin)='([\d.]+)s'/g, (_, field, seconds) => `${field}='${num(seconds / 2)}s'`)
}

function emblem(svg, family) {
  const clean = firstLook(svg)
    .replace(/opacity='0'>(<animate attributeName='opacity' values=')0;1'([^>]*fill='freeze')/g,
      "opacity='.35'>$1.35;1'$2")
  switch (family) {
    case 'Obsidian':
      return clean.replaceAll("stop-opacity='.16'", "stop-opacity='.38'")
        .replace("stop-opacity='.03'", "stop-opacity='.08'")
        .replace("stroke-opacity='.16'", "stroke-opacity='.52'")
        .replace("stroke-opacity='.22'", "stroke-opacity='.7'")
        .replaceAll("stroke-width='.8'", "stroke-width='1.15'")
    case 'Carbon':
      return clean.replace("stroke-opacity='.24'", "stroke-opacity='.64'")
        .replace("stroke-opacity='.13'", "stroke-opacity='.32'")
        .replace("stroke-opacity='.08'", "stroke-opacity='.26'")
        .replace("stroke-opacity='.1'", "stroke-opacity='.22'")
        .replaceAll("stroke-width='1.2'", "stroke-width='1.75'")
    case 'Nocturne':
      return clean.replaceAll("stroke-width='.9'", "stroke-width='1.45'")
    case 'Vellum':
      return clean.replaceAll("stroke-width='1.3'", "stroke-width='1.8'")
    case 'Classic':
      return clean.replace("stroke-width='1.1'", "stroke-width='1.45'")
    case 'Jubilee':
      // Start the bounce inside the viewBox so the tops are never cut off.
      return clean.replaceAll("values='0 -46;0 0;0 -9;0 0'", "values='0 -23;0 0;0 -6;0 0'")
    case 'Pebble':
      return clean.replace(/begin='(0|1\.5|3)s' repeatCount='indefinite'/g, (_, s) =>
        `begin='${(+s - 4.5)}s' repeatCount='indefinite'`)
    default:
      return clean
  }
}

// The earlier art is already subdued inside the SVG. Avoid compounding a faint
// fill with a second low opacity on the whole drawing.
const strength = {
  hanami: { art: .86 }, rainlight: { 'actor-2': .95 }, evergreen: { art: .92 },
  basalt: { 'actor-2': .92 }, ukiyo: { art: .95 },
  lanternlight: { actor: .94 }, yuletide: { 'actor-2': .88 }, hallows: { actor: .88, moon: .91 },
  lunar: { 'actor-2': .93 }, diwali: { 'actor-2': .92, art: .9 },
  'pixel-overworld': { art: .92, 'actor-2': .91 }, 'pixel-campfire': { art: .96, 'actor-2': .87 },
  'pixel-cosmos': { actor: .92, art: .86 }, 'pixel-dungeon': { actor: .87 },
  'pixel-hamlet': { 'actor-2': .94 }, 'pixel-express': { art: .95 },
  'pixel-liftoff': { 'actor-2': .84 }, 'pixel-metropolis': { art: .8, 'actor-2': .95 },
  'pixel-reef': { 'actor-2': .86 },
  circuit: { actor: .95 }, orrery: { actor: .9 }, bonsai: { art: .92, tree: .83, bloom: .88 },
}

// Most sprites have a second set of opacities on the strokes themselves.
// Clear the faintest details without losing brighter windows and highlights.
const strokeFloor = {
  'pixel-overworld': { 'actor-2': .17 },
  'pixel-campfire': { 'actor-2': .54 },
  'pixel-metropolis': { 'actor-2': .37 },
  'pixel-cosmos': { art: .37 },
  'pixel-liftoff': { 'actor-2': .52 },
  'pixel-reef': { 'actor-2': .39 },
  'pixel-dungeon': { actor: .46 },
}

function tune(svg, item, key) {
  const id = item.id.slice(3)
  if (key === 'hero') {
    if (id === 'counter') {
      // Start on 1010. Retain the two lit bits in the reduced-motion emblem.
      svg = svg.replaceAll("fill-opacity='.25'", "fill-opacity='.4'")
        .replace(/(<rect x='(?:24|60)' [^>]+) opacity='0'/g, "$1 opacity='1'")
        .replaceAll("calcMode='discrete' values='0;1' dur=", "calcMode='discrete' values='0;1' begin='-5s' dur=")
    }
    return emblem(svg, item.group)
  }
  const alpha = strength[id]?.[key]
  let out = alpha ? svg.replace(/^<svg([^>]*?) opacity='[\d.]+'/, `<svg$1 opacity='${alpha}'`) : svg
  const floor = strokeFloor[id]?.[key] || (key === 'sun' && item.group === 'Pixel' ? .33 : 0)
  if (floor) out = out.replace(/stroke-opacity='([\d.]+)'/g, (s, a) => +a < floor ? `stroke-opacity='${floor}'` : s)
  if (id === 'atoll' && key === 'actor') out = out.replace(/fill-opacity='[\d.]+'/, "fill-opacity='.46'")
  if (id === 'atoll' && key === 'actor-2') {
    out = out.replace(/fill-opacity='[\d.]+'/, "fill-opacity='.29'")
    if (!out.includes("id='sand'")) {
      const ink = out.match(/fill='(#[\da-f]+)'/i)[1]
      const sand = `<g id='sand' fill='${ink}'><path opacity='.16' d='M0 118Q40 108 95 120T207 117T360 118V130H0Z'/>` +
        `<path opacity='.18' d='M0 125Q59 132 124 120T243 121T360 125V130H0Z'/>` +
        `<path fill='none' stroke='${ink}' opacity='.36' d='M76 84a4 4 0 1 1 0 .1M84 71a2 2 0 1 1 0 .1M197 99a3 3 0 1 1 0 .1M329 53a5 5 0 1 1 0 .1M321 38a2 2 0 1 1 0 .1'/></g>`
      out = out.replace('</svg>', sand + '</svg>')
    }
  }
  if (id === 'pixel-campfire' && key === 'art') {
    out = out.replace(/fill-opacity='0\.0[78]'/, "fill-opacity='.15'")
  }
  if (id === 'pixel-hamlet' && key === 'art') {
    out = out.replace("viewBox='0 0 160 34' shape-rendering", "viewBox='0 0 160 34' preserveAspectRatio='none' shape-rendering")
  }
  if (id === 'pixel-hamlet' && key === 'actor-2') {
    out = out.replace(/fill-opacity='0\.2'/, "fill-opacity='.37'")
      .replace(/fill-opacity='0\.1(?:6|440+2)'/, "fill-opacity='.26'")
      .replace(/fill-opacity='0\.(?:3|27)'/, "fill-opacity='.44'")
      .replaceAll("fill-opacity='.55'", "fill-opacity='.8'")
  }
  if (id === 'laserdisc' && key === 'art') out = out.replace(/fill-opacity='[\d.]+'/, "fill-opacity='.44'")
  if (id === 'basalt' && key === 'actor-2') {
    out = out.replace("stop-opacity='.12'", "stop-opacity='.24'")
      .replace("stop-opacity='.27'", "stop-opacity='.61'")
      .replace("stop-opacity='.15'", "stop-opacity='.33'")
  }
  if (id === 'pixel-liftoff' && key === 'art') {
    out = out.replace("viewBox='0 0 160 30' shape-rendering", "viewBox='0 0 160 30' preserveAspectRatio='none' shape-rendering")
  }
  return out
}

export function stillFrame(svg) {
  let index = 0
  // Without their motion paths these groups would sit at the drawing origin.
  // Keep the entire school of fish, flock of birds or colony of bats in view.
  if (svg.includes('<animateMotion')) {
    const position = { '520 240': '314 89', '320 160': '167 55', '420 220': '219 78' }
    const point = position[svg.match(/viewBox='0 0 (\d+ \d+)'/)?.[1]]
    if (point) svg = svg.replace(/^(<svg [^>]+>)<g /, `$1<g transform='translate(${point})' `)
    // Sundial and Attractor each have one moving point on a fixed line.
    svg = svg.replace(/<circle (r='[48]' fill='[^']+')><animateMotion [^>]+><mpath href='#([ae])'\/><\/animateMotion>/,
      (_, fill, track) => `<circle cx='60' cy='${track === 'a' ? 21 : 42}' ${fill}>`)
  }
  return still(svg
    .replace(/<g id='underlay'.*?<\/g>/g, '')
    .replace(/stroke-dashoffset='[\d.]+'/g, "stroke-dashoffset='0'")
    .replace(/ opacity='(?:0|.35)'>(?=<animate attributeName='opacity' values='(?:0|.35);1'[^>]*fill='freeze')/g, '>')
    .replace(/rx='6' ry='3' stroke-width='1.2' opacity='0'/g, () => {
      const r = 18 + index++ * 15
      return `rx='${r}' ry='${r / 2}' stroke-width='1.2' opacity='.55'`
    }))
}

// A pale part of the drawing can lie under the timeline at specific widths.
// Soften only that band, keeping the detail in the empty conversation.
const conversation = ':root:not(:has([data-draft-project-trigger])) '
function shade(css, opacity, height = 0) {
  const selector = panel + '{background-image:'
  const start = css.indexOf(selector + 'var(--sx-', css.indexOf(panel + '{isolation:isolate'))
  if (css.includes('--sx-shade:')) return css
  if (start < 0) throw Error('Missing backdrop layer')
  const end = css.indexOf('}', start)
  const size = Math.abs(height)
  const direction = height < 0 ? 'to top,' : ''
  const band = size ? `${direction}var(--sx-shade,transparent) 0 ${size}px,transparent ${size + 45}px` : 'var(--sx-shade,transparent) 0 100%'
  const layer = css.slice(start, end)
    .replace(selector, selector + 'linear-gradient(' + band + '),')
    .replace('background-size:', 'background-size:100% 100%,')
    .replace('background-position:', 'background-position:0 0,')
    .replace('background-repeat:', 'background-repeat:no-repeat,')
    .replace(/background-repeat:(?:no-repeat,)*no-repeat!important/, 'background-repeat:no-repeat!important')
  const rule = `${conversation}${panel}{--sx-shade:color-mix(in srgb,var(--sx-canvas) ${opacity}%,transparent)}`
  return css.slice(0, start) + rule + '\n' + layer + css.slice(end)
}

function place(css, id) {
  // An opaque second mask adds no fade. In WebKit compositing it with the
  // smaller instrument can paint the whole area *outside* its rectangle.
  css = css.replace(/(var\(--sx-actor\)[^;{}]+ no-repeat),linear-gradient\(#000,#000\);(?:-webkit-mask-composite:source-in|mask-composite:intersect);/g, '$1;')
  // The little instruments in Lab are well clear of the title on tall phones.
  // Preserve the gentle mask when there really is a shortage of height.
  css = css.replace(/@media\(max-height:42rem\),\(max-width:50rem\)\{([^{}]+)\{filter:opacity\(\.21\)\}\}/,
    '@media(max-height:42rem){$1{opacity:.21}}@media(min-height:42.01rem) and (max-width:50rem){$1{opacity:.71}}')
    .replaceAll('filter:opacity(.71)', 'opacity:.71')
    .replaceAll('filter:opacity(.21)', 'opacity:.21')
  // Start long reveals partway through a cycle. The first impression should
  // include a few puzzle pieces, branches or cells, even on a short visit.
  const lead = { 't3-pixel-pentomino': 9, 't3-branches': 15, 't3-rule-110': 14, 't3-maze': 12 }[id]
  if (lead) {
    css = css.replace(/:root\{--sx-actor:url\("[^"]+"\)\}/, layer =>
      layer.replace(/(dur='[\d.]+s') repeatCount=/g, `$1 begin='-${lead}s' repeatCount=`))
  }
  // Keep the first column clear as activity labels scroll past the lights.
  // All these bands are confined to the illustration's actual height.
  const strip = {
    't3-hanami': [47, 150],
    't3-yuletide': [73, 44],
    't3-diwali': [68, 50],
    't3-hallows': [43, 220],
    't3-pixel-dungeon': [76, 84],
    't3-pixel-metropolis': [71, 96],
    't3-pixel-liftoff': [66, 160],
    't3-basalt': [60, -202],
  }[id]
  if (strip) css = shade(css, ...strip)
  switch (id) {
    case 't3-crt':
    case 't3-crt-amber':
      // Keep the phosphor halo close to the glyphs. A five-pixel blur
      // joins strokes across the spaces in small code and status text.
      return css.replace(/--sx-bloom:0 0 [59]px rgb\(([^)]+) \/ 0\.5\)/, '--sx-bloom:0 0 3px rgb($1 / 0.32)')
        .replace('[data-sidebar-row],[data-chat-header]{text-shadow:var(--sx-bloom)}', '')
    case 't3-countdown':
    case 't3-hilbert':
    case 't3-pixel-reef': {
      // These actors sit on a masked pseudo-element above the background.
      // A firework can pass over the first status line on a wide phone.
      const active = ':root:has(.chat-markdown[data-streaming],.live-tool-shine) ' + panel
      if (id === 't3-pixel-reef') {
        css = css.replace(active + '::after{opacity:1}', conversation + panel + '::after{opacity:.57}')
      }
      return css.replace(active + '::before{opacity:1}',
        conversation + panel + '::before{opacity:' + (id === 't3-countdown' ? '.28' : '.46') + '}')
    }
    case 't3-ukiyo':
      // Keep the crest out of the way of the active file name.
      return css.replace(':root:has(.chat-markdown[data-streaming],.live-tool-shine) ' + panel + '::before{opacity:1}',
        ':root:not(:has([data-draft-project-trigger])) ' + panel + '::before{opacity:.34}')
    case 't3-laserdisc':
      // The sun shares the last few lines of short conversations. Dim that
      // layer during a chat, leaving the grid and the empty screen intact.
      return shade(css.replace('right 12% bottom 21%', 'right 10% bottom 12%')
        .replace('transform-origin:50% 100%;-webkit-mask:linear-gradient(transparent,#000 45%)',
          'transform-origin:50% 100%;transform:perspective(300px) rotateX(58deg);-webkit-mask:linear-gradient(transparent,#000 45%)')
        .replace('opacity:.55;animation:sx-grid', 'opacity:.82;animation:sx-grid'), 83)
    case 't3-counter':
      // The four low bits match the emblem. Keep the bit display and both
      // hexadecimal digits in sync for the live clock and its still frame.
      return css.replace(/:root\{--sx-actor:url\("data:image\/svg\+xml,([^"]+)"\)\}/g, (_, encoded) => {
        const counter = decodeURIComponent(encoded)
          .replaceAll("calcMode='discrete' values=", "calcMode='discrete' begin='-42s' values=")
          .replace(/(<rect x='(?:216|154|92)' y='27' [^>]+) opacity='0'/g, "$1 opacity='1'")
          .replace(/(<text x='(226|245)' y='112') opacity='[01]'>([\dA-F])/g, (_, start, x, digit) => {
            const on = digit === (x === '226' ? '2' : 'A')
            return `${start} opacity='${on ? 1 : 0}'>${digit}`
          })
        return ':root{--sx-actor:' + image(counter) + '}'
      })
    case 't3-atoll':
      return css.replace('520px 240px,360px 130px', 'min(100%,520px) auto,360px 130px')
    case 't3-pixel-hamlet':
      return css.replace('472px 160px,640px 136px', 'min(96%,472px) auto,640px 76px')
        .replace('right 28px bottom 110px', 'right 4% bottom 12px')
        .replace('right 28px bottom 42px', 'right 4% bottom 12px')
    case 't3-pixel-metropolis':
      return css.replace('right 190px top 40px', 'right clamp(0px,100% - 20px,190px) top 40px')
        .replaceAll(':root:not(.dark) :root:has(', ':root:not(.dark):has(')
    case 't3-pixel-campfire':
      return css.replace('right 132px bottom 0', 'right 132px bottom 12px')
    case 't3-pixel-cosmos':
      // The saucer flies across the activity label in narrow conversations.
      // Leave it bright on the empty screen, give the timeline a quiet sky.
      return css.replace('right 248px top 96px', 'right min(248px,59%) top 96px')
        .replace('background-repeat:no-repeat,no-repeat,no-repeat,repeat,no-repeat!important}\n' + panel + '::after',
          'background-repeat:no-repeat,no-repeat,no-repeat,repeat,no-repeat!important}\n' +
          ':root:not(:has([data-draft-project-trigger])) ' + panel +
          '::before{background:linear-gradient(var(--sx-canvas) 135px,transparent 202px);opacity:.79}\n' + panel + '::after')
    case 't3-sidekick':
      return css.replace('[data-chat-composer-form]{position:relative}\n[data-chat-composer-form]::before',
        '[data-chat-composer-form]{position:relative}\n' + conversation +
        '[data-chat-composer-form]{margin-top:26px}\n[data-chat-composer-form]::before')
    case 't3-pixel-express':
      return css.replace('0 calc(100% - 112px),right', '0 100%,right')
        .replaceAll('inset:auto -640px 112px 0', 'inset:auto -640px 0 0')
        // The locomotive sits on top of the composer. Leave the last line
        // of a long conversation clear of its cars and smoke.
        .replace('[data-chat-composer-form]{position:relative}\n[data-chat-composer-form]::before',
          '[data-chat-composer-form]{position:relative}\n:root:not(:has([data-draft-project-trigger])) [data-chat-composer-form]{margin-top:30px}\n[data-chat-composer-form]::before')
        .replace('@media (prefers-reduced-motion:reduce){[data-chat-composer-form]::before{content:none}}', '')
    case 't3-pixel-liftoff':
      return css.replace('60px 120px,640px 120px', '60px 120px,100% 120px')
    case 't3-bonsai':
      if (!css.includes(conversation + panel + '::before')) {
        const tree = conversation + panel
        css = css.replace('@keyframes sx-grow{', tree + '::before,' + tree + '::after{opacity:.42}\n@keyframes sx-grow{')
      }
      return css.replace('right 85px bottom 110px', 'right 59px bottom 10px')
        .replaceAll('inset:auto 30px 152px auto;width:230px;height:210px',
          'inset:auto 25px 52px auto;width:188px;height:172px')
    case 't3-basalt':
      return css.replace('420px 230px,100% 100%', 'min(96%,380px) 202px,100% 100%')
        .replace('right 3% bottom 84px', 'right 3% bottom 0')
        .replace('at 78% 76%,var(--sx-lava)', 'at 78% 88%,var(--sx-lava)')
    default:
      return css
  }
}

// Store stills in the same format as the scene. The Studio strength and palette
// controls must also reach the fallback for people who prefer reduced motion.
export function legacy(css, item) {
  if (!css.includes('height:84px;background:var(--sx-hero)')) return css
  // Remove a previous copy before rebuilding.
  css = css.replace(/(@media \(prefers-reduced-motion:reduce\)\{\n?)(?:(?:\.dark|:root:not\(\.dark\))\{--sx-canvas:[^}]*\})+/g, '$1')
  const frames = []
  css = css.replace(/^(\.dark|:root:not\(\.dark\))\{(--sx-canvas:[^;}]+)(;[^}]+)\}$/gm, (_, selector, canvas, body) => {
    const replacements = []
    const pictures = body.replace(picture, (original, key, encoded) => {
      const svg = tune(decodeURIComponent(encoded), item, key)
      if (animated.test(svg)) replacements.push(`--sx-${key}:${image(stillFrame(svg))}`)
      return `--sx-${key}:${image(svg)}`
    })
    if (replacements.length) frames.push(selector + '{' + [canvas, ...replacements].join(';') + '}')
    return selector + '{' + canvas + pictures + '}'
  })
  // Older exports either hide all actors or carry individual frozen layers.
  // Refresh those blocks without disturbing the theme's non-scene motion rules.
  const start = css.indexOf(panel + '{isolation:isolate')
  const header = css.slice(0, start)
  // Shared alpha masks are not part of either colour block. Some of them
  // already have hand-authored stills. Retain those, freeze the rest here.
  const [active, ...reduced] = css.slice(start).split('@media (prefers-reduced-motion:reduce){')
  const mask = active.match(/:root\{--sx-actor:url\("[^"]+"\)\}/)?.[0]
  if (mask && /%3Canimate/.test(mask) && !reduced.some(block => block.includes(':root{--sx-actor:'))) {
    frames.push(mask.replace(picture, (_, key, encoded) => `--sx-${key}:${image(stillFrame(decodeURIComponent(encoded)))}`))
  }
  const body = css.slice(start)
    .replace(/(?:\.dark|:root:not\(\.dark\))\{--sx-(?!(?:canvas|r-card):)[\w-]+:url\("data:image\/svg\+xml,[^}]+\}\n?/g, '')
    .replace(heading + '{content:none}' + panel, heading + '{animation:none!important}' + panel)
    .replace(panel + ',' + side + '{--sx-actor:none;--sx-actor-2:none;--sx-pc:transparent}', '')
    .replace(/@media \(prefers-reduced-motion:reduce\)\{\n?(?=(?::root\{--sx-[^}]+\}\n?)?\[data-workspace-area="conversation"\]::before)/,
      (match) => match + frames.join(''))
  return place(header + body, item.id)
}
