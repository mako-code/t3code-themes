const { chromium, webkit } = require('playwright-core')
const assert = require('node:assert/strict')
const { readFileSync } = require('node:fs')
const previous = process.env.STUDIO_OLD_URL
const current = process.env.STUDIO_URL
const css = '.chat-markdown { letter-spacing: 0.02em; }'
const name = 'Autumn leaves'
const draft = {
  id: 'migrating',
  depth: 'advanced',
  title: name,
  time: 1780000000000,
  state: {
    id: 't3-rainlight',
    mode: 'dark',
    frame: 'draft',
    own: false,
    options: { name, accent: '#fa875e', css },
    parts: { scene: 't3-mistral' },
  },
  colors: ['#0b1020', '#1b2032', '#fa875e', '#edf1ff'],
}
const storage = async (p) => p.evaluate(() => JSON.parse(localStorage.t3Drafts))
async function prepare(p, mobile) {
  if (!previous) {
    await p.addInitScript(
      ({ draft, mobile }) => {
        if (localStorage.t3Drafts) return
        if (!mobile) delete draft.id
        localStorage.t3Drafts = JSON.stringify([draft])
        localStorage.t3ThemesSaved = JSON.stringify(['t3-rainlight'])
        localStorage.studioPresetStars = JSON.stringify(['inlay-afterimage'])
        localStorage.studioSurface = 'light'
        localStorage.studioMotion = 'off'
      },
      { draft, mobile },
    )
    return
  }
  await p.goto(previous + 'index.html#rainlight')
  await p.locator('html[data-ready="t3-rainlight"]').waitFor()
  const tap = (selector) => (mobile ? p.tap(selector) : p.click(selector))
  await tap('#heart')
  await tap('#prefs')
  await tap('#surfaces button[value=light]')
  await tap('#close')
  await tap(mobile ? '#customizeTheme' : '#create')
  await p.fill('#projectName', name)
  await tap(mobile ? '[data-tool=advanced]' : '#advanced')
  await tap('#tabs button:text-is("CSS")')
  await p.fill('#cssEditor', css)
  await tap('#tabs button:text-is("Layers")')
  await p.setInputFiles('#picture', 'scenes/t3-alpenglow-dark.webp')
  await p.locator('.layerAdjust h3').filter({ hasText: 'Image' }).waitFor()
  if (mobile) await tap('#toolBack')
  await tap(mobile ? '[data-tool=effects]' : '#presets')
  await p.fill('#mixSearch', 'Afterimage')
  await tap('[data-fav=inlay-afterimage]')
  await tap('#closeMix')
  if (mobile) {
    await p.waitForFunction(() =>
      JSON.parse(localStorage.t3Drafts || '[]').some((d) => d.state.options.layers?.includes('Image')),
    )
  } else {
    await tap('#keep')
    await tap('#saveForm button.primary')
  }
  const [record] = await storage(p)
  assert.equal(!!record.id, mobile)
  assert.equal(record.state.options.css, css)
  assert.match(record.state.options.layers, /data:image/)
  await p.evaluate(() => {
    localStorage.studioMotion = 'off'
  })
}
async function run(browser, mobile) {
  const p = await browser.newPage({
    viewport: mobile ? { width: 390, height: 844 } : { width: 1440, height: 900 },
    isMobile: mobile,
    hasTouch: mobile,
    reducedMotion: 'reduce',
  })
  const tag = browser.browserType().name() + ' ' + (mobile ? 'phone' : 'desktop')
  p.setDefaultTimeout(7500)
  const errors = []
  p.on('pageerror', (err) => errors.push(err.message))
  const button = (n) => p.getByRole('button', { name: n, exact: true }).first()
  const act = (where) => {
    const target = typeof where === 'string' ? button(where) : where
    return mobile ? target.tap() : target.click()
  }
  const title = p.locator('.projectTitle input')
  try {
    await prepare(p, mobile)
    await p.goto(current + 'index.html')
    const original = await storage(p)
    const saved = original[0]
    await act('Saved')
    assert.deepEqual(await p.locator('.galleryCard strong').allTextContents(), ['Rainlight'])
    assert.equal(await p.locator('html').getAttribute('data-surface'), 'light')
    assert.deepEqual(await p.evaluate(() => JSON.parse(localStorage.studioPresetStars)), ['inlay-afterimage'])
    assert.equal(await p.evaluate(() => localStorage.studioMotion), 'off')
    await act('Projects')
    await act(p.locator('.project strong').first())
    await title.waitFor()
    assert.equal(await title.inputValue(), name)
    await act('Switch appearance')
    assert.deepEqual(await storage(p), original, 'Previewing rewrote an existing project')
    await act('Export')
    const [backup] = await Promise.all([p.waitForEvent('download'), act('Back up project')])
    const file = JSON.parse(readFileSync(await backup.path(), 'utf8'))
    assert.deepEqual(file.state.options, saved.state.options)
    assert.deepEqual(file.state.parts, saved.state.parts)
    assert.equal(file.depth, saved.depth)
    await act('Close')
    await p.locator('.scrim').waitFor({ state: 'detached' })
    await title.fill('Late autumn')
    await title.blur()
    await p.reload()
    await title.waitFor()
    assert.equal(await title.inputValue(), 'Late autumn')
    const updated = await storage(p)
    assert.equal(updated.length, 1)
    assert.ok(updated[0].id && updated[0].revision)
    if (saved.id) assert.equal(updated[0].id, saved.id)
    assert.deepEqual(updated[0].state.options, { ...saved.state.options, name: 'Late autumn' })
    assert.deepEqual(errors, [])
    console.log(tag, previous ? 'previous production Studio' : 'previous-format project', 'passed')
  } catch (e) {
    console.error(tag, e.stack?.slice(0, 800), errors)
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
      for (const mobile of [false, true]) await run(b, mobile)
    } finally {
      await b.close()
    }
  }
})()
