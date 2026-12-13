const { chromium, webkit } = require('playwright-core')
const assert = require('node:assert/strict')
const url = process.env.STUDIO_URL + 'index.html'
const at = (tab) => {
  const button = (name) => tab.getByRole('button', { name, exact: true }).first()
  const click = (name) => button(name).click()
  const title = tab.getByRole('textbox', { name: 'Theme name', exact: true })
  const cards = tab.locator('.project strong')
  const visit = async () => {
    await tab.goto(url)
    await click('Projects')
  }
  const download = async () => {
    await click('Export')
    const [backup] = await Promise.all([tab.waitForEvent('download'), click('Back up project')])
    const data = JSON.parse(require('node:fs').readFileSync(await backup.path(), 'utf8'))
    await click('Close')
    return data.state
  }
  return { tab, button, click, title, cards, visit, download }
}
async function navigation({ tab: p, click, title, cards, button, download }, _, phone) {
  await click('Open Hanami')
  await click('Effects')
  await p.reload()
  await p.locator('.projectTitle small').filter({ hasText: 'Library theme' }).waitFor()
  await click('Back to gallery')
  await click('Projects')
  assert.equal(await cards.count(), 0, 'Browsing Effects created a project')
  await click('Explore')
  await click('Open Hanami')
  await title.fill('First edit')
  await p.reload()
  await title.waitFor()
  assert.equal(await title.inputValue(), 'First edit', 'Reload during save')
  await title.fill('  ')
  await title.blur()
  assert.ok((await title.inputValue()).trim())
  await click('Export')
  assert.equal(await button('Download JSON').isEnabled(), true)
  await click('Close')
  await p.getByRole('dialog').waitFor({ state: 'hidden' })
  await p.waitForFunction(() => getComputedStyle(document.body).pointerEvents !== 'none')
  await title.fill('Compare this project')
  await title.blur()
  assert.equal(await title.inputValue(), 'Compare this project')
  await click('More')
  await p.getByRole('combobox', { name: 'Advanced section' }).click()
  await p.getByRole('option', { name: 'CSS' }).click()
  const css = '.chat-markdown { color: #ff2222; }'
  await p.getByPlaceholder('.chat-markdown { … }').fill(css)
  await title.focus()
  await title.blur()
  await p.reload()
  await title.waitFor()
  assert.equal((await download()).options.css, css, 'Local CSS lost on reload')
  await click('Back to gallery')
  await click('Projects')
  assert.deepEqual(await cards.allTextContents(), ['Compare this project'])
  await cards.first().click()
  await p.evaluate(() => {
    const write = Storage.prototype.setItem
    Storage.prototype.setItem = function (key, value) {
      if (key === 't3Drafts') throw new Error('test storage quota')
      return write.call(this, key, value)
    }
  })
  await title.fill('Keep this edit')
  await title.blur()
  await click('Back to gallery')
  await p.getByRole('dialog', { name: 'Unsaved changes' }).waitFor()
  await click('Stay')
  assert.equal((await download()).options.name, 'Keep this edit')
}
async function sharing(a, b) {
  await a.click('Favourite Hanami')
  await b.click('Favourite Rainlight')
  await a.tab.reload()
  await a.click('Saved')
  assert.deepEqual(await a.tab.locator('.galleryCard strong').allTextContents(), ['Hanami', 'Rainlight'])
  await a.click('Projects')
  await a.click('New project')
  await a.click('Start from scratch')
  await a.title.fill('My first project')
  await a.click('Back to gallery')
  await b.visit()
  await b.cards.first().click()
  await a.cards.first().click()
  await a.title.fill('Important work')
  await a.click('Use #fa875e')
  await a.click('Back to gallery')
  await b.click('Switch appearance')
  await b.click('Back to gallery')
  await a.visit()
  assert.deepEqual(await a.cards.allTextContents(), ['Important work'])
  await a.cards.first().click()
  const work = await a.download()
  assert.equal(work.options.accent, '#fa875e')
  await b.visit()
  await b.cards.first().click()
  await a.title.fill('First writer')
  await a.title.blur()
  await b.title.fill('Other writer')
  await b.click('Back to gallery')
  await a.click('Back to gallery')
  await b.visit()
  assert.equal(await b.cards.count(), 2, 'One edit overwrote another')
  assert.ok((await b.cards.allTextContents()).some((v) => v.includes('First writer')))
  assert.ok((await b.cards.allTextContents()).some((v) => v.includes('Other writer')))
  await a.visit()
  await a.tab.getByText('First writer', { exact: true }).click()
  await b.click('Delete First writer')
  await b.click('Delete project')
  await a.click('Switch appearance')
  await a.click('Back to gallery')
  await a.visit()
  assert.equal(await a.cards.count(), 1, 'Viewing restored a deleted draft')
  await a.cards.first().click()
  await b.visit()
  await b.cards.first().click()
  await a.click('Use #7489fa')
  await b.click('Use #3ca9e2')
  assert.equal(await b.title.inputValue(), 'Other writer copy', 'The stale editor kept the original name')
  await b.click('Use #ed5b88')
  await b.tab.reload()
  await b.title.waitFor()
  assert.equal(await b.title.inputValue(), 'Other writer copy')
  await b.click('Back to gallery')
  await b.visit()
  assert.deepEqual((await b.cards.allTextContents()).sort(), ['Other writer', 'Other writer copy'])
}
;(async () => {
  for (const engine of [chromium, webkit]) {
    const b = await engine.launch()
    try {
      for (const [width, height] of [
        [1440, 900],
        [390, 844],
      ]) {
        const phone = width < 850
        for (const check of [navigation, sharing]) {
          const errors = []
          const ctx = await b.newContext({
            viewport: { width, height },
            isMobile: phone,
            hasTouch: phone,
            reducedMotion: 'reduce',
          })
          ctx.setDefaultTimeout(4600)
          const setup = async () => {
            const p = await ctx.newPage()
            p.on('pageerror', (e) => errors.push(e.message))
            await p.goto(url)
            return at(p)
          }
          try {
            const a = await setup(),
              other = check === sharing ? await setup() : null
            await check(a, other, phone)
            assert.deepEqual(errors, [])
            console.log(engine.name(), width, check.name, 'passed')
          } catch (e) {
            process.exitCode = 1
            console.error(engine.name(), width, check.name, e.stack?.slice(0, 800), errors)
          } finally {
            await ctx.close()
          }
        }
      }
    } finally {
      await b.close()
    }
  }
})()
