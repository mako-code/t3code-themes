const assert = require('node:assert/strict')
const { chromium, webkit } = require('playwright-core')
const base = process.env.STUDIO_URL + 'index.html'
async function check(browser, width, height) {
  const mobile = width <= 850
  const p = await browser.newPage({
    viewport: { width, height },
    isMobile: mobile,
    hasTouch: mobile,
    reducedMotion: 'reduce',
  })
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  p.setDefaultTimeout(7500)
  const act = (name) => {
    const el = p.getByRole('button', { name, exact: true }).first()
    return mobile ? el.tap() : el.click()
  }
  const tag = browser.browserType().name() + ' ' + width
  const title = p.locator('.projectTitle input')
  try {
    await p.goto(base + '#hanami')
    await title.waitFor()
    await p.evaluate(() => {
      window.burstSession = true
    })
    await p.evaluate(async () => {
      const buttons = document.querySelectorAll('.seeds button')
      for (let i = 0; i < 116; i++) {
        buttons[i % buttons.length].click()
        await new Promise(requestAnimationFrame)
      }
    })
    await act('Back to gallery')
    await act('Open Rainlight')
    await title.fill('After fast changes')
    await title.blur()
    await p.waitForFunction(
      () => location.hash.startsWith('#rainlight?') && location.hash.includes('After+fast+changes'),
    )
    assert.ok(await p.evaluate(() => window.burstSession), 'An internal URL change reloaded the page')
    await p.reload()
    await title.waitFor()
    assert.equal(await title.inputValue(), 'After fast changes', 'Reload restored the wrong project')
    await act('Back to gallery')
    await p.reload()
    await p.locator('.galleryPage').waitFor()
    await act('Projects')
    assert.deepEqual((await p.locator('.project strong').allTextContents()).sort(), [
      'After fast changes',
      'Hanami',
    ])
    await p.evaluate(() => {
      location.hash = 'torii'
    })
    await title.waitFor()
    assert.equal(await title.inputValue(), 'Torii', 'An external theme link failed to open')
    assert.deepEqual(errors, [])
    console.log(tag, 'rapid edits, project switch and reload passed')
  } catch (e) {
    process.exitCode = 1
    console.error(tag, e.stack?.slice(0, 420), errors)
  } finally {
    await p.close()
  }
}
;(async () => {
  for (const engine of [webkit, chromium]) {
    const b = await engine.launch()
    try {
      await Promise.all([check(b, 390, 844), check(b, 1440, 900)])
    } finally {
      await b.close()
    }
  }
})()
