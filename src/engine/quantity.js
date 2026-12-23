// Dimension-checked unit conversion, decibel helpers and engineering validation errors.
// Pure functions, no DOM, no React.
//
// Why a unit table instead of bare multipliers: converting a frequency with a time factor, or adding dBm to dBm as if it
// were a ratio, are the mistakes this module refuses to let through. `convert(5, 'MHz', 'ns')` throws a DimensionError that
// names both dimensions; it does not return a number.
//
// Decibel vocabulary used here (and by every module in src/engine):
//   dB     a ratio of two powers: 10 log10(P2/P1). Relative, no reference.
//   dB(A)  a ratio of two amplitudes (volts, amps, fields) across the SAME impedance: 20 log10(V2/V1).
//   dBm    absolute power, 10 log10(P / 1 mW).       dBW   absolute power, 10 log10(P / 1 W).      dBm = dBW + 30.
//   dBi    antenna gain over an isotropic radiator;  dBd   over a half-wave dipole;  dBi = dBd + 2.15.
//   NF     noise figure in dB = 10 log10(F), F the linear noise factor (F >= 1 for a passive or active two-port at T0).

import { MATH } from './constants.js';

export class EngineeringError extends Error {
  /**
   * @param {string} code     stable identifier, e.g. 'non-positive-bandwidth'
   * @param {string} message  what is wrong, in engineering terms
   * @param {object} [info]   { quantity, value, unit, suggestion }
   */
  constructor(code, message, info = {}) {
    super(message);
    this.name = 'EngineeringError';
    this.code = code;
    Object.assign(this, info);
  }
}
export class DimensionError extends EngineeringError {
  constructor(from, to, dimFrom, dimTo) {
    super('dimension-mismatch', `cannot convert ${from} (${dimFrom}) to ${to} (${dimTo})`, { suggestion: `use a unit of dimension ${dimFrom}` });
    this.name = 'DimensionError';
  }
}

// ---- validation helpers (throw EngineeringError, never return NaN) ----------------------------------------------------
export function requireFinite(x, name, unit = '') {
  if (typeof x !== 'number' || !Number.isFinite(x)) throw new EngineeringError('non-finite-input', `${name} must be a finite number${unit ? ' in ' + unit : ''}`, { quantity: name, value: x, unit });
  return x;
}
export function requirePositive(x, name, unit = '') {
  requireFinite(x, name, unit);
  if (!(x > 0)) throw new EngineeringError('non-positive-input', `${name} must be greater than zero${unit ? ' (' + unit + ')' : ''}, got ${x}`, { quantity: name, value: x, unit, suggestion: `enter a ${name} above 0` });
  return x;
}
export function requireNonNegative(x, name, unit = '') {
  requireFinite(x, name, unit);
  if (x < 0) throw new EngineeringError('negative-input', `${name} cannot be negative${unit ? ' (' + unit + ')' : ''}, got ${x}`, { quantity: name, value: x, unit });
  return x;
}
export function requireRange(x, lo, hi, name, unit = '') {
  requireFinite(x, name, unit);
  if (x < lo || x > hi) throw new EngineeringError('out-of-range', `${name} must be between ${lo} and ${hi}${unit ? ' ' + unit : ''}, got ${x}`, { quantity: name, value: x, unit });
  return x;
}

