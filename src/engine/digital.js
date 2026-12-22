// Error function, Gaussian tail and exact coherent-detection error probabilities. Pure functions.
//
// erfc is accurate to about 1e-15 relative over [0, 26] (below that e^{-x^2} underflows and 0 is the right answer):
//   0 <= x < 2   erfc = 1 - erf(x), erf from the all-positive series  erf(x) = 2/sqrt(pi) e^{-x^2} sum_n 2^n x^(2n+1) / (2n+1)!!
//   x >= 2       Laplace continued fraction  erfc(x) = e^{-x^2}/sqrt(pi) / (x + (1/2)/(x + 1/(x + (3/2)/(x + ...))))
// It replaces the 1.2e-7 relative-error fit that the Bench uses for display (src/core/units.js); the engine is held to the
// tighter bound because BER tests compare tails over many decades. Validated against mpmath in validation/.
//
// BPSK and QPSK with Gray mapping, coherent detection, AWGN, perfect synchronisation:  BER = Q( sqrt(2 Eb/N0) )  (exact).
//   Q(x) = 0.5 erfc(x/sqrt 2).  Reference: J. G. Proakis, Digital Communications (McGraw-Hill).
// A zero observed error count does NOT mean BER = 0: use berUpperBound for a one-sided upper confidence limit.

import { requireFinite, requireNonNegative, requirePositive, EngineeringError } from './quantity.js';

const SQRT_PI = Math.sqrt(Math.PI);
export function erfc(x) {
  if (Number.isNaN(x)) throw new EngineeringError('non-finite-input', 'erfc argument is NaN');
  if (x === Infinity) return 0; if (x === -Infinity) return 2;
  if (x < 0) return 2 - erfc(-x);
  if (x > 26.6) return 0;
  if (x < 2) {
    let term = x, sum = x;
    for (let n = 1; n < 200; n++) { term *= (2 * x * x) / (2 * n + 1); sum += term; if (term < 1e-18 * sum) break; }
    return 1 - (2 / SQRT_PI) * Math.exp(-x * x) * sum;
  }
  let f = x;                                                                     // evaluate the continued fraction bottom-up
  for (let n = 300; n >= 1; n--) f = x + (n / 2) / f;
  return Math.exp(-x * x) / (SQRT_PI * f);
}
export const qfunc = (x) => 0.5 * erfc(x / Math.SQRT2);

/** Coherent BPSK in AWGN, exact. Eb/N0 in dB. */
export function berBpsk(ebn0Db) { requireFinite(ebn0Db, 'Eb/N0', 'dB'); return qfunc(Math.sqrt(2 * Math.pow(10, ebn0Db / 10))); }
/** Coherent QPSK with Gray mapping, exact per-bit error probability (same as BPSK at equal Eb/N0). */
export const berQpskGray = berBpsk;
/** Symbol error probability of coherent QPSK: 2Q(sqrt(2Eb/N0)) - Q(sqrt(2Eb/N0))^2, exact. */
export function serQpsk(ebn0Db) { const q = berBpsk(ebn0Db); return 2 * q - q * q; }

/**
 * One-sided upper confidence limit on the true error probability after observing `errors` errors in `bits` trials
 * (Clopper-Pearson, exact binomial). For 0 errors it is 1 - (1 - confidence)^(1/bits) ~ -ln(1 - confidence)/bits (3/bits at 95 %).
 */
export function berUpperBound(errors, bits, confidence = 0.95) {
  requireNonNegative(errors, 'error count'); requirePositive(bits, 'bit count');
  if (!Number.isInteger(errors) || !Number.isInteger(bits)) throw new EngineeringError('non-integer-count', 'error and bit counts must be integers');
  if (errors > bits) throw new EngineeringError('errors-exceed-bits', 'more errors than bits');
  if (!(confidence > 0 && confidence < 1)) throw new EngineeringError('invalid-confidence', 'confidence must be in (0, 1)');
  if (errors === bits) return 1;
  if (errors === 0) return 1 - Math.pow(1 - confidence, 1 / bits);
  // solve P(X <= errors | n, p) = 1 - confidence for p by bisection on the regularised incomplete beta, via the binomial CDF in log space
  const target = 1 - confidence;
  const cdf = (p) => { let s = 0; for (let k = 0; k <= errors; k++) s += Math.exp(lgam(bits + 1) - lgam(k + 1) - lgam(bits - k + 1) + k * Math.log(p) + (bits - k) * Math.log1p(-p)); return s; };
  let lo = errors / bits, hi = 1 - 1e-15;
  for (let i = 0; i < 200; i++) { const mid = 0.5 * (lo + hi); if (cdf(mid) > target) lo = mid; else hi = mid; }
  return 0.5 * (lo + hi);
}
function lgam(x) {                                                               // Lanczos log-gamma, ~1e-15 relative for x >= 1
  const g = 7, c = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
  x -= 1; let a = c[0]; const t = x + g + 0.5;
  for (let i = 1; i < g + 2; i++) a += c[i] / (x + i);
  return 0.5 * Math.log(2 * Math.PI) + (x + 0.5) * Math.log(t) - t + Math.log(a);
}
