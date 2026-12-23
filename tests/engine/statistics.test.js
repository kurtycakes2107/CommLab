// P1-5: src/engine/statistics.js (seeded generator, exact and approximate intervals, Student t, Monte Carlo BPSK) and the Digital Lab calling it.
//
// 1. Closed-form values that can be written by hand (a Cauchy quantile, I_x(a, 1) = x^a, the zero-error interval, a five-number sample).
// 2. Refusals: counts, probabilities, seeds, sizes.
// 3. tests/fixtures/legacy-montecarlo.json holds what the Digital Lab's own functions returned BEFORE they called the engine (captured by
//    tests/engine/legacy-capture-mc.mjs). The generator and the simulation must still return the same numbers for the same seed.
// 4. Statistical behaviour over MANY seeds, so that no verdict rests on one lucky seed, and checks that the in-app statistical cases can fail.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import '../../src/all.js';
import { DG } from '../../src/digital/digital-lab.js';
import { makeRng, normalizeSeed, gaussian, betaIncReg, clopperPearson, wilsonInterval, studentTQuantile, meanInterval, simulateBpskBer, bitsForErrors, MAX_SIMULATED_BITS } from '../../src/engine/statistics.js';
import { berAwgn, berUpperBound, qfunc } from '../../src/engine/digital.js';
import { lgam, lbeta } from '../../src/engine/special.js';
import { EngineeringError } from '../../src/engine/quantity.js';
import { REFERENCE as R } from '../../src/engine/reference-data.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const FULL = JSON.parse(fs.readFileSync(path.join(root, 'validation/reference_cases/engine-reference.json'), 'utf8'));   // includes the large-count and ln-beta references the in-app suite does not carry
const legacy = JSON.parse(fs.readFileSync(path.join(root, 'tests/fixtures/legacy-montecarlo.json'), 'utf8')).cases;
const refuses = (f, code) => { try { f(); } catch (e) { expect(e).toBeInstanceOf(EngineeringError); if (code) expect(e.code).toBe(code); return; } throw new Error('did not throw'); };

describe('incomplete beta function', () => {
  it('has the closed forms I_x(1,1) = x, I_x(a,1) = x^a and I_x(1,b) = 1 - (1-x)^b', () => {
    for (const x of [0.001, 0.2, 0.5, 0.9, 0.999]) {
      expect(betaIncReg(x, 1, 1)).toBeCloseTo(x, 14);
      expect(betaIncReg(x, 3, 1)).toBeCloseTo(Math.pow(x, 3), 14);
      expect(betaIncReg(x, 1, 4)).toBeCloseTo(1 - Math.pow(1 - x, 4), 14);
    }
  });
  it('satisfies the symmetry I_x(a, b) = 1 - I_(1-x)(b, a) and equals 0 and 1 at the ends', () => {
    for (const [x, a, b] of [[0.2, 2, 7], [0.7, 0.5, 3], [0.45, 30, 30], [0.01, 4, 400]]) expect(betaIncReg(x, a, b) + betaIncReg(1 - x, b, a)).toBeCloseTo(1, 13);
    expect(betaIncReg(0, 2, 3)).toBe(0); expect(betaIncReg(1, 2, 3)).toBe(1);
  });
  it('refuses a non-positive shape and an argument outside [0, 1]', () => { refuses(() => betaIncReg(0.5, 0, 1)); refuses(() => betaIncReg(0.5, 1, -1)); refuses(() => betaIncReg(1.1, 1, 1), 'probability-out-of-range'); refuses(() => betaIncReg(NaN, 1, 1)); });
});