// ---- unit table -------------------------------------------------------------------------------------------------------
// Each unit: dimension, factor to the SI base unit of that dimension, optional offset (temperature only).
// Bit rate and symbol rate share a dimension tag only with themselves: bit/s and baud are not interchangeable without the
// bits per symbol, so there is no conversion between them here (use bitRate / symbolRate below).
const U = {};
function add(dim, base, list) { for (const [name, f, off = 0] of list) U[name] = { dim, factor: f, offset: off }; U[base] = U[base] || { dim, factor: 1, offset: 0 }; }
add('frequency', 'Hz', [['Hz', 1], ['kHz', 1e3], ['MHz', 1e6], ['GHz', 1e9], ['THz', 1e12]]);
add('time', 's', [['s', 1], ['ms', 1e-3], ['us', 1e-6], ['µs', 1e-6], ['ns', 1e-9], ['ps', 1e-12]]);
add('power', 'W', [['W', 1], ['mW', 1e-3], ['uW', 1e-6], ['µW', 1e-6], ['nW', 1e-9], ['pW', 1e-12], ['kW', 1e3]]);
add('voltage', 'V', [['V', 1], ['mV', 1e-3], ['uV', 1e-6], ['µV', 1e-6], ['kV', 1e3]]);
add('current', 'A', [['A', 1], ['mA', 1e-3], ['uA', 1e-6], ['µA', 1e-6]]);
add('resistance', 'ohm', [['ohm', 1], ['Ω', 1], ['kohm', 1e3], ['kΩ', 1e3], ['Mohm', 1e6], ['MΩ', 1e6], ['mohm', 1e-3], ['mΩ', 1e-3]]);
add('inductance', 'H', [['H', 1], ['mH', 1e-3], ['uH', 1e-6], ['µH', 1e-6], ['nH', 1e-9], ['pH', 1e-12]]);
add('capacitance', 'F', [['F', 1], ['mF', 1e-3], ['uF', 1e-6], ['µF', 1e-6], ['nF', 1e-9], ['pF', 1e-12]]);
add('length', 'm', [['m', 1], ['km', 1e3], ['cm', 1e-2], ['mm', 1e-3], ['um', 1e-6], ['µm', 1e-6], ['mi', 1609.344], ['ft', 0.3048]]);
add('angle', 'rad', [['rad', 1], ['deg', Math.PI / 180], ['°', Math.PI / 180]]);
add('temperature', 'K', [['K', 1], ['C', 1, 273.15], ['°C', 1, 273.15]]);   // kelvin = celsius + 273.15  (offset applied after the factor)
add('conductance', 'S', [['S', 1], ['mS', 1e-3], ['uS', 1e-6], ['µS', 1e-6]]);        // siemens: conductance, susceptance and admittance magnitude
add('bitrate', 'bit/s', [['bit/s', 1], ['b/s', 1], ['bps', 1], ['kbit/s', 1e3], ['kb/s', 1e3], ['kbps', 1e3], ['Mbit/s', 1e6], ['Mb/s', 1e6], ['Mbps', 1e6], ['Gbit/s', 1e9], ['Gb/s', 1e9], ['Gbps', 1e9]]);
add('symbolrate', 'baud', [['baud', 1], ['Bd', 1], ['kBd', 1e3], ['MBd', 1e6], ['GBd', 1e9]]);

export const UNITS = Object.freeze(Object.fromEntries(Object.entries(U).map(([k, v]) => [k, Object.freeze(v)])));

// Several spellings of the same unit are accepted by convert (ASCII 'u' for micro, 'ohm' for the omega sign, 'bps' for b/s, 'C' for degrees Celsius).
// A selector should list each unit once, in the spelling the course uses; every name below is an alias of the one it points to and is left out of the list.
const ALIAS_OF = Object.freeze({
  ohm: 'Ω', kohm: 'kΩ', Mohm: 'MΩ', mohm: 'mΩ', us: 'µs', uW: 'µW', uV: 'µV', uA: 'µA', uH: 'µH', uF: 'µF', um: 'µm', uS: 'µS', C: '°C', deg: '°',
  'bit/s': 'b/s', 'kbit/s': 'kb/s', 'Mbit/s': 'Mb/s', 'Gbit/s': 'Gb/s', bps: 'b/s', kbps: 'kb/s', Mbps: 'Mb/s', Gbps: 'Gb/s', Bd: 'baud',
});
for (const [a, c] of Object.entries(ALIAS_OF)) if (!U[a] || !U[c] || U[a].dim !== U[c].dim || U[a].factor !== U[c].factor || U[a].offset !== U[c].offset) throw new Error(`unit alias table is wrong for ${a} -> ${c}`);
/** The units of the same dimension as `unit`, each once (aliases left out), in table order. Throws for an unknown unit. */
export function compatibleUnits(unit) {
  const dim = dimensionOf(unit);
  return Object.keys(U).filter((k) => U[k].dim === dim && !(k in ALIAS_OF));
}
/** The listed spelling of a unit (itself unless it is an alias). */
export const canonicalUnit = (unit) => { dimensionOf(unit); return ALIAS_OF[unit] || unit; };
export function dimensionOf(unit) {
  const u = U[unit];
  if (!u) throw new EngineeringError('unknown-unit', `unknown unit "${unit}"`, { suggestion: 'supported: ' + Object.keys(U).join(', ') });
  return u.dim;
}

