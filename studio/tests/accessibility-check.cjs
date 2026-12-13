const { chromium, webkit } = require('playwright-core')
const { writeFileSync, mkdirSync } = require('node:fs')
const axe = require.resolve('axe-core/axe.min.js')
const base = process.env.STUDIO_URL + 'index.html'
const out = process.env.A11Y_OUT || 'verification/accessibility'
mkdirSync(out, { recursive: true })
async function run(b, width, height, mode) {
  const mobile = width <= 850
  const p = await b.newPage({
    viewport: { width, height },
    isMobile: mobile,
    hasTouch: mobile,
    reducedMotion: 'reduce',
  })
  p.setDefaultTimeout(5800)
  const act = (where) => {
    const target =
      typeof where === 'string' ? p.getByRole('button', { name: where, exact: true }).first() : where
    return mobile ? target.tap() : target.click()
  }
  const close = async () => {
    await act('Close')
    await p.locator('.scrim').waitFor({ state: 'detached' })
  }
  const details = {},
    tag = [b.browserType().name(), width, mode].join('-')
  const seen = new Set()
  async function inspect(label) {
    await p.evaluate(() => document.fonts.ready)
    await p.waitForTimeout(70)
    const result = await p.evaluate(async () => {
      const report = await window.axe.run(document, {
        iframes: false,
        runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
        resultTypes: ['violations'],
      })
      return report.violations.map((r) => ({
        id: r.id,
        impact: r.impact,
        description: r.help,
        count: r.nodes.length,
        items: r.nodes
          .slice(0, 5)
          .map((n) => ({ target: n.target, summary: n.failureSummary, html: n.html.slice(0, 200) })),
      }))
    })
    details[label] = result
    for (const r of result) {
      if (!seen.has(r.id)) {
        console.log(
          tag,
          label,
          r.id,
          r.count,
          r.items[0]?.target.join(' ').slice(0, 105),
          r.items[0].summary.slice(-170),
        )
        seen.add(r.id)
      }
    }
    writeFileSync(out + '/' + tag + '.json', JSON.stringify(details, null, 2))
  }
  try {
    await p.addInitScript((m) => localStorage.setItem('studioSurface', m.toLowerCase()), mode)
    await p.goto(base)
    await p.locator('.feature').waitFor()
    await p.addScriptTag({ path: axe })
    await inspect('explore')
    await act('Saved')
    await inspect('saved')
    await act('Projects')
    await inspect('projects')
    await act('New project')
    await inspect('create')
    await close()
    await act('Explore')
    await act('Open Rainlight')
    await inspect('palette')
    await act('Compare')
    await inspect('compare')
    await act('Compare')
    await act(p.locator('.spk-trigger').first())
    await inspect('colour')
    await close()
    await act('Style')
    await inspect('style')
    await act(p.getByRole('combobox', { name: 'Typeface', exact: true }))
    await inspect('type')
    await close()
    await act('Art')
    await inspect('art')
    await act('Effects')
    await inspect('effects')
    await act('Your mix')
    await inspect('mix')
    await act('Layers')
    await act('Gradient')
    await inspect('layers')
    await act('More')
    await inspect('advanced')
    await act(p.getByRole('combobox', { name: 'Palette', exact: true }))
    await inspect('palettePicker')
    await close()
    await act(p.getByRole('combobox', { name: 'Advanced section', exact: true }))
    await act(p.getByRole('option', { name: 'Colour', exact: true }))
    await act(p.locator('.fields summary').first())
    await p.locator('.roleList .filter input').waitFor()
    await inspect('roleList')
    await act('All matches')
    await inspect('matchingColours')
    await p.locator('.roleList .filter input').fill('toolbar border')
    await act(p.locator('.roleList .spk-trigger').first())
    await inspect('matchedColour')
    await close()
    await act('Studio settings')
    await inspect('settings')
    await act('Save a copy')
    await inspect('save')
    await close()
    await act('Export')
    await inspect('export')
    await close()
    await act('Back to gallery')
    await act('Projects')
    await inspect('projectList')
    await act('Delete Rainlight')
    await inspect('delete')
    console.log(tag, Object.keys(details).length, 'screens,', seen.size, 'rules with findings')
    if (seen.size) process.exitCode = 1
  } catch (e) {
    console.error(tag, e.message.slice(0, 400))
    process.exitCode = 1
  } finally {
    await p.close()
  }
}
;(async () => {
  const b = await (process.env.STUDIO_ENGINE === 'webkit' ? webkit : chromium).launch()
  const sections = [
    [1440, 900, 'Dark'],
    [390, 844, 'Light'],
    [320, 568, 'Dark'],
    [1024, 768, 'Light'],
  ].filter((v) => !process.argv[2] || process.argv.slice(2).includes('' + v[0]))
  try {
    while (sections.length) await Promise.all(sections.splice(0, 2).map((s) => run(b, ...s)))
  } finally {
    await b.close()
  }
})()
