// The in-app regression runner must itself pass in full, and must not hide anything: no skipped case counted as passed, every
// case names its reference, categories that have no cases are marked as not implemented.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { runSelfTests, makeCase, CATEGORIES } from '../../src/engine/selftest.js';
import { appCases } from '../../src/tools/engine-regression-panel.js';
import { build } from '../../validation/scripts/export_reference_js.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
describe('in-app regression runner', () => {
  const r = runSelfTests(appCases());
  it('every case passes and the totals add up', () => {
    const bad = r.results.filter((x) => x.status !== 'pass').map((x) => `${x.id}: ${x.message}`);
    expect(bad).toEqual([]);
    expect(r.passed + r.failed + r.skipped).toBe(r.total); expect(r.failed).toBe(0); expect(r.skipped).toBe(0); expect(r.total).toBeGreaterThanOrEqual(30); expect(r.points).toBeGreaterThan(300);
  });
  it('each case states its reference, a tolerance and at least one compared value', () => { for (const x of r.results) { expect(x.reference, x.id).toBeTruthy(); expect(x.points, x.id).toBeGreaterThan(0); expect(Object.keys(x.tolerance).length, x.id).toBeGreaterThan(0); } });
  it('the 17 required tests R01-R17 are all present', () => { for (let i = 1; i <= 17; i++) expect(r.results.some((x) => x.id === 'R' + String(i).padStart(2, '0')), 'R' + i).toBe(true); });
  it('a category without cases is shown as not implemented, with the reason', () => { for (const c of CATEGORIES) { const n = r.results.filter((x) => x.category === c.id).length; if (!c.implemented) { expect(n, c.id).toBe(0); expect(c.why, c.id).toBeTruthy(); } else expect(n, c.id).toBeGreaterThan(0); } });
  it('the runner can fail: a wrong expected value is reported as a failure, a throwing case too, and neither is counted as passed', () => {
    const bad = runSelfTests([makeCase('Z1', 'boundary', 'x', 'deliberately wrong', 'none', { abs: 1e-9 }, () => [[1, 1.001]]), makeCase('Z2', 'boundary', 'x', 'throws', 'none', { abs: 1 }, () => { throw new Error('boom'); }), makeCase('Z3', 'boundary', 'x', 'non-finite result', 'none', { abs: 1 }, () => [[NaN, 1]])]);
    const z = (id) => bad.results.find((x) => x.id === id);
    expect(z('Z1').status).toBe('fail'); expect(z('Z2').status).toBe('fail'); expect(z('Z2').message).toMatch(/boom/); expect(z('Z3').status).toBe('fail');
    expect(bad.failed).toBe(3); expect(bad.passed).toBe(bad.total - 3);
  });
  it('src/engine/reference-data.js is current with validation/reference_cases/engine-reference.json', () => { expect(fs.readFileSync(path.join(root, 'src/engine/reference-data.js'), 'utf8')).toBe(build()); });
});
