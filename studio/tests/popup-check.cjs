const assert = require('node:assert/strict')
const paletteCount = require('../parts.json').palettes.length
const fs = require('node:fs/promises')
const { chromium, webkit } = require('playwright-core')
const base = process.env.STUDIO_URL
const shots = process.env.STUDIO_SHOTS

async function run(browser, [width, height, available], scenario) {
  const engine = browser.browserType().name()
  const touch = !!available
  const p = await browser.newPage({
    viewport: { width, height },
    isMobile: touch,
    hasTouch: touch,
    reducedMotion: width === 320 ? 'reduce' : 'no-preference',
    locale: 'en-US',
  })
  p.setDefaultTimeout(base.startsWith('http') ? 16000 : 4500)
  const errors = []
  p.on('pageerror', (err) => errors.push(err.message))
  p.on('dialog', async (d) => {
    errors.push('Native ' + d.type())
    await d.dismiss()
  })
  const role = (role, name) => p.getByRole(role, { name, exact: true }).first()
  const button = (n) => role('button', n)
  const combo = (n) => role('combobox', n)
  const option = (n) => role('option', n)
  const act = async (target) => {
    const el = typeof target === 'string' ? button(target) : target
    await (touch ? el.tap() : el.click())
  }
  const top = p.locator('.scrim[data-state=open] .modal').last()
  const saved = async (key) => p.evaluate((k) => new URLSearchParams(location.hash.split('?')[1]).get(k), key)
  const settle = () =>
    p.evaluate(async () => {
      await new Promise(requestAnimationFrame)
      const animations = document.getAnimations().filter((a) => a.effect.getTiming().iterations !== Infinity)
      await Promise.allSettled(animations.map((a) => a.finished))
      await new Promise(requestAnimationFrame)
    })
  const close = async (key = 'Escape') => {
    if (key === 'Escape') await p.keyboard.press(key)
    else await act(key)
    await p.locator('.scrim,.sn-choice-menu').last().waitFor({ state: 'detached' })
  }
  const shot = async (label) => {
    if (shots) await p.screenshot({ path: shots + '/' + engine + '-' + width + '-' + label + '.png' })
  }
  const bounds = async (label, check = '') => {
    await top.waitFor()
    await settle()
    await shot(label)
    const overflow = await top.evaluate((panel, selectors) => {
      const vv = visualViewport
      const all = [
        panel,
        ...panel.querySelectorAll(
          '.modalHeader,.modalFooter,.modalIcon[aria-label=Close]' + (selectors ? ',' + selectors : ''),
        ),
      ]
      const bad = []
      for (const node of all) {
        const { top, right, bottom, left, width, height } = node.getBoundingClientRect()
        const x = left + width / 2,
          y = top + height / 2
        if (
          !width ||
          !height ||
          top < vv.offsetTop - 1 ||
          bottom > vv.height + vv.offsetTop + 1 ||
          left < -1 ||
          right > vv.width + 1 ||
          node.scrollWidth > node.clientWidth + 2 ||
          !node.contains(document.elementFromPoint(x, y))
        ) {
          bad.push([
            node.className || node.tagName,
            Math.round(left),
            Math.round(top),
            Math.round(width),
            Math.round(height),
            node.scrollWidth - node.clientWidth,
            document.elementFromPoint(x, y)?.className,
          ])
        }
      }
      return bad
    }, check)
    assert.deepEqual(overflow, [], label + ' bounds ' + JSON.stringify(overflow))
  }
  // VisualViewport.height and offsetTop change independently on a phone.
  async function keyboard(show) {
    if (!touch) return
    await p.evaluate(
      (h) => {
        const v = visualViewport
        if (h) {
          for (const [key, value] of Object.entries({ height: h, offsetTop: 19 }))
            Object.defineProperty(v, key, { value, configurable: true })
        } else {
          delete v.height
          delete v.offsetTop
        }
        v.dispatchEvent(new Event('resize'))
        v.dispatchEvent(new Event('scroll'))
      },
      show ? available : 0,
    )
    await p.waitForFunction((show) => document.documentElement.classList.contains('typing') === show, show)
  }
  const section = async (name) => {
    await act(combo('Advanced section'))
    await act(option(name))
    await p.locator('[role=listbox]').waitFor({ state: 'detached' })
  }
  async function fonts() {
    await act('More')
    await section('Type')
    assert.equal(await p.locator('input[list], datalist').count(), 0)
    for (const [which, style, key] of [
      ['Interface', 'Rounded', 'font'],
      ['Reading', 'Serif', 'readingFont'],
      ['Heading', 'Slab', 'headingFont'],
      ['Code', 'Mono', 'codeFont'],
    ]) {
      await act(combo(which + ' font'))
      if (which === 'Interface') {
        await bounds('font', '[role=option],.customType')
        assert.equal(await top.getByRole('option').count(), 8)
        assert.equal(await top.locator('input').count(), 0)
        assert.equal(await p.evaluate(() => document.activeElement.getAttribute('role')), 'listbox')
      }
      await act(option(style))
      await p.waitForFunction(
        ([key, value]) => new URLSearchParams(location.hash.split('?')[1]).get(key) === value,
        [key, style.toLowerCase()],
      )
      assert.match(await combo('Advanced section').innerText(), /Type/)
    }
    await act(combo('Code font'))
    await act('Custom font')
    const name = top.getByRole('textbox')
    await name.waitFor()
    assert.equal(await name.evaluate((el) => document.activeElement === el), true)
    await keyboard(true)
    await name.fill('Wrong;')
    assert.ok(await button('Apply font').isDisabled())
    await name.fill('JetBrains Mono, Menlo')
    await bounds('custom', '.fontForm input,.fontForm button[type=submit]')
    await act('Apply font')
    await keyboard(false)
    await p.locator('.scrim').waitFor({ state: 'detached' })
    assert.equal(await saved('codeFont'), 'JetBrains Mono, Menlo')
    await act(combo('Code font'))
    await act('Edit custom font')
    await name.fill('Cancel')
    await act('Back')
    await p.locator('.pickerList').waitFor()
    assert.ok(await p.locator('.pickerList').evaluate((e) => e === document.activeElement))
    await close()
    assert.equal(await saved('codeFont'), 'JetBrains Mono, Menlo')
    assert.equal(await p.evaluate(() => document.activeElement.getAttribute('aria-label')), 'Code font')
    await act(combo('Code font'))
    await act(option('Theme default'))
    await p.waitForFunction(() => !location.hash.includes('codeFont'))
    await act('Undo')
    assert.equal(await saved('codeFont'), 'JetBrains Mono, Menlo')
    await act('Redo')
    assert.equal(await saved('codeFont'), null)
    await combo('Heading font').focus()
    await p.keyboard.press('ArrowDown')
    await p.locator('.pickerList:focus').waitFor()
    await p.keyboard.press('g')
    await p.keyboard.press('Enter')
    await p.waitForFunction(() => location.hash.includes('headingFont=geometric'))
  }
  async function colours() {
    const main = p.locator('.spk-trigger').first()
    await act(main)
    await bounds('colour', '.colourEntry > *, .spk-swatch, .spk-plane, .spk-hue')
    const hex = role('textbox', 'Hex color')
    const original = await hex.inputValue()
    const plane = p.locator('.spk-plane')
    const box = await plane.boundingBox()
    await p.mouse.move(box.x + box.width * 0.3, box.y + box.height * 0.15)
    await p.mouse.down()
    await p.mouse.move(box.x + box.width * 0.9, box.y + box.height + 10, { steps: 5 })
    await p.mouse.up()
    assert.equal(await hex.inputValue(), '#000000', 'dragging stays in bounds')
    await act('Restore original colour')
    await plane.focus()
    await p.keyboard.press('ArrowDown')
    assert.notEqual(await hex.inputValue(), original)
    await act('Restore original colour')
    assert.equal(await hex.inputValue(), original)
    await act(p.locator('.spk-swatch').first())
    assert.equal(await hex.inputValue(), '#FA875E')
    await close('Close')
    assert.equal(await saved('accent'), null)
    await act('More')
    await section('Colour')
    await act(p.locator('.fields summary').first())
    await p.locator('.fields .filter input').fill('terminalForeground')
    await act(role('switch', 'Apply to both modes'))
    const target = p.locator('.spk-trigger[aria-label^="terminalForeground "]')
    await act(target)
    await bounds('alpha', '.colourEntry > *, .spk-swatch, .spk-plane, .spk-hue, .opacityControl')
    const opacity = role('slider', 'Opacity')
    await opacity.focus()
    await p.keyboard.press('Home')
    assert.match(await hex.inputValue(), /00$/)
    await hex.fill('#f00c')
    assert.equal(await opacity.inputValue(), '80')
    await act(hex)
    await keyboard(true)
    await hex.fill('#xyz')
    assert.ok(await button('Apply').isDisabled())
    await bounds('invalid', '.colourEntry > *, [role=alert]')
    await hex.fill('#0123AB80')
    await bounds('hex', '.colourEntry > *')
    await act('Apply')
    await keyboard(false)
    await p.locator('.scrim').waitFor({ state: 'detached' })
    const tokens = await saved('tokens')
    for (const mode of ['light', 'dark'])
      assert.ok(tokens.includes(mode + '.terminalForeground=#0123ab80'), tokens)
    await act(target)
    assert.equal(await hex.inputValue(), '#0123AB80')
    await close()
    await act('Restore terminalForeground')
    assert.equal(await saved('tokens'), null)
  }
  async function lists() {
    await act('More')
    await act(combo('Palette'))
    const search = combo('Search palette')
    await bounds('palette', '.pickerFilter')
    assert.equal(await top.getByRole('option').first().getAttribute('aria-setsize'), String(paletteCount))
    if (touch) assert.ok(await search.evaluate((node) => document.activeElement !== node))
    await act(search)
    await keyboard(true)
    await search.fill('no-such-theme-1234')
    await top.getByRole('status').waitFor()
    await act('Clear search')
    await search.fill('torii')
    await bounds('results', '.pickerFilter, .pickerList [role=option]:first-child')
    await act(option('Torii'))
    await keyboard(false)
    await p.locator('.scrim').waitFor({ state: 'detached' })
    assert.match(await combo('Palette').innerText(), /Torii/)
    await act(combo('Palette'))
    await p.locator('.pickerList').focus()
    await p.keyboard.press('End')
    await p.locator(`[aria-posinset="${paletteCount}"][data-active]`).waitFor()
    await bounds('end', '.pickerList [role=option]:last-child')
    await p.keyboard.press('Home')
    await p.locator('[aria-posinset="1"][data-active]').waitFor()
    await bounds('home', '.pickerList [role=option]:first-child')
    await close()
    assert.ok(await combo('Palette').evaluate((e) => e === document.activeElement))
    await act(combo('Palette'))
    await settle()
    if (touch) await p.touchscreen.tap(4, 4)
    else await p.mouse.click(4, 4)
    await p.locator('.scrim').waitFor({ state: 'detached' })
    await combo('Palette').waitFor()
    await act('Back to gallery')
    await act(combo('Family'))
    await act(combo('Search family'))
    await keyboard(true)
    await combo('Search family').fill('Scenes')
    await bounds('families', '.pickerFilter, .pickerList [role=option]:first-child')
    await act(option('Scenes'))
    await keyboard(false)
    assert.match(await combo('Family').innerText(), /Scenes/)
  }
  async function menus() {
    async function choose(label, match, search) {
      await act(combo(label))
      const list = p.getByRole('listbox')
      await list.waitFor()
      if (await top.count()) {
        if (search) {
          const filter = top.getByRole('combobox')
          await filter.fill(search)
        }
        await bounds(label.replaceAll(' ', '-').toLowerCase(), '.pickerList')
      } else {
        await settle()
        const rect = await list.boundingBox()
        assert.ok(
          rect.x >= 0 &&
            rect.y >= 0 &&
            rect.y + rect.height <= height + 1 &&
            rect.x + rect.width <= width + 1,
          label,
        )
      }
      const option = list.getByRole('option', { name: match }).first()
      await act(option)
      await list.waitFor({ state: 'detached' })
    }
    await choose('Preview scene', /./)
    await act('More')
    for (const [name, part] of [
      ['Motion', 'feel'],
      ['Shape', 'form'],
    ]) {
      await act(combo(name))
      const rows = top.getByRole('option')
      await rows.first().waitFor()
      const names = await rows
        .locator('.pickerLabel')
        .evaluateAll((nodes) => nodes.map((n) => n.firstChild.textContent))
      assert.equal(names.length, new Set(names).size, 'unique ' + name + ' labels')
      await bounds(name.toLowerCase(), '.pickerList')
      await top.getByRole('combobox').fill('pixel')
      await act(top.getByRole('option').first())
      await p.waitForFunction((k) => location.hash.includes(k + '=pixel'), part)
    }
    await act(combo('Apply preset'))
    await bounds('preset', '.pickerList')
    await close()
    await act('Layers')
    await act('Aurora')
    await act('Grid')
    await choose('Current layer', /Aurora/)
    await choose('Layer target', /Sidebar container/, 'sidebar')
    await choose('Blend mode', /screen/i)
    const active = JSON.parse(await saved('layers')).find((x) => x.kind === 'Aurora')
    assert.equal(active.target, 'Sidebar container')
    assert.equal(active.blend, 'screen')
    await act('Effects')
    await act(combo('Component'))
    await bounds('parts', '.pickerList')
    await close()
    await p.locator('.filter input').fill('Afterimage')
    await act(p.locator('[data-effect=inlay-afterimage]'))
    await act('Your mix')
    await choose('When to show', /While typing/)
    await act('Studio settings')
    await act('Reset theme')
    await act('Reset edits')
    await p.locator('.scrim').waitFor({ state: 'detached' })
    for (const key of ['layers', 'effects', 'form', 'feel']) assert.equal(await saved(key), null)
    await act('Back to gallery')
    await choose('Appearance', /Light/)
  }
  async function dialogs() {
    await p.evaluate(() =>
      Object.defineProperty(navigator, 'clipboard', {
        value: {
          writeText: async () => {
            throw new Error('test denied')
          },
        },
      }),
    )
    await act('Studio settings')
    await act('Light')
    await bounds('light-settings', '.actionGroup, [role=switch]')
    await act('Save a copy')
    await top.getByRole('textbox', { name: 'Theme name' }).waitFor()
    const field = top.getByRole('textbox', { name: 'Theme name' })
    await act(field)
    await keyboard(true)
    await field.fill('    ')
    assert.ok(await button('Save a copy').isDisabled())
    const title = 'RainlightPlus'.repeat(3)
    await field.fill(title)
    await bounds('save', '.themeName textarea, .modalFooter button')
    await act('Save a copy')
    await keyboard(false)
    await p.locator('.scrim').waitFor({ state: 'detached' })
    await act('Export')
    await bounds('light-export', '.themeName textarea, .modalFooter button')
    await act(field)
    await keyboard(true)
    await field.fill('Rainlight Dawn')
    await bounds('rename', '.themeName textarea, .modalFooter button')
    await field.press('Enter')
    await keyboard(false)
    await act('Copy Studio link')
    const text = role('textbox', 'Text to copy')
    await text.waitFor()
    await bounds('copy', '.copyField')
    assert.match(await text.inputValue(), /name=Rainlight\+Dawn/)
    await p.keyboard.press('Escape')
    await text.waitFor({ state: 'detached' })
    assert.equal(await field.inputValue(), 'Rainlight Dawn')
    await act(p.locator('.installDetails summary'))
    await button('Copy command').waitFor()
    await bounds('terminal', '.installDetails .sn-btn, .modalFooter button')
    assert.match(await role('region', 'Install command').textContent(), /Rainlight Dawn/)
    await act('Copy command')
    await text.waitFor()
    assert.match(await text.inputValue(), /--name 'Rainlight Dawn'/)
    await act('Close')
    await text.waitFor({ state: 'detached' })
    await p.evaluate(() => {
      navigator.clipboard.writeText = async (value) => {
        window.lastCopy = value
      }
    })
    await act('Copy command')
    await button('Command copied').waitFor()
    assert.equal(
      await p.evaluate(() => window.lastCopy),
      await role('region', 'Install command').textContent(),
    )
    await act(p.locator('.installDetails summary'))
    await act('Copy Studio link')
    await button('Link copied').waitFor()
    assert.match(await p.evaluate(() => window.lastCopy), /name=Rainlight\+Dawn/)
    for (const action of ['Download JSON', 'Back up project']) {
      const [download] = await Promise.all([p.waitForEvent('download'), act(action)])
      const json = JSON.parse(await fs.readFile(await download.path(), 'utf8'))
      assert.equal(json.state?.options.name || json.name, 'Rainlight Dawn')
    }
    await close('Close')
    await act('Studio settings')
    await act('Reset theme')
    await bounds('reset', '.modalFooter button')
    await act('Cancel')
    await act('Back to gallery')
    await act('Projects')
    const del = 'Delete ' + title
    await act(del)
    await bounds('delete', '.modalFooter button')
    await close('Cancel')
    await act(del)
    await act('Delete project')
    await p.locator('.scrim').waitFor({ state: 'detached' })
    assert.equal(await button(del).count(), 0)
    await act('New project')
    await bounds('start', '.dialogAction')
    await act('Start from scratch')
    await p.locator('.editor').waitFor()
    await p.evaluate(() => {
      const original = Storage.prototype.setItem
      Storage.prototype.setItem = function (key, value) {
        if (key === 't3Drafts') throw new Error('Test storage full')
        return original.call(this, key, value)
      }
    })
    await act(p.locator('.spk-trigger').first())
    await act(p.locator('.spk-swatch').nth(3))
    await act('Apply')
    await p.getByText('Unsaved', { exact: true }).first().waitFor()
    await act('Back to gallery')
    await bounds('unsaved', '.modalFooter button')
    await close('Stay')
    assert.equal(await saved('accent'), '#7489fa')
    await act('Back to gallery')
    await act('Leave without saving')
    await p.locator('.galleryPage').waitFor()
  }
  try {
    await p.goto(base + 'index.html#rainlight')
    await p.locator('.editor').waitFor()
    await scenario({ fonts, colours, lists, dialogs, menus })
    assert.deepEqual(errors, [])
    console.log(engine, width, height, scenario.name, 'passed')
  } catch (e) {
    process.exitCode = 1
    await shot('failed-' + scenario.name).catch(() => {})
    console.error(engine, width, height, scenario.name, errors, String(e.stack).slice(0, 600))
  } finally {
    await p.close()
  }
}
;(async () => {
  const sizes = [
    [448, 874, 449],
    [568, 320, 155],
    [1440, 900],
    [320, 568, 293],
    [844, 390, 201],
  ]
  for (const type of [chromium, webkit]) {
    if (process.env.STUDIO_ENGINE && type.name() !== process.env.STUDIO_ENGINE) continue
    const browser = await type.launch()
    try {
      for (const [name, fn] of Object.entries({
        fonts: (t) => t.fonts(),
        colours: (t) => t.colours(),
        lists: (t) => t.lists(),
        dialogs: (t) => t.dialogs(),
        menus: (t) => t.menus(),
      })) {
        if (process.env.STUDIO_CASE && name !== process.env.STUDIO_CASE) continue
        const batch = sizes.filter((s) => !process.env.STUDIO_WIDTH || s[0] === +process.env.STUDIO_WIDTH)
        for (let i = 0; i < batch.length; i += 3)
          await Promise.all(batch.slice(i, i + 3).map((size) => run(browser, size, fn)))
      }
    } finally {
      await browser.close()
    }
  }
})()
