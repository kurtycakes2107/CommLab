// Production BER engine against the independent references (validation/reference/ber/, evidence class REFERENCE_NUMERICAL) and against
// properties that need no reference at all. The tolerances are the FROZEN ones in docs/validation/VALIDATION_PLAN.md (T1 to T12).
// Only the DEVELOPMENT fixtures are used here. The held-out set is evaluated by validation/scripts/run_ber_validation.mjs, once.
//
// What this proves: that the code computes what the equations say, to the stated tolerance. It is not a comparison with a measured receiver.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as B from '../../src/engine/ber-validation.js';
import { EngineeringError } from '../../src/engine/quantity.js';
import { makeRng, normalizeSeed } from '../../src/engine/statistics.js';
import { erfc } from '../../src/engine/digital.js';

const dir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../validation/reference_cases');
const REF = JSON.parse(fs.readFileSync(path.join(dir, 'ber-reference-development.json'), 'utf8'));
const BITS = JSON.parse(fs.readFileSync(path.join(dir, 'ber-bit-fixtures-development.json'), 'utf8'));
const EPS = 2.220446049250313e-16;
const rel = (a, e) => Math.abs(a - e) / Math.abs(e);
const num = (s) => Number.parseFloat(s);

describe('BER-01: theoretical error probability against SciPy and 60-digit mpmath', () => {
  it('T1: p agrees to 1e-13 with SciPy erfc, SciPy ndtr and mpmath for all 80 grid cases and 21 extended cells', () => {
    let worst = 0;
    for (const t of REF.theory) {
      const p = B.berBpskPhase(t.ebn0_db, t.phase_deg);
      for (const e of [t.p_scipy_erfc, t.p_scipy_ndtr, t.p_mp]) { worst = Math.max(worst, Math.abs(p - e)); expect(Math.abs(p - e), `${t.id}: ${p} vs ${e}`).toBeLessThanOrEqual(1e-13); }
    }
    for (const e of REF.extended) {
      const p = B.berBpskPhase(e.ebn0_db, e.phase_deg);
      expect(Math.abs(p - e.p_mp), e.id).toBeLessThanOrEqual(1e-13); expect(Math.abs(p - e.p_scipy), e.id).toBeLessThanOrEqual(1e-13);
      expect(rel(p, e.p_mp), `${e.id} relative`).toBeLessThan(1e-12);
    }
    expect(REF.theory.length).toBe(80); expect(worst).toBeLessThan(1e-13);
  });
  it('T2: ln p is finite and within 1e-12 + 8 eps x^2 of the 60-digit value, including every case where p underflows a double', () => {
    let underflowed = 0;
    for (const t of REF.theory) {
      const ln = B.lnBerBpskPhase(t.ebn0_db, t.phase_deg), e = num(t.ln_p_mp);
      expect(Number.isFinite(ln), t.id).toBe(true);
      expect(Math.abs(ln - e), `${t.id}: ${ln} vs ${e}`).toBeLessThanOrEqual(1e-12 + 8 * EPS * t.x * t.x);
      if (t.p_underflows_in_double) { underflowed++; expect(B.berBpskPhase(t.ebn0_db, t.phase_deg), t.id).toBe(0); expect(ln).toBeLessThan(-700); }
    }
    expect(underflowed).toBeGreaterThanOrEqual(9);
  });
  it('T3 and T4: E[K] = Np and ln P(K=0) = N log1p(-p) within the frozen tolerances', () => {
    for (const t of REF.theory) {
      const lnp0 = B.lnProbZeroErrorsBpsk(t.ebn0_db, t.phase_deg, t.N), e = num(t.ln_P0_mp);
      if (!Number.isFinite(e)) { expect(lnp0, `${t.id}: 1 - p is below 1e-60`).toBeLessThan(-1e6); continue; }
      expect(Math.abs(lnp0 - e), `${t.id}: ${lnp0} vs ${e}`).toBeLessThanOrEqual((1e-12 + 8 * EPS * t.x * t.x) * Math.max(1, Math.abs(e)) + 1e-300);
    }
    // found by T3: going through a rounded p loses 1 - p when p is within 1e-8 of 1 (phase beyond 90 degrees); the complement route does not
    const t180 = REF.theory.find((x) => x.id === 'TH-12dB-180deg'), viaP = B.lnProbZeroErrors(t180.N, B.berBpskPhase(12, 180)), viaQ = B.lnProbZeroErrorsBpsk(12, 180, t180.N);
    expect(Math.abs(viaP - num(t180.ln_P0_mp)), 'the (N, p) form loses digits near p = 1').toBeGreaterThan(1e-4); expect(Math.abs(viaQ - num(t180.ln_P0_mp))).toBeLessThan(1e-6);
    for (const e of REF.extended) {
      const p = B.berBpskPhase(e.ebn0_db, e.phase_deg);
      expect(rel(B.expectedErrors(e.N, p), e.expected_errors_Np), e.id).toBeLessThan(1e-12);
      expect(rel(B.probZeroErrors(e.N, p), e.P0_mp), `${e.id} P0`).toBeLessThan(1e-9);
    }
  });
  it('R01.5: p at 10 dB and 0 degrees is 3.872e-6', () => { expect(B.berBpskPhase(10, 0)).toBeCloseTo(3.872e-6, 9); expect(rel(B.berBpskPhase(10, 0), 3.872108215522035e-06)).toBeLessThan(1e-12); });
  it('R01.3: symmetric in the sign of phi, periodic, exact at the quarter turns, monotone in phi and in Eb/N0, between 0 and 1', () => {
    for (const db of [-10, 0, 4, 8, 12]) for (const ph of [0, 15, 30, 77.7, 89]) {
      expect(B.berBpskPhase(db, -ph)).toBe(B.berBpskPhase(db, ph)); expect(B.berBpskPhase(db, ph + 360)).toBeCloseTo(B.berBpskPhase(db, ph), 13); expect(B.berBpskPhase(db, 180 - ph)).toBeCloseTo(1 - B.berBpskPhase(db, ph), 13);
      const p = B.berBpskPhase(db, ph); expect(p).toBeGreaterThan(0); expect(p).toBeLessThanOrEqual(0.5);
    }
    for (const db of [-3, 5, 12]) for (const ph of [15, 30, 89]) { expect(B.berBpskPhase(db, ph + 3600000), 'a large whole-degree angle reduces exactly').toBe(B.berBpskPhase(db, ph)); expect(B.berBpskPhase(db, ph + 360)).toBe(B.berBpskPhase(db, ph)); expect(B.berBpskPhase(db, -ph)).toBe(B.berBpskPhase(db, ph)); }
    for (const db of [-20, 0, 10, 40]) { expect(B.berBpskPhase(db, 90)).toBe(0.5); expect(B.berBpskPhase(db, 270)).toBe(0.5); expect(B.berBpskPhase(db, -90)).toBe(0.5); }
    expect(B.cosDeg(90)).toBe(0); expect(B.cosDeg(180)).toBe(-1); expect(B.cosDeg(0)).toBe(1); expect(B.cosDeg(-90)).toBe(0); expect(B.cosDeg(450)).toBe(0);
    let prev = 0;
    for (let ph = 0; ph <= 180; ph += 7.5) { const p = B.berBpskPhase(8, ph); expect(p).toBeGreaterThanOrEqual(prev); prev = p; expect(p).toBeLessThanOrEqual(1); }
    let q = 1; for (let db = -20; db <= 20; db += 1) { const p = B.berBpskPhase(db, 20); expect(p).toBeLessThan(q); q = p; }
    expect(B.berBpskPhase(10, 180)).toBeCloseTo(1 - 3.872108215522035e-06, 14); expect(B.berBpskPhase(10, 180) + B.berBpskPhase(10, 0)).toBeCloseTo(1, 15);
    expect(B.berBpskPhase(40, 180)).toBe(1);                                              // 1 - 1e-4343 is not representable; the module says so (p_rounds_to_one_in_double in the fixture)
    expect(B.lnBerBpskPhase(10, 180)).toBeLessThan(0); expect(B.lnBerBpskPhase(40, 180)).toBe(0);
  });
  it('R01.3: an effective-SNR reading: a phase offset costs 10 log10(cos^2 phi) dB in the argument of erfc', () => {
    for (const ph of [15, 30, 45]) { const eff = 10 + 10 * Math.log10(Math.cos((ph * Math.PI) / 180) ** 2); expect(B.berBpskPhase(10, ph)).toBeCloseTo(B.berBpskPhase(eff, 0), 14); }
  });
  it('conventions: sigma is the standard deviation of ONE real dimension; Es/N0 equals Eb/N0 for BPSK and exceeds it by 10 log10 k for M-ary', () => {
    expect(B.noiseSigma(0)).toBeCloseTo(Math.sqrt(0.5), 15); expect(B.noiseSigma(10)).toBeCloseTo(Math.sqrt(1 / 20), 15); expect(B.ebn0DbToGamma(10)).toBeCloseTo(10, 13);
    expect(B.esN0ToEbN0Db(10)).toBe(10); expect(B.esN0ToEbN0Db(10, 2)).toBeCloseTo(10 - 3.0102999566398, 12); expect(B.esN0ToEbN0Db(10, 4)).toBeCloseTo(10 - 6.0205999132796, 12);
  });
});

