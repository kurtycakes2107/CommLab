// Coherent BPSK bit-error probability with a constant phase offset, one-sided upper confidence bounds for a binomial proportion, their
// exact coverage, design sample sizes, and a seeded bit-level simulator that counts every decision. Pure functions; the only state is
// the generator a caller creates. Nothing here calls Math.random.
//
// SCOPE (read this before quoting a number from this module). The formulas are for IDEAL, UNCODED, COHERENT BPSK in real additive white
// Gaussian noise of KNOWN variance, with PERFECT timing and a CONSTANT, KNOWN phase error at the decision input, and independent
// decisions. There is no pulse shaping, oversampling, filtering, carrier or timing recovery, fading, interference, coding or frame
// discard. The decision samples are the matched-filter outputs. When those assumptions fail (correlated errors, bursts, coding) the
// binomial model fails with them and none of the intervals below is valid; `burstySequenceExample` shows that on purpose.
//
// MODEL.  Bipolar symbols s = +1 or -1 with Eb = 1. gamma = Eb/N0 = 10^(EbN0dB/10) (a power ratio; Eb/N0 is NOT Es/N0 or a sample SNR:
//   for BPSK Es = Eb, so Es/N0 = Eb/N0; for M-ary signalling Es/N0 = Eb/N0 + 10 log10(log2 M), see esN0ToEbN0Db). The decision variable
//   is real: y = s cos(phi) + n with n ~ N(0, sigma^2) and sigma^2 = N0/2 = 1/(2 gamma) PER REAL DIMENSION. Circular complex noise of
//   total variance N0 has N0/2 in each quadrature; its total variance is never injected into the real channel. The hard decision is
//   +1 if y >= 0 and -1 otherwise (sign(0) = +1: a tie is a measure-zero event that the simulator, and the reference, resolve the same way).
//   p = Q(sqrt(2 gamma) cos phi) = 0.5 erfc(sqrt(gamma) cos phi). phi is in DEGREES everywhere in this module; p is symmetric in the
//   sign of phi and has period 360. At phi = 90 and 270 degrees p = 1/2 exactly; between 90 and 270 p > 1/2 (a polarity reversal, which
//   a real receiver resolves with a phase reference; this module does not).
//
// CONFIDENCE BOUNDS.  All are ONE-SIDED upper bounds at confidence C = 1 - alpha for the unknown error probability, from k errors in N
//   independent decisions, with z = Phi^-1(C) (1.6449 at 95 %, not the two-sided 1.96):
//     Wald     U = k/N + z sqrt((k/N)(1 - k/N)/N)                                   approximate; it is ZERO when k = 0
//     Wilson   U = [k/N + z^2/(2N) + z sqrt((k/N)(1 - k/N)/N + z^2/(4N^2))] / (1 + z^2/N)   approximate
//     Exact    Clopper-Pearson: the p for which P(K <= k | p) = alpha, which is the beta quantile Beta^-1(C; k + 1, N - k); 1 for k = N,
//              and -expm1(ln(alpha)/N) for k = 0 (3/N at 95 %: 2.9957e-5 for N = 100000)
//   `exactUpperByTail` finds the same limit by bisection on the binomial tail summed term by term, a different route from the beta
//   function; the tests require the two to agree.
//   COVERAGE of a bound is P_p[ U(K) >= p ] for fixed N and p: the probability, over repeated experiments, that the bound lands above the
//   true p. It is a property of the PROCEDURE; it is NOT the probability that p is below the number you read from one run, and it is
//   NOT a measure of how well the model fits.
//
// SAMPLE SIZES (two different questions; do not mix them up).
//   nMinZeroCount(target, C)   the smallest N for which ZERO observed errors gives an upper bound <= target (299,572 for 1e-5 at 95 %).
//   nDetect(p, C)              the smallest N with P(at least one error in N independent decisions at true p) >= C. Both are
//                              ceil(ln(1 - C)/ln(1 - p)); the first is about the bound, the second about observing an error.
//   Neither applies to a run that stops when it sees an error: that is a sequential design and these fixed-N intervals do not cover it.
//
// RANDOM NUMBERS.  Independent blocks need independent streams. mulberry32 (statistics.js) has a 32-bit state: every seed is a position on
//   one cycle of length 2^32, so two blocks of 1e5 decisions started from nearby seeds can share draws (found in this validation; see
//   docs/KNOWN_LIMITATIONS.md). This module therefore uses xoshiro128** (128-bit state) with every stream seeded from a 64-bit
//   SplitMix hash of (run seed, block index, stream tag), so streams are unrelated for any practical run length. Uniforms have 53 bits.
//   Gaussians come from Box-Muller on those uniforms; the largest value it can produce is sqrt(-2 ln 2^-53) = 8.57 sigma, so the
//   simulator cannot represent error probabilities below about 1e-17 and says so (`MIN_SIMULABLE_P`).
//
// References: J. G. Proakis, Digital Communications (BPSK error probability, phase error); C. J. Clopper and E. S. Pearson (1934);
//   E. B. Wilson (1927); L. D. Brown, T. T. Cai and A. DasGupta (2001), Interval estimation for a binomial proportion, Statistical Science;
//   D. Blackman and S. Vigna (2018), Scrambled linear pseudorandom number generators (xoshiro128**); G. Steele et al. (2014), SplitMix.

