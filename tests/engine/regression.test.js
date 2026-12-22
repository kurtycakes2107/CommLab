// The 17 required engineering regression tests. Each states its expected value from a hand derivation (written in the
// comment) or from a separately generated reference (validation/reference_cases/engine-reference.json, produced by
// numpy/scipy/mpmath/scikit-rf with no use of this code). Expected values are never produced by the engine under test.
import { describe, it, expect } from 'vitest';
import { near, REF } from './helpers.js';
import { thermalNoiseDbm, cascade, factorToTemperature } from '../../src/engine/noise.js';
import { fsplDb } from '../../src/engine/propagation.js';
import { capacity } from '../../src/engine/capacity.js';
import { amPower, carsonBandwidth, superhet, pcmBitRate } from '../../src/engine/analog.js';
import { gammaFromZ, mismatch, lineInput, quarterWave, cx, cabs } from '../../src/engine/rf.js';
import { nfToFactor, wattsToDbm, dbmToWatts, wattsToDbw, dbwToWatts } from '../../src/engine/quantity.js';
import { berBpsk } from '../../src/engine/digital.js';
import { amplitudeSpectrum, makeWindow, peakBin } from '../../src/engine/dsp.js';

describe('required regression tests', () => {
  it('TEST 1 thermal noise: kTB at 290 K, 10 kHz = -133.975 dBm (-173.975 dBm/Hz + 40 dB)', () => {
    near(thermalNoiseDbm(290, 1e4), -133.975, { abs: 5e-4 }, 'kTB');            // 10 log10(1.380649e-23*290*1e4/1e-3) = -133.97519; published "approximately -133.98"
    near(thermalNoiseDbm(290, 1e4), -133.98, { abs: 0.005 }, 'brief value');
  });
  it('TEST 2 free-space path loss: 2.4 GHz, 1 km = 100.05 dB', () => {
    near(fsplDb(2.4e9, 1000), 100.052008056, { abs: 1e-8 }, 'FSPL vs mpmath');   // 92.4478 + 20 log10(2.4) = 100.0520
    near(fsplDb(2.4e9, 1000), 100.05, { abs: 0.005 }, 'brief value');
  });
  it('TEST 3 Shannon: 1 MHz, SNR 10 dB (10x) -> 1e6 log2(11) = 3.45943 Mbit/s', () => {
    near(capacity(1e6, 10), 3459431.6186372973, { rel: 1e-12 }, 'C');
    near(capacity(1e6, 10) / 1e6, 3.45943, { abs: 5e-6 }, 'brief value');
  });
  it('TEST 4 AM power: Pc = 100 W, m = 0.8 -> Pt = 132 W, sidebands 32 W (16 W each)', () => {
    const r = amPower(100, 0.8);                                                // 100 (1 + 0.64/2) = 132 exactly
    near(r.Pt, 132, { abs: 1e-12 }); near(r.sidebandsTotal, 32, { abs: 1e-12 }); near(r.sidebandEach, 16, { abs: 1e-12 });
  });
  it('TEST 5 FM Carson: 75 kHz deviation, 15 kHz message -> 2(75 + 15) = 180 kHz', () => near(carsonBandwidth(75e3, 15e3), 180e3, { abs: 1e-9 }));
  it('TEST 6 superheterodyne: 1010 kHz RF, 455 kHz IF, high side -> LO 1465 kHz, image 1920 kHz', () => {
    const r = superhet({ fRF: 1010, fIF: 455, injection: 'high' });
    expect(r.fLO).toBe(1465); expect(r.fImage).toBe(1920); expect(r.imageExists).toBe(true);
  });
  it('TEST 7 Smith chart: ZL = 100+j50 on 50 ohm, 0.125 lambda lossless', () => {
    const z0 = 50, ZL = cx(100, 50);
    const G = gammaFromZ(ZL, z0), m = mismatch(G);
    near(ZL.re / z0, 2, { abs: 1e-15 }); near(ZL.im / z0, 1, { abs: 1e-15 });  // normalised 2 + j1
    near(G.re, 0.4, { abs: 1e-15 }); near(G.im, 0.2, { abs: 1e-15 });          // (1+j)/(3+j) = (4+2j)/10
    near(m.mag, 0.4472135955, { abs: 5e-11 }); near(m.phaseDeg, 26.565051, { abs: 5e-7 });
    near(m.vswr, 2.618033989, { abs: 5e-10 }); near(m.returnLossDb, 6.9897, { abs: 5e-7 }); near(m.mismatchLossDb, 0.9691, { abs: 5e-7 });
    const { Zin } = lineInput(ZL, z0, 0.125);                                  // (2+j + j)/(1 + j(2+j)) = (2+2j)/(2j) = 1 - j
    near(Zin.re, 50, { abs: 1e-10 }); near(Zin.im, -50, { abs: 1e-10 });
  });
  it('TEST 8 perfect match: |Gamma| 0, VSWR 1, mismatch loss 0 dB, return loss +Infinity, phase undefined', () => {
    const m = mismatch(gammaFromZ(cx(50, 0), 50));
    expect(m.mag).toBe(0); expect(m.vswr).toBe(1); expect(m.mismatchLossDb).toBe(0); expect(m.returnLossDb).toBe(Infinity);
    expect(m.phaseDeg).toBeNull(); expect(m.phaseDefined).toBe(false);
  });
  it('TEST 9 quarter-wave transformer 50 ohm -> 100 ohm: sqrt(5000) = 70.710678 ohm', () => near(quarterWave(50, 100), 70.710678, { abs: 5e-7 }));
  it('TEST 10 noise factor: NF 3.0102999566 dB -> F = 2, Te = 290 K', () => {
    const F = nfToFactor(3.0102999566); near(F, 2, { abs: 1e-9 }); near(factorToTemperature(F), 290, { abs: 1e-6 });
  });
  it('TEST 11 BPSK BER at Eb/N0 = 0 dB: Q(sqrt 2) = 0.0786496', () => { near(berBpsk(0), 0.0786496, { abs: 5e-8 }); near(berBpsk(0), REF.ber_bpsk.find((r) => r.ebn0_db === 0).ber, { rel: 1e-12 }, 'vs mpmath'); });
  it('TEST 12 BPSK BER at Eb/N0 = 10 dB: Q(sqrt 20) = 3.8721e-6', () => { near(berBpsk(10), 3.8721e-6, { rel: 1e-4 }); near(berBpsk(10), REF.ber_bpsk.find((r) => r.ebn0_db === 10).ber, { rel: 1e-12 }, 'vs mpmath'); });
  it('TEST 13 PCM: 8 kHz x 8 bit x 1 channel = 64 kbit/s', () => near(pcmBitRate({ fsHz: 8e3, bitsPerSample: 8 }), 64e3, { abs: 0 }));
  it('TEST 14 single-tone FFT: peak bin, amplitude, RMS, window normalisation, one-sided scaling (every window)', () => {
    const { fs, N, k0, A, phase, dc, window } = REF.tone;
    const x = new Float64Array(N); for (let n = 0; n < N; n++) x[n] = A * Math.sin((2 * Math.PI * k0 * n) / N + phase) + dc;
    for (const name of Object.keys(window)) {
      const sp = amplitudeSpectrum(x, fs, name, { beta: REF.windows.kaiser_beta });
      expect(peakBin(sp, 1), name + ' peak bin').toBe(k0);
      near(sp.freq[k0], (k0 * fs) / N, { abs: 1e-9 }, name + ' peak frequency');
      // Cosine-sum windows (and the rectangular one) have exactly zero spectrum beyond a few bins, so the tone's negative-frequency image
      // (40 bins away) does not reach bin k0 and the amplitude is exact. A Kaiser window (beta 8.6) has sidelobes of about 2e-6 of the
      // main lobe there, so it reads 1.7 x (1 - 1.9e-6): the same value numpy gives (compared below at 1e-10), not an error of the engine.
      const tol = name === 'kaiser' ? { abs: 1e-5 } : { rel: 1e-12 };
      near(sp.amp[k0], A, tol, name + ' amplitude at the tone (CG-normalised, one-sided)');
      near(sp.amp[0], dc, name === 'kaiser' ? { abs: 1e-4 } : { rel: 1e-12 }, name + ' DC bin is not doubled');   // Kaiser: the tone leaks 1.7 x 1.6e-5 into DC (numpy shows the same, compared below)
      for (const [k, v] of Object.entries(window[name].bins)) near(sp.amp[+k], v, { abs: 1e-10 }, `${name} bin ${k} vs numpy`);
      // RMS of the tone from its main lobe (bins within +-4 of k0 contain all of it for every window except flat-top, ENBW 3.8)
      let p = 0; for (let k = k0 - 6; k <= k0 + 6; k++) p += (sp.amp[k] ** 2) / 2;
      near(Math.sqrt(p / sp.enbwBins), A / Math.SQRT2, { rel: 2e-3 }, name + ' RMS from bins / ENBW');
    }
  });
  it('TEST 15 matched lossless line: Zin = Z0 and VSWR = 1 for any electrical length', () => {
    for (const d of [0, 0.01, 0.125, 0.25, 0.3333, 0.5, 0.77, 3.14159]) {
      const r = lineInput(cx(50, 0), 50, d); near(r.Zin.re, 50, { abs: 1e-12 }); near(r.Zin.im, 0, { abs: 1e-12 }); expect(mismatch(r.gammaIn).vswr).toBe(1);
    }
  });
  it('TEST 16 power conversion: 0 dBm = 1 mW, 30 dBm = 1 W, -30 dBm = 1 uW, 0 dBW = 1 W', () => {
    near(dbmToWatts(0), 1e-3, { rel: 1e-15 }); near(dbmToWatts(30), 1, { rel: 1e-15 }); near(dbmToWatts(-30), 1e-6, { rel: 1e-15 }); near(dbwToWatts(0), 1, { abs: 0 });
    near(wattsToDbm(1e-3), 0, { abs: 1e-12 }); near(wattsToDbm(1), 30, { abs: 1e-12 }); near(wattsToDbm(1e-6), -30, { abs: 1e-12 }); near(wattsToDbw(1), 0, { abs: 0 });
  });
  it('TEST 17 source temperature: lower T_s lowers source noise, raises SNR, never removes receiver noise, leaves the receiver NF unchanged', () => {
    const stages = [{ kind: 'active', gainDb: 20, nfDb: 3 }, { kind: 'active', gainDb: 10, nfDb: 6 }];   // fixed receiver
    const P = 1e-12, B = 1e4; let prev = null;
    for (const Ts of [1000, 290, 100, 50, 20, 5]) {
      const r = cascade(stages, { Tsource: Ts, B, Psig: P });
      near(r.Nin, 1.380649e-23 * Ts * B, { rel: 1e-14 }, 'source noise = kTsB');
      near(r.nfDb, cascade(stages, { Tsource: 290, B }).nfDb, { abs: 0 }, 'NF independent of source temperature');
      expect(r.Te).toBeGreaterThan(0);                                          // receiver-added noise stays
      expect(r.snrOutDb).toBeLessThan(r.snrInDb);                               // SNR_out < SNR_in at any Ts
      if (prev) { expect(r.Nin).toBeLessThan(prev.Nin); expect(r.snrInDb).toBeGreaterThan(prev.snrInDb); expect(r.snrOutDb).toBeGreaterThan(prev.snrOutDb); }
      if (Ts === 290) near(r.nfShortcutErrorDb, 0, { abs: 1e-12 }, 'SNR_in - NF is exact only at T_s = T0');
      if (Ts < 290) expect(r.nfShortcutErrorDb).toBeGreaterThan(0.1);           // the shortcut overstates the output SNR when the source is colder than T0
      prev = r;
    }
    // improvement in output SNR is smaller than the improvement in input SNR once the receiver dominates
    const hot = cascade(stages, { Tsource: 290, B, Psig: P }), cold = cascade(stages, { Tsource: 20, B, Psig: P });
    expect(cold.snrOutDb - hot.snrOutDb).toBeLessThan(cold.snrInDb - hot.snrInDb);
  });
});
