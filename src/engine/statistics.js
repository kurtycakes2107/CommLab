// Seeded random numbers, confidence intervals and a Monte Carlo bit-error estimator. Pure functions: the only state is the
// generator a caller creates and passes in. Nothing here calls Math.random, so every run is reproducible from its seed.
//
// GENERATOR  makeRng(seed) is mulberry32 (a 32-bit generator, period 2^32, uniform on [0, 1)). It is the generator the Digital Lab
//   already used (DG.rng), so a seed gives the same sequence as before. It is fast and reproducible and is NOT cryptographic.
//   gaussian(rng) is Box-Muller (cosine branch only): one standard normal per call, using two uniforms.
//
// INTERVALS  All are two-sided at the stated confidence (default 0.95) and are statements about the random procedure: if the
//   experiment were repeated many times, at least (Clopper-Pearson, Student t) or about (Wilson) that fraction of the intervals would
//   contain the true value. They do NOT say the true value lies inside THIS interval with that probability.
//   clopperPearson  exact binomial interval from the beta quantile; coverage is at least the nominal value for every n and p,
//                   and typically higher (it is conservative, most of all for small counts).
//   wilsonInterval  score interval; closed form, coverage close to nominal on average but not guaranteed at every p.
//   meanInterval    Student t interval for the mean of independent, roughly normal values: mean +/- t(1-alpha/2, n-1) s / sqrt(n).
//
// NUMERICS  Intervals come from quantiles of the Beta distribution, found by bisection on the regularised incomplete beta function (special.js,
//   which also says how accurate it is: full precision for a rare error rate at any n, about 16 - log10(n) digits when both the error and
//   the non-error counts are huge). Measured against scipy in tests/engine/statistics.test.js and the in-app suite, cases X13 to X16.
//   Zero errors and all errors have closed forms and use them. Student t quantiles use I_x(nu/2, 1/2).
//
// MONTE CARLO BER  simulateBpskBer: antipodal signalling (+1, -1) with equal probability, real Gaussian noise of variance
//   sigma^2 = 1/(2 Eb/N0) (unit bit energy, N0/2 per real dimension), a sign decision per bit. This is baseband coherent BPSK in AWGN
//   with perfect synchronisation, which is also per-bit QPSK with Gray mapping. It is a statistical check of BER = Q(sqrt(2 Eb/N0)),
//   not a model of a real receiver (no filtering, timing, phase or quantisation). Observing zero errors does NOT show the BER is zero:
//   the interval's upper end says what the data cannot rule out.
//
// References: C. J. Clopper and E. S. Pearson (1934), the exact binomial interval; E. B. Wilson (1927), the score interval;
//   W. H. Press et al., Numerical Recipes, the incomplete beta continued fraction.

import { EngineeringError, requireFinite, requirePositive } from './quantity.js';
import { qinv, berAwgn } from './digital.js';
import { betaIncReg, betaQuantile } from './special.js';

export { betaIncReg };

