// Boundary, limit and negative cases: invalid input must raise a named engineering error, legitimate limits must come back as limits.
import { describe, it, expect } from 'vitest';
import { near } from './helpers.js';
import { convert, DimensionError, EngineeringError, powerRatioToDb, nfToFactor, factorToNf, wattsToDbm, dbiToDbd, dbmToDbv, peakToRms, bitRate, symbolRate } from '../../src/engine/quantity.js';
import { PRECISE, TEXTBOOK, constants, EXACT } from '../../src/engine/constants.js';
import { thermalNoiseW, cascade, normaliseStage, compareOrders } from '../../src/engine/noise.js';
import { gammaFromZ, zFromGamma, mismatch, lineInput, quarterWave, cx, magFromVswr, vswrFromMag, firstVoltageMaxWavelengths, returnLossDb, mismatchLossDb, gammaAlongLine } from '../../src/engine/rf.js';
import { freeSpace, twoRay, logDistance, withExtras, lineOfSightClear } from '../../src/engine/propagation.js';
import { amPower, superhet, aliasFrequencyHz, sqnrSineDb, imageFrequency, imageRejection, imageRejectionDb, butterworthAttenuationDb } from '../../src/engine/analog.js';
import { capacity, requiredSnr, ebN0AtCapacity, SHANNON_LIMIT_EBN0, sweepBandwidth } from '../../src/engine/capacity.js';
import { fft, makeWindow } from '../../src/engine/dsp.js';
import { erfc, qfunc, qinv, berAwgn, berBpsk, BER_SCHEMES, berUpperBound } from '../../src/engine/digital.js';

const code = (f) => { try { f(); } catch (e) { return e instanceof EngineeringError ? e.code : 'other:' + e.message; } return 'no error'; };