describe('BER-01: invalid input is rejected, never turned into a number (T11, R01.6)', () => {
  const rejects = (f, code) => { try { f(); } catch (e) { expect(e).toBeInstanceOf(EngineeringError); if (code) expect(e.code).toBe(code); return; } throw new Error('did not throw'); };
  it('Eb/N0 and phase: NaN, Infinity, strings with units, objects (radians as a quantity), booleans, null', () => {
    for (const bad of [NaN, Infinity, -Infinity, '10 dB', '10', null, undefined, true, {}, { value: 0.5, unit: 'rad' }, []]) { rejects(() => B.berBpskPhase(bad, 0), 'invalid-input'); rejects(() => B.berBpskPhase(10, bad), 'invalid-input'); }
  });
  it('counts and confidence: N < 1, fractional N, k > N, negative k, fractional k, confidence 0, 1, 95 (a percentage), NaN, a string', () => {
    for (const N of [0, -5, 1.5, NaN, Infinity, '100']) rejects(() => B.exactUpper(0, N, 0.95), 'invalid-count');
    rejects(() => B.exactUpper(101, 100, 0.95), 'errors-exceed-bits'); rejects(() => B.exactUpper(-1, 100, 0.95), 'invalid-count'); rejects(() => B.exactUpper(2.5, 100, 0.95), 'invalid-count');
    for (const c of [0, 1, 95, -0.5, NaN, '0.95', null]) { rejects(() => B.exactUpper(1, 100, c), 'invalid-confidence'); rejects(() => B.waldUpper(1, 100, c), 'invalid-confidence'); rejects(() => B.wilsonUpper(1, 100, c), 'invalid-confidence'); rejects(() => B.nDetect(0.1, c), 'invalid-confidence'); }
  });
  it('probabilities: p outside [0, 1], NaN; target outside (0, 1)', () => {
    for (const p of [-1e-6, 1.5, NaN, '0.1']) { rejects(() => B.nDetect(p, 0.95), 'probability-out-of-range'); rejects(() => B.expectedErrors(10, p), 'probability-out-of-range'); }
    for (const t of [0, 1, -1, 2, NaN]) rejects(() => B.nMinZeroCount(t, 0.95), 'probability-out-of-range');
  });
  it('simulator: zero bits, 1e12 bits, a non-numeric seed, supplied arrays of unequal length or with a bit that is not +-1', () => {
    rejects(() => B.simulateBlock({ ebn0Db: 10, phaseDeg: 0, N: 0, seed: 1 }), 'invalid-count'); rejects(() => B.simulateBlock({ ebn0Db: 10, phaseDeg: 0, N: 1e12, seed: 1 }), 'too-many-bits');
    rejects(() => B.simulateBlock({ ebn0Db: 10, phaseDeg: 0, N: 10, seed: 'x' }), 'invalid-input'); rejects(() => B.decideBlock({ bits: [1, -1], noise: [0], ebn0Db: 10, phaseDeg: 0 }), 'length-mismatch');
    rejects(() => B.decideBlock({ bits: [1, 0], noise: [0, 0], ebn0Db: 10, phaseDeg: 0 }), 'invalid-bit');
  });
});

