const assert = require('node:assert/strict')
const paletteCount = require('../parts.json').palettes.length
const { chromium, webkit } = require('playwright-core')
const base = process.env.STUDIO_URL
const shots = process.env.STUDIO_SHOTS

async function run(b, width, height) {
  const engine = b.browserType().name()
  const p = await b.newPage({ viewport: { width, height }, isMobile: true, hasTouch: true })
  const errors = []
  p.setDefaultTimeout(6500)
  p.on('pageerror', (err) => errors.push(err.message))
  const role = (role, name) => p.getByRole(role, { name, exact: true }).first()
  const tap = (name) => role('button', name).tap()
  const combo = (name) => role('combobox', name)
  const modal = p.locator('.modal[data-state=open]')
  const rotate = async (landscape, step) => {
    await p.setViewportSize(landscape ? { width: height, height: width } : { width, height })
    await modal.waitFor()
    await p.evaluate(async () => {
      await new Promise(requestAnimationFrame)
      await Promise.allSettled(
        document
          .getAnimations()
          .filter((a) => a.effect.getTiming().iterations !== Infinity)
          .map((a) => a.finished),
      )
      await new Promise(requestAnimationFrame)
    })
    if (shots) await p.screenshot({ path: shots + '/' + engine + '-' + width + '-' + step + '.png' })
    const problems = await modal.evaluate((panel) => {
      const css = getComputedStyle(panel)
      const inset = (edge) => parseInt(css.getPropertyValue('--safe-' + edge)) || 0
      const problems = []
      const box = panel.getBoundingClientRect()
      if (
        box.left < inset('left') ||
        box.right > innerWidth - inset('right') ||
        box.top < inset('top') - 1 ||
        box.bottom > innerHeight + 1 ||
        panel.scrollWidth > panel.clientWidth + 1 ||
        panel.scrollHeight > panel.clientHeight + 1
      )
        problems.push('bounds')
      for (const el of panel.querySelectorAll(
        '.modalHeader,.modalFooter,.modalFooter button,.modalHeader button,.pickerFilter',
      )) {
        const r = el.getBoundingClientRect()
        if (
          r.bottom > innerHeight - inset('bottom') + 1 ||
          r.top < inset('top') - 1 ||
          !el.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2))
        )
          problems.push([el.className, r.y, r.bottom])
      }
      return problems
    })
    assert.deepEqual(problems, [], step + ' ' + JSON.stringify(problems))
  }
  try {
    await p.goto(base + 'index.html#rainlight')
    await p.addStyleTag({
      content:
        '@media(orientation:portrait){:root{--safe-bottom:34px;--safe-top:44px}}@media(orientation:landscape){:root{--safe-top:0px;--safe-bottom:21px;--safe-left:47px;--safe-right:47px}}',
    })
    await p.locator('.spk-trigger').first().tap()
    await role('textbox', 'Hex color').fill('#1265AD')
    await rotate(true, 'colour')
    assert.equal(await role('textbox', 'Hex color').inputValue(), '#1265AD')
    await rotate(false, 'colour-again')
    await tap('Apply')
    await tap('More')
    await combo('Palette').tap()
    await rotate(true, 'palette')
    const list = p.getByRole('listbox')
    const bad = await list.evaluate(async (node, count) => {
      const frame = () => new Promise(requestAnimationFrame)
      const failures = []
      const sheet = node.querySelector('.paletteRows')
      const stride = sheet.offsetHeight / count
      const seen = new Set()
      const step = Math.max(1, Math.floor(node.clientHeight / stride))
      for (let pos = 0; pos <= count; pos += step) {
        node.scrollTop = pos * stride
        await frame()
        await frame()
        const box = node.getBoundingClientRect()
        const first = Math.floor(node.scrollTop / stride)
        const end = Math.min(count, Math.ceil((node.scrollTop + node.clientHeight) / stride))
        for (let i = first; i < end; i++) {
          const el = sheet.querySelector('[aria-posinset="' + (i + 1) + '"]')
          if (!el || el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1)
            failures.push(i)
          else seen.add(i)
        }
        const target = document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2)
        if (!sheet.contains(target)) failures.push('empty')
      }
      if (seen.size !== count) failures.push('reached ' + seen.size + ' palettes')
      return failures
    }, paletteCount)
    assert.deepEqual(bad, [], 'fast scroll ' + JSON.stringify(bad.slice(0, 20)))
    await combo('Search palette').fill('porcelain high')
    await rotate(false, 'search')
    assert.equal(await combo('Search palette').inputValue(), 'porcelain high')
    await role('option', 'Porcelain High Contrast').tap()
    await combo('Palette').tap()
    await rotate(true, 'selection')
    await list.getByRole('option', { selected: true }).waitFor()
    assert.ok(
      await list.getByRole('option', { selected: true }).evaluate((el) => {
        const b = el.getBoundingClientRect(),
          l = el.closest('[role=listbox]').getBoundingClientRect()
        return b.top >= l.top - 1 && b.bottom <= l.bottom + 1
      }),
    )
    await tap('Close')
    await combo('Advanced section').tap()
    await role('option', 'Type').tap()
    await combo('Reading font').tap()
    await rotate(false, 'type')
    await rotate(true, 'type-again')
    await role('option', 'Humanist').tap()
    await tap('Export')
    await modal
      .getByRole('textbox', { name: 'Theme name' })
      .fill('Long title to test the name field after rotation')
    await rotate(false, 'export')
    await rotate(true, 'export-again')
    await p.locator('.installDetails summary').tap()
    await rotate(false, 'command')
    await tap('Close')
    await p.locator('.scrim').waitFor({ state: 'detached' })
    assert.match(await combo('Reading font').innerText(), /Humanist/)
    assert.deepEqual(errors, [])
    console.log(engine, width, height, 'passed')
  } catch (e) {
    process.exitCode = 1
    if (shots)
      await p.screenshot({ path: shots + '/' + engine + '-' + width + '-failed.png' }).catch(() => {})
    console.error(engine, width, height, errors, e.stack.slice(0, 470))
  } finally {
    await p.close()
  }
}
;(async () => {
  for (const type of [chromium, webkit]) {
    const browser = await type.launch()
    try {
      await Promise.all(
        [
          [320, 568],
          [390, 844],
          [430, 932],
        ].map(([w, h]) => run(browser, w, h)),
      )
    } finally {
      await browser.close()
    }
  }
})()
