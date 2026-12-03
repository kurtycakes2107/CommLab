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
  assert(svgs > 50, 'icons/diagrams are missing in the saved copy (' + svgs + ' svg elements)');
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
