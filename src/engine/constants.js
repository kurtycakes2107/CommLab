// Physical constants for the engineering engine. No React, no DOM, no imports: usable from tests and workers.
//
// Two sets are offered and every function in src/engine that depends on a constant takes the set explicitly
// (default PRECISE), so a result never silently depends on a global switch.
//
//   PRECISE   current SI values. c, h, e, k, N_A are exact since the 2019 redefinition of the SI (BIPM SI Brochure,
//             9th edition). mu0, eps0 and Z0 are no longer exact: they are derived here from the exact constants and the
//             fine-structure constant alpha, using alpha^-1 = 137.035999177 (the CODATA 2022 recommended value, relative
//             standard uncertainty 1.6e-10). The derivation is written out below so it can be re-checked by hand, and
//             tests/engine-constants.test.js re-derives it independently.
//   TEXTBOOK  the rounded constants of the course texts: c = 3e8 m/s, k = 1.38e-23 J/K, T0 = 290 K, Z0 = 377 ohm
//             (120 pi gives 376.99). Practice problems keep using these on purpose (see TODO.md), so answers that were
//             set with them still check.
//
// Sources: BIPM, "The International System of Units (SI)", 9th edition (2019) for the exact values; NIST / CODATA 2022 for
// alpha. The CODATA values were not downloaded in the session that wrote this file; they were recalled and cross-checked
// by deriving mu0, eps0 and Z0 from alpha and the exact constants and comparing the three with the published ones
// (1.25663706127e-6, 8.8541878188e-12, 376.730313412 -- agreement to the last published digit of each, see
// docs/VALIDATION_REPORT.md). Re-verify against https://physics.nist.gov/cuu/Constants/ before relying on digits beyond 9.

/** Exact by definition (2019 SI). */
export const EXACT = Object.freeze({
  c: 299792458,              // m/s, speed of light in vacuum
  h: 6.62607015e-34,         // J s, Planck constant
  e: 1.602176634e-19,        // C, elementary charge
  k: 1.380649e-23,           // J/K, Boltzmann constant
  NA: 6.02214076e23,         // 1/mol, Avogadro constant
});

/** CODATA 2022 recommended inverse fine-structure constant (measured, not exact). */
export const ALPHA_INV = 137.035999177;

const alpha = 1 / ALPHA_INV;
// mu0 = 2 h alpha / (e^2 c)  [H/m];   eps0 = 1 / (mu0 c^2)  [F/m];   Z0 = mu0 c  [ohm]
const mu0 = (2 * EXACT.h * alpha) / (EXACT.e * EXACT.e * EXACT.c);
const eps0 = 1 / (mu0 * EXACT.c * EXACT.c);
const z0 = mu0 * EXACT.c;

/** Reference ("standard") noise temperature, K. Defined by IEEE/IRE convention, not measured. */
export const T0_STANDARD = 290;

export const PRECISE = Object.freeze({
  mode: 'precise',
  label: 'Current SI values (CODATA 2022 for the derived ones)',
  c: EXACT.c,
  h: EXACT.h,
  e: EXACT.e,
  k: EXACT.k,
  T0: T0_STANDARD,
  mu0,
  eps0,
  Z0: z0,
});

export const TEXTBOOK = Object.freeze({
  mode: 'textbook',
  label: 'Textbook roundings (c = 3e8 m/s, k = 1.38e-23 J/K, Z0 = 377 ohm)',
  c: 3e8,
  h: 6.626e-34,
  e: 1.602e-19,
  k: 1.38e-23,
  T0: T0_STANDARD,
  mu0: 4e-7 * Math.PI,
  eps0: 8.854e-12,
  Z0: 377,
});

export const MATH = Object.freeze({
  LN2: Math.LN2,
  LN10: Math.LN10,
  SQRT2: Math.SQRT2,
  TWO_PI: 2 * Math.PI,
  /** dBi to dBd offset: a lossless half-wave dipole has directivity about 1.64, i.e. the conventional 2.15 dB over isotropic. */
  DIPOLE_OVER_ISOTROPIC_DB: 2.15,
});

/** Pick a constant set by name. Throws on anything else: a typo must not fall back to a default silently. */
export function constants(mode = 'precise') {
  if (mode === 'precise') return PRECISE;
  if (mode === 'textbook') return TEXTBOOK;
  throw new RangeError(`unknown constants mode "${mode}" (use "precise" or "textbook")`);
}