import { EngineeringError } from './quantity.js';
import { erfc, qinv } from './digital.js';
import { betaQuantile, betaIncReg } from './special.js';

export const BER_SCOPE = 'ideal uncoded coherent BPSK, real AWGN of known variance, perfect timing, constant known phase offset, independent decisions';
export const MAX_BLOCK_BITS = 2 ** 31;                      // one block; far above anything the screen offers (a guard against 1e12, not a statistical limit)
export const MIN_SIMULABLE_P = 1e-17;                       // see RANDOM NUMBERS above

// ---- input checks: strict, with stable error codes ---------------------------------------------------------------------------------------------
function describe(x) { return typeof x === 'string' ? JSON.stringify(x) : typeof x === 'object' && x !== null ? JSON.stringify(x) : String(x); }
function finiteNumber(x, name, unit) {
  if (typeof x !== 'number' || !Number.isFinite(x)) {
    throw new EngineeringError('invalid-input', `${name} must be a finite number${unit ? ' in ' + unit : ''}, got ${describe(x)}`, { quantity: name, value: x, unit, suggestion: unit ? `give ${name} as a plain number of ${unit}` : undefined });
  }
  return x;
}
function checkEbn0Db(x) { return finiteNumber(x, 'Eb/N0', 'dB'); }
function checkPhaseDeg(x) { return finiteNumber(x, 'phase offset', 'degrees'); }
function checkConfidence(c) {
  if (typeof c !== 'number' || !(c > 0 && c < 1)) {
    throw new EngineeringError('invalid-confidence', `confidence must be a number strictly between 0 and 1 (95 % is 0.95), got ${describe(c)}`, { quantity: 'confidence', value: c });
  }
  return c;
}
function checkN(N, name = 'N') {
  if (typeof N !== 'number' || !Number.isInteger(N) || N < 1) {
    throw new EngineeringError('invalid-count', `${name} must be a whole number of at least 1, got ${describe(N)}`, { quantity: name, value: N });
  }
  return N;
}
function checkK(k, N) {
  if (typeof k !== 'number' || !Number.isInteger(k) || k < 0) throw new EngineeringError('invalid-count', `the error count must be a whole number of at least 0, got ${describe(k)}`, { quantity: 'error count', value: k });
  if (k > N) throw new EngineeringError('errors-exceed-bits', `the error count ${k} exceeds the number of decisions ${N}`, { quantity: 'error count', value: k });
  return k;
}
function checkP(p, name = 'p') {
  if (typeof p !== 'number' || Number.isNaN(p) || p < 0 || p > 1) throw new EngineeringError('probability-out-of-range', `${name} must be a probability between 0 and 1, got ${describe(p)}`, { quantity: name, value: p });
  return p;
}

// ---- angle, SNR conventions ---------------------------------------------------------------------------------------------------------------------
/** cos(phi) for phi in degrees, EXACT (not 6e-17) at multiples of 90 degrees so that phi = 90 gives p = 1/2 and phi = 180 gives cos = -1. */
export function cosDeg(phaseDeg) {
  checkPhaseDeg(phaseDeg);
  // Reduce to [0, 90] by the symmetries cos(-x) = cos(x), cos(x + 360) = cos(x), cos(180 - x) = -cos(x). The reductions are exact in floating
  // point (fmod, and subtraction of numbers within a factor of two), so a large or negative angle loses no accuracy and cos(phi + 360) = cos(phi) exactly.
  let d = Math.abs(phaseDeg) % 360, sign = 1;
  if (d > 180) d = 360 - d;
  if (d > 90) { d = 180 - d; sign = -1; }
  if (d === 0) return sign;
  if (d === 90) return 0;
  return sign * Math.cos((d * Math.PI) / 180);
}
/** Eb/N0 in dB -> linear ratio gamma. */
export function ebn0DbToGamma(ebn0Db) { return Math.pow(10, checkEbn0Db(ebn0Db) / 10); }
/** Standard deviation of the noise on ONE real decision variable, unit bit energy: sigma = sqrt(1/(2 gamma)) = sqrt(N0/2). */
export function noiseSigma(ebn0Db) { return Math.sqrt(1 / (2 * ebn0DbToGamma(ebn0Db))); }
/** Es/N0 -> Eb/N0 in dB for M-ary signalling with k = log2 M bits per symbol (BPSK: k = 1, Es = Eb, the two are equal). */
export function esN0ToEbN0Db(esN0Db, bitsPerSymbol = 1) {
  finiteNumber(esN0Db, 'Es/N0', 'dB');
  if (!Number.isInteger(bitsPerSymbol) || bitsPerSymbol < 1) throw new EngineeringError('invalid-count', `bits per symbol must be a whole number of at least 1, got ${describe(bitsPerSymbol)}`);
  return esN0Db - 10 * Math.log10(bitsPerSymbol);
}

