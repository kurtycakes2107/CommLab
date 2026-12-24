// In-app regression runner: executes the independent reference cases against the engine and reports what ran.
//
// Each case compares engine output with an EXPECTED value that was not produced by the engine: a hand derivation written in the
// case, or a number from validation/reference_cases/engine-reference.json (numpy, scipy, mpmath, scikit-rf; src/engine/reference-data.js
// is generated from it). A case is "skipped" only if it could not run (and says why); skipped is never counted as passed.
//
// Result record per case: id, category, model, title, reference, points, tolerance, maxAbsErr, maxRelErr, maxLogErr (dB, for positive
// quantities), status ('pass' | 'fail' | 'skipped'), message.
//
// Category vocabulary (the Verification Center groups by these; a category with no cases shows as not implemented, not as passed):
//   analytical   hand-derived closed-form values
//   external     values from another implementation (mpmath, scipy, numpy, scikit-rf)
//   property     relations that must hold for every input of a family (monotonicity, round trips)
//   boundary     limits and invalid input (open, short, matched, refusals)
//   regression   production code paths (the Bench's link budget) against an independent reference, so a future edit that changes the numbers shows up
//   internal     two routes through the engine that must give the same number (an identity, a round trip, a power balance). A mistake that
//                both routes share would not show, so these catch edits that break one route, not errors in the underlying physics
//   statistical  seeded random experiments judged by a stated statistical rule: a z-score within 4, or the number of confidence intervals that
//                miss the true value within the binomial limit. Every seed is fixed and listed in the case, so a run gives the same numbers every time
//   (R01-R16 are tagged analytical: hand-derived expected values; together with R17 they are the 17 required engineering regression tests)
// Not implemented yet: instructor review (Content Review, module 13).

import { REFERENCE as R } from './reference-data.js';
import { ENGINE_VERSION } from './registry.js';
import { thermalNoiseDbm, cascade, factorToTemperature } from './noise.js';
import { fsplDb, twoRay, logDistance, freeSpace } from './propagation.js';
import { capacity, widebandLimit, SHANNON_LIMIT_EBN0 } from './capacity.js';
import { amPower, carsonBandwidth, superhet, pcmBitRate } from './analog.js';
import { gammaFromZ, zFromGamma, mismatch, lineInput, quarterWave, cx, cabs } from './rf.js';
import { nfToFactor, wattsToDbm, dbmToWatts, wattsToDbw, dbwToWatts, convert, DimensionError, EngineeringError } from './quantity.js';
import { erfc, qfunc, qinv, berBpsk, serQpsk, berUpperBound, berAwgn } from './digital.js';
import { lgam } from './special.js';
import { makeRng, gaussian, simulateBpskBer, clopperPearson, wilsonInterval, studentTQuantile, meanInterval, betaIncReg } from './statistics.js';
import { amplitudeSpectrum, peakBin } from './dsp.js';

export { C as makeCase };
export const CATEGORIES = [
  { id: 'analytical', label: 'Analytical reference cases', implemented: true },
  { id: 'external', label: 'External numerical reference cases', implemented: true },
  { id: 'property', label: 'Property-based testing', implemented: true },
  { id: 'boundary', label: 'Boundary-value testing', implemented: true },
  { id: 'regression', label: 'Regression testing', implemented: true },
  { id: 'internal', label: 'Internal consistency', implemented: true },
  { id: 'statistical', label: 'Statistical simulation testing', implemented: true },
  { id: 'review', label: 'Instructor content review', implemented: false, why: 'Module 13, Content Review, holds the register; it has no reviewer sign-off yet.' },
];

const HAND = 'hand derivation (shown in tests/engine/regression.test.js)';
const ROUNDED = ' - compared with the hand-derived value rounded to the digits shown in the title, so the recorded error is mostly that rounding';
const MP = 'mpmath, 50 digits (validation/scripts/generate_reference_cases.py)';
const SKRF = 'scikit-rf ' + R.provenance['scikit-rf'] + ' (validation/scripts/generate_reference_cases.py)';
const SCIPY = 'scipy ' + R.provenance.scipy + ' / numpy ' + R.provenance.numpy + ' (validation/scripts/generate_reference_cases.py)';

/** Compare lists of [actual, expected] pairs; tolerance { abs, rel } passes a pair if either bound holds. Infinity must match exactly. */
function compare(pairs, tol) {
  let maxAbs = 0, maxRel = 0, maxLog = 0, bad = null;
  pairs.forEach(([a, e, label], i) => {
    if (e === Infinity || e === -Infinity || e === null) { if (a !== e) bad = bad || `${label || i}: expected ${e}, got ${a}`; return; }
    if (!Number.isFinite(a)) { bad = bad || `${label || i}: got ${a}`; return; }
    const d = Math.abs(a - e), rel = e === 0 ? 0 : d / Math.abs(e);
    maxAbs = Math.max(maxAbs, d);
    // Relative and logarithmic error are recorded only where the expected value is larger than the absolute tolerance: below it
    // the point is at the noise floor (rounding of order 1e-15) and a "relative error of 100 %" would describe round-off, not the model.
    if (Math.abs(e) > (tol.abs || 0)) { maxRel = Math.max(maxRel, rel); if (a > 0 && e > 0) maxLog = Math.max(maxLog, Math.abs(10 * Math.log10(a / e))); }
    if (!(d <= (tol.abs || 0) || d <= (tol.rel || 0) * Math.abs(e))) bad = bad || `${label || i}: expected ${e}, got ${a}`;
  });
  return { points: pairs.length, maxAbsErr: maxAbs, maxRelErr: maxRel, maxLogErr: maxLog, ok: !bad, message: bad || '' };
}
const C = (id, category, model, title, reference, tol, fn) => ({ id, category, model, title, reference, tol, fn });

