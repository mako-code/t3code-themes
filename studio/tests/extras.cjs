const { chromium, webkit } = require('playwright-core')
const assert = require('node:assert/strict')
const base = process.env.STUDIO_URL
async function verify(b, w, h) {
  const phone = w < 850,
    p = await b.newPage({ viewport: { width: w, height: h }, hasTouch: phone, isMobile: phone })
  const errors = []
  p.on('pageerror', (err) => errors.push(err.message))
  p.setDefaultTimeout(4500)
  const button = (name) => p.getByRole('button', { name, exact: true }).first()
  const act = (x) => {
    const el = typeof x === 'string' ? button(x) : x
    return phone ? el.tap() : el.click()
  }
  try {
    await p.goto(base + 'index.html')
    await act(phone ? 'New' : 'New theme')
    await act('Start from scratch')
    await p.locator('.editor').waitFor()
    if (phone) {
      const before = await p.locator('.tray').boundingBox()
      const resize = async () => {
        // Observe the actual CSS transition from the click. On a busy WebKit
        // worker the tap may return after all 235 ms have already elapsed.
        await p.locator('.desk').evaluate((desk) => {
          window.sheetHeights = []
          document.addEventListener('click', () => {
            const slide = desk.getAnimations().find(a => a.transitionProperty === 'grid-template-rows')
            if (!slide) return
            const { duration } = slide.effect.getComputedTiming()
            const now = slide.currentTime
            for (let i = 0; i < 10; i++) {
              slide.currentTime = duration * i / 10
              window.sheetHeights.push(desk.querySelector('.tray').getBoundingClientRect().height)
            }
            slide.currentTime = now
          }, { once: true })
        })
        await act('Resize tools')
        return p.locator('.desk').evaluate(async (desk) => {
          await Promise.all(desk.getAnimations().map(a => a.finished))
          return [...window.sheetHeights, desk.querySelector('.tray').getBoundingClientRect().height]
        })
      }
      const heights = await resize()
      assert.ok(heights.at(-1) > before.height + 50, 'handle tap')
      assert.ok(
        heights.some((h) => h > before.height + 2 && h < heights.at(-1) - 2),
        'intermediate sheet positions',
      )
      assert.ok(
        heights.every((h, i) => !i || h >= heights[i - 1] - 0.5),
        'no overshoot',
      )
      const back = await resize()
      assert.ok(Math.abs(back.at(-1) - before.height) < 2, 'return to start')
      const grip = await button('Resize tools').boundingBox()
      await p.mouse.move(grip.x + 40, grip.y + 9)
      await p.mouse.down()
      await p.mouse.move(grip.x + 40, grip.y - 50, { steps: 6 })
      await p.mouse.up()
      assert.ok((await p.locator('.tray').boundingBox()).height > before.height + 25, 'drag')
    }
    await act(p.locator('.spk-trigger').first())
    await p.locator('.spk-pop input[type=text],.spk-pop input:not([type])').first().fill('#2288aa')
    await act('Apply')
    await p.waitForFunction(() => location.hash.includes('2288aa'))
    await act('Style')
    const glass = p.getByRole('switch', { name: 'Frosted glass' })
    await act(glass)
    assert.equal(await glass.getAttribute('aria-checked'), 'true')
    await act('Undo')
    assert.equal(await glass.getAttribute('aria-checked'), 'false')
    await act('Redo')
    assert.equal(await glass.getAttribute('aria-checked'), 'true')
    await act('More')
    await act(p.getByRole('combobox', { name: 'Advanced section' }))
    await act(p.getByRole('option', { name: 'CSS', exact: true }))
    await p.locator('textarea').fill('.chat-markdown { letter-spacing: 1px; }')
    await p.reload()
    await act('More')
    await act(p.getByRole('combobox', { name: 'Advanced section' }))
    await act(p.getByRole('option', { name: 'CSS', exact: true }))
    assert.match(await p.locator('textarea').inputValue(), /letter-spacing/)
    await act('Studio settings')
    await act('Light')
    await act('Close')
    assert.equal(await p.locator('html').getAttribute('data-surface'), 'light')
    await act('Back to gallery')
    await act(phone ? 'New' : 'New theme')
    await act('Surprise me')
    await act('Art')
    await p.locator('.filter input').fill('mistral')
    await act(p.locator('[data-scene=t3-mistral]'))
    await p.setViewportSize({ width: phone ? 1280 : 390, height: phone ? 720 : 844 })
    await p.locator('.surface input').waitFor()
    assert.equal(await p.locator('.filter input').inputValue(), 'mistral')
    assert.deepEqual(errors, [])
    console.log(b.browserType().name(), w, 'passed')
  } catch (e) {
    console.error(
      b.browserType().name(),
      w,
      e.message.slice(0, 325),
      e.stack
        .split('\n')
        .filter((l) => l.includes('extras.cjs'))
        .slice(-2),
      errors.slice(0, 3),
    )
    await p.screenshot({ path: 'verification/extra' + b.browserType().name() + w + '.png' })
    process.exitCode = 1
  } finally {
    await p.close()
  }
}
;(async () => {
  for (const engine of [chromium, webkit]) {
    const b = await engine.launch()
    try {
      await verify(b, 390, 844)
      await verify(b, 1440, 900)
    } finally {
      await b.close()
    }
  }
})()
