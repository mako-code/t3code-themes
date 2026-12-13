// Run from the repository root. Reuse the pinned browser tooling used for the film.
// npm ci --prefix film/kinetic
// film/kinetic/node_modules/.bin/playwright-core install chromium webkit
// node scripts/check-mobile.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve, sep } from 'node:path';

const { chromium, webkit } = createRequire(new URL('../film/kinetic/package.json', import.meta.url))('playwright-core');
const root = resolve('.');
const site = 'https://studio.test/t3code-themes/';
const sizes = [[320, 568], [360, 640], [390, 844], [412, 765], [448, 874], [768, 1024], [844, 390], [1440, 900]];

async function check(browser, [width, height]) {
  const desktop = width > 1100;
  const page = await browser.newPage({
    viewport: { width, height }, hasTouch: true, isMobile: !desktop, reducedMotion: width === 360 ? 'reduce' : 'no-preference',
  });
  const errors = [];
  page.setDefaultTimeout(5000);
  page.on('pageerror', e => errors.push(e.message));
  page.on('response', r => { if (!r.ok()) errors.push(r.url()); });
  // Serve files directly from the checkout. Reject requests that would reuse an old,
  // unversioned app, catalogue or theme from a previous Pages deployment.
  await page.route('**/*', async route => {
    const url = new URL(route.request().url());
    const path = resolve(root, decodeURIComponent(url.pathname.slice(new URL(site).pathname.length)));
    if (!url.href.startsWith(site) || !path.startsWith(root + sep)) return route.abort();
    if (/\.(?:m?js|css|json)$/.test(path) && !url.searchParams.get('v')) {
      return route.fulfill({ status: 404, body: 'Stale asset' });
    }
    await route.fulfill({ path, ...(/\.m?js$/.test(path) ? { contentType: 'text/javascript' } : {}) });
  });

  async function layout(step) {
    // Desktop panels slide in. Measure them once their entrance has settled.
    if (desktop) await page.evaluate(async () => {
      await new Promise(requestAnimationFrame);
      await Promise.allSettled(document.getAnimations().filter(a =>
        a.effect.getTiming().iterations !== Infinity).map(a => a.finished));
    });
    const failures = await page.evaluate(() => {
      const bad = [];
      for (const el of document.querySelectorAll('body,header,main,.mobile,#space,aside,#controls,#maker,#rows,#art,#mixResults,dialog')) {
        if (!el.clientWidth) continue;
        if (el.scrollWidth > el.clientWidth + 3 || el.getBoundingClientRect().right > innerWidth + 1) {
          bad.push(el.id || el.tagName);
        }
      }
      const preview = document.querySelector('#stage').getBoundingClientRect();
      for (const el of document.querySelectorAll('aside')) {
        const panel = el.getBoundingClientRect();
        if (panel.width && panel.top < preview.bottom && panel.left < preview.right && panel.right > preview.left) {
          bad.push('preview covered by ' + el.id);
        }
      }
      return bad;
    });
    assert.deepEqual(failures, [], width + '×' + height + ' ' + step);
  }

  const tap = selector => page.locator(selector).tap();
  try {
    await page.goto(site + 'studio/index.html#classic');
    await page.locator('html[data-ready="t3-classic"]').waitFor();
    await layout('browse');
    if (!desktop) {
      await tap('#library');
      await layout('library');
      await page.fill('#query', 'hanami');
      await tap('#rows [data-theme=t3-hanami]');
      await page.locator('html[data-ready="t3-hanami"]').waitFor();
      await tap('#light');
      await tap('#compare');
      await layout('compare');
      await tap('#compare');
    }
    await tap(desktop ? '#create' : '#createSmall');
    await page.fill('#projectName', 'On the go');
    if (!desktop) await tap('#library');
    await page.fill('#findArt', 'Mistral');
    await tap('[data-scene=t3-mistral]');
    if (!desktop) await tap('#edit');
    await tap('#advanced');
    for (const tab of ['Design', 'Colour', 'Type', 'Motion', 'CSS', 'Layers']) {
      await tap('#tabs button:text-is("' + tab + '")');
      await layout(tab);
    }
    await tap('[data-fill=Aurora]');
    if (!desktop && height > 500) {
      await tap('#builder .sheetSize');
      assert.equal(await page.isVisible('#stage'), false);
      await tap('#builder .sheetSize');
      assert.equal(await page.isVisible('#stage'), true);
    }
    await tap(desktop ? '#presets' : '#presetsSmall');
    await page.fill('#mixSearch', 'Afterimage');
    await tap('[data-pick=inlay-afterimage]');
    await layout('presets');
    if (!desktop) await tap('#adjustMix');
    await layout('mix');
    await tap('#closeMix');
    await tap('#keep');
    await tap('#saveForm button.primary');
    await tap(desktop ? '#drafts' : '#draftsSmall');
    await tap('[data-load="0"]');
    await tap('#download');
    await layout('download');
    const [download] = await Promise.all([page.waitForEvent('download'), tap('#save')]);
    const theme = JSON.parse(readFileSync(await download.path(), 'utf8'));
    assert.equal(theme.name, 'On the go');
    assert.ok(theme.variants[theme.appearance === 'light' ? 'dark' : 'light']);
    assert.deepEqual(errors, []);
    console.log(browser.browserType().name(), width, height, 'passed');
  } finally {
    await page.close();
  }
}

for (const engine of [chromium, webkit]) {
  const browser = await engine.launch();
  try {
    for (let i = 0; i < sizes.length; i += 4) {
      await Promise.all(sizes.slice(i, i + 4).map(size => check(browser, size)));
    }
  } finally {
    await browser.close();
  }
}