describe('Clopper-Pearson and Wilson intervals', () => {
  it('zero errors: lower 0 and upper 1 - (alpha/2)^(1/n), written out by hand', () => {
    for (const n of [10, 100, 1e6]) { const c = clopperPearson(0, n); expect(c.lower).toBe(0); expect(c.upper).toBeCloseTo(1 - Math.pow(0.025, 1 / n), 12); }
    expect(clopperPearson(0, 100).upper).toBeCloseTo(0.036216692645, 11);                     // textbook: 3.62 % for 0 of 100 at 95 %
  });
  it('all errors: upper 1 and lower (alpha/2)^(1/n); 1 error in 2 trials is symmetric about 1/2', () => {
    expect(clopperPearson(100, 100).upper).toBe(1); expect(clopperPearson(100, 100).lower).toBeCloseTo(Math.pow(0.025, 1 / 100), 12);
    const c = clopperPearson(1, 2); expect(c.lower + c.upper).toBeCloseTo(1, 13);
  });
  it('contains the observed fraction, narrows as n grows, widens with confidence, and is never narrower than Wilson at the same counts by more than rounding', () => {
    for (const [k, n] of [[1, 10], [5, 100], [50, 1000], [500, 10000]]) {
      const c = clopperPearson(k, n, 0.95), c99 = clopperPearson(k, n, 0.99), w = wilsonInterval(k, n, 0.95);
      expect(c.lower).toBeLessThanOrEqual(k / n); expect(c.upper).toBeGreaterThanOrEqual(k / n);
      expect(c99.upper - c99.lower).toBeGreaterThan(c.upper - c.lower);
      expect(c.upper - c.lower).toBeGreaterThanOrEqual(w.upper - w.lower - 1e-12);
    }
    const w1 = clopperPearson(10, 100), w2 = clopperPearson(100, 1000); expect(w2.upper - w2.lower).toBeLessThan(w1.upper - w1.lower);
  });
  it('Wilson with zero errors has lower 0 and a positive upper limit, and uses the exact z (not 1.96)', () => {
    const w = wilsonInterval(0, 1000); expect(w.lower).toBeLessThan(1e-15); expect(w.upper).toBeCloseTo(1.959963984540054 ** 2 / (1000 + 1.959963984540054 ** 2), 12);
  });
  it('refuses impossible counts and confidences', () => {
    refuses(() => clopperPearson(5, 3), 'errors-exceed-bits'); refuses(() => clopperPearson(-1, 3)); refuses(() => clopperPearson(1.5, 3), 'non-integer-count'); refuses(() => clopperPearson(1, 0));
    refuses(() => clopperPearson(1, 10, 1), 'invalid-confidence'); refuses(() => clopperPearson(1, 10, 0)); refuses(() => wilsonInterval(1, 10, 1.2)); refuses(() => wilsonInterval(NaN, 10));
  });
  it('against scipy: the exact interval to 1e-9 relative (n up to 1e7) and the Wilson interval to 1e-9', () => {
    for (const r of R.binom_interval) { const c = clopperPearson(r.errors, r.bits, r.confidence); for (const [a, e] of [[c.lower, r.lower], [c.upper, r.upper]]) expect(Math.abs(a - e) <= 1e-9 * Math.abs(e) + 1e-300, `${r.errors}/${r.bits}`).toBe(true); }
    for (const r of R.wilson_interval) { const c = wilsonInterval(r.errors, r.bits, r.confidence); for (const [a, e] of [[c.lower, r.lower], [c.upper, r.upper]]) expect(Math.abs(a - e) <= 1e-12 + 1e-9 * Math.abs(e), `${r.errors}/${r.bits}`).toBe(true); }
  });
  it('large counts, against scipy (and mpmath for zero errors): lower limits and zero errors to 1e-12; upper limits to 1e-9 at n = 10^8 and to 2e-6 at 10^10 to 10^12, where the upper limit is the least accurate (1 - x in a double)', () => {
    for (const r of FULL.binom_interval_large) {
      const c = clopperPearson(r.errors, r.bits, r.confidence), t = `${r.errors}/${r.bits}`;
      if (r.lower > 0) expect(Math.abs(c.lower / r.lower - 1), t + ' lower').toBeLessThan(1e-12); else expect(c.lower, t).toBe(0);
      expect(Math.abs(c.upper / r.upper - 1), t + ' upper').toBeLessThan(r.errors === 0 ? 1e-12 : r.bits <= 1e8 ? 1e-9 : 2e-6);
    }
  });
  it('berUpperBound (the one-sided limit used by the Bench) agrees with scipy to 1e-7 for all seven reference rows, including 5 errors in 10^9 bits that it got only to 3e-7 before', () => {
    for (const r of R.ber_upper_bound) expect(Math.abs(berUpperBound(r.errors, r.bits, r.confidence) / r.bound - 1), `${r.errors}/${r.bits}`).toBeLessThan(1e-7);
  });
});