const cases = [];
// ---- the 17 required regression tests (analytical or hand derived; brief values) -----------------------------------------------
cases.push(
  C('R01', 'analytical', 'noise-cascade', 'Thermal noise, 290 K, 10 kHz: −133.975 dBm', HAND + ROUNDED, { abs: 5e-4 }, () => [[thermalNoiseDbm(290, 1e4), -133.975]]),
  C('R02', 'analytical', 'path-free-space', 'Free-space loss, 2.4 GHz, 1 km: 100.05 dB', HAND + ROUNDED, { abs: 5e-3 }, () => [[fsplDb(2.4e9, 1000), 100.05]]),
  C('R03', 'analytical', 'capacity', 'Shannon capacity, 1 MHz, 10 dB: 3.45943 Mbit/s', HAND + ROUNDED, { rel: 1e-6 }, () => [[capacity(1e6, 10), 3459430]]),
  C('R04', 'analytical', 'analog-am-fm-pcm', 'AM power, 100 W carrier, m = 0.8: 132 W total, 32 W sidebands, 16 W each', HAND, { abs: 1e-9 }, () => { const r = amPower(100, 0.8); return [[r.Pt, 132], [r.sidebandsTotal, 32], [r.sidebandEach, 16]]; }),
  C('R05', 'analytical', 'analog-am-fm-pcm', 'FM Carson bandwidth, 75 kHz and 15 kHz: 180 kHz', HAND, { abs: 1e-9 }, () => [[carsonBandwidth(75e3, 15e3), 180e3]]),
  C('R06', 'analytical', 'superhet', 'Superheterodyne, 1010 kHz, IF 455 kHz, high side: LO 1465 kHz, image 1920 kHz', HAND, { abs: 0 }, () => { const s = superhet({ fRF: 1010, fIF: 455 }); return [[s.fLO, 1465], [s.fImage, 1920]]; }),
  C('R07', 'analytical', 'rf-reflection', 'Smith chart: 100 + j50 Ω on 50 Ω, 0.125 λ: z = 2 + j1, Γ = 0.4 + j0.2, VSWR 2.618, RL 6.9897 dB, ML 0.9691 dB, Z_in = 50 − j50 Ω', HAND, { abs: 1e-6 }, () => {
    const G = gammaFromZ(cx(100, 50), 50), m = mismatch(G), z = lineInput(cx(100, 50), 50, 0.125).Zin;
    return [[G.re, 0.4], [G.im, 0.2], [m.mag, 0.4472135955], [m.phaseDeg, 26.565051], [m.vswr, 2.618033989], [m.returnLossDb, 6.9897], [m.mismatchLossDb, 0.9691], [z.re, 50], [z.im, -50]]; }),
  C('R08', 'analytical', 'rf-reflection', 'Perfect match: |Γ| 0, VSWR 1, ML 0 dB, RL +∞, phase undefined', HAND, { abs: 0 }, () => { const m = mismatch(gammaFromZ(cx(50, 0), 50)); return [[m.mag, 0], [m.vswr, 1], [m.mismatchLossDb, 0], [m.returnLossDb, Infinity], [m.phaseDeg, null]]; }),
  C('R09', 'analytical', 'rf-reflection', 'Quarter-wave transformer 50 Ω to 100 Ω: 70.710678 Ω', HAND, { abs: 5e-7 }, () => [[quarterWave(50, 100), 70.710678]]),
  C('R10', 'analytical', 'noise-cascade', 'NF 3.0102999566 dB at 290 K: F = 2, T_e = 290 K', HAND, { abs: 1e-6 }, () => { const F = nfToFactor(3.0102999566); return [[F, 2], [factorToTemperature(F), 290]]; }),
  C('R11', 'analytical', 'digital-ber', 'Coherent BPSK BER at Eb/N0 = 0 dB: 0.0786496', HAND, { abs: 5e-8 }, () => [[berBpsk(0), 0.0786496]]),
  C('R12', 'analytical', 'digital-ber', 'Coherent BPSK BER at Eb/N0 = 10 dB: 3.8721 × 10⁻⁶', HAND + ROUNDED, { rel: 1e-4 }, () => [[berBpsk(10), 3.8721e-6]]),
  C('R13', 'analytical', 'analog-am-fm-pcm', 'PCM, 8 kHz × 8 bit × 1 channel: 64 kbit/s', HAND, { abs: 0 }, () => [[pcmBitRate({ fsHz: 8e3, bitsPerSample: 8 }), 64e3]]),
  C('R14', 'analytical', 'dsp-spectrum', 'Single tone on a bin: peak bin, amplitude, DC bin, for rectangular, Hann, Hamming, Blackman and flat-top windows', HAND + '; per-window bin values from numpy', { rel: 1e-12, abs: 1e-12 }, () => {
    const { fs, N, k0, A, phase, dc, window } = R.tone, x = new Float64Array(N), out = [];
    for (let n = 0; n < N; n++) x[n] = A * Math.sin((2 * Math.PI * k0 * n) / N + phase) + dc;
    for (const w of ['rectangular', 'hann', 'hamming', 'blackman', 'flattop']) { const sp = amplitudeSpectrum(x, fs, w); out.push([peakBin(sp, 1), k0, w + ' peak bin'], [sp.amp[k0], A, w + ' amplitude'], [sp.amp[0], dc, w + ' DC'], [sp.amp[k0 + 1], window[w].bins[String(k0 + 1)], w + ' bin k0+1 (numpy)']); }
    return out; }),
  C('R15', 'analytical', 'rf-reflection', 'Matched lossless line: Z_in = Z₀ and VSWR 1 at 8 electrical lengths', HAND, { abs: 1e-12 }, () => [0, 0.01, 0.125, 0.25, 0.3333, 0.5, 0.77, 3.14159].flatMap((d) => { const r = lineInput(cx(50, 0), 50, d); return [[r.Zin.re, 50, 'Re d=' + d], [r.Zin.im, 0, 'Im d=' + d], [mismatch(r.gammaIn).vswr, 1, 'VSWR d=' + d]]; })),
  C('R16', 'analytical', 'constants-units', 'Power conversion: 0 dBm = 1 mW, 30 dBm = 1 W, −30 dBm = 1 µW, 0 dBW = 1 W', HAND, { rel: 1e-12, abs: 1e-12 }, () => [[dbmToWatts(0), 1e-3], [dbmToWatts(30), 1], [dbmToWatts(-30), 1e-6], [dbwToWatts(0), 1], [wattsToDbm(1e-3), 0], [wattsToDbm(1), 30], [wattsToDbm(1e-6), -30], [wattsToDbw(1), 0]]),
  C('R17', 'property', 'noise-cascade', 'Colder source: less source noise, higher SNR in and out, receiver noise remains, NF unchanged, SNR_in − NF wrong below T₀', HAND, { abs: 0 }, () => {
    const st = [{ kind: 'active', gainDb: 20, nfDb: 3 }, { kind: 'active', gainDb: 10, nfDb: 6 }], out = []; let prev = null;
    for (const Ts of [1000, 290, 100, 50, 20, 5]) {
      const r = cascade(st, { Tsource: Ts, B: 1e4, Psig: 1e-12 });
      out.push([r.Te > 0 ? 1 : 0, 1, 'Te>0 @' + Ts], [r.snrOutDb < r.snrInDb ? 1 : 0, 1, 'SNRout<SNRin @' + Ts], [r.nfDb, cascade(st, { Tsource: 290, B: 1e4 }).nfDb, 'NF const @' + Ts]);
      if (prev) out.push([r.Nin < prev.Nin ? 1 : 0, 1, 'noise falls @' + Ts], [r.snrOutDb > prev.snrOutDb ? 1 : 0, 1, 'SNRout rises @' + Ts]);
      if (Ts < 290) out.push([r.nfShortcutErrorDb > 0.1 ? 1 : 0, 1, 'shortcut wrong @' + Ts]);
      prev = r;
    } return out; }),
);
// ---- external references --------------------------------------------------------------------------------------------------
cases.push(
  C('X01', 'external', 'digital-ber', 'erfc at 17 points from −1.5 to 26', MP, { rel: 1e-12 }, () => R.erfc.map((r) => [erfc(r.x), r.erfc, 'x=' + r.x])),
  C('X02', 'external', 'digital-ber', 'Q(x) at 0, 1, 3, 5, 6', MP, { rel: 1e-12 }, () => R.qfunc.map((r) => [qfunc(r.x), r.q, 'x=' + r.x])),
  C('X03', 'external', 'digital-ber', 'BPSK BER at 9 values of Eb/N0 and QPSK symbol error at 3', MP, { rel: 1e-12 }, () => [...R.ber_bpsk.map((r) => [berBpsk(r.ebn0_db), r.ber, r.ebn0_db + ' dB']), ...R.ser_qpsk.map((r) => [serQpsk(r.ebn0_db), r.ser, 'SER ' + r.ebn0_db + ' dB'])]),
  C('X04', 'external', 'noise-cascade', 'Thermal noise at 6 (T, B) pairs', MP, { abs: 1e-10 }, () => R.thermal_noise_dbm.map((r) => [thermalNoiseDbm(r.T, r.B), r.dbm, r.T + ' K ' + r.B + ' Hz'])),
  C('X05', 'external', 'path-free-space', 'Free-space loss at 7 frequency/distance pairs', MP, { abs: 1e-10 }, () => R.fspl_db.map((r) => [fsplDb(r.f_hz, r.d_m), r.db, r.f_hz + ' Hz ' + r.d_m + ' m'])),
  C('X06', 'external', 'capacity', 'Shannon capacity at 4 (B, SNR) pairs; wideband limit 1/ln 2; Eb/N0 limit −1.5917 dB', MP, { rel: 1e-12, abs: 1e-12 }, () => [...R.shannon.map((r) => [capacity(r.B, Math.pow(10, r.snr_db / 10)), r.c_bps, r.B + ' Hz ' + r.snr_db + ' dB']), [widebandLimit(1, 1), R.wideband_limit_over_n0, 'limit'], [10 * Math.log10(SHANNON_LIMIT_EBN0), R.shannon_limit_ebn0_db, 'Eb/N0 limit']]),
  C('X07', 'external', 'path-log-distance', 'Two-ray (2 cases) and log-distance (3 cases) loss', MP, { abs: 1e-10 }, () => [...R.two_ray_db.map((r) => [twoRay({ fHz: 900e6, dM: r.d, htM: r.ht, hrM: r.hr }).lossDb, r.db, 'two-ray ' + r.d]), ...R.log_distance_db.map((r) => [logDistance({ fHz: r.f_hz, dM: r.d_m, exponent: r.n, d0M: r.d0 }).lossDb, r.db, 'n=' + r.n])]),
  C('X08', 'external', 'noise-cascade', 'Receiver cascade (6 cases: 290 K and 20 K sources, cold feeder, LNA before feeder): NF, T_e, SNR in and out', 'independent stage-by-stage noise-power computation with ' + MP, { abs: 1e-7 }, () => R.cascade.flatMap((c) => {
    const st = c.stages.map((s) => (s.kind === 'passive' ? { kind: 'passive', lossDb: -s.gain_db, tPhysK: s.tphys } : { kind: 'active', gainDb: s.gain_db, nfDb: s.nf_db }));
    const r = cascade(st, { Tsource: c.Ts, B: c.B, Psig: 1e-3 * Math.pow(10, c.Psig_dbm / 10) });
    return [[r.nfDb, c.nf_db, c.name + ' NF'], [r.Te, c.te_k, c.name + ' Te'], [r.snrOutDb, c.snr_out_db, c.name + ' SNR out'], [r.snrInDb, c.snr_in_db, c.name + ' SNR in']]; })),
  C('X09', 'external', 'rf-reflection', 'Γ, line input impedance, VSWR, return and mismatch loss at 9 loads (lossless and lossy, 50 and 75 Ω, up to reactive)', SKRF, { abs: 1e-9 }, () => R.line_input.flatMap((r) => {
    const ZL = cx(r.zl[0], r.zl[1]), m = mismatch(gammaFromZ(ZL, r.z0)), li = lineInput(ZL, r.z0, r.d_wavelengths, { attenuationNpPerWavelength: r.alpha_np_per_wavelength }), t = `${r.zl[0]}+j${r.zl[1]} @${r.d_wavelengths}λ`;
    const o = [[li.Zin.re, r.zin[0], t + ' Re Zin'], [li.Zin.im, r.zin[1], t + ' Im Zin'], [li.gammaIn.re, r.gamma_in[0], t + ' Γin re'], [li.gammaIn.im, r.gamma_in[1], t + ' Γin im']];
    if (r.vswr !== null) o.push([m.vswr, r.vswr, t + ' VSWR']); if (r.rl_db !== null) o.push([m.returnLossDb, r.rl_db, t + ' RL']); if (r.ml_db !== null) o.push([m.mismatchLossDb, r.ml_db, t + ' ML']); return o; })),
  C('X10', 'external', 'dsp-spectrum', 'Tone amplitude per bin for 6 windows (bins 0, 1, k₀−2…k₀+2, 100, 128) against numpy', SCIPY, { abs: 1e-9 }, () => {
    const { fs, N, k0, A, phase, dc, window } = R.tone, x = new Float64Array(N), out = [];
    for (let n = 0; n < N; n++) x[n] = A * Math.sin((2 * Math.PI * k0 * n) / N + phase) + dc;
    for (const w of Object.keys(window)) { const sp = amplitudeSpectrum(x, fs, w, { beta: 8.6 }); for (const [k, v] of Object.entries(window[w].bins)) out.push([sp.amp[+k], v, `${w} bin ${k}`]); } return out; }),
  C('X11', 'external', 'digital-ber', 'Upper 95 % confidence bound on BER at 7 (errors, bits) pairs, incl. 0 errors', SCIPY + ' (beta.ppf; closed form for 0 errors)', { rel: 1e-7 }, () => R.ber_upper_bound.map((r) => [berUpperBound(r.errors, r.bits, r.confidence), r.bound, `${r.errors}/${r.bits}`])),
  C('X12', 'external', 'superhet', '7 frequency plans solved as roots of |f − f_LO| = f_IF, incl. low-side LO and image that do not exist', 'root-finding reference (validation/scripts/generate_reference_cases.py)', { abs: 1e-9 }, () => R.superhet.flatMap((r) => {
    if (r.flo === null) { let thrown = 0; try { superhet({ fRF: r.frf, fIF: r.fif, injection: r.inj }); } catch (e) { thrown = e instanceof EngineeringError ? 1 : 0; } return [[thrown, 1, `${r.frf}/${r.fif} ${r.inj}: refused`]]; }
    const s = superhet({ fRF: r.frf, fIF: r.fif, injection: r.inj }); return [[s.fLO, r.flo, `${r.frf} LO`], [s.fImage, r.image, `${r.frf} image`], [s.imageExists ? 1 : 0, r.image_positive ? 1 : 0, `${r.frf} image exists`]]; })),
);
// ---- boundary and refusal -------------------------------------------------------------------------------------------------
const refuses = (f) => { try { f(); return 0; } catch (e) { return e instanceof EngineeringError ? 1 : 0; } };
cases.push(
  C('B01', 'boundary', 'rf-reflection', 'Open, short, pure reactance: |Γ| = 1, VSWR = ∞, return loss 0 dB; open → phase 0°, short → 180°', 'analytical limits', { abs: 1e-12 }, () => { const o = mismatch(gammaFromZ(cx(Infinity, 0), 50)), s = mismatch(gammaFromZ(cx(0, 0), 50)), j = mismatch(gammaFromZ(cx(0, 75), 50)); return [[o.mag, 1], [o.vswr, Infinity], [o.mismatchLossDb, Infinity], [o.phaseDeg, 0], [s.phaseDeg, 180], [s.returnLossDb, 0], [j.mag, 1]]; }),
  C('B02', 'boundary', 'rf-reflection', 'λ/4 section turns a short into an open (Z_in = ∞) and an open into a short; λ/2 repeats the load', 'analytical limits', { abs: 1e-9 }, () => [[lineInput(cx(0, 0), 50, 0.25).Zin.re, Infinity], [lineInput(cx(Infinity, 0), 50, 0.25).Zin.re, 0], [lineInput(cx(100, 50), 50, 0.5).Zin.re, 100], [lineInput(cx(100, 50), 50, 0.5).Zin.im, 50]]),
  C('B03', 'boundary', 'constants-units', 'Zero power is −∞ dBm; negative power, NF below 0 dB, wrong-dimension conversion are refused', 'analytical limits', { abs: 0 }, () => [[wattsToDbm(0), -Infinity], [refuses(() => wattsToDbm(-1)), 1], [refuses(() => nfToFactor(-1)), 1], [(() => { try { convert(1, 'MHz', 'ns'); return 0; } catch (e) { return e instanceof DimensionError ? 1 : 0; } })(), 1]]),
  C('B04', 'boundary', 'noise-cascade', 'Temperature ≤ 0 K, bandwidth ≤ 0 Hz, negative passive loss, negative physical temperature, empty receiver: refused', 'analytical limits', { abs: 0 }, () => [[refuses(() => thermalNoiseDbm(0, 1e4)), 1], [refuses(() => thermalNoiseDbm(290, 0)), 1], [refuses(() => cascade([{ kind: 'passive', lossDb: -1 }], { Tsource: 290, B: 1 })), 1], [refuses(() => cascade([{ kind: 'passive', lossDb: 1, tPhysK: -1 }], { Tsource: 290, B: 1 })), 1], [refuses(() => cascade([], { Tsource: 290, B: 1 })), 1]]),
  C('B05', 'boundary', 'path-free-space', 'The 1.010 MHz / 800 km default is flagged as not free space; 5 GHz over 5 km is not', 'analytical limits', { abs: 0 }, () => [[freeSpace({ fHz: 1.01e6, dM: 800e3 }).applicable ? 1 : 0, 0], [freeSpace({ fHz: 5e9, dM: 5e3 }).applicable ? 1 : 0, 1]]),
  C('B06', 'boundary', 'analog-am-fm-pcm', 'Overmodulation (m > 1) is refused instead of extrapolated; m = 1 gives η = 1/3', 'analytical limits', { abs: 1e-12 }, () => [[refuses(() => amPower(100, 1.2)), 1], [amPower(100, 1).efficiency, 1 / 3]]),
  C('P01', 'property', 'rf-reflection', 'Γ ↔ Z round trip at 4 impedances; |Γ| never exceeds 1 for passive loads', 'identity', { rel: 1e-12, abs: 1e-12 }, () => [cx(25, -40), cx(100, 50), cx(50, 0), cx(1, 200)].flatMap((z) => { const g = gammaFromZ(z, 50), back = zFromGamma(g, 50); return [[back.re, z.re, 'Re'], [back.im, z.im, 'Im'], [cabs(g) <= 1 ? 1 : 0, 1, '|Gamma| <= 1']]; })),
);

