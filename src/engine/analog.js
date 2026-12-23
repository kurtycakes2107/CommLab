// Analogue modulation, superheterodyne and PCM relations. Pure functions.
//
// AM (conventional, single tone, 0 <= m <= 1):  Pt = Pc (1 + m^2/2),  P_sidebands = Pc m^2/2 (each Pc m^2/4),  efficiency = m^2/(2 + m^2).
//   For m > 1 the envelope detector output is distorted and these closed forms no longer describe the signal; the function
//   refuses instead of extrapolating (the Bench computes the clipped-envelope case numerically, src/core/bench-model.js).
// FM: beta = df/fm;  Carson bandwidth B ~ 2 (df + fm) (a rule of thumb that contains about 98 % of the power for a sine
//   message; it is not an exact bandwidth). Narrowband when beta << 1 (commonly beta < 0.2 to 0.5, a convention, not a law).
// Superheterodyne: f_IF = |f_LO - f_RF|. The mixing solutions of |f - f_LO| = f_IF are f_LO - f_IF and f_LO + f_IF; one is the
//   wanted RF, the other is the image. High-side injection: f_LO = f_RF + f_IF, f_image = f_RF + 2 f_IF. Low-side: f_LO = f_RF - f_IF,
//   f_image = f_RF - 2 f_IF, which is not a physical frequency when it is <= 0.
// Image rejection of a single tuned preselector with loaded Q (textbook single-resonator model, an assumption of the model):
//   rho = f_im/f_s - f_s/f_im;  alpha = sqrt(1 + Q^2 rho^2);  IRR(dB) = 20 log10 alpha.
// PCM: bit rate = f_s * bits/sample * channels (no framing or coding overhead); SQNR of a full-scale sine with uniform
//   N-bit quantisation = 6.02 N + 1.76 dB. Nyquist: f_s > 2 f_max; a tone at f folds to |f - round(f/f_s) f_s|.
//
// References: Tomasi, Electronic Communications Systems; Haykin, Communication Systems; Lathi, Modern Digital and Analog
// Communication Systems. Closed forms are standard; the numbers they produce are checked in tests/engine-regression.test.js.

import { EngineeringError, requirePositive, requireNonNegative, requireFinite } from './quantity.js';

export function amPower(Pc, m) {
  requirePositive(Pc, 'carrier power', 'W'); requireNonNegative(m, 'modulation index');
  if (m > 1) throw new EngineeringError('overmodulation', `m = ${m} exceeds 1: the envelope no longer follows the message, so Pt = Pc(1 + m²/2) does not apply`, { quantity: 'modulation index', value: m, suggestion: 'use m <= 1, or the numerical clipped-envelope model in the Bench' });
  const Psb = (Pc * m * m) / 2, Pt = Pc + Psb;
  return { Pc, Pt, sidebandsTotal: Psb, sidebandEach: Psb / 2, efficiency: Psb / Pt };
}
export const carsonBandwidth = (dfPeakHz, fmMaxHz) => { requireNonNegative(dfPeakHz, 'peak deviation', 'Hz'); requirePositive(fmMaxHz, 'maximum message frequency', 'Hz'); return 2 * (dfPeakHz + fmMaxHz); };
export function fmIndex(dfPeakHz, fmHz) {
  requireNonNegative(dfPeakHz, 'peak deviation', 'Hz'); requirePositive(fmHz, 'message frequency', 'Hz');
  const beta = dfPeakHz / fmHz;
  return { beta, kind: beta < 0.5 ? 'narrowband (beta small)' : beta > 10 ? 'wideband (beta large)' : 'intermediate' };
}

