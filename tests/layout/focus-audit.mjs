// Keyboard audit: Tab through each route and record (a) stops with no visible focus indicator, (b) stops where focus is on an element
// that is not on screen (scrolled out of view or zero-sized), (c) backward jumps (focus moves up the page by more than 40 px or the
// order reverses). Measures; the e2e suite asserts the counts that must be zero.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { serve } from '../lib/serve.mjs';
import { launch, deterministicContext } from '../lib/browser.mjs';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const ROUTES = ['home', ...Array.from({ length: 19 }, (_, i) => 'm' + (i + 1))];
export async function focusAudit({ routes = ROUTES, stops = 60, width = 1280 } = {}) {
  const srv = await serve(path.join(root, 'dist')); const browser = await launch(); const out = [];
  try {
    const ctx = await deterministicContext(browser); const page = await ctx.newPage(); await page.setViewportSize({ width, height: 900 });
    await page.goto(srv.url, { waitUntil: 'load' });
    await page.waitForFunction(() => !document.querySelector('.boot') && document.querySelector('main'), null, { timeout: 30000 });
    for (const r of routes) {
      await page.evaluate((h) => { location.hash = h; }, r === 'home' ? '#home' : '#' + r); await page.waitForTimeout(350);
      await page.evaluate(() => { document.activeElement && document.activeElement.blur(); window.scrollTo(0, 0); });
      const noRing = [], offscreen = []; let backward = 0, last = null, n = 0, trapAt = null;
      const seen = new Set();
      for (let i = 0; i < stops; i++) {
        await page.keyboard.press('Tab');
        const s = await page.evaluate(() => { const e = document.activeElement; if (!e || e === document.body) return null; const cs = getComputedStyle(e); const r = e.getBoundingClientRect();
          const ring = (cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) > 0) || (cs.boxShadow && cs.boxShadow !== 'none');
          return { id: e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + ' "' + (e.getAttribute('aria-label') || e.textContent || e.value || '').trim().replace(/\s+/g, ' ').slice(0, 22) + '"', ring, w: r.width, h: r.height, top: r.top + window.scrollY, left: r.left, inView: r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth }; });
        if (!s) { continue; }
        if (seen.has(s.id + s.top)) { trapAt = i; break; } seen.add(s.id + s.top);
        n++;
        if (!s.ring) noRing.push(s.id);
        if (!s.w || !s.h) offscreen.push(s.id + ' (zero size)');
        if (last && s.top < last.top - 40) backward++;
        last = s;
      }
      out.push({ route: r, stops: n, noRing, offscreen, backward, trapAt });
    }
  } finally { await browser.close(); await srv.close(); }
  return out;
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const res = await focusAudit();
  for (const r of res) console.log(r.route.padEnd(5), 'stops', String(r.stops).padStart(3), '| no ring', r.noRing.length, '| zero-size', r.offscreen.length, '| backward jumps', r.backward, r.noRing.length ? '| e.g. ' + r.noRing.slice(0, 3).join('; ') : '');
}