describe('BER-01: the sign-decision path on supplied bits and noise (T10, R01.7)', () => {
  it('every decision and every error count of the 10 NumPy fixtures and 4 hand-made fixtures equals the reference exactly', () => {
    let n = 0;
    for (const f of BITS.fixtures) {
      const r = B.decideBlock({ bits: f.bits, noise: f.noise, ebn0Db: f.ebn0_db, phaseDeg: f.phase_deg });
      expect(Array.from(r.decisions), f.id).toEqual(f.decisions); expect(r.errors, f.id).toBe(f.errors); expect(r.decisionsEvaluated).toBe(f.symbols);
      expect(Math.abs(B.cosDeg(f.phase_deg) - f.cos_phi), `${f.id}: cos(${f.phase_deg}) differs from NumPy's by more than 1 ulp-scale`).toBeLessThanOrEqual(4.5e-16); expect(B.noiseSigma(f.ebn0_db), f.id).toBeCloseTo(f.sigma, 15); n += f.symbols;
    }
    expect(n).toBe(10 * 1000 + 4 * 8);
  });
  it('sign(0) = +1: at 90 and 270 degrees with no noise every bit of -1 is an error and every +1 is correct; at 180 degrees with no noise all are errors', () => {
    const tie = BITS.fixtures.find((f) => f.id === 'SPECIAL-tie-90'), r = B.decideBlock({ bits: tie.bits, noise: tie.noise, ebn0Db: 10, phaseDeg: 90 });
    expect(Array.from(r.decisions)).toEqual(new Array(8).fill(1)); expect(r.errors).toBe(tie.bits.filter((b) => b === -1).length);
    expect(B.decideBlock({ bits: tie.bits, noise: tie.noise, ebn0Db: 10, phaseDeg: 180 }).errors).toBe(8);
    expect(B.decideBlock({ bits: tie.bits, noise: tie.noise, ebn0Db: 10, phaseDeg: 0 }).errors).toBe(0);
  });
  it('the simulator makes the same decision as decideBlock for the same bit and noise (one expression of the rule)', () => {
    // replay: decide by hand with the simulator's rule
    const f = BITS.fixtures.find((x) => x.id === 'BIT-5'); let e = 0;
    for (let i = 0; i < f.symbols; i++) { const y = f.bits[i] * B.cosDeg(f.phase_deg) + B.noiseSigma(f.ebn0_db) * f.noise[i]; const err = f.bits[i] > 0 ? y < 0 : y >= 0; if (err) e++; }
    expect(e).toBe(f.errors);
  });
});