// ---- theoretical error probability ------------------------------------------------------------------------------------------------------------
/**
 * p = 0.5 erfc(sqrt(gamma) cos phi). Eb/N0 in dB, phase in degrees. Exactly representable limits: p -> 0 underflows to 0 above about 26.6 in
 * sqrt(gamma) cos phi (use lnBerBpskPhase there), and p rounds to 1 when the argument is below about -8.3 (p = 1 - 1e-35 is not a double).
 */
export function berBpskPhase(ebn0Db, phaseDeg) {
  const x = Math.sqrt(ebn0DbToGamma(ebn0Db)) * cosDeg(phaseDeg);
  return 0.5 * erfc(x);
}
const SQRT_PI = Math.sqrt(Math.PI);
/** ln erfc(x) for x >= 0 without underflow: ln of the Laplace continued fraction exp(-x^2) / (sqrt(pi) f(x)) when erfc itself is below 1e-290. */
function lnErfcPositive(x) {
  if (x < 25) return Math.log(erfc(x));
  let f = x;
  for (let n = 300; n >= 1; n--) f = x + (n / 2) / f;
  return -x * x - Math.log(SQRT_PI * f);
}
/** ln p, finite for every finite input (no silent underflow to -Infinity). For p close to 1 it uses log1p so the result keeps its precision. */
export function lnBerBpskPhase(ebn0Db, phaseDeg) {
  const x = Math.sqrt(ebn0DbToGamma(ebn0Db)) * cosDeg(phaseDeg);
  if (x >= 0) return lnErfcPositive(x) - Math.LN2;
  return Math.log1p(-0.5 * Math.exp(lnErfcPositive(-x))) + 0;                  // p = 1 - 0.5 erfc(|x|); + 0 turns a negative zero into 0
}
/** Expected number of errors in N independent decisions at error probability p: N p (exact for a binomial count). */
export function expectedErrors(N, p) { checkN(N); checkP(p); return N * p; }
/** ln P(K = 0) = N ln(1 - p), computed with log1p; -Infinity only when p = 1. */
export function lnProbZeroErrors(N, p) { checkN(N); checkP(p); return p === 1 ? -Infinity : N * Math.log1p(-p); }
/** P(K = 0) = (1 - p)^N. May underflow to 0 (below 1e-308); lnProbZeroErrors never does. */
export function probZeroErrors(N, p) { return Math.exp(lnProbZeroErrors(N, p)); }
/**
 * ln P(K = 0) for BPSK at (Eb/N0, phase) computed from the COMPLEMENT q = 1 - p = 0.5 erfc(-x) when x = sqrt(gamma) cos(phi) is negative. Going through a
 * rounded p loses q when p is within 1e-8 of 1 (a phase offset beyond 90 degrees): q = 2e-8 keeps only 8 digits, which moves N ln q by 5e-4 at N = 1e5.
 * (Found by the T3 comparison against 60-digit values.) For x >= 0 it is N log1p(-p) as before.
 */
export function lnProbZeroErrorsBpsk(ebn0Db, phaseDeg, N) {
  checkN(N);
  const x = Math.sqrt(ebn0DbToGamma(ebn0Db)) * cosDeg(phaseDeg);
  if (x >= 0) return N * Math.log1p(-0.5 * erfc(x));
  return N * (lnErfcPositive(-x) - Math.LN2);                                    // q = 0.5 erfc(|x|)
}
export function probZeroErrorsBpsk(ebn0Db, phaseDeg, N) { return Math.exp(lnProbZeroErrorsBpsk(ebn0Db, phaseDeg, N)); }

// ---- one-sided upper bounds ---------------------------------------------------------------------------------------------------------------------
/** z = Phi^-1(confidence), the ONE-SIDED normal quantile (1.6449 at 95 %). */
export function zOneSided(confidence) { checkConfidence(confidence); return qinv(1 - confidence); }
/** Wald upper bound; 0 when k = 0 (a documented failure of the approximation), clamped to [0, 1]. */
export function waldUpper(k, N, confidence = 0.95) {
  checkN(N); checkK(k, N); checkConfidence(confidence);
  return waldAt(k, N, zOneSided(confidence));
}
function waldAt(k, N, z) { if (k === N) return 1; const u = k / N; return Math.min(1, Math.max(0, u + z * Math.sqrt((u * (1 - u)) / N))); }
function wilsonAt(k, N, z) { if (k === N) return 1; const u = k / N; return Math.min(1, Math.max(0, (u + (z * z) / (2 * N) + z * Math.sqrt((u * (1 - u)) / N + (z * z) / (4 * N * N))) / (1 + (z * z) / N))); }
/** Wilson score upper bound, clamped to [0, 1]. */
export function wilsonUpper(k, N, confidence = 0.95) {
  checkN(N); checkK(k, N); checkConfidence(confidence);
  return wilsonAt(k, N, zOneSided(confidence));
}
/** Exact (Clopper-Pearson) one-sided upper bound from the beta quantile. k = N gives 1; k = 0 uses -expm1(ln(alpha)/N), stable for large N. */
export function exactUpper(k, N, confidence = 0.95) {
  checkN(N); checkK(k, N); checkConfidence(confidence);
  if (k === N) return 1;
  if (k === 0) return -Math.expm1(Math.log1p(-confidence) / N);
  return betaQuantile(confidence, k + 1, N - k);
}
/**
 * P(K <= k) for K ~ Binomial(N, p), summed term by term (no beta function): the pmf recurrence in log space from k = 0, which keeps about
 * (number of terms) x 1e-16 relative error. For k > N/2 the upper tail is summed instead and subtracted from 1.
 */
