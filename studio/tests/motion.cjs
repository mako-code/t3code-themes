const { chromium, webkit } = require('playwright-core')
const assert = require('node:assert/strict')
const url = process.env.STUDIO_URL
const viewports = [
  [390, 844],
  [320, 568],
  [568, 320],
  [844, 390],
  [851, 390],
  [1024, 768],
  [1440, 900],
]
async function verify(b, [width, height]) {
  const phone = width <= 850,
    p = await b.newPage({
      viewport: { width, height },
      isMobile: phone,
      hasTouch: phone,
      reducedMotion: 'no-preference',
    })
  const errors = []
  p.on('pageerror', (err) => errors.push(err.message))
  p.setDefaultTimeout(7000)
  const click = (name) => p.getByRole('button', { name, exact: true }).first().click()
  const wait = () =>
    p.evaluate(async () => {
      await Promise.allSettled(
        document
          .getAnimations()
          .filter((a) => a.effect.getTiming().iterations !== Infinity)
          .map((a) => a.finished),
      )
    })
  const fit = async (selector) =>
    p.evaluate(
      (sel) =>
        Array.from(document.querySelectorAll(sel))
          .filter((x) => x.offsetWidth && x.scrollWidth > x.clientWidth + 2)
          .map((x) => x.textContent.trim().slice(0, 30)),
      selector,
    )
  try {
    await p.goto(url + 'index.html')
    await p.locator('.feature').waitFor()
    await p.evaluate(() => document.fonts.ready)
    const heights = []
    for (let i = 0; i < 5; i++) {
      await click('Next feature')
      heights.push(
        await p.evaluate(() => [
          document.querySelector('.feature').offsetHeight,
          document.querySelector('.story .row').offsetTop,
        ]),
      )
    }
    if (new Set(heights.map(String)).size > 1) errors.push('moving carousel ' + JSON.stringify(heights))
    await click('Open theme')
    for (const tool of ['Effects', 'Style', 'Layers', 'More', 'Art']) {
      await click(tool)
      if (tool === 'Layers') await click('Gradient')
      await wait()
      const bad = await fit(
        '.viewbar .menu span, .surface .menu span, .sn-row button, .sn-btn, .sn-dock button',
      )
      if (bad.length) errors.push(tool + ' overflow ' + bad.join(', '))
      const drift = await p.evaluate(() => {
        const box = (s) => document.querySelector(s).getBoundingClientRect()
        const i = box('.sn-dock i'),
          button = box('.sn-dock button[aria-pressed=true]')
        return Math.round(Math.max(Math.abs(i.x - button.x), Math.abs(i.y - button.y)))
      })
      if (drift > 2) errors.push(tool + ' dock off by ' + drift)
    }
    const wall = p.locator('.artWall')
    await wall.evaluate((el) => (el.scrollTop = 500))
    await click('Full preview')
    await click('Close full preview')
    await wait()
    if (Math.abs((await wall.evaluate((el) => el.scrollTop)) - 500) > 3) errors.push('lost art scroll')
    if (phone && width < height) {
      const grip = p.locator('.handle button')
      await click('Resize tools')
      await wait()
      const box = await grip.boundingBox()
      await p.mouse.move(box.x + 50, box.y + 10)
      await p.mouse.down()
      await p.mouse.move(box.x + 50, height - 10, { steps: 10 })
      await p.mouse.up()
      await wait()
      const visible = (await wall.boundingBox()).height
      if (visible < 89) errors.push('backdrop area ' + Math.round(visible))
    }
    await click('Style')
    await wait()
    await p.evaluate(() => {
      window.writes = 0
      const old = Storage.prototype.setItem
      Storage.prototype.setItem = function (k, v) {
        if (k === 't3Drafts') window.writes++
        return old.call(this, k, v)
      }
    })
    await p.locator('.projectTitle input').fill('')
    await p.keyboard.type('Test smooth editing')
    await p.locator('.projectTitle input').blur()
    const writes = await p.evaluate(() => window.writes)
    if (writes > 3) errors.push(writes + ' storage writes while typing')
    await p.reload()
    await p.locator('.projectTitle input').waitFor()
    assert.equal(await p.locator('.projectTitle input').inputValue(), 'Test smooth editing')
    await p.emulateMedia({ reducedMotion: 'reduce' })
    await p.locator('html.still').waitFor()
    await click('Art')
    await click('Effects')
    await click('Style')
    const animated = await p.evaluate(
      () =>
        document.getAnimations().filter((a) => a.playState === 'running' && a.effect.getTiming().duration > 0)
          .length,
    )
    if (animated) errors.push(animated + ' animations in reduced motion')
  } catch (e) {
    errors.push(e.message.slice(0, 185))
  } finally {
    await p.close()
  }
  if (errors.length) process.exitCode = 1
  console.log(b.browserType().name(), width, errors.length ? errors.join(' | ') : 'passed')
}
;(async () => {
  for (const engine of [chromium, webkit]) {
    const b = await engine.launch()
    try {
      for (let i = 0; i < viewports.length; i += 3)
        await Promise.all(viewports.slice(i, i + 3).map((v) => verify(b, v)))
    } finally {
      await b.close()
    }
  }
})()
