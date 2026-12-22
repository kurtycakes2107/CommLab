// Layout audit: every route at 10 viewport widths. Measures, does not judge: node tests/layout/audit.mjs [--json file]
//  - page overflow: the document is wider than the viewport (a horizontal scrollbar on the page)
//  - clipped: visible elements whose right edge is past the viewport and that are not inside a scrollable container (content a person cannot reach)
//  - small targets: visible buttons, links, inputs, summaries smaller than 24x24 CSS px (WCAG 2.2, 2.5.8 minimum), excluding inline links within text
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { serve } from '../lib/serve.mjs';
import { launch, deterministicContext } from '../lib/browser.mjs';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const WIDTHS = [320, 360, 375, 414, 600, 768, 1024, 1280, 1440, 1920];
export const ROUTES = ['home', ...Array.from({ length: 19 }, (_, i) => 'm' + (i + 1))];
const measure = () => {
  const vw = document.documentElement.clientWidth;
  const vis = (e) => { const r = e.getBoundingClientRect(); if (r.width === 0 || r.height === 0) return false; const cs = getComputedStyle(e); return cs.visibility !== 'hidden' && cs.display !== 'none' && !e.closest('[hidden],[aria-hidden=true]'); };
  const scrollable = (e) => { for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) { const o = getComputedStyle(p); if (/(auto|scroll)/.test(o.overflowX) && p.scrollWidth > p.clientWidth) return true; if (/(hidden|clip)/.test(o.overflowX) && p.getBoundingClientRect().right <= vw + 1) return true; } return false; };
  const label = (e) => (e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (typeof e.className === 'string' && e.className ? '.' + e.className.trim().split(/\s+/).slice(0, 2).join('.') : '') + ' "' + (e.getAttribute('aria-label') || e.textContent || e.value || '').trim().replace(/\s+/g, ' ').slice(0, 24) + '"');
  const section = document.querySelector('main') || document.body;
  const clipped = [], small = [];
  for (const e of section.querySelectorAll('*')) {
    if (!vis(e)) continue;
    const r = e.getBoundingClientRect();
    if (r.right > vw + 1 && !scrollable(e) && !(e.closest('svg') && e.tagName !== 'svg') && e.tagName !== 'HTML') clipped.push(label(e) + ' right=' + Math.round(r.right));
  }
  for (const e of document.querySelectorAll('button,a[href],input,select,textarea,summary,[role=button],[role=tab]')) {
    if (!vis(e)) continue;
    if (e.tagName === 'A' && e.closest('p,li,td,span.d') && getComputedStyle(e).display === 'inline') continue;   // inline link inside text is exempt
    if (e.type === 'hidden' || e.classList.contains('sr-only') || e.closest('.skip-link')) continue;
    const r = e.getBoundingClientRect();
    if (r.width < 24 || r.height < 24) small.push(label(e) + ' ' + Math.round(r.width) + 'x' + Math.round(r.height));
  }
  return { overflow: document.documentElement.scrollWidth - vw, clipped, small };
};
export async function audit({ widths = WIDTHS, routes = ROUTES } = {}) {
  const srv = await serve(path.join(root, 'dist')); const browser = await launch(); const out = [];
  try {
    for (const w of widths) {
      const ctx = await deterministicContext(browser, { manualTime: false });
      const page = await ctx.newPage(); await page.setViewportSize({ width: w, height: w < 600 ? 800 : 900 });
      await page.goto(srv.url, { waitUntil: 'load' });
      await page.waitForFunction(() => !document.querySelector('.boot') && document.querySelector('main'), null, { timeout: 30000 });
      for (const r of routes) {
        await page.evaluate((h) => { location.hash = h; }, r === 'home' ? '#home' : '#' + r); await page.waitForTimeout(350);
        out.push({ width: w, route: r, ...(await page.evaluate(measure)) });
      }
      await ctx.close();
    }
  } finally { await browser.close(); await srv.close(); }
  return out;
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const res = await audit();
  const j = process.argv.indexOf('--json'); if (j > 0) fs.writeFileSync(process.argv[j + 1], JSON.stringify(res, null, 1));
  const byW = {}; for (const r of res) { const a = (byW[r.width] ||= { overflow: 0, clipped: 0, small: 0, routesOver: [] }); if (r.overflow > 0) { a.overflow++; a.routesOver.push(r.route + '(+' + r.overflow + ')'); } a.clipped += r.clipped.length; a.small += r.small.length; }
  for (const [w, a] of Object.entries(byW)) console.log(String(w).padStart(5), 'page overflow on', a.overflow, 'routes', a.routesOver.join(' '), '| clipped', a.clipped, '| small targets', a.small);
}