export function binomCdf(k, N, p) {
  checkN(N); checkK(k, N); checkP(p);
  if (k === N || p === 0) return 1;
  if (p === 1) return 0;
  const lr = Math.log(p) - Math.log1p(-p);
  if (k <= N - k - 1) {
    let lp = N * Math.log1p(-p), s = Math.exp(lp);
    for (let i = 0; i < k; i++) { lp += Math.log((N - i) / (i + 1)) + lr; s += Math.exp(lp); }
    return Math.min(1, s);
  }
  let lp = N * Math.log(p), s = Math.exp(lp);
  for (let i = N; i > k + 1; i--) { lp += Math.log(i / (N - i + 1)) - lr; s += Math.exp(lp); }
  return Math.max(0, 1 - s);
}
/** Exact upper bound by bisection on the binomial tail itself: the p with P(K <= k | p) = alpha. A second route to the beta quantile. */
export function exactUpperByTail(k, N, confidence = 0.95) {
  checkN(N); checkK(k, N); checkConfidence(confidence);
  if (k === N) return 1;
  const alpha = 1 - confidence;
  let lo = 0, hi = 1;
  for (let i = 0; i < 200; i++) {
    const mid = 0.5 * (lo + hi);
    if (mid === lo || mid === hi) break;
    if (binomCdf(k, N, mid) > alpha) lo = mid; else hi = mid;                   // the tail decreases in p
  }
  return 0.5 * (lo + hi);
}
/** All three bounds, with the plain-language warnings a screen must show next to them. */
export function upperBounds(k, N, confidence = 0.95) {
  checkN(N); checkK(k, N); checkConfidence(confidence);
  const warnings = [];
  if (k === 0) warnings.push('Zero errors observed: the Wald bound is 0, which is a failure of the approximation, not evidence that the error probability is 0. Use the exact bound (3/N at 95 %).');
  if (k === N) warnings.push('Every decision was an error: the Wald and Wilson bounds are clamped to 1.');
  if (k > 0 && k < 10) warnings.push('Fewer than 10 errors: the Wald bound is unreliable here (see its coverage) and the Wilson bound is approximate. The exact bound does not rely on a normal approximation.');
  const z = zOneSided(confidence);
  return { k, N, confidence, z, pHat: k / N, wald: waldAt(k, N, z), wilson: wilsonAt(k, N, z), exact: exactUpper(k, N, confidence), exactByTail: exactUpperByTail(k, N, confidence), warnings };
}

// ---- exact coverage -----------------------------------------------------------------------------------------------------------------------------
/**
 * The probability mass function of Binomial(N, p) for k = 0 .. kmax as a Float64Array of pmf values, plus the mass beyond kmax that was NOT
 * included (reported, never silently dropped). The recurrence runs in log space from k = 0; kmax is where the cumulative mass reaches 1 - 1e-17.
 */
export function binomPmfSeries(N, p) {
  checkN(N); checkP(p);
  if (p === 0) return { pmf: Float64Array.of(1), massBeyond: 0, kmax: 0 };
  if (p === 1) { const a = new Float64Array(N + 1); a[N] = 1; return { pmf: a, massBeyond: 0, kmax: N }; }
  const lr = Math.log(p) - Math.log1p(-p), mean = N * p, sd = Math.sqrt(N * p * (1 - p));
  const cap = Math.min(N, Math.ceil(mean + 40 * sd + 200));
  const pmf = new Float64Array(cap + 1);
  let lp = N * Math.log1p(-p), cum = 0, kmax = cap;
  for (let k = 0; k <= cap; k++) {
    const v = Math.exp(lp); pmf[k] = v; cum += v;
    if (k > mean && 1 - cum < 1e-17) { kmax = k; break; }
    if (k < N) lp += Math.log((N - k) / (k + 1)) + lr;
  }
  return { pmf: kmax < cap ? pmf.subarray(0, kmax + 1) : pmf, massBeyond: Math.max(0, 1 - cum), kmax };
}
/** Smallest k with U(k) >= p, scanning upward (no monotonicity assumed); Infinity if there is none up to N. */
function firstK(U, p, N) { for (let k = 0; k <= N; k++) if (U(k) >= p) return k; return Infinity; }
/**
 * Exact coverage P_p[ U(K) >= p ] of the one-sided Wald, Wilson and exact bounds for N independent decisions at true error probability p.
 * Reports the thresholds (the smallest error count whose bound reaches p), the mass of the distribution that the sum did not include, and a
 * second computation of the exact coverage from the incomplete beta function. Wald and Wilson are summed over every k up to the support
 * limit, not assumed monotone. Edge cases: p = 0 gives coverage 1 for every method (U >= 0 always); p = 1 gives coverage 1 only if U(N) = 1.
 */
