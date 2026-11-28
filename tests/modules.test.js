// Structure checks: every module can be imported on its own (so nothing depends on the import order in all.js),
// and the generated icon set is complete and current.
import { describe, it, expect } from 'vitest';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as lucide from 'lucide';

const src = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../src');
const files = [];
(function walk(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else if (p.endsWith('.js') && !p.endsWith('main.js')) files.push(p); } })(src);

describe('modules', () => {
  it('there is no module that all.js does not load', () => {
    const all = fs.readFileSync(path.join(src, 'all.js'), 'utf8');
    for (const f of files) { const rel = './' + path.relative(src, f).split(path.sep).join('/'); if (rel === './all.js' || rel === './ui/icons.js') continue; expect(all.includes(`'${rel}'`) || fs.readFileSync(path.join(src, 'all.js'), 'utf8').includes(rel), rel).toBe(true); }
  });
  it('each module imports cleanly in a fresh process, in any order', () => {
    const failed = [];
    for (const f of files) { try { execFileSync(process.execPath, ['--input-type=module', '-e', `await import(${JSON.stringify('file://' + f)})`], { stdio: 'pipe', timeout: 60000 }); } catch (e) { failed.push(`${path.relative(src, f)}: ${String(e.stderr).split('\n').find((l) => /Error/.test(l)) || e.message}`); } }
    expect(failed).toEqual([]);
  }, 180000);
});

describe('icons', () => {
  it('ui/icons.js contains every Lucide icon the source names, and only real icons', () => {
    const known = new Set(Object.keys(lucide.icons)), used = new Set();
    for (const f of files) { if (f.endsWith(path.join('ui', 'icons.js'))) continue; for (const m of fs.readFileSync(f, 'utf8').matchAll(/(['"])([A-Z][A-Za-z0-9]*)\1/g)) if (known.has(m[2])) used.add(m[2]); }
    const have = fs.readFileSync(path.join(src, 'ui/icons.js'), 'utf8').match(/export const icons = \{ (.*) \}/)[1].split(', ');
    expect(have.sort()).toEqual([...used].sort());
    for (const n of have) expect(known.has(n), n).toBe(true);
  });
});