describe('BER-02: one-sided upper bounds (T5, T6, R02.1 to R02.3)', () => {
  it('Wald, Wilson and exact bounds agree with the references for 87 development rows; z is the one-sided quantile', () => {
    expect(B.zOneSided(0.95)).toBeCloseTo(1.6448536269514722, 13); expect(B.zOneSided(0.95)).not.toBeCloseTo(1.959963984540054, 3);
    for (const u of REF.upper_bounds) {
      const b = B.upperBounds(u.k, u.N, u.confidence);
      expect(rel(b.z, num(u.z_one_sided)), `${u.id} z`).toBeLessThan(1e-12);
      if (u.wald === 0) expect(b.wald).toBe(0); else expect(rel(b.wald, u.wald), `${u.id} Wald`).toBeLessThan(1e-12);
      expect(rel(b.wilson, u.wilson), `${u.id} Wilson`).toBeLessThan(1e-12);
      expect(rel(b.exact, u.exact), `${u.id} exact (beta) ${b.exact} vs ${u.exact}`).toBeLessThan(1e-9);
      expect(rel(b.exactByTail, u.exact), `${u.id} exact (tail) ${b.exactByTail} vs ${u.exact}`).toBeLessThan(1e-9);
      expect(rel(b.exact, b.exactByTail), `${u.id} two routes`).toBeLessThan(1e-9);
      expect(b.exact).toBeGreaterThanOrEqual(u.k / u.N); expect(b.wald).toBeLessThanOrEqual(1); expect(b.wilson).toBeLessThanOrEqual(1);
    }
    expect(REF.upper_bounds.length).toBe(87);
  });
  it('R02.2: zero errors in 100,000 decisions: exact bound 2.9957e-5 (about 3/N); the Wald bound is 0 and carries a warning', () => {
    const b = B.upperBounds(0, 100000, 0.95);
    expect(b.exact).toBeCloseTo(2.9957e-5, 9); expect(rel(b.exact, -Math.expm1(Math.log(0.05) / 100000))).toBeLessThan(1e-12); expect(b.wald).toBe(0); expect(b.wilson).toBeGreaterThan(0);
    expect(b.warnings.join(' ')).toMatch(/failure of the approximation/); expect(b.warnings.join(' ')).toMatch(/not evidence that the error probability is 0/);
  });
  it('R02.6 edges: k = N gives 1 for all three; k = N - 1; a single decision; N = 1', () => {
    expect(B.exactUpper(10, 10, 0.95)).toBe(1); expect(B.waldUpper(10, 10, 0.95)).toBe(1); expect(B.wilsonUpper(10, 10, 0.95)).toBeCloseTo(1, 15);
    expect(B.exactUpper(0, 1, 0.95)).toBeCloseTo(0.95, 14); expect(B.exactUpper(1, 1, 0.95)).toBe(1); expect(B.upperBounds(10, 10, 0.95).warnings.join(' ')).toMatch(/Every decision/);
    for (const b of [B.exactUpper(9, 10, 0.9), B.wilsonUpper(9, 10, 0.9), B.waldUpper(9, 10, 0.9)]) { expect(b).toBeGreaterThan(0.9); expect(b).toBeLessThanOrEqual(1); }
  });
  it('the exact bound covers: P(K <= k | U) = alpha at U; and the three bounds are ordered as expected away from the edge', () => {
    for (const [k, N, c] of [[1, 1000, 0.95], [35, 1e5, 0.95], [100, 1e5, 0.99], [5, 100, 0.9]]) { const u = B.exactUpper(k, N, c); expect(B.binomCdf(k, N, u)).toBeCloseTo(1 - c, 9); expect(B.binomCdfViaBeta(k, N, u)).toBeCloseTo(1 - c, 9); }
    const b = B.upperBounds(100, 1e5, 0.95); expect(b.wald).toBeLessThan(b.exact); expect(b.wilson).toBeGreaterThan(b.wald);
  });
  it('binomCdf (summed) agrees with the beta route and with exact sums at small N', () => {
    for (const [k, N, p] of [[0, 10, 0.3], [3, 10, 0.3], [9, 10, 0.3], [10, 10, 0.3], [40, 100, 0.5], [60, 100, 0.5], [7, 1e5, 1e-4], [99990, 1e5, 0.9999]]) expect(Math.abs(B.binomCdf(k, N, p) - B.binomCdfViaBeta(k, N, p)), `${k},${N},${p}`).toBeLessThan(1e-12);
    let s = 0; const c = (n, k) => { let r = 1; for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i; return r; }; for (let k = 0; k <= 3; k++) s += c(10, k) * 0.3 ** k * 0.7 ** (10 - k);
    expect(B.binomCdf(3, 10, 0.3)).toBeCloseTo(s, 14);
  });
});

describe('BER-02: exact coverage of the three one-sided bounds for the 21 extended cells (T7, T8, R02.4)', () => {
  it('coverage agrees with the 60-digit sums to 1e-9, thresholds are equal, exact coverage is at least 0.95, the mass beyond the support is reported', () => {
    for (const e of REF.extended) {
      const p = B.berBpskPhase(e.ebn0_db, e.phase_deg), c = B.coverageOfBounds(e.N, p, 0.95);
      expect(Math.abs(c.exact - e.coverage.exact), `${e.id} exact ${c.exact} vs ${e.coverage.exact}`).toBeLessThanOrEqual(1e-9);
      expect(Math.abs(c.wald - e.coverage.wald), `${e.id} Wald ${c.wald} vs ${e.coverage.wald}`).toBeLessThanOrEqual(1e-9);
      expect(Math.abs(c.wilson - e.coverage.wilson), `${e.id} Wilson`).toBeLessThanOrEqual(1e-9);
      expect(c.thresholds.exact, e.id).toBe(e.thresholds.exact_j); expect(c.thresholds.wald, e.id).toBe(e.thresholds.wald_j); expect(c.thresholds.wilson, e.id).toBe(e.thresholds.wilson_j);
      expect(c.thresholds.exactFromBetaBound, `${e.id}: the beta bound reaches p at the same count`).toBe(c.thresholds.exact);
      expect(c.exact, `${e.id} >= 0.95`).toBeGreaterThanOrEqual(0.95 - 1e-9); expect(Math.abs(c.exact - c.exactViaBeta), `${e.id} two routes`).toBeLessThanOrEqual(1e-9);
      expect(c.massBeyond, e.id).toBeLessThan(1e-12);
    }
  });
  it('the manuscript\'s qualitative findings: Wald undercovers badly near the zero boundary, Wilson dips below 95 % in some cells, exact never does', () => {
    const cov = Object.fromEntries(REF.extended.map((e) => [e.id, B.coverageOfBounds(e.N, B.berBpskPhase(e.ebn0_db, e.phase_deg), 0.95)]));
    expect(cov['EXT-12dB-0deg'].wald).toBeLessThan(0.001); expect(cov['EXT-11dB-0deg'].wald).toBeLessThan(0.03); expect(cov['EXT-10dB-0deg'].wald).toBeLessThan(0.33);
    expect(cov['EXT-8dB-15deg'].wilson).toBeLessThan(0.95); expect(Math.min(...Object.values(cov).map((c) => c.wilson))).toBeGreaterThan(0.94);
    for (const c of Object.values(cov)) expect(c.exact).toBeGreaterThanOrEqual(0.95 - 1e-9);
  });
  it('R02.6 edges: p = 0 covers always; p = 1 covers only where U(N) = 1; a tiny N', () => {
    const z = B.coverageOfBounds(1000, 0, 0.95); expect(z.exact).toBe(1); expect(z.wald).toBe(1); expect(z.wilson).toBe(1);
    const o = B.coverageOfBounds(1000, 1, 0.95); expect(o.exact).toBe(1); expect(o.wald).toBe(1); expect(o.wilson).toBeCloseTo(1, 14);
    const t = B.coverageOfBounds(3, 0.5, 0.95); expect(t.exact).toBeGreaterThanOrEqual(0.95); expect(t.massBeyond).toBeLessThan(1e-12);
    const sum = B.binomPmfSeries(1000, 0.3); expect(Array.from(sum.pmf).reduce((a, b) => a + b, 0) + sum.massBeyond).toBeCloseTo(1, 14);
  });
});