export function coverageOfBounds(N, p, confidence = 0.95) {
  checkN(N); checkP(p); checkConfidence(confidence);
  const alpha = 1 - confidence, { pmf, massBeyond, kmax } = binomPmfSeries(N, p);
  const sumWhere = (pred) => { let s = 0; for (let k = 0; k <= kmax; k++) if (pred(k)) s += pmf[k]; return s; };
  // exact: U(k) >= p  <=>  P(K <= k | p) >= alpha; accumulate the cdf in the same loop
  let cum = 0, jExact = Infinity, covExact = 0;
  for (let k = 0; k <= kmax; k++) { cum += pmf[k]; if (jExact === Infinity && cum >= alpha) { jExact = k; covExact = 1 - (cum - pmf[k]); break; } }
  if (jExact === Infinity) covExact = 0;
  const z = zOneSided(confidence), wald = (k) => waldAt(k, N, z), wilson = (k) => wilsonAt(k, N, z);
  const covWald = sumWhere((k) => wald(k) >= p), covWilson = sumWhere((k) => wilson(k) >= p);
  const jWald = firstK(wald, p, Math.min(N, kmax)), jWilson = firstK(wilson, p, Math.min(N, kmax));
  // the exact bound increases with k, so its threshold is found by bisection on k (17 evaluations instead of thousands)
  let lo = 0, hi = Math.min(N, kmax);
  if (exactUpper(hi, N, confidence) < p) lo = hi = Infinity; else { while (lo < hi) { const mid = (lo + hi) >> 1; if (exactUpper(mid, N, confidence) >= p) hi = mid; else lo = mid + 1; } }
  const jBeta = lo;
  const covExactBeta = jExact === 0 ? 1 : (jExact === Infinity ? 0 : 1 - binomCdfViaBeta(jExact - 1, N, p));
  return { N, p, confidence, alpha, massBeyond, supportMax: kmax,
    exact: covExact, wald: covWald, wilson: covWilson, exactViaBeta: covExactBeta,
    thresholds: { exact: jExact, exactFromBetaBound: jBeta, wald: jWald, wilson: jWilson } };
}
/** P(K <= k) from the regularised incomplete beta: I_(1-p)(N - k, k + 1). A different route from the summed series. */
export function binomCdfViaBeta(k, N, p) {
  checkN(N); checkK(k, N); checkP(p);
  if (k === N || p === 0) return 1;
  if (p === 1) return 0;
  return betaIncReg(1 - p, N - k, k + 1);
}

// ---- design sample sizes ------------------------------------------------------------------------------------------------------------------------
function ceilRatio(num, den) {
  // smallest integer n >= 1 with n * den <= num (both negative, so n >= num/den), verified against its neighbours in floating point
  let n = Math.max(1, Math.ceil(num / den));
  const ok = (m) => m * den <= num;
  while (!ok(n)) n++;
  while (n > 1 && ok(n - 1)) n--;
  const ratio = num / den;
  return { n, ratio, ambiguous: Math.abs(ratio - Math.round(ratio)) < 1e-9 * Math.max(1, ratio) };
}
/**
 * N_detect: the smallest number of independent decisions for which P(at least one error) >= confidence when the true error probability is p.
 * p = 0 can never be detected (infeasible, n = Infinity); p = 1 needs 1. `ambiguous` is true when the ratio is within 1e-9 of a whole
 * number, where a double cannot say which neighbour is right; the result is then the smaller of the two that satisfy the inequality as computed.
 */
export function nDetect(p, confidence = 0.95) {
  checkP(p); checkConfidence(confidence);
  if (p === 0) return { n: Infinity, feasible: false, ratio: Infinity, ambiguous: false, reason: 'p = 0: an error can never be observed' };
  if (p === 1) return { n: 1, feasible: true, ratio: 0, ambiguous: false };
  const r = ceilRatio(Math.log1p(-confidence), Math.log1p(-p));
  return { n: r.n, feasible: true, ratio: r.ratio, ambiguous: r.ambiguous };
}
/**
 * N_min: the smallest N for which ZERO observed errors gives a one-sided exact upper bound <= target at the stated confidence.
 * (1 - (1 - C)^(1/N) <= target  <=>  N >= ln(1 - C)/ln(1 - target)). target must be in (0, 1).
 */
export function nMinZeroCount(target, confidence = 0.95) {
  if (typeof target !== 'number' || !(target > 0 && target < 1)) throw new EngineeringError('probability-out-of-range', `the target bound must be strictly between 0 and 1, got ${describe(target)}`, { quantity: 'target', value: target });
  checkConfidence(confidence);
  const r = ceilRatio(Math.log1p(-confidence), Math.log1p(-target));
  return { n: r.n, ratio: r.ratio, ambiguous: r.ambiguous, upperBoundAtN: exactUpper(0, r.n, confidence), upperBoundAtNMinus1: r.n > 1 ? exactUpper(0, r.n - 1, confidence) : null };
}
/** Sample size for a proportion with half-width eps at the given two-sided z, worst case p(1-p) <= 1/4: n >= z^2/(4 eps^2). A planning bound, not for rare events. */
export function nPlanningHalfWidth(eps, z = 1.959963984540054) {
  if (typeof eps !== 'number' || !(eps > 0 && eps < 1)) throw new EngineeringError('invalid-input', `the half-width must be strictly between 0 and 1, got ${describe(eps)}`);
  return Math.ceil((z * z) / (4 * eps * eps));
}

