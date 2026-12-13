const { chromium, webkit } = require('playwright-core')
;(async () => {
  for (const t of [chromium, webkit]) {
    const b = await t.launch()
    try {
      for (const [w, h, keyboard] of [
        [320, 568, 275],
        [390, 844, 340],
        [568, 320, 165],
        [844, 390, 180],
        [852, 393, 180],
      ]) {
        const p = await b.newPage({ viewport: { width: w, height: h }, isMobile: true, hasTouch: true })
        await p.goto(process.env.STUDIO_URL + 'index.html#torii')
        await p.locator('.sn-dock button[aria-label=Art]').tap()
        await p.locator('.filter input').focus()
        await p.evaluate((height) => {
          Object.defineProperty(visualViewport, 'height', { value: height, configurable: true })
          visualViewport.dispatchEvent(new Event('resize'))
        }, h - keyboard)
        await p.locator('.filter input').fill('moon')
        await p.waitForTimeout(260)
        const box = await p.locator('.artWall').boundingBox()
        const visible = Math.round(Math.min(h - keyboard - box.y, box.height))
        console.log(t.name(), w, 'visible results height', visible)
        if (visible < 75) process.exitCode = 1
        await p.close()
      }
    } finally {
      await b.close()
    }
  }
})()
