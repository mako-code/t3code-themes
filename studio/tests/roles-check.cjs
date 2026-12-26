const assert = require('node:assert/strict')
const { readFileSync, mkdirSync } = require('node:fs')
const { chromium, webkit } = require('playwright-core')
const base = process.env.STUDIO_URL + 'index.html'
const shots = process.env.STUDIO_SHOTS
if (shots) mkdirSync(shots, { recursive: true })
async function check(browser, width, height) {
  const phone = width <= 850
  const p = await browser.newPage({
    viewport: { width, height },
    isMobile: phone,
    hasTouch: phone,
    deviceScaleFactor: width <= 480 ? 2 : 1,
    reducedMotion: 'reduce',
  })
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  const role = (role, name) => p.getByRole(role, { name, exact: true }).first()
  const act = (where) => {
    const target = typeof where === 'string' ? role('button', where) : where
    return phone ? target.tap() : target.click()
  }
  const mode = width === 390 || width === 1024 ? 'Light' : 'Dark'
  const tag = browser.browserType().name() + ' ' + width
  p.setDefaultTimeout(5800)
  // The viewport handler runs on the next animation frame. A ResizeObserver
  // then scrolls the first match into view. Wait for that layout to finish.
  const keyboard = async (height) => {
    await p.evaluate(async (height) => {
      if (height) Object.defineProperty(visualViewport, 'height', { value: height, configurable: true })
      else delete visualViewport.height
      visualViewport.dispatchEvent(new Event('resize'))
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
    }, height)
    assert.equal(await p.evaluate(() => document.documentElement.classList.contains('typing')), !!height)
  }
  async function change(target, code) {
    await act(target)
    await role('textbox', 'Hex color').fill(code)
    await act('Apply')
    await p.getByRole('dialog').waitFor({ state: 'hidden' })
  }
  async function download() {
    await act('Export')
    const [file] = await Promise.all([p.waitForEvent('download'), act('Download JSON')])
    const data = JSON.parse(readFileSync(await file.path(), 'utf8'))
    await act('Close')
    await p.getByRole('dialog').waitFor({ state: 'hidden' })
    return data
  }
  try {
    await p.addInitScript((mode) => localStorage.setItem('studioSurface', mode.toLowerCase()), mode)
    await p.goto(base + '#hanami')
    await act('More')
    await act(role('combobox', 'Advanced section'))
    await act(role('option', 'Colour'))
    await act(p.locator('.fields summary').first())
    const filter = p.locator('.fields .filter input')
    const list = p.locator('.fields details .setting')
    await filter.waitFor()
    const total = Object.keys(require('../../themes/t3-hanami.json').colors).length
    const count = await list.count()
    const overflow = await list.evaluateAll((nodes) =>
      nodes.filter((el) => el.scrollWidth > el.clientWidth + 1).map((el) => el.innerText),
    )
    await filter.fill('toolbarBorder')
    await filter.blur()
    const border = p.locator('.spk-trigger[aria-label^="toolbarBorder "]')
    if (shots && browser.browserType().name() === 'webkit') {
      await p.evaluate(() => document.fonts.ready)
      await p.waitForTimeout(140)
      await p.screenshot({ path: shots + '/' + width + '-roles.png' })
      if (process.env.STUDIO_CAPTURE_ONLY) return
    }
    assert.equal(count, total, 'A colour role is missing')
    assert.deepEqual(overflow, [])
    const reachable = () =>
      border.evaluate((el) => {
        const viewport = el.closest('.scroller').getBoundingClientRect()
        const item = el.getBoundingClientRect()
        return (
          item.bottom <= viewport.bottom + 1 &&
          item.top >= viewport.top - 1 &&
          item.bottom <= visualViewport.height + 1
        )
      })
    assert.ok(await reachable(), 'Search hid the matching role')
    assert.equal(await border.innerText(), '#FFFBFE11')
    if (phone) {
      await filter.focus()
      await keyboard(width === 320 ? 293 : width === 844 ? 210 : height - 340)
      assert.ok(await reachable(), 'Keyboard hid the matching role')
      await filter.press('Enter')
      await p.waitForFunction(() => document.activeElement?.classList.contains('spk-trigger'))
      assert.equal(
        await border.getAttribute('aria-expanded'),
        'false',
        'Enter should focus the first match without opening it',
      )
      await keyboard(null)
    }
    await change(border, '#01234580')
    const data = await download()
    assert.equal(data.colors.toolbarBorder, '#01234580')
    assert.equal(data.variants.light.toolbarBorder, 'rgb(58 38 51 / 0.078)')
    await act('Restore toolbarBorder')
    assert.equal(await border.innerText(), '#FFFBFE11')
    await filter.fill('toolbar border')
    assert.equal(await list.count(), 1)
    await act('All matches')
    await change(border, '#84bcde')
    const replaced = await download()
    assert.match(replaced.colors.toolbarBorder, /132 188 222 \/ 0\.067/)
    assert.equal(replaced.variants.light.toolbarBorder, 'rgb(58 38 51 / 0.078)')
    await act('Undo')
    assert.equal(await border.innerText(), '#FFFBFE')
    await act('Redo')
    assert.equal(await border.innerText(), '#84BCDE')
    await act('Restore toolbarBorder')
    await act('One role')
    await filter.fill('qqqqzzzz')
    assert.equal(await list.count(), 0)
    await p.getByText('No matching roles').waitFor()
    assert.deepEqual(errors, [])
    console.log(tag, total, 'roles, RGB, opacity, reset, undo and export passed')
  } catch (e) {
    process.exitCode = 1
    console.error(tag, e.stack?.slice(0, 480), errors)
  } finally {
    await p.close()
  }
}
;(async () => {
  const viewports = [
    [320, 568],
    [390, 844],
    [448, 874],
    [844, 390],
    [1024, 768],
    [1440, 900],
  ]
  for (const engine of process.env.STUDIO_CAPTURE_ONLY ? [webkit] : [chromium, webkit]) {
    const b = await engine.launch()
    const sizes = viewports.filter((s) => !process.argv[2] || process.argv.slice(2).includes('' + s[0]))
    try {
      while (sizes.length) await Promise.all(sizes.splice(0, 2).map((s) => check(b, ...s)))
    } finally {
      await b.close()
    }
  }
})()
