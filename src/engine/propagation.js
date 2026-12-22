// Path-loss models with explicit applicability limits. Pure functions.
//
// Every model returns { lossDb, model, warnings, applicable } and never returns a number without saying whether the inputs
// are inside the range the model was written for. A model is not applied silently outside its range: `applicable` is false and
// `warnings` says why. Nothing is clamped.
//
// What each model does and does not include (the Link Lab shows the same table):
//   free-space       Friis free-space loss between isotropic antennas. No terrain, no ground, no Earth curvature, no atmosphere,
//                    no fading. Deterministic. A far-field, line-of-sight idealisation: it is NOT a coverage prediction.
//   log-distance     Median loss PL(d) = PL(d0) + 10 n log10(d/d0) (+ optional shadowing margin). n is an input, an empirical
//                    fit to an environment; there is no universal n. Statistical (median) model.
//   two-ray          Flat-earth, perfectly reflecting ground, two rays (direct + ground-reflected), horizontal separation d much
//                    larger than the antenna heights: PL = 40 log10 d - 20 log10(ht hr) (+ gains handled by the caller).
//                    Valid beyond the crossover distance d_c = 4 pi ht hr / lambda; below it the ground-reflected ray makes
//                    the loss oscillate and this asymptote does not apply.
//   terrestrial LOS  Free-space loss plus explicitly entered extra losses (rain, gas, diffraction, fade margin). The extras
//                    are inputs, not predictions: this function does not compute them.
//   satellite        Free-space loss over the slant range plus explicit extras.
//
// References: ITU-R Recommendation P.525 (free-space attenuation); T. S. Rappaport, Wireless Communications: Principles and
// Practice (Prentice Hall), for the log-distance and two-ray models. Equations are re-derived and tested in
// tests/engine-propagation.test.js against independent evaluations.

import { PRECISE } from './constants.js';
import { requirePositive, requireNonNegative, requireFinite, EngineeringError } from './quantity.js';

/** Free-space path loss in dB between isotropic antennas: 20 log10(4 pi d f / c). f in Hz, d in m. */
export function fsplDb(fHz, dM, c = PRECISE.c) {
  requirePositive(fHz, 'frequency', 'Hz'); requirePositive(dM, 'distance', 'm');
  return 20 * Math.log10((4 * Math.PI * dM * fHz) / c);
}

/** Far-field condition: free-space loss is only meaningful beyond the Fraunhofer distance 2 D^2 / lambda (D = largest antenna dimension). */
export function fraunhoferDistanceM(fHz, apertureM, c = PRECISE.c) { requirePositive(fHz, 'frequency', 'Hz'); requirePositive(apertureM, 'antenna size', 'm'); return (2 * apertureM * apertureM * fHz) / c; }

export function freeSpace({ fHz, dM, apertureM }, c = PRECISE.c) {
  const warnings = [];
  const lossDb = fsplDb(fHz, dM, c);
  const lambda = c / fHz;
  if (dM < lambda) warnings.push(`distance ${dM.toPrecision(3)} m is under one wavelength (${lambda.toPrecision(3)} m): this is the near field, where free-space loss does not apply`);
  if (apertureM !== undefined) { const df = fraunhoferDistanceM(fHz, apertureM, c); if (dM < df) warnings.push(`distance is inside the far-field distance 2D²/λ = ${df.toPrecision(3)} m for a ${apertureM} m antenna`); }
  if (fHz < 30e6 && dM > 10e3) warnings.push('below 30 MHz over tens of kilometres, real paths are ground wave or sky wave, not free space; the free-space figure is an idealised lower bound on loss, not a coverage prediction');
  return { lossDb, model: 'free-space', warnings, applicable: warnings.length === 0 };
}