describe('constants', () => {
  it('c, h, e, k are the exact 2019 SI values; the vacuum constants are mutually consistent', () => {
    expect(EXACT.c).toBe(299792458); expect(EXACT.k).toBe(1.380649e-23); expect(EXACT.e).toBe(1.602176634e-19); expect(EXACT.h).toBe(6.62607015e-34);
    near(PRECISE.eps0 * PRECISE.mu0 * PRECISE.c ** 2, 1, { abs: 1e-15 }); near(PRECISE.Z0, PRECISE.mu0 * PRECISE.c, { rel: 1e-15 });
    near(PRECISE.mu0, 1.25663706127e-6, { rel: 1e-10 }, 'CODATA 2022 mu0'); near(PRECISE.eps0, 8.8541878188e-12, { rel: 1e-10 }, 'CODATA 2022 eps0'); near(PRECISE.Z0, 376.730313412, { rel: 1e-9 }, 'CODATA 2022 Z0');
    near(PRECISE.mu0 / (4e-7 * Math.PI), 1, { abs: 1e-9 });                       // no longer exactly 4 pi 1e-7 since 2019, but within 1e-9
  });
  it('textbook mode is explicit and selectable; an unknown mode throws instead of defaulting', () => {
    expect(TEXTBOOK.c).toBe(3e8); expect(TEXTBOOK.Z0).toBe(377); expect(constants('textbook')).toBe(TEXTBOOK); expect(constants()).toBe(PRECISE);
    expect(() => constants('textbok')).toThrow(RangeError);
    near(thermalNoiseW(290, 1e4, TEXTBOOK.k) / thermalNoiseW(290, 1e4), 1.38 / 1.380649, { rel: 1e-12 });
  });
});
describe('unit conversion', () => {
  it('converts within a dimension without rounding', () => {
    near(convert(2.4, 'GHz', 'MHz'), 2400, { rel: 1e-15 }); near(convert(455, 'kHz', 'Hz'), 455000, { rel: 1e-15 }); near(convert(1, 'ms', 'µs'), 1000, { rel: 1e-12 });
    near(convert(-30, 'mW', 'W'), -0.03, { rel: 1e-15 }); near(convert(100, 'pF', 'nF'), 0.1, { rel: 1e-15 }); near(convert(180, 'deg', 'rad'), Math.PI, { rel: 1e-15 });
    near(convert(25, 'C', 'K'), 298.15, { abs: 1e-12 }); near(convert(290, 'K', 'C'), 16.85, { abs: 1e-12 }); near(convert(1, 'Mbps', 'kbit/s'), 1000, { abs: 0 });
  });
  it('refuses a conversion across dimensions and names both', () => {
    expect(() => convert(5, 'MHz', 'ns')).toThrow(DimensionError); expect(() => convert(5, 'MHz', 'ns')).toThrow(/frequency.*time/);
    expect(() => convert(1, 'kbps', 'kBd')).toThrow(DimensionError);                                      // bit rate and symbol rate are not interchangeable
    expect(code(() => convert(1, 'furlong', 'm'))).toBe('unknown-unit'); expect(code(() => convert(NaN, 'm', 'km'))).toBe('non-finite-input');
    expect(code(() => convert(-300, 'C', 'K'))).toBe('below-absolute-zero');
  });
  it('decibel conventions: 10 log for power, 20 log for amplitude, dBm/dBW offset, dBi/dBd, NF', () => {
    near(powerRatioToDb(2), 3.0103, { abs: 1e-4 }); near(powerRatioToDb(1e-3), -30, { abs: 1e-12 }); expect(powerRatioToDb(0)).toBe(-Infinity);
    expect(code(() => powerRatioToDb(-1))).toBe('negative-power-ratio'); expect(code(() => powerRatioToDb(NaN))).toBe('non-finite-input');
    near(dbiToDbd(2.15), 0, { abs: 1e-12 }); expect(wattsToDbm(0)).toBe(-Infinity);                         // zero power is the limit -infinity dBm
    near(nfToFactor(3.0102999566), 2, { abs: 1e-9 }); near(factorToNf(2), 3.0102999566, { abs: 1e-9 });
    expect(code(() => nfToFactor(-0.5))).toBe('negative-noise-figure'); expect(code(() => factorToNf(0.9))).toBe('noise-factor-below-one');
    near(dbmToDbv(13.010299956639813, 50), 0 + 20 * Math.log10(Math.sqrt(0.02 * 50)), { abs: 1e-12 }); near(peakToRms(2), Math.SQRT2, { rel: 1e-15 });
  });
  it('bit rate and symbol rate with a code rate', () => { near(bitRate(1e6, 4, 0.5), 2e6, { abs: 0 }); near(symbolRate(2e6, 4, 0.5), 1e6, { abs: 0 }); expect(code(() => bitRate(1e6, 4, 1.5))).toBe('invalid-code-rate'); });
});
describe('noise', () => {
  it('invalid temperature, bandwidth and stage data are refused with a named error', () => {
    expect(code(() => thermalNoiseW(0, 1e4))).toBe('non-positive-input'); expect(code(() => thermalNoiseW(-5, 1e4))).toBe('non-positive-input'); expect(code(() => thermalNoiseW(290, 0))).toBe('non-positive-input');
    expect(code(() => cascade([], { Tsource: 290, B: 1e4 }))).toBe('empty-cascade'); expect(code(() => normaliseStage({ kind: 'passive', lossDb: -1 }))).toBe('negative-input');
    expect(code(() => normaliseStage({ kind: 'passive', lossDb: 1, tPhysK: -3 }))).toBe('negative-input'); expect(code(() => normaliseStage({ kind: 'active', gainDb: 10, nfDb: -1 }))).toBe('negative-noise-figure');
  });
  it('a passive stage adds Tp (L-1): F = L only at Tp = T0; a feeder at 77 K is quieter than its loss suggests, and no loss means no noise', () => {
    const a = normaliseStage({ kind: 'passive', lossDb: 3, tPhysK: 290 }), b = normaliseStage({ kind: 'passive', lossDb: 3, tPhysK: 77 }), c = normaliseStage({ kind: 'passive', lossDb: 0, tPhysK: 400 });
    near(a.F, Math.pow(10, 0.3), { rel: 1e-15 }); near(a.Te, 290 * (Math.pow(10, 0.3) - 1), { rel: 1e-12 }); near(b.Te, 77 * (Math.pow(10, 0.3) - 1), { rel: 1e-12 }); near(c.Te, 0, { abs: 0 }); near(c.G, 1, { abs: 0 });
    expect(b.F).toBeLessThan(a.F);
  });
  it('LNA before a lossy feeder beats LNA after it; the cascade reports each stage share and the shares add to one', () => {
    const feeder = { name: 'feeder', kind: 'passive', lossDb: 3 }, lna = { name: 'LNA', kind: 'active', gainDb: 20, nfDb: 1 }, rx = { name: 'rx', kind: 'active', gainDb: 30, nfDb: 8 };
    const r = compareOrders([feeder, lna, rx], [lna, feeder, rx], { Tsource: 290, B: 1e4 });
    expect(r.b.nfDb).toBeLessThan(r.a.nfDb); expect(r.nfDifferenceDb).toBeLessThan(-1);
    near(r.a.stages.reduce((s, x) => s + x.shareOfTe, 0), 1, { abs: 1e-12 });
  });
  it('subtracting NF from the input SNR is exact at T_s = T0 and wrong otherwise (the 20 K example)', () => {
    const st = [{ kind: 'active', gainDb: 20, nfDb: 3.0102999566 }];
    const hot = cascade(st, { Tsource: 290, B: 1e4, Psig: 1e-12 }), cold = cascade(st, { Tsource: 20, B: 1e4, Psig: 1e-12 });
    const d = 10 * Math.log10(1 + 290 / 20);                                  // 11.91 dB: what a 290 K receiver does to a 20 K source's SNR
    near(hot.degradationDb, 3.0102999566, { abs: 1e-9 }); near(cold.degradationDb, d, { abs: 1e-9 });
    near(hot.nfShortcutErrorDb, 0, { abs: 1e-9 }, 'shortcut exact at T0'); near(cold.nfShortcutErrorDb, d - 3.0102999566, { abs: 1e-9 }, 'shortcut overstates output SNR by 8.89 dB at 20 K');
  });
});
describe('reflection and transmission lines: limits are results, not errors', () => {
  it('open circuit and short circuit: |Gamma| = 1, VSWR infinite, return loss 0 dB, mismatch loss infinite', () => {
    for (const ZL of [cx(Infinity, 0), cx(0, 0), cx(0, 75), cx(0, -20)]) { const m = mismatch(gammaFromZ(ZL, 50)); near(m.mag, 1, { abs: 1e-15 }); expect(m.vswr === Infinity || m.vswr > 1e14).toBe(true); near(m.returnLossDb, 0, { abs: 1e-12 }); expect(m.phaseDefined).toBe(true); }
    const o = mismatch(gammaFromZ(cx(Infinity, 0), 50)); expect(o.vswr).toBe(Infinity); expect(o.mismatchLossDb).toBe(Infinity); near(o.phaseDeg, 0, { abs: 0 });
    near(mismatch(gammaFromZ(cx(0, 0), 50)).phaseDeg, 180, { abs: 1e-12 });
  });
  it('lossless reactive load keeps |Gamma| = 1 through any line length; lossy line pulls it inward', () => {
    for (const d of [0.05, 0.1234, 0.25, 0.4]) near(Math.hypot(lineInput(cx(0, 30), 50, d).gammaIn.re, lineInput(cx(0, 30), 50, d).gammaIn.im), 1, { abs: 1e-12 });
    const lossy = lineInput(cx(0, 30), 50, 0.4, { attenuationNpPerWavelength: 0.2 }); expect(Math.hypot(lossy.gammaIn.re, lossy.gammaIn.im)).toBeLessThan(0.9);
  });
  it('quarter-wave section inverts impedance: Zin = Z0^2/ZL, with open/short mapped to short/open', () => {
    near(lineInput(cx(100, 0), 50, 0.25).Zin.re, 25, { abs: 1e-9 });     expect(lineInput(cx(0, 0), 50, 0.25).Zin.re).toBe(Infinity);                                                 // short -> open at lambda/4, reported as Infinity
    near(lineInput(cx(Infinity, 0), 50, 0.25).Zin.re, 0, { abs: 1e-9 });
    near(lineInput(cx(100, 50), 50, 0.5).Zin.re, 100, { abs: 1e-9 }); near(lineInput(cx(100, 50), 50, 0.5).Zin.im, 50, { abs: 1e-9 });   // half wave repeats the load
  });
  it('refuses invalid network inputs', () => {
    expect(code(() => gammaFromZ(cx(-10, 0), 50))).toBe('active-load'); expect(code(() => gammaFromZ(cx(50, 0), 0))).toBe('non-positive-input'); expect(code(() => gammaFromZ(cx(50, 0), -50))).toBe('non-positive-input');
    expect(code(() => gammaFromZ(cx(50, 0), { re: 50, im: 5 }))).toBe('complex-z0-unsupported'); expect(code(() => gammaFromZ(cx(-50, 0), 50, {}))).toBe('active-load');
    expect(code(() => quarterWave(50, { re: 50, im: 10 }))).toBe('complex-load-unsupported'); expect(code(() => quarterWave(50, -5))).toBe('non-positive-input');
    expect(code(() => magFromVswr(0.9))).toBe('vswr-below-one'); near(magFromVswr(Infinity), 1, { abs: 0 }); expect(vswrFromMag(1)).toBe(Infinity); expect(code(() => vswrFromMag(1.2))).toBe('gamma-exceeds-one');
    expect(firstVoltageMaxWavelengths(cx(0, 0))).toBeNull(); near(firstVoltageMaxWavelengths(gammaFromZ(cx(100, 50), 50)), 26.565051177 / 720, { abs: 1e-9 });
  });
  it('Gamma <-> Z round trip, including the open circuit', () => {
    for (const z of [cx(25, -40), cx(100, 50), cx(50, 0), cx(1, 200)]) { const back = zFromGamma(gammaFromZ(z, 50), 50); near(back.re, z.re, { rel: 1e-12 }); near(back.im, z.im, { rel: 1e-12, abs: 1e-12 }); }
    expect(zFromGamma(cx(1, 0), 50).re).toBe(Infinity);
  });
});
describe('propagation applicability', () => {
  it('the 1.010 MHz, 800 km default is ideal free space: the number is right but the model is flagged as not a coverage prediction', () => {
    const r = freeSpace({ fHz: 1.01e6, dM: 800e3 }); near(r.lossDb, 20 * Math.log10((4 * Math.PI * 800e3 * 1.01e6) / 299792458), { abs: 1e-12 }); near(r.lossDb, 90.6, { abs: 0.1 });
    expect(r.applicable).toBe(false); expect(r.warnings.join(' ')).toMatch(/ground wave or sky wave/);
    expect(freeSpace({ fHz: 5e9, dM: 5e3 }).applicable).toBe(true);
  });
  it('near field and out-of-range models carry warnings; extras are added, not invented', () => {
    expect(freeSpace({ fHz: 1e9, dM: 0.1 }).warnings.join()).toMatch(/near field/); expect(freeSpace({ fHz: 5e9, dM: 5, apertureM: 1 }).warnings.join()).toMatch(/far-field/);
    const t = twoRay({ fHz: 900e6, dM: 100, htM: 30, hrM: 2 }); expect(t.applicable).toBe(false); near(t.crossoverM, (4 * Math.PI * 30 * 2) / (299792458 / 900e6), { rel: 1e-12 });
    expect(twoRay({ fHz: 900e6, dM: 5000, htM: 30, hrM: 2 }).applicable).toBe(true);
    expect(logDistance({ fHz: 2.4e9, dM: 30, exponent: 9 }).applicable).toBe(false); expect(logDistance({ fHz: 2.4e9, dM: 0.5, exponent: 3 }).warnings.join()).toMatch(/below the reference distance/);
    const w = withExtras({ fHz: 11e9, dM: 40e3, extras: { rain: 6.5, gas: 0.4 } }); near(w.lossDb, w.freeSpaceDb + 6.9, { abs: 1e-12 }); expect(code(() => withExtras({ fHz: 11e9, dM: 40e3, extras: { rain: -1 } }))).toBe('negative-input');
    expect(lineOfSightClear({ dM: 40e3, htM: 50, hrM: 50 }).clear).toBe(true); expect(lineOfSightClear({ dM: 100e3, htM: 10, hrM: 10 }).clear).toBe(false);
    expect(code(() => freeSpace({ fHz: 0, dM: 10 }))).toBe('non-positive-input');
  });
});
describe('analog, capacity, DSP limits', () => {
  it('overmodulation is refused rather than extrapolated; m = 0 and m = 1 are the valid ends', () => {
    expect(code(() => amPower(100, 1.2))).toBe('overmodulation'); near(amPower(100, 0).Pt, 100, { abs: 0 }); near(amPower(100, 1).Pt, 150, { abs: 1e-12 }); near(amPower(100, 1).efficiency, 1 / 3, { abs: 1e-15 });
  });
  it('superhet: low-side injection impossible below the IF; the image of a low-side plan can be negative', () => {
    expect(code(() => superhet({ fRF: 300, fIF: 455, injection: 'low' }))).toBe('lo-not-positive'); expect(superhet({ fRF: 600, fIF: 455, injection: 'low' }).imageExists).toBe(false);
    expect(code(() => superhet({ fRF: 1000, fIF: 455, injection: 'mid' }))).toBe('unknown-injection');
  });
  it('sampling: a 700 Hz tone sampled at 1 kHz folds to 300 Hz; SQNR of an 8-bit quantiser is 49.9 dB', () => { near(aliasFrequencyHz(700, 1000), 300, { abs: 1e-12 }); near(aliasFrequencyHz(300, 1000), 300, { abs: 0 }); near(sqnrSineDb(8), 49.92, { abs: 0.01 }); });
  it('Shannon: SNR 0 dB, 1 Hz gives 1 bit/s; the Eb/N0 limit is ln 2 (-1.59 dB); fixed-power capacity rises with B but stays under the limit; fixed-SNR does not saturate', () => {
    near(capacity(1, 1), 1, { abs: 1e-15 }); near(10 * Math.log10(SHANNON_LIMIT_EBN0), -1.5917, { abs: 1e-4 }); near(ebN0AtCapacity(1e-6), Math.LN2, { rel: 1e-5 }); near(requiredSnr(2e6, 1e6), 3, { abs: 1e-12 });
    const fp = sweepBandwidth({ mode: 'fixed-power', S: 1e-12, N0: 4e-21, Bmin: 1e3, Bmax: 1e12 }); expect(fp.rows.every((r, i, a) => i === 0 || r.C > a[i - 1].C)).toBe(true); expect(fp.rows.every((r) => r.C < fp.limit)).toBe(true); expect(fp.held).toMatch(/noise density/);
    const fs = sweepBandwidth({ mode: 'fixed-snr', snr: 10, Bmin: 1e3, Bmax: 1e9 }); near(fs.rows[fs.rows.length - 1].C / fs.rows[0].C, 1e6, { rel: 1e-9 }); expect(fs.limit).toBeNull();
    expect(code(() => capacity(0, 1))).toBe('non-positive-input'); expect(code(() => capacity(1e6, -1))).toBe('negative-input'); expect(code(() => sweepBandwidth({ mode: 'x', Bmin: 1, Bmax: 2 }))).toBe('unknown-sweep-mode');
  });
  it('FFT and window input checks; erfc and BER bound limits', () => {
    expect(code(() => fft(new Float64Array(12), new Float64Array(12)))).toBe('fft-length'); expect(code(() => makeWindow('triangle', 8))).toBe('unknown-window');
    expect(erfc(Infinity)).toBe(0); expect(erfc(-Infinity)).toBe(2); near(erfc(0), 1, { abs: 0 }); expect(erfc(30)).toBe(0); expect(code(() => erfc(NaN))).toBe('non-finite-input');
    near(berUpperBound(0, 1e6), 3 / 1e6, { rel: 0.02 }); expect(berUpperBound(0, 1e6)).toBeGreaterThan(0);                  // zero errors never proves BER = 0
    expect(berUpperBound(1e6, 1e6)).toBe(1); expect(code(() => berUpperBound(5, 3))).toBe('errors-exceed-bits'); expect(code(() => berUpperBound(1.5, 100))).toBe('non-integer-count');
  });
});

