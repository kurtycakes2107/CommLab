// Comparison helpers for the engine tests. Every call states its tolerance and the reason is in the test next to it.
import { expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const REF = JSON.parse(fs.readFileSync(path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../validation/reference_cases/engine-reference.json'), 'utf8'));

/** |a - e| <= abs  OR  |a - e| <= rel |e|.  Infinity matches only Infinity of the same sign. */
export function near(actual, expected, { abs = 0, rel = 0 } = {}, label = '') {
  if (expected === Infinity || expected === -Infinity) { expect(actual, label).toBe(expected); return; }
  const d = Math.abs(actual - expected);
  const ok = Number.isFinite(actual) && (d <= abs || d <= rel * Math.abs(expected));
  expect(ok, `${label} expected ${expected} got ${actual} (diff ${d}, abs ${abs}, rel ${rel})`).toBe(true);
}
