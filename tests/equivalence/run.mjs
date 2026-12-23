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
// Three things are arranged so that the comparison is like for like. None of them hides a difference in what the page shows.
//  - The new builds are opened with ?mount=all (every module mounted at start, as in v34) and IntersectionObserver is removed
//    from all three pages (every canvas animates, as in v34): the performance changes alter when things run, not what they
//    compute. tests/e2e covers the changes themselves.
//  - A fetch the page has started finishes before each step is read. The multi-file build fetches its offline copy when
//    "Save an offline copy" is pressed (v34 and the single-file build make it in memory); that takes about 85 ms, longer than
//    the pause after a step, so without this the trace depended on how fast the machine was.
//
// Anything added since v34 is marked data-added and left out of the comparison on the new side (see run()); a change to something v34 already
// had is not an addition and must be explained below.
// Expected differences are listed in INTENDED, TOLERANT and V34_SOURCE_CHANGES and must each be explained. An unexplained difference fails the test.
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

// Differences from v34 that are intended. Each entry masks one thing in BOTH sides before comparing, so everything
// else on the route is still compared exactly. Every entry corresponds to a line in CHANGELOG.md.
const INTENDED = [
  { route: '*',   re: /<a href="#main" class="skip-link">Skip to content<\/a>/g, why: 'skip-to-content link added (WCAG 2.4.1)' },
  { route: 'm3',  re: / tabindex="0" role="region" aria-label="(?:AM envelope summary|Bessel sideband table)"/g, why: 'AM/FM summary pane made keyboard-reachable (WCAG 2.1.1)' },
  { route: 'm9',  re: /<span class="sr-only">Open<\/span>/g, why: 'empty table header given screen-reader text' },
  { route: 'm10', re: /<span class="sr-only">Open<\/span>/g, why: 'empty table header given screen-reader text' },
  { route: 'm9',  re: /Status Open (?=\d)/g, with: 'Status ', why: 'the same header, as page text' },
  { route: 'm10', re: /Status Open (?=\d)/g, with: 'Status ', why: 'the same header, as page text' },
  { route: 'm3',  re: /<div class="d text-\[12px\] leading-relaxed" data-note="tie-snr">.*?agree\.<\/div>/g, why: 'Es/N0 vs link SNR assumption stated' },
  { route: 'm3',  re: /Es\/N0 is taken as the Link Lab SNR.*?make the two agree\./g, why: 'Es/N0 vs link SNR assumption stated (text form)' },
  { route: 'm10', re: /299792458/g, with: '3e8', why: 'satellite dish gain uses the exact speed of light (step text)' },
];
// Routes where numbers may differ by a small absolute amount (the structure and all words must still match exactly).
const TOLERANT = {
  m10: { abs: 0.011, why: 'satellite dish gain uses c = 299 792 458 m/s instead of 3e8 (<= 0.006 dB)' },
  m17: { abs: 1e-10, why: 'the Digital Lab now uses the engine erfc. v34 computed 1 - erf(x) for x < 3 and lost up to 2.1e-12 relative there (measured against 50-digit mpmath; the engine is 2.7e-16), which moves a plotted BER point by up to 8.5e-12 decades, about 3e-12 px. Anything above 1.1e-9 still fails.' },
};
// Changes to the v34 SOURCE made before it is run, for intended model corrections whose effect reaches many numbers (a
// 0.008 dB shift flips the last digit of some value on almost every route, so masking each place it shows would hide more than
// it explains). Here: the physical constants replaced by their definitions (see CHANGELOG, "One set of constants"). Each `from` must occur exactly once in the original,
// otherwise the test stops: a replacement that no longer applies cannot pass silently. The new build is then compared with
// "v34 with these constants replaced", exactly.
const FSPL_MHZ = '20 * Math.log10(4 * Math.PI * 1e9 / 299792458)';   // free-space loss constant, MHz and km (32.4478 dB)
const FSPL_GHZ = '(' + FSPL_MHZ + ' + 60)';                              // GHz and km (92.4478 dB)
const KT0 = '10 * Math.log10(1.380649e-23 * 290 / 1e-3)';                // -173.975 dBm/Hz
const V34_SOURCE_CHANGES = [
  // [v34 text, replacement, where]: the constants of core/units.js (FSPL_MHZ_KM, FSPL_GHZ_KM, K_T0_DBM_HZ, ETA0) in place of v34's roundings
  ['var fspl = 32.44 + 20 * Math.log10(Math.max(s.dist, 1e-3))', 'var fspl = ' + FSPL_MHZ + ' + 20 * Math.log10(Math.max(s.dist, 1e-3))', 'bench link budget'],
  ['return 92.45 + 20 * lgx(fGHz) + 20 * lgx(dKm);', 'return ' + FSPL_GHZ + ' + 20 * lgx(fGHz) + 20 * lgx(dKm);', 'microwave lab free-space loss'],
  ['fspl = 20 * lgx(f) + 20 * lgx(d / 1000) + 32.45,', 'fspl = 20 * lgx(f) + 20 * lgx(d / 1000) + ' + FSPL_MHZ + ',', 'DAS lab'],
  ['var fsU = 92.45 + 20 * lgx(p.fu) + 20 * lgx(d),', 'var fsU = ' + FSPL_GHZ + ' + 20 * lgx(p.fu) + 20 * lgx(d),', 'satellite uplink'],
  ['fsD = 92.45 + 20 * lgx(p.fd) + 20 * lgx(d);', 'fsD = ' + FSPL_GHZ + ' + 20 * lgx(p.fd) + 20 * lgx(d);', 'satellite downlink'],
  ['var fs = 20 * lgx(p.f) + 20 * lgx(dkm) + 32.44,', 'var fs = 20 * lgx(p.f) + 20 * lgx(dkm) + ' + FSPL_MHZ + ',', 'VHF path loss'],
  ['return 20 * lgx(p.f) + 20 * lgx(dkm) + 32.44 + p.clutter;', 'return 20 * lgx(p.f) + 20 * lgx(dkm) + ' + FSPL_MHZ + ' + p.clutter;', 'VHF free-space only'],
  ['N = -174 + DB(p.bw * 1e3) + p.nf,', 'N = ' + KT0 + ' + DB(p.bw * 1e3) + p.nf,', 'EMC interference: noise floor'],
  ['return 20 * lgx(p.fi) + 20 * lgx(d / 1000) + 32.44;', 'return 20 * lgx(p.fi) + 20 * lgx(d / 1000) + ' + FSPL_MHZ + ';', 'EMC interference: path loss'],
  ['dreq = Math.pow(10, (Lreq - 20 * lgx(p.fi) - 32.44) / 20) * 1000;', 'dreq = Math.pow(10, (Lreq - 20 * lgx(p.fi) - ' + FSPL_MHZ + ') / 20) * 1000;', 'EMC interference: required distance'],
  ['V = Math.sqrt(S * 377);', 'V = Math.sqrt(S * 376.730313411);', 'EMC field strength'],
];
function patchedV34() {
  let html = fs.readFileSync(path.join(root, 'legacy/commslab-v34.html'), 'utf8');
  for (const [from, to, where] of V34_SOURCE_CHANGES) {
    const n = html.split(from).length - 1;
    if (n !== 1) { console.error(`v34 source change does not apply (${n} matches, need 1): ${where}`); process.exit(2); }
    html = html.replace(from, () => to);
  }
  const dir = fs.mkdtempSync(path.join(process.env.TMPDIR || '/tmp', 'commslab-v34-'));
  const file = path.join(dir, 'commslab-v34.html'); fs.writeFileSync(file, html); return { dir, file };
}
const KNOWN = [];// Normalisations applied to the page text before comparing:
//  - "Offered the file (3.1 MB)": the size of the offline copy depends on the build (v34 shipped unminified code and a
//    full icon set; the new builds are minified and tree-shaken), so only the size is masked, not the sentence.
const NORMALISE = [[/\((\d+(?:\.\d+)?) (?:B|KB|MB)\)/g, '(SIZE)']];

