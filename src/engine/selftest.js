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
//   (R01-R16 are tagged analytical: hand-derived expected values; together with R17 they are the 17 required engineering regression tests)
// Not implemented yet: internal-consistency, statistical-simulation (no Monte Carlo engine yet), instructor review (Content Review, module 13).

import { REFERENCE as R } from './reference-data.js';
import { ENGINE_VERSION } from './registry.js';
import { thermalNoiseDbm, cascade, factorToTemperature } from './noise.js';
import { fsplDb, twoRay, logDistance, freeSpace } from './propagation.js';
import { capacity, widebandLimit, SHANNON_LIMIT_EBN0 } from './capacity.js';
import { amPower, carsonBandwidth, superhet, pcmBitRate } from './analog.js';
import { gammaFromZ, zFromGamma, mismatch, lineInput, quarterWave, cx, cabs } from './rf.js';
import { nfToFactor, wattsToDbm, dbmToWatts, wattsToDbw, dbwToWatts, convert, DimensionError, EngineeringError } from './quantity.js';
import { erfc, qfunc, berBpsk, serQpsk, berUpperBound } from './digital.js';
import { amplitudeSpectrum, peakBin } from './dsp.js';

export { C as makeCase };
export const CATEGORIES = [
  { id: 'analytical', label: 'Analytical reference cases', implemented: true },
  { id: 'external', label: 'External numerical reference cases', implemented: true },
  { id: 'property', label: 'Property-based testing', implemented: true },
  { id: 'boundary', label: 'Boundary-value testing', implemented: true },
  { id: 'regression', label: 'Regression testing', implemented: true },
  { id: 'internal', label: 'Internal consistency', implemented: false, why: 'The Answer Checker (above) is the second-route check of the calculators; the engine has none of its own yet.' },
  { id: 'statistical', label: 'Statistical simulation testing', implemented: false, why: 'There is no Monte Carlo engine yet (planned with the end-to-end communications simulator).' },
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
  C('X11', 'external', 'digital-ber', 'Upper 95 % confidence bound on BER at 7 (errors, bits) pairs, incl. 0 errors', SCIPY + ' (beta.ppf; closed form for 0 errors)', { rel: 2e-4 }, () => R.ber_upper_bound.map((r) => [berUpperBound(r.errors, r.bits, r.confidence), r.bound, `${r.errors}/${r.bits}`])),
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
    random: 'none: every case is deterministic, no random seed is used',
    total: results.length, passed: count('pass'), failed: count('fail'), skipped: count('skipped'), points: results.reduce((s, r) => s + r.points, 0),
    maxAbsErr: Math.max(0, ...results.map((r) => r.maxAbsErr || 0)), maxRelErr: Math.max(0, ...results.map((r) => r.maxRelErr || 0)), maxLogErr: Math.max(0, ...results.map((r) => r.maxLogErr || 0)),
    categories: CATEGORIES.map((c) => { const rs = results.filter((r) => r.category === c.id); return { ...c, cases: rs.length, points: rs.reduce((a, r) => a + r.points, 0), maxAbsErr: Math.max(0, ...rs.map((r) => r.maxAbsErr || 0)), maxRelErr: Math.max(0, ...rs.map((r) => r.maxRelErr || 0)) }; }), results,
  };
}
