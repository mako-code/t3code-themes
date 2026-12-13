const { chromium, webkit } = require('playwright-core')
const base = process.env.STUDIO_URL
async function test(b, [width, height]) {
  const p = await b.newPage({
    viewport: { width, height },
    isMobile: width < 950,
    hasTouch: width < 950,
  })
  const failures = []
  p.on('pageerror', (e) => failures.push(e.message))
  p.setDefaultTimeout(5800)
  const click = (name) => p.getByRole('button', { name, exact: true }).first().click()
  const measure = async (name, sel) => {
    await p.locator(sel).first().waitFor()
    await p.evaluate(async () => {
      await Promise.allSettled(
        document
          .getAnimations()
          .filter((a) => a.effect.getTiming().iterations !== Infinity)
          .map((a) => a.finished),
      )
    })
    const bad = await p.evaluate(
      (sel) =>
        Array.from(document.querySelectorAll(sel))
          .filter((x) => {
            const rect = x.getBoundingClientRect()
            return (
              x.clientWidth &&
              (rect.left < -2 ||
                rect.right > innerWidth + 2 ||
                rect.bottom > innerHeight + 2 ||
                rect.top < -2 ||
                x.scrollWidth > x.clientWidth + 2)
            )
          })
          .map((x) => [
            x.className,
            x.scrollWidth,
            x.clientWidth,
            Math.round(x.getBoundingClientRect().bottom),
          ]),
      sel,
    )
    if (bad.length) failures.push([name, bad])
  }
  try {
    await p.goto(base + 'index.html#torii')
    await p.locator('.editor').waitFor()
    if (width > 740 && height < 500)
      await p.addStyleTag({
        content: '.sn.studio{padding-inline:48px !important}.editor .rack{padding-bottom:18px !important}',
      })
    await measure('editor', '.viewbar, .editHead,.rack,.tray,.canvas')
    await p.locator('.spk-trigger').first().click()
    await measure('colour', '.spk-pop')
    await click('Apply')
    await click('More')
    await p.getByRole('combobox', { name: 'Advanced section' }).click()
    await measure('choices', '[role=listbox]')
    await p.getByRole('option', { name: 'Design', exact: true }).click()
    await p.getByRole('combobox', { name: 'Palette', exact: true }).click()
    await measure('palettes', '[role=listbox]')
    await p.keyboard.press('Escape')
    await click('Studio settings')
    await measure('settings', '.modal')
    await click('Close')
    await click('Export')
    await p.locator('.modal summary').click()
    await measure('export', '.modal')
  } catch (e) {
    failures.push(e.message.slice(0, 170))
  } finally {
    await p.close()
  }
  if (failures.length) process.exitCode = 1
  console.log(b.browserType().name(), width, height, failures.length ? JSON.stringify(failures) : 'passed')
}
;(async () => {
  for (const t of [chromium, webkit]) {
    const b = await t.launch()
    try {
      for (const group of [
        [
          [320, 568],
          [390, 844],
          [568, 320],
        ],
        [
          [844, 390],
          [852, 393],
          [1440, 900],
        ],
      ])
        await Promise.all(group.map((v) => test(b, v)))
    } finally {
      await b.close()
    }
  }
})()