describe('log-beta function', () => {
  it('agrees with ln Gamma(a) + ln Gamma(b) - ln Gamma(a + b) at 50 digits (mpmath) to rounding, from 0.5 to 10^12', () => {
    for (const r of FULL.lbeta) expect(Math.abs(lbeta(r.a, r.b) - r.value), `${r.a}, ${r.b}`).toBeLessThanOrEqual(Math.max(1e-14, 4e-16 * Math.abs(r.value)));
  });
  it('is symmetric, continuous across the switch at 10, and the plain subtraction of log-gamma values is NOT good enough at large arguments (which is why it exists)', () => {
    expect(lbeta(3, 50)).toBe(lbeta(50, 3));
    for (const q of [12, 400, 1e7]) expect(Math.abs(lbeta(9.999999, q) - lbeta(10.000001, q))).toBeLessThan(2.1e-6 * (Math.log(q) + 2));
    const ref = FULL.lbeta.find((r) => r.a === 50 && r.b === 1e12), naive = lgam(50) + lgam(1e12) - lgam(1e12 + 50);
    expect(Math.abs(naive - ref.value)).toBeGreaterThan(1e-5); expect(Math.abs(lbeta(50, 1e12) - ref.value)).toBeLessThan(1e-13);
  });
});

describe('Student t', () => {
  it('has the closed forms for 1 degree of freedom (Cauchy, tan(pi (p - 1/2))) and 2 degrees ((2p - 1)/sqrt(2p(1-p)))', () => {
    for (const p of [0.6, 0.9, 0.975, 0.995]) {
      expect(studentTQuantile(p, 1) / Math.tan(Math.PI * (p - 0.5))).toBeCloseTo(1, 11);
      expect(studentTQuantile(p, 2) / ((2 * p - 1) / Math.sqrt(2 * p * (1 - p)))).toBeCloseTo(1, 11);
    }
  });
  it('is antisymmetric, zero at one half, and approaches the normal quantile as the degrees of freedom grow', () => {
    expect(studentTQuantile(0.5, 5)).toBe(0); expect(studentTQuantile(0.025, 9)).toBeCloseTo(-studentTQuantile(0.975, 9), 12);
    expect(studentTQuantile(0.975, 1e6)).toBeCloseTo(1.959963984540054, 5);
  });
  it('refuses a probability outside (0, 1) and fewer than 1 degree of freedom', () => { refuses(() => studentTQuantile(1, 5), 'probability-out-of-range'); refuses(() => studentTQuantile(0, 5)); refuses(() => studentTQuantile(0.9, 0.5), 'invalid-dof'); refuses(() => studentTQuantile(0.9, NaN)); });
  it('meanInterval of 1..5: mean 3, s = sqrt(2.5), standard error sqrt(0.5), t(0.975, 4) = 2.7764451', () => {
    const m = meanInterval([1, 2, 3, 4, 5]);
    expect(m.mean).toBe(3); expect(m.sd).toBeCloseTo(Math.sqrt(2.5), 14); expect(m.standardError).toBeCloseTo(Math.sqrt(0.5), 14); expect(m.dof).toBe(4);
    expect(m.upper - 3).toBeCloseTo(2.7764451051977987 * Math.sqrt(0.5), 9); expect(3 - m.lower).toBeCloseTo(2.7764451051977987 * Math.sqrt(0.5), 9);
  });
  it('meanInterval refuses fewer than 2 values, non-finite values and a non-array', () => { refuses(() => meanInterval([1]), 'sample-too-small'); refuses(() => meanInterval([1, NaN])); refuses(() => meanInterval('abc'), 'invalid-sample'); refuses(() => meanInterval([1, 2], 2)); });
});

