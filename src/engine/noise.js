// Thermal noise and cascaded receiver noise. Pure functions.
//
// Governing equations (available-power noise model, every quantity referred to the SAME reference plane):
//   N      = k T B                              available thermal noise power from a source at T, in bandwidth B
//   F      = 10^(NF_dB/10)                      noise factor, defined with the source at the standard temperature T0 = 290 K
//   T_e    = T0 (F - 1)                         equivalent input noise temperature of a two-port
//   T_sys  = T_source + T_e
//   SNR_out = P_signal / [k B (T_source + T_e)] (signal power at the reference plane; valid for any source temperature)
//   Friis  F = F1 + (F2 - 1)/G1 + (F3 - 1)/(G1 G2) + ...        (linear G and F)
//   equivalently T_e = T_e1 + T_e2/G1 + T_e3/(G1 G2) + ...
//
// Passive attenuator (loss L >= 1 as a linear ratio, physical temperature Tp):
//   G = 1/L,   T_e = Tp (L - 1),   F = 1 + (Tp/T0)(L - 1).
//   F equals L (NF = loss in dB) ONLY when Tp = T0. A feeder at 20 K is not a "3 dB noise figure" device because its loss is
//   3 dB: it adds Tp(L-1), not T0(L-1). Derivation: in thermal equilibrium (source at Tp) the output noise is k Tp B; the
//   attenuator passes G k Tp B of it, so it must add (1-G) k Tp B = G k Tp (L-1) B referred to the output, i.e. T_e = Tp (L-1).
//
// Why SNR_out is not always SNR_in - NF: NF is defined with the source at T0. With the source at T_s,
//   SNR_in - SNR_out = 10 log10(1 + T_e/T_s),   which equals NF = 10 log10(1 + T_e/T0) only when T_s = T0.
//   At T_s = 20 K and T_e = 290 K the degradation is 10 log10(15.5) = 11.9 dB, not the 3.01 dB that NF = 3.01 dB suggests.
//
// Assumptions: linear, time-invariant stages; white thermal noise; matched (available power) at every interface; gain and
// noise figure constant over B; the stages' noise is independent. Does not model mixer image-band noise folding (a
// double-sideband NF is therefore the figure to enter for a mixer used with a single signal band), oscillator phase noise,
// or compression.
//
// References: H. T. Friis, "Noise figures of radio receivers," Proc. IRE 32(7), 1944. D. M. Pozar, Microwave Engineering
// (Wiley), noise-figure and cascade sections.

import { PRECISE, T0_STANDARD } from './constants.js';
import { EngineeringError, requirePositive, requireNonNegative, requireFinite, nfToFactor } from './quantity.js';

/** Available thermal noise power N = k T B in watts. T in kelvin (> 0), B in Hz (> 0). */
export function thermalNoiseW(T, B, k = PRECISE.k) {
  requirePositive(T, 'temperature', 'K'); requirePositive(B, 'noise bandwidth', 'Hz');
  return k * T * B;
}
export function thermalNoiseDbm(T, B, k = PRECISE.k) { return 10 * Math.log10(thermalNoiseW(T, B, k) / 1e-3); }
/** Noise power spectral density k T, in dBm/Hz (one-sided, available power). */
export function noiseDensityDbmHz(T, k = PRECISE.k) { requirePositive(T, 'temperature', 'K'); return 10 * Math.log10((k * T) / 1e-3); }

export const factorToTemperature = (F, T0 = T0_STANDARD) => { requireFinite(F, 'noise factor'); if (F < 1) throw new EngineeringError('noise-factor-below-one', `noise factor ${F} is below 1`); return T0 * (F - 1); };
export const temperatureToFactor = (Te, T0 = T0_STANDARD) => { requireNonNegative(Te, 'equivalent noise temperature', 'K'); return 1 + Te / T0; };

/**
 * Normalise one stage description to { name, kind, G, Te } (linear gain, equivalent input noise temperature in K).
 *   { name, kind:'active', gainDb, nfDb }                     amplifier / mixer, NF defined at T0
 *   { name, kind:'active', gainDb, teK }                      same, given as a temperature
 *   { name, kind:'passive', lossDb, tPhysK }                  attenuator / feeder / filter at physical temperature tPhysK (default T0)
 * A passive stage whose temperature equals T0 reproduces the textbook F = L exactly.
 */