describe('BER-02: design sample sizes (T9, R02.5)', () => {
  it('N_detect equals the reference integer for the 21 cells, and its neighbours satisfy / violate P(at least one error) >= 95 %', () => {
    for (const e of REF.extended) {
      const p = B.berBpskPhase(e.ebn0_db, e.phase_deg), d = B.nDetect(p, 0.95);
      expect(d.n, e.id).toBe(e.n_detect); expect(d.ambiguous, e.id).toBe(false); expect(d.feasible).toBe(true);
      expect(1 - Math.pow(1 - p, d.n), `${e.id} at n`).toBeGreaterThanOrEqual(0.95 - 1e-9); if (d.n > 1) expect(1 - Math.pow(1 - p, d.n - 1), `${e.id} at n-1`).toBeLessThan(0.95 + 1e-9);
    }
  });
  it('N_min for a zero-count 95 % upper bound of 1e-5 is 299,572, and the bound is below 1e-5 at 299,572 and above it at 299,571', () => {
    const m = B.nMinZeroCount(1e-5, 0.95); expect(m.n).toBe(299572); expect(m.upperBoundAtN).toBeLessThanOrEqual(1e-5); expect(m.upperBoundAtNMinus1).toBeGreaterThan(1e-5); expect(m.ambiguous).toBe(false);
    expect(B.exactUpper(0, 299572, 0.95)).toBeLessThanOrEqual(1e-5); expect(B.exactUpper(0, 299571, 0.95)).toBeGreaterThan(1e-5);
    for (const r of REF.sizing.min_n_zero_count) expect(B.nMinZeroCount(r.target, r.confidence).n, `${r.target} @ ${r.confidence}`).toBe(r.n_min);
    for (const r of REF.sizing.detect) {
      const d = B.nDetect(r.p, r.confidence);
      if (r.infeasible) expect(d.feasible).toBe(false); else expect(d.n, `${r.p} @ ${r.confidence}`).toBe(r.n_detect);
      if (r.exact_tie) expect(d.ambiguous, `${r.p} @ ${r.confidence} is an exact tie (alpha = 1 - p) and must be flagged`).toBe(true);
    }
    expect(REF.sizing.detect.filter((r) => r.exact_tie).length).toBe(2);                    // found by this test: the generator had turned these ties into misses (see the report)
  });
  it('N_min and N_detect are the same formula answering different questions; both are distinct from the approximate planning bound', () => {
    expect(B.nMinZeroCount(1e-5, 0.95).n).toBe(B.nDetect(1e-5, 0.95).n);
    expect(B.nPlanningHalfWidth(0.01)).toBe(9604);                                          // z^2/(4 eps^2) for z = 1.96, eps = 0.01
  });
  it('R02.6 edges: p = 0 is infeasible, p = 1 needs 1, p = 1/2 at 50 % confidence is exactly 1 (flagged ambiguous), tiny p is large but finite', () => {
    expect(B.nDetect(0, 0.95)).toMatchObject({ n: Infinity, feasible: false }); expect(B.nDetect(1, 0.95).n).toBe(1);
    const half = B.nDetect(0.5, 0.5); expect(half.n).toBe(1); expect(half.ambiguous).toBe(true);
    const tiny = B.nDetect(1e-12, 0.95); expect(tiny.n).toBe(Math.ceil(Math.log(0.05) / Math.log1p(-1e-12))); expect(Number.isFinite(tiny.n)).toBe(true);
  });
});