// ---- deterministic decision path (fixtures, importers) ----------------------------------------------------------------------------------------
/**
 * Decide a block of symbols from SUPPLIED bits and SUPPLIED standard-normal noise: y = s cos(phi) + sigma n, decision +1 if y >= 0.
 * bits are +1/-1 numbers, noise are standard-normal values (unit variance); sigma comes from Eb/N0. Returns the decisions, the error count and
 * the number of decisions evaluated. This is the same arithmetic the simulator runs; it is exposed so a stored fixture can be replayed exactly.
 */
export function decideBlock({ bits, noise, ebn0Db, phaseDeg }) {
  if (!bits || !noise || bits.length !== noise.length) throw new EngineeringError('length-mismatch', `bits and noise must have the same length (${bits && bits.length} and ${noise && noise.length})`);
  const c = cosDeg(phaseDeg), sigma = noiseSigma(ebn0Db), n = bits.length, decisions = new Int8Array(n);
  let errors = 0;
  for (let i = 0; i < n; i++) {
    const s = bits[i];
    if (s !== 1 && s !== -1) throw new EngineeringError('invalid-bit', `bit ${i} must be +1 or -1, got ${describe(s)}`);
    const y = s * c + sigma * noise[i], d = y >= 0 ? 1 : -1;
    decisions[i] = d;
    if (d !== s) errors++;
  }
  return { decisions, errors, decisionsEvaluated: n };
}

// ---- random streams ------------------------------------------------------------------------------------------------------------------------------
const M64 = (1n << 64n) - 1n;
function splitmix64(x) {
  x = (x + 0x9E3779B97F4A7C15n) & M64;
  let z = x;
  z = ((z ^ (z >> 30n)) * 0xBF58476D1CE4E5B9n) & M64;
  z = ((z ^ (z >> 27n)) * 0x94D049BB133111EBn) & M64;
  return [x, (z ^ (z >> 31n)) & M64];
}
/** Seed for a stream: a 64-bit hash of (run seed, block index, stream tag), expanded to 128 bits. Different triples give unrelated states. */
function streamState(seed, block, tag) {
  let h = BigInt.asUintN(64, BigInt(Math.trunc(seed)));
  for (const part of [BigInt(block), BigInt(tag)]) [, h] = splitmix64(h ^ ((BigInt.asUintN(64, part) * 0xD1342543DE82EF95n) & M64));
  let x = h, a, b;
  [x, a] = splitmix64(x); [x, b] = splitmix64(x);
  const s = new Uint32Array([Number(a & 0xFFFFFFFFn), Number(a >> 32n), Number(b & 0xFFFFFFFFn), Number(b >> 32n)]);
  if ((s[0] | s[1] | s[2] | s[3]) === 0) s[0] = 1;
  return s;
}
/** xoshiro128**: next() returns a uniform 32-bit unsigned integer. */
export function makeStream(seed, block = 0, tag = 0) {
  const s = streamState(seed, block, tag);
  const rotl = (x, k) => (x << k) | (x >>> (32 - k));
  return function next() {
    const result = Math.imul(rotl(Math.imul(s[1], 5), 7), 9) >>> 0, t = s[1] << 9;
    s[2] ^= s[0]; s[3] ^= s[1]; s[1] ^= s[2]; s[0] ^= s[3]; s[2] ^= t; s[3] = rotl(s[3], 11);
    return result;
  };
}
/** A uniform on (0, 1] with 53 bits, from two 32-bit outputs. */
export function uniform53(next) { return ((next() >>> 5) * 67108864 + (next() >>> 6) + 1) / 9007199254740992; }
/** Pairs of independent standard normals by Box-Muller, 53-bit uniforms. `normals` returns them one at a time, caching the second of each pair. */
export function makeNormal(next) {
  let spare = NaN;
  return function normal() {
    if (spare === spare) { const v = spare; spare = NaN; return v; }
    const r = Math.sqrt(-2 * Math.log(uniform53(next))), th = 2 * Math.PI * (uniform53(next) - 1 / 9007199254740992);
    spare = r * Math.sin(th);
    return r * Math.cos(th);
  };
}
/** A run seed when the caller gave none. It is returned in every result so the run can be repeated; this is the only non-deterministic call. */
export function generateSeed() {
  const c = typeof globalThis !== 'undefined' ? globalThis.crypto : undefined;
  if (c && c.getRandomValues) { const a = new Uint32Array(2); c.getRandomValues(a); return (a[0] >>> 0) * 2097152 + (a[1] >>> 11); }     // 53 random bits
  return Math.floor(Date.now() * 1000 + (typeof performance !== 'undefined' ? performance.now() % 1000 : 0)) % Number.MAX_SAFE_INTEGER;
}

