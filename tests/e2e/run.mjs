// End-to-end checks in a real browser (Chromium). Run after `npm run build`:  npm run test:e2e
//
// Serves dist/ (the multi-file site that Vercel hosts) over http and opens dist-single/index.html (the single-file build)
// from file://, with third-party hosts blocked, then checks what a person would notice.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { serve } from '../lib/serve.mjs';
import { launch, deterministicContext } from '../lib/browser.mjs';
import { SCREENS } from '../../src/engine/registry-simulators.js';
import { simulateBpskBer } from '../../src/engine/statistics.js';
import { MODELS, CLASSES } from '../../src/engine/registry.js';
import { LAB_SIMS } from '../../src/labs/lab-content.js';
import { SPEC_SIMS } from '../../src/specialty/content.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const ROUTES = ['home', ...Array.from({ length: 19 }, (_, i) => 'm' + (i + 1))];
const results = [];
const only = process.argv[2] ? new RegExp(process.argv[2], 'i') : null;   // e.g. `node tests/e2e/run.mjs speaker` runs matching checks only
const check = async (name, fn) => { if (only && !only.test(name)) return; try { await fn(); results.push([true, name]); console.log('  ok   ' + name); } catch (e) { results.push([false, name]); console.log('  FAIL ' + name + '\n       ' + String(e.message).split('\n').join('\n       ')); } };
const assert = (cond, msg) => { if (!cond) throw new Error(msg); };

const dist = path.join(root, 'dist'), single = path.join(root, 'dist-single/index.html');
for (const f of [path.join(dist, 'index.html'), path.join(dist, 'commslab-offline.html'), single]) if (!fs.existsSync(f)) { console.error('Build first: npm run build'); process.exit(2); }
const srv = await serve(dist);
const browser = await launch();

async function open(url, { manualTime = false } = {}) {
  const ctx = await deterministicContext(browser, { manualTime, acceptDownloads: true });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e).slice(0, 300)));
  await page.goto(url, { waitUntil: 'load' });
  await page.waitForFunction(() => !document.querySelector('.boot') && document.querySelector('nav'), null, { timeout: 30000 });
  return { ctx, page, errors };
}
const routeTo = async (page, r) => { await page.evaluate((h) => { location.hash = h; }, r === 'home' ? '#home' : '#' + r); await page.waitForTimeout(250); };

// the offline-copy round trip: click "Save an offline copy", take the file the browser is offered, open it with no network
async function offlineRoundTrip(url) {
  const { ctx, page } = await open(url);
  await routeTo(page, 'm14');
  const [download] = await Promise.all([page.waitForEvent('download', { timeout: 15000 }), page.getByRole('button', { name: /Save an offline copy/i }).click()]);
  const file = path.join(os.tmpdir(), 'commslab-offline-test-' + process.pid + '.html');
  await download.saveAs(file);
  const size = fs.statSync(file).size;
  assert(size > 1_000_000, `the offline copy is only ${size} bytes (expected the whole app, > 1 MB)`);
  await ctx.close();
  // open it with the network cut off completely (file://, third-party hosts aborted, no server)
  const off = await browser.newContext({ viewport: { width: 1280, height: 800 }, offline: true });
  const p2 = await off.newPage(); const errs = []; p2.on('pageerror', (e) => errs.push(String(e).slice(0, 200)));
  await p2.goto(pathToFileURL(file).href);
  await p2.waitForFunction(() => !document.querySelector('.boot') && document.querySelector('nav'), null, { timeout: 30000 });
  await p2.evaluate(() => { location.hash = '#m4'; }); await p2.waitForTimeout(400);
  const text = await p2.evaluate(() => document.getElementById('m4').innerText);
  assert(/Link budget|noise/i.test(text), 'the saved copy booted but module 4 did not render');
  const svgs = await p2.evaluate(() => document.querySelectorAll('svg').length);
  assert(svgs > 20, 'icons/diagrams are missing in the saved copy (' + svgs + ' svg elements)');   // only module 4 and the navigation are built (about 33 icons); v34 had every module built
  await off.close(); fs.rmSync(file, { force: true });
  return size;
}