/**
 * Convert `value` from unit `from` to unit `to`. Throws DimensionError if the dimensions differ and EngineeringError for an
 * unknown unit, a non-finite value, or a temperature below absolute zero. Does not round.
 */
export function convert(value, from, to) {
  requireFinite(value, 'value');
  const a = U[from], b = U[to];
  if (!a) dimensionOf(from);
  if (!b) dimensionOf(to);
  if (a.dim !== b.dim) throw new DimensionError(from, to, a.dim, b.dim);
  const si = value * a.factor + a.offset;
  if (a.dim === 'temperature' && si < 0) throw new EngineeringError('below-absolute-zero', `${value} ${from} is below absolute zero`, { quantity: 'temperature', value, unit: from });
  return (si - b.offset) / b.factor;
}

/**
 * A number with a unit. Immutable. `to(unit)` converts through the unit table and throws DimensionError for a unit of another dimension (a length
 * cannot become a frequency). Temperatures are absolute temperatures: 17 °C is 290.15 K, and a value below absolute zero is refused.
 * A temperature DIFFERENCE is not a temperature: do not convert it here (the offset would be applied to it).
 */
export class Quantity {
  constructor(value, unit) {
    requireFinite(value, 'value', unit);
    this.dimension = dimensionOf(unit);
    this.value = value; this.unit = unit;
    if (this.dimension === 'temperature') convert(value, unit, 'K');   // refuses a value below absolute zero
    Object.freeze(this);
  }
  /** The same quantity expressed in `unit`. */
  to(unit) { return new Quantity(convert(this.value, this.unit, unit), unit); }
  /** The number of this quantity in `unit`. */
  valueIn(unit) { return convert(this.value, this.unit, unit); }
  toString() { return `${this.value} ${this.unit}`; }
}

// ---- decibels -----------------------------------------------------------------------------------------------------------
/** Power ratio (linear) to dB. 0 gives -Infinity (a true limit: no power), negative or non-finite throws. */
export function powerRatioToDb(r) {
  if (typeof r !== 'number' || Number.isNaN(r)) throw new EngineeringError('non-finite-input', 'power ratio must be a number', { value: r });
  if (r < 0) throw new EngineeringError('negative-power-ratio', `a power ratio cannot be negative (got ${r}); a negative value usually means a sign error upstream`, { value: r });
  return 10 * Math.log10(r);
}
export const dbToPowerRatio = (db) => { requireFinite(db, 'dB value', 'dB'); return Math.pow(10, db / 10); };
/** Amplitude ratio to dB (20 log10). Valid as a power ratio only when both amplitudes are across the same impedance. */
export function amplitudeRatioToDb(r) {
  if (typeof r !== 'number' || Number.isNaN(r)) throw new EngineeringError('non-finite-input', 'amplitude ratio must be a number', { value: r });
  return 20 * Math.log10(Math.abs(r));
}
export const dbToAmplitudeRatio = (db) => { requireFinite(db, 'dB value', 'dB'); return Math.pow(10, db / 20); };

