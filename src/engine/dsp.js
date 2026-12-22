// FFT, spectral windows and calibrated one-sided spectra. Pure functions, typed arrays.
//
// Conventions (one place; the spectrum analyser must use the same ones):
//   * Windows are PERIODIC (DFT-even): w[n] = f(n/N), n = 0..N-1. Symmetric windows (n/(N-1)) are for filter design, not analysis.
//   * Coherent gain CG = mean(w). A sinusoid of peak amplitude A exactly on bin k0 gives |X[k0]| = A N CG / 2 (X = sum x w e^{-j2 pi kn/N}).
//     So the amplitude read from a bin is  A_k = 2 |X[k]| / (N CG)  for 0 < k < N/2,  and |X[k]|/(N CG) for k = 0 and k = N/2.
//   * Equivalent noise bandwidth ENBW = N sum(w^2) / (sum w)^2, in bins; in Hz it is ENBW * fs / N. White noise of one-sided density
//     S (units^2/Hz) reads as S * ENBW_Hz in every bin once the window is normalised by CG.
//   * RMS of a sinusoid is A/sqrt(2); the RMS value of a band is sqrt( sum over its bins of A_k^2/2 / ENBW ) for a tone.
//   * Bin spacing fs/N is NOT the resolution bandwidth: the resolution is set by the window (main-lobe width, ENBW).
//   * Normalised sample values are not volts. Calling a bin "dBm" needs a calibration (volts per sample unit and a load
//     resistance); this module returns amplitude in the units of the input samples and leaves calibration to the caller.
//
// References: F. J. Harris, "On the use of windows for harmonic analysis with the discrete Fourier transform,"
// Proc. IEEE 66(1), 1978; A. V. Oppenheim and R. W. Schafer, Discrete-Time Signal Processing (Pearson).
// Checked against numpy.fft and scipy.signal.windows in validation/ (see docs/VALIDATION_REPORT.md).

import { EngineeringError, requirePositive } from './quantity.js';

export function isPowerOfTwo(n) { return Number.isInteger(n) && n >= 2 && (n & (n - 1)) === 0; }

/** In-place iterative radix-2 FFT (forward, e^{-j}). re and im are Float64Array of equal power-of-two length. Unnormalised. */
export function fft(re, im) {
  const n = re.length;
  if (im.length !== n) throw new EngineeringError('length-mismatch', 'real and imaginary parts differ in length');
  if (!isPowerOfTwo(n)) throw new EngineeringError('fft-length', `FFT length must be a power of two, got ${n}`, { suggestion: 'zero-pad or truncate to a power of two' });
  for (let i = 1, j = 0; i < n; i++) {                                           // bit reversal
    let bit = n >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit;
    if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const ang = (-2 * Math.PI) / len, half = len >> 1;
    for (let i = 0; i < n; i += len) for (let k = 0; k < half; k++) {
      const wr = Math.cos(ang * k), wi = Math.sin(ang * k);
      const a = i + k, b = a + half;
      const xr = re[b] * wr - im[b] * wi, xi = re[b] * wi + im[b] * wr;
      re[b] = re[a] - xr; im[b] = im[a] - xi; re[a] += xr; im[a] += xi;
    }
  }
}

function bessI0(x) { let s = 1, t = 1; for (let k = 1; k < 200; k++) { t *= (x / (2 * k)) * (x / (2 * k)); s += t; if (t < 1e-18 * s) break; } return s; }
export const WINDOWS = ['rectangular', 'hann', 'hamming', 'blackman', 'flattop', 'kaiser'];
/** Periodic window of length N. Kaiser needs { beta }. */
export function makeWindow(name, N, { beta = 8.6 } = {}) {
  if (!Number.isInteger(N) || N < 2) throw new EngineeringError('window-length', `window length must be an integer >= 2, got ${N}`);
  const w = new Float64Array(N), tp = 2 * Math.PI;
  const cos = (coef) => (n) => coef.reduce((s, a, k) => s + (k % 2 ? -1 : 1) * a * Math.cos((tp * k * n) / N), 0);
  let f;
  switch (name) {
    case 'rectangular': f = () => 1; break;
    case 'hann': f = cos([0.5, 0.5]); break;
    case 'hamming': f = cos([0.54, 0.46]); break;
    case 'blackman': f = cos([0.42, 0.5, 0.08]); break;                          // classic (not "exact") Blackman coefficients
    case 'flattop': f = cos([0.21557895, 0.41663158, 0.277263158, 0.083578947, 0.006947368]); break;   // same set as MATLAB flattopwin / scipy flattop
    case 'kaiser': requirePositive(beta, 'Kaiser beta'); { const d = bessI0(beta); f = (n) => { const r = (2 * n) / N - 1; return bessI0(beta * Math.sqrt(Math.max(0, 1 - r * r))) / d; }; } break;
    default: throw new EngineeringError('unknown-window', `unknown window "${name}" (use ${WINDOWS.join(', ')})`);
  }
  for (let n = 0; n < N; n++) w[n] = f(n);
  return w;
}
export function windowMetrics(w) {
  let s = 0, s2 = 0; for (let i = 0; i < w.length; i++) { s += w[i]; s2 += w[i] * w[i]; }
  return { coherentGain: s / w.length, enbwBins: (w.length * s2) / (s * s), sum: s, sumSquares: s2 };
}

/**
 * One-sided calibrated amplitude spectrum of a real signal. Returns peak amplitude per bin (units of x) for tones, bin
 * frequencies, and the window metrics. x length must be a power of two.
 */
export function amplitudeSpectrum(x, fs, windowName = 'hann', opts = {}) {
  requirePositive(fs, 'sample rate', 'Hz');
  const N = x.length, w = makeWindow(windowName, N, opts), m = windowMetrics(w);
  const re = new Float64Array(N), im = new Float64Array(N);
  for (let i = 0; i < N; i++) re[i] = x[i] * w[i];
  fft(re, im);
  const K = N / 2, amp = new Float64Array(K + 1), freq = new Float64Array(K + 1);
  for (let k = 0; k <= K; k++) {
    const mag = Math.hypot(re[k], im[k]);
    amp[k] = (k === 0 || k === K ? 1 : 2) * mag / (N * m.coherentGain);
    freq[k] = (k * fs) / N;
  }
  return { freq, amp, binHz: fs / N, enbwHz: (m.enbwBins * fs) / N, ...m, N, fs, window: windowName };
}
/** RMS of the content in bins [k1, k2] (inclusive) of a one-sided amplitude spectrum, for tone-like content. */
export function bandRms(spec, k1, k2) {
  let p = 0; for (let k = k1; k <= k2; k++) p += (spec.amp[k] * spec.amp[k]) / 2;
  return Math.sqrt(p / spec.enbwBins);
}
export function peakBin(spec, kMin = 1) { let b = kMin; for (let k = kMin; k < spec.amp.length; k++) if (spec.amp[k] > spec.amp[b]) b = k; return b; }