// ---- external references for the statistics module (P1-5) -----------------------------------------------------------------------
const MPB = 'mpmath, 50 digits (validation/scripts/generate_reference_cases.py)';
cases.push(
  C('X13', 'external', 'statistics-monte-carlo', 'Clopper–Pearson two-sided interval at 14 (errors, bits, confidence) points, incl. 0 and all errors and n up to 10⁷', SCIPY + ' (beta.ppf)', { rel: 1e-9 }, () => R.binom_interval.flatMap((r) => {
    const c = clopperPearson(r.errors, r.bits, r.confidence), t = `${r.errors}/${r.bits} @${r.confidence}`; return [[c.lower, r.lower, t + ' lower'], [c.upper, r.upper, t + ' upper']]; })),
  C('X14', 'external', 'statistics-monte-carlo', 'Wilson score interval at the same 14 points', MPB + '; z from the inverse error function', { abs: 1e-12, rel: 1e-9 }, () => R.wilson_interval.flatMap((r) => {
    const c = wilsonInterval(r.errors, r.bits, r.confidence), t = `${r.errors}/${r.bits} @${r.confidence}`; return [[c.lower, r.lower, t + ' lower'], [c.upper, r.upper, t + ' upper']]; })),
  C('X15', 'external', 'statistics-monte-carlo', 'Student t quantile at 26 (degrees of freedom, probability) points, 1 to 999 degrees, one lower-tail point and one non-integer', SCIPY + ' (t.ppf)', { rel: 1e-10 }, () => R.student_t.map((r) => [studentTQuantile(r.p, r.dof), r.t, `dof ${r.dof} p ${r.p}`])),
  C('X16', 'external', 'statistics-monte-carlo', 'Regularised incomplete beta function at 10 points, parameters from 0.5 to 95 000', MPB + ' where a + b ≤ 500, otherwise scipy.special.betainc', { rel: 1e-9 }, () => R.beta_inc.map((r) => [betaIncReg(r.x, r.a, r.b), r.value, `I_${r.x}(${r.a}, ${r.b}) [${r.source}]`])),
);
// ---- seeded statistical experiments ---------------------------------------------------------------------------------------------
// Each value compared is a z-score against 0 with tolerance 4 (a correct generator or formula gives |z| > 4 in about 6 runs in 100 000), or the number of
// confidence intervals that missed above the nominal count, against the 99.9 % binomial limit taken from scipy. maxAbsErr in the report is the largest |z| (or excess).
const zScore = (observed, expected, sd) => (observed - expected) / sd;
const NSTAT = 400000, SEEDS = { uniform: 101, gauss: 202, ber: [303, 304, 305], coverageBer: 40000, coverageT: 50000 };
const MISS_LIMIT = R.binomial_quantile.find((q) => q.n === 1000 && q.p === 0.05).k, NOMINAL_MISSES = 50;
cases.push(
  C('S01', 'statistical', 'statistics-monte-carlo', `Uniform generator, seed ${SEEDS.uniform}, ${NSTAT.toLocaleString('en-US')} values: mean 1/2, variance 1/12, lag-1 correlation 0 (z-scores, limit 4)`, 'sampling distribution of the mean (σ²/N), the variance (fourth central moment 1/80) and the correlation coefficient (1/√N)', { abs: 4 }, () => {
    const R1 = makeRng(SEEDS.uniform), x = new Float64Array(NSTAT); let s = 0;
    for (let i = 0; i < NSTAT; i++) { x[i] = R1(); s += x[i]; }
    const m = s / NSTAT; let v = 0, c = 0; for (let i = 0; i < NSTAT; i++) { v += (x[i] - m) * (x[i] - m); if (i) c += (x[i] - m) * (x[i - 1] - m); }
    v /= NSTAT - 1;
    return [[zScore(m, 0.5, Math.sqrt(1 / 12 / NSTAT)), 0, 'mean'], [zScore(v, 1 / 12, Math.sqrt((1 / 80 - 1 / 144) / NSTAT)), 0, 'variance'], [zScore(c / NSTAT / v, 0, 1 / Math.sqrt(NSTAT)), 0, 'lag-1 correlation']]; }),
  C('S02', 'statistical', 'statistics-monte-carlo', `Gaussian generator, seed ${SEEDS.gauss}, ${NSTAT.toLocaleString('en-US')} values: mean 0, variance 1, and the fraction above 0.5, 1, 2, 3 against Q(x) (z-scores, limit 4)`, 'sampling distributions; Q(x) from the engine, itself checked against mpmath (X02)', { abs: 4 }, () => {
    const R2 = makeRng(SEEDS.gauss), xs = [0.5, 1, 2, 3], above = [0, 0, 0, 0]; let s = 0, ss = 0;
    for (let i = 0; i < NSTAT; i++) { const g = gaussian(R2); s += g; ss += g * g; xs.forEach((x, j) => { if (g > x) above[j]++; }); }
    const m = s / NSTAT, v = (ss - NSTAT * m * m) / (NSTAT - 1);
    return [[zScore(m, 0, 1 / Math.sqrt(NSTAT)), 0, 'mean'], [zScore(v, 1, Math.sqrt(2 / NSTAT)), 0, 'variance'],
      ...xs.map((x, j) => { const q = qfunc(x); return [zScore(above[j], NSTAT * q, Math.sqrt(NSTAT * q * (1 - q))), 0, `count above ${x}`]; })]; }),
  C('S03', 'statistical', 'statistics-monte-carlo', `Simulated BPSK error counts against Q(√(2Eb/N0)): 5 000 bits at 0 dB, 40 000 at 4 dB, 1 000 000 at 8 dB, seeds ${SEEDS.ber.join(', ')} (z-scores, limit 4)`, 'binomial sampling distribution of the error count: mean np, variance np(1 − p), p from the engine', { abs: 4 }, () => [[0, 5000], [4, 40000], [8, 1e6]].map(([db, bits], i) => {
    const r = simulateBpskBer({ gamma: Math.pow(10, db / 10), bits, seed: SEEDS.ber[i] }), p = berAwgn('bpsk', Math.pow(10, db / 10)); return [zScore(r.errors, bits * p, Math.sqrt(bits * p * (1 - p))), 0, `${db} dB: ${r.errors} errors, ${(bits * p).toFixed(0)} expected`]; })),
  C('S04', 'statistical', 'statistics-monte-carlo', `Clopper–Pearson coverage: 1 000 independent runs of 200 bits at 3 dB (seeds ${SEEDS.coverageBer} to ${SEEDS.coverageBer + 999}); no more than ${MISS_LIMIT} of the 95 % intervals may miss the formula value`, `binomial limit: more than ${MISS_LIMIT} misses in 1 000 has probability below 0.001 if the true miss rate is at most 5 % (scipy binom.ppf); the formula value is the true value in this simulation`, { abs: MISS_LIMIT - NOMINAL_MISSES }, () => {
    let misses = 0; for (let i = 0; i < 1000; i++) if (!simulateBpskBer({ gamma: Math.pow(10, 0.3), bits: 200, seed: SEEDS.coverageBer + i }).theoryInsideExact) misses++;
    return [[Math.max(0, misses - NOMINAL_MISSES), 0, `${misses} misses in 1 000 (nominal ${NOMINAL_MISSES}); excess over nominal`]]; }),
  C('S05', 'statistical', 'statistics-monte-carlo', `Student t coverage: 1 000 samples of 8 normal values (mean 10, σ 3; seeds ${SEEDS.coverageT} to ${SEEDS.coverageT + 999}); no more than ${MISS_LIMIT} of the 95 % intervals may miss the mean`, 'same binomial limit as S04; t quantile from the engine, itself checked against scipy (X15)', { abs: MISS_LIMIT - NOMINAL_MISSES }, () => {
    let misses = 0; for (let i = 0; i < 1000; i++) { const r = makeRng(SEEDS.coverageT + i), v = Array.from({ length: 8 }, () => 10 + 3 * gaussian(r)), ci = meanInterval(v); if (10 < ci.lower || 10 > ci.upper) misses++; }
    return [[Math.max(0, misses - NOMINAL_MISSES), 0, `${misses} misses in 1 000 (nominal ${NOMINAL_MISSES}); excess over nominal`]]; }),
  C('P02', 'property', 'statistics-monte-carlo', 'A seed fixes the run: the same seed gives the same sequence and the same simulation, a different seed gives a different one, seed 0 equals seed 1', 'definition of a seeded generator', { abs: 0 }, () => {
    const a = simulateBpskBer({ gamma: 2, bits: 20000, seed: 17 }), b = simulateBpskBer({ gamma: 2, bits: 20000, seed: 17 }), c = simulateBpskBer({ gamma: 2, bits: 20000, seed: 18 });
    const first = (seed) => Array.from({ length: 8 }, ((r) => () => r())(makeRng(seed))), same = (x, y) => (x.every((v, i) => v === y[i]) ? 1 : 0);
    return [[a.errors === b.errors && a.exact.lower === b.exact.lower && a.exact.upper === b.exact.upper ? 1 : 0, 1, 'same seed, same result'], [same(first(17), first(17)), 1, 'same seed, same sequence'], [same(first(17), first(18)), 0, 'different seeds, different sequences'],
      [c.errors !== a.errors || c.bits !== 0 ? 1 : 0, 1, 'a second seed runs'], [same(first(0), first(1)), 1, 'seed 0 is seed 1'], [a.seed, 17, 'the seed used is reported']]; }),
);
// ---- internal consistency: two routes inside the engine ----------------------------------------------------------------------------
const GAMMAS = [0.1, 0.5, 1, 2, 5, 10, 20];
cases.push(
  C('I01', 'internal', 'digital-ber', 'The same bit error probability by different routes at 7 values of Eb/N0: berAwgn BPSK = QPSK = Q(√(2γ)) = ½erfc(√γ); coherent FSK at 2γ = BPSK at γ; non-coherent FSK at 2γ = DPSK at γ; QPSK symbol error = 1 − (1 − p)²; Q⁻¹(Q(x)) = x', 'identities between the engine functions; a shared mistake would not show', { rel: 1e-11 }, () => GAMMAS.flatMap((g) => {
    const p = berAwgn('bpsk', g), t = 'γ=' + g;
    return [[berAwgn('qpsk', g), p, t + ' QPSK=BPSK'], [qfunc(Math.sqrt(2 * g)), p, t + ' Q route'], [0.5 * erfc(Math.sqrt(g)), p, t + ' erfc route'], [berAwgn('bfsk-coherent', 2 * g), p, t + ' FSK 3 dB'],
      [berAwgn('bfsk-noncoherent', 2 * g), berAwgn('dpsk', g), t + ' non-coherent'], [serQpsk(10 * Math.log10(g)), -Math.expm1(2 * Math.log1p(-p)), t + ' SER = 1 − (1 − p)² (expm1 form, exact at small p)'], [qinv(qfunc(Math.sqrt(2 * g))), Math.sqrt(2 * g), t + ' Q⁻¹']]; })),
  C('I02', 'internal', 'statistics-monte-carlo', 'Exact interval limits satisfy their defining equations by direct summation of the binomial distribution (a different algorithm from the incomplete beta function): at the upper limit P(X ≤ k) = 0.025, at the lower limit P(X ≥ k) = 0.025; and the lower end for k errors in n is 1 − the upper end for n − k', 'definition of the Clopper–Pearson limits; the sum uses the Lanczos log-gamma, whose absolute error is about 1e-9 at n = 10^5 (2 × 10⁻¹⁶ of ln Γ(n) ≈ 10⁶), hence the tolerance', { rel: 5e-8 }, () => {
    const cdf = (k, n, p) => { let t = 0; for (let j = 0; j <= k; j++) t += Math.exp(lgam(n + 1) - lgam(j + 1) - lgam(n - j + 1) + j * Math.log(p) + (n - j) * Math.log1p(-p)); return t; };
    return [[0, 1e5], [1, 1e5], [10, 1e5], [100, 1e4], [1000, 1e5], [3, 50], [5, 100], [30, 60], [99, 100]].flatMap(([k, n]) => {
      const c = clopperPearson(k, n, 0.95), out = [[cdf(k, n, c.upper), 0.025, `P(X ≤ ${k}) at the upper limit, n ${n}`]];
      if (k > 0) out.push([1 - cdf(k - 1, n, c.lower), 0.025, `P(X ≥ ${k}) at the lower limit, n ${n}`], [c.lower, 1 - clopperPearson(n - k, n, 0.95).upper, `symmetry ${k}/${n}`]);
      return out; }); }),
  C('I03', 'internal', 'capacity', 'Shannon capacity by two routes: at spectral efficiency η the required Eb/N0 is (2^η − 1)/η, and capacity(B, η·Eb/N0) must then return η·B', 'closed form of the inverse of C = B log₂(1 + S/N)', { rel: 1e-12 }, () => [0.25, 0.5, 1, 2, 4, 8].map((eta) => [capacity(1e6, eta * ((Math.pow(2, eta) - 1) / eta)), eta * 1e6, 'η=' + eta])),
  C('I04', 'internal', 'capacity', 'As the spectral efficiency η → 0 the required Eb/N0, (2^η − 1)/η by expm1, approaches the engine\'s Shannon limit ln 2 (−1.59 dB); at η = 10⁻⁹ the two differ by η ln 2 / 2 = 3.5 × 10⁻¹⁰', 'series of (2^η − 1)/η = ln 2 (1 + η ln 2 / 2 + …)', { rel: 1e-9 }, () => [[Math.expm1(1e-9 * Math.LN2) / 1e-9, SHANNON_LIMIT_EBN0, 'η = 1e-9']]),
  C('I05', 'internal', 'rf-reflection', 'Reflection of 6 loads: |Γ| from Z equals (VSWR − 1)/(VSWR + 1); reflected plus delivered power is 1 (10^(−RL/10) + 10^(−ML/10)); a lossless line keeps |Γ| at 3 lengths; Z_in repeats every half wavelength', 'energy conservation and the definition of VSWR', { abs: 1e-12 }, () => [cx(25, -40), cx(100, 50), cx(30, 0), cx(1, 200), cx(200, -100), cx(75, 10)].flatMap((z) => {
    const G = gammaFromZ(z, 50), m = mismatch(G), t = `${z.re}+j${z.im}`, out = [[(m.vswr - 1) / (m.vswr + 1), m.mag, t + ' |Γ| from VSWR'], [Math.pow(10, -m.returnLossDb / 10) + Math.pow(10, -m.mismatchLossDb / 10), 1, t + ' power balance']];
    for (const d of [0.1, 0.37, 0.5]) out.push([cabs(lineInput(z, 50, d).gammaIn), cabs(G), `${t} |Γ| at ${d}λ`]);
    const a = lineInput(z, 50, 0.13).Zin, b = lineInput(z, 50, 0.63).Zin; out.push([a.re, b.re, t + ' Re repeat'], [a.im, b.im, t + ' Im repeat']); return out; })),
  C('I06', 'internal', 'noise-cascade', 'Receiver noise by two routes: the cascade source noise equals kTB from thermalNoiseDbm; at 290 K SNR_out = SNR_in − NF; a passive stage at 290 K has NF equal to its loss, and two in a row add their losses', 'definitions of noise figure and available noise power', { abs: 1e-9 }, () => {
    const out = [], rx = [[{ kind: 'active', gainDb: 20, nfDb: 3 }, { kind: 'active', gainDb: 10, nfDb: 6 }], [{ kind: 'passive', lossDb: 2, tPhysK: 290 }, { kind: 'active', gainDb: 25, nfDb: 1.2 }]];
    rx.forEach((st, i) => { const r = cascade(st, { Tsource: 290, B: 1e4, Psig: 1e-12 }); out.push([10 * Math.log10(r.Nin / 1e-3), thermalNoiseDbm(290, 1e4), `rx${i} kTB`], [r.snrInDb - r.snrOutDb, r.nfDb, `rx${i} SNR drop = NF`]); });
    out.push([cascade([{ kind: 'passive', lossDb: 3, tPhysK: 290 }], { Tsource: 290, B: 1e4 }).nfDb, 3, 'passive 3 dB at 290 K'], [cascade([{ kind: 'passive', lossDb: 3, tPhysK: 290 }, { kind: 'passive', lossDb: 2, tPhysK: 290 }], { Tsource: 290, B: 1e4 }).nfDb, 5, 'two passives add']); return out; }),
);

