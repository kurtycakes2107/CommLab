// Generates user data with a real build of the app: drives its UI with seeded random clicks and control changes (the same style as the equivalence
// session, but on a real clock so spaced-repetition due dates and run times are real), then dumps every localStorage key.
//   node tests/data/make-fixture.mjs <dist folder of the build to drive> <output .json> [steps per route]
// Used with the 35.1.0 release build (commit 385045b) to produce tests/fixtures/userdata-35.1.0.json. This is data written by that version's own code,
// driven by a script. It is not a real person's data, and no real person's data was available to this work.
import fs from 'node:fs';
import { execSync } from 'node:child_process';
import { serve } from '../lib/serve.mjs';
import { launch } from '../lib/browser.mjs';
const [dist, out, stepsArg] = process.argv.slice(2);
if (!dist || !out) { console.error('usage: make-fixture.mjs <dist> <out.json> [steps]'); process.exit(2); }
const STEPS = Number(stepsArg || 40);
const ROUTES = ['home', ...Array.from({ length: 19 }, (_, i) => 'm' + (i + 1))];
const SKIP = '(delete|erase|wipe|reset all|clear all|sign out|remove all|start over|restore|import|upload|choose file|print|download|export|backup|new tab|reload|load progress|apply|add this run|add to lab report)';
const srv = await serve(dist); const browser = await launch();
const ctx = await browser.newContext({ viewport: { width: 1366, height: 900 }, acceptDownloads: true });
await ctx.route(/cdn\.tailwindcss\.com|fonts\.googleapis\.com|fonts\.gstatic\.com/, (r) => r.abort());
await ctx.addInitScript(() => { let s = 424242; Math.random = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); window.print = () => {}; window.open = () => null; });
const page = await ctx.newPage(); const errors = []; page.on('pageerror', (e) => errors.push(String(e).slice(0, 200)));
await page.goto(srv.url + '?mount=all', { waitUntil: 'load' });
await page.waitForFunction(() => !document.querySelector('.boot') && document.querySelector('main'), null, { timeout: 30000 });
await page.waitForTimeout(500);
await page.evaluate(async ({ routes, steps, skip }) => {
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  let seed = 13579; const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
  const re = new RegExp(skip, 'i');
  for (const route of routes) {
    location.hash = route === 'home' ? '#home' : '#' + route; await sleep(400);
    for (let s = 0; s < steps; s++) {
      const scope = route === 'home' ? document.querySelector('main') || document.body : document.getElementById(route);
      const btns = [...scope.querySelectorAll('button,[role=tab],summary')].filter((e) => !e.disabled && e.getClientRects().length && !re.test((e.getAttribute('aria-label') || e.textContent || '').trim()));
      const ctls = [...scope.querySelectorAll('input[type=range],select')].filter((e) => !e.disabled && e.getClientRects().length);
      if (ctls.length && rnd() < 0.25) {
        const e = ctls[Math.floor(rnd() * ctls.length)];
        if (e.tagName === 'SELECT') { e.selectedIndex = Math.floor(rnd() * e.options.length); e.dispatchEvent(new Event('change', { bubbles: true })); }
        else { const min = +e.min || 0, max = +e.max || 100; Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(e, String(min + Math.round(rnd() * 20) / 20 * (max - min))); e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); }
      } else if (btns.length) btns[Math.floor(rnd() * btns.length)].click();
      await sleep(60);
      if (location.hash !== (route === 'home' ? '#home' : '#' + route)) { location.hash = route === 'home' ? '#home' : '#' + route; await sleep(150); }
    }
  }
}, { routes: ROUTES, steps: STEPS, skip: SKIP });
// Deliberate actions for the stores a random session rarely reaches: profile and settings, the learner name, a content-review sign-off, captured lab runs.
const act = async (label, fn) => { try { await fn(); } catch (e) { console.log('  (skipped: ' + label + ': ' + String(e.message).split('\n')[0].slice(0, 90) + ')'); } };
const go = async (h) => { await page.evaluate((x) => { location.hash = x; }, h); await page.waitForTimeout(500); };
await act('profile', async () => { await page.click('button[aria-label^="Account and settings"]'); await page.fill('[role=dialog] input[type=text]', 'Test Student'); await page.click('[role=dialog] [aria-label="Violet"]'); await page.click('#ac-t-settings'); for (const c of await page.locator('[role=dialog] input[type=checkbox]').all()) await c.click(); await page.keyboard.press('Escape'); });
await act('learner name', async () => { await go('#m5'); await page.fill('#m5 input[placeholder*="name" i], #m5 input[aria-label*="name" i]', 'Test Student'); await page.locator('#m5 button', { hasText: 'Enter the arena' }).first().click(); });
await act('sign-off', async () => { await go('#m13'); await page.fill('#m13 input[placeholder*="Lecturer"]', 'Dr Example'); await page.locator('#m13 button', { hasText: /^Approved$/ }).last().click(); });
await act('lab runs', async () => { for (const r of ['#m1', '#m4']) { await go(r); await page.locator(r + ' [data-lr-capture]').first().click(); await page.waitForTimeout(1200); } });
await act('start guide', async () => { await go('#home'); await page.locator('button', { hasText: /^(Show|Hide) the guide$/ }).first().click(); });
await page.waitForTimeout(1500);   // debounced writers flush
await page.evaluate(() => window.dispatchEvent(new Event('beforeunload')));
const data = await page.evaluate(() => Object.fromEntries(Object.keys(localStorage).sort().map((k) => [k, localStorage.getItem(k)])));
let commit = 'unknown'; try { commit = execSync('git -C ' + JSON.stringify(dist + '/..') + ' rev-parse --short HEAD', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim(); } catch (e) {}
const version = await page.evaluate(() => (document.documentElement.innerHTML.match(/35\.\d+\.\d+/) || ['?'])[0]);
fs.writeFileSync(out, JSON.stringify({ meta: { generatedBy: 'tests/data/make-fixture.mjs', buildCommit: commit, stepsPerRoute: STEPS, uncaughtErrors: errors.length, note: 'written by the app itself under scripted clicks; not a real person\'s data' }, storage: data }, null, 1) + '\n');
console.log('keys:'); for (const [k, v] of Object.entries(data)) console.log('  ' + k.padEnd(26) + String(v.length).padStart(8) + ' chars');
console.log('uncaught errors during the session:', errors.length, errors.slice(0, 2));
await browser.close(); await srv.close();