async function capture(page) {
  return page.evaluate(({ routes, steps, skip, norm }) => {
    return (async () => {
      const out = { dom: {}, trace: {} };
      const N = (t) => norm.reduce((a, [src, fl, to]) => a.replace(new RegExp(src, fl), to), t);
      const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
      const settle = async () => { for (let i = 0; i < 100 && window.__pending > 0; i++) await sleep(20); };   // real time only: the page's manual clock is not advanced
      const fnv = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(16); };
      let seed = 987654321; const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;   // independent of Math.random
      const visibleDom = () => {
        const r = document.getElementById('root').cloneNode(true);
        r.querySelectorAll('[hidden]').forEach((e) => e.remove());
        r.querySelectorAll('[data-added]').forEach((e) => e.remove());   // additions since v34 (see header); everything else is compared exactly
        r.querySelectorAll('canvas').forEach((c) => { c.removeAttribute('width'); c.removeAttribute('height'); });
        return N(r.innerHTML.replace(/\s+/g, ' '));
      };
      const section = (id) => document.getElementById(id === 'home' ? 'root' : id);
      const re = new RegExp(skip, 'i');
      for (const route of routes) {
        location.hash = route === 'home' ? '#home' : '#' + route; await sleep(300); window.__advance();
        // Real-time wait for work the page does on a timer after a route opens. Module 19 builds its report preview (the whole report as HTML, hundreds of KB once
        // runs have been captured) in a setTimeout of 0 to 450 ms plus the build itself. With 500 ms in total the snapshot of module 19 held the stale, empty preview
        // ("No runs were added") in 2 of 3 runs on one machine, each time in a new build and never in v34 (the localStorage contents were identical on every route).
        // With 1.3 s in total it matched in 2 of 2 runs. The wait is the same for all three pages.
        await sleep(1000);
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
          await sleep(40); await settle(); window.__advance(); await sleep(20);
          if (location.hash !== (route === 'home' ? '#home' : '#' + route)) { location.hash = route === 'home' ? '#home' : '#' + route; await sleep(80); }
          trace.push(N(scope.innerText).replace(/\s+/g, ' '));
        }
        out.trace[route] = trace;
      }
      return out;
    })();
  }, { routes: ROUTES, steps: STEPS, skip: SKIP, norm: NORMALISE.map(([r, t]) => [r.source, r.flags, t]) });
}

