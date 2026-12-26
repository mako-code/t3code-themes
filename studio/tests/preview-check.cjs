const { chromium, webkit } = require('playwright-core')
const assert = require('node:assert/strict')
const url = process.env.STUDIO_URL
;(async () => {
  for (const engine of [chromium, webkit]) {
    const b = await engine.launch()
    try {
      for (const [width, height] of [
        [320, 568],
        [390, 844],
        [568, 320],
        [1440, 900],
      ]) {
        const p = await b.newPage({
          viewport: { width, height },
          isMobile: width < 850,
          hasTouch: width < 850,
        })
        p.setDefaultTimeout(7500)
        const errs = []
        p.on('pageerror', (err) => errs.push(err.message))
        await p.goto(url + 'index.html')
        const btn = (name) => p.getByRole('button', { name, exact: true }).first()
        const click = (name) => btn(name).click()
        async function settle(container) {
          // A busy renderer can delay the first paint. Check the duration on
          // the animation clock, then require the outgoing frame to be removed.
          const durations = await p.locator(container + ' iframe').evaluateAll((els) =>
            els.flatMap((el) => el.getAnimations().map((a) => a.effect.getComputedTiming().endTime)),
          )
          assert.ok(durations.every((ms) => ms <= 335), 'preview crossfade exceeds 335 ms')
          await p.locator(container + ' iframe[aria-hidden=true]').first().waitFor({ state: 'detached' })
        }
        async function reverse(first, second, container, count) {
          for (const name of [first, second]) {
            await btn(name).evaluate((el) => el.click())
            await p.evaluate(() => new Promise(requestAnimationFrame))
          }
          await settle(container)
          const visible = await p.locator(container + ' iframe').evaluateAll(
            (frames) =>
              frames.filter((frame) => {
                const doc = frame.contentDocument
                return doc?.getElementById('theme')?.textContent && doc.getElementById('roles')?.textContent
              }).length,
          )
          assert.equal(visible, count, first + ' then ' + second + ' must keep each preview painted')
          assert.deepEqual(errs, [])
        }
        if (width > 850) await reverse('Next feature', 'Previous feature', '.feature', 1)
        await click('Next feature')
        assert.equal(await btn('Slide 2').getAttribute('aria-current'), 'true')
        await click('Open theme')
        await reverse('Next theme', 'Previous theme', '.screen', 1)
        await reverse('Switch appearance', 'Switch appearance', '.screen', 1)
        await click('Compare')
        await reverse('Next theme', 'Previous theme', '.screen', 2)
        await click('Compare')
        await click('Art')
        await reverse('Next backdrop', 'Undo', '.screen', 1)
        await reverse('Next backdrop', 'Previous backdrop', '.screen', 1)
        await p.locator('.filter input').fill('moon')
        await p.locator('[data-scene=t3-hanami]').click()
        await p.locator('[data-scene=t3-moon-jelly]').click()
        const painted = await p.evaluate(async () => {
          const result = []
          const start = performance.now()
          do {
            await new Promise(requestAnimationFrame)
            const frames = [...document.querySelectorAll('.screen iframe')]
            const painted = frames.filter(
              (f) =>
                f.contentDocument?.getElementById('theme')?.textContent.length &&
                +getComputedStyle(f).opacity > 0.98,
            )
            if (!painted.length || frames.length > 2) result.push(frames.length)
          } while (performance.now() - start < 340)
          return result
        })
        assert.deepEqual(painted, [], 'blank or extra transition frames')
        const iframe = p.locator('.screen iframe')
        await settle('.screen')
        assert.equal(await iframe.count(), 1)
        await p.locator('.filter input').fill('')
        for (let i = 0; i < 5; i++) await btn('Next backdrop').evaluate((el) => el.click())
        // The last backdrop is fetched on demand. Check that the five
        // requests reached the right scene, then time its crossfade.
        await p.locator('.artWall[aria-busy=false] [data-scene=t3-sea-star][aria-pressed=true]').waitFor({
          state: 'attached',
        })
        await settle('.screen')
        assert.equal(await iframe.count(), 1)
        await click('Compare')
        await p.locator('input[aria-label="Comparison position"]').fill('30')
        await click('Compare')
        await click('Full preview')
        await click('Close full preview')
        await click('Style')
        await click('Studio settings')
        await p.getByRole('switch', { name: 'Studio animations' }).click()
        await click('Close')
        await click('Switch appearance')
        assert.equal(await iframe.count(), 1)
        assert.equal(
          await iframe.evaluate(
            (el) => el.contentDocument.getAnimations().filter((a) => a.playState === 'running').length,
          ),
          0,
        )
        const artwork = await iframe.evaluate((el) => {
          const doc = el.contentDocument
          const conversation = doc.querySelector('[data-workspace-area="conversation"]')
          return doc.defaultView.getComputedStyle(conversation, '::after').backgroundImage
        })
        assert.doesNotMatch(artwork, /%3Canimate/i, 'SVG still moving after disabling Studio animations')
        await click('Back to gallery')
        assert.equal(await p.locator('.panorama').evaluateAll(slides =>
          slides.some(slide => /%3Canimate/i.test(getComputedStyle(slide).backgroundImage))
        ), false, 'animated artwork in a still carousel')
        assert.deepEqual(errs, [])
        await p.close()
        console.log(engine.name(), width, 'passed')
      }
    } finally {
      await b.close()
    }
  }
})()
