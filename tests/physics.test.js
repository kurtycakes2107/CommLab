// Engineering checks: the app's numerical core against independent references.
//
// References come from three places that do not share code with the app:
//   * tests/fixtures/reference.json: scipy (erfc, Bessel J_n), mpmath (Erlang B/C) and the ITU-R P.838-3 coefficient fit
//     used (and validated against measured links) in ../link-planner;
//   * closed forms written out again in this file from textbook definitions (Friis, Albersheim, radar equation...);
//   * published values (e.g. B(10 E, 10 channels) = 0.2146).
// A failing test means an engineering result changed. Do not loosen a tolerance to make it pass: find out why.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import '../src/all.js';
import { erfc, besselJ, Q, C_LIGHT, ETA0, FSPL_MHZ_KM, FSPL_GHZ_KM, K_T0_DBM_HZ } from '../src/core/units.js';
import { berTheory, linkMath, rxMath, amModel, fmModel, DIG } from '../src/core/bench-model.js';
import { LAB } from '../src/labs/lab-models.js';
import { LAB_UI } from '../src/labs/lab-hub.js';
import { SP } from '../src/specialty/models.js';
import { SPEC_UI } from '../src/specialty/ui.js';
import { SM } from '../src/tools/smith-chart.js';

const ref = JSON.parse(fs.readFileSync(new URL('./fixtures/reference.json', import.meta.url), 'utf8'));
const rel = (a, b) => Math.abs(a - b) / Math.max(Math.abs(b), 1e-300);

// --- independent erfc / Q for the BER closed forms (series for small x, continued fraction for large x) ---
function erfcRef(x) {
  if (x < 0) return 2 - erfcRef(-x);
  if (x < 2) { let s = 0, t = x; for (let n = 0; n < 80; n++) { s += t / (2 * n + 1); t *= -x * x / (n + 1); } return 1 - 2 / Math.sqrt(Math.PI) * s; }
  let f = 0; for (let k = 60; k >= 1; k--) f = (k / 2) / (x + f);       // erfc(x) = exp(-x^2)/sqrt(pi) / (x + (1/2)/(x + 1/(x + (3/2)/(x + ...))))
  return Math.exp(-x * x) / Math.sqrt(Math.PI) / (x + f);
}
const Qref = (x) => 0.5 * erfcRef(x / Math.SQRT2);

describe('special functions', () => {
  it('the reference erfc used below agrees with scipy', () => {
    for (const [x, v] of ref.erfc) if (x >= 0) expect(rel(erfcRef(x), v), `erfc(${x})`).toBeLessThan(1e-9);
  });
  it('erfc matches scipy over [-3, 8] to 1e-12 relative (it is the engine\'s; the 1.2e-7 fit this file once tested is gone)', () => {
    for (const [x, v] of ref.erfc) expect(rel(erfc(x), v), `erfc(${x})`).toBeLessThan(1e-12);
  });
  it('Bessel J_n(x) matches scipy for n <= 25, x <= 40', () => {
    for (const [n, x, v] of ref.besselJ) expect(Math.abs(besselJ(n, x) - v), `J${n}(${x})`).toBeLessThan(1e-9);
  });
});

describe('digital modulation: BER theory', () => {
  const K = { BPSK: 1, QPSK: 2, '8PSK': 3, '16QAM': 4, '64QAM': 6 }, M = { BPSK: 2, QPSK: 4, '8PSK': 8, '16QAM': 16, '64QAM': 64 };
  const closed = (s, esn0Db) => {
    const k = K[s], eb = 10 ** (esn0Db / 10) / k;
    if (s === 'BPSK' || s === 'QPSK') return Qref(Math.sqrt(2 * eb));
    if (s === '8PSK') return (2 / k) * Qref(Math.sqrt(2 * k * eb) * Math.sin(Math.PI / 8));
    return (4 / k) * (1 - 1 / Math.sqrt(M[s])) * Qref(Math.sqrt(3 * k / (M[s] - 1) * eb));
  };
  it('matches the Gray-coded textbook closed forms for BPSK, QPSK, 8-PSK, 16-QAM, 64-QAM', () => {
    for (const s of Object.keys(K)) for (let e = -2; e <= 28; e += 2) expect(rel(berTheory(s, e), closed(s, e)), `${s} ${e} dB`).toBeLessThan(1e-6);
  });
  it('BPSK needs about 9.6 dB Eb/N0 for BER 1e-5 (a standard textbook value)', () => {
    expect(berTheory('BPSK', 9.59)).toBeGreaterThan(0.9e-5); expect(berTheory('BPSK', 9.59)).toBeLessThan(1.1e-5);
  });
  it('constellations have unit average symbol energy', () => {
    for (const s of Object.keys(DIG)) { const e = DIG[s].pts.reduce((a, p) => a + p[0] ** 2 + p[1] ** 2, 0) / DIG[s].pts.length; expect(e, s).toBeCloseTo(1, 12); }
  });
});