describe('P1-2 additions: limits come back as limits, invalid input raises a named error', () => {
  it('return and mismatch loss: matched, total reflection, and a non-passive |Gamma| are all handled', () => {
    expect(returnLossDb(0)).toBe(Infinity); expect(Object.is(returnLossDb(1), 0)).toBe(true); expect(mismatchLossDb(0)).toBe(0); expect(mismatchLossDb(1)).toBe(Infinity);
    near(returnLossDb(0.1), 20, { abs: 1e-12 }); near(mismatchLossDb(0.5), -10 * Math.log10(0.75), { abs: 1e-12 });
    expect(code(() => returnLossDb(1.5))).toBe('gamma-exceeds-one'); expect(code(() => mismatchLossDb(-0.1))).toBe('negative-input'); expect(code(() => returnLossDb(NaN))).toBe('non-finite-input');
    near(mismatch(cx(0.25, 0)).returnLossDb, returnLossDb(0.25), { abs: 0 }); near(mismatch(cx(0.25, 0)).mismatchLossDb, mismatchLossDb(0.25), { abs: 0 });   // one definition, used by both
  });
  it('rotation along a line: a half wavelength returns the same Gamma, a quarter wavelength reverses it, loss shrinks it', () => {
    const G = cx(0.5, 0.2); const h = gammaAlongLine(G, 0.5), q = gammaAlongLine(G, 0.25), l = gammaAlongLine(G, 0.1, 0.5);
    near(h.re, 0.5, { abs: 1e-12 }); near(h.im, 0.2, { abs: 1e-12 }); near(q.re, -0.5, { abs: 1e-12 }); near(q.im, -0.2, { abs: 1e-12 });
    near(Math.hypot(l.re, l.im), Math.hypot(0.5, 0.2) * Math.exp(-2 * 0.5 * 0.1), { rel: 1e-12 }); expect(code(() => gammaAlongLine(G, NaN))).toBe('non-finite-input'); expect(code(() => gammaAlongLine(G, 0.1, -1))).toBe('negative-input');
  });
  it('berAwgn: exact schemes agree with their closed forms, M-PSK and M-QAM reduce to QPSK at M = 4, infinite SNR is 0, zero SNR is the textbook limit', () => {
    const g = 7.3;
    near(berAwgn('bpsk', g), qfunc(Math.sqrt(2 * g)), { abs: 0 }); near(berAwgn('qpsk', g), berBpsk(10 * Math.log10(g)), { rel: 1e-14 });
    near(berAwgn('dpsk', g), 0.5 * Math.exp(-g), { abs: 0 }); near(berAwgn('bfsk-noncoherent', g), 0.5 * Math.exp(-g / 2), { abs: 0 }); near(berAwgn('bfsk-coherent', g), qfunc(Math.sqrt(g)), { abs: 0 });
    near(berAwgn('mpsk', g, { M: 4 }), berAwgn('qpsk', g), { rel: 1e-14 }); near(berAwgn('mqam', g, { M: 4 }), berAwgn('qpsk', g), { rel: 1e-14 });
    for (const sc of BER_SCHEMES) { expect(berAwgn(sc, Infinity, { M: 16 }), sc).toBe(0); }
    expect(berAwgn('bpsk', 0)).toBe(0.5); expect(berAwgn('dpsk', 0)).toBe(0.5); expect(berAwgn('bfsk-noncoherent', 0)).toBe(0.5);
    expect(berAwgn('mpsk', 0, { M: 8 })).toBeGreaterThan(0.3);           // nearest-neighbour term at zero SNR: 2/3 x 1/2; not clamped, and documented as an overestimate there
    expect(berAwgn('bpsk', 8)).toBeLessThan(berAwgn('bpsk', 4)); expect(berAwgn('mqam', 20, { M: 64 })).toBeGreaterThan(berAwgn('mqam', 20, { M: 16 }));   // monotone in SNR and in constellation size
  });
  it('berAwgn rejects what it cannot answer with a named error', () => {
    expect(code(() => berAwgn('bpsk', NaN))).toBe('invalid-ebn0'); expect(code(() => berAwgn('bpsk', -1))).toBe('invalid-ebn0'); expect(code(() => berAwgn('qam', 1))).toBe('unknown-ber-scheme');
    expect(code(() => berAwgn('mpsk', 1, { M: 2 }))).toBe('invalid-constellation-size'); expect(code(() => berAwgn('mpsk', 1, { M: 6 }))).toBe('invalid-constellation-size'); expect(code(() => berAwgn('mpsk', 1))).toBe('invalid-constellation-size');
    expect(code(() => berAwgn('mqam', 1, { M: 8 }))).toBe('invalid-constellation-size'); expect(code(() => berAwgn('mqam', 1, { M: 32 }))).toBe('invalid-constellation-size'); expect(code(() => berAwgn('mqam', 1, { M: 256 }))).toBe('no error');
  });
  it('qinv inverts Q, is odd about 1/2, and rejects probabilities outside (0, 1)', () => {
    for (const p of [1e-12, 1e-6, 0.01, 0.2, 0.5, 0.8, 0.99]) near(qfunc(qinv(p)), p, { rel: 1e-12 }, `Q(Qinv(${p}))`);
    near(qinv(0.5), 0, { abs: 1e-12 }); near(qinv(0.9), -qinv(0.1), { abs: 1e-12 });
    for (const p of [0, 1, -0.1, 1.1, NaN]) expect(code(() => qinv(p)), String(p)).toBe('probability-out-of-range');
  });
  it('image frequency and the IF filter model: exact relations and refusals', () => {
    expect(imageFrequency(1010, 1465)).toBe(1920); expect(imageFrequency(1000, 400)).toBe(-200); expect(code(() => imageFrequency(0, 400))).toBe('non-positive-input'); expect(code(() => imageFrequency(1000, NaN))).toBe('non-finite-input');
    for (const n of [1, 2, 3, 5]) near(butterworthAttenuationDb(5, 10, n), 10 * Math.log10(2), { abs: 1e-12 }, `3 dB point of order ${n}`);   // |H|^2 = 1/2 at half the 3 dB bandwidth, by definition
    near(butterworthAttenuationDb(0, 10), 0, { abs: 0 }); near(butterworthAttenuationDb(-7, 10), butterworthAttenuationDb(7, 10), { abs: 0 });   // symmetric about the centre
    near(butterworthAttenuationDb(10, 10, 3), 10 * Math.log10(65), { abs: 1e-12 });                                                               // (2 x 10/10)^6 = 64
    expect(code(() => butterworthAttenuationDb(1, 0))).toBe('non-positive-input'); expect(code(() => butterworthAttenuationDb(1, 10, 2.5))).toBe('invalid-filter-order'); expect(code(() => butterworthAttenuationDb(1, 10, 0))).toBe('invalid-filter-order');
  });
  it('image rejection: a signal at the image frequency is not rejected, a far image is, and the three outputs agree', () => {
    const same = imageRejection(1000, 1000, 80); near(same.rho, 0, { abs: 0 }); near(same.ratio, 1, { abs: 0 }); near(same.db, 0, { abs: 0 });
    const x = imageRejection(1010, 1920, 50); near(x.db, 20 * Math.log10(x.ratio), { abs: 0 }); near(imageRejectionDb(1010, 1920, 50), x.db, { abs: 0 }); expect(x.db).toBeGreaterThan(30);
    expect(code(() => imageRejection(1010, -5, 50))).toBe('non-positive-input'); expect(code(() => imageRejection(1010, 1920, 0))).toBe('non-positive-input');
  });
});