/** Log-distance median loss. Reference loss at d0 defaults to free-space loss at d0 (default 1 m). */
export function logDistance({ fHz, dM, exponent, d0M = 1, refLossDb, shadowMarginDb = 0 }, c = PRECISE.c) {
  requirePositive(exponent, 'path-loss exponent'); requirePositive(d0M, 'reference distance', 'm'); requirePositive(dM, 'distance', 'm'); requireNonNegative(shadowMarginDb, 'shadowing margin', 'dB');
  const warnings = [];
  const pl0 = refLossDb === undefined ? fsplDb(fHz, d0M, c) : refLossDb;
  if (dM < d0M) warnings.push(`distance ${dM} m is below the reference distance ${d0M} m: the model is a fit for d >= d0`);
  if (exponent < 1.5 || exponent > 6) warnings.push(`exponent ${exponent} is outside the usual 1.5 to 6 range reported for measured environments`);
  return { lossDb: pl0 + 10 * exponent * Math.log10(dM / d0M) + shadowMarginDb, model: 'log-distance', warnings, applicable: warnings.length === 0, referenceLossDb: pl0 };
}

/** Plane-earth (two-ray) asymptotic loss, antenna heights in m, horizontal separation d in m. Excludes antenna gains. */
export function twoRay({ fHz, dM, htM, hrM }, c = PRECISE.c) {
  requirePositive(fHz, 'frequency', 'Hz'); requirePositive(dM, 'distance', 'm'); requirePositive(htM, 'transmit antenna height', 'm'); requirePositive(hrM, 'receive antenna height', 'm');
  const lambda = c / fHz, dc = (4 * Math.PI * htM * hrM) / lambda;
  const warnings = [];
  if (dM < dc) warnings.push(`d = ${dM.toPrecision(4)} m is below the crossover distance 4π·ht·hr/λ = ${dc.toPrecision(4)} m: the d⁴ law does not apply yet (the two rays still interfere); use free-space loss here`);
  if (dM < 10 * Math.max(htM, hrM)) warnings.push('the model needs d much greater than the antenna heights');
  return { lossDb: 40 * Math.log10(dM) - 20 * Math.log10(htM * hrM), model: 'two-ray', warnings, applicable: warnings.length === 0, crossoverM: dc };
}

/** Free-space loss plus explicitly entered extra losses (all in dB, each >= 0). Used for microwave line-of-sight and satellite paths. */
export function withExtras({ fHz, dM, extras = {} }, c = PRECISE.c) {
  const fs = freeSpace({ fHz, dM }, c);
  let sum = 0; const parts = {};
  for (const [name, v] of Object.entries(extras)) { requireNonNegative(v, `extra loss "${name}"`, 'dB'); parts[name] = v; sum += v; }
  return { lossDb: fs.lossDb + sum, freeSpaceDb: fs.lossDb, extrasDb: sum, extras: parts, model: 'free-space plus entered extras', warnings: fs.warnings, applicable: fs.applicable };
}

/** Radio horizon (m) for antenna heights over a smooth sphere of effective radius k_eff * 6371 km. Used only for the Earth-curvature warning. */
export function radioHorizonM(htM, hrM, kEff = 4 / 3) {
  requireNonNegative(htM, 'height', 'm'); requireNonNegative(hrM, 'height', 'm'); requirePositive(kEff, 'effective Earth-radius factor');
  const Re = kEff * 6371e3; return Math.sqrt(2 * Re * htM) + Math.sqrt(2 * Re * hrM);
}
export function lineOfSightClear({ dM, htM, hrM, kEff = 4 / 3 }) { const h = radioHorizonM(htM, hrM, kEff); return { clear: dM <= h, horizonM: h }; }
/** Received power at the receiver antenna terminals, dBm: Pt + Gt - Lp + Gr (all in dB, Pt in dBm). Feeder losses are NOT included. */
export function receivedDbm({ ptDbm, gtDbi, grDbi, pathLossDb, polarizationLossDb = 0, otherLossDb = 0 }) {
  [ptDbm, gtDbi, grDbi, pathLossDb].forEach((v, i) => requireFinite(v, ['transmit power', 'transmit gain', 'receive gain', 'path loss'][i]));
  requireNonNegative(polarizationLossDb, 'polarisation loss', 'dB'); requireNonNegative(otherLossDb, 'other loss', 'dB');
  return ptDbm + gtDbi + grDbi - pathLossDb - polarizationLossDb - otherLossDb;
}
export { EngineeringError };