describe('live bench: receiver, AM, FM, link budget', () => {
  it('superheterodyne: f_IF, image frequency and image-rejection ratio', () => {
    for (const [band, fc, fLO, Q_] of [['AM', 1.01, 1.465, 50], ['AM', 0.6, 1.055, 80], ['FM', 98.1, 108.8, 100], ['SW', 9.5, 9.955, 30], ['AM', 1.01, 0.555, 50]]) {
      const r = rxMath({ band, fc, fLO, Q: Q_ });
      const fImg = 2 * fLO - fc, rho = fImg / fc - fc / fImg;
      expect(r.fIF).toBeCloseTo(Math.abs(fLO - fc), 12); expect(r.fImg).toBeCloseTo(fImg, 12);
      expect(r.irrDb).toBeCloseTo(10 * Math.log10(1 + (Q_ * rho) ** 2), 9);
    }
    const r = rxMath({ band: 'AM', fc: 1.01, fLO: 1.465, Q: 50 });
    expect(r.fImg).toBeCloseTo(1.01 + 2 * 0.455, 12);                    // high-side injection: image = f_RF + 2 f_IF
  });
  it('AM: sideband amplitude mVc/2, Pt = Pc(1 + m^2/2), efficiency m^2/(2 + m^2) for m <= 1, and clipped RMS power for m > 1', () => {
    for (const [Vc, Vm] of [[1, 0.5], [1, 1], [2, 0.3], [5, 3]]) {
      const a = amModel(Vc, Vm), m = Vm / Vc, Pc = Vc * Vc / 100;
      expect(a.sb[0]).toBeCloseTo(m * Vc / 2, 10); expect(a.Pt).toBeCloseTo(Pc * (1 + m * m / 2), 12); expect(a.eff).toBeCloseTo(m * m / (2 + m * m), 12);
      expect(a.Psplatter).toBe(0);
    }
    const over = amModel(1, 1.5);
    expect(over.over).toBe(true);
    expect(over.Pc).toBeCloseTo(over.a0 * over.a0 / 100, 12);
    expect(over.Pt).toBeCloseTo(0.020899, 5);
    expect(over.Psplatter).toBeGreaterThan(0);
    expect(over.eff).toBeCloseTo(2 * over.Psb / over.Pt, 12);
  });
  it('FM: line amplitudes are Bessel J_n(m), Carson bandwidth is 2(df + fm)', () => {
    for (const [df, fm] of [[75, 15], [5, 1], [10, 5], [3, 1]]) {
      const f = fmModel(1, df, fm); f.J.slice(0, 12).forEach((v, n) => expect(Math.abs(v - besselJ(n, df / fm))).toBeLessThan(1e-12));
      expect(f.carson).toBe(2 * (df + fm));
    }
    for (const [n, x, v] of ref.besselJ.filter((r) => r[0] <= 5 && r[1] === 2.4048)) expect(Math.abs(fmModel(1, x, 1).J[n] - v)).toBeLessThan(1e-9);
  });
  it('link budget: FSPL, Friis cascade, kTB noise and Shannon capacity match an independent replica', () => {
    const base = { Ps: -60, Gt: 0, Gr: 0, dist: 10, T: 290, B: 1e4, feed: 1, lnaG: 15, lnaNF: 1.5, mixG: -7, mixNF: 8, ifG: 30, ifNF: 6 };
    for (const [v, fc] of [[{}, 1.01], [{ dist: 100, B: 2e5, lnaG: 20, lnaNF: 0.8 }, 100], [{ T: 50, B: 1e6, feed: 3, lnaG: 0, mixNF: 12 }, 1.01], [{ Gt: 17, Gr: 25, dist: 36000, B: 3.6e7, T: 75 }, 12000]]) {
      const s = { ...base, ...v }, r = linkMath(s, fc), k = 1.380649e-23;
      const fspl = FSPL_MHZ_KM + 20 * Math.log10(s.dist) + 20 * Math.log10(fc), Sant = s.Ps + s.Gt + s.Gr - fspl;
      let F = 1, G = 1; [[-s.feed, s.feed], [s.lnaG, s.lnaNF], [s.mixG, s.mixNF], [s.ifG, s.ifNF]].forEach(([g, nf], i) => { const f = 10 ** (nf / 10); F += i === 0 ? f - 1 : (f - 1) / G; G *= 10 ** (g / 10); });
      const Sw = 10 ** (Sant / 10) * 1e-3, Nsys = k * (s.T + 290 * (F - 1)) * s.B;
      expect(r.fspl).toBeCloseTo(fspl, 12); expect(r.NFdB).toBeCloseTo(10 * Math.log10(F), 12); expect(r.snrOut).toBeCloseTo(10 * Math.log10(Sw / Nsys), 10);
      expect(rel(r.C, s.B * Math.log2(1 + Sw / Nsys))).toBeLessThan(1e-12);
    }
  });
});