// ---- the bit-level block simulator --------------------------------------------------------------------------------------------------------------
/**
 * One block of N independent decisions at (Eb/N0, phase): draw a bit (+1/-1 with equal probability, its own stream), draw a Gaussian (its own
 * stream), form y = s cos(phi) + sigma n, decide, count. `step(maxDecisions)` advances by at most that many decisions, so a caller can run a
 * block in chunks and stop between them; the result does not depend on the chunk size. `snapshot()` gives the count so far.
 */
export function createBlockSimulator({ ebn0Db, phaseDeg, N, seed, block = 0 }) {
  checkEbn0Db(ebn0Db); checkPhaseDeg(phaseDeg);
  if (typeof N !== 'number' || !Number.isInteger(N) || N < 1) throw new EngineeringError('invalid-count', `N must be a whole number of at least 1, got ${describe(N)}`, { quantity: 'N', value: N });
  if (N > MAX_BLOCK_BITS) throw new EngineeringError('too-many-bits', `at most ${MAX_BLOCK_BITS} decisions per block, got ${N}`, { quantity: 'N', value: N, suggestion: 'use more blocks of a smaller size' });
  finiteNumber(seed, 'seed');
  if (!Number.isInteger(block) || block < 0) throw new EngineeringError('invalid-count', `the block index must be a whole number of at least 0, got ${describe(block)}`);
  const c = cosDeg(phaseDeg), sigma = noiseSigma(ebn0Db), bitStream = makeStream(seed, block, 1), normal = makeNormal(makeStream(seed, block, 2));
  let done = 0, errors = 0, word = 0, left = 0;
  return {
    N, ebn0Db, phaseDeg, seed, block,
    step(maxDecisions) {
      const end = Math.min(N, done + maxDecisions);
      for (; done < end; done++) {
        if (left === 0) { word = bitStream(); left = 32; }
        const s = (word >>> --left) & 1 ? 1 : -1;
        const y = s * c + sigma * normal();
        if (s > 0 ? y < 0 : y >= 0) errors++;                                   // decision +1 iff y >= 0; an error iff it differs from s
      }
      return done;
    },
    get done() { return done; }, get finished() { return done === N; },
    snapshot() { return { decisionsEvaluated: done, errors }; },
  };
}
/** A warning (or null) when the Gaussian generator cannot represent the error probability at this Eb/N0 and phase (below MIN_SIMULABLE_P), so a run can only ever show zero errors. */
export function simulabilityWarning(ebn0Db, phaseDeg) {
  const p = berBpskPhase(ebn0Db, phaseDeg);
  return p < MIN_SIMULABLE_P ? `The error probability here (${p === 0 ? 'below 1e-300' : p.toExponential(2)}) is below ${MIN_SIMULABLE_P.toExponential(0)}: the noise generator cannot produce a deviation beyond 8.57 standard deviations, so this simulation can only show zero errors. That says nothing about the true probability, which the formula gives.` : null;
}
/** Run one whole block synchronously. */
export function simulateBlock(opts) {
  const sim = createBlockSimulator(opts);
  sim.step(opts.N);
  return { ...describeBlock(opts), ...sim.snapshot(), complete: true };
}
function describeBlock({ ebn0Db, phaseDeg, N, seed, block = 0 }) { return { ebn0Db, phaseDeg, N, seed, block }; }

/**
 * Run `blocks` independent blocks of N decisions each, in chunks, yielding to the event loop between chunks and honouring an AbortSignal.
 * Returns every block it completed (including blocks with zero errors), the block it was in the middle of if it was cancelled (kept, labelled
 * `cancelled`, its decisions NOT counted as a complete block), and exact totals. `onProgress({blocksDone, decisionsDone})` reports real counts.
 * An unseeded run draws a seed once and returns it.
 */
