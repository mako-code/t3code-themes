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
const catalogue = JSON.parse(readFileSync(resolve(root, 'themes.json'), 'utf8'));
const site = 'https://studio.test/t3code-themes/';
const sizes = [[320, 568], [360, 640], [390, 844], [412, 765], [448, 874], [768, 1024], [844, 390], [568, 320], [820, 1180], [1024, 768], [1280, 720], [1440, 900]];

async function check(browser, [width, height]) {
  const desktop = width > 1100;
  const tablet = width > 800 && !desktop && height > 500;
  const page = await browser.newPage({
    viewport: { width, height }, hasTouch: !desktop, isMobile: !desktop, reducedMotion: width === 360 ? 'reduce' : 'no-preference',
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
    // Desktop and tablet panels slide in. Measure them once their entrance has settled.
    if (desktop || tablet) await page.evaluate(async () => {
      await new Promise(requestAnimationFrame);
      await Promise.allSettled(document.getAnimations().filter(a =>
        a.effect.getTiming().iterations !== Infinity).map(a => a.finished));
    });
    const failures = await page.evaluate(() => {
      const bad = [];
      for (const el of document.querySelectorAll('body,header,.workspace,main,.mobile,#title,.bar,#space,aside,aside h2,#controls,#maker,#rows,#art,#mixResults,dialog')) {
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

  const tap = selector => desktop ? page.locator(selector).click() : page.locator(selector).tap();
  async function checkNavigation() {
    // Alpenglow starts Journeys, immediately after the last Diagnostics theme.
    const start = catalogue.findIndex(t => t.id === 't3-alpenglow');
    assert.notEqual(catalogue[start - 1].group, catalogue[start].group);
    const selected = async (position, list = catalogue) => {
      const id = list[position].id;
      await page.locator('html[data-ready="' + id + '"]').waitFor();
      assert.equal(await page.textContent('#pos'), (position + 1) + ' / ' + list.length);
      assert.equal(await page.locator('#strip [aria-pressed=true]').getAttribute('data-theme'), id);
      await page.waitForFunction(() => {
        const rail = document.querySelector('#strip').getBoundingClientRect();
        const img = document.querySelector('#strip [aria-pressed=true] img');
        const rect = img.getBoundingClientRect();
        return img.naturalWidth && rect.left >= rail.left - 1 && rect.right <= rail.right + 1;
      });
    };
    const swipe = async direction => page.locator('#stage').evaluate((stage, direction) => {
      for (const type of ['touchstart', 'touchend']) {
        const x = type === 'touchstart' ? 180 : 180 - direction * 120;
        const event = new Event(type, { bubbles: true });
        event[type === 'touchstart' ? 'touches' : 'changedTouches'] = [{ clientX: x, clientY: 100 }];
        stage.dispatchEvent(event);
      }
    }, direction);

    await page.goto(site + 'studio/index.html#alpenglow');
    await selected(start);
    assert.deepEqual(await page.locator('#strip button').evaluateAll(nodes => nodes.map(n => n.dataset.theme)),
      catalogue.map(t => t.id));
    assert.ok(await page.locator('#strip img[src]').count() < 30, 'load only nearby previews');
    if (desktop) await page.keyboard.press('ArrowLeft');
    else await swipe(-1);
    await selected(start - 1);
    if (desktop) await tap('#right');
    else await swipe(1);
    await selected(start);

    await page.goto(site + 'studio/index.html#hanami');
    await selected(0);
    if (desktop) await tap('#left');
    else await swipe(-1);
    await selected(catalogue.length - 1);
    if (desktop) await page.keyboard.press('ArrowRight');
    else await swipe(1);
    await selected(0);
    if (desktop) {
      const results = catalogue.filter(t => t.group === 'Journeys');
      await page.selectOption('#family', 'Journeys');
      await tap('#left');
      await selected(results.length - 1, results);
      await tap('#right');
      await selected(0, results);
      await tap('#locate');
      await selected(start);
    }
  }

  // Clipboard permission prompts differ between browser engines. Exercise the
  // generated link by loading it again, without writing to the system clipboard.
  await page.addInitScript(() => Object.defineProperty(navigator, 'clipboard', {
    value: { writeText: async value => { window.copied = value; } },
  }));
  try {
    if (width === 390 || width === 1440) await checkNavigation();
    await page.goto(site + 'studio/index.html#classic');
    await page.locator('html[data-ready="t3-classic"]').waitFor();
    await layout('browse');
    if (!desktop && !tablet && height > 500) {
      await tap('#allThemes');
      assert.equal(await page.isVisible('#stage'), false);
      await tap('#rows [data-theme=t3-alpenglow]');
      await page.locator('html[data-ready="t3-alpenglow"]').waitFor();
      assert.equal(await page.isVisible('#stage'), true);
      await tap('#closeLib');
    }
    await tap('#heart');
    if (!desktop) await tap('#library');
    await layout('library');
    await tap('[data-filter=Favourites]');
    assert.equal(await page.locator('#rows [data-theme]').count(), 1);
    await tap('[data-filter=All]');
    await tap('#layout');
    await page.fill('#query', 'unmatched theme name');
    assert.equal(await page.locator('#strip button').count(), 0);
    assert.ok(await page.isDisabled('#right'));
    await tap('#showAll');
    assert.equal(await page.locator('#rows [data-theme]').count(), 500);
    await page.fill('#query', 'hanami');
    await tap('#rows [data-theme=t3-hanami]');
    await page.locator('html[data-ready="t3-hanami"]').waitFor();
    assert.equal(await page.textContent('#pos'), '1 / 1');
    assert.ok(await page.isDisabled('#left'));
    await tap('#light');
    await tap('#prefs');
    await tap('#surfaces [value=light]');
    await tap('#close');
    await page.selectOption('#frame', 'program');
    await tap('#compare');
    assert.ok(await page.isVisible('#before iframe'));
    await layout('compare');
    await tap('#compare');
    if (!desktop && !tablet) await tap('#closeLib');
    if (width > 340 && height > 500) {
      await tap('#tones');
      await tap('#copyPalette [data-copy]:first-child');
      assert.match(await page.evaluate(() => window.copied), /^#[a-f0-9]{6}$/i);
      await tap('#close');
    }
    await tap(desktop || tablet ? '#create' : '#createSmall');
    await page.fill('#projectName', 'Long mobile project name for preview layout');
    await layout('name');
    await page.fill('#projectName', 'On the go');
    await tap('[data-seed="#f18158"]');
    await page.waitForFunction(() => location.hash.includes('f18158'));
    await tap('#undo');
    await page.waitForFunction(() => !location.hash.includes('f18158'));
    await tap('#redo');
    await page.waitForFunction(() => location.hash.includes('f18158'));
    await page.fill('#secondHex', '#56b7ed');
    await page.waitForFunction(() => location.hash.includes('56b7ed'));
    await tap('#chooseArt');
    await page.fill('#findArt', 'Mistral');
    await tap('[data-scene=t3-mistral]');
    if (!desktop) await tap('#edit');
    await tap('#expand');
    assert.equal(await page.isVisible('#maker'), false);
    await tap('#expand');
    assert.equal(await page.isVisible('#maker'), true);
    await tap('#advanced');
    for (const tab of ['Design', 'Colour', 'Type', 'Motion', 'CSS', 'Layers']) {
      await tap('#tabs button:text-is("' + tab + '")');
      await layout(tab);
    }
    await tap('[data-fill=Aurora]');
    if (!desktop && !tablet && height > 500) {
      await tap('#builder .sheetSize');
      assert.equal(await page.isVisible('#stage'), false);
      await tap('#builder .sheetSize');
      assert.equal(await page.isVisible('#stage'), true);
    }
    await tap(desktop || tablet ? '#presets' : '#presetsSmall');
    await page.fill('#mixSearch', 'Afterimage');
    await tap('[data-pick=inlay-afterimage]');
    await layout('presets');
    if (!desktop && !tablet) await tap('#adjustMix');
    await layout('mix');
    await tap('#closeMix');
    await tap('#keep');
    await tap('#saveForm button.primary');
    await tap(desktop || tablet ? '#drafts' : '#draftsSmall');
    await tap('[data-load="0"]');
    await tap(desktop || tablet ? '#drafts' : '#draftsSmall');
    const [project] = await Promise.all([page.waitForEvent('download'), tap('#port')]);
    const projectPath = await project.path();
    assert.equal(JSON.parse(readFileSync(projectPath, 'utf8')).state.options.name, 'On the go');
    await page.setInputFiles('#openProject', projectPath);
    await page.locator('dialog').waitFor({ state: 'hidden' });
    await tap('#download');
    await layout('download');
    assert.equal(await page.isVisible('#cmd'), false);
    await tap('#copyLink');
    const shared = await page.evaluate(() => window.copied);
    assert.ok(shared.startsWith(site + 'studio/index.html#'));
    assert.equal(new URLSearchParams(shared.split('?')[1]).get('name'), 'On the go');
    await tap('dialog summary');
    await tap('#copyCmd');
    assert.match(await page.evaluate(() => window.copied), /customize.mjs/);
    const [download] = await Promise.all([page.waitForEvent('download'), tap('#save')]);
    const theme = JSON.parse(readFileSync(await download.path(), 'utf8'));
    assert.equal(theme.name, 'On the go');
    assert.ok(theme.variants[theme.appearance === 'light' ? 'dark' : 'light']);
    await page.goto(site + 'studio/index.html#classic');
    await page.locator('html[data-ready="t3-classic"]').waitFor();
    await page.goto(shared);
    await page.locator('html[data-ready="t3-plunge"]').waitFor();
    assert.equal(await page.textContent('#title h1'), theme.name);
    await tap('#download');
    const [reopened] = await Promise.all([page.waitForEvent('download'), tap('#save')]);
    const restored = JSON.parse(readFileSync(await reopened.path(), 'utf8'));
    assert.deepEqual(restored.colors, theme.colors);
    assert.ok(restored.css === theme.css, 'shared design should export the same CSS');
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