describe('constants', () => {
  it('one speed of light everywhere: the satellite lab and the radar lab give the same gain for the same dish', () => {
    // v34 used c = 3e8 in the satellite dish gain and 299 792 458 m/s elsewhere (0.006 dB at 14 GHz, 1.8 m)
    const sat = SP.sat.dishGain(1.8, 14, 0.65), rad = SP.rad.gain({ eta: 0.65, D: 1.8, f: 14 });
    expect(Math.abs(sat - rad)).toBeLessThan(1e-9);
    expect(LAB.mw.dishGain(1.8, 14, 0.65)).toBeCloseTo(rad, 9);
  });
});

describe('radar', () => {
  const alb = (pd, pfa, n) => { const A = Math.log(0.62 / pfa), B = Math.log(pd / (1 - pd)); return -5 * Math.log10(n) + (6.2 + 4.54 / Math.sqrt(n + 0.44)) * Math.log10(A + 0.12 * A * B + 1.7 * B); };
  it("Albersheim's required SNR", () => { for (const pd of [0.1, 0.5, 0.9]) for (const pfa of [1e-3, 1e-6, 1e-7]) for (const n of [1, 10, 100]) expect(SP.rad.snrReq(pd, pfa, n)).toBeCloseTo(alb(pd, pfa, n), 10); });
  it('the radar equation closes: SNR at Rmax equals the required SNR, and Rmax matches the linear-form equation', () => {
    const D = SP.rad.DEF, r = SP.rad.calc(D), lam = 0.299792458 / D.f, k = 1.380649e-23;
    expect(SP.rad.snr(D, r.Rmax)).toBeCloseTo(r.req, 6);
    const G = 10 ** (r.G / 10), P = D.ptk * 1e3, sig = 10 ** (D.rcs / 10), L = 10 ** (D.loss / 10), F = 10 ** (D.nf / 10), B = 1 / (D.tau * 1e-6);
    const Rm = Math.pow(P * G * G * lam * lam * sig / ((4 * Math.PI) ** 3 * k * 290 * B * F * L * 10 ** (r.req / 10)), 0.25) / 1e3;
    expect(rel(r.Rmax, Rm)).toBeLessThan(1e-4);     // the app uses k = -228.6 dBW/K/Hz (rounded)
    expect(r.Ru).toBeCloseTo(299792.458 / (2 * D.prf), 3); expect(r.vU).toBeCloseTo(lam * D.prf / 4, 9);
    expect(r.hz).toBeCloseTo(4.122 * (Math.sqrt(D.ha) + Math.sqrt(D.alt)), 9);
  });
});

