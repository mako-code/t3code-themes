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
const sizes = [[320, 568], [360, 640], [390, 844], [412, 765], [448, 874], [768, 1024], [844, 390], [568, 320], [801, 900], [820, 1180], [1024, 768], [1100, 768], [1101, 720], [1251, 768], [1280, 720], [1440, 900]];

async function check(browser, [width, height]) {
  const desktop = width > 1100;
  const tablet = width > 800 && !desktop && height > 500;
  const phone = !desktop && !tablet;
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

  async function checkSwitches(scope) {
    const switches = await page.locator(scope + ' input[type=checkbox]:visible').evaluateAll(nodes =>
      nodes.map(el => {
        const {offsetWidth: width, offsetHeight: height} = el;
        const thumb = getComputedStyle(el, '::before');
        return {
          name: el.labels[0].textContent.trim(),
          size: [width, height, parseFloat(thumb.width), parseFloat(thumb.height)],
          row: el.labels[0].offsetHeight,
        };
      }));
    assert.ok(switches.length, 'expected switches in ' + scope);
    for (const {name, size, row} of switches) {
      assert.deepEqual(size, [38, 22, 16, 16], name + ' track and thumb');
      assert.ok(row >= (desktop ? 34 : 44), name + ' label target');
    }
  }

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
    assert.ok(await page.isVisible('#download span'));
    assert.equal(await page.textContent('#download span'), 'Export');
    assert.equal(await page.textContent(phone ? '#library span' : '#browse span'), 'Discover');
    if (!desktop && !tablet && height > 500) {
      await tap('#allThemes');
      assert.equal(await page.isVisible('#stage'), false);
      await tap('#rows [data-theme=t3-alpenglow]');
      await page.locator('html[data-ready="t3-alpenglow"]').waitFor();
      assert.equal(await page.isVisible('#stage'), true);
      assert.ok(await page.isVisible('#customizeTheme'));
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
    await checkSwitches('dialog');
    await page.emulateMedia({ colorScheme: 'dark' });
    await tap('#surfaces [value=light]');
    assert.equal(await page.evaluate(() => getComputedStyle(document.documentElement).colorScheme), 'light');
    await checkSwitches('dialog');
    await tap('#close');
    await page.selectOption('#frame', 'program');
    await tap('#compare');
    assert.ok(await page.isVisible('#before iframe'));
    await layout('compare');
    await tap('#compare');
    if (width > 340 && height > 500) {
      await tap('#tones');
      await tap('#copyPalette [data-copy]:first-child');
      assert.match(await page.evaluate(() => window.copied), /^#[a-f0-9]{6}$/i);
      await tap('#close');
    }
    await tap('#help');
    await tap('#close');
    if (phone) {
      await tap('#customizeTheme');
      await page.locator('#toolGrid').waitFor();
      assert.equal(await page.textContent('#activeTitle'), 'Hanami');
      assert.equal(await page.locator('#createSmall').getAttribute('aria-pressed'), 'true');
      await page.fill('#projectName', 'My Hanami');
      await tap('[data-tool=type]');
      await tap('[data-set=font][data-pick=serif]');
      await tap('[data-set=textSize][data-pick="1.2"]');
      await layout('typography');
      await tap('#toolBack');
      await tap('[data-tool=look]');
      await checkSwitches('#maker');
      await tap('#frosted');
      await checkSwitches('#maker');
      await tap('#animate');
      await tap('#animate');
      assert.ok(await page.isChecked('#frosted'));
      assert.ok(await page.isChecked('#animate'));
      await tap('[data-set=shadows][data-pick="2"]');
      await layout('appearance');
      if (width === 390) {
        await page.waitForFunction(() => document.querySelector('#draftStatus').textContent === 'Saved locally');
        await page.reload();
        await page.locator('#toolGrid').waitFor();
        assert.equal(await page.inputValue('#projectName'), 'My Hanami');
      }
      await tap('#library');
      await page.waitForFunction(() => !location.hash.includes('create=1'));
      assert.equal(await page.textContent('#activeTitle'), 'Hanami');
      await tap('#draftsSmall');
      assert.equal(await page.locator('#favourites button').count(), 1);
      await tap('[data-load="0"]');
      await page.waitForFunction(() => location.hash.includes('textSize=1.2') && location.hash.includes('glass=true'));
      assert.equal(await page.inputValue('#projectName'), 'My Hanami');
      await tap('#library');
      await tap('#createSmall');
      await tap('#newProject');
      await page.locator('html[data-ready="t3-plain"]').waitFor();
      await layout('blank theme');
      assert.equal(await page.locator('#toolGrid button:visible').count(), 6);
      if (height > 500) {
        const grid = await page.locator('#toolGrid').boundingBox();
        const dock = await page.locator('.mobile').boundingBox();
        assert.ok(grid.y + grid.height <= dock.y + 1, 'all six tools fit above the dock at ' + width);
      }
      await tap('#closeBuild');
      assert.equal(await page.textContent('#createSmall span'), 'Edit theme');
      await tap(height > 500 ? '#tune' : '#createSmall');
      await page.locator('#toolGrid').waitFor();
    } else {
      await tap('#create');
      await tap('#useCurrent');
      await page.waitForFunction(() => location.hash.includes('create=1'));
      assert.equal(await page.inputValue('#projectName'), 'Hanami');
      await checkSwitches('#maker');
      await page.fill('#projectName', 'My Hanami');
      await tap('#frosted');
      await tap('#browse');
      await page.waitForFunction(() => !location.hash.includes('create=1'));
      await tap('#drafts');
      assert.equal(await page.locator('#favourites button').count(), 1);
      await tap('[data-load="0"]');
      await page.waitForFunction(() => location.hash.includes('glass=true'));
      assert.equal(await page.inputValue('#projectName'), 'My Hanami');
      await tap('#browse');
      await tap('#create');
      await tap('#newProject');
      await page.locator('html[data-ready="t3-plain"]').waitFor();
      await layout('blank theme');
    }
    await page.fill('#projectName', 'Long mobile project name for preview layout');
    await layout('name');
    await page.fill('#projectName', 'On the go');
    if (phone) await tap('[data-tool=colours]');
    await tap('[data-style=t3-plunge]');
    await page.locator('html[data-ready="t3-plunge"]').waitFor();
    await layout('colours');
    await tap('[data-seed="#f18158"]');
    await page.waitForFunction(() => location.hash.includes('f18158'));
    await tap('#undo');
    await page.waitForFunction(() => !location.hash.includes('f18158'));
    await tap('#redo');
    await page.waitForFunction(() => location.hash.includes('f18158'));
    if (phone) await tap('#showHex');
    await page.fill('#secondHex', '#56b7ed');
    await page.waitForFunction(() => location.hash.includes('56b7ed'));
    if (phone) {
      await tap('#toolBack');
      await tap('[data-tool=background]');
    } else await tap('#chooseArt');
    const previewBackdrop = async id => {
      await tap('[data-scene=t3-' + id + ']');
      await page.waitForFunction(id => new URLSearchParams(location.hash.split('?')[1]).get('scene') === id, id);
      assert.ok(await page.isVisible('#stage'));
      assert.ok(await page.isVisible('#gallery'));
      assert.equal(await page.locator('#art [aria-pressed=true]').getAttribute('data-scene'), 't3-' + id);
    };
    if (phone && height > 500) {
      await tap('#gallery .sheetSize');
      assert.equal(await page.isVisible('#stage'), false);
    }
    await previewBackdrop('moon-jelly');
    if (width === 390 || width === 1440) {
      const deep = page.locator('#art [data-scene]').nth(90);
      await deep.evaluate(el => el.scrollIntoView({ block: 'center' }));
      const top = await page.locator('#art').evaluate(el => el.scrollTop);
      assert.ok(top > 0);
      await previewBackdrop((await deep.getAttribute('data-scene')).slice(3));
      assert.equal(await page.locator('#art').evaluate(el => el.scrollTop), top);
    }
    await page.fill('#findArt', 'moon');
    await previewBackdrop('moon-jelly');
    if (desktop) {
      await page.focus('[data-scene=t3-moon-jelly]');
      await page.keyboard.press('ArrowRight');
      await page.locator('#art [data-scene=t3-hanami][aria-pressed=true]').waitFor();
    } else await previewBackdrop('hanami');
    assert.equal(await page.inputValue('#findArt'), 'moon');
    await tap('#undo');
    await page.locator('#art [data-scene=t3-moon-jelly][aria-pressed=true]').waitFor();
    assert.equal(await page.inputValue('#findArt'), 'moon');
    await page.fill('#findArt', 'Mistral');
    await previewBackdrop('mistral');
    if (phone) {
      await tap('#backThemes');
      await tap('[data-tool=background]');
      assert.equal(await page.inputValue('#findArt'), 'Mistral');
      assert.ok(await page.isVisible('#art [data-scene=t3-mistral][aria-pressed=true]'));
      await tap('#backThemes');
    }
    if (tablet) await tap('#edit');
    await tap('#expand');
    assert.equal(await page.isVisible('#maker'), false);
    await tap('#expand');
    assert.equal(await page.isVisible('#maker'), true);
    await tap(phone ? '[data-tool=advanced]' : '#advanced');
    for (const tab of ['Design', 'Colour', 'Type', 'Motion', 'CSS', 'Layers']) {
      await tap('#tabs button:text-is("' + tab + '")');
      await layout(tab);
      if (['Design', 'Colour', 'Type', 'Motion'].includes(tab)) await checkSwitches('#controls');
    }
    await tap('[data-fill=Aurora]');
    if (!desktop && !tablet && height > 500) {
      await tap('#builder .sheetSize');
      assert.equal(await page.isVisible('#stage'), false);
      await tap('#builder .sheetSize');
      assert.equal(await page.isVisible('#stage'), true);
    }
    if (phone) await tap('#toolBack');
    await tap(phone ? '[data-tool=effects]' : '#presets');
    await page.fill('#mixSearch', 'Afterimage');
    await tap('[data-pick=inlay-afterimage]');
    await layout('presets');
    if (!desktop && !tablet) await tap('#adjustMix');
    await layout('mix');
    await tap('#closeMix');
    await tap(phone ? '#draftsSmall' : '#drafts');
    await layout('projects');
    assert.equal(await page.locator('#versions [data-load]').count(), 2);
    assert.equal(await page.textContent('#port'), 'Back up project');
    await tap('#saveCopy');
    await tap('#saveForm button.primary');
    await tap(desktop || tablet ? '#drafts' : '#draftsSmall');
    await tap('[data-load="0"]');
    await tap(desktop || tablet ? '#drafts' : '#draftsSmall');
    const [project] = await Promise.all([page.waitForEvent('download'), tap('#port')]);
    const projectPath = await project.path();
    assert.equal(JSON.parse(readFileSync(projectPath, 'utf8')).state.options.name, 'On the go');
    await page.setInputFiles('#openProject', projectPath);
    await page.locator('dialog').waitFor({ state: 'hidden' });
    if (width === 390) await page.evaluate(() => {
      Object.defineProperties(navigator, {
        canShare: {value: ({files}) => files[0].type === 'application/json'},
        share: {value: async ({files}) => { window.sent = JSON.parse(await files[0].text()); }},
      });
    });
    await tap('#download');
    assert.equal(await page.textContent('#dialogBody h1'), 'Export & share');
    await layout('download');
    if (width === 390) {
      await tap('#sendFile');
      await page.waitForFunction(() => window.sent?.name === 'On the go');
    }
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
    if (width === 390) assert.deepEqual(await page.evaluate(() => window.sent), theme);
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
    if (width === 390 || width === 1440) {
      // A full browser store must leave the design open and exportable.
      await page.evaluate(() => {
        Storage.prototype.setItem = () => { throw new Error('Storage full'); };
        window.confirm = () => false;
      });
      await tap(phone ? '#createSmall' : '#simple');
      await page.fill('#projectName', 'Still here');
      await page.waitForFunction(() => document.querySelector('#draftStatus').textContent === 'Unsaved');
      await tap(phone ? '#library' : '#browse');
      assert.equal(await page.inputValue('#projectName'), 'Still here');
      assert.ok(await page.isEnabled('#download'));
    }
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
