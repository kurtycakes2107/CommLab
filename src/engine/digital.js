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
// Other schemes (berAwgn), all in AWGN, ideal synchronisation, equiprobable bits; gamma = Eb/N0 as a linear ratio:
//   bfsk-coherent     Q( sqrt(gamma) )                 exact, orthogonal binary FSK with coherent detection
//   dpsk              (1/2) exp(-gamma)                exact, binary differentially coherent PSK
//   bfsk-noncoherent  (1/2) exp(-gamma/2)              exact, orthogonal binary FSK with envelope detection
//   mpsk  (M >= 4)    (2/k) Q( sqrt(2 k gamma) sin(pi/M) )                       APPROXIMATION, k = log2 M, Gray mapping
//   mqam  (M = 4^n)   (4/k)(1 - 1/sqrt M) Q( sqrt( 3 k gamma / (M - 1) ) )        APPROXIMATION, k = log2 M, Gray mapping, square grid
// The M-ary rows keep only the nearest-neighbour term (the symbol error rate divided by k). That is accurate when the error probability
// is small and overestimates it at low SNR, where it can even exceed 1/2; berAwgn returns it as computed and the caller decides how to show it.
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

/**
 * Inverse of the Gaussian tail: the x for which Q(x) = p, 0 < p < 1 (Q(0) = 1/2; p > 1/2 gives a negative x).
 * Bisection on Q, so it is as accurate as qfunc. Outside (0, 1) there is no such x and an EngineeringError is thrown.
 */
export function qinv(p) {
  if (typeof p !== 'number' || !(p > 0 && p < 1)) throw new EngineeringError('probability-out-of-range', `the tail probability must be strictly between 0 and 1, got ${p}`, { quantity: 'p', value: p });
  if (p > 0.5) return -qinv(1 - p);
  let lo = 0, hi = 40;
  for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; if (qfunc(m) > p) lo = m; else hi = m; }
  return (lo + hi) / 2;
}

export const BER_SCHEMES = Object.freeze(['bpsk', 'qpsk', 'bfsk-coherent', 'dpsk', 'bfsk-noncoherent', 'mpsk', 'mqam']);
const isPowerOfTwo = (n) => Number.isInteger(n) && n >= 2 && Number.isInteger(Math.log2(n));
/**
 * Bit error probability in AWGN for the given scheme, from Eb/N0 as a LINEAR ratio (gamma >= 0; +Infinity gives 0, a limit and not an error).
 * `M` is needed for 'mpsk' (power of two, M >= 4) and 'mqam' (square, M = 4, 16, 64, ...). 'mpsk' and 'mqam' are high-SNR approximations (see the
 * header); the other schemes are exact. Nothing is clamped: the M-ary approximations can exceed 1/2 at very low SNR.
 */
export function berAwgn(scheme, gamma, { M } = {}) {
  if (typeof gamma !== 'number' || Number.isNaN(gamma) || gamma < 0) throw new EngineeringError('invalid-ebn0', `Eb/N0 must be a number of at least 0 (linear), got ${gamma}`, { quantity: 'Eb/N0', value: gamma });
  switch (scheme) {
    case 'bpsk': case 'qpsk': return qfunc(Math.sqrt(2 * gamma));
    case 'bfsk-coherent': return qfunc(Math.sqrt(gamma));
    case 'dpsk': return 0.5 * Math.exp(-gamma);
    case 'bfsk-noncoherent': return 0.5 * Math.exp(-gamma / 2);
    case 'mpsk': {
      if (!isPowerOfTwo(M) || M < 4) throw new EngineeringError('invalid-constellation-size', `M-PSK needs M a power of two of at least 4, got ${M}`, { quantity: 'M', value: M, suggestion: 'use scheme "bpsk" for M = 2' });
      const k = Math.log2(M);
      return (2 / k) * qfunc(Math.sqrt(2 * k * gamma) * Math.sin(Math.PI / M));
    }
    case 'mqam': {
      if (!isPowerOfTwo(M) || M < 4 || !Number.isInteger(Math.sqrt(M))) throw new EngineeringError('invalid-constellation-size', `square M-QAM needs M = 4, 16, 64, 256, ..., got ${M}`, { quantity: 'M', value: M });
      const k = Math.log2(M);
      return (4 / k) * (1 - 1 / Math.sqrt(M)) * qfunc(Math.sqrt(3 * k / (M - 1) * gamma));
    }
    default: throw new EngineeringError('unknown-ber-scheme', `unknown scheme "${scheme}"; use one of ${BER_SCHEMES.join(', ')}`, { quantity: 'scheme', value: scheme });
  }
}

/** Coherent BPSK in AWGN, exact. Eb/N0 in dB. */
export function berBpsk(ebn0Db) { requireFinite(ebn0Db, 'Eb/N0', 'dB'); return berAwgn('bpsk', Math.pow(10, ebn0Db / 10)); }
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