export async function runBlocks({ ebn0Db, phaseDeg, N, blocks, seed, signal, onProgress, chunk = 1 << 16, yieldFn } = {}) {
  checkEbn0Db(ebn0Db); checkPhaseDeg(phaseDeg); checkN(N, 'N'); checkN(blocks, 'blocks');
  const seedSource = seed === undefined ? 'generated' : 'given', usedSeed = seed === undefined ? generateSeed() : finiteNumber(seed, 'seed');
  const p = berBpskPhase(ebn0Db, phaseDeg), started = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const yielder = yieldFn || (() => new Promise((r) => setTimeout(r, 0)));
  const out = { ebn0Db, phaseDeg, N, blocksPlanned: blocks, seed: usedSeed, seedSource, theoreticalP: p, warnings: [simulabilityWarning(ebn0Db, phaseDeg)].filter(Boolean), blocks: [], cancelledBlock: null, status: 'complete', decisionsEvaluated: 0, errors: 0 };
  for (let b = 0; b < blocks; b++) {
    const sim = createBlockSimulator({ ebn0Db, phaseDeg, N, seed: usedSeed, block: b });
    while (!sim.finished) {
      if (signal && signal.aborted) {
        out.status = 'cancelled'; out.cancelledBlock = { block: b, ...sim.snapshot(), complete: false, reason: 'cancelled before the block finished; not counted as a block' };
        out.elapsedMs = (typeof performance !== 'undefined' ? performance.now() : Date.now()) - started;
        return out;
      }
      sim.step(chunk);
      await yielder();
    }
    const snap = sim.snapshot();
    out.blocks.push({ block: b, decisionsEvaluated: snap.decisionsEvaluated, errors: snap.errors, empty: snap.errors === 0, complete: true });
    out.decisionsEvaluated += snap.decisionsEvaluated; out.errors += snap.errors;
    if (onProgress) onProgress({ blocksDone: b + 1, decisionsDone: out.decisionsEvaluated, blocksPlanned: blocks });
  }
  out.elapsedMs = (typeof performance !== 'undefined' ? performance.now() : Date.now()) - started;
  return out;
}
/** Summary of a finished run: pooled count, empty blocks, dispersion, and the three one-sided bounds on the pooled and per-block counts. */
export function summariseRun(run, confidence = 0.95) {
  checkConfidence(confidence);
  const K = run.blocks.map((b) => b.errors), B = K.length, Nb = run.N, p = run.theoreticalP, total = run.decisionsEvaluated;
  const mean = p * Nb, v = Nb * p * (1 - p);
  const dispersion = v > 0 ? K.reduce((s, k) => s + ((k - mean) * (k - mean)) / v, 0) : NaN;
  return {
    blocks: B, decisions: total, pooledErrors: run.errors, pooledBer: total ? run.errors / total : NaN,
    emptyBlocks: K.filter((k) => k === 0).length, expectedEmptyBlocks: B * probZeroErrors(Nb, p), P0: probZeroErrors(Nb, p), expectedPooled: total * p,
    dispersionStatistic: dispersion, dispersionExpected: B, pooledBounds: total ? upperBounds(run.errors, total, confidence) : null,
    perBlockBounds: K.map((k) => ({ errors: k, ...upperBounds(k, Nb, confidence) })),
  };
}

// ---- the aggregate binomial adapter (a DIFFERENT experiment from the bit-level simulator) --------------------------------------------------------
/**
 * Draws a block's error COUNT directly from Binomial(N, p) by inverting a tabulated cumulative distribution. It exists to reproduce the
 * manuscript's "100,000 binomial block draws" check. It does not simulate bits, noise or decisions, so its output is a statement about the
 * binomial model and never about the simulator; reports label it that way. `massBeyond` is the probability mass past the table (about 1e-16),
 * which a draw can never reach.
 */
export function makeBinomialSampler(N, p) {
  const { pmf, massBeyond, kmax } = binomPmfSeries(N, p), cdf = new Float64Array(pmf.length);
  let c = 0;
  for (let k = 0; k < pmf.length; k++) { c += pmf[k]; cdf[k] = c; }
  return {
    N, p, kmax, massBeyond,
    /** `u` uniform on [0, 1): the smallest k with cdf(k) > u (the last k if u is beyond the table). */
    draw(u) {
      let lo = 0, hi = cdf.length - 1;
      while (lo < hi) { const mid = (lo + hi) >> 1; if (cdf[mid] > u) hi = mid; else lo = mid + 1; }
      return lo;
    },
  };
}
/** `draws` binomial block counts with a seeded stream; returns the empty fraction and the label that says what this is. */
export function runBinomialAdapter({ N, p, draws, seed }) {
  checkN(N); checkP(p); checkN(draws, 'draws'); finiteNumber(seed, 'seed');
  const sampler = makeBinomialSampler(N, p), next = makeStream(seed, 0, 3);
  let empty = 0, total = 0;
  for (let i = 0; i < draws; i++) { const k = sampler.draw(uniform53(next)); if (k === 0) empty++; total += k; }
  return { N, p, draws, seed, emptyBlocks: empty, emptyFraction: empty / draws, meanCount: total / draws, massBeyond: sampler.massBeyond, evidence: 'AGGREGATE_BINOMIAL_DRAW: not a bit-level simulation' };
}

// ---- a deliberate counter-example ---------------------------------------------------------------------------------------------------------------
/**
 * Errors that arrive in bursts, or a block duplicated several times, are NOT independent decisions. Returns the exact binomial interval's
 * claim and what actually happens: with `duplicates` copies of every block, the apparent N is duplicates x larger, the apparent error count
 * is duplicates x larger, and the margin of the exact bound above k/N shrinks by a factor of sqrt(duplicates) or more although no new information was gained. For demonstration;
 * never used to compute a result.
 */
export function burstySequenceExample({ N = 100000, errors = 10, duplicates = 10, confidence = 0.95 } = {}) {
  checkN(N); checkK(errors, N); checkN(duplicates, 'duplicates'); checkConfidence(confidence);
  const honest = exactUpper(errors, N, confidence), inflated = exactUpper(errors * duplicates, N * duplicates, confidence), pHat = errors / N;
  return { honestN: N, honestErrors: errors, honestUpper: honest, inflatedN: N * duplicates, inflatedErrors: errors * duplicates, inflatedUpper: inflated,
    boundRatio: honest / inflated, marginRatio: (honest - pHat) / (inflated - pHat),
    meaning: 'The duplicated record carries exactly the information of the original, but treated as independent the margin of the bound above the observed rate k/N shrinks by a factor of sqrt(duplicates) or more (marginRatio; sqrt(10) = 3.2 for ten copies, larger when there are few errors). The coverage statement then no longer holds.' };
}
