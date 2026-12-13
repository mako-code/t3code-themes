const assert = require('node:assert/strict')
const { readFile } = require('node:fs/promises')
const { chromium, webkit } = require('playwright-core')

const url = process.env.STUDIO_URL + 'index.html'

async function check(engine, mobile) {
  const browser = await engine.launch()
  try {
    const context = await browser.newContext({
      isMobile: mobile,
      hasTouch: mobile,
      reducedMotion: 'reduce',
      viewport: mobile ? { width: 390, height: 844 } : { width: 1440, height: 940 },
    })
    const page = await context.newPage()
    page.setDefaultTimeout(5000)
    page.setDefaultNavigationTimeout(16000)
    const errors = []
    page.on('pageerror', (error) => errors.push(error.message))
    const button = (name) => page.getByRole('button', { name, exact: true })
    const press = (name) => (mobile ? button(name).tap() : button(name).click())
    const title = page.getByRole('textbox', { name: 'Theme name' })
    const upload = async (data, name = 'theme.json') => {
      const [chooser] = await Promise.all([page.waitForEvent('filechooser'), press('Import project')])
      const buffer = Buffer.from(typeof data === 'string' ? data : JSON.stringify(data))
      await chooser.setFiles({ name, mimeType: 'application/json', buffer })
    }
    const download = async (name) => {
      const [file] = await Promise.all([page.waitForEvent('download'), press(name)])
      return JSON.parse(await readFile(await file.path(), 'utf8'))
    }
    const output = async () => {
      await press('Export')
      const theme = await download('Download JSON')
      const project = await download('Back up project')
      await press('Close')
      await page.getByRole('dialog').waitFor({ state: 'hidden' })
      return { theme, project }
    }
    await page.goto(url)
    await press('Open theme')
    const { theme: original, project: library } = await output()
    await press('Back to gallery')
    await press('Projects')
    await press('New project')
    await press('Start from scratch')
    await title.fill('Unrelated project')
    await press('Use #fa875e')
    await press('More')
    await page.getByRole('combobox', { name: 'Advanced section' }).click()
    await page.getByRole('option', { name: 'CSS' }).click()
    await page.getByPlaceholder('.chat-markdown { … }').fill(':root { --unrelated: yes; }')
    await press('Back to gallery')
    await upload(original)
    const clean = await output()
    assert.equal(
      clean.project.state.id,
      library.state.id,
      'Import should identify the exported library theme',
    )
    assert.equal(clean.project.state.mode, original.appearance)
    assert.equal(clean.project.state.imported, undefined)
    assert.deepEqual(clean.project.state.options, {})
    assert.deepEqual(clean.theme, original)
    await press('Back to gallery')
    const custom = structuredClone(original)
    custom.name = 'Aurora Ω'
    custom.css += '\n:root { --import-marker: local; }'
    custom.colors.text = '#fafafe'
    const other = custom.appearance === 'dark' ? 'light' : 'dark'
    custom.variants[other].text = '#0a1234'
    await upload(custom)
    const initial = await output()
    assert.deepEqual(initial.theme, custom)
    assert.deepEqual(initial.project.state.imported, custom)
    assert.equal(initial.project.state.id, library.state.id)
    assert.equal(await title.inputValue(), custom.name)
    const marker = () =>
      page
        .frameLocator('iframe')
        .first()
        .locator('html')
        .evaluate((el) => getComputedStyle(el).getPropertyValue('--import-marker').trim())
    assert.equal(await marker(), 'local')
    await press('Switch appearance')
    await press('Colour')
    await press('Use #fa875e')
    await title.fill('Edited Ω')
    await title.blur()
    const edited = await output()
    assert.equal(edited.theme.name, 'Edited Ω')
    assert.notEqual(edited.theme.colors.accent, custom.colors.accent)
    assert.ok(edited.theme.css.includes('--import-marker'))
    assert.equal(edited.project.state.mode, other)
    await page.reload()
    assert.deepEqual((await output()).theme, edited.theme)
    assert.equal(await marker(), 'local')
    await press('Back to gallery')
    await upload(edited.project, 'edited.t3studio')
    const replay = await output()
    assert.deepEqual(replay.theme, edited.theme)
    assert.deepEqual(replay.project.state, edited.project.state)
    await press('Back to gallery')
    await upload(edited.theme)
    assert.deepEqual((await output()).theme, edited.theme)
    await press('Back to gallery')
    const standalone = {
      version: 1,
      name: 'Sage',
      appearance: 'light',
      colors: { canvas: '#fff', accent: '#4e9871', text: '#123456', border: 'rgb(32 40 51 / 0.1)' },
      css: ':root { --import-marker: local; }',
    }
    await upload(standalone)
    assert.deepEqual((await output()).theme, standalone)
    await press('Switch appearance')
    await press('Colour')
    await press('Warm')
    const warm = await output()
    assert.notEqual(warm.theme.colors.accent, standalone.colors.accent)
    assert.ok(warm.theme.css.includes(standalone.css))
    assert.deepEqual(warm.project.state.imported, standalone)
    await press('Back to gallery')
    await upload(warm.project, 'palette.t3studio')
    assert.deepEqual((await output()).theme, warm.theme)
    await press('Back to gallery')
    for (const bad of [
      '{',
      null,
      { ...custom, colors: {} },
      { ...custom, version: 99 },
      { ...custom, name: ' ' },
      { ...custom, css: 'body { background:url(" remote.png") }' },
      { ...custom, css: 'body { background:image-set("remote.png" 1x) }' },
      { ...edited.project, state: { ...edited.project.state, originalId: 'unknown' } },
      { ...edited.project, state: { ...edited.project.state, options: { css: '@import "b";' } } },
      { ...custom, variants: { [other]: [] } },
      { ...custom, css: '@import "external.css";' },
      { ...custom, css: 'body { background:url(remote.png) }' },
      { ...custom, css: ' '.repeat(100001) },
      { ...custom, colors: { text: 'not a colour' } },
      {
        ...edited.project,
        state: { ...edited.project.state, imported: { ...custom, css: '@import "a";' } },
      },
      { ...edited.project, state: { ...edited.project.state, options: { corners: 999 } } },
    ]) {
      await page.reload()
      await upload(bad)
      await page.locator('output').waitFor()
      assert.ok(await button('Import project').isVisible())
      assert.ok(!(await title.isVisible()))
    }
    assert.deepEqual(errors, [])
    console.log(engine.name(), 'OK library and custom JSON, edits, reload, backups, rejected files')
  } finally {
    await browser.close()
  }
}
async function run() {
  await check(chromium, false)
  await check(webkit, true)
}
run().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
