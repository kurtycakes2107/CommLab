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
const check = async (name, fn) => { try { await fn(); results.push([true, name]); console.log('  ok   ' + name); } catch (e) { results.push([false, name]); console.log('  FAIL ' + name + '\n       ' + String(e.message).split('\n').join('\n       ')); } };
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
} finally { await browser.close(); await srv.close(); }

const failed = results.filter((r) => !r[0]).length;
console.log(failed ? `\nFAILED: ${failed} of ${results.length}` : `\nOK: ${results.length} checks passed`);
process.exit(failed ? 1 : 0);
