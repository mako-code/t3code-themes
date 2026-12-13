const { chromium, webkit } = require('playwright-core')
const assert = require('node:assert/strict')
;(async () => {
  for (const engine of [chromium, webkit]) {
    const b = await engine.launch()
    try {
      for (const reducedMotion of ['reduce', 'no-preference']) {
        const p = await b.newPage({
          viewport: { width: 390, height: 844 },
          isMobile: true,
          hasTouch: true,
          reducedMotion,
        })
        p.setDefaultTimeout(2300)
        const errors = []
        p.on('pageerror', (err) => errors.push(err.message))
        await p.goto(process.env.STUDIO_URL + 'index.html')
        await p.locator('.feature').waitFor()
        await p.evaluate(() => document.fonts.ready)
        const check = async (title) =>
          assert.equal(await p.locator('.intro[aria-hidden=false] h1').innerText(), title)
        if (engine === chromium) {
          const cdp = await p.context().newCDPSession(p)
          const swipe = async (x, y) => {
            for (let i = 0; i < 6; i++)
              await cdp.send('Input.dispatchTouchEvent', {
                type: i === 0 ? 'touchStart' : i === 5 ? 'touchEnd' : 'touchMove',
                touchPoints: i === 5 ? [] : [{ x: 310 + ((x - 310) * i) / 4, y: 202 + ((y - 202) * i) / 4 }],
              })
            await p.waitForTimeout(70)
          }
          await swipe(110, 208)
          await check('Alpenglow')
          await swipe(218, 340)
          await check('Alpenglow')
        }
        await p.getByRole('button', { name: 'Slide 4', exact: true }).tap()
        await check('Wind Country')
        const a = await p.evaluate(
          () =>
            document
              .querySelector('.feature')
              .getAnimations({ subtree: true })
              .filter((a) => a.playState === 'running').length,
        )
        if (reducedMotion === 'reduce') assert.equal(a, 0)
        const next = p.getByRole('button', { name: 'Next feature', exact: true })
        for (let i = 0; i < 7; i++) await next.tap()
        await check('Torii')
        await p.waitForTimeout(410)
        assert.equal(
          await p.evaluate(
            () =>
              [...document.querySelectorAll('.panorama')].filter((e) => getComputedStyle(e).opacity > 0)
                .length,
          ),
          1,
        )
        await p.getByRole('button', { name: 'Favourite Hanami', exact: true }).tap()
        await p.getByRole('button', { name: 'Favourite Rainlight', exact: true }).tap()
        await p.getByRole('button', { name: 'Saved', exact: true }).tap()
        assert.equal(await p.locator('.galleryCard').count(), 2)
        assert.deepEqual(errors, [])
        console.log(engine.name(), reducedMotion, 'passed')
        await p.close()
      }
    } finally {
      await b.close()
    }
  }
})()