describe('telephony', () => {
  it('Erlang B and C match exact-arithmetic values', () => {
    for (const [N, A, b, c] of ref.erlang) { expect(rel(SP.tel.erlB(N, A), b), `B(${N},${A})`).toBeLessThan(1e-12); if (A < N) expect(rel(SP.tel.erlC(N, A), c), `C(${N},${A})`).toBeLessThan(1e-9); }
    expect(SP.tel.erlB(10, 10)).toBeCloseTo(0.2146, 4);                 // published value
  });
});

describe('microwave: ITU-R rain model', () => {
  it('specific attenuation gamma_R = k R^alpha equals the ITU-R P.838-3 Gaussian-sum fit at the 25 reference frequencies (4-40 GHz) and the published table at its 22 nodes', () => {
    for (const [f, kH, kV, aH, aV] of ref.p838) for (const R of [10, 30, 60, 100, 150]) for (const [pol, k, a] of [['H', kH, aH], ['V', kV, aV]]) {
      const c = LAB.mw.rainCoef(f, pol), got = c.k * R ** c.a, want = k * R ** a;
      expect(rel(got, want), `${pol} ${f} GHz ${R} mm/h`).toBeLessThan(1e-12);
    }
    // The old 22-point table (LAB.mw.T, no longer used by the model) holds the published P.838-3 values to 4-5 digits:
    // an independent check of the coefficients, not of the fit against itself.
    for (const [f, kH, kV, aH, aV] of LAB.mw.T) for (const [pol, k, a] of [['H', kH, aH], ['V', kV, aV]]) {
      const c = LAB.mw.rainCoef(f, pol);
      expect(rel(c.k, k), `k ${pol} ${f} GHz`).toBeLessThan(1e-3); expect(rel(c.a, a), `alpha ${pol} ${f} GHz`).toBeLessThan(1e-3);
    }
    // Verify sub-4 GHz (S-band 2 GHz) is no longer clamped to 4 GHz
    const c2 = LAB.mw.rainCoef(2, 'H');
    expect(c2.k).toBeCloseTo(0.00008469, 7);
    expect(c2.a).toBeCloseTo(1.06642, 4);
  });
  it('P.530 distance factor and the 0.001-1 % percentage scaling', () => {
    for (const [d, f, R, a] of [[10, 18, 60, 1.0], [30, 18, 60, 1.0], [5, 38, 100, 0.9], [50, 7, 40, 1.4]]) {
      const den = 0.477 * d ** 0.633 * R ** (0.073 * a) * f ** 0.123 - 10.579 * (1 - Math.exp(-0.024 * d));
      expect(LAB.mw.rFactor(d, f, R, a)).toBeCloseTo(1 / Math.max(0.4, den), 12);
    }
    for (const f of [7, 18, 38]) for (const p of [0.001, 0.01, 0.1, 1]) {
      const C0 = f >= 10 ? 0.12 + 0.4 * Math.log10(f / 10) ** 0.8 : 0.12, C1 = 0.07 ** C0 * 0.12 ** (1 - C0), C2 = 0.855 * C0 + 0.546 * (1 - C0), C3 = 0.139 * C0 + 0.043 * (1 - C0);
      expect(LAB.mw.scaleP(f, p)).toBeCloseTo(C1 * p ** -(C2 + C3 * Math.log10(p)), 12);
    }
  });
  it('the shared constants equal their definitions: FSPL = 20 log(4 pi f d / c), kT0 in dBm/Hz, eta0 = mu0 c', () => {
    expect(FSPL_MHZ_KM).toBeCloseTo(20 * Math.log10(4 * Math.PI * 1e9 / 299792458), 12);
    expect(FSPL_GHZ_KM).toBeCloseTo(FSPL_MHZ_KM + 60, 12);
    expect(FSPL_MHZ_KM).toBeGreaterThan(32.44); expect(FSPL_MHZ_KM).toBeLessThan(32.45);        // the textbook roundings 32.44 / 32.45
    expect(K_T0_DBM_HZ).toBeCloseTo(10 * Math.log10(1.380649e-23 * 290 / 1e-3), 12);               // -173.975, textbook -174
    expect(ETA0).toBeCloseTo(4e-7 * Math.PI * 299792458, 1);                                       // 376.73, textbook 377 (mu0 = 4 pi 1e-7 to 1e-9 relative)
  });
  it('free-space loss uses the exact CODATA speed-of-light constant', () => expect(LAB.mw.fspl(10, 18)).toBeCloseTo(FSPL_GHZ_KM + 20 * Math.log10(18) + 20, 9));
});