async function run(browser, name, url, { hideAdded = false } = {}) {
  const ctx = await deterministicContext(browser, { manualTime: true });
  // Elements added since v34 carry data-added="..." (new notes, controls and panels). They do not exist in v34, so they are removed from the
  // serialised DOM and hidden from innerText and from the scripted clicks, which then see exactly the controls v34 has. They are covered by tests/e2e.
  if (hideAdded) await ctx.addInitScript(() => { document.addEventListener('DOMContentLoaded', () => { const st = document.createElement('style'); st.textContent = '[data-added]{display:none !important}'; document.documentElement.appendChild(st); }); });
  // The new build only animates canvases that are on screen (IntersectionObserver); v34 animated every canvas. Which frame a
  // canvas shows, and how often its random noise is re-drawn, then depends on timing that the scripted session cannot
  // pin down, and Math.random is shared. Without IntersectionObserver the new build falls back to v34's behaviour, so
  // all three runs get the same conditions. The on-screen gating is covered by tests/e2e.
  await ctx.addInitScript(() => { window.IntersectionObserver = undefined; });
  // Counts the fetches the page has started and not yet finished reading (the response body counts too), so that capture()
  // can wait for them. The page never starts one that does not finish: the only fetch in the app is the offline copy's.
  await ctx.addInitScript(() => {
    window.__pending = 0;
    const track = (obj, name) => {
      const orig = obj[name];
      obj[name] = function () { window.__pending++; const p = orig.apply(this, arguments); const end = () => { window.__pending--; }; p.then(end, end); return p; };
    };
    track(window, 'fetch');
    for (const m of ['text', 'json', 'blob', 'arrayBuffer']) track(Response.prototype, m);
  });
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
  const v34 = patchedV34();
  try { results.baseline = await run(browser, 'v34 baseline', pathToFileURL(v34.file).href); } finally { fs.rmSync(v34.dir, { recursive: true, force: true }); }
  // ?mount=all = the v34 mounting model (every module mounted at start, none frozen). The scripted session draws on
  // Math.random in the order modules mount, so it can only be compared like for like in that mode. How the default
  // (lazy) mode behaves is covered by tests/e2e and tests/perf.
  results.multi = await run(browser, 'multi-file build', srv.url + '?mount=all', { hideAdded: true });
  results.single = await run(browser, 'single-file build', pathToFileURL(single).href + '?mount=all', { hideAdded: true });
} finally { await browser.close(); await srv.close(); }

