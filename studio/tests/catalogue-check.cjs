const assert = require('node:assert/strict')
const { chromium, webkit } = require('playwright-core')
const base = process.env.STUDIO_URL + 'index.html'

async function verify(b, width, height) {
  const touch = width < 850
  const p = await b.newPage({
    viewport: { width, height },
    isMobile: touch,
    hasTouch: touch,
    reducedMotion: 'reduce',
  })
  const issues = []
  p.setDefaultTimeout(7500)
  p.on('pageerror', (e) => issues.push(e.message))
  const button = (name) => p.getByRole('button', { name, exact: true }).first()
  const act = (where) => {
    const el = typeof where === 'string' ? button(where) : where
    return touch ? el.tap() : el.click()
  }
  const inspect = async (group, selectors) => {
    await p.evaluate(() => document.fonts.ready)
    const result = await p.evaluate(
      ({ group, selectors }) => {
        const clip = []
        for (const el of document.querySelectorAll(selectors)) {
          if (!el.offsetWidth) continue
          const rect = el.getBoundingClientRect()
          const longer = el.scrollWidth - el.clientWidth
          const higher = el.scrollHeight - el.clientHeight
          const item = el.closest(group).getBoundingClientRect()
          if (
            longer > 2 ||
            higher > 2 ||
            rect.x < item.x - 2 ||
            rect.right > item.right + 2 ||
            rect.bottom > item.bottom + 2 ||
            rect.y < item.y - 2
          )
            clip.push([el.textContent.slice(0, 40), longer, higher])
        }
        return { count: document.querySelectorAll(group).length, clip: clip.slice(0, 5) }
      },
      { group, selectors },
    )
    assert.deepEqual(result.clip, [], group + ' clipped labels')
    return result.count
  }
  try {
    await p.goto(base)
    await p.locator('.galleryCard').first().waitFor()
    const count = await p.locator('.sectionTitle>span').innerText()
    await p.evaluate(async () => {
      let n = 0
      while (document.querySelector('.load') && n++ < 30) {
        document.querySelector('.load').click()
        await new Promise(requestAnimationFrame)
      }
    })
    const themes = await inspect(
      '.galleryCard',
      '.galleryCard .caption, .galleryCard strong, .galleryCard small',
    )
    assert.equal(themes, Number(count))
    const last = p.locator('.galleryCard').last()
    const id = await last.locator('strong').innerText()
    await act(last.locator('button.love'))
    assert.equal(await last.locator('button.love').getAttribute('aria-pressed'), 'true')
    const family = last.locator('.cardFamily')
    await family.scrollIntoViewIfNeeded()
    const { x, y, width: w, height: h } = await family.boundingBox()
    if (touch) await p.touchscreen.tap(x + w / 2, y + h / 2)
    else await p.mouse.click(x + w / 2, y + h / 2)
    assert.equal(await p.locator('.projectTitle input').inputValue(), id)
    await act('Back to gallery')
    assert.equal(await p.evaluate(() => document.activeElement?.textContent.trim()), id)
    assert.ok(await last.evaluate((el) => el.getBoundingClientRect().bottom <= innerHeight + 1))
    await act('Saved')
    assert.equal(await p.locator('.galleryCard').count(), 1)
    await act(p.locator('.galleryCard .love'))
    assert.equal(await p.locator('.galleryCard').count(), 0)
    await act('Explore all themes')
    await act('Open Rainlight')
    await act('Art')
    const art = await inspect('[data-scene]', '[data-scene] > span')
    assert.equal(art, Number(await p.locator('.panelTitle small').innerText()))
    await act(p.locator('[data-scene]').last())
    const lastScene = await p.locator('[data-scene]').last().getAttribute('data-scene')
    await act('Next backdrop')
    assert.equal(await p.locator('[data-scene]').first().getAttribute('aria-pressed'), 'true')
    await act('Previous backdrop')
    assert.equal(await p.locator('[data-scene][aria-pressed=true]').getAttribute('data-scene'), lastScene)
    await act('Effects')
    const effects = await inspect('.fxcell', '.fxcell >small, .tile>span')
    const effectLabels = await p
      .locator('.tile')
      .evaluateAll((nodes) => nodes.map((el) => el.getAttribute('aria-label')))
    const duplicates = effectLabels.filter((n, i) => effectLabels.indexOf(n) !== i)
    assert.deepEqual(duplicates, [], 'Indistinguishable effect controls')
    const footer = p.locator('.fxcell').last()
    await act(footer.locator('.pin'))
    assert.equal(await footer.locator('.pin').getAttribute('aria-pressed'), 'true')
    await act(footer.locator('.tile'))
    assert.equal(await footer.locator('.tile').getAttribute('aria-pressed'), 'true')
    await act('Your mix')
    await act('Browse')
    await act('Favourite presets')
    assert.equal(await p.locator('.fxcell').count(), 1)
    assert.deepEqual(issues, [])
    console.log(b.browserType().name(), width, themes, 'themes', art, 'backdrops', effects, 'effects passed')
  } catch (e) {
    process.exitCode = 1
    console.error(b.browserType().name(), width, e.stack?.slice(0, 750), issues)
  } finally {
    await p.close()
  }
}
;(async () => {
  for (const engine of [chromium, webkit]) {
    const b = await engine.launch()
    const queue = [
      [320, 568],
      [390, 844],
      [844, 390],
      [1440, 900],
    ].filter((s) => !process.argv[2] || process.argv.slice(2).includes('' + s[0]))
    try {
      while (queue.length) await Promise.all(queue.splice(0, 2).map((s) => verify(b, ...s)))
    } finally {
      await b.close()
    }
  }
})()
