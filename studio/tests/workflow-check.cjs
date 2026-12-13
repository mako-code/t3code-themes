const assert = require('node:assert/strict')
const { chromium, webkit } = require('playwright-core')
const base = process.env.STUDIO_URL + 'index.html'
const sizes = [
  [1440, 900],
  [390, 844],
  [320, 568],
  [844, 390],
  [956, 440],
  [768, 1024],
]
async function run(b, [width, height]) {
  const touch = width <= 850 || height <= 520
  const p = await b.newPage({
    viewport: { width, height },
    isMobile: touch,
    hasTouch: touch,
    reducedMotion: 'reduce',
  })
  const issues = []
  p.setDefaultTimeout(5200)
  p.on('pageerror', (err) => issues.push(err.message))
  const role = (role, name) => p.getByRole(role, { name, exact: true }).first()
  const button = (name) => role('button', name)
  const act = (where) => {
    const target = typeof where === 'string' ? button(where) : where
    return touch ? target.tap() : target.click()
  }
  const title = p.locator('.projectTitle input')
  const frameCSS = () =>
    p
      .locator('.screen iframe')
      .evaluateAll((nodes) => nodes.map((el) => el.contentDocument.getElementById('theme').textContent))
  const settle = () =>
    p.evaluate(async () => {
      await document.fonts.ready
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
    })
  const check = async (label, selector) => {
    const clipped = await p.locator(selector).evaluateAll((els) =>
      els.flatMap((el) => {
        const rect = el.getBoundingClientRect()
        if (!rect.width || !rect.height || el.closest('[aria-hidden=true]')) return []
        const w = el.scrollWidth - el.clientWidth
        if (rect.x < -1.5 || rect.right > innerWidth + 1.5 || w > 2)
          return [[el.getAttribute('aria-label') || el.textContent.slice(0, 20), rect.x, rect.right, w]]
        return []
      }),
    )
    assert.deepEqual(clipped, [], label + ' clipped content')
  }
  const select = async (label, name) => {
    await act(role('combobox', label))
    await act(role('option', name))
    await p.getByRole('listbox').waitFor({ state: 'detached' })
  }
  try {
    await p.goto(base)
    await button('Open theme').waitFor()
    await settle()
    const slides = []
    for (let i = 0; i < 5; i++) {
      await check(
        'Gallery',
        '.mast,.intro[aria-hidden=false] h1,.intro[aria-hidden=false] p,.story .row,.slideControls,.sectionTitle,.organize',
      )
      const bounds = await p.evaluate(() => {
        const box = (sel) => document.querySelector(sel).getBoundingClientRect()
        const a = box('.story .row'),
          b = box('.slideControls')
        return {
          y: a.top,
          height: box('.feature').height,
          gap: Math.max(b.top - a.bottom, b.left - box('.story .row >:last-child').right),
          row: box('.mast .sn-solid').top,
          brand: box('.wordmark').top,
        }
      })
      slides.push([bounds.y, bounds.height].map(Math.round))
      assert.ok(
        bounds.gap >= -0.1,
        'Slide controls overlap actions on slide ' + (i + 1) + ' ' + JSON.stringify(bounds),
      )
      assert.ok(Math.abs(bounds.row - bounds.brand) < 6, 'Header wraps')
      await act('Next feature')
    }
    assert.equal(new Set(slides.map(String)).size, 1, 'Feature changed height')
    await act('Change featured appearance')
    const appearance = await p.locator('.feature').getAttribute('class')
    await act('Open theme')
    await act('Back to gallery')
    assert.equal(await p.locator('.feature').getAttribute('class'), appearance, 'Lost feature mode')
    await act('Open Rainlight')
    await act('Back to gallery')
    assert.equal(
      await button('Open Rainlight').evaluate((el) => el === document.activeElement),
      true,
      'Lost gallery focus',
    )
    const field = p.locator('.filter .sn-field')
    await field.scrollIntoViewIfNeeded()
    const point = { position: { x: 6, y: 5 } }
    if (touch) await field.tap(point)
    else await field.click(point)
    assert.ok(
      await p.locator('.filter input').evaluate((el) => document.activeElement === el),
      'Search edge missed focus',
    )
    await p.locator('.filter input').fill('zzzz')
    const clear = await button('Clear').boundingBox()
    assert.ok(clear.height >= 36 && clear.width >= 36, 'Clear target too small')
    await act('Clear')
    assert.equal(await p.locator('.filter input').inputValue(), '')
    await p.locator('.filter input').fill('Alpenglow')
    await act('Open Alpenglow')
    await act(p.locator('.projectTitle small'))
    assert.ok(await title.evaluate((el) => document.activeElement === el), 'Title status missed focus')
    await title.blur()
    const original = await frameCSS()
    await act('Art')
    await act(p.locator('.artWall [aria-pressed=true]'))
    await button('Art').focus()
    await p.keyboard.press('ArrowRight')
    assert.ok(
      await button('Style').evaluate((el) => document.activeElement === el),
      'Arrow key should move dock focus',
    )
    await act('Style')
    await act('Default')
    await button('Square').focus()
    await p.keyboard.press('ArrowRight')
    assert.equal(await title.inputValue(), 'Alpenglow')
    assert.ok(await button('Undo').isDisabled(), 'A no-op must not create an edit')
    assert.equal(await p.locator('.projectTitle small').innerText(), 'Library theme')
    const switches = await p
      .locator('.toggle [role=switch]>span')
      .evaluateAll((nodes) => nodes.map((el) => [el.offsetWidth, el.offsetHeight]))
    assert.equal(switches.length, 2)
    assert.deepEqual(switches[0], switches[1])
    await act('More')
    const range = role('slider', 'Corners')
    const initial = await range.inputValue()
    await range.press('ArrowLeft')
    assert.notEqual(await range.inputValue(), initial)
    await p.keyboard.press('Control+z')
    assert.equal(await range.inputValue(), initial, 'Undo with range focus')
    await act('Colour')
    await act('Warm')
    await act('Compare')
    assert.ok((await frameCSS()).includes(original[0]), 'Compare must preserve starting artwork and theme')
    const divider = role('slider', 'Comparison position')
    for (const [key, hidden] of [
      ['Home', '.orig'],
      ['End', '.mine'],
    ]) {
      await divider.press(key)
      await settle()
      assert.equal(await p.locator(hidden).evaluate((n) => getComputedStyle(n).opacity), '0')
    }
    await p.keyboard.press('Escape')
    assert.equal(await divider.count(), 0, 'Escape should dismiss comparison')
    await act('Reset theme')
    await act('Reset edits')
    await p.locator('.scrim').waitFor({ state: 'detached' })
    assert.deepEqual((await frameCSS())[0] === original[0], true, 'Reset should restore the starting theme')
    for (const label of ['Code review', 'Working', 'Resting', 'New thread', 'Controls']) {
      await select('Preview scene', label)
      await check(label, '.viewbar .menu span, .viewbar button')
      assert.ok((await frameCSS())[0]?.length, 'Missing preview on ' + label)
    }
    await act('More')
    for (const tab of ['Colour', 'Type', 'Motion', 'Layers', 'CSS', 'Design']) {
      await select('Advanced section', tab)
      await settle()
      await check(
        'More ' + tab,
        '.surface .fields,.surface .setting,.surface .sn-btn,.surface label,.surface .toggle button,.surface .sn-row',
      )
      const end = await p.locator('.scroller').evaluate((list) => {
        list.scrollTop = list.scrollHeight
        const item = list.querySelector('.fields').lastElementChild
        return item.getBoundingClientRect().bottom - list.getBoundingClientRect().bottom
      })
      assert.ok(end <= 1, 'Last ' + tab + ' setting unreachable ' + end)
      assert.ok(
        await role('combobox', 'Advanced section').evaluate((el) => {
          const { x, y, width, height } = el.getBoundingClientRect()
          return el.contains(document.elementFromPoint(x + width / 2, y + height / 2))
        }),
        'Section picker scrolled away',
      )
    }
    await title.fill('Extremely long project title now at the boundary!'.slice(0, 48))
    await title.blur()
    await check('Long title', '.editHead,.editHead button,.projectTitle,.editHead a')
    if (touch) {
      await p.setViewportSize({ width: 956, height: 440 })
      await settle()
      const orientation = await p.evaluate(() => {
        const r = (sel) => document.querySelector(sel).getBoundingClientRect()
        return {
          overlap: r('.tray').right - r('.stage').left,
          dockY: r('.rack').bottom - innerHeight,
          drift: Math.abs(r('.sn-dock i').x - r('.sn-dock button[aria-pressed=true]').x),
        }
      })
      assert.ok(
        orientation.overlap <= 0 && orientation.dockY <= 1 && orientation.drift < 2,
        'Bad landscape ' + JSON.stringify(orientation),
      )
      await p.setViewportSize({ width: 390, height: 844 })
      await settle()
      await act('Resize tools')
      await settle()
      await check('After rotation', '.editHead,.tray,.sn-dock,.sn-dock button,.viewbar button')
    }
    assert.deepEqual(issues, [])
    console.log(b.browserType().name(), width, height, 'passed')
  } catch (e) {
    process.exitCode = 1
    console.error(b.browserType().name(), width, e.stack?.slice(0, 930), issues)
  } finally {
    await p.close()
  }
}
;(async () => {
  for (const engine of [chromium, webkit]) {
    const b = await engine.launch()
    const todo = sizes.filter((s) => !process.argv[2] || process.argv.slice(2).includes('' + s[0]))
    try {
      while (todo.length) await Promise.all(todo.splice(0, 2).map((s) => run(b, s)))
    } finally {
      await b.close()
    }
  }
})()