describe('BER-03: the seeded bit-level simulator (R03.3, R01.10)', () => {
  it('T12: the same seed gives the same count; a different seed or block gives a different one; chunk size makes no difference', () => {
    const a = B.simulateBlock({ ebn0Db: 4, phaseDeg: 0, N: 200000, seed: 11, block: 0 }), b = B.simulateBlock({ ebn0Db: 4, phaseDeg: 0, N: 200000, seed: 11, block: 0 });
    expect(a).toEqual(b); expect(B.simulateBlock({ ebn0Db: 4, phaseDeg: 0, N: 200000, seed: 12, block: 0 }).errors).not.toBe(a.errors); expect(B.simulateBlock({ ebn0Db: 4, phaseDeg: 0, N: 200000, seed: 11, block: 1 }).errors).not.toBe(a.errors);
    for (const chunk of [1, 7, 1000, 65536, 200000]) { const s = B.createBlockSimulator({ ebn0Db: 4, phaseDeg: 0, N: 200000, seed: 11, block: 0 }); while (!s.finished) s.step(chunk); expect(s.snapshot().errors, `chunk ${chunk}`).toBe(a.errors); }
    expect(B.simulateBlock({ ebn0Db: 4, phaseDeg: 0, N: 1000, seed: 11 + 2 ** 32 }).errors).not.toBe(undefined);        // seeds above 2^32 are accepted (the stream hash takes 64 bits)
  });
  it('a count from many decisions is consistent with the theory (5 sigma), at three phase offsets', () => {
    for (const [db, ph] of [[2, 0], [6, 30], [4, 60]]) { const N = 2e6, p = B.berBpskPhase(db, ph), r = B.simulateBlock({ ebn0Db: db, phaseDeg: ph, N, seed: 5 }); expect(Math.abs(r.errors - N * p) / Math.sqrt(N * p * (1 - p)), `${db} dB ${ph} deg`).toBeLessThan(5); }
  });
  it('R01.10: streams of neighbouring blocks share no 32-bit words; the old mulberry32 hazard is real and is demonstrated, not hidden', () => {
    const take = (seed, block, tag, n) => { const g = B.makeStream(seed, block, tag), s = new Set(); for (let i = 0; i < n; i++) s.add(g()); return s; };
    const a = take(1, 0, 1, 300000), b = take(1, 1, 1, 300000), c = take(1, 0, 2, 300000); let shared = 0; for (const v of b) if (a.has(v)) shared++; for (const v of c) if (a.has(v)) shared++;
    expect(shared, 'words shared by independent streams (about 40 are expected by chance among 32-bit values)').toBeLessThan(120);
    // mulberry32: seed s and seed s + m*0x6D2B79F5 (mod 2^32) are the SAME sequence m draws apart
    const m = 5, s2 = (normalizeSeed(1) + m * 0x6D2B79F5) >>> 0, g1 = makeRng(1), g2 = makeRng(s2); const seq1 = []; for (let i = 0; i < 20; i++) seq1.push(g1()); const seq2 = []; for (let i = 0; i < 15; i++) seq2.push(g2());
    expect(seq2).toEqual(seq1.slice(m, m + 15));
    // the stream words are not shifted copies of each other for a range of start offsets
    const ga = B.makeStream(7, 0, 1), gb = B.makeStream(7, 1, 1), wa = [], wb = []; for (let i = 0; i < 64; i++) { wa.push(ga()); wb.push(gb()); }
    for (let off = -20; off <= 20; off++) { let eq = 0; for (let i = 0; i < 40; i++) if (wa[i + 20] === wb[i + 20 + off]) eq++; expect(eq, `offset ${off}`).toBeLessThan(2); }
  });
  it('uniform53 stays inside (0, 1]; the Gaussian generator has mean 0, variance 1 and the right tail beyond 4 sigma', () => {
    const g = B.makeStream(3, 0, 9); let lo = 1, hi = 0; for (let i = 0; i < 100000; i++) { const u = B.uniform53(g); lo = Math.min(lo, u); hi = Math.max(hi, u); } expect(lo).toBeGreaterThan(0); expect(hi).toBeLessThanOrEqual(1);
    const nrm = B.makeNormal(B.makeStream(3, 0, 8)); let s = 0, s2 = 0, tail = 0; const n = 2e6; for (let i = 0; i < n; i++) { const z = nrm(); s += z; s2 += z * z; if (z > 4) tail++; }
    expect(Math.abs(s / n)).toBeLessThan(5 / Math.sqrt(n)); expect(Math.abs(s2 / n - 1)).toBeLessThan(5 * Math.sqrt(2 / n)); expect(Math.abs(tail - n * 3.167124183311992e-5)).toBeLessThan(5 * Math.sqrt(n * 3.167124183311992e-5));
  });
  it('runBlocks keeps every block (including empty ones), counts every decision, gives block seeds independent of the number of blocks', async () => {
    const yieldFn = () => Promise.resolve(), run = await B.runBlocks({ ebn0Db: 12, phaseDeg: 0, N: 100000, blocks: 8, seed: 20270100, yieldFn });
    expect(run.status).toBe('complete'); expect(run.blocks.length).toBe(8); expect(run.decisionsEvaluated).toBe(800000); expect(run.errors).toBe(run.blocks.reduce((s, b) => s + b.errors, 0));
    expect(run.blocks.every((b) => b.decisionsEvaluated === 100000 && b.complete)).toBe(true); expect(run.blocks.some((b) => b.empty)).toBe(true);                    // at 12 dB nearly every block is empty, and it is kept
    const again = await B.runBlocks({ ebn0Db: 12, phaseDeg: 0, N: 100000, blocks: 3, seed: 20270100, yieldFn }); expect(again.blocks).toEqual(run.blocks.slice(0, 3));
    const s = B.summariseRun(run, 0.95); expect(s.emptyBlocks).toBe(run.blocks.filter((b) => b.errors === 0).length); expect(s.pooledBounds.exact).toBeGreaterThan(0); expect(s.perBlockBounds.length).toBe(8);
  });
  it('an unseeded run draws a seed and returns it; running again with that seed repeats the counts', async () => {
    const yieldFn = () => Promise.resolve(), a = await B.runBlocks({ ebn0Db: 6, phaseDeg: 0, N: 20000, blocks: 4, yieldFn });
    expect(a.seedSource).toBe('generated'); expect(Number.isSafeInteger(a.seed)).toBe(true);
    const b = await B.runBlocks({ ebn0Db: 6, phaseDeg: 0, N: 20000, blocks: 4, seed: a.seed, yieldFn }); expect(b.seedSource).toBe('given'); expect(b.blocks).toEqual(a.blocks);
  });
  it('cancelling stops between chunks: the finished blocks are kept, the interrupted one is labelled and NOT counted, the totals are exact', async () => {
    const ac = new AbortController(); let calls = 0; const yieldFn = () => { if (++calls === 25) ac.abort(); return Promise.resolve(); };
    const run = await B.runBlocks({ ebn0Db: 6, phaseDeg: 0, N: 10000, blocks: 100, seed: 3, chunk: 4000, signal: ac.signal, yieldFn, onProgress: () => {} });
    expect(run.status).toBe('cancelled'); expect(run.blocks.length).toBe(Math.floor(24 / 3)); expect(run.cancelledBlock.complete).toBe(false); expect(run.cancelledBlock.decisionsEvaluated).toBeLessThan(10000);
    expect(run.decisionsEvaluated).toBe(run.blocks.length * 10000); expect(run.blocks.every((b) => b.complete)).toBe(true);
  });
  it('onProgress reports real counts: the decisions done at each report equal blocks done x N', async () => {
    const seen = []; await B.runBlocks({ ebn0Db: 6, phaseDeg: 0, N: 5000, blocks: 5, seed: 1, yieldFn: () => Promise.resolve(), onProgress: (p) => seen.push(p) });
    expect(seen.map((p) => p.decisionsDone)).toEqual([5000, 10000, 15000, 20000, 25000]); expect(seen.map((p) => p.blocksDone)).toEqual([1, 2, 3, 4, 5]);
  });
});

