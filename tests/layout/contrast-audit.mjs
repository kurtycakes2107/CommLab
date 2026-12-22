// Non-text contrast (WCAG 2.2 SC 1.4.11) of rendered controls: a button, field or select must show a boundary or fill that reaches 3:1 against what is behind it.
// Exempt, with the reason: full-width disclosure rows (button.w-full.text-left: identified by their text and chevron, no boundary is drawn) and file inputs (the
// browser draws the button). Everything else with a border or fill is measured as rendered, not read from the CSS.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { serve } from '../lib/serve.mjs';
import { launch, deterministicContext } from '../lib/browser.mjs';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export async function contrastAudit({ routes = ['m4', 'm7', 'm11', 'm12', 'm14'], width = 1280 } = {}) {
  const srv = await serve(path.join(root, 'dist')); const browser = await launch(); const out = [];
  try {
    const ctx = await deterministicContext(browser); const page = await ctx.newPage(); await page.setViewportSize({ width, height: 900 });
    await page.goto(srv.url, { waitUntil: 'load' });
    await page.waitForFunction(() => !document.querySelector('.boot') && document.querySelector('main'), null, { timeout: 30000 });
    for (const r of routes) {
      await page.evaluate((h) => { location.hash = h; }, '#' + r); await page.waitForTimeout(500);
      out.push({ route: r, ...(await page.evaluate(() => {
        const parse = (c) => { const m = c.match(/[\d.]+/g).map(Number); return { r: m[0], g: m[1], b: m[2], a: m.length > 3 ? m[3] : 1 }; };
        const lin = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
        const lum = (c) => 0.2126 * lin(c.r) + 0.7152 * lin(c.g) + 0.0722 * lin(c.b);
        const cr = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
        const bgOf = (e) => { for (let q = e.parentElement; q; q = q.parentElement) { const c = parse(getComputedStyle(q).backgroundColor); if (c.a > 0.5) return c; } return { r: 17, g: 20, b: 24, a: 1 }; };
        const low = []; let n = 0, exempt = 0;
        for (const e of document.querySelectorAll('main button, main input:not([type=range]):not([type=checkbox]):not([type=radio]), main select, main textarea')) {
          const x = e.getBoundingClientRect(); if (!x.width || !x.height) continue; n++;
          if (e.type === 'file' || (e.tagName === 'BUTTON' && e.classList.contains('w-full') && e.classList.contains('text-left'))) { exempt++; continue; }
          const cs = getComputedStyle(e), parentBg = bgOf(e), fill = parse(cs.backgroundColor), border = parse(cs.borderTopColor), bw = parseFloat(cs.borderTopWidth);
          const fillC = fill.a > 0.5 ? cr(fill, parentBg) : 1, borderC = bw > 0 && border.a > 0.3 ? cr(border, parentBg) : 1;
          if (Math.max(fillC, borderC) < 3) low.push(e.tagName.toLowerCase() + '.' + String(e.className).slice(0, 30) + ' "' + (e.textContent || e.value || e.getAttribute('aria-label') || '').trim().slice(0, 18) + '" fill ' + fillC.toFixed(2) + ' border ' + borderC.toFixed(2));
        }
        return { measured: n, exempt, low };
      })) });
    }
  } finally { await browser.close(); await srv.close(); }
  return out;
}
if (process.argv[1] === fileURLToPath(import.meta.url)) for (const r of await contrastAudit()) console.log(r.route, 'measured', r.measured, 'exempt', r.exempt, 'below 3:1', r.low.length, r.low.slice(0, 3));
