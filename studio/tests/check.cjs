const { chromium, webkit } = require('playwright-core')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const base = process.env.STUDIO_URL
const viewports = [
  [390, 844],
  [1440, 900],
  [320, 568],
  [844, 390],
  [768, 1024],
  [1024, 768],
  [448, 874],
  [1280, 720],
]
async function verify(b, [width, height]) {
  const phone = width <= 850
  const p = await b.newPage({
    viewport: { width, height },
    hasTouch: phone,
    isMobile: phone,
    reducedMotion: 'reduce',
  })
  const issues = []
  p.on('pageerror', (err) => issues.push(err.message))
  p.on('requestfailed', (r) => {
    if (!/cancel|abort/i.test(r.failure().errorText)) issues.push(r.url().slice(0, 100))
  })
  p.setDefaultTimeout(5000)
  const button = (name) => p.getByRole('button', { name, exact: true }).first()
  const tap = (x) => {
    const el = typeof x === 'string' ? button(x) : x
    return phone ? el.tap() : el.click()
  }
  const download = async (x) => {
    const [file] = await Promise.all([p.waitForEvent('download'), tap(x)])
    return JSON.parse(fs.readFileSync(await file.path(), 'utf8'))
  }
  const layout = async (label) => {
    const bad = await p.evaluate(() =>
      Array.from(
        document.querySelectorAll(
          'header,main,.desk,aside,.tray,.fxPanel,.tiles,nav,.fields,.panelTitle,.tabs,.surface,.screen,.galleryPage,.frame,.modal,.scroller,.rack',
        ),
      )
        .filter(
          (e) =>
            e.clientWidth &&
            (e.scrollWidth - e.clientWidth > 3 ||
              e.getBoundingClientRect().right > innerWidth + 2 ||
              e.getBoundingClientRect().left < -2),
        )
        .map((e) => [e.className, e.scrollWidth - e.clientWidth]),
    )
    assert.deepEqual(bad, [], label)
  }
  try {
    await p.goto(base + 'index.html')
    await button('Open theme').waitFor()
    await layout('gallery')
    await tap('Next feature')
    await tap('Save featured theme')
    await tap('Saved')
    assert.ok(await button('Open Alpenglow').isVisible())
    await tap('Explore')
    await p.locator('.filter input').fill('Mistral')
    await tap('Open Mistral')
    await layout('open')
    await tap('Compare')
    await p.locator('[aria-label="Comparison position"]').waitFor()
    assert.equal(await p.locator('iframe').count(), 2)
    await tap('Compare')
    await tap('Full preview')
    await tap('Close full preview')
    await p.locator('.projectTitle input').fill('New project')
    await tap('Style')
    await tap(p.getByRole('switch', { name: 'Frosted glass' }))
    await tap(p.getByRole('switch', { name: 'Motion' }))
    await tap('Undo')
    await tap('Redo')
    await tap('Undo')
    await tap('Round')
    await layout('style')
    await tap('Art')
    const filter = p.locator('.filter input')
    await filter.fill('moon')
    const tiles = p.locator('.artWall [data-scene]')
    const first = tiles.first()
    const last = tiles.last()
    const settled = p.locator('.artWall[aria-busy=false]')
    await tap(last)
    await settled.waitFor()
    await last.focus()
    // Test the shortcut without triggering WebKit's native Back navigation.
    const allowed = await last.evaluate((el) =>
      el.dispatchEvent(
        new KeyboardEvent('keydown', {
          key: 'ArrowLeft',
          ctrlKey: true,
          bubbles: true,
          cancelable: true,
        }),
      ),
    )
    assert.ok(allowed, 'Leave modified arrows to the browser')
    assert.equal(await last.getAttribute('aria-pressed'), 'true')
    for (const [key, target] of [
      ['ArrowRight', first],
      ['ArrowLeft', last],
    ]) {
      await p.keyboard.press(key)
      await settled.waitFor()
      assert.equal(await target.getAttribute('aria-pressed'), 'true', key + ' should wrap in filtered art')
      assert.ok(await target.evaluate((el) => el === document.activeElement), key + ' should move focus')
      const visible = await target.evaluate((el) => {
        const tile = el.getBoundingClientRect()
        const wall = el.parentElement.getBoundingClientRect()
        const height = Math.min(tile.bottom, wall.bottom) - Math.max(tile.top, wall.top)
        return height >= Math.min(tile.height, wall.height - 24) - 1
      })
      assert.ok(visible, 'Focused backdrop is clipped by the picker')
    }
    await tap('Undo')
    assert.equal(await first.getAttribute('aria-pressed'), 'true')
    await filter.press('ArrowLeft')
    assert.equal(await first.getAttribute('aria-pressed'), 'true', 'Typing must not change the backdrop')
    await tap(p.locator('[data-scene=t3-moon-jelly]'))
    assert.equal(await filter.inputValue(), 'moon')
    await layout('backdrops')
    await tap('Colour')
    await tap('Deep')
    await tap('Art')
    assert.ok(await p.isVisible('[data-scene=t3-moon-jelly][aria-pressed=true]'))
    await tap('Effects')
    await p.locator('.filter input').fill('Afterimage')
    await tap(p.locator('[data-effect=inlay-afterimage]'))
    await tap('Your mix')
    await layout('mix')
    await tap('Layers')
    await tap('Aurora')
    await layout('layers')
    await tap('More')
    await layout('more')
    await tap('Export')
    await layout('export')
    const result = await download('Download JSON')
    const project = await download('Back up project')
    assert.equal(result.name, 'New project')
    assert.equal(project.state.options.glass, true)
    assert.equal(project.state.parts.scene, 't3-moon-jelly')
    assert.equal(project.state.options.corners, 1.6)
    assert.match(project.state.options.effects, /inlay-afterimage/)
    assert.match(project.state.options.layers, /Aurora/)
    await tap('Close')
    const href = await p.evaluate(() => location.hash)
    await tap('Back to gallery')
    await tap('Projects')
    await tap(p.locator('.project button:first-child').first())
    assert.equal(await p.locator('.projectTitle input').inputValue(), 'New project')
    await tap('Back to gallery')
    await p
      .locator('#root input[type=file]')
      .last()
      .setInputFiles({
        name: 'project.t3studio',
        mimeType: 'application/json',
        buffer: Buffer.from(JSON.stringify(project)),
      })
    await tap('Export')
    const reopened = await download('Download JSON')
    assert.ok(JSON.stringify(reopened) === JSON.stringify(result), 'project round trip')
    await tap('Close')
    await p.goto(base + 'index.html?shared' + href)
    await p.locator('.editor').waitFor()
    await tap('Export')
    assert.deepEqual(await download('Download JSON'), result, 'Shared project round trip')
    assert.deepEqual(issues, [])
    console.log(b.browserType().name(), width, height, 'passed')
  } catch (e) {
    console.error(
      b.browserType().name(),
      width,
      e.message.slice(0, 500),
      e.stack
        .split('\n')
        .filter((l) => l.includes('check.cjs'))
        .slice(-2),
      issues.slice(0, 3),
    )
    await p.screenshot({ path: 'verification/failed' + b.browserType().name() + width + '.png' })
    process.exitCode = 1
  } finally {
    await p.close()
  }
}
;(async () => {
  for (const engine of [chromium, webkit]) {
    if (process.env.STUDIO_ENGINE && engine.name() !== process.env.STUDIO_ENGINE) continue
    const b = await engine.launch()
    try {
      for (let i = 0; i < (+process.argv[2] || viewports.length); i += 2)
        await Promise.all(viewports.slice(i, i + 2).map((s) => verify(b, s)))
    } finally {
      await b.close()
    }
  }
})()