describe('BER-01 / BER-02: the aggregate binomial adapter is a separate experiment', () => {
  it('its empty fraction agrees with P(K=0) within the manuscript\'s 0.006 at 10 dB, and it labels itself as not bit-level', () => {
    const p = B.berBpskPhase(10, 0), r = B.runBinomialAdapter({ N: 100000, p, draws: 100000, seed: 2027 });
    expect(Math.abs(r.emptyFraction - B.probZeroErrors(100000, p))).toBeLessThan(0.006); expect(r.evidence).toMatch(/not a bit-level/); expect(r.massBeyond).toBeLessThan(1e-12);
  });
  it('its draws follow the binomial distribution (chi-square on a small case at the 0.1 % level)', () => {
    const N = 20, p = 0.3, draws = 100000, smp = B.makeBinomialSampler(N, p), g = B.makeStream(4, 0, 3), obs = new Array(N + 1).fill(0);
    for (let i = 0; i < draws; i++) obs[smp.draw(B.uniform53(g))]++;
    const { pmf } = B.binomPmfSeries(N, p); let chi = 0, df = -1; for (let k = 0; k <= N; k++) { const e = draws * pmf[k]; if (e >= 5) { chi += ((obs[k] - e) ** 2) / e; df++; } }
    expect(chi).toBeLessThan(df + 6 * Math.sqrt(2 * df) + 10);                            // far above the 99.9 % point of chi-square(df); a wrong sampler gives hundreds
  });
});