export function runSelfTests(extraCases = [], now = () => Date.now()) {
  const started = now();
  const results = cases.concat(extraCases).map((c) => {
    const base = { id: c.id, category: c.category, model: c.model, title: c.title, reference: c.reference, tolerance: c.tol };
    try {
      const r = compare(c.fn(), c.tol);
      return { ...base, points: r.points, maxAbsErr: r.maxAbsErr, maxRelErr: r.maxRelErr, maxLogErr: r.maxLogErr, status: r.ok ? 'pass' : 'fail', message: r.message };
    } catch (e) { return { ...base, points: 0, maxAbsErr: NaN, maxRelErr: NaN, maxLogErr: NaN, status: 'fail', message: 'threw: ' + e.message }; }
  });
  const count = (s) => results.filter((r) => r.status === s).length;
  return {
    engineVersion: ENGINE_VERSION, referenceProvenance: R.provenance, ranAt: new Date(started).toISOString(), ms: now() - started,
    random: 'the statistical cases use fixed seeds (named in each case), so a run gives the same numbers every time; every other case is deterministic',
    total: results.length, passed: count('pass'), failed: count('fail'), skipped: count('skipped'), points: results.reduce((s, r) => s + r.points, 0),
    maxAbsErr: Math.max(0, ...results.map((r) => r.maxAbsErr || 0)), maxRelErr: Math.max(0, ...results.map((r) => r.maxRelErr || 0)), maxLogErr: Math.max(0, ...results.map((r) => r.maxLogErr || 0)),
    categories: CATEGORIES.map((c) => { const rs = results.filter((r) => r.category === c.id); return { ...c, cases: rs.length, points: rs.reduce((a, r) => a + r.points, 0), maxAbsErr: Math.max(0, ...rs.map((r) => r.maxAbsErr || 0)), maxRelErr: Math.max(0, ...rs.map((r) => r.maxRelErr || 0)) }; }), results,
  };
}