let failures = 0;
const mask = (route, text) => INTENDED.reduce((t, m) => (m.route === '*' || m.route === route ? t.replace(m.re, m.with || '') : t), text).replace(/\s+/g, ' ');
const numTokens = (t) => t.split(/(-?\d+(?:\.\d+)?)/);
function same(route, a, b) {
  a = mask(route, a); b = mask(route, b);
  if (a === b) return null;
  const tol = TOLERANT[route];
  if (tol) {
    const A = numTokens(a), B = numTokens(b);
    if (A.length === B.length) { let ok = true; for (let i = 0; i < A.length && ok; i++) ok = i % 2 ? Math.abs(parseFloat(A[i]) - parseFloat(B[i])) <= tol.abs + 1e-9 : A[i] === B[i]; if (ok) return null; }
  }
  const i = firstDiff(a, b); return { i, a: a.slice(Math.max(0, i - 80), i + 140), b: b.slice(Math.max(0, i - 80), i + 140), la: a.length, lb: b.length };
}
for (const target of ['multi', 'single']) {
  for (const route of ROUTES) {
    const d = same(route, results.baseline.dom[route], results[target].dom[route]);
    if (d) { failures++; console.log(`DOM differs [${target}] ${route} at char ${d.i} (baseline ${d.la} chars, new ${d.lb}):\n   baseline: ...${d.a}\n   new:      ...${d.b}`); }
    const A = results.baseline.trace[route], B = results[target].trace[route];
    for (let k = 0; k < Math.max(A.length, B.length); k++) { const t = same(route, A[k] || '', B[k] || ''); if (t) { failures++; console.log(`Trace differs [${target}] ${route} at step ${k}: \n   baseline: ...${t.a}\n   new:      ...${t.b}`); break; } }
  }
  const extra = results[target].errors.filter((e) => !results.baseline.errors.includes(e));
  if (extra.length) { failures++; console.log(`New uncaught errors in [${target}]:`, extra); }
  const fewer = results.baseline.errors.length - results[target].errors.length;
  if (fewer > 0) console.log(`note: [${target}] has ${fewer} fewer uncaught error(s) than v34 (the AudioContext fix)`);
}
console.log(failures ? `\nFAILED: ${failures} difference(s) between the new build and v34.` : `\nOK: ${ROUTES.length} routes x ${STEPS} scripted steps identical across v34, the multi-file build and the single-file build, apart from the ${INTENDED.length} masked changes and ${Object.keys(TOLERANT).length} tolerant route listed in INTENDED/TOLERANT, with ${V34_SOURCE_CHANGES.length} constants replaced in the v34 source (V34_SOURCE_CHANGES).`);
process.exit(failures ? 1 : 0);
