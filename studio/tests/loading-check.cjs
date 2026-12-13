const assert = require('node:assert/strict')
const { chromium, webkit } = require('playwright-core')
const fs = require('node:fs')
const site = process.env.STUDIO_URL
const daydream = fs.readFileSync('../README.md', 'utf8').match(/^\[daydream\]: .*?(#.+)$/m)[1]

async function run(browser, mobile) {
  const page = await browser.newPage({
    viewport: mobile ? { width: 390, height: 844 } : { width: 1440, height: 900 },
    isMobile: mobile,
    hasTouch: mobile,
    reducedMotion: 'reduce',
  })
  page.setDefaultTimeout(7500)
  const tag = browser.browserType().name() + ' ' + (mobile ? 'phone' : 'desktop')
  const errors = []
  const requested = []
  page.on('pageerror', (err) => errors.push(err.message))
  page.on('request', (req) => {
    if (req.url().includes('/themes/')) requested.push(new URL(req.url()))
  })
  const act = (where) => {
    const target =
      typeof where === 'string' ? page.getByRole('button', { name: where, exact: true }).first() : where
    return mobile ? target.tap() : target.click()
  }
  const title = page.locator('.projectTitle input')
  const exportButton = page.getByRole('button', { name: 'Export', exact: true })
  const back = () => act('Back to gallery')
  const waitName = async (name) => {
    await title.waitFor()
    assert.equal(await title.inputValue(), name)
  }
  try {
    await page.goto(site)
    await page.locator('.galleryPage').waitFor()
    assert.equal(requested.length, 0, 'The gallery should not fetch the theme library')
    let resume
    const blocked = new Promise((done) => {
      resume = done
    })
    await page.route(
      '**/themes/t3-hanami.json?*',
      async (route) => {
        await blocked
        await route.continue()
      },
      { times: 1 },
    )
    await act('Open Rainlight')
    await waitName('Rainlight')
    await act('Art')
    const pick = (id) => act(page.locator('[data-scene=t3-' + id + ']'))
    const waiting = page.waitForRequest('**/themes/t3-hanami.json?*')
    await pick('hanami')
    await waiting
    try {
      assert.equal(await page.locator('[data-scene=t3-hanami]').getAttribute('aria-pressed'), 'true')
      assert.equal(
        await exportButton.isDisabled(),
        true,
        'Previous artwork can still be exported while loading',
      )
      await pick('moon-jelly')
      assert.equal(await exportButton.isEnabled(), true)
    } finally {
      resume()
    }
    await page.waitForLoadState('networkidle')
    assert.match(page.url(), /scene=moon-jelly/)
    assert.equal(await page.locator('[data-scene=t3-moon-jelly]').getAttribute('aria-pressed'), 'true')
    assert.equal(
      await page.evaluate(() => JSON.parse(localStorage.t3Drafts)[0].state.parts.scene),
      't3-moon-jelly',
    )
    let finish
    const artwork = new Promise((done) => {
      finish = done
    })
    await page.route(
      '**/themes/t3-sea-turtle.json?*',
      async (route) => {
        await artwork
        await route.continue()
      },
      { times: 1 },
    )
    await pick('sea-turtle')
    try {
      await title.fill('Still editing')
      await title.blur()
      await act('Switch appearance')
      assert.equal(await exportButton.isDisabled(), true, 'Typing a name cancelled the pending backdrop')
    } finally {
      finish()
    }
    await page.waitForFunction(() => location.hash.includes('scene=sea-turtle'))
    await waitName('Still editing')
    assert.match(page.url(), /mode=light/)
    assert.equal(
      await page.evaluate(() => JSON.parse(localStorage.t3Drafts)[0].state.options.name),
      'Still editing',
    )
    await back()
    await page.route('**/themes/t3-evergreen.json?*', (route) => route.fulfill({ status: 404 }), { times: 1 })
    await act('Open Evergreen')
    await page.getByText('Couldn’t load Evergreen.', { exact: false }).waitFor()
    await act('Open Evergreen')
    await waitName('Evergreen')
    await back()
    await page.route('**/themes/t3-classic.json?*', (route) => route.fulfill({ status: 503 }), { times: 1 })
    await page.goto(site + 'index.html#somnus-classic?mode=light&scene=somnus-torii')
    await page.locator('#retry').waitFor()
    await act('Try again')
    await waitName('Classic')
    assert.match(page.url(), /#classic\?mode=light.*scene=torii/)
    await page.goto(site + 'index.html?film' + daydream)
    await waitName('Daydream')
    await act('Export')
    const [download] = await Promise.all([page.waitForEvent('download'), act('Download JSON')])
    const exported = JSON.parse(fs.readFileSync(await download.path(), 'utf8'))
    const film = JSON.parse(fs.readFileSync('../film/kinetic/daydream.json', 'utf8'))
    assert.deepEqual(exported, film, 'The original film link should export the same theme')
    assert.ok(requested.length >= 5 && requested.every((url) => url.searchParams.has('v')))
    assert.deepEqual(errors, [])
    console.log(tag, 'delayed and failed requests, old links and Daydream passed')
  } catch (error) {
    console.error(tag, error.stack?.slice(0, 800), errors)
    process.exitCode = 1
  } finally {
    await page.close()
  }
}
;(async () => {
  for (const engine of [chromium, webkit]) {
    if (process.env.STUDIO_ENGINE && engine.name() !== process.env.STUDIO_ENGINE) continue
    const b = await engine.launch()
    try {
      await Promise.all([run(b, true), run(b, false)])
    } finally {
      await b.close()
    }
  }
})()
