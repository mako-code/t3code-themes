const assert = require('node:assert/strict')
const { readFileSync } = require('node:fs')
const { chromium, webkit } = require('playwright-core')

const base = process.env.STUDIO_URL
const controls = {
  Gradient: ['Opacity', 'Angle'],
  Sweep: ['Opacity', 'Horizontal position', 'Vertical position', 'Angle'],
  Stripes: ['Opacity', 'Spacing', 'Angle'],
  Dots: ['Opacity', 'Spacing', 'Horizontal position', 'Vertical position'],
  Grid: ['Opacity', 'Spacing', 'Horizontal position', 'Vertical position'],
  Spotlight: ['Opacity', 'Size', 'Horizontal position', 'Vertical position'],
  Aurora: ['Opacity', 'Size', 'Horizontal position', 'Vertical position'],
  Image: ['Opacity', 'Size', 'Horizontal position', 'Vertical position'],
}

async function verify(browser, phone) {
  const page = await browser.newPage({
    viewport: phone ? { width: 390, height: 844 } : { width: 1440, height: 900 },
    isMobile: phone,
    hasTouch: phone,
    reducedMotion: 'reduce',
  })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.setDefaultTimeout(base.startsWith('http') ? 16000 : 4500)
  const role = (role, name) => page.getByRole(role, { name, exact: true })
  const button = (name) => role('button', name)
  const act = (target) => {
    const el = typeof target === 'string' ? button(target) : target
    return phone ? el.tap() : el.click()
  }
  async function checkLayer(kind) {
    const sliders = await page.getByRole('slider').evaluateAll((els) => els.map((el) => el.ariaLabel))
    assert.deepEqual(sliders, controls[kind], kind + ' controls')
    const colours = await page.getByRole('button', { name: /^(First|Second) colour #/ }).count()
    assert.equal(colours, kind === 'Image' ? 0 : kind === 'Dots' ? 1 : 2, kind + ' colours')
  }
  async function effectChecks() {
    await act('Effects')
    await act('Your mix')
    await act(page.getByRole('button', { name: /^Cabins in the sky/ }))
    assert.equal(await button('Undo').isDisabled(), true, 'Inspecting a mix must not create an edit')
    assert.ok(await button('Replay effects').isDisabled(), 'Respect reduced motion')
    assert.ok(await button('Restore').isDisabled(), 'The original mix is already selected')
    await act('Browse')
    await role('textbox', 'Search').fill('Night train')
    const landscape = 'Night train · Landscapes'
    const inlay = 'Night train · Inside the box'
    await act('Favourite ' + landscape)
    await act(landscape)
    await act(inlay)
    await act('Favourite presets')
    assert.ok(await button(landscape).isVisible())
    assert.equal(await button(inlay).count(), 0)
    await act('Your mix')
    await act(landscape)
    assert.equal(await button(landscape).getAttribute('aria-pressed'), 'true')
    assert.equal(await button(inlay).getAttribute('aria-pressed'), 'false')
    await act('Browse')
    assert.equal(await button('Favourite presets').getAttribute('aria-pressed'), 'true')
    await act('Style')
    await act('Effects')
    assert.equal(await button(inlay).count(), 0)
    await act('Favourite presets')
    await role('textbox', 'Search').fill('Spectral')
    await role('textbox', 'Search').press('Enter')
    await page.locator('.tile:focus').waitFor()
    assert.equal(await button('Spectral').getAttribute('aria-pressed'), 'false')
    await page.keyboard.press('Enter')
    await act('Your mix')
    assert.ok(await page.getByRole('button', { name: /^Ink 1 #/ }).isVisible())
    assert.equal(await page.getByRole('button', { name: /^Ink 2 #/ }).count(), 0)
    await act('Style')
    await act(role('switch', 'Motion'))
    await act('Effects')
    assert.equal(await role('slider', 'Speed').count(), 0)
    await act('Clear mix')
    assert.ok(await button('Clear mix').isDisabled())
    await act('Restore')
    assert.ok(await button('Clear mix').isEnabled())
  }
  async function layerChecks() {
    await act('Layers')
    for (const kind of Object.keys(controls).filter((k) => k !== 'Image')) {
      await act(kind)
      await checkLayer(kind)
      if (kind === 'Gradient') await role('slider', 'Angle').press('End')
      if (kind === 'Sweep') await role('slider', 'Horizontal position').press('Home')
      if (kind === 'Dots') await role('slider', 'Spacing').press('End')
    }
    const current = role('combobox', 'Current layer')
    await act('Move layer down')
    assert.match(await current.innerText(), /2 · Aurora/)
    await act('Undo')
    assert.match(await current.innerText(), /1 · Aurora/)
    await act('Redo')
    assert.match(await current.innerText(), /2 · Aurora/)
    await act('Hide layer')
    await act('Show layer')
    assert.ok(await button('Hide layer').isVisible())
    const file = page.locator('.kinds input[type=file]')
    const image = 'scenes/t3-alpenglow-dark.webp'
    for (let i = 0; i < 2; i++) {
      await file.setInputFiles(image)
      await page.getByText('1 · Image', { exact: true }).first().waitFor()
      if (i === 0) await act('Delete layer')
    }
    await checkLayer('Image')
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      act('Export').then(() => act('Download JSON')),
    ])
    const { css } = JSON.parse(readFileSync(await download.path(), 'utf8'))
    assert.match(css, /url\("data:image\/(webp|png);base64,/)
    assert.match(css, /linear-gradient\(360deg,/)
    assert.match(css, /transparent 1\.4px\) 50% 45%\/300px 300px/)
    assert.match(css, /repeating-linear-gradient\(125deg/)
    assert.match(css, /conic-gradient\(from 125deg at 0% 45%/)
    await act('Close')
  }
  async function roleChecks() {
    await act('More')
    await act(role('combobox', 'Advanced section'))
    await act(role('option', 'Colour'))
    await act(page.getByText('Individual colour roles', { exact: true }))
    await role('textbox', 'Search').fill('terminalForeground')
    const target = page.getByRole('button', { name: /^terminalForeground #/ })
    await act(target)
    await role('textbox', 'Hex color').fill('#002244')
    await act('Apply')
    await act(role('switch', 'Apply to both modes'))
    await act(target)
    await act('Apply')
    await act('Switch appearance')
    assert.equal(await target.innerText(), '#002244', 'The existing colour also applies to the other mode')
    await act('Restore terminalForeground')
    assert.notEqual(await target.innerText(), '#002244')
    await act('Switch appearance')
    assert.notEqual(await target.innerText(), '#002244')
  }
  try {
    for (const check of [effectChecks, layerChecks, roleChecks]) {
      await page.goto('about:blank')
      await page.goto(base + 'index.html#alpenglow')
      await check()
      assert.deepEqual(errors, [])
    }
    console.log(browser.browserType().name(), phone ? 'phone' : 'desktop', 'passed')
  } finally {
    await page.close()
  }
}

;(async () => {
  for (const engine of [chromium, webkit]) {
    const browser = await engine.launch()
    try {
      for (const phone of [false, true]) await verify(browser, phone)
    } finally {
      await browser.close()
    }
  }
})()