export function wattsToDbm(w) { return powerRatioToDb(w / 1e-3); }
export function dbmToWatts(dbm) { requireFinite(dbm, 'power', 'dBm'); return 1e-3 * Math.pow(10, dbm / 10); }
export function wattsToDbw(w) { return powerRatioToDb(w); }
export function dbwToWatts(dbw) { requireFinite(dbw, 'power', 'dBW'); return Math.pow(10, dbw / 10); }
export const dbmToDbw = (dbm) => dbm - 30;
export const dbwToDbm = (dbw) => dbw + 30;

export const dbiToDbd = (dbi) => dbi - MATH.DIPOLE_OVER_ISOTROPIC_DB;
export const dbdToDbi = (dbd) => dbd + MATH.DIPOLE_OVER_ISOTROPIC_DB;

/** Noise figure (dB) to linear noise factor F. Not valid below 0 dB for a passive/active two-port referred to T0. */
export function nfToFactor(nfDb) {
  requireFinite(nfDb, 'noise figure', 'dB');
  if (nfDb < 0) throw new EngineeringError('negative-noise-figure', `noise figure ${nfDb} dB is below 0 dB; F < 1 would mean the device removes noise from a source at T0`, { quantity: 'noise figure', value: nfDb, unit: 'dB', suggestion: 'use 0 dB or more' });
  return Math.pow(10, nfDb / 10);
}
export function factorToNf(F) {
  requireFinite(F, 'noise factor');
  if (F < 1) throw new EngineeringError('noise-factor-below-one', `noise factor ${F} is below 1`, { quantity: 'noise factor', value: F });
  return 10 * Math.log10(F);
}

// ---- voltage conventions ------------------------------------------------------------------------------------------------
// For a sine: Vrms = Vpk/sqrt(2), Vpp = 2 Vpk. Power into a resistance R: P = Vrms^2 / R = Vpk^2 / (2R).
export const peakToRms = (vpk) => vpk / Math.SQRT2;
export const rmsToPeak = (vrms) => vrms * Math.SQRT2;
export const peakToPeak = (vpk) => 2 * vpk;
export function sinePower(vpk, rOhm) { requirePositive(rOhm, 'resistance', 'ohm'); return (vpk * vpk) / (2 * rOhm); }
export function dbmFromVrms(vrms, rOhm) { requirePositive(rOhm, 'resistance', 'ohm'); return wattsToDbm((vrms * vrms) / rOhm); }
export function dbvFromVrms(vrms) { return amplitudeRatioToDb(vrms); }
/** dBm to dBV across R: V = sqrt(P R). dBV = dBm + 10 log10(R/1000) - 30 + 30 ... computed directly to avoid slips. */
export function dbmToDbv(dbm, rOhm) { return dbvFromVrms(Math.sqrt(dbmToWatts(dbm) * rOhm)); }

// ---- rates --------------------------------------------------------------------------------------------------------------
export function bitRate(symbolRateBaud, bitsPerSymbol, codeRate = 1) {
  requirePositive(symbolRateBaud, 'symbol rate', 'baud'); requirePositive(bitsPerSymbol, 'bits per symbol');
  if (!(codeRate > 0 && codeRate <= 1)) throw new EngineeringError('invalid-code-rate', `code rate must be in (0, 1], got ${codeRate}`, { quantity: 'code rate', value: codeRate });
  return symbolRateBaud * bitsPerSymbol * codeRate;
}
export function symbolRate(bitRateBps, bitsPerSymbol, codeRate = 1) {
  requirePositive(bitRateBps, 'bit rate', 'bit/s'); requirePositive(bitsPerSymbol, 'bits per symbol');
  if (!(codeRate > 0 && codeRate <= 1)) throw new EngineeringError('invalid-code-rate', `code rate must be in (0, 1], got ${codeRate}`, { quantity: 'code rate', value: codeRate });
  return bitRateBps / (bitsPerSymbol * codeRate);
}