export function normaliseStage(st, T0 = T0_STANDARD) {
  const name = st.name || 'stage';
  if (st.kind === 'passive' || st.lossDb !== undefined) {
    requireNonNegative(st.lossDb, `${name}: loss`, 'dB');
    const tp = st.tPhysK === undefined ? T0 : st.tPhysK;
    requireNonNegative(tp, `${name}: physical temperature`, 'K');
    const L = Math.pow(10, st.lossDb / 10);
    // tp === T0: use F = L directly, so the textbook case is bit-for-bit what the cascade formula gives with NF = loss.
    const F = tp === T0 ? L : 1 + (tp / T0) * (L - 1);
    return { name, kind: 'passive', G: 1 / L, Te: T0 * (F - 1), F, tPhysK: tp };
  }
  requireFinite(st.gainDb, `${name}: gain`, 'dB');
  let F;
  if (st.teK !== undefined) { requireNonNegative(st.teK, `${name}: noise temperature`, 'K'); F = 1 + st.teK / T0; }
  else F = nfToFactor(st.nfDb);
  return { name, kind: 'active', G: Math.pow(10, st.gainDb / 10), Te: T0 * (F - 1), F };
}

/**
 * Cascade a list of stages (first stage nearest the antenna).
 * @param {object[]} stages     see normaliseStage
 * @param {object}   o          { Tsource (K, > 0), B (Hz, > 0), Psig (W at the reference plane, optional), T0, k }
 * @returns per-stage and total gain, noise factor, noise figure, equivalent temperature, system temperature, noise powers
 *          and (when Psig is given) input/output SNR, the degradation, and what the "subtract NF" shortcut would have said.
 */
export function cascade(stages, o) {
  const T0 = o.T0 === undefined ? T0_STANDARD : o.T0, k = o.k === undefined ? PRECISE.k : o.k;
  requirePositive(o.Tsource, 'source temperature', 'K'); requirePositive(o.B, 'noise bandwidth', 'Hz');
  if (!Array.isArray(stages) || stages.length === 0) throw new EngineeringError('empty-cascade', 'a receiver needs at least one stage');
  const ns = stages.map((s) => normaliseStage(s, T0));
  let F = 1, Gacc = 1;
  const rows = ns.map((s, i) => {
    // Friis in noise-factor form, summed in the order F1 + (F2-1)/G1 + ...
    F += i === 0 ? s.F - 1 : (s.F - 1) / Gacc;
    const teIn = s.Te / Gacc;                      // this stage's contribution to T_e at the receiver input
    Gacc *= s.G;
    return { name: s.name, kind: s.kind, G: s.G, gainDb: 10 * Math.log10(s.G), F: s.F, nfDb: 10 * Math.log10(s.F), Te: s.Te, teInputReferred: teIn, cumGain: Gacc, cumNfDb: 10 * Math.log10(F), tPhysK: s.tPhysK };
  });
  const Te = T0 * (F - 1);
  rows.forEach((r) => { r.shareOfTe = Te > 0 ? r.teInputReferred / Te : 0; });
  const Tsys = o.Tsource + Te;
  const Nin = k * o.Tsource * o.B, Nsys = k * Tsys * o.B;
  const out = { stages: rows, G: Gacc, gainDb: 10 * Math.log10(Gacc), F, nfDb: 10 * Math.log10(F), Te, Tsys, Nin, Nsys, NoutW: Nsys * Gacc };
  if (o.Psig !== undefined) {
    requirePositive(o.Psig, 'signal power', 'W');
    out.snrInDb = 10 * Math.log10(o.Psig / Nin);
    out.snrOutDb = 10 * Math.log10(o.Psig / Nsys);
    out.degradationDb = out.snrInDb - out.snrOutDb;                       // = 10 log10(1 + Te/Ts)
    out.snrOutByNfShortcutDb = out.snrInDb - out.nfDb;                    // what "SNR_out = SNR_in - NF" would claim
    out.nfShortcutErrorDb = out.snrOutByNfShortcutDb - out.snrOutDb;      // 0 when Tsource = T0, otherwise the shortcut is wrong by this much
  }
  return out;
}

/** Minimum detectable signal (W at the reference plane) for a required SNR: S_min = SNR_req k (T_s + T_e) B. */
export function minDetectableSignalW(snrReqDb, Tsys, B, k = PRECISE.k) {
  requireFinite(snrReqDb, 'required SNR', 'dB'); requirePositive(Tsys, 'system noise temperature', 'K'); requirePositive(B, 'noise bandwidth', 'Hz');
  return Math.pow(10, snrReqDb / 10) * k * Tsys * B;
}

/** Cascade two orderings of the same stages and report the difference (e.g. LNA before or after a lossy feeder). */
export function compareOrders(a, b, o) {
  const A = cascade(a, o), Bc = cascade(b, o);
  return { a: A, b: Bc, nfDifferenceDb: Bc.nfDb - A.nfDb, teDifferenceK: Bc.Te - A.Te };
}