describe('BER-02: negative controls. Each wrong implementation must be caught by the comparison that the correct one passes (R02.8)', () => {
  const caught = (wrong, ref, tol) => Math.abs(wrong - ref) > tol;
  it('a 3 dB noise-scaling error moves p far outside the 1e-13 tolerance in every one of the 21 cells', () => {
    for (const e of REF.extended) expect(caught(B.berBpskPhase(e.ebn0_db - 3, e.phase_deg), e.p_mp, 1e-13) || e.p_mp < 1e-13, e.id).toBe(true);
    expect(rel(B.berBpskPhase(10 - 3.0103, 0), 3.872108215522035e-06)).toBeGreaterThan(100);
  });
  it('a wrong phase factor (cos^2 for cos, or sin for cos) is caught in every cell with a phase offset', () => {
    for (const e of REF.extended.filter((x) => x.phase_deg > 0)) {
      const g = Math.pow(10, e.ebn0_db / 10), ph = (e.phase_deg * Math.PI) / 180, wrongCos2 = 0.5 * erfc(Math.sqrt(g) * Math.cos(ph) ** 2), wrongSin = 0.5 * erfc(Math.sqrt(g) * Math.sin(ph));
      expect(rel(wrongCos2, e.p_mp), `${e.id} cos^2`).toBeGreaterThan(0.01); expect(rel(wrongSin, e.p_mp), `${e.id} sin`).toBeGreaterThan(0.01);
    }
  });
  it('a zero count used as an exact BER of 0 contradicts the positive theoretical p; the exact bound does not', () => {
    for (const s of REF.stress) { expect(s.p_mp).toBeGreaterThan(0); expect(B.exactUpper(s.observed_errors, s.N, 0.95)).toBeGreaterThan(s.p_mp); expect(B.exactUpper(0, s.N, 0.95)).toBeGreaterThan(0); expect(B.waldUpper(0, s.N, 0.95)).toBe(0); }
  });
  it('z = 1.96 (a two-sided value) instead of the one-sided 1.645 changes the Wald and Wilson bounds by far more than the tolerance', () => {
    const z2 = 1.959963984540054, z1 = B.zOneSided(0.95), u = 35 / 1e5, wrong = u + z2 * Math.sqrt((u * (1 - u)) / 1e5), right = B.waldUpper(35, 1e5, 0.95);
    expect(rel(wrong, right)).toBeGreaterThan(1e-3); expect(z2 - z1).toBeGreaterThan(0.3);
  });
  it('omitting the empty blocks inflates the apparent BER: the mean over non-empty blocks differs from the pooled BER wherever an empty block exists', () => {
    const blocks = [0, 0, 3, 0, 1, 0, 0, 2], pooled = blocks.reduce((a, b) => a + b, 0) / (blocks.length * 1e5), nonEmpty = blocks.filter((k) => k > 0), omitted = nonEmpty.reduce((a, b) => a + b, 0) / (nonEmpty.length * 1e5);
    expect(omitted / pooled).toBeCloseTo(blocks.length / nonEmpty.length, 12); expect(omitted).toBeGreaterThan(2 * pooled);
  });
  it('R02.7: duplicating a block (or errors that arrive in bursts) makes the margin of the iid bound above k/N sqrt(copies) or more too small; the example says so and no valid interval is claimed', () => {
    const e = B.burstySequenceExample({ N: 100000, errors: 10, duplicates: 10 });
    expect(e.marginRatio).toBeGreaterThan(2.5); expect(e.marginRatio).toBeLessThan(4.5); expect(e.boundRatio).toBeGreaterThan(1.2); expect(e.meaning).toMatch(/no longer holds/); expect(e.inflatedN).toBe(1e6);
  });
});

describe('Gaps found by fault injection (docs/validation/VALIDATION_PLAN.md change log): checks added after three mutants survived', () => {
  it('lnProbZeroErrors(N, p), called with p alone, agrees with the 60-digit ln P(K=0) wherever p is below 1/2 (T3); log(1 - p) would lose p below 1e-8', () => {
    let n = 0;
    for (const t of REF.theory) {
      if (!(t.p_mp > 0 && t.p_mp < 0.5)) continue;
      const x2 = t.x * t.x, ref = num(t.ln_P0_mp), got = B.lnProbZeroErrors(t.N, t.p_mp);
      expect(Math.abs(got - ref), `${t.id}`).toBeLessThanOrEqual((1e-12 + 8 * EPS * x2) * Math.max(1, Math.abs(ref))); n++;
    }
    expect(n).toBeGreaterThan(40);
    // direct property at a tiny p: ln(1 - p) = -p - p^2/2 - ..., with p = 1e-12 the naive log(1 - p) is wrong in the fifth digit
    expect(Math.abs(B.lnProbZeroErrors(100000, 1e-12) / (-1e-7) - 1)).toBeLessThan(1e-11);
  });
  it('runBlocks records the seed it was given, tags it as given, and a different seed gives different counts', async () => {
    const f = (seed) => B.runBlocks({ ebn0Db: 6, phaseDeg: 0, N: 20000, blocks: 3, seed, yieldFn: () => Promise.resolve() });
    const a = await f(111), b = await f(112), a2 = await f(111);
    expect(a.seed).toBe(111); expect(a.seedSource).toBe('given'); expect(b.seed).toBe(112);
    expect(a.blocks.map((x) => x.errors)).toEqual(a2.blocks.map((x) => x.errors));
    expect(a.blocks.map((x) => x.errors)).not.toEqual(b.blocks.map((x) => x.errors));
  });
  it('regression anchors: three fixed seeds reproduce these exact per-block counts. These values were produced by this implementation, so they guard against an unintended change of the random streams; they are NOT independent evidence of correctness (the statistical tests are)', async () => {
    const run = (db, ph, seed) => B.runBlocks({ ebn0Db: db, phaseDeg: ph, N: 200000, blocks: 4, seed, yieldFn: () => Promise.resolve() });
    expect((await run(6, 0, 111)).blocks.map((b) => b.errors)).toEqual([491, 451, 498, 475]);
    expect((await run(8, 30, 222)).blocks.map((b) => b.errors)).toEqual([206, 200, 208, 212]);
    expect((await run(10, 15, 333)).blocks.map((b) => b.errors)).toEqual([1, 3, 4, 0]);
  });
  it('runBlocks warns when the error probability is below what the Gaussian generator can produce (1e-17), and does not otherwise', async () => {
    const hot = await B.runBlocks({ ebn0Db: 8, phaseDeg: 0, N: 1000, blocks: 1, seed: 1, yieldFn: () => Promise.resolve() }), cold = await B.runBlocks({ ebn0Db: 26, phaseDeg: 0, N: 1000, blocks: 1, seed: 1, yieldFn: () => Promise.resolve() });
    expect(hot.warnings).toEqual([]); expect(cold.warnings.length).toBe(1); expect(cold.warnings[0]).toMatch(/8\.57 standard deviations/); expect(cold.errors).toBe(0);
    expect(B.simulabilityWarning(12, 0)).toBe(null); expect(B.simulabilityWarning(200, 0)).toMatch(/below 1e-300/);
  });
});