/** Superheterodyne frequency plan for a given RF, IF and injection side. Frequencies in any one consistent unit. */
export function superhet({ fRF, fIF, injection = 'high' }) {
  requirePositive(fRF, 'RF frequency'); requirePositive(fIF, 'IF frequency');
  if (injection !== 'high' && injection !== 'low') throw new EngineeringError('unknown-injection', `injection must be "high" or "low", got "${injection}"`);
  const fLO = injection === 'high' ? fRF + fIF : fRF - fIF;
  if (!(fLO > 0)) throw new EngineeringError('lo-not-positive', `low-side injection needs f_RF > f_IF (here ${fRF} - ${fIF} <= 0): there is no physical local-oscillator frequency`, { suggestion: 'use high-side injection or a lower IF' });
  const fImage = imageFrequency(fRF, fLO);                                   // the other root of |f - f_LO| = f_IF
  return { injection, fRF, fIF, fLO, fImage, imageExists: fImage > 0, solutions: [fLO - fIF, fLO + fIF].filter((f) => f > 0), sum: fRF + fLO, difference: Math.abs(fLO - fRF) };
}
/** f_IF produced by a given RF and LO. */
export const ifFrequency = (fRF, fLO) => { requirePositive(fRF, 'RF frequency'); requirePositive(fLO, 'LO frequency'); return Math.abs(fLO - fRF); };
/** The frequency that mixes to the same IF as the wanted one: f_image = 2 f_LO - f_RF. It is only physical when it is above 0 (the caller checks). */
export function imageFrequency(fRF, fLO) {
  requirePositive(fRF, 'RF frequency'); requirePositive(fLO, 'LO frequency');
  return 2 * fLO - fRF;
}
/**
 * Attenuation of the unwanted image by one tuned preselector circuit of loaded Q: rho = f_im/f_s - f_s/f_im, ratio = sqrt(1 + Q^2 rho^2), db = 20 log10(ratio).
 * Returns all three so a display can show the ratio and the decibels from one calculation.
 */
export function imageRejection(fs, fim, Q) {
  requirePositive(fs, 'signal frequency'); requirePositive(fim, 'image frequency'); requirePositive(Q, 'loaded Q');
  const rho = fim / fs - fs / fim;
  const ratio = Math.sqrt(1 + Q * Q * rho * rho);
  return { rho, ratio, db: 20 * Math.log10(ratio) };
}
export function imageRejectionDb(fs, fim, Q) { return imageRejection(fs, fim, Q).db; }
/**
 * Attenuation, in dB relative to the pass-band centre, of an idealised maximally flat (Butterworth) band-pass response of the given order at a
 * frequency `offsetHz` away from its centre: |H|^2 = 1 / (1 + (2 offset / bw3dB)^(2 order)), bw3dB the full width between the -3 dB points.
 * This is a MODEL of an IF filter, not a measured one: crystal and ceramic filters have a different shape (ripple, steeper skirts).
 */
export function butterworthAttenuationDb(offsetHz, bw3dBHz, order = 3) {
  requireFinite(offsetHz, 'offset from the centre', 'Hz'); requirePositive(bw3dBHz, '3 dB bandwidth', 'Hz');
  if (!Number.isInteger(order) || order < 1) throw new EngineeringError('invalid-filter-order', `filter order must be a whole number of at least 1, got ${order}`, { quantity: 'order', value: order });
  return 10 * Math.log10(1 + Math.pow(2 * offsetHz / bw3dBHz, 2 * order));
}

export function pcmBitRate({ fsHz, bitsPerSample, channels = 1 }) { requirePositive(fsHz, 'sampling frequency', 'Hz'); requirePositive(bitsPerSample, 'bits per sample'); requirePositive(channels, 'channels'); return fsHz * bitsPerSample * channels; }
export const sqnrSineDb = (bits) => { requirePositive(bits, 'bits per sample'); return 20 * Math.log10(Math.pow(2, bits)) + 10 * Math.log10(1.5); };
export const nyquistRateHz = (fMaxHz) => 2 * requirePositive(fMaxHz, 'highest frequency', 'Hz');
export function aliasFrequencyHz(fHz, fsHz) { requireFinite(fHz, 'frequency', 'Hz'); requirePositive(fsHz, 'sampling frequency', 'Hz'); return Math.abs(fHz - Math.round(fHz / fsHz) * fsHz); }