/** The seed a generator really starts from: the 32-bit unsigned value of the number given, with 0 mapped to 1. */
export function normalizeSeed(seed) {
  requireFinite(seed, 'seed');
  return (seed >>> 0) || 1;
}
/** mulberry32. makeRng(seed)() returns the next uniform value in [0, 1). The same seed always gives the same sequence. */
export function makeRng(seed) {
  let a = normalizeSeed(seed);
  return function () {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
/** One standard normal value (mean 0, variance 1) from the uniform generator `rng`, by Box-Muller. */
export function gaussian(rng) {
  let u = 0;
  while (u === 0) u = rng();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rng());
}

// ---- intervals ------------------------------------------------------------------------------------------------------------------
function checkCounts(errors, bits) {
  requireFinite(errors, 'error count'); requirePositive(bits, 'bit count');
  if (!Number.isInteger(errors) || !Number.isInteger(bits)) throw new EngineeringError('non-integer-count', 'error and bit counts must be integers');
  if (errors < 0) throw new EngineeringError('negative-input', `the error count cannot be negative, got ${errors}`, { quantity: 'error count', value: errors });
  if (errors > bits) throw new EngineeringError('errors-exceed-bits', 'more errors than bits');
}
function checkConfidence(confidence) {
  if (typeof confidence !== 'number' || !(confidence > 0 && confidence < 1)) throw new EngineeringError('invalid-confidence', `confidence must be strictly between 0 and 1, got ${confidence}`, { quantity: 'confidence', value: confidence });
}
/**
 * Exact two-sided binomial confidence interval (Clopper-Pearson) for the error probability after `errors` errors in `bits` trials.
 * lower = Beta quantile (alpha/2; k, n-k+1), upper = Beta quantile (1-alpha/2; k+1, n-k); 0 errors gives lower 0, all errors gives upper 1.
 */
export function clopperPearson(errors, bits, confidence = 0.95) {
  checkCounts(errors, bits); checkConfidence(confidence);
  const alpha = 1 - confidence;
  return {
    lower: errors === 0 ? 0 : errors === bits ? Math.exp(Math.log(alpha / 2) / bits) : betaQuantile(alpha / 2, errors, bits - errors + 1),
    upper: errors === bits ? 1 : errors === 0 ? -Math.expm1(Math.log(alpha / 2) / bits) : betaQuantile(1 - alpha / 2, errors + 1, bits - errors),
    confidence, method: 'Clopper-Pearson (exact binomial)',
  };
}
/** Two-sided Wilson score interval for a binomial proportion; z is the standard normal quantile of 1 - alpha/2. Approximate, not exact. */
export function wilsonInterval(errors, bits, confidence = 0.95) {
  checkCounts(errors, bits); checkConfidence(confidence);
  const z = qinv((1 - confidence) / 2), p = errors / bits, den = 1 + (z * z) / bits;
  const centre = (p + (z * z) / (2 * bits)) / den, half = (z * Math.sqrt((p * (1 - p)) / bits + (z * z) / (4 * bits * bits))) / den;
  return { lower: Math.max(0, centre - half), upper: Math.min(1, centre + half), confidence, method: 'Wilson score (approximate)' };
}
/** Probability that a Student t variable with `dof` degrees of freedom exceeds t >= 0 (one tail): 0.5 I_x(dof/2, 1/2), x = dof/(dof + t^2). */
function studentTail(t, dof) { return 0.5 * betaIncReg(dof / (dof + t * t), dof / 2, 0.5); }
/** Quantile of Student's t distribution: the t with P(T <= t) = p, for 0 < p < 1 and dof >= 1 (a real number). */
export function studentTQuantile(p, dof) {
  if (typeof p !== 'number' || !(p > 0 && p < 1)) throw new EngineeringError('probability-out-of-range', `the probability must be strictly between 0 and 1, got ${p}`, { quantity: 'p', value: p });
  requireFinite(dof, 'degrees of freedom');
  if (dof < 1) throw new EngineeringError('invalid-dof', `degrees of freedom must be at least 1, got ${dof}`, { quantity: 'degrees of freedom', value: dof });
  if (p === 0.5) return 0;
  if (p < 0.5) return -studentTQuantile(1 - p, dof);
  const tail = 1 - p;
  let lo = 0, hi = 1;
  while (studentTail(hi, dof) > tail && hi < 1e300) { lo = hi; hi *= 2; }
  for (let i = 0; i < 300; i++) {
    const mid = 0.5 * (lo + hi);
    if (mid === lo || mid === hi) break;
    if (studentTail(mid, dof) > tail) lo = mid; else hi = mid;
  }
  return 0.5 * (lo + hi);
}
/** Mean, sample standard deviation (n - 1 in the denominator), standard error and a Student t interval for the mean of `values` (n >= 2). */
export function meanInterval(values, confidence = 0.95) {
  checkConfidence(confidence);
  if (!Array.isArray(values) && !ArrayBuffer.isView(values)) throw new EngineeringError('invalid-sample', 'the sample must be an array of numbers');
  const n = values.length;
  if (n < 2) throw new EngineeringError('sample-too-small', `a confidence interval needs at least 2 values, got ${n}`, { quantity: 'sample size', value: n });
  let sum = 0;
  for (let i = 0; i < n; i++) { requireFinite(values[i], 'sample value'); sum += values[i]; }
  const mean = sum / n;
  let ss = 0;
  for (let i = 0; i < n; i++) ss += (values[i] - mean) * (values[i] - mean);
  const sd = Math.sqrt(ss / (n - 1)), se = sd / Math.sqrt(n), t = studentTQuantile(1 - (1 - confidence) / 2, n - 1);
  return { n, mean, sd, standardError: se, dof: n - 1, lower: mean - t * se, upper: mean + t * se, confidence, method: 'Student t' };
}

// ---- Monte Carlo bit-error estimator --------------------------------------------------------------------------------------------
export const MAX_SIMULATED_BITS = 1e8;                                           // a guard, not a statistical limit: about 10 s of CPU
/**
 * Simulate `bits` antipodal bits through additive white Gaussian noise at Eb/N0 = `gamma` (LINEAR ratio, > 0) and count the decision errors.
 * `seed` fixes the whole run. Returns the counts, the point estimate, the exact and Wilson intervals, and the formula value
 * BER = Q(sqrt(2 gamma)) for comparison. `theoryInsideExact` is true or false for THIS run; a correct formula falls outside a 95 % interval
 * in about 1 run in 20, so one 'false' is not a failure and a run of them is.
 */
export function simulateBpskBer({ gamma, bits, seed = 1, confidence = 0.95 } = {}) {
  requirePositive(gamma, 'Eb/N0 (linear)'); requirePositive(bits, 'bit count');
  if (!Number.isInteger(bits)) throw new EngineeringError('non-integer-count', 'the bit count must be an integer');
  if (bits > MAX_SIMULATED_BITS) throw new EngineeringError('too-many-bits', `at most ${MAX_SIMULATED_BITS} bits can be simulated in one call, got ${bits}`, { quantity: 'bit count', value: bits, suggestion: 'raise Eb/N0 or use the formula; for a rare error rate a simulation of this size cannot see it' });
  checkConfidence(confidence);
  const usedSeed = normalizeSeed(seed), rng = makeRng(usedSeed), sigma = 1 / Math.sqrt(2 * gamma);
  let errors = 0;
  for (let i = 0; i < bits; i++) {
    const b = rng() < 0.5 ? 1 : -1;
    if ((b + sigma * gaussian(rng)) * b < 0) errors++;
  }
  const exact = clopperPearson(errors, bits, confidence), wilson = wilsonInterval(errors, bits, confidence), theory = berAwgn('bpsk', gamma);
  return {
    model: 'antipodal signalling in real AWGN, sign decision', gamma, ebn0Db: 10 * Math.log10(gamma), bits, seed: usedSeed, confidence,
    errors, ber: errors / bits, exact, wilson, theory, expectedErrors: bits * theory, theoryInsideExact: theory >= exact.lower && theory <= exact.upper,
  };
}
/** Bits to send so that about `errors` errors are expected at error probability `ber` (default 100, which gives a relative uncertainty near 10 %). */
export function bitsForErrors(ber, errors = 100) {
  if (typeof ber !== 'number' || !(ber > 0 && ber <= 1)) throw new EngineeringError('probability-out-of-range', `the error probability must be in (0, 1], got ${ber}`, { quantity: 'BER', value: ber });
  requirePositive(errors, 'target error count');
  return Math.ceil(errors / ber);
}
