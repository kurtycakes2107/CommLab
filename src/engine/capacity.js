// Shannon-Hartley channel capacity. Pure functions. Says what is held fixed in every sweep.
//
//   C = B log2(1 + S/N),   N = N0 B   (N0 = k T_sys, one-sided noise power spectral density in W/Hz)
//
// Three ways to sweep, and they give three different curves:
//   fixed-power  S constant, N0 constant: C(B) = B log2(1 + S/(N0 B)) rises with B and tends to S/(N0 ln 2) = 1.4427 S/N0.
//   fixed-snr    S/N constant (the signal power scales with B): C = B log2(1+SNR), linear in B, no asymptote.
//   fixed-n0     alias of fixed-power with N0 stated explicitly.
// "Capacity" is a theoretical upper limit for an AWGN channel of flat noise density and ideal coding; it is not the
// throughput of any real modem, and it is not guaranteed by a link budget.
//
// Reference: C. E. Shannon, "A Mathematical Theory of Communication," Bell System Technical Journal 27 (1948); the
// minimum Eb/N0 of ln 2 (-1.592 dB) follows from the limit B -> infinity at C = R.

import { requirePositive, requireNonNegative, requireFinite, EngineeringError } from './quantity.js';

export function capacity(B, snrLinear) { requirePositive(B, 'bandwidth', 'Hz'); requireNonNegative(snrLinear, 'SNR (linear)'); return B * Math.log2(1 + snrLinear); }
export function capacityFixedPower(B, S, N0) { requirePositive(B, 'bandwidth', 'Hz'); requirePositive(S, 'signal power', 'W'); requirePositive(N0, 'noise density', 'W/Hz'); return B * Math.log2(1 + S / (N0 * B)); }
/** Limit of capacityFixedPower as B -> infinity: S / (N0 ln 2). */
export function widebandLimit(S, N0) { requirePositive(S, 'signal power', 'W'); requirePositive(N0, 'noise density', 'W/Hz'); return S / (N0 * Math.LN2); }
export function spectralEfficiency(bitRate, B) { requirePositive(B, 'bandwidth', 'Hz'); requireNonNegative(bitRate, 'bit rate', 'bit/s'); return bitRate / B; }
/** SNR (linear) needed for rate R in bandwidth B: 2^(R/B) - 1. */
export function requiredSnr(R, B) { requireNonNegative(R, 'rate', 'bit/s'); requirePositive(B, 'bandwidth', 'Hz'); return Math.pow(2, R / B) - 1; }
/** Eb/N0 at capacity for spectral efficiency eta = R/B: (2^eta - 1)/eta. Tends to ln 2 as eta -> 0. */
export function ebN0AtCapacity(eta) { requirePositive(eta, 'spectral efficiency', 'bit/s/Hz'); return (Math.pow(2, eta) - 1) / eta; }
export const SHANNON_LIMIT_EBN0 = Math.LN2;                               // linear, -1.5917 dB
/** Eb/N0 from SNR: SNR = (Eb/N0)(R/B), so Eb/N0 = SNR B / R. */
export function ebN0FromSnr(snrLinear, B, R) { requireNonNegative(snrLinear, 'SNR (linear)'); requirePositive(B, 'bandwidth', 'Hz'); requirePositive(R, 'bit rate', 'bit/s'); return (snrLinear * B) / R; }
/** Es/N0 from SNR for symbol rate Rs: SNR = (Es/N0)(Rs/B). The identity is exact when the noise bandwidth B is the one the SNR is quoted in. */
export function esN0FromSnr(snrLinear, B, Rs) { requireNonNegative(snrLinear, 'SNR (linear)'); requirePositive(B, 'bandwidth', 'Hz'); requirePositive(Rs, 'symbol rate', 'baud'); return (snrLinear * B) / Rs; }

/** Sweep helper that records what is constant, so a plot can print it. */
export function sweepBandwidth({ mode, S, N0, snr, Bmin, Bmax, points = 61 }) {
  if (mode !== 'fixed-power' && mode !== 'fixed-snr' && mode !== 'fixed-n0') throw new EngineeringError('unknown-sweep-mode', `mode must be fixed-power, fixed-snr or fixed-n0, got "${mode}"`);
  requirePositive(Bmin, 'minimum bandwidth', 'Hz'); requirePositive(Bmax, 'maximum bandwidth', 'Hz'); requireFinite(points, 'points');
  if (Bmax <= Bmin) throw new EngineeringError('invalid-range', 'maximum bandwidth must exceed the minimum');
  const rows = [];
  for (let i = 0; i < points; i++) {
    const B = Bmin * Math.pow(Bmax / Bmin, i / (points - 1));
    rows.push({ B, C: mode === 'fixed-snr' ? capacity(B, snr) : capacityFixedPower(B, S, N0) });
  }
  return { mode, held: mode === 'fixed-snr' ? 'SNR constant (signal power scales with B)' : 'received signal power S and noise density N0 constant (noise power N = N0 B grows with B)', rows, limit: mode === 'fixed-snr' ? null : widebandLimit(S, N0) };
}
