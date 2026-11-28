// Launches Chromium for the browser tests. Playwright finds its own browser (PLAYWRIGHT_BROWSERS_PATH or the
// default cache); set CHROMIUM_PATH to use a specific executable.
import { chromium } from 'playwright';

export async function launch() {
  return chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
}

// Block the third-party hosts the app may still reference, so that tests never depend on the network, and make the
// page deterministic: seeded Math.random and a frozen clock. With { manualTime: true } timers and animation frames
// never fire by themselves; the test advances them with window.__advance() so results do not depend on machine speed.
export async function deterministicContext(browser, { manualTime = false, ...opts } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 900 }, ...opts });
  await ctx.route(/cdn\.tailwindcss\.com|fonts\.googleapis\.com|fonts\.gstatic\.com/, (r) => r.abort());
  await ctx.addInitScript((manual) => {
    let seed = 20251128;
    Math.random = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
    Date.now = () => 1700000000000;                 // frozen clock: every read returns the same instant
    window.print = () => {}; window.open = () => null;
    if (!manual) return;
    const intervals = new Map(); let nextId = 1; const frames = []; let now = 0;
    window.setInterval = (f, ms, ...a) => { intervals.set(nextId, { f, a }); return nextId++; };
    window.clearInterval = (id) => { intervals.delete(id); };
    window.requestAnimationFrame = (f) => { frames.push(f); return frames.length; };
    window.cancelAnimationFrame = () => {};
    performance.now = () => now;
    // one "tick": every interval fires once, then every queued animation frame runs once, 16.7 ms later
    window.__advance = () => { now += 16.7; for (const { f, a } of [...intervals.values()]) f(...a); const q = frames.splice(0); q.forEach((f) => f(now)); };
  }, manualTime);
  return ctx;
}
