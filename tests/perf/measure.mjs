// Performance measurements of a build. Counts (elements, animation-frame callbacks, React commits) are stable and are
// what the browser tests assert; times depend on the machine and are only reported.
//
//   node tests/perf/measure.mjs [dir] [--json]       (default dir: dist)
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { serve } from '../lib/serve.mjs';
import { launch } from '../lib/browser.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const args = process.argv.slice(2);
const dir = path.resolve(root, args.find((a) => !a.startsWith('--')) || 'dist');
const asJson = args.includes('--json');
const srv = await serve(dir);
const browser = await launch();

// counts animation frames and React commits (React calls the DevTools hook after every commit, in production builds too)
const probe = () => {
  window.__raf = 0; window.__commits = 0;
  const raf = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = (f) => raf((t) => { window.__raf++; f(t); });
  window.__REACT_DEVTOOLS_GLOBAL_HOOK__ = { supportsFiber: true, renderers: new Map(), inject() { return 1; }, onCommitFiberRoot() { window.__commits++; }, onCommitFiberUnmount() {}, onPostCommitFiberRoot() {}, checkDCE() {} };
};
// usable UI = the boot screen is gone and the route's section is shown with its heading. (Not "a <nav> exists": on a phone the
// module list is a drawer that is not rendered until it is opened, and a hidden module's breadcrumb only exists once it is mounted.)
const ready = (p, route) => p.waitForFunction((id) => { const el = document.getElementById(id); return !document.querySelector('.boot') && el && !el.hidden && el.querySelector('h2'); }, route, { timeout: 120000 });
const median = (a) => a.slice().sort((x, y) => x - y)[Math.floor(a.length / 2)];

async function load(route, rate) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await ctx.route(/fonts\.g/, (r) => r.abort());
  await ctx.addInitScript(probe);
  const page = await ctx.newPage();
  const cdp = await ctx.newCDPSession(page);
  if (rate > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate });
  const t0 = Date.now();
  await page.goto(srv.url + '#' + route, { waitUntil: 'load' });
  await ready(page, route);
  return { ctx, page, cdp, ms: Date.now() - t0 };
}

const out = { dir: path.relative(root, dir), routes: {} };
const note = (m) => process.stderr.write(m + '\n');
for (const route of ['home', 'm3', 'm7', 'm13']) {
  note('route ' + route);
  const times = {};
  for (const rate of [1, 4, 6]) { const r = []; for (let i = 0; i < 3; i++) { const l = await load(route, rate); r.push(l.ms); await l.ctx.close(); } times[rate] = median(r); }
  const { ctx, page, cdp } = await load(route, 1);
  await page.waitForTimeout(1500);
  await cdp.send('Performance.enable');
  const m0 = Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map((x) => [x.name, x.value]));
  await page.evaluate(() => { window.__raf = 0; window.__commits = 0; });
  await page.waitForTimeout(4000);
  const m1 = Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map((x) => [x.name, x.value]));
  const idle = await page.evaluate(() => ({ raf: window.__raf, commits: window.__commits }));
  const dom = await page.evaluate(() => ({ elements: document.querySelectorAll('*').length, buttons: document.querySelectorAll('button').length, canvases: document.querySelectorAll('canvas').length, svgs: document.querySelectorAll('svg').length }));
  out.routes[route] = { ...dom, ready_ms: times, idle_raf_per_s: +(idle.raf / 4).toFixed(1), idle_commits_per_min: Math.round(idle.commits * 15), idle_cpu_pct: +(100 * (m1.TaskDuration - m0.TaskDuration) / 4).toFixed(1), heap_mb: +(m1.JSHeapUsedSize / 1048576).toFixed(1) };
  await ctx.close();
}

// first visit to the heaviest modules from Home (4x CPU throttle): how long until the module is on screen
out.first_visit_ms_4x = {};
{
  const { ctx, page, cdp } = await load('home', 1);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  for (const m of ['m3', 'm5', 'm7', 'm8', 'm9', 'm13', 'm17']) {
    note('first visit ' + m);
    const ms = await page.evaluate(async (id) => {
      const t0 = performance.now();
      location.hash = '#' + id;
      await new Promise((res) => { const give = performance.now() + 20000; const check = () => { const el = document.getElementById(id); if ((el && !el.hidden && el.querySelector('h2')) || performance.now() > give) res(); else setTimeout(check, 5); }; check(); });
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      return Math.round(performance.now() - t0);
    }, m);
    out.first_visit_ms_4x[m] = ms;
  }
  await ctx.close();
}
await browser.close(); await srv.close();

if (asJson) console.log(JSON.stringify(out, null, 1));
else {
  console.log(`build: ${out.dir}   (390x844 phone viewport, fonts blocked; ready_ms = load to usable UI at 1x/4x/6x CPU, median of 3)`);
  console.log('route  elements buttons canvases  ready_ms(1x/4x/6x)   idle: raf/s  commits/min  cpu%   heap MB');
  for (const [r, v] of Object.entries(out.routes)) console.log(r.padEnd(6), String(v.elements).padStart(8), String(v.buttons).padStart(7), String(v.canvases).padStart(8), `  ${v.ready_ms[1]}/${v.ready_ms[4]}/${v.ready_ms[6]}`.padEnd(22), String(v.idle_raf_per_s).padStart(10), String(v.idle_commits_per_min).padStart(12), String(v.idle_cpu_pct).padStart(6), String(v.heap_mb).padStart(8));
  console.log('first visit from Home at 4x CPU (ms):', JSON.stringify(out.first_visit_ms_4x));
}