describe('satellite, HF, VHF, EMC, arrays, optics, Smith chart', () => {
  const slant = (h, el) => { const e = el * Math.PI / 180, r = 6371 + h; return Math.sqrt(r * r - (6371 * Math.cos(e)) ** 2) - 6371 * Math.sin(e); };
  it('slant range, free-space loss and round-trip delay for the default GEO link', () => {
    for (const [h, el] of [[35786, 5], [35786, 30], [35786, 90], [550, 10], [550, 45]]) expect(SP.sat.slant(h, el)).toBeCloseTo(slant(h, el), 6);
    const r = SPEC_UI.sat.calc(SPEC_UI.sat.def), D = SPEC_UI.sat.def;
    expect(r.d).toBeCloseTo(slant(35786, 30), 6); expect(r.fsU).toBeCloseTo(92.45 + 20 * Math.log10(r.d) + 20 * Math.log10(D.fu), 2);
    expect(r.delay).toBeCloseTo(2 * r.d / 299792.458, 9);                // "up and down"
  });
  it('HF skywave MUF obeys the secant law, VHF horizon is 4.122 sqrt(h) for k = 4/3', () => {
    const h = SP.hf.calc(SP.hf.DEF); expect(h.muf).toBeCloseTo(SP.hf.DEF.fo / Math.cos(h.theta * Math.PI / 180), 6);
    expect(SP.vhf.horizon(30, 10, 1.3333)).toBeCloseTo(4.122 * (Math.sqrt(30) + Math.sqrt(10)), 1);
  });
  it('RF exposure: EIRP, far-field power density with the stated reflection factor, ICNIRP-1998 levels', () => {
    const e = SP.emc.calc(SP.emc.DEF), D = SP.emc.DEF, eirp = D.ptx * 10 ** ((D.gain - D.loss) / 10);
    expect(e.eirpW).toBeCloseTo(eirp, 6); expect(e.S).toBeCloseTo(D.nsec * eirp * 2.56 / (4 * Math.PI * D.d ** 2), 6);
    expect(e.ff).toBeCloseTo(2 * D.D ** 2 / (0.299792458 / (D.f / 1000)), 0);
    expect(e.V).toBeCloseTo(Math.sqrt(e.S * ETA0), 12);
    expect([10, 30, 900, 1800, 2400, 5000].map((f) => SP.emc.limit(f, 'gp'))).toEqual([2, 2, 4.5, 9, 10, 10]);
  });
  it('array directivity 10 log N, first side-lobe of a uniform 8-element array about -12.8 dB, splitter loss >= 10 log N', () => {
    const m = SP.mimo.calc(SP.mimo.DEF); expect(m.D).toBeCloseTo(10 * Math.log10(SP.mimo.DEF.N), 9); expect(m.sll).toBeCloseTo(-12.8, 1);
    for (const n of [2, 4, 8, 16, 32, 64]) expect(SP.opt.splitIL(n)).toBeGreaterThan(10 * Math.log10(n));
  });
  it('Smith chart: reflection coefficient and VSWR', () => {
    const g = SM.zToG([2, 1]); expect(g[0]).toBeCloseTo(0.4, 12); expect(g[1]).toBeCloseTo(0.2, 12);
    expect(SM.vswr(g)).toBeCloseTo((1 + Math.hypot(0.4, 0.2)) / (1 - Math.hypot(0.4, 0.2)), 12);
    expect(SM.vswr(SM.zToG([3, 0]))).toBeCloseTo(3, 12); expect(SM.zToG([1, 0])[0]).toBeCloseTo(0, 12);
  });
  it('DVB-T2 32K / 8 MHz timing: 27,841 carriers, Tu = 3584 us, carrier spacing 279 Hz', () => {
    const t = LAB_UI.tv.calc(LAB_UI.tv.def);
    expect(t.n).toBe(32768); expect(t.K).toBe(27841); expect(t.Tu).toBeCloseTo(3584, 6); expect(t.df).toBeCloseTo(1e6 / 3584, 3);
  });
});