describe('seeded generator and Monte Carlo BPSK', () => {
  it('the same seed gives the same sequence, a different seed a different one, and seed 0 means seed 1', () => {
    const a = makeRng(5), b = makeRng(5), c = makeRng(6); const sa = Array.from({ length: 10 }, a), sb = Array.from({ length: 10 }, b), sc = Array.from({ length: 10 }, c);
    expect(sa).toEqual(sb); expect(sa).not.toEqual(sc); expect(Array.from({ length: 5 }, makeRng(0))).toEqual(Array.from({ length: 5 }, makeRng(1))); expect(normalizeSeed(0)).toBe(1); expect(normalizeSeed(2 ** 32 + 7)).toBe(7);
    for (const v of sa) { expect(v).toBeGreaterThanOrEqual(0); expect(v).toBeLessThan(1); }
  });
  it('refuses a non-finite seed instead of silently picking one', () => { refuses(() => makeRng(NaN)); refuses(() => makeRng(Infinity)); refuses(() => simulateBpskBer({ gamma: 1, bits: 10, seed: NaN })); });
  it('simulateBpskBer is reproducible, reports the seed used, and agrees with its own counts', () => {
    const a = simulateBpskBer({ gamma: 2, bits: 50000, seed: 9 }), b = simulateBpskBer({ gamma: 2, bits: 50000, seed: 9 });
    expect(a).toEqual(b); expect(a.seed).toBe(9); expect(a.ber).toBe(a.errors / 50000); expect(a.theory).toBe(berAwgn('bpsk', 2)); expect(a.expectedErrors).toBeCloseTo(50000 * a.theory, 9);
    expect(a.exact.lower).toBeLessThanOrEqual(a.ber); expect(a.exact.upper).toBeGreaterThanOrEqual(a.ber); expect(a.ebn0Db).toBeCloseTo(10 * Math.log10(2), 12);
    expect(a.theoryInsideExact).toBe(a.theory >= a.exact.lower && a.theory <= a.exact.upper);
  });
  it('zero errors in a short run do not mean zero BER: the exact interval keeps a positive upper limit', () => {
    const r = simulateBpskBer({ gamma: Math.pow(10, 1.2), bits: 10, seed: 5 });
    expect(r.errors).toBe(0); expect(r.exact.lower).toBe(0); expect(r.exact.upper).toBeGreaterThan(0.3);
  });
  it('refuses a non-positive Eb/N0, a non-integer or non-positive bit count, too many bits and a bad confidence', () => {
    refuses(() => simulateBpskBer({ gamma: 0, bits: 10 })); refuses(() => simulateBpskBer({ gamma: -1, bits: 10 })); refuses(() => simulateBpskBer({ gamma: 1, bits: 10.5 }), 'non-integer-count'); refuses(() => simulateBpskBer({ gamma: 1, bits: 0 }));
    refuses(() => simulateBpskBer({ gamma: 1, bits: MAX_SIMULATED_BITS + 1 }), 'too-many-bits'); refuses(() => simulateBpskBer({ gamma: 1, bits: 10, confidence: 1 })); refuses(() => simulateBpskBer());
  });
  it('bitsForErrors: about errors/BER bits (100 by default), refuses a BER outside (0, 1]', () => {
    expect(bitsForErrors(0.01)).toBe(10000); expect(bitsForErrors(1e-6, 10)).toBe(1e7); expect(bitsForErrors(1)).toBe(100); refuses(() => bitsForErrors(0)); refuses(() => bitsForErrors(1.5)); refuses(() => bitsForErrors(0.1, 0));
  });
  it('1 000 000 bits run in a few seconds at most (guard against an accidental slowdown)', () => { const t = Date.now(); simulateBpskBer({ gamma: 10, bits: 1e6, seed: 3 }); expect(Date.now() - t).toBeLessThan(5000); });
});

