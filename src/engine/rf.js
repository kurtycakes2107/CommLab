// RF transmission-line and reflection mathematics. Pure functions, complex numbers as { re, im }.
//
// Conventions (one place, so every module agrees):
//   * Time dependence e^{+j omega t}; Gamma(d) = Gamma_L e^{-2 gamma d}, d measured from the load TOWARD THE GENERATOR.
//     On the Smith chart, moving toward the generator therefore turns the point CLOCKWISE (phase of Gamma decreases).
//   * gamma = alpha + j beta is the propagation constant; beta = 2 pi / lambda_g. A lossless line has alpha = 0.
//   * Gamma = (Z - Z0) / (Z + Z0), Z0 real and positive (a complex Z0 is not supported and is rejected, not ignored).
//   * Passive loads only: Re(Z_L) >= 0. A negative resistance gives |Gamma| > 1 and is rejected unless allowActive is set.
//   * An open circuit is Z_L = { re: Infinity, im: 0 }; a short circuit is { re: 0, im: 0 }.
//
// Limits are returned as limits, not as errors, because they are legitimate answers:
//   matched load          |Gamma| = 0   -> returnLoss = +Infinity dB, mismatchLoss = 0 dB, phase undefined (phaseDefined = false)
//   open / short / pure reactance  |Gamma| = 1 -> VSWR = +Infinity, mismatchLoss = +Infinity dB, returnLoss = 0 dB
//
// Reference: D. M. Pozar, Microwave Engineering (Wiley), chapter on transmission-line theory; the formulas are textbook
// identities and each is cross-checked against scikit-rf in validation/ (see docs/VALIDATION_REPORT.md).

import { EngineeringError, requireFinite, requirePositive, requireNonNegative } from './quantity.js';

export const cx = (re, im = 0) => ({ re, im });
export const cadd = (a, b) => cx(a.re + b.re, a.im + b.im);
export const csub = (a, b) => cx(a.re - b.re, a.im - b.im);
export const cmul = (a, b) => cx(a.re * b.re - a.im * b.im, a.re * b.im + a.im * b.re);
export const cabs = (a) => Math.hypot(a.re, a.im);
export const carg = (a) => Math.atan2(a.im, a.re);
export const cpolar = (m, t) => cx(m * Math.cos(t), m * Math.sin(t));
export const cscale = (a, s) => cx(a.re * s, a.im * s);
/** Complex division. Dividing by zero throws: callers handle the physical limit (open/short) before they get here. */
export function cdiv(a, b) {
  const d = b.re * b.re + b.im * b.im;
  if (d === 0) throw new EngineeringError('division-by-zero', 'complex division by zero');
  return cx((a.re * b.re + a.im * b.im) / d, (a.im * b.re - a.re * b.im) / d);
}

const isOpen = (z) => z.re === Infinity || z.im === Infinity || z.im === -Infinity;
const rad = (deg) => (deg * Math.PI) / 180;

function checkZ0(Z0) {
  if (typeof Z0 !== 'number') throw new EngineeringError('complex-z0-unsupported', 'a complex characteristic impedance is not supported; give Z0 as a real number of ohms', { quantity: 'Z0' });
  requirePositive(Z0, 'characteristic impedance Z0', 'ohm');
}
function checkLoad(ZL, allowActive) {
  if (!ZL || typeof ZL.re !== 'number' || typeof ZL.im !== 'number') throw new EngineeringError('invalid-load', 'load impedance must be { re, im } in ohms');
  if (Number.isNaN(ZL.re) || Number.isNaN(ZL.im)) throw new EngineeringError('non-finite-input', 'load impedance is NaN');
  if (!isOpen(ZL) && !allowActive && ZL.re < 0) throw new EngineeringError('active-load', `load resistance ${ZL.re} ohm is negative: |Gamma| would exceed 1 (an active or negative-resistance load)`, { quantity: 'Re(Z_L)', value: ZL.re, unit: 'ohm', suggestion: 'use Re(Z_L) >= 0, or set allowActive for a deliberate negative-resistance model' });
}

