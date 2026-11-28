// Equivalence test: the rebuilt app must behave exactly like the original v34 single-file build.
//
//   npm run build && npm run test:equiv
//
// The same scripted session is run against
//   1. legacy/commslab-v34.html        (the untouched original)
//   2. dist/                           (multi-file site, served over http)
//   3. dist-single/index.html          (single-file build, opened from file://)
// with Math.random seeded and the clock frozen, so any difference is a real behavioural difference. For each of the
// 20 routes it compares (a) the serialised DOM of the visible page and (b) a trace of the page text after each of a
// fixed number of scripted clicks and control changes.
//
// Expected differences are listed in KNOWN and must each be explained. An unexplained difference fails the test.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { serve } from '../lib/serve.mjs';
import { launch, deterministicContext } from '../lib/browser.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../..');
const ROUTES = ['home', ...Array.from({ length: 19 }, (_, i) => 'm' + (i + 1))];
const STEPS = Number(process.env.EQUIV_STEPS || 25);
const SKIP = '(delete|erase|wipe|reset all|clear all|sign out|remove all|start over|restore|import|upload|choose file|print|download|export|backup|new tab)';

// Differences that are intended, with the reason. Matching is by route and a regex on the differing snippet.
const KNOWN = [];
// Normalisations applied to the page text before comparing:
//  - "Offered the file (3.1 MB)": the size of the offline copy depends on the build (v34 shipped unminified code and a
//    full icon set; the new builds are minified and tree-shaken), so only the size is masked, not the sentence.
const NORMALISE = [[/\((\d+(?:\.\d+)?) (?:B|KB|MB)\)/g, '(SIZE)']];

async function capture(page) {
  return page.evaluate(({ routes, steps, skip, norm }) => {
    return (async () => {
      const out = { dom: {}, trace: {} };
      const N = (t) => norm.reduce((a, [src, fl, to]) => a.replace(new RegExp(src, fl), to), t);
      const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
      const fnv = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(16); };
      let seed = 987654321; const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;   // independent of Math.random
      const visibleDom = () => {
        const r = document.getElementById('root').cloneNode(true);
        r.querySelectorAll('[hidden]').forEach((e) => e.remove());
        r.querySelectorAll('canvas').forEach((c) => { c.removeAttribute('width'); c.removeAttribute('height'); });
        return N(r.innerHTML.replace(/\s+/g, ' '));
      };
      const section = (id) => document.getElementById(id === 'home' ? 'root' : id);
      const re = new RegExp(skip, 'i');
      for (const route of routes) {
        location.hash = route === 'home' ? '#home' : '#' + route; await sleep(300); window.__advance(); await sleep(200);
        out.dom[route] = visibleDom();
        const trace = []; const clicked = new Set();
        for (let s = 0; s < steps; s++) {
          const scope = route === 'home' ? document.querySelector('main') || document.body : section(route);
          const btns = [...scope.querySelectorAll('button,[role=tab],summary')].filter((e) => !e.disabled && e.getClientRects().length && !re.test((e.getAttribute('aria-label') || e.textContent || '').trim()));
          const ctls = [...scope.querySelectorAll('input[type=range],select')].filter((e) => !e.disabled && e.getClientRects().length);
          const pick = rnd();
          if (ctls.length && pick < 0.3) {
            const e = ctls[Math.floor(rnd() * ctls.length)];
            if (e.tagName === 'SELECT') { e.selectedIndex = Math.floor(rnd() * e.options.length); e.dispatchEvent(new Event('change', { bubbles: true })); }
            else { const min = +e.min || 0, max = +e.max || 100; const v = min + Math.round(rnd() * 20) / 20 * (max - min); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(e, String(v)); e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); }
            trace.push('ctl');
          } else if (btns.length) {
            const b = btns[Math.floor(rnd() * btns.length)]; trace.push((b.getAttribute('aria-label') || b.textContent || '').trim().slice(0, 24)); b.click();
          }
          await sleep(40); window.__advance(); await sleep(20);
          if (location.hash !== (route === 'home' ? '#home' : '#' + route)) { location.hash = route === 'home' ? '#home' : '#' + route; await sleep(80); }
          trace.push(fnv(N(scope.innerText)));
        }
        out.trace[route] = trace;
      }
      return out;
    })();
  }, { routes: ROUTES, steps: STEPS, skip: SKIP, norm: NORMALISE.map(([r, t]) => [r.source, r.flags, t]) });
}

async function run(browser, name, url) {
  const ctx = await deterministicContext(browser, { manualTime: true });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e).slice(0, 200)));
  await page.goto(url, { waitUntil: 'load' });
  await page.waitForFunction(() => !document.querySelector('.boot') && document.querySelector('nav'), null, { timeout: 30000 });
  await page.waitForTimeout(800);
  const res = await capture(page);
  await ctx.close();
  console.log(`  captured ${name}: ${ROUTES.length} routes, ${STEPS} steps each, ${errors.length} uncaught errors`);
  return { ...res, errors };
}

function firstDiff(a, b) { const n = Math.min(a.length, b.length); let i = 0; while (i < n && a[i] === b[i]) i++; return i; }

const dist = path.join(root, 'dist'), single = path.join(root, 'dist-single/index.html');
if (!fs.existsSync(path.join(dist, 'index.html')) || !fs.existsSync(single)) { console.error('Build first: npm run build'); process.exit(2); }
const srv = await serve(dist);
const browser = await launch();
const results = {};
try {
  console.log('Running the same scripted session on each build...');
  results.baseline = await run(browser, 'v34 baseline', pathToFileURL(path.join(root, 'legacy/commslab-v34.html')).href);
  results.multi = await run(browser, 'multi-file build', srv.url);
  results.single = await run(browser, 'single-file build', pathToFileURL(single).href);
} finally { await browser.close(); await srv.close(); }

let failures = 0;
for (const target of ['multi', 'single']) {
  for (const route of ROUTES) {
    const a = results.baseline.dom[route], b = results[target].dom[route];
    if (a !== b) {
      const i = firstDiff(a, b); const sa = a.slice(Math.max(0, i - 80), i + 120), sb = b.slice(Math.max(0, i - 80), i + 120);
      if (KNOWN.some((k) => k.route === route && k.re.test(sa + sb))) continue;
      failures++; console.log(`DOM differs [${target}] ${route} at char ${i} (baseline ${a.length} chars, new ${b.length}):\n   baseline: …${sa}\n   new:      …${sb}`);
    }
    const ta = JSON.stringify(results.baseline.trace[route]), tb = JSON.stringify(results[target].trace[route]);
    if (ta !== tb) {
      const A = results.baseline.trace[route], B = results[target].trace[route]; let k = 0; while (k < A.length && A[k] === B[k]) k++;
      failures++; console.log(`Trace differs [${target}] ${route} at step ${k}: baseline "${A[k]}" vs new "${B[k]}"`);
    }
  }
  const extra = results[target].errors.filter((e) => !results.baseline.errors.includes(e));
  if (extra.length) { failures++; console.log(`New uncaught errors in [${target}]:`, extra); }
}
console.log(failures ? `\nFAILED: ${failures} difference(s) between the new build and v34.` : `\nOK: ${ROUTES.length} routes x ${STEPS} scripted steps identical across v34, the multi-file build and the single-file build.`);
process.exit(failures ? 1 : 0);