describe('the Digital Lab calls the engine and returns what it returned before (tests/fixtures/legacy-montecarlo.json)', () => {
  it('DG.rng and DG.gauss: the same values for every captured seed, bit for bit', () => {
    for (const c of legacy.rng) { const r = DG.rng(c.seed); expect(Array.from({ length: c.first.length }, r), 'seed ' + c.seed).toEqual(c.first); }
    for (const c of legacy.gauss) { const r = DG.rng(c.seed); expect(Array.from({ length: c.first.length }, () => DG.gauss(r)), 'seed ' + c.seed).toEqual(c.first); }
  });
  it('DG.rng keeps its old habit for a missing or non-numeric seed (seed 1) and does not throw', () => { const one = Array.from({ length: 3 }, DG.rng(1)); for (const s of [undefined, null, NaN, Infinity, 'x']) expect(Array.from({ length: 3 }, DG.rng(s))).toEqual(one); });
  it('DG.mcBpsk: identical error counts and BER for 61 captured runs; the Wilson bounds differ only through z (1.96 before, 1.959964 now)', () => {
    let worst = 0;
    for (const c of legacy.mcBpsk) {
      const r = DG.mcBpsk(Math.pow(10, c.ebn0Db / 10), c.n, c.seed), t = `${c.ebn0Db} dB, n ${c.n}, seed ${c.seed}`;
      expect(r.errors, t).toBe(c.errors); expect(r.ber, t).toBe(c.ber); expect(r.n, t).toBe(c.n);
      for (const [a, e] of [[r.lo, c.lo], [r.hi, c.hi]]) worst = Math.max(worst, Math.abs(a - e) / Math.max(Math.abs(e), 1e-3));
      expect(r.exactLo).toBeLessThanOrEqual(r.ber); expect(r.exactHi).toBeGreaterThanOrEqual(r.ber);
    }
    expect(worst).toBeLessThan(1e-4);
  });
  it('DG.bitsFor: the same value as before for the captured cases, and no exception where the old code returned Infinity or NaN', () => {
    for (const c of legacy.bitsFor) expect(DG.bitsFor(c.ber)).toBe(c.bits); expect(DG.bitsFor(0)).toBe(Infinity); expect(DG.bitsFor(NaN)).toBeNaN();
  });
});