console.log('CommsLab end-to-end checks');
try {
  await check('multi-file site: boots, and all 20 routes render a heading and content', async () => {
    const { ctx, page } = await open(srv.url);
    for (const r of ROUTES) {
      await routeTo(page, r);
      const info = await page.evaluate((id) => { const el = id === 'home' ? document.querySelector('main') : document.getElementById(id); return { visible: !!el && !el.hidden && el.getClientRects().length > 0, text: el ? el.innerText.length : 0, heading: el && el.querySelector('h1,h2,h3') ? el.querySelector('h1,h2,h3').textContent.trim() : '' }; }, r);
      assert(info.visible && info.text > 200, `route ${r} shows too little (${JSON.stringify(info)})`);
    }
    await ctx.close();
  });
  await check('single-file build opens from file:// and renders', async () => {
    const { ctx, page, errors } = await open(pathToFileURL(single).href);
    assert((await page.evaluate(() => document.body.innerText)).includes('Explore. Simulate. Master.'), 'home did not render');
    await ctx.close();
  });
  await check('offline copy saved from the multi-file site is the complete app and runs with no network', async () => { const n = await offlineRoundTrip(srv.url); console.log(`       (${(n / 1048576).toFixed(2)} MB)`); });
  await check('offline copy saved from the single-file build is the complete app and runs with no network', async () => { const n = await offlineRoundTrip(pathToFileURL(single).href); console.log(`       (${(n / 1048576).toFixed(2)} MB)`); });

  // ---- behaviour fixed after v34 (each of these failed on the v34 build; see CHANGELOG.md) ----
  const requireFromHere = (await import('node:module')).createRequire(import.meta.url);
  const axeSource = fs.readFileSync(requireFromHere.resolve('axe-core/axe.min.js'), 'utf8');

  await check('document structure: title and description are in <head>, none in <body>', async () => {
    const { ctx, page } = await open(srv.url);
    const r = await page.evaluate(() => ({ headTitle: !!document.head.querySelector('title'), headDesc: !!document.head.querySelector('meta[name=description]'), headOg: !!document.head.querySelector('meta[property="og:title"]'), bodyTitle: !!document.querySelector('body > title'), bodyMeta: document.body.querySelectorAll('meta').length }));
    assert(r.headTitle && r.headDesc && r.headOg && !r.bodyTitle && r.bodyMeta === 0, JSON.stringify(r));
    await ctx.close();
  });
  await check('turning the speaker on and off raises no uncaught error (AudioContext closed twice in v34)', async () => {
    const { ctx, page, errors } = await open(srv.url);
    await routeTo(page, 'm2');
    const btn = page.locator('#m2 button', { hasText: /speaker/i }).first();
    for (let i = 0; i < 4; i++) { await btn.click(); await page.waitForTimeout(250); }
    assert(errors.length === 0, 'uncaught errors: ' + errors.join(' | '));
    await ctx.close();
  });
  await check('accessibility: axe finds no WCAG 2 A/AA or best-practice violation on any of the 20 routes', async () => {
    const { ctx, page } = await open(srv.url);
    await page.addScriptTag({ content: axeSource });
    const bad = [];
    for (const r of ROUTES) {
      await routeTo(page, r);
      const v = await page.evaluate(async (id) => (await axe.run(document.getElementById(id) || document.body, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa', 'best-practice'] }, resultTypes: ['violations'] })).violations.map((x) => x.id + ' x' + x.nodes.length), r === 'home' ? 'root' : r);
      if (v.length) bad.push(r + ': ' + v.join(', '));
    }
    assert(!bad.length, bad.join('; '));
    await ctx.close();
  });
  await check('formula calculators: a unit selector converts into the formula\'s unit, the default state is unchanged, and it works at 320 px', async () => {
    const { ctx, page, errors } = await open(srv.url + '#m7');
    await page.setViewportSize({ width: 320, height: 800 });
    const openCalc = async (query) => {
      await page.getByPlaceholder(/Friis, Carson/).fill(query); await page.waitForTimeout(300);
      await page.getByRole('button', { name: /Try it/ }).first().click(); await page.waitForTimeout(300);
      return page.locator('#m7 .inset', { has: page.locator('select[data-added="unit-select"]') }).first();
    };
    const text = async (card) => (await card.innerText()).replace(/\s+/g, ' ');
    let card = await openCalc('AM bandwidth');
    assert(!(await card.locator('[data-added="unit-note"]').count()), 'a note about a conversion is shown although no unit was changed');
    assert(/B AM\s*10 kHz|BAM\s*10 kHz/.test(await text(card)) && /107/.test(await text(card)), 'default result of the AM bandwidth calculator changed: ' + (await text(card)).slice(0, 200));
    const sel = card.locator('select').first(), box = await sel.boundingBox();
    assert(box.height >= 24, 'the unit selector is only ' + box.height + ' px tall');
    assert(/Unit of .*kHz/.test(await sel.getAttribute('aria-label')), 'the unit selector has no accessible name that says which input and unit it belongs to');
    await sel.selectOption('MHz'); await card.locator('input[type=number]').first().fill('0.005'); await page.waitForTimeout(200);
    let t = await text(card);
    assert(/0\.005 MHz = 5 kHz/.test(t) && /10 kHz/.test(t) && /107/.test(t), '0.005 MHz should be used as 5 kHz (10 kHz bandwidth, 107 channels): ' + t.slice(0, 260));
    await sel.selectOption('Hz'); await card.locator('input[type=number]').first().fill('5000'); await page.waitForTimeout(200);
    t = await text(card);
    assert(/5000 Hz = 5 kHz/.test(t) && /10 kHz/.test(t), '5000 Hz should be used as 5 kHz: ' + t.slice(0, 260));
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    assert(overflow <= 0, 'the page is ' + overflow + ' px wider than a 320 px screen with the selector shown');
    await page.addScriptTag({ content: axeSource });
    const axeViol = await page.evaluate(async () => { const el = document.querySelector('select[data-added="unit-select"]').closest('.inset'); return (await axe.run(el, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa', 'best-practice'] }, resultTypes: ['violations'] })).violations.map((x) => x.id); });
    assert(!axeViol.length, 'axe on the open calculator: ' + axeViol.join(', '));
    await card.getByRole('button', { name: /Reset values/ }).click(); await page.waitForTimeout(200);
    assert((await sel.inputValue()) === 'kHz' && !(await card.locator('[data-added="unit-note"]').count()), 'Reset values did not put the unit back');
    // a temperature in degrees Celsius is converted as an absolute temperature, and below absolute zero is refused instead of computed
    await card.getByRole('button', { name: /Hide calculator/ }).click().catch(() => {});
    card = await openCalc('Thermal noise power');
    const tsel = card.locator('select').first(); await tsel.selectOption('°C'); const tin = card.locator('input[type=number]').first();
    await tin.fill('16.85'); await page.waitForTimeout(200);
    t = await text(card);
    assert(/16\.85 °C = 290 K/.test(t), '16.85 °C should be 290 K: ' + t.slice(0, 300));
    await tin.fill('-300'); await page.waitForTimeout(200);
    t = await text(card);
    assert(/below absolute zero/.test(t) && /Enter a number in every field/.test(t), 'a temperature below absolute zero must be refused, not computed: ' + t.slice(0, 300));
    // every calculator open at once, 320 px wide: 143 selectors, each at least 24 px tall and named, and no page overflow
    await page.getByPlaceholder(/Friis, Carson/).fill(''); await page.waitForTimeout(400);
    const opened = await page.evaluate(() => { const b = [...document.querySelectorAll('#m7 button')].filter((x) => /^Try it$/.test(x.innerText.trim())); b.forEach((x) => x.click()); return b.length; });
    await page.waitForTimeout(800);
    const all = await page.evaluate(() => { const sels = [...document.querySelectorAll('#m7 select[data-added="unit-select"]')]; return { n: sels.length, short: sels.filter((x) => x.getBoundingClientRect().height < 24).length, unnamed: sels.filter((x) => !x.getAttribute('aria-label')).length, overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth }; });
    const nowOpen = await page.evaluate(() => [...document.querySelectorAll('#m7 button')].filter((x) => /^Hide calculator$/.test(x.innerText.trim())).length);
    assert(nowOpen === 95 && opened >= 94, `expected all 95 calculators open, found ${nowOpen} open after opening ${opened}`);
    assert(all.n === 143 && all.short === 0 && all.unnamed === 0 && all.overflow <= 0, 'with every calculator open at 320 px: ' + JSON.stringify(all));
    const axeAll = await page.evaluate(async () => (await axe.run(document.getElementById('m7'), { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa', 'best-practice'] }, resultTypes: ['violations'] })).violations.map((x) => x.id + ' x' + x.nodes.length));
    assert(!axeAll.length, 'axe with every calculator open: ' + axeAll.join(', '));
    assert(!errors.length, 'uncaught errors: ' + errors.join(' | '));
    await ctx.close();
  });
  await check('keyboard: a "Skip to content" link is the first tab stop, and it focuses the main area without changing the route', async () => {
    const { ctx, page } = await open(srv.url + '#m4');
    await page.evaluate(() => document.activeElement && document.activeElement.blur());
    await page.keyboard.press('Tab');
    const first = await page.evaluate(() => ({ text: document.activeElement.textContent.trim(), tag: document.activeElement.tagName }));
    assert(/skip to content/i.test(first.text), 'first tab stop is "' + first.text + '"');
    await page.keyboard.press('Enter'); await page.waitForTimeout(200);
    const after = await page.evaluate(() => ({ hash: location.hash, inMain: !!document.activeElement.closest('main') }));
    assert(after.hash === '#m4' && after.inMain, 'after Enter: ' + JSON.stringify(after));
    await ctx.close();
  });
  await check('each module sets its own page title, and home restores the product title', async () => {
    const { ctx, page } = await open(srv.url);
    const titles = {};
    for (const r of ['m4', 'm15', 'home']) { await routeTo(page, r); titles[r] = await page.title(); }
    assert(/Link Budget/i.test(titles.m4) && /Smith/i.test(titles.m15) && titles.m4 !== titles.m15, JSON.stringify(titles));
    assert(/^CommsLab/.test(titles.home) && !/Smith|Link Budget/.test(titles.home), JSON.stringify(titles));
    await ctx.close();
  });
  await check('"Link noise to Link Lab SNR" states that it treats the link SNR as Es/N0 (exact only when B equals the symbol rate)', async () => {
    const { ctx, page } = await open(srv.url);
    await routeTo(page, 'm3');
    await page.locator('#m3 button', { hasText: /^Digital$/ }).first().click();
    await page.locator('#m3 button', { hasText: /Link noise to Link Lab SNR/ }).first().click();
    const t = await page.evaluate(() => document.getElementById('m3').innerText);
    assert(/Es\/N0 is taken as the Link Lab SNR/.test(t) && /symbol rate/.test(t), 'no disclosure found next to the button');
    // defaults: B = 10 kHz, QPSK at 64 kb/s = 32 kbaud, so Es/N0 = SNR + 10 log(10/32) = SNR - 5.1 dB
    assert(/B = 10\.00 kHz/.test(t) && /R_s = 32\.00 kHz/.test(t) && /-5\.1 dB/.test(t) && /lower than shown/.test(t), 'the note does not state the offset for the default settings: ' + (t.match(/Es\/N0 is taken[^]*?agree\./) || ['(none)'])[0]);
    await ctx.close();
  });
  // ---- 35.2.0: engine, model information, regression suite -----------------------------------------------------------------
  const setRange = (page, id, v) => page.evaluate(([i, x]) => { const e = document.getElementById(i); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(e, String(x)); e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); }, [id, v]);
  await check('Link Lab: names its path model, says the 1.010 MHz / 800 km default is not a coverage prediction, and the default numbers match the independent reference', async () => {
    const { ctx, page, errors } = await open(srv.url);
    await routeTo(page, 'm4');
    const t = await page.evaluate(() => document.getElementById('m4').innerText);
    assert(/Path model: ideal free space/.test(t) && /ground wave or sky wave/.test(t), 'the path-model note is missing');
    // independent reference (mpmath, 50 digits; validation/reference_cases): N = -133.98 dBm, NF = 4.81 dB, SNR in 47.4 dB, SNR out 42.6 dB, 290 K source
    assert(/-133\.98/.test(t) && /4\.81/.test(t) && /47\.4/.test(t) && /42\.6/.test(t), 'default readouts differ from the independent reference: ' + (t.match(/SNR out[^]{0,40}/) || ['?'])[0]);
    assert(!errors.length, errors.join('; '));
    await ctx.close();
  });
  await check('Link Lab: a 20 K source shows that "SNR in minus NF" is 10 dB too optimistic, and a 77 K feeder has a lower noise figure than its loss', async () => {
    const { ctx, page } = await open(srv.url);
    await routeTo(page, 'm4');
    await setRange(page, 'T', 20); await page.waitForTimeout(150);
    let t = await page.evaluate(() => document.getElementById('m4').innerText);
    assert(/10\.02 dB too optimistic/.test(t) && /14\.83 dB/.test(t), 'the NF-shortcut note is wrong or missing: ' + (t.match(/SNR in . SNR out[^]{0,260}/) || ['(none)'])[0]);
    await setRange(page, 'T', 290); await setRange(page, 'feedT', 77); await page.waitForTimeout(150);
    t = await page.evaluate(() => document.getElementById('m4').innerText);
    const m = t.match(/Feeder at 77 K adds T_p\(L.1\) = ([\d.]+) K, so its noise figure is ([\d.]+) dB, not its loss \(1\.5 dB\)/);
    assert(m, 'the cold-feeder note is missing: ' + (t.match(/Feeder at[^]{0,120}/) || ['(none)'])[0]);
    assert(Math.abs(+m[1] - 77 * (Math.pow(10, 0.15) - 1)) < 0.1 && +m[2] < 1.5 && +m[2] > 0.3, 'feeder numbers are off: ' + m[0]);
    await ctx.close();
  });
  await check('Model information: Link Lab shows class, equations, assumptions, limits, references and validation, collapsed until opened', async () => {
    const { ctx, page } = await open(srv.url);
    await routeTo(page, 'm4');
    const panels = page.locator('#m4 details[data-model]');
    assert((await panels.count()) === 3, 'expected 3 model panels in the Link Lab, found ' + (await panels.count()));
    assert(!(await panels.first().evaluate((d) => d.open)), 'panels should start collapsed');
    await panels.first().locator('summary').click();
    const t = await panels.first().innerText();
    for (const need of [/Model class: Analytical/, /Governing equations/, /T_e = T₀\(F − 1\)/, /Assumptions/, /Validity range/, /Known limitations/, /Reference sources/, /Friis/, /Validation/, /do not come from this code/, /last verified \d{4}-\d{2}-\d{2}/]) assert(need.test(t), 'model panel lacks ' + need);
    await ctx.close();
  });
  // Visits every screen that carries Model Information panels: modules 1 to 3 and 15, the five Digital Lab pages, the 9 + 11 simulators of modules 9 and 10.
  const visitScreens = async (page, visit) => {
    for (const route of ['m1', 'm2', 'm3', 'm15']) { await routeTo(page, route); await visit('#' + route, route); }
    await routeTo(page, 'm17');
    for (const [label, tab] of [['Bit errors', 'ber'], ['Pulse shaping & eye', 'nyq'], ['Line codes', 'line'], ['PCM & TDM', 'pcm'], ['Error coding', 'cod']]) {
      await page.locator('#m17').getByRole('tab', { name: label }).click(); await page.waitForTimeout(150); await visit('#m17', 'm17:' + tab);
    }
    for (const [route, kind, sims] of [['m9', 'lab', LAB_SIMS], ['m10', 'spec', SPEC_SIMS]]) {
      await routeTo(page, route);
      for (let i = 0; i < sims.length; i++) {
        await page.locator('#' + route).getByRole('button', { name: 'Open simulator' }).nth(i).click(); await page.waitForTimeout(250);
        await visit('#' + route, kind + ':' + sims[i].id);
        await page.locator('#' + route).getByRole('button', { name: 'Lab home' }).click(); await page.waitForTimeout(100);
      }
    }
  };
  await check('Model information: every simulator screen (modules 1 to 3, 9, 10, 15 and the Digital Lab pages) shows its panels, collapsed, with the registry class and a validation statement', async () => {
    const { ctx, page, errors } = await open(srv.url);
    const seen = new Set();
    await visitScreens(page, async (scope, key) => {
      const want = SCREENS[key]; assert(want && want.length, 'no registry entry listed for ' + key);
      const got = await page.locator(scope + ' [data-added="model-panels"][data-screen="' + key + '"] details[data-model]').evaluateAll((els) => els.map((d) => ({ id: d.dataset.model, open: d.open, visible: !!d.offsetParent })));
      assert(JSON.stringify(got.map((g) => g.id)) === JSON.stringify(want), key + ': panels shown ' + JSON.stringify(got.map((g) => g.id)) + ', expected ' + JSON.stringify(want));
      for (const g of got) { assert(!g.open && g.visible, key + ': ' + g.id + ' should be visible and collapsed'); seen.add(g.id); }
    });
    // each registered simulator entry was reached from a screen, and one opened panel shows what the registry says
    for (const m of MODELS) if (/^(bench|smith|digital|lab|spec)-/.test(m.id)) assert(seen.has(m.id), m.id + ' is registered but was not shown by any screen');
    await routeTo(page, 'm3');
    const p = page.locator('#m3 details[data-model="bench-spectrum"]'); await p.locator('summary').click();
    const t = await p.innerText(); const m = MODELS.find((x) => x.id === 'bench-spectrum');
    assert(t.includes(CLASSES[m.cls]) && /Governing equations/.test(t) && /Known limitations/.test(t) && /display resolution/.test(t) && /Checked against expected values that do not come from this code/.test(t), 'the opened panel does not show the registry text');
    await routeTo(page, 'm9');
    await page.locator('#m9').getByRole('button', { name: 'Open simulator' }).nth(0).click(); await page.waitForTimeout(250);
    const dp = page.locator('#m9 details[data-model="lab-das"]'); await dp.locator('summary').click();
    const dt = await dp.innerText();
    assert(/Checked against expected values that do not come from this code/.test(dt) && /simulator-reference\.test\.js/.test(dt) && /not comparisons with measurements/.test(dt) && /Not checked: /.test(dt), 'a simulator with independent checks must name them, say they are not measurements, and list what is unchecked: ' + dt.slice(dt.indexOf('Validation'), dt.indexOf('Validation') + 200));
    await page.locator('#m9').getByRole('button', { name: 'Lab home' }).click(); await page.waitForTimeout(100);
    await page.locator('#m9').getByRole('button', { name: 'Open simulator' }).nth(7).click(); await page.waitForTimeout(250);
    const fp = page.locator('#m9 details[data-model="lab-fo"]'); await fp.locator('summary').click(); const ft = await fp.innerText();
    assert(/Checked against expected values that do not come from this code/.test(ft) && /partial-simulator-reference\.test\.js/.test(ft) && /not comparisons with measurements/.test(ft) && /Not checked: /.test(ft) && /IEEE 802\.3/.test(ft), 'a simulator whose partial checks were completed in P1-4c must name its tests and list what stays unchecked: ' + ft.slice(ft.indexOf('Validation'), ft.indexOf('Validation') + 200));
    assert(errors.length === 0, 'page errors: ' + errors.join(' | '));
    await ctx.close();
  });
  await check('Model information: with every panel open at 320 px nothing overflows sideways, each summary is at least 24 px tall, and axe finds no violation (29 screens)', async () => {
    const { ctx, page } = await open(srv.url);
    await page.setViewportSize({ width: 320, height: 800 }); await page.addScriptTag({ content: axeSource });
    const bad = []; let screens = 0, panels = 0;
    await visitScreens(page, async (scope, key) => {
      screens++;
      const r = await page.evaluate(async ({ scope, key }) => {
        const sec = document.querySelector(scope), ds = [...sec.querySelectorAll('[data-screen="' + key + '"] details[data-model]')];
        ds.forEach((d) => { d.open = true; });
        await new Promise((res) => requestAnimationFrame(() => res()));
        const small = ds.filter((d) => d.querySelector('summary').getBoundingClientRect().height < 24).length;
        const wide = ds.filter((d) => d.scrollWidth > d.clientWidth + 1 && getComputedStyle(d).overflowX === 'visible').length;
        const v = (await axe.run(sec.querySelector('[data-screen="' + key + '"]'), { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa', 'best-practice'] }, resultTypes: ['violations'] })).violations.map((x) => x.id + ' (' + x.nodes.length + ')');
        return { n: ds.length, small, wide, page: document.documentElement.scrollWidth - window.innerWidth, v };
      }, { scope, key });
      panels += r.n;
      if (!r.n || r.small || r.wide > 0 || r.page > 0 || r.v.length) bad.push(key + ': ' + JSON.stringify(r));
    });
    assert(!bad.length, bad.join('; ')); assert(screens === 29, 'expected 29 screens, visited ' + screens); assert(panels >= 33, 'expected at least 33 panels, opened ' + panels);
    await ctx.close();
  });
  await check('Engine regression suite (module 16): runs in the page, every case passes, none skipped, unimplemented categories are labelled, results download as JSON', async () => {
    const { ctx, page, errors } = await open(srv.url);
    await routeTo(page, 'm16');
    await page.locator('#engine-run').click();
    await page.waitForFunction(() => /cases passed|cases failed/.test(document.getElementById('m16').innerText), null, { timeout: 15000 });
    const t = await page.evaluate(() => document.getElementById('m16').innerText);
    assert(/All \d+ cases passed/.test(t) && !/✗/.test(t), 'a case failed or the summary is missing: ' + (t.match(/(All|\d+ of) \d+ cases[^.]*/) || ['?'])[0]);
    assert(/Skipped\s*\n?\s*0/.test(t), 'skipped count not shown as 0');
    for (const id of ['R01', 'R07', 'R17', 'X08', 'X09', 'G01', 'G02']) assert(t.includes(id), 'case ' + id + ' not listed');
    assert(/NOT IMPLEMENTED: Module 13/.test(t), 'the instructor review category should still be labelled as not implemented');
    assert(!/no Monte Carlo engine yet|NOT IMPLEMENTED: The Answer Checker/.test(t), 'statistical and internal categories should no longer be labelled as not implemented');
    for (const id of ['S01', 'S04', 'S05', 'I01', 'I02', 'X13', 'X16']) assert(t.includes(id), 'case ' + id + ' not listed');
    assert(/fixed random seeds/.test(t) && !/no random seed/.test(t), 'the panel must say that the statistical cases use fixed seeds');
    const [download] = await Promise.all([page.waitForEvent('download', { timeout: 15000 }), page.getByRole('button', { name: /Save the results \(JSON\)/ }).click()]);
    const file = path.join(os.tmpdir(), 'engine-regression-test-' + process.pid + '.json'); await download.saveAs(file);
    const j = JSON.parse(fs.readFileSync(file, 'utf8')); fs.rmSync(file, { force: true });
    assert(j.failed === 0 && j.skipped === 0 && j.total === j.passed && j.results.length === j.total && j.engineVersion && j.referenceProvenance.scipy, 'saved JSON is not the full result record');
    assert(!errors.length, errors.join('; '));
    await ctx.close();
  });
  await check('BER experiment (module 16): seeded blocks run with real counts, every block is listed, zero-error blocks are triangles at their upper bound, the same seed repeats, and a saved file re-imports to the same analysis', async () => {
    const { ctx, page, errors } = await open(srv.url);
    await routeTo(page, 'm16');
    const m16 = () => page.evaluate(() => document.getElementById('m16').innerText);
    const runOnce = async () => { await page.locator('#ber-run').click(); await page.waitForFunction(() => /Done: 20 of 20 blocks/.test((document.getElementById('ber-progress') || {}).innerText || ''), null, { timeout: 30000 }); };
    await page.locator('#ber-ebn0').fill('9.6'); await page.locator('#ber-n').fill('100000'); await page.locator('#ber-blocks').fill('20');
    await page.locator('#ber-own-seed').check(); await page.locator('#ber-seed').fill('2027');
    await runOnce();
    const t = await m16();
    assert(/Decisions evaluated\s*\n?\s*2,000,000/.test(t) && /Done: 20 of 20 blocks, 2,000,000 decisions evaluated/.test(t), 'the real decision count is not shown');
    assert(/SIMULATED/.test(t) && /seed 2027 \(given\)/.test(t), 'the run must say it is simulated and show its seed');
    const rows = await page.locator('#ber-block-table tbody tr').count();
    assert(rows === 21, 'every block and the pooled row must be listed, got ' + rows);
    const emptyRows = await page.locator('#ber-block-table tbody tr', { hasText: '0 (no BER claimed)' }).count();
    assert(emptyRows >= 1, 'at 9.6 dB with 100,000 decisions per block some blocks have no error; none was listed as empty');
    const tri = await page.locator('#m16 svg[role="img"][aria-label*="Error fraction"] path').count();
    assert(tri === emptyRows - (/Pooled\s+0\s/.test(t) ? 1 : 0) || tri === emptyRows, `the plot must show one downward marker per zero-error block (${emptyRows} listed, ${tri} drawn)`);
    assert(/zero errors: drawn at the upper bound, never as a BER/.test(t), 'the plot legend must say what a zero-error marker is');
    assert(/Wald upper[^]*zero is the approximation failing/.test(t), 'a zero count must flag the Wald bound as the approximation failing');
    const first = await page.locator('#ber-block-table').innerText();
    await runOnce(); assert((await page.locator('#ber-block-table').innerText()) === first, 'the same seed must give the same counts');
    await page.locator('#ber-seed').fill('2028'); await runOnce(); assert((await page.locator('#ber-block-table').innerText()) !== first, 'a different seed gave identical counts');
    await page.locator('#ber-seed').fill('2027'); await runOnce();
    const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 15000 }), page.locator('#ber-save-json').click()]);
    const file = path.join(os.tmpdir(), 'ber-experiment-test-' + process.pid + '.json'); await dl.saveAs(file);
    const j = JSON.parse(fs.readFileSync(file, 'utf8'));
    assert(j.data_origin === 'SIMULATED' && j.evidence_class === 'APP_NUMERICAL' && j.blocks.length === 20 && j.config.seed === 2027 && j.config.N === 100000, 'exported record is incomplete');
    assert(j.blocks.some((b) => b.errors === 0) && j.analysis.perBlock.length === 20 && typeof j.analysis.pooled.bounds.exact === 'number' && /^[0-9a-f]{64}$/.test(j.raw_digest), 'zero-error blocks, bounds or the digest are missing from the export');
    const pooledSeen = +(t.match(/Pooled errors\s*\n?\s*([\d,]+)/) || [])[1]?.replace(/,/g, '');
    assert(pooledSeen === j.blocks.reduce((a, b) => a + b.errors, 0), 'the export does not match what the page showed');
    // import what was saved: identical analysis, no problems
    await page.locator('#ber-file').setInputFiles(file);
    await page.waitForFunction(() => /Imported ber-experiment/.test((document.getElementById('ber-note') || {}).innerText || ''), null, { timeout: 15000 });
    assert(/stored analysis matches/.test(await page.locator('#ber-note').innerText()) && (await page.locator('#ber-problems').count()) === 0, 'a clean export must re-import with no problems');
    assert((await page.locator('#ber-block-table').innerText()) === first, 'the imported file must give the identical per-block table');
    // an edited file is reported
    j.blocks[3].errors += 1; fs.writeFileSync(file, JSON.stringify(j));
    await page.locator('#ber-file').setInputFiles(file);
    await page.waitForFunction(() => /raw_digest differs/.test((document.getElementById('ber-problems') || {}).innerText || ''), null, { timeout: 15000 });
    fs.writeFileSync(file, '{"schema":"other"}'); await page.locator('#ber-file').setInputFiles(file);
    await page.waitForFunction(() => /unsupported schema/.test((document.getElementById('ber-error') || {}).innerText || ''), null, { timeout: 15000 });
    fs.rmSync(file, { force: true });
    assert(!errors.length, errors.join('; '));
    await ctx.close();
  });
  await check('BER experiment: an unseeded run draws and records its seed; Cancel keeps the finished blocks and does not count the interrupted one; an oversize run is refused', async () => {
    const { ctx, page, errors } = await open(srv.url);
    await routeTo(page, 'm16');
    await page.locator('#ber-n').fill('100000'); await page.locator('#ber-blocks').fill('4'); await page.locator('#ber-run').click();
    await page.waitForFunction(() => /Done: 4 of 4/.test((document.getElementById('ber-progress') || {}).innerText || ''), null, { timeout: 30000 });
    const meta = await page.locator('#ber-meta').innerText(); assert(/seed \d+ \(generated\)/.test(meta), 'a drawn seed must be shown and recorded: ' + meta);
    await page.locator('#ber-blocks').fill('200'); await page.locator('#ber-run').click();
    await page.waitForFunction(() => /Running: [1-9]\d* of 200 blocks/.test((document.getElementById('ber-progress') || {}).innerText || ''), null, { timeout: 15000 });
    assert(await page.locator('#ber-cancel').isEnabled() && await page.locator('#ber-run').isDisabled(), 'while running Cancel must be enabled and Run disabled');
    await page.locator('#ber-cancel').click();
    await page.waitForFunction(() => /Cancelled: \d+ of 200 blocks/.test((document.getElementById('ber-progress') || {}).innerText || ''), null, { timeout: 15000 });
    const pr = await page.locator('#ber-progress').innerText(), done = +pr.match(/Cancelled: (\d+) of 200/)[1], dec = +pr.match(/([\d,]+) decisions evaluated/)[1].replace(/,/g, '');
    assert(done < 200 && dec === done * 100000, `cancelled run: ${done} blocks, ${dec} decisions (must be blocks x N)`);
    assert((await page.locator('#ber-block-table tbody tr').count()) === done + 1 && /not counted/.test(await page.locator('#ber-note').innerText()), 'the finished blocks must be listed and the interrupted block reported as not counted');
    await page.locator('#ber-n').fill('200000'); assert(await page.locator('#ber-too-big').isVisible() && await page.locator('#ber-run').isDisabled(), 'an oversize run must be refused with a message');
    await page.locator('#ber-n').fill('100000'); await page.locator('#ber-blocks').fill('3'); await page.locator('#ber-ebn0').fill('26');
    assert(/can only show zero errors/.test(await page.evaluate(() => document.getElementById('m16').innerText)), 'a probability below 1e-17 must warn that the simulator can only show zero errors');
    assert(!errors.length, errors.join('; '));
    await ctx.close();
  });
  await check('BER validation panel: the in-page comparison with the independent reference agrees for every value, results at 320 px do not overflow, and axe finds nothing', async () => {
    const { ctx, page, errors } = await open(srv.url);
    await page.setViewportSize({ width: 320, height: 800 });
    await routeTo(page, 'm16');
    await page.locator('#ber-compare').click();
    await page.waitForFunction(() => /values agree with the reference/.test(document.getElementById('m16').innerText), null, { timeout: 15000 });
    const t = await page.evaluate(() => document.getElementById('m16').innerText);
    assert(/All 231 values agree with the reference/.test(t) && /SciPy 1\.17\.0/.test(t) && /REFERENCE_NUMERICAL/.test(t), 'the comparison summary or provenance is missing');
    await page.locator('#ber-blocks').fill('6'); await page.locator('#ber-run').click();
    await page.waitForFunction(() => /Done: 6 of 6/.test((document.getElementById('ber-progress') || {}).innerText || ''), null, { timeout: 30000 });
    const over = await page.evaluate(() => document.scrollingElement.scrollWidth - window.innerWidth);
    assert(over <= 1, 'the page is ' + over + ' px wider than the screen at 320 px');
    await page.addScriptTag({ content: axeSource });
    const v = await page.evaluate(async () => (await axe.run(document.getElementById('m16'), { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa', 'best-practice'] }, resultTypes: ['violations'] })).violations.map((x) => x.id + ' x' + x.nodes.length));
    assert(!v.length, 'axe: ' + v.join(', '));
    assert(!errors.length, errors.join('; '));
    await ctx.close();
  });
  await check('Digital Lab, Bit errors: a simulated run shows the exact interval and its seed, the seed advances per run, and the count is the engine\'s for that seed', async () => {
    const { ctx, page, errors } = await open(srv.url);
    await routeTo(page, 'm17');
    await page.locator('#m17').getByRole('tab', { name: 'Bit errors' }).click(); await page.waitForTimeout(150);
    for (let run = 1; run <= 2; run++) {
      await page.getByRole('button', { name: 'Run the simulation' }).click();
      await page.waitForFunction((n) => new RegExp('Seed ' + n + ':').test(document.getElementById('m17').innerText), run, { timeout: 15000 });
      const t = await page.evaluate(() => document.getElementById('m17').innerText), gdb = +(await page.locator('#dg-g').inputValue()), nb = +(await page.locator('#dg-nb').inputValue());
      const m = t.match(/([\d,]+) errors in ([\d,]+) bits/), exact = t.match(/95 % interval \(exact, Clopper.Pearson\): (.+?) to (.+?)\. Seed (\d+):/);
      assert(m && exact, 'run ' + run + ': errors line or exact interval missing: ' + (t.match(/errors in[^]{0,200}/) || ['(none)'])[0]);
      assert(/95 % interval \(Wilson\)/.test(t), 'the Wilson line that was there before must remain');
      const want = simulateBpskBer({ gamma: Math.pow(10, gdb / 10), bits: nb, seed: run });
      assert(+m[1].replace(/,/g, '') === want.errors && +m[2].replace(/,/g, '') === nb && +exact[3] === run, `run ${run}: page shows ${m[1]} errors / seed ${exact[3]}, the engine gives ${want.errors} for seed ${run} at ${gdb} dB, ${nb} bits`);
    }
    assert(!errors.length, errors.join('; '));
    await ctx.close();
  });
  // ---- Phase 2: layout, keyboard and contrast measured in the rendered page ---------------------------------------------------
  await check('layout: no route widens the page and no button, field or link is smaller than 24 x 24 px, at 320, 375, 768, 1024 and 1440 px', async () => {
    const { audit } = await import('../layout/audit.mjs');
    const res = await audit({ widths: [320, 375, 768, 1024, 1440] });
    assert(res.length === 100, 'expected 5 widths x 20 routes, measured ' + res.length);
    const bad = res.filter((r) => r.overflow > 0 || r.small.length).map((r) => r.width + 'px ' + r.route + (r.overflow > 0 ? ' page +' + r.overflow + 'px' : '') + (r.small.length ? ' small: ' + r.small.slice(0, 2).join(', ') : ''));
    assert(!bad.length, bad.slice(0, 6).join('; '));
  });
  await check('keyboard: Tab reaches visible, sized controls on every route, each with a visible focus indicator (the report preview frame is the one stated exception)', async () => {
    const { focusAudit } = await import('../layout/focus-audit.mjs');
    const res = await focusAudit();
    assert(res.length === 20 && res.every((r) => r.stops >= 1), 'a route had no tab stop: ' + res.filter((r) => r.stops < 1).map((r) => r.route));
    const bad = res.flatMap((r) => [...r.noRing.filter((x) => !x.startsWith('iframe')).map((x) => r.route + ' no focus ring: ' + x), ...r.offscreen.map((x) => r.route + ' ' + x)]);
    assert(!bad.length, bad.slice(0, 5).join('; '));
  });
  await check('text size: no visible text on any route is smaller than 12 px at 375 px wide (subscripts and superscripts excepted)', async () => {
    const { ctx, page } = await open(srv.url);
    await page.setViewportSize({ width: 375, height: 800 });
    const bad = [];
    for (const r of ROUTES) {
      await routeTo(page, r);
      const v = await page.evaluate(() => { const out = []; const w = document.createTreeWalker(document.querySelector('main') || document.body, NodeFilter.SHOW_TEXT);
        for (let n = w.nextNode(); n; n = w.nextNode()) { const t = n.textContent.trim(); if (t.length < 3) continue; const e = n.parentElement; if (e.closest('svg,[hidden],script,style,sub,sup')) continue; const x = e.getBoundingClientRect(); if (!x.width || !x.height) continue; const fs = parseFloat(getComputedStyle(e).fontSize); if (fs < 11.95) out.push(fs.toFixed(1) + 'px ' + e.tagName.toLowerCase() + ' "' + t.slice(0, 20) + '"'); }
        return out.slice(0, 3); });
      if (v.length) bad.push(r + ': ' + v.join(', '));
    }
    assert(!bad.length, bad.join('; '));
    await ctx.close();
  });
  await check('contrast: buttons, fields and selects show a boundary or fill of at least 3:1 against their background (WCAG 1.4.11), measured as rendered', async () => {
    const { contrastAudit } = await import('../layout/contrast-audit.mjs');
    const res = await contrastAudit();
    assert(res.reduce((a, r) => a + r.measured, 0) > 200, 'measured too few controls');
    const bad = res.flatMap((r) => r.low.map((x) => r.route + ' ' + x));
    assert(!bad.length, bad.length + ' below 3:1: ' + bad.slice(0, 4).join('; '));
  });
  await check('every utility class used on screen has a style rule (nothing relied on the Tailwind CDN)', async () => {
    const { ctx, page } = await open(srv.url);
    const missing = new Set();
    for (const r of ROUTES) {
      await routeTo(page, r);
      const list = await page.evaluate(() => {
        const rules = [...document.styleSheets].flatMap((s) => { try { return [...s.cssRules]; } catch (e) { return []; } }).map((x) => x.cssText || '').join('\n');
        const util = /^(sm:|md:|lg:|xl:|hover:|focus:)?(-?(m|p|w|h|gap|space|text|bg|border|rounded|flex|grid|col|row|min|max|overflow|items|justify|content|self|order|leading|tracking|font|opacity|z|top|right|bottom|left|inset|cursor|select|truncate|break|whitespace|inline|block|hidden|sr|ring|shadow|transition|duration|ease|translate|rotate|scale|object|aspect|list|underline|no|uppercase|lowercase|capitalize|italic|mx|my|px|py|pt|pr|pb|pl|mt|mr|mb|ml)\b|-?[a-z]+-\[)/;
        const seen = new Set(); document.querySelectorAll('#root [class]').forEach((e) => (typeof e.className === 'string' ? e.className : '').split(/\s+/).forEach((c) => { if (c && util.test(c)) seen.add(c); }));
        const esc = (c) => c.replace(/([^a-zA-Z0-9_-])/g, '\\$1');
        return [...seen].filter((c) => !rules.includes('.' + esc(c))).sort();
      });
      list.forEach((c) => missing.add(c));
    }
    assert(!missing.size, 'classes with no CSS rule: ' + [...missing].join(' '));
    await ctx.close();
  });

  // ---- performance behaviour: modules are built on first visit, hidden canvases stop, reduced motion (see CHANGELOG 35.1) ----
  // The probe counts animation-frame callbacks and React commits (React reports every commit to the DevTools hook, also in production builds).
  const countProbe = () => {
    window.__raf = 0; window.__commits = 0;
    const raf = window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame = (f) => raf((t) => { window.__raf++; f(t); });
    window.__REACT_DEVTOOLS_GLOBAL_HOOK__ = { supportsFiber: true, renderers: new Map(), inject() { return 1; }, onCommitFiberRoot() { window.__commits++; }, onCommitFiberUnmount() {}, onPostCommitFiberRoot() {}, checkDCE() {} };
  };
  async function openCounting(url, ctxOpts = {}) {
    const ctx = await deterministicContext(browser, ctxOpts);
    await ctx.addInitScript(countProbe);
    const page = await ctx.newPage(); const errors = [];
    page.on('pageerror', (e) => errors.push(String(e).slice(0, 300)));
    await page.goto(url, { waitUntil: 'load' });
    await page.waitForFunction(() => !document.querySelector('.boot') && document.querySelector('nav'), null, { timeout: 30000 });
    return { ctx, page, errors };
  }
  const watch = (page, ms) => page.evaluate((ms) => new Promise((res) => { window.__raf = 0; window.__commits = 0; setTimeout(() => res({ raf: window.__raf, commits: window.__commits }), ms); }), ms);
  const builtModules = (page) => page.evaluate(() => [...document.querySelectorAll('section.panel')].filter((x) => x.children.length).map((x) => x.id).join());
  const elementCount = (page) => page.evaluate(() => document.querySelectorAll('*').length);

  await check('modules are built on first visit: Home starts with none, a deep link builds only its own module', async () => {
    const a = await openCounting(srv.url);
    const home = { built: await builtModules(a.page), elements: await elementCount(a.page), canvases: await a.page.evaluate(() => document.querySelectorAll('canvas').length) };
    assert(home.built === '' && home.canvases === 0 && home.elements < 1500, 'Home should build no module (v34 built all 19: 18 500 elements, 5 canvases): ' + JSON.stringify(home));
    await routeTo(a.page, 'm3');
    const n3 = await elementCount(a.page);
    assert((await builtModules(a.page)) === 'm3' && n3 < 2500, `after opening module 3: built "${await builtModules(a.page)}", ${n3} elements`);
    await routeTo(a.page, 'm4');
    assert((await builtModules(a.page)) === 'm3,m4', 'a module stays built after you leave it');
    await a.ctx.close();
    const d = await openCounting(srv.url + '#m7');
    const only = await builtModules(d.page);
    assert(only === 'm7' && !d.errors.length, 'a deep link to #m7 built "' + only + '" ' + d.errors.join(' | '));
    await d.ctx.close();
  });
  await check('every module opens by deep link on a fresh page load', async () => {
    for (const r of ROUTES) {
      const { ctx, page, errors } = await openCounting(srv.url + '#' + r);
      const info = await page.evaluate((id) => { const el = id === 'home' ? document.querySelector('main') : document.getElementById(id); return { shown: !!el && !el.hidden && el.getClientRects().length > 0, text: el ? el.innerText.length : 0 }; }, r);
      assert(info.shown && info.text > 200 && !errors.length, `#${r}: ${JSON.stringify(info)} ${errors.join(' | ')}`);
      await ctx.close();
    }
  });
  await check('a module keeps its state when you leave it and come back', async () => {
    const { ctx, page } = await openCounting(srv.url);
    await routeTo(page, 'm8');
    await page.locator('#gsearch').fill('nyquist');
    const terms = () => page.evaluate(() => document.querySelectorAll('#m8 h3').length);
    const before = await terms();
    assert(before > 0 && before < 30, 'the glossary filter did not narrow the list: ' + before);
    await routeTo(page, 'm2'); await routeTo(page, 'home'); await routeTo(page, 'm8');
    const after = { value: await page.locator('#gsearch').inputValue(), terms: await terms() };
    assert(after.value === 'nyquist' && after.terms === before, 'the glossary search was lost: ' + JSON.stringify(after));
    await ctx.close();
  });
  await check('a module you left is frozen while the bench changes, and is up to date when you return', async () => {
    const { ctx, page } = await openCounting(srv.url + '#m3');
    const text = (id) => page.evaluate((id) => document.getElementById(id).innerText, id);
    assert(/AM envelope summary/.test(await text('m3')), 'module 3 should start in AM');
    await routeTo(page, 'm2');
    await page.evaluate(() => { window.__mut = 0; new MutationObserver((l) => { window.__mut += l.length; }).observe(document.getElementById('m3'), { subtree: true, childList: true, attributes: true, characterData: true }); });
    await page.locator('#m2 button', { hasText: 'FM BC' }).first().click(); await page.waitForTimeout(500);
    const changes = await page.evaluate(() => window.__mut);
    assert(changes === 0, `module 3 was re-rendered while hidden (${changes} DOM changes)`);
    await routeTo(page, 'm3');
    const t = await text('m3');
    assert(/Bessel sideband table/.test(t) && !/AM envelope summary/.test(t), 'module 3 did not pick up the change made in module 2');
    await ctx.close();
  });
  await check('search jumps work on a module that has not been opened yet, and show what an already-built module shows', async () => {
    const digits = (t) => t.replace(/\s+/g, ' ').replace(/[0-9]/g, '#');   // practice problems draw random numbers when they are built
    for (const [kind, id] of [['Lesson', 'm5'], ['Formula', 'm7'], ['Term', 'm8'], ['Competency', 'm6']]) {
      const seen = {};
      for (const mode of ['', '?mount=all']) {                              // ?mount=all builds every module at start, as v34 did
        const { ctx, page, errors } = await openCounting(srv.url + mode);
        await page.keyboard.press('Control+k');
        await page.getByRole('combobox', { name: /Search modules/ }).fill('friis');
        await page.locator('[role=option]', { hasText: new RegExp(kind + '$') }).first().click(); await page.waitForTimeout(500);
        seen[mode] = await page.evaluate((id) => { const el = document.getElementById(id); return { shown: !el.hidden && el.getClientRects().length > 0, text: el.innerText, open: el.querySelectorAll('[aria-expanded=true]').length }; }, id);
        assert(!errors.length, `${kind} jump (${mode || 'lazy'}): ${errors.join(' | ')}`);
        await ctx.close();
      }
      assert(seen[''].shown && seen['?mount=all'].shown, `${kind} jump did not open ${id}`);
      assert(digits(seen[''].text) === digits(seen['?mount=all'].text) && seen[''].open === seen['?mount=all'].open, `${kind} jump: the first visit to ${id} shows something different from when every module is already built`);
    }
  });
  await check('idle: Home runs no animation frames and no React commits; module 4 re-renders only its console', async () => {
    const { ctx, page } = await openCounting(srv.url);
    for (let i = 0; i < 8; i++) if ((await watch(page, 800)).commits === 0) break;   // let the start-up work finish first
    const idle = await watch(page, 4500);
    assert(idle.raf === 0 && idle.commits === 0, 'Home is not idle (v34: ~300 frames/s and a re-render of the whole app every 2 s): ' + JSON.stringify(idle));
    await routeTo(page, 'm4'); await page.waitForTimeout(500);
    await page.evaluate(() => { window.__outside = 0; new MutationObserver((l) => { const log = document.querySelector('#m4 [role=log]'); l.forEach((r) => { if (!log.contains(r.target)) window.__outside++; }); }).observe(document.body, { subtree: true, childList: true, attributes: true, characterData: true }); });
    const m4 = await watch(page, 4500);
    const outside = await page.evaluate(() => window.__outside);
    assert(m4.commits >= 1 && outside === 0, `module 4: ${JSON.stringify(m4)}, ${outside} DOM changes outside the log`);
    await ctx.close();
  });
  await check('canvas animation stops while its module is hidden or the canvas is far off screen, and resumes when shown', async () => {
    const { ctx, page } = await openCounting(srv.url + '#m2');
    await page.waitForTimeout(500);
    const on = await watch(page, 1000);
    assert(on.raf > 30, 'module 2 should be animating: ' + JSON.stringify(on));
    await routeTo(page, 'home'); await page.waitForTimeout(400);
    const off = await watch(page, 1000);
    assert(off.raf === 0, 'canvases kept animating after their module was hidden: ' + JSON.stringify(off));
    await routeTo(page, 'm2'); await page.waitForTimeout(400);
    const back = await watch(page, 1000);
    assert(back.raf > 30, 'canvases did not resume when the module was shown again: ' + JSON.stringify(back));
    // with a short window only one of module 2's two canvases is on screen at a time: the upper one at the top, the lower one scrolled down
    await page.setViewportSize({ width: 1366, height: 500 }); await page.waitForTimeout(400);
    const upper = await watch(page, 1000);
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight)); await page.waitForTimeout(400);
    const lower = await watch(page, 1000);
    assert(upper.raf > 20 && lower.raf > 20 && upper.raf < back.raf * 0.75 && lower.raf < back.raf * 0.75, `canvases outside the screen kept animating: ${back.raf} frames with both on screen, ${upper.raf} with only the upper, ${lower.raf} with only the lower`);
    await ctx.close();
  });
  await check('leaving the drive test pauses it', async () => {
    const { ctx, page } = await openCounting(srv.url + '#m9');
    await page.locator('#m9 button', { hasText: 'Open simulator' }).nth(2).click(); await page.waitForTimeout(500);
    await page.locator('#m9 button', { hasText: /^Drive$/ }).click(); await page.waitForTimeout(300);
    assert(await page.locator('#m9 button', { hasText: /^Pause$/ }).count() === 1, 'the drive test did not start');
    await routeTo(page, 'home'); await page.waitForTimeout(500);
    const hidden = await watch(page, 800);
    assert(hidden.raf === 0, 'the drive test kept running while hidden: ' + JSON.stringify(hidden));
    await routeTo(page, 'm9');
    assert(await page.locator('#m9 button', { hasText: /^Drive$/ }).count() === 1, 'the drive test should be paused when you come back');
    await ctx.close();
  });
  await check('prefers-reduced-motion: canvases are drawn as still frames (no animation loop), follow the controls, and react to the setting live', async () => {
    const { ctx, page } = await openCounting(srv.url + '#m2', { reducedMotion: 'reduce' });
    await page.waitForTimeout(600);
    const still = await watch(page, 1500);
    assert(still.raf === 0, 'animation frames under reduced motion: ' + JSON.stringify(still));
    const pixels = () => page.evaluate(() => [...document.querySelectorAll('#m2 canvas')].map((c) => { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0, h = 0; for (let i = 0; i < d.length; i += 4) { if (d[i + 3]) n++; h = (h * 31 + d[i] + d[i + 1] * 3 + d[i + 2] * 7 + d[i + 3]) >>> 0; } return { n, h }; }));
    const a = await pixels();
    assert(a.length === 2 && a.every((x) => x.n > 1000), 'the canvases are blank under reduced motion: ' + JSON.stringify(a));
    for (let i = 0; i < 6; i++) await page.locator('#m2 button[aria-label="RF carrier f_c up"]').click();
    await page.waitForTimeout(300);
    const b = await pixels();
    assert(b.every((x, i) => x.n > 1000 && x.h !== a[i].h), 'the still frames did not follow the controls');
    await page.emulateMedia({ reducedMotion: 'no-preference' }); await page.waitForTimeout(500);
    const moving = await watch(page, 1000);
    assert(moving.raf > 30, 'animation did not start when reduced motion was switched off: ' + JSON.stringify(moving));
    await page.emulateMedia({ reducedMotion: 'reduce' }); await page.waitForTimeout(500);
    const stopped = await watch(page, 1000);
    assert(stopped.raf === 0, 'animation did not stop when reduced motion was switched on: ' + JSON.stringify(stopped));
    await ctx.close();
  });

  // ---- as deployed: a folder (/commslab/) of the main site, with the site's vercel.json headers and the <base> tag ----
  // Embedded in the personal site (commslab/ inside a bigger repository) the headers come from the site's vercel.json and the app lives
  // at /commslab/ with a <base> tag; as a repository of its own they come from ./vercel.json and the app lives at /.
  const parentVercel = path.resolve(root, '..', 'vercel.json');
  const embedded = fs.existsSync(parentVercel) && JSON.parse(fs.readFileSync(parentVercel, 'utf8')).headers.some((h) => h.source.startsWith('/commslab/'));
  const siteVercel = embedded ? parentVercel : path.join(root, 'vercel.json');
  const P = embedded ? '/commslab/' : '/';
  const rule = (re) => JSON.parse(fs.readFileSync(siteVercel, 'utf8')).headers.find((h) => re.test(h.source));
  const serveAsSite = () => serve(dist, { vercelJson: siteVercel, prefix: P, baseHref: embedded ? '/commslab/' : undefined });
  const here = new RegExp('^' + P.replace(/\/$/, '') + '/?$');

  await check("the site's vercel.json Content-Security-Policy for /commslab/ matches the inline page-setup script", async () => {
    const { createHash } = await import('node:crypto');
    const html = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
    const body = html.match(/<script data-keep id="pagesetup">([\s\S]*?)<\/script>/)[1];
    const want = 'sha256-' + createHash('sha256').update(body).digest('base64');
    const csp = rule(embedded ? /^\/commslab\/\(\(\?!commslab-offline/ : /^\/\(\(\?!commslab-offline/)?.headers.find((h) => h.key === 'Content-Security-Policy')?.value;
    assert(csp, 'no Content-Security-Policy rule for the app in ' + siteVercel);
    assert(csp.includes(`'${want}'`), `the CSP in vercel.json does not contain '${want}': change the inline script or update the hash`);
  });
  await check('served at /commslab/ with the site headers: every route renders, no CSP violation, offline copy downloads', async () => {
    const site = await serveAsSite();
    const ctx = await deterministicContext(browser, { acceptDownloads: true });
    const page = await ctx.newPage(); const problems = [];
    page.on('console', (m) => { if (/content security policy|refused to/i.test(m.text())) problems.push(m.text().slice(0, 220)); });
    page.on('pageerror', (e) => problems.push('pageerror ' + String(e).slice(0, 200)));
    await page.goto(site.url, { waitUntil: 'load' });
    await page.waitForFunction(() => !document.querySelector('.boot') && document.querySelector('nav'), null, { timeout: 30000 });
    for (const r of ROUTES) await routeTo(page, r);
    await routeTo(page, 'm14');
    const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 15000 }), page.getByRole('button', { name: /Save an offline copy/i }).click()]);
    assert(fs.statSync(await dl.path()).size > 1_000_000, 'offline copy download failed under the site headers');
    await routeTo(page, 'm2'); await page.locator('#m2 button', { hasText: /speaker/i }).first().click(); await page.waitForTimeout(300);
    assert(!problems.length, problems.join(' | '));
    const hdr = await page.evaluate(async () => { const r = await fetch(location.pathname); return { csp: r.headers.get('content-security-policy'), nosniff: r.headers.get('x-content-type-options'), xfo: r.headers.get('x-frame-options') }; });
    assert(hdr.csp && hdr.nosniff === 'nosniff' && hdr.xfo === 'DENY', 'site headers were not applied: ' + JSON.stringify(hdr));
    await ctx.close(); await site.close();
  });
  if (embedded) await check('opened as /commslab (no trailing slash) it loads, and navigating keeps the URL inside /commslab/', async () => {
    const site = await serveAsSite();
    const ctx = await deterministicContext(browser); const page = await ctx.newPage(); const errors = [];
    page.on('pageerror', (e) => errors.push(String(e).slice(0, 200)));
    await page.goto(site.origin + '/commslab', { waitUntil: 'load' });
    await page.waitForFunction(() => !document.querySelector('.boot') && document.querySelector('nav'), null, { timeout: 30000 });
    // the app moves between modules with history.pushState('#id') and hashchange; with a <base> tag that resolves against /commslab/
    await page.locator('#side-nav button[data-nav="home"]').click();
    await routeTo(page, 'm4');
    const where = await page.evaluate(() => ({ path: location.pathname, hash: location.hash, shown: !document.getElementById('m4').hidden }));
    assert(where.hash === '#m4' && where.shown && here.test(where.path), JSON.stringify(where));
    await page.evaluate(() => { history.pushState(null, '', '#m5'); window.dispatchEvent(new HashChangeEvent('hashchange')); }); await page.waitForTimeout(250);
    const after = await page.evaluate(() => ({ path: location.pathname, shown: !document.getElementById('m5').hidden }));
    assert(after.shown && here.test(after.path), 'after pushState: ' + JSON.stringify(after));
    assert(!errors.length, errors.join(' | '));
    await ctx.close(); await site.close();
  });
  await check('the offline file is a download without the CSP, under /commslab/commslab-offline.html and its clean URL', async () => {
    const site = await serveAsSite();
    const ctx = await deterministicContext(browser); const page = await ctx.newPage();
    await page.goto(site.url, { waitUntil: 'load' });
    const res = await page.evaluate(async (P) => Promise.all([P + 'commslab-offline.html', P + 'commslab-offline'].map(async (u) => { const r = await fetch(u); return { u, ok: r.ok, csp: r.headers.get('content-security-policy'), disp: r.headers.get('content-disposition'), nosniff: r.headers.get('x-content-type-options'), size: (await r.text()).length }; })), P);
    for (const r of res) assert(r.ok && !r.csp && /attachment/.test(r.disp || '') && r.nosniff === 'nosniff' && r.size > 1_000_000, JSON.stringify(r));
    await ctx.close(); await site.close();
  });
} finally { await browser.close(); await srv.close(); }

const failed = results.filter((r) => !r[0]).length;
console.log(failed ? `\nFAILED: ${failed} of ${results.length}` : `\nOK: ${results.length} checks passed`);
process.exit(failed ? 1 : 0);
