import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { compareWithReference } from '../../src/engine/ber-reference-check.js';
import { BER_REFERENCE } from '../../src/engine/ber-reference-data.js';

const dir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../validation/reference_cases');
describe('in-page reference comparison', () => {
  it('every compact reference value agrees with the application under the frozen tolerances, and the group counts add up', () => {
    const r = compareWithReference();
    expect(r.failed, JSON.stringify(r.rows.filter((x) => !x.ok).slice(0, 3))).toBe(0); expect(r.total).toBe(21 * 9 + 12 * 3 + 6); expect(r.passed).toBe(r.total);
    expect(Object.values(r.groups).reduce((s, g) => s + g.total, 0)).toBe(r.total); expect(Object.values(r.groups).every((g) => g.maxRatio < 1)).toBe(true);
  });
  it('the shipped compact data are an exact copy of the development fixtures (digest recorded, values equal)', () => {
    const raw = fs.readFileSync(path.join(dir, 'ber-reference-development.json')), full = JSON.parse(raw.toString('utf8'));
    expect(BER_REFERENCE.provenance.source_sha256).toBe(require('node:crypto').createHash('sha256').update(raw).digest('hex'));
    full.extended.forEach((e, i) => { expect(BER_REFERENCE.extended[i].p).toBe(e.p_mp); expect(BER_REFERENCE.extended[i].coverage.wald).toBe(e.coverage.wald); expect(BER_REFERENCE.extended[i].nDetect).toBe(e.n_detect); });
    expect(BER_REFERENCE.provenance.evidence_class).toBe('REFERENCE_NUMERICAL');
  });
  it('a deliberately wrong reference value is reported as a failure, not absorbed by a tolerance', () => {
    const bad = JSON.parse(JSON.stringify(BER_REFERENCE)); bad.extended[3].p *= 1.0001; bad.extended[5].nDetect += 1; bad.upperBounds[2].exact *= 1 + 1e-6;
    const r = compareWithReference(bad); expect(r.failed).toBe(3);
  });
});