/** Gamma = (Z - Z0)/(Z + Z0). Open circuit gives exactly +1. */
export function gammaFromZ(ZL, Z0, { allowActive = false } = {}) {
  checkZ0(Z0); checkLoad(ZL, allowActive);
  if (isOpen(ZL)) return cx(1, 0);
  const den = cadd(ZL, cx(Z0, 0));
  if (den.re === 0 && den.im === 0) throw new EngineeringError('singular-load', 'Z_L = -Z0 makes Gamma infinite (a non-passive load)', { quantity: 'Z_L', unit: 'ohm' });
  return cdiv(csub(ZL, cx(Z0, 0)), den);
}
/** Z = Z0 (1 + Gamma)/(1 - Gamma). Gamma = 1 gives an open circuit, returned as { re: Infinity, im: 0 }. */
export function zFromGamma(G, Z0) {
  checkZ0(Z0);
  const den = csub(cx(1, 0), G);
  // Gamma within OPEN_TOL of +1 is an open circuit: a quarter-wave transform of an ideal short lands at 1 - Gamma ~ 1e-16, where the
  // real part of Z0(1+Gamma)/(1-Gamma) is rounding noise (it came out as -Z0), so the singularity is reported as what it is.
  if (cabs(den) < OPEN_TOL) return cx(Infinity, 0);
  const z = cdiv(cadd(cx(1, 0), G), den);
  return cx(z.re * Z0, z.im * Z0);
}

const PHASE_TOL = 1e-12;
const OPEN_TOL = 1e-12;
/** Everything the reflection coefficient implies, with limits kept as limits. */
export function mismatch(G) {
  const mag = cabs(G);
  if (mag > 1 + 1e-12) throw new EngineeringError('gamma-exceeds-one', `|Gamma| = ${mag} exceeds 1: the load is not passive`, { quantity: '|Gamma|', value: mag });
  const m = Math.min(mag, 1);
  const phaseDefined = m > PHASE_TOL;
  return {
    gamma: G,
    mag: m,
    phaseDeg: phaseDefined ? (carg(G) * 180) / Math.PI : null,   // null = undefined (matched: any angle satisfies Gamma = 0)
    phaseDefined,
    vswr: m >= 1 ? Infinity : (1 + m) / (1 - m),
    returnLossDb: returnLossDb(m),
    mismatchLossDb: mismatchLossDb(m),
    reflectedPowerFraction: m * m,
    deliveredPowerFraction: 1 - m * m,
  };
}
/** Return loss RL = -20 log10 |Gamma| in dB. A matched load (|Gamma| = 0) is +Infinity; total reflection (|Gamma| = 1) is 0 dB. */
export function returnLossDb(m) {
  requireNonNegative(m, '|Gamma|'); if (m > 1 + 1e-12) throw new EngineeringError('gamma-exceeds-one', `|Gamma| = ${m} exceeds 1: the load is not passive`, { quantity: '|Gamma|', value: m });
  const x = Math.min(m, 1);
  return x === 0 ? Infinity : -20 * Math.log10(x) + 0;   // + 0 turns -0 into 0 (a total-reflection limit must not print "-0 dB")
}
/** Mismatch loss ML = -10 log10(1 - |Gamma|^2) in dB: the power not delivered because of the reflection. 0 dB when matched, +Infinity at total reflection. */
export function mismatchLossDb(m) {
  requireNonNegative(m, '|Gamma|'); if (m > 1 + 1e-12) throw new EngineeringError('gamma-exceeds-one', `|Gamma| = ${m} exceeds 1: the load is not passive`, { quantity: '|Gamma|', value: m });
  const x = Math.min(m, 1);
  return x >= 1 ? Infinity : x === 0 ? 0 : -10 * Math.log10(1 - x * x) + 0;
}
/** VSWR from |Gamma|. |Gamma| = 1 is +Infinity. */
export function vswrFromMag(m) { requireNonNegative(m, '|Gamma|'); if (m > 1) throw new EngineeringError('gamma-exceeds-one', '|Gamma| cannot exceed 1 for a passive load'); return m === 1 ? Infinity : (1 + m) / (1 - m); }
/** |Gamma| from VSWR >= 1 (Infinity gives 1). */
export function magFromVswr(s) { if (s === Infinity) return 1; requireFinite(s, 'VSWR'); if (s < 1) throw new EngineeringError('vswr-below-one', `VSWR cannot be below 1, got ${s}`, { quantity: 'VSWR', value: s }); return (s - 1) / (s + 1); }

