// A name that is used but declared nowhere (usually an import that was dropped when code moved between modules) throws
// "X is not defined" only when that screen is opened, so neither the build nor an import-only test sees it. This test reads
// every module in src/ and fails on any such name. The scanner is tests/lib/undefined-names.mjs; its own cases are below, so
// a change to it that stops it finding a missing import fails here too.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { findUndefinedNames, ES_GLOBALS } from './lib/undefined-names.mjs';

// Browser globals the app uses, listed so that a typo or a forgotten import that happens to look like a global cannot hide.
// A new browser API in src/ fails this test until it is added here, which is the point.
const BROWSER_GLOBALS = new Set([
  'window', 'document', 'navigator', 'localStorage', 'performance', 'fetch', 'URL', 'Blob', 'FileReader', 'Image', 'CSS',
  'CustomEvent', 'XMLSerializer', 'IntersectionObserver', 'ResizeObserver', 'getComputedStyle', 'btoa',
  'requestAnimationFrame', 'cancelAnimationFrame', 'setTimeout', 'clearTimeout', 'setInterval', 'clearInterval',
  'AbortController', 'TextEncoder',   // BER experiment: cancel signal for the chunked runner; UTF-8 bytes for the SHA-256 in engine/hash.js
]);
const missing = (code) => findUndefinedNames(code).filter((n) => !ES_GLOBALS.has(n) && !BROWSER_GLOBALS.has(n));

const src = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../src');
const files = [];
(function walk(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else if (p.endsWith('.js')) files.push(p); } })(src);

describe('undefined names: the scanner', () => {
  it('finds a name that is used but not declared', () => {
    expect(missing('export function f() { return gone(1); }')).toEqual(['gone']);
  });
  it('finds the case that happened: one name of several imports forgotten', () => {
    expect(missing("import { NrTf, NrFm } from './notes-ui.js';\nexport const a = [NrTf, NrFm, NrDo];")).toEqual(['NrDo']);
  });
  it('finds a missing name inside closures, class methods, default values and destructuring defaults', () => {
    expect(missing('export const f = () => () => aaa;')).toEqual(['aaa']);
    expect(missing('export class A { m() { return bbb; } }')).toEqual(['bbb']);
    expect(missing('export function f(x = ccc) { return x; }')).toEqual(['ccc']);
    expect(missing('export function f({ x = ddd }) { return x; }')).toEqual(['ddd']);
    expect(missing('export const o = { [eee]: 1 };')).toEqual(['eee']);
  });
  it('does not report names that are declared', () => {
    const ok = `
      import def, { named as renamed } from './x.js';
      import * as ns from './y.js';
      export var exported = 1;
      export function early() { return later() + hoisted; }       // used before the declaration: function and var hoist
      function later() { return 1; }
      var hoisted = 2;
      export class K extends Object { static s = 1; m(p = K.s) { return [p, K, renamed, def, ns]; } }
      export function g({ a, b: [c, ...d] }, ...rest) { { var fromBlock = 1; } return [a, c, d, rest, fromBlock, arguments]; }
      export function h() { try { throw 1; } catch (err) { return err; } }
      export const named = function self() { return self; };
      export function lab() { outer: for (const i of [1]) { for (const j of [2]) { if (i < j) continue outer; break outer; } } }
      export const obj = { key: 1, shorthand: exported, method() { return this.key; } };
      export const member = obj.notAVariable;
    `;
    expect(missing(ok)).toEqual([]);
  });
  it('does not take object keys, member names, labels or export names for references', () => {
    expect(missing("export const o = { key: 1 }; export const p = o.key; export { o as keyName };")).toEqual([]);
  });
  it('reports a browser global that is not in the list, and accepts ECMAScript built-ins', () => {
    expect(missing('export const a = [Math.max(1, 2), JSON.stringify({}), new Map(), Number.isFinite(1)];')).toEqual([]);
    expect(missing('export const a = SomeNewBrowserApi.open();')).toEqual(['SomeNewBrowserApi']);
    expect(missing('export const a = process.env.X;')).toEqual(['process']);         // Node-only names are not accepted by accident
  });
});

describe('undefined names: src/', () => {
  it('scans every module', () => { expect(files.length).toBeGreaterThan(50); });
  it('no module uses a name that is declared nowhere', () => {
    const found = {};
    for (const f of files) for (const n of missing(fs.readFileSync(f, 'utf8'))) (found[n] ||= []).push(path.relative(src, f));
    expect(found, 'name -> modules that use it without declaring or importing it').toEqual({});
  });
  it('control: taking one used import out of a real module is found', () => {
    // Proves the scan above can see the failure on this code base, not only on the snippets: for the first module in which
    // removing one imported name leaves that name used, the name must be reported.
    for (const f of files) {
      const code = fs.readFileSync(f, 'utf8');
      for (const m of code.matchAll(/import \{([^}]+)\} from '[^']+';/g)) {
        for (const spec of m[1].split(',').map((s) => s.trim()).filter(Boolean)) {
          const local = spec.split(/\s+as\s+/).pop();
          const without = m[0].replace(m[1], m[1].split(',').filter((s) => s.trim() !== spec).join(','));
          if (!missing(code.replace(m[0], without)).includes(local)) continue;
          expect(missing(code)).toEqual([]);                      // and the untouched module is clean
          return;
        }
      }
    }
    throw new Error('no module has an import whose removal can be detected: the control found nothing to test');
  });
});