describe('statistical behaviour over many seeds', () => {
  const sd = (xs) => { const m = xs.reduce((a, b) => a + b, 0) / xs.length; return Math.sqrt(xs.reduce((a, b) => a + (b - m) * (b - m), 0) / (xs.length - 1)); };
  const mean = (xs) => xs.reduce((a, b) => a + b, 0) / xs.length;
  it('Gaussian tail fractions: across 40 seeds the z-scores for P(Z > 1) have mean near 0 and spread near 1, none beyond 4 (a biased tail would shift the mean)', () => {
    const N = 100000, q = qfunc(1), zs = [];
    for (let s = 1; s <= 40; s++) { const r = makeRng(1000 + s); let c = 0; for (let i = 0; i < N; i++) if (gaussian(r) > 1) c++; zs.push((c - N * q) / Math.sqrt(N * q * (1 - q))); }
    expect(Math.abs(mean(zs))).toBeLessThan(3 / Math.sqrt(40)); expect(sd(zs)).toBeGreaterThan(0.6); expect(sd(zs)).toBeLessThan(1.5); expect(Math.max(...zs.map(Math.abs))).toBeLessThan(4);
  });
  it('uniform generator: across 40 seeds the z-scores of the mean have mean near 0 and spread near 1', () => {
    const N = 100000, zs = [];
    for (let s = 1; s <= 40; s++) { const r = makeRng(2000 + s); let t = 0; for (let i = 0; i < N; i++) t += r(); zs.push((t / N - 0.5) / Math.sqrt(1 / 12 / N)); }
    expect(Math.abs(mean(zs))).toBeLessThan(3 / Math.sqrt(40)); expect(sd(zs)).toBeGreaterThan(0.6); expect(sd(zs)).toBeLessThan(1.5);
  });
  it('simulated BPSK error counts: across 30 seeds at 2 dB the z-scores against Q(sqrt(2 Eb/N0)) have mean near 0 and spread near 1', () => {
    const g = Math.pow(10, 0.2), bits = 20000, p = berAwgn('bpsk', g), zs = [];
    for (let s = 1; s <= 30; s++) zs.push((simulateBpskBer({ gamma: g, bits, seed: 3000 + s }).errors - bits * p) / Math.sqrt(bits * p * (1 - p)));
    expect(Math.abs(mean(zs))).toBeLessThan(3 / Math.sqrt(30)); expect(sd(zs)).toBeGreaterThan(0.55); expect(sd(zs)).toBeLessThan(1.6);
  });
  it('coverage: over 1 000 runs the 95 % Clopper-Pearson interval misses the formula value no more than the binomial limit; Wilson, an approximation, is reported but not held to it', () => {
    const limit = R.binomial_quantile[0].k; let missCP = 0, missW = 0;
    for (let i = 0; i < 1000; i++) { const r = simulateBpskBer({ gamma: Math.pow(10, 0.3), bits: 200, seed: 40000 + i }); if (!r.theoryInsideExact) missCP++; if (r.theory < r.wilson.lower || r.theory > r.wilson.upper) missW++; }
    expect(limit).toBe(73); expect(missCP).toBeLessThanOrEqual(limit); expect(missW).toBeLessThan(150);
  });
  it('Wilson undercovers when few errors are expected: at 6 dB with 200 bits (about 0.5 errors per run) it misses more often than the binomial limit for a true 5 % rate, the exact interval does not', () => {
    const limit = R.binomial_quantile[0].k; let exact = 0, wilson = 0;
    for (let i = 0; i < 1000; i++) { const r = simulateBpskBer({ gamma: Math.pow(10, 0.6), bits: 200, seed: 90000 + i }); if (!r.theoryInsideExact) exact++; if (r.theory < r.wilson.lower || r.theory > r.wilson.upper) wilson++; }
    expect(exact).toBeLessThanOrEqual(limit); expect(wilson).toBeGreaterThan(limit);
  });
  it('the coverage test can fail: an 80 % interval presented as 95 % misses far above the limit, so S04 would catch an interval that is too narrow', () => {
    const limit = R.binomial_quantile[0].k; let miss = 0;
    for (let i = 0; i < 1000; i++) { const r = simulateBpskBer({ gamma: Math.pow(10, 0.3), bits: 200, seed: 40000 + i, confidence: 0.8 }); if (!r.theoryInsideExact) miss++; }
    expect(miss).toBeGreaterThan(limit + 50);
  });
  it('the error-count test can fail: a formula 1 dB wrong is rejected at all three S03 operating points (z beyond 4), and the test says so rather than hiding its limit', () => {
    const p1 = (db) => berAwgn('bpsk', Math.pow(10, (db + 1) / 10));                                    // the formula evaluated 1 dB away
    for (const [db, bits, seed] of [[0, 5000, 303], [4, 40000, 304], [8, 1e6, 305]]) {
      const r = simulateBpskBer({ gamma: Math.pow(10, db / 10), bits, seed }), z = (r.errors - bits * p1(db)) / Math.sqrt(bits * p1(db) * (1 - p1(db)));
      expect(Math.abs(z), db + ' dB').toBeGreaterThan(4);
    }
  });
});
