// Special functions for the statistics and BER modules: log-gamma, log-beta, the regularised incomplete beta function and its inverse.
// Pure functions, no state.
//
// lgam      Lanczos approximation, about 1e-15 relative error for x >= 0.5. Used directly only for small arguments.
// lbeta     ln B(a, b) = ln Gamma(a) + ln Gamma(b) - ln Gamma(a + b). For large arguments each of those is of order x ln x and their sum
//           cancels, so a straight subtraction loses about log10(x) digits (at a + b = 10^9 the error was 3e-7 relative in a confidence limit,
//           at 10^12 about 2e-3). Above 10 the Stirling series is used for the difference instead, with the Stirling remainder `stirlingCorrection`
//           evaluated separately, which keeps full precision as long as a or b is small compared with a + b: the case of a rare error rate.
//           (Same method as R's lbeta, W. Fullerton / Cody; the nine-term series below is accurate to 1e-16 for x >= 10.)
// betaIncReg   I_x(a, b) by the continued fraction of Lentz's method, switching to I_x(a, b) = 1 - I_(1-x)(b, a) where it converges faster.
//              Its prefactor x^a (1-x)^b / B(a, b) is evaluated through lbeta. When BOTH a and b are very large (above about 10^8) the
//              prefactor is a difference of terms of that size and the result keeps only about 16 - log10(a + b) digits.
// betaQuantile smallest x with I_x(a, b) >= target, by bisection (I_x is increasing in x, so bisection cannot fail to converge).
// Reference values are in validation/reference_cases/engine-reference.json (scipy, mpmath); tests/engine/statistics.test.js and the in-app suite compare.

import { EngineeringError, requirePositive } from './quantity.js';

export function lgam(x) {
  const g = 7, c = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
  x -= 1; let a = c[0]; const t = x + g + 0.5;
  for (let i = 1; i < g + 2; i++) a += c[i] / (x + i);
  return 0.5 * Math.log(2 * Math.PI) + (x + 0.5) * Math.log(t) - t + Math.log(a);
}
const LN_SQRT_2PI = 0.918938533204672741780329736406;
/** ln Gamma(x) - [(x - 1/2) ln x - x + ln sqrt(2 pi)] for x >= 10: the Stirling series 1/(12x) - 1/(360 x^3) + 1/(1260 x^5) - ... */
function stirlingCorrection(x) {
  const y = 1 / (x * x);
  return (1 / 12 - y * (1 / 360 - y * (1 / 1260 - y * (1 / 1680 - y * (1 / 1188 - y * (691 / 360360 - y / 156)))))) / x;
}
/** ln B(a, b) for a > 0, b > 0, without the cancellation of ln Gamma(a) + ln Gamma(b) - ln Gamma(a + b) when the arguments are large. */
export function lbeta(a, b) {
  const p = Math.min(a, b), q = Math.max(a, b);
  if (p >= 10) return -0.5 * Math.log(q) + LN_SQRT_2PI + stirlingCorrection(p) + stirlingCorrection(q) - stirlingCorrection(p + q) + (p - 0.5) * Math.log(p / (p + q)) + q * Math.log1p(-p / (p + q));
  if (q >= 10) return lgam(p) + stirlingCorrection(q) - stirlingCorrection(p + q) + p - p * Math.log(p + q) + (q - 0.5) * Math.log1p(-p / (p + q));
  return lgam(p) + lgam(q) - lgam(p + q);
}

function betaFraction(a, b, x) {                                                  // Lentz's method for the continued fraction of I_x(a, b)
  const TINY = 1e-300, qab = a + b, qap = a + 1, qam = a - 1;
  let c = 1, d = 1 - (qab * x) / qap;
  if (Math.abs(d) < TINY) d = TINY;
  d = 1 / d;
  let h = d;
  for (let m = 1; m <= 20000; m++) {
    const m2 = 2 * m;
    let aa = (m * (b - m) * x) / ((qam + m2) * (a + m2));
    d = 1 + aa * d; if (Math.abs(d) < TINY) d = TINY;
    c = 1 + aa / c; if (Math.abs(c) < TINY) c = TINY;
    d = 1 / d; h *= d * c;
    aa = (-(a + m) * (qab + m) * x) / ((a + m2) * (qap + m2));
    d = 1 + aa * d; if (Math.abs(d) < TINY) d = TINY;
    c = 1 + aa / c; if (Math.abs(c) < TINY) c = TINY;
    d = 1 / d;
    const del = d * c; h *= del;
    if (Math.abs(del - 1) < 1e-15) return h;
  }
  throw new EngineeringError('beta-no-convergence', `the incomplete beta function did not converge for a = ${a}, b = ${b}, x = ${x}`, { quantity: 'incomplete beta' });
}
/** Regularised incomplete beta function I_x(a, b), x in [0, 1], a > 0, b > 0: the cumulative distribution of a Beta(a, b) variable. */
export function betaIncReg(x, a, b) {
  requirePositive(a, 'a'); requirePositive(b, 'b');
  if (typeof x !== 'number' || Number.isNaN(x) || x < 0 || x > 1) throw new EngineeringError('probability-out-of-range', `x must be between 0 and 1, got ${x}`, { quantity: 'x', value: x });
  if (x === 0) return 0;
  if (x === 1) return 1;
  const front = Math.exp(a * Math.log(x) + b * Math.log1p(-x) - lbeta(a, b));
  return x < (a + 1) / (a + b + 2) ? (front * betaFraction(a, b, x)) / a : 1 - (front * betaFraction(b, a, 1 - x)) / b;
}
/** Smallest x in [0, 1] (to double precision) with I_x(a, b) >= target, for 0 < target < 1. */
export function betaQuantile(target, a, b) {
  let lo = 0, hi = 1;
  for (let i = 0; i < 200 && hi - lo > 0; i++) {
    const mid = 0.5 * (lo + hi);
    if (mid === lo || mid === hi) break;
    if (betaIncReg(mid, a, b) < target) lo = mid; else hi = mid;
  }
  return 0.5 * (lo + hi);
}