/** Wavelength on the line: lambda_g = vf c / f. */
export function guidedWavelength(fHz, vf, c) { requirePositive(fHz, 'frequency', 'Hz'); requirePositive(vf, 'velocity factor'); if (vf > 1) throw new EngineeringError('velocity-factor-above-one', `velocity factor ${vf} exceeds 1 (a wave cannot outrun light in the dielectric)`, { quantity: 'velocity factor', value: vf }); return (vf * c) / fHz; }

/**
 * Input impedance of a line of length `lengthWavelengths` (in guided wavelengths) terminated in ZL.
 * Lossy line: give `attenuationNpPerWavelength` (alpha * lambda_g, in nepers per wavelength). Uses the reflection-coefficient form
 * so tan(beta l) = infinity (quarter wave) and open/short terminations need no special cases.
 */
export function lineInput(ZL, Z0, lengthWavelengths, { attenuationNpPerWavelength = 0, allowActive = false } = {}) {
  requireFinite(lengthWavelengths, 'line length', 'wavelengths'); requireNonNegative(attenuationNpPerWavelength, 'attenuation', 'Np/wavelength');
  const G = gammaFromZ(ZL, Z0, { allowActive });
  const Gline = gammaAlongLine(G, lengthWavelengths, attenuationNpPerWavelength);
  return { Zin: zFromGamma(Gline, Z0), gammaIn: Gline };
}
/**
 * Reflection coefficient seen `lengthWavelengths` toward the generator: Gamma(d) = Gamma_L e^{-2 gamma d}, gamma = alpha + j beta, beta = 2 pi / lambda_g,
 * so the magnitude falls as e^{-2 alpha d} and the phase decreases by 4 pi d (clockwise on the Smith chart). Lossless when the attenuation is 0.
 */
export function gammaAlongLine(G, lengthWavelengths, attenuationNpPerWavelength = 0) {
  requireFinite(lengthWavelengths, 'line length', 'wavelengths'); requireNonNegative(attenuationNpPerWavelength, 'attenuation', 'Np/wavelength');
  return cmul(G, cpolar(Math.exp(-2 * attenuationNpPerWavelength * lengthWavelengths), -2 * (2 * Math.PI) * lengthWavelengths));
}

/** Quarter-wave transformer between two real impedances: Z_T = sqrt(Z_source Z_load). */
export function quarterWave(Zsource, Rload) {
  requirePositive(Zsource, 'source impedance', 'ohm');
  if (typeof Rload !== 'number') throw new EngineeringError('complex-load-unsupported', 'a quarter-wave transformer matches a real load only; a complex load first needs a series reactance or a line section that makes it real', { suggestion: 'transform the load to a real impedance at a voltage maximum or minimum' });
  requirePositive(Rload, 'load resistance', 'ohm');
  return Math.sqrt(Zsource * Rload);
}

/** Distance from the load to the first voltage maximum, in wavelengths (0 <= d < 0.5). Undefined (null) for a matched load. */
export function firstVoltageMaxWavelengths(G) {
  const m = cabs(G); if (m <= PHASE_TOL) return null;
  let phi = carg(G); if (phi < 0) phi += 2 * Math.PI;                       // 0..2pi
  return phi / (4 * Math.PI);
}
/** Electrical length: theta = 2 pi l / lambda_g. */
export function electricalLengthDeg(physicalM, lambdaGm) { requireNonNegative(physicalM, 'length', 'm'); requirePositive(lambdaGm, 'guided wavelength', 'm'); return (360 * physicalM) / lambdaGm; }
export { rad as degToRad };
