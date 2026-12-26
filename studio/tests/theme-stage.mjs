// Load the same fixtures, style sheets and role variables used by Studio.
// Keep the browser offline and settle CSS transitions before taking a picture.
import { FRAMES, stageDocument, roleVars } from '../stage.js'
import '../src/fixtures.js'
import { faces, fallbacks } from '../src/preview-type.mjs'
import { readFileSync } from 'node:fs'

export const views = Object.keys(FRAMES)
export async function makeStage(browser, viewport, { scale = 1, reduced = false, systemFonts = false } = {}) {
  const page = await browser.newPage({
    viewport,
    deviceScaleFactor: scale,
    reducedMotion: reduced ? 'reduce' : 'no-preference',
    offline: true,
  })
  page.on('pageerror', (error) => { throw error })
  const type = systemFonts ? '' : fallbacks + faces.map(([family, file]) => {
    const data = readFileSync(new URL('../assets/' + file, import.meta.url)).toString('base64')
    return `@font-face{font-family:"${family}";font-weight:100 900;src:url(data:font/woff2;base64,${data})}`
  }).join('')
  await page.setContent(stageDocument('draft').replace('<style id="roles">', '<style>' + type + '</style><style id="roles">'))
  const markup = Object.fromEntries(views.map(frame => [frame, FRAMES[frame].html]))
  await page.evaluate((html) => {
    window.views = html
    const style = document.createElement('style')
    style.textContent = '@layer proof {*,*::after,*::before{transition:none!important}}'
    document.head.prepend(style)
  }, markup)
  return page
}

export async function render(page, theme, mode, frame, { typing = false, longCode = false } = {}) {
  const roles = { [theme.appearance]: theme.colors, ...theme.variants }
  const vars = '.dark{' + roleVars(roles.dark) + '}:root:not(.dark){' + roleVars(roles.light) + '}'
  await page.evaluate(async ({ mode, css, frame, vars, typing, longCode }) => {
    document.getElementById('sample')?.remove()
    document.body.innerHTML = window.views[frame]
    document.documentElement.className = mode === 'dark' ? 'dark' : ''
    document.getElementById('roles').textContent = vars
    document.getElementById('theme').textContent = css
    if (longCode) {
      const code = document.querySelector('.chat-markdown p code')
      if (!code) throw Error('This view has no inline code')
      code.textContent = 'user.preferences.appearance.settings.preview.getDefaultAppearance()'
      code.parentElement.replaceChildren('Store the setting in ', code, ' then refresh.')
    }
    const field = document.querySelector('.composer-tiptap')
    if (typing && field) {
      field.contentEditable = 'true'
      field.style.color = 'var(--text)'
      field.textContent = 'Check the retry logic on the client and the server. Keep zero as a valid limit, add a test for a missing value, and show me the diff before changing the defaults.'
      field.focus({ preventScroll: true })
      if (document.activeElement !== field) throw Error('Composer did not receive focus')
    }
    // Finish entrances and pause CSS loops. Scroll-driven animations have
    // their own timelines. Leave those at the actual scroll position.
    const animations = document.getAnimations()
    // Record unexpected motion before freezing the stage for inspection.
    window.motion = matchMedia('(prefers-reduced-motion: reduce)').matches
      ? animations.filter(a => a.playState === 'running' && a.effect.getComputedTiming().duration > 0)
        .map(a => a.animationName || 'transition') : []
    for (const animation of animations) {
      if (animation.timeline !== document.timeline) continue
      if (Number.isFinite(animation.effect.getComputedTiming().endTime)) animation.finish()
      else {
        animation.pause()
        animation.currentTime = 1200
      }
    }
    await document.fonts.ready
    await new Promise(requestAnimationFrame)
  }, { mode, css: theme.css, vars, frame, typing, longCode })
}
