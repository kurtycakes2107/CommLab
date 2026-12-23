// Physical constants, dB helpers, erfc/Q (from the engine), Bessel J, number and unit formatting
// Recovered from CommsLab v34 (main script lines 44-113).
// The physical constants now come from src/engine/constants.js (one definition, with its source and derivation); ETA0 is the
// CODATA 2022 free-space impedance derived there (376.730313411 ohm), 0.7 ppb below the CODATA 2018 value this file used before.
import { PRECISE } from '../engine/constants.js';
import { erfc as engineErfc, qfunc } from '../engine/digital.js';

/** Speed of light in vacuum, m/s (exact by definition of the metre). The one value every model uses. */
export var C_LIGHT = PRECISE.c;
export var KB = PRECISE.k,
  T0 = PRECISE.T0,
  R50 = 50,
  ETA0 = PRECISE.Z0;
export var FSPL_MHZ_KM = 20 * Math.log10(4 * Math.PI * 1e9 / C_LIGHT),
  FSPL_GHZ_KM = FSPL_MHZ_KM + 60,
  K_T0_DBM_HZ = 10 * Math.log10(KB * T0 / 1e-3);
export var toDB = function toDB(x) {
    return 10 * Math.log10(x);
  },
  fromDB = function fromDB(x) {
    return Math.pow(10, x / 10);
  };
export var clamp = function clamp(x, a, b) {
  return Math.min(b, Math.max(a, x));
};
/**
 * erfc and the Gaussian tail Q for the app's displays. Both are the engine's (src/engine/digital.js, accurate to about 1e-15 relative); this file
 * used to carry a 1.2e-7 relative-error fit. The only difference here is that the engine throws on NaN and the display code must not: NaN in, NaN out.
 */
export function erfc(x) {
  return Number.isNaN(x) ? NaN : engineErfc(x);
}
export var Q = function Q(x) {
  return Number.isNaN(x) ? NaN : qfunc(x);
};
export function besselJ(n, x) {
  var N = Math.max(360, Math.ceil(8 * (Math.abs(x) + n)));
  var s = 0;
  for (var i = 0; i < N; i++) {
    var t = Math.PI * (i + .5) / N;
    s += Math.cos(n * t - x * Math.sin(t));
  }
  return s / N;
}
export var vToDbm = function vToDbm(v) {
  return 10 * Math.log10(Math.max(1e-30, v * v / (2 * R50)) / 1e-3);
};
export function fmtF(mhz) {
  var d = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : 3;
  var a = Math.abs(mhz);
  if (a >= 1000) return (mhz / 1000).toFixed(d) + ' GHz';
  if (a >= 1) return mhz.toFixed(a >= 100 ? 2 : d) + ' MHz';
  return (mhz * 1000).toFixed(a >= 0.1 ? 0 : 2) + ' kHz';
}
export function fmtHz(hz) {
  var d = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : 2;
  var a = Math.abs(hz);
  if (a >= 1e9) return (hz / 1e9).toFixed(d) + ' GHz';
  if (a >= 1e6) return (hz / 1e6).toFixed(d) + ' MHz';
  if (a >= 1e3) return (hz / 1e3).toFixed(d) + ' kHz';
  return hz.toFixed(d) + ' Hz';
}
export function fmtBps(b) {
  var a = Math.abs(b);
  if (a >= 1e9) return (b / 1e9).toFixed(2) + ' Gb/s';
  if (a >= 1e6) return (b / 1e6).toFixed(2) + ' Mb/s';
  if (a >= 1e3) return (b / 1e3).toFixed(2) + ' kb/s';
  return b.toFixed(1) + ' b/s';
}
export function fmtW(w) {
  if (w <= 0) return '0 W';
  var a = w;
  if (a >= 1) return a.toFixed(2) + ' W';
  if (a >= 1e-3) return (a * 1e3).toFixed(2) + ' mW';
  if (a >= 1e-6) return (a * 1e6).toFixed(2) + ' µW';
  if (a >= 1e-9) return (a * 1e9).toFixed(2) + ' nW';
  if (a >= 1e-12) return (a * 1e12).toFixed(2) + ' pW';
  if (a >= 1e-15) return (a * 1e15).toFixed(2) + ' fW';
  return a.toExponential(2) + ' W';
}
export var dec = function dec(x) {
  var d = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : 2;
  return Number.isFinite(x) ? x.toFixed(d) : '–';
};
