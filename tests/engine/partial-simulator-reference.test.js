// Independent checks for the simulators that had only a partial check (P1-4c): lab-tv, lab-fo, spec-opt, spec-mimo, bench-block-diagram,
// and the parts of lab-mw and spec-vhf that the earlier tests left out.
//
// The expected values come from validation/scripts/generate_partial_simulator_reference.py, which never reads the JavaScript. Each block says
// what kind of evidence its checks are:
//   LIBRARY       a library the app does not use computes the answer (itur for ITU-R P.676, scipy Fresnel integrals, numpy determinants,
//                 scipy Laguerre polynomials, scipy.signal Butterworth and windows)
//   DERIVED       the app's rounded constant is compared with a value derived from c, h, pi, the earth radius or the impedance of free space
//   SECOND ROUTE  the same documented equation evaluated another way (linear power in mpmath, exact fractions, a closed-form root instead of
//                 a bisection); catches coding slips in lengths, counts, signs and unit conversions, but shares the modelling choices
//   PROPERTY      an identity the model must satisfy (a limit, a monotone trend, a sampling interval)
//   RECALLED      a number written from memory, not looked up; it is labelled so and used only as a loose cross-check
// None of this validates the models against measurements. The model registry says, per simulator, what stays unchecked.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import '../../src/all.js';
import { near } from './helpers.js';
import { LAB, LU } from '../../src/labs/lab-models.js';
import { LAB_LEARN } from '../../src/labs/lab-content.js';
import { TVB } from '../../src/labs/network-models.js';
import { SP } from '../../src/specialty/models.js';
import { BD } from '../../src/bench/bench-data.js';
import { buildBlocks } from '../../src/bench/block-diagram.js';

const R = JSON.parse(fs.readFileSync(path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../validation/reference_cases/partial-simulator-reference.json'), 'utf8'));
const nan = (x) => (x === null ? NaN : x);

describe('reference file', () => {
  it('records which libraries produced it and has a section for each simulator', () => {
    for (const k of ['itur', 'sympy', 'mpmath', 'numpy', 'scipy', 'python'].filter((x) => x !== 'sympy')) expect(R.provenance[k], k).toBeTruthy();
    for (const k of ['tv', 'fo', 'opt', 'mimo', 'mw', 'vhf', 'bench']) expect(R[k], k).toBeTruthy();
  });
});

// ---------------------------------------------------------------------------------------------------------------------- lab-tv
describe('lab-tv: DVB-T2 timing, bit rate, required C/N, Okumura-Hata coverage', () => {
  it('RECALLED: the carrier counts, guard intervals, code rates and pilot-pattern spacings of ETSI EN 302 755, typed independently of the app and compared with its tables', () => {
    for (const [name, n, k, kx] of TVB.FFT) { const t = R.tv.tables.fft[name]; expect([n, k, kx], name).toEqual(t); }
    expect(TVB.FFT.length).toBe(Object.keys(R.tv.tables.fft).length);
    for (const [name, v] of TVB.GI) near(v, R.tv.tables.gi[name], { rel: 1e-15 }, `guard interval ${name}`);
    for (const [name, v] of TVB.CR) near(v, R.tv.tables.cr[name], { rel: 1e-15 }, `code rate ${name}`);
    for (const [name, v] of TVB.PP) near(v, R.tv.tables.pp_density[name], { abs: 5e-4 }, `${name}: 1/(Dx·Dy) = ${R.tv.tables.pp_dxdy[name]}`);
    expect(TVB.MOD.map((m) => m[0])).toEqual([2, 4, 6, 8]);
  });
  it('SECOND ROUTE (exact fractions): carrier spacing, useful and guard time, bit rate, occupied bandwidth and required C/N for 200 settings', () => {
    for (const r of R.tv.ofdm) {
      const O = TVB.ofdm(r.p), tag = JSON.stringify(r.p);
      expect(O.n, tag).toBe(r.n); expect(O.K, tag).toBe(r.K);
      for (const k of ['Tu', 'Tg', 'Ts', 'df', 'occ', 'cr', 'ov', 'cells', 'eta', 'rate', 'cn', 'sfKm']) near(O[k], r[k], { rel: 1e-12, abs: 1e-12 }, `${k} ${tag}`);
    }
  });
  it('PROPERTY: the required C/N is above the Shannon limit for the bits carried per cell (the gap is at least 0.8 dB), the occupied bandwidth fits the channel, and the rate rises with code rate and constellation size', () => {
    for (const r of R.tv.ofdm) {
      const O = TVB.ofdm(r.p); expect(O.cn - r.shannon).toBeGreaterThanOrEqual(0.8 - 1e-12); expect(O.occ).toBeLessThan(r.p.bw);
    }
    const base = { ...TVB.DEF };
    for (const mb of [2, 4, 6]) expect(TVB.ofdm({ ...base, mb: mb + 2 }).rate).toBeGreaterThan(TVB.ofdm({ ...base, mb }).rate);
    const crs = TVB.CR.map((c) => c[0]); for (let i = 1; i < crs.length; i++) expect(TVB.ofdm({ ...base, cr: crs[i] }).rate).toBeGreaterThan(TVB.ofdm({ ...base, cr: crs[i - 1] }).rate);
  });
  it('DERIVED: the rounded pilot densities change the bit rate by under 0.05 %; the constants 77.2, 4.12 and the location factors match values derived from the impedance of free space, the earth radius and the normal distribution', () => {
    for (const [name, v] of TVB.PP) near(v, R.tv.tables.pp_density[name], { abs: 4.2e-4 }, name);
    near(77.2, R.tv.field_constant_db, { abs: 0.02 }, 'dBuV/m from dBm and MHz: 10·log10(480π²) − 30 + 120 − 20·log10(c/10⁶)');
    near(4.12, R.tv.horizon_const_km_per_sqrt_m, { rel: 5e-4 }, 'radio horizon constant for k = 4/3');
    for (const [pc, mu] of [[70, 0.524], [90, 1.282], [95, 1.645], [99, 2.326]]) near(mu, R.tv.mu_exact[pc], { abs: 5e-4 }, `${pc} % location factor`);
    near(-174, 10 * Math.log10(1.380649e-23 * 290 / 1e-3), { abs: 0.03 }, 'thermal noise density −174 dBm/Hz against k·T0');
  });
  it('RECALLED: the default setting (32K extended, 256-QAM 2/3, 1/128, PP7, 8 MHz) gives about 40 Mbit/s, close to the 40.2 Mbit/s quoted for the UK multiplex mode (the quoted figure is from memory, not looked up)', () => {
    near(TVB.ofdm(TVB.DEF).rate, R.tv.ukmux_recalled_mbps, { rel: 0.01 }, 'Mbit/s');
  });
  it('SECOND ROUTE: Okumura-Hata path loss, urban, suburban and open, for 150 settings (the urban case uses the small/medium-city mobile-antenna correction)', () => {
    for (const r of R.tv.hata) near(TVB.hata(r.f, r.hb, r.hm, r.d, r.env), r.L, { abs: 1e-9 }, JSON.stringify(r));
  });
  it('SECOND ROUTE: link budget and coverage radius for 102 settings, with the radius from a closed form instead of the bisection (both ends of the 0.1 to 300 km range are reached)', () => {
    let lo = 0, hi = 0;
    for (const r of R.tv.calc) {
      const c = TVB.calc(r.p), tag = JSON.stringify(r.p);
      for (const k of ['usable', 'nsvc', 'erpkW', 'erpdBW', 'eirp', 'noise', 'pmin', 'emin', 'ereq', 'mu', 'rH', 'hor', 'R', 'rate', 'cn']) near(c[k], r[k], { rel: 1e-9, abs: 1e-9 }, `${k} ${tag}`);
      if (r.per === null) { expect(c.per, tag).toBeNull(); expect(c.nsvc).toBe(0); } else near(c.per, r.per, { abs: 1e-12 }, 'per programme');
      for (const [d, v] of Object.entries(r.E)) near(c.E(+d), v, { abs: 1e-9 }, `E(${d} km) ${tag}`);
      if (r.rH === 0.1) lo++; if (r.rH === 300) hi++;
    }
    expect(lo).toBeGreaterThan(0); expect(hi).toBeGreaterThan(0);
  });
  it('PROPERTY: where the radius is inside the search range the field strength there equals the required field, and it falls with distance', () => {
    for (const r of R.tv.calc.filter((x) => x.rH > 0.1 && x.rH < 300)) {
      const c = TVB.calc(r.p); near(c.E(c.rH), c.ereq, { abs: 1e-6 }, JSON.stringify(r.p)); expect(c.E(c.rH * 1.01)).toBeLessThan(c.ereq); expect(c.E(c.rH * 0.99)).toBeGreaterThan(c.ereq);
    }
  });
});

// ---------------------------------------------------------------------------------------------------------------------- lab-fo
describe('lab-fo: fibre power budget', () => {
  const F = LAB.fo;
  it('SECOND ROUTE (linear power): launch power, each element\'s loss, received power at nominal and maximum launch, margins and the pass/fail verdict for 120 links', () => {
    for (const r of R.fo.cases) {
      const b = F.budget(r.p), tag = JSON.stringify(r.p);
      near(b.loss, r.loss, { abs: 1e-9 }, `loss ${tag}`); near(b.prx, r.prx, { abs: 1e-9 }, 'received'); near(b.prxMax, r.prxMax, { abs: 1e-9 }, 'received at maximum launch');
      near(b.budget, r.budget, { abs: 1e-12 }, 'budget'); near(b.margin, r.margin, { abs: 1e-9 }, 'margin'); near(b.avail, r.avail, { abs: 1e-9 }, 'margin above design');
      near(b.maxKm, r.maxKm, { abs: 1e-6, rel: 1e-9 }, 'longest span'); expect(b.closes, `closes ${tag}`).toBe(r.closes);
      expect(b.parts.length, tag).toBe(r.nparts); expect(b.wf.length).toBe(r.nparts + 1);
      r.wf.forEach((v, i) => near(b.wf[i].P, v, { abs: 1e-9 }, `level after element ${i}`));
    }
    expect(R.fo.cases.some((x) => x.closes) && R.fo.cases.some((x) => !x.closes)).toBe(true);
  });
  it('PROPERTY: at the longest span the margin above the design margin is exactly zero (when the span is not clipped at zero)', () => {
    for (const r of R.fo.cases.filter((x) => x.maxKm > 0)) { const p = { ...r.p, km: F.budget(r.p).maxKm }; near(F.budget(p).avail, 0, { abs: 1e-9 }, JSON.stringify(r.p)); }
  });
  it('SECOND ROUTE and PROPERTY: the splitter loss 10·log10 N + 0.35·log2 N + 0.2 dB is zero for N = 1, never below the ideal split, and rises by 3.0103 + 0.35 dB per doubling', () => {
    for (const s of R.fo.splitter) { near(F.splitIL(s.n), s.il, { abs: 1e-12 }, `1:${s.n}`); if (s.n > 1) expect(s.il).toBeGreaterThan(10 * Math.log10(s.n)); }
    expect(F.splitIL(1)).toBe(0);
    for (let n = 2; n <= 64; n *= 2) near(F.splitIL(2 * n) - F.splitIL(n), 10 * Math.log10(2) + 0.35, { abs: 1e-12 }, `1:${n} to 1:${2 * n}`);
  });
});

// ---------------------------------------------------------------------------------------------------------------------- spec-opt
describe('spec-opt: PON budget and DWDM OSNR', () => {
  const O = SP.opt;
  it('SECOND ROUTE (linear splitter model): upstream and downstream loss, class margin, longest reach, largest splitter and per-user share for 100 PON settings', () => {
    for (const r of R.opt.pon) {
      const c = O.calcPON(r.p), tag = JSON.stringify(r.p);
      for (const k of ['sp', 'lUp', 'lDn', 'worst', 'mar', 'maxKm', 'fixed']) near(c[k], r[k], { abs: 1e-9, rel: 1e-12 }, `${k} ${tag}`);
      expect(c.N, tag).toBe(r.N); expect(c.maxN, tag).toBe(r.maxN); near(c.share, r.share, { rel: 1e-14 }, 'share');
      near(c.parts[0][1], r.fiber, { abs: 1e-9 }, 'fibre'); near(c.parts[1][1], r.connectors, { abs: 1e-9 }, 'connectors'); near(c.parts[2][1], r.splices, { abs: 1e-9 }, 'splices'); near(c.parts[3][1], r.sp, { abs: 1e-9 }, 'splitters');
    }
  });
  it('PROPERTY: at the longest reach the class margin is exactly zero when that reach is below the 20 km cap, and the largest splitter that closes is one power of two below the first that does not', () => {
    for (const r of R.opt.pon.filter((x) => x.maxKm > 0 && x.maxKm < 20)) { const p = { ...r.p, km: r.maxKm }; near(O.calcPON(p).mar, 0, { abs: 1e-9 }, JSON.stringify(r.p)); }
    for (const r of R.opt.pon) { const c = O.calcPON(r.p); if (c.maxN > 0 && c.maxN < 128) expect(O.calcPON({ ...r.p, s1: 1, s2: c.maxN * 2 }).mar).toBeLessThan(0); }
  });
  it('SECOND ROUTE: DWDM span loss, per-channel power, OSNR, required OSNR, span limit, reach, capacity and the OSNR curve for 100 settings', () => {
    for (const r of R.opt.dwdm) {
      const c = O.calcDWDM(r.p), tag = JSON.stringify(r.p);
      for (const k of ['Lsp', 'Pch', 'o', 'req', 'cap']) near(c[k], r[k], { abs: 1e-9, rel: 1e-12 }, `${k} ${tag}`);
      expect(c.maxM, tag).toBe(r.maxM); expect(c.reach).toBe(r.reach); expect(c.maxReach).toBe(r.maxReach);
      for (const [m, v] of r.curve) near(c.curve[m - 1][1], v, { abs: 1e-9 }, `OSNR after ${m} spans`);
    }
  });
  it('PROPERTY: the span limit is the largest count that still meets the required OSNR, and doubling the spans costs 10·log10 2 dB', () => {
    for (const r of R.opt.dwdm.filter((x) => x.maxM >= 1 && x.maxM < 60)) {
      const c = O.calcDWDM(r.p); expect(c.curve[c.maxM - 1][1]).toBeGreaterThanOrEqual(c.req - 1e-9); expect(c.curve[c.maxM][1]).toBeLessThan(c.req);
    }
    const c = O.calcDWDM({ ...O.DEF, mode: 'dwdm' }); near(c.curve[0][1] - c.curve[1][1], 10 * Math.log10(2), { abs: 1e-12 }, '1 to 2 spans'); near(c.curve[9][1] - c.curve[19][1], 10 * Math.log10(2), { abs: 1e-12 }, '10 to 20 spans');
  });
  it('DERIVED: the 58 dB in the OSNR equation is −10·log10(h·ν·Δν / 1 mW) at 1550 nm and 0.1 nm (57.96 dB); the PON downstream rate 2488 Mbit/s is 16 × 155.52 = 2488.32 Mbit/s', () => {
    near(58, R.opt.osnr_const_derived_db, { abs: 0.05 }, '58 dB'); near(2488, R.opt.gpon_downstream_mbps_derived, { rel: 1.5e-4 }, 'GPON line rate');
  });
});

// --------------------------------------------------------------------------------------------------------------------- spec-mimo
describe('spec-mimo: array pattern and MIMO capacity', () => {
  const M = SP.mimo;
  it('LIBRARY: the uniform, Hamming and cosine weights are numpy.hamming and scipy.signal.windows.cosine', () => {
    for (const r of R.mimo.weights) { const w = M.weights(r.N, r.taper); expect(w.length).toBe(r.N); w.forEach((x, i) => near(x, r.w[i], { abs: 1e-14 }, `${r.taper} N=${r.N} [${i}]`)); }
  });
  it('LIBRARY: the pattern in dB at 37 angles, the beam direction, the beam width, the side-lobe level, the directivity and the grating-lobe warning for 60 arrays', () => {
    let hpbwOver = 0, dMax = 0;
    for (const r of R.mimo.pattern) {
      const p = { ...M.DEF, N: r.N, dl: r.dl, steer: r.steer, taper: r.taper }, tag = JSON.stringify([r.N, r.dl, r.steer, r.taper]);
      const pt = M.pattern(p); r.th.forEach((t, i) => { expect(pt.th[i * 20], tag).toBe(t); near(pt.db[i * 20], r.db[i], { abs: 1e-9 }, `${tag} at ${t} deg`); });
      const b = M.calcBF(p);
      expect(b.grating, `grating lobes ${tag}`).toBe(r.grating);
      near(b.Dlin, r.D_lin, { rel: 1e-6 }, `directivity ${tag}`); dMax = Math.max(dMax, Math.abs(b.Dlin / r.D_lin - 1));
      if (r.grating) continue;                       // an equal-height grating lobe makes the pattern peak a rounding-level tie
      expect(b.peakAt, tag).toBe(r.peakAt);
      if (r.hpbw_grid === null) expect(b.hpbw, `beam width ${tag}`).toBeNaN(); else near(b.hpbw, r.hpbw_grid, { abs: 1e-9 }, `beam width on the 0.25 degree grid ${tag}`);
      if (r.sll_grid === null) expect(b.sll, tag).toBe(-Infinity); else near(b.sll, r.sll_grid, { abs: 1e-9 }, `side-lobe level on the grid ${tag}`);
      if (r.hpbw_true !== null) { const over = b.hpbw - r.hpbw_true; expect(over, `beam width above the true ${r.hpbw_true} ${tag}`).toBeGreaterThanOrEqual(-1e-9); expect(over).toBeLessThanOrEqual(0.5 + 1e-9); hpbwOver = Math.max(hpbwOver, over); }
      if (r.sll_dense !== null) { expect(b.sll - r.sll_dense, `side lobe below the dense-grid peak ${tag}`).toBeLessThanOrEqual(1e-9); expect(r.sll_dense - b.sll).toBeLessThan(0.1); }
    }
    expect(dMax).toBeLessThan(1e-6); expect(hpbwOver).toBeGreaterThan(0.1);   // the 0.25 degree grid really does overstate some beam widths, by up to its 0.5 degree limit
  });
  it('PROPERTY: for half-wavelength spacing at broadside the directivity is (Σw)²/Σw² (N for a uniform array), and a taper lowers it', () => {
    for (const taper of ['uni', 'ham', 'cos']) for (const N of [2, 4, 8, 16]) {
      const w = M.weights(N, taper), s1 = w.reduce((a, b) => a + b, 0), s2 = w.reduce((a, b) => a + b * b, 0);
      near(M.calcBF({ ...M.DEF, N, dl: 0.5, steer: 0, taper }).Dlin, s1 * s1 / s2, { rel: 1e-5 }, `${taper} N=${N}`);
    }
    near(M.calcBF({ ...M.DEF, N: 8, dl: 0.5, steer: 0, taper: 'uni' }).Dlin, 8, { rel: 1e-5 }, 'uniform N = 8');
    expect(M.calcBF({ ...M.DEF, N: 8, dl: 0.5, steer: 0, taper: 'ham' }).Dlin).toBeLessThan(8);
  });
  it('LIBRARY: the capacity of explicit channel draws is the mean of numpy slogdet(I + SNR/Nt·H·Hᴴ), for 44 antenna and SNR combinations (including more receive than transmit antennas)', () => {
    for (const r of R.mimo.capacity_given_channels) {
      const H = r.hr.map((hr, d) => ({ hr, hi: r.hi[d] }));
      near(M.capacity(r.nt, r.nr, r.snr, r.corr, H.length, H), r.mean, { abs: 1e-9 }, `${r.nt}x${r.nr} at ${r.snr} dB`);
      H.forEach((h, d) => near(M.capacity(r.nt, r.nr, r.snr, r.corr, 1, [h]), r.per_draw[d], { abs: 1e-9 }, `draw ${d}`));
    }
  });
  it('LIBRARY (Telatar\'s exact formula): the ergodic capacity of an i.i.d. Rayleigh channel from many of the app\'s own draws is within 4.5 standard errors of the Laguerre-polynomial integral', () => {
    for (const r of R.mimo.capacity_exact_iid) {
      const T = 20000, C = M.capacity(r.nt, r.nr, r.snr, 0, T), se = r.std_draw / Math.sqrt(T);
      expect(Math.abs(C - r.exact), `${r.nt}x${r.nr} at ${r.snr} dB: ${C} against ${r.exact} (standard error ${se})`).toBeLessThan(4.5 * se);
    }
  });
  it('PROPERTY: the displayed capacity uses 200 fixed-seed draws, so it differs from the exact value by a sampling error; the check is that the difference stays inside 4.5 standard errors of 200 draws (a limit on the app\'s own estimate, not a validation of it)', () => {
    for (const r of R.mimo.capacity_exact_iid.filter((x) => x.snr === 15 || x.snr === 10)) {
      const C = M.calcMIMO({ ...M.DEF, mode: 'mimo', nt: r.nt, nr: r.nr, snr: r.snr, corr: 0 }).C, se = r.std_draw / Math.sqrt(200);
      expect(Math.abs(C - r.exact), `${r.nt}x${r.nr} at ${r.snr} dB: ${C} against ${r.exact}`).toBeLessThan(4.5 * se);
    }
    for (const r of R.mimo.capacity_mc_correlated) {
      const C = M.calcMIMO({ ...M.DEF, mode: 'mimo', nt: r.nt, nr: r.nr, snr: r.snr, corr: r.corr }).C, se = Math.hypot(r.se, r.std_draw / Math.sqrt(200));
      expect(Math.abs(C - r.mean), `${r.nt}x${r.nr} at ${r.snr} dB, correlation ${r.corr}: ${C} against ${r.mean}`).toBeLessThan(4.5 * se);
    }
  });
  it('LIBRARY (statistical): the Box-Muller generator matches the normal distribution function at 25 points (Kolmogorov limit 2/√n) with mean 0 and variance 1', () => {
    const n = 200000, rng = LU.rng(12345), x = Array.from({ length: n }, () => M.gauss(rng));
    const mean = x.reduce((a, b) => a + b, 0) / n, v = x.reduce((a, b) => a + (b - mean) * (b - mean), 0) / (n - 1);
    expect(Math.abs(mean)).toBeLessThan(5 / Math.sqrt(n)); expect(Math.abs(v - 1)).toBeLessThan(5 * Math.sqrt(2 / n));
    R.mimo.normal_cdf.x.forEach((t, i) => expect(Math.abs(x.filter((s) => s <= t).length / n - R.mimo.normal_cdf.cdf[i]), `at ${t}`).toBeLessThan(2 / Math.sqrt(n)));
  });
  it('LIBRARY (statistical): the generated channels have the Kronecker structure E[H·Hᴴ]/Nt = Rr and E[Hᴴ·H]/Nr = Rt with exponential correlation r^|i−j|, unit-variance circular entries, and no mean (all within 5 standard errors)', () => {
    for (const r of R.mimo.correlation) {
      const T = 20000, H = M.channels(r.nt, r.nr, r.corr, T);
      const acc = (f, n) => { const s = new Float64Array(n).fill(0), s2 = new Float64Array(n).fill(0); for (const h of H) { const v = f(h); v.forEach((x, i) => { s[i] += x; s2[i] += x * x; }); } return { mean: Array.from(s, (x) => x / T), se: Array.from(s2, (q, i) => Math.sqrt(Math.max(q / T - (s[i] / T) ** 2, 0) / T)) }; };
      const rowRe = acc((h) => { const o = []; for (let i = 0; i < r.nr; i++) for (let j = 0; j < r.nr; j++) { let a = 0; for (let k = 0; k < r.nt; k++) a += h.hr[i][k] * h.hr[j][k] + h.hi[i][k] * h.hi[j][k]; o.push(a / r.nt); } return o; }, r.nr * r.nr);
      const colRe = acc((h) => { const o = []; for (let i = 0; i < r.nt; i++) for (let j = 0; j < r.nt; j++) { let a = 0; for (let k = 0; k < r.nr; k++) a += h.hr[k][i] * h.hr[k][j] + h.hi[k][i] * h.hi[k][j]; o.push(a / r.nr); } return o; }, r.nt * r.nt);
      const rowIm = acc((h) => { const o = []; for (let i = 0; i < r.nr; i++) for (let j = 0; j < r.nr; j++) { let a = 0; for (let k = 0; k < r.nt; k++) a += h.hi[i][k] * h.hr[j][k] - h.hr[i][k] * h.hi[j][k]; o.push(a / r.nt); } return o; }, r.nr * r.nr);
      const el = acc((h) => [h.hr[0][0], h.hi[0][0], h.hr[0][0] * h.hr[0][0] + h.hi[0][0] * h.hi[0][0], h.hr[0][0] * h.hr[0][0] - h.hi[0][0] * h.hi[0][0], 2 * h.hr[0][0] * h.hi[0][0]], 5);
      for (let i = 0; i < r.nr; i++) for (let j = 0; j < r.nr; j++) { expect(Math.abs(rowRe.mean[i * r.nr + j] - r.Rr[i][j]), `Rr[${i}][${j}] corr ${r.corr}`).toBeLessThan(5 * rowRe.se[i * r.nr + j] + 1e-12); expect(Math.abs(rowIm.mean[i * r.nr + j]), `Im Rr[${i}][${j}]`).toBeLessThan(5 * rowIm.se[i * r.nr + j] + 1e-12); }
      for (let i = 0; i < r.nt; i++) for (let j = 0; j < r.nt; j++) expect(Math.abs(colRe.mean[i * r.nt + j] - r.Rt[i][j]), `Rt[${i}][${j}] corr ${r.corr}`).toBeLessThan(5 * colRe.se[i * r.nt + j] + 1e-12);
      [0, 1, 3, 4].forEach((k) => expect(Math.abs(el.mean[k]), `entry statistic ${k}`).toBeLessThan(5 * el.se[k] + 1e-12));
      expect(Math.abs(el.mean[2] - 1)).toBeLessThan(5 * el.se[2]);
    }
  });
});

// ------------------------------------------------------------------------------------------------------------------------ lab-mw
describe('lab-mw: gas, diffraction, geometry and the link budget on closed-form terrain', () => {
  const W = LAB.mw;
  it('SECOND ROUTE: gaseous absorption by log-frequency interpolation of the table, held at 4 and 40 GHz outside it', () => {
    for (const r of R.mw.gas.interp) near(W.gasDefault(r.f), r.g, { abs: 1e-12 }, `${r.f} GHz`);
    R.mw.gas.freqs_ghz.forEach((f, i) => near(W.gasDefault(f), R.mw.gas.table[i], { abs: 1e-12 }, `table node ${f} GHz`));
  });
  it('LIBRARY (itur, ITU-R P.676 line by line): the gas table is compared with the specific attenuation at sea level, 1013.25 hPa, 15 °C, 7.5 g/m³; it departs from it by −15 % to +58 %, and by more than the "about ±40 %" the lab states at 30 and 35 GHz', () => {
    const ref = R.mw.gas.p676['7.5 g/m3, 15 C (standard atmosphere)'], dev = R.mw.gas.freqs_ghz.map((f, i) => W.gasDefault(f) / ref[i] - 1);
    expect(Math.min(...dev)).toBeGreaterThan(-0.2); expect(Math.max(...dev)).toBeLessThan(0.6);
    expect(R.mw.gas.freqs_ghz.filter((f, i) => Math.abs(dev[i]) > 0.4)).toEqual([30, 35]);
    const humid = R.mw.gas.p676['12 g/m3, 15 C (humid)'], devH = R.mw.gas.freqs_ghz.map((f, i) => W.gasDefault(f) / humid[i] - 1);
    expect(Math.max(...devH.map(Math.abs))).toBeGreaterThan(0.4);   // no single atmosphere reproduces the table either
  });
  it('the lab text states the departure from ITU-R P.676 that the data show (−15 % to +58 % at 7.5 g/m³, up to 41 % from 12 g/m³), and no longer says "about ±40 %" (P1-4e)', () => {
    const ref = R.mw.gas.p676['7.5 g/m3, 15 C (standard atmosphere)'], dev = R.mw.gas.freqs_ghz.map((f, i) => W.gasDefault(f) / ref[i] - 1);
    const humid = R.mw.gas.p676['12 g/m3, 15 C (humid)'], devH = R.mw.gas.freqs_ghz.map((f, i) => W.gasDefault(f) / humid[i] - 1);
    const text = LAB_LEARN.mw.assump.join(' ');
    expect(Math.round(Math.min(...dev) * 100), 'lowest departure, per cent').toBe(-15); expect(Math.round(Math.max(...dev) * 100), 'highest departure, per cent').toBe(58);
    expect(Math.round(Math.max(...devH.map(Math.abs)) * 100), 'largest departure from 12 g/m3').toBe(41);
    expect(text).toMatch(/-15 % to \+58 % at its ten frequencies/); expect(text).toMatch(/up to 41 %/); expect(text).not.toMatch(/about \+\/-40 %/);
  });
  it('LIBRARY (Fresnel integral): the single knife-edge loss formula equals ITU-R P.526 J(ν) = 6.9 + 20·log10(√((ν−0.1)²+1) + ν − 0.1) for ν > −0.78 and 0 below, and stays within 0.13 dB of the exact Fresnel-integral loss from ν = −0.78 to 20', () => {
    for (const k of R.mw.knife) {
      near(W.knifeEdge(k.nu), k.itu, { abs: 1e-12 }, `ν = ${k.nu}`);
      if (k.nu > -0.78) near(W.knifeEdge(k.nu), k.exact, { abs: 0.13 }, `against the exact loss at ν = ${k.nu}`);
    }
    expect(W.knifeEdge(-0.78)).toBe(0); expect(W.knifeEdge(-3)).toBe(0); near(W.knifeEdge(0), 6.02, { abs: 0.02 }, 'a grazing edge loses 6 dB');
  });
  it('DERIVED: the first Fresnel zone constant 17.314 is √(c/10⁹·1000) = 17.3145, and the earth-bulge constant 12.742 is 2·6371/1000', () => {
    near(17.314, R.mw.fresnel_const_derived, { rel: 5e-5 }, 'Fresnel'); near(12.742, R.mw.bulge_const_derived, { abs: 1e-12 }, 'bulge');
    near(W.fresnel1(18, 6, 6), R.mw.fresnel_const_derived * Math.sqrt(36 / (18 * 12)), { rel: 5e-5 }, 'F1 at mid-path'); near(W.bulge(10, 10, 4 / 3), 100 / (R.mw.bulge_const_derived * 4 / 3), { rel: 1e-12 }, 'bulge');
  });
  it('SECOND ROUTE (mpmath, closed-form terrain): free-space loss, antenna gain, gas, clearance ratio, knife-edge loss, received level, threshold, fade margin, multipath outage, required fade margin, symbol rate and bit rate for 80 hops', () => {
    for (const r of R.mw.budget) {
      const b = W.budget(r.p), tag = JSON.stringify(r.p);
      for (const k of ['fspl', 'g1', 'g2', 'eirp', 'gasA', 'gas', 'nu', 'diff', 'rsl', 'noise', 'sens', 'fm', 'Umw', 'fmReqMw', 'Rs', 'rate']) near(b[k], r[k], { abs: 1e-9, rel: 1e-12 }, `${k} ${tag}`);
      near(b.worst.ratio, r.ratio, { abs: 1e-9, rel: 1e-9 }, `clearance ratio ${tag}`); near(b.worst.c, r.clear, { abs: 1e-9, rel: 1e-9 }, 'clearance'); near(b.worst.F1, r.F1, { abs: 1e-9, rel: 1e-9 }, 'Fresnel radius');
      near(b.cl23.worst.ratio, r.ratio23, { abs: 1e-9, rel: 1e-9 }, 'clearance ratio at k = 2/3'); expect(b.closes, tag).toBe(r.closes);
    }
    expect(R.mw.budget.filter((x) => x.diff > 0).length).toBeGreaterThan(10);
  });
  it('PROPERTY: the rain fade-margin inversion returns the outage percentage at which the rain fade equals the margin, and its bounds are consistent', () => {
    for (const [f, d, R001, pol] of [[18, 12, 60, 'V'], [38, 3, 100, 'H'], [23, 20, 40, 'V'], [11, 30, 80, 'H'], [6, 45, 60, 'V']]) {
      const rn = W.rain(f, d, R001, pol);
      for (const FM of [1, 3, 8, 15, 25, 40, 60]) {
        const o = W.rainOutagePct(rn, FM), tag = `${f} GHz ${d} km ${R001} mm/h ${pol} FM ${FM}`;
        if (o.bound === 'ok') { near(rn.Ap(o.p), FM, { rel: 1e-9 }, tag); expect(o.p).toBeGreaterThan(0.001); expect(o.p).toBeLessThan(1); }
        else if (o.bound === 'below') { expect(o.p).toBe(0.001); expect(FM).toBeGreaterThanOrEqual(rn.Ap(0.001)); }
        else if (o.bound === 'above') { expect(o.p).toBe(1); expect(FM).toBeLessThanOrEqual(rn.Ap(1)); }
      }
      const ps = [3, 8, 15, 25].map((FM) => W.rainOutagePct(rn, FM).p); for (let i = 1; i < ps.length; i++) expect(ps[i]).toBeLessThanOrEqual(ps[i - 1]);
    }
  });
  it('PROPERTY: total outage is rain plus multipath capped at 1 (and 1 when the link does not close), availability is 100·(1 − outage), and downtime is outage × 525 960 min/year (365.25 days)', () => {
    for (const r of R.mw.budget.slice(0, 40)) {
      const b = W.budget(r.p);
      near(b.U, b.fm < 0 ? 1 : Math.min(1, b.Umw + b.Urain), { abs: 1e-15 }, 'outage'); near(b.avail, 100 * (1 - b.U), { abs: 1e-12 }, 'availability'); near(b.downMin, b.U * 365.25 * 24 * 60, { rel: 1e-12 }, 'downtime');
      near(b.Urain, b.rainP.p / 100, { abs: 1e-15 }, 'rain outage');
    }
  });
  it('PROPERTY: the generated "rolling" terrain is the same every time and stays within 40 m + 0.9·height·(0.5 ∓ 0.53) (the sum of the four term amplitudes)', () => {
    const p = { ...W.DEF, terr: 'rolling', obsH: 30 }, a = W.terrain(p), b = W.terrain(p);
    expect(a).toEqual(b); expect(a.length).toBe(121);
    for (const t of a) { expect(t.e).toBeGreaterThanOrEqual(40 + 30 * 0.9 * (0.5 - 0.53) - 1e-9); expect(t.e).toBeLessThanOrEqual(40 + 30 * 0.9 * (0.5 + 0.53) + 1e-9); }
  });
});

// ----------------------------------------------------------------------------------------------------------------------- spec-vhf
describe('spec-vhf: path loss, range and radio horizon', () => {
  const V = SP.vhf;
  it('SECOND ROUTE (closed-form range): link loss, maximum loss, range from the budget, radio horizon, range, limiting factor, level and margin at the test distance, wavelength and breakpoint for 100 links', () => {
    for (const r of R.vhf.cases) {
      const c = V.calc(r.p), tag = JSON.stringify(r.p);
      for (const k of ['eirp', 'lmax', 'rl', 'hz', 'rng', 'L', 'rssi', 'mar', 'lam', 'dx']) near(c[k], r[k], { abs: 1e-9, rel: 1e-9 }, `${k} ${tag}`);
      expect(c.lim, tag).toBe(r.limited_by_power ? 'transmit power and receiver sensitivity' : 'the radio horizon (earth curvature)');
      near(V.pl(r.p, r.p.d), r.L, { abs: 1e-9 }, 'path loss at the test distance'); near(V.fsOnly(r.p, r.p.d), r.fsl_at_d, { abs: 1e-9 }, 'free space plus clutter');
    }
    expect(R.vhf.cases.some((x) => x.limited_by_power) && R.vhf.cases.some((x) => !x.limited_by_power)).toBe(true);
  });
  it('DERIVED and PROPERTY: the horizon constant 3.57 is √(2·6371/1000) = 3.5696, and the free-space and plane-earth losses are equal at the breakpoint 4π·h1·h2/λ (to the rounding of the 20·log10 constants)', () => {
    near(3.57, R.vhf.horizon_const_derived, { rel: 2e-4 }, 'horizon'); near(V.horizon(1, 0, 1), R.vhf.horizon_const_derived, { rel: 2e-4 }, 'horizon(1 m, 0 m, k = 1)');
    for (const r of R.vhf.cases.slice(0, 40)) near(V.pl(r.p, r.dx), r.pl_at_dx, { abs: 1e-9 }, `at the breakpoint ${r.dx} km`);
    for (const r of R.vhf.cases.slice(0, 40)) {
      const fs = 20 * Math.log10(r.p.f) + 20 * Math.log10(r.dx) + 32.4478, tr = 40 * Math.log10(r.dx * 1000) - 20 * Math.log10(r.p.h1) - 20 * Math.log10(r.p.h2);
      near(fs, tr, { abs: 1e-3 }, `branches at the breakpoint ${JSON.stringify([r.p.f, r.p.h1, r.p.h2])}`);
    }
  });
});

// ------------------------------------------------------------------------------------------------------------ bench-block-diagram
describe('bench-block-diagram: the number each block shows', () => {
  const strip = (t) => t.replace(/[_^]\{[^}]*\}/g, '');
  const SCALE = { GHz: 1e3, MHz: 1, kHz: 1e-3, Hz: 1e-6, W: 1, mW: 1e-3, 'µW': 1e-6, nW: 1e-9, pW: 1e-12, fW: 1e-15 };
  const numbers = (t) => { const out = [], re = /(-?\d+(?:\.(\d+))?)\s*(GHz|MHz|kHz|Hz|dBm|dBi|dB|µW|mW|nW|pW|fW|W|ms|kb\/s|bit\/symbol)?/g; let m; while ((m = re.exec(strip(t)))) out.push({ v: parseFloat(m[1]), dp: (m[2] || '').length, unit: m[3] || '' }); return out; };
  const shown = (blocks, id, label) => { const it = blocks.B[id].live.find((x) => x[0] === label); expect(it, `${id} has a live value "${label}"`).toBeTruthy(); return it[1]; };
  // a displayed number is the exact value rounded to its decimals, so it is within half a unit of the last digit (in the unit shown)
  // `unit` is the unit the expected value is given in (MHz, kHz or W); a number shown without one is compared as it is
  const check = (text, which, expected, unit, label) => {
    const all = numbers(text), n = all[which === 'last' ? all.length - 1 : which]; expect(n, `${label}: "${text}"`).toBeTruthy();
    const scale = SCALE[n.unit] ?? 1, exp = expected * (SCALE[unit] ?? 1), v = n.v * scale, half = 0.5 * Math.pow(10, -n.dp) * scale;
    expect(Math.abs(v - exp), `${label}: shows "${text}", expected ${expected} ${unit}`).toBeLessThanOrEqual(half + 1e-9 * Math.abs(exp) + 1e-15);
  };
  for (const [ci, r] of R.bench.cases.entries()) {
    it(`SECOND ROUTE: every number on every block for state ${ci + 1} (${r.patch.mode}, ${r.patch.band} band, f_RF ${r.patch.fc} MHz, f_LO ${r.patch.fLO} MHz)`, () => {
      const s = BD.state(r.patch), ctx = BD.ctx(s), bl = buildBlocks(ctx), tag = `state ${ci + 1}`;
      check(shown(bl, 'src', 'Baseband'), 0, r.src_fm, r.patch.mode === 'DIG' ? '' : 'kHz', `${tag} baseband`);
      if (r.mod_index !== null) check(shown(bl, 'mod', 'Index'), 'last', r.mod_index, '', `${tag} index`); else check(shown(bl, 'mod', 'Scheme'), 'last', r.bits, '', `${tag} bits per symbol`);
      check(shown(bl, 'up', 'LO (Tx)'), 0, r.tx_lo, 'MHz', `${tag} Tx LO`); check(shown(bl, 'up', 'Output'), 0, r.rf, 'MHz', `${tag} RF output`);
      check(shown(bl, 'pa', 'Output'), 0, r.pa_dbm, '', `${tag} PA dBm`); check(shown(bl, 'pa', 'Output'), 1, r.pa_w, 'W', `${tag} PA watts`);
      check(shown(bl, 'ant', 'Path loss'), 0, r.fspl, '', `${tag} path loss`); check(shown(bl, 'ant', 'Gain G_t / G_r'), 0, r.patch.Gt, '', `${tag} Gt`); check(shown(bl, 'ant', 'Gain G_t / G_r'), 1, r.patch.Gr, '', `${tag} Gr`);
      check(shown(bl, 'rf', 'Preselector Q'), 0, r.patch.Q, '', `${tag} Q`); check(shown(bl, 'rf', 'IRR'), 0, r.irr_db, '', `${tag} IRR`);
      check(shown(bl, 'mix', 'f_{RF}'), 0, r.rf, 'MHz', `${tag} mixer RF`); check(shown(bl, 'mix', 'f_{LO}'), 0, r.patch.fLO, 'MHz', `${tag} mixer LO`); check(shown(bl, 'mix', 'f_{IF}'), 0, r.f_if, 'MHz', `${tag} mixer IF`);
      check(shown(bl, 'mix', 'f_{img}'), 0, r.f_img, 'MHz', `${tag} image`); check(shown(bl, 'mix', 'Sum f_{LO}+f_{RF}'), 0, r.f_sum, 'MHz', `${tag} sum`);
      check(shown(bl, 'lo', 'f_{LO}'), 0, r.patch.fLO, 'MHz', `${tag} LO`); expect(shown(bl, 'lo', 'Injection'), tag).toContain(r.high ? 'High-side' : 'Low-side');
      expect(shown(bl, 'lo', 'Tracking'), tag).toContain(r.patch.track ? 'Locked' : 'Manual');
      check(shown(bl, 'if', 'Nominal IF'), 0, r.nom_if, 'MHz', `${tag} nominal IF`); check(shown(bl, 'if', 'Filter BW'), 0, r.if_bw, 'MHz', `${tag} IF bandwidth`);
      check(shown(bl, 'if', 'Mistune loss'), 0, Math.abs(r.ifatt) < 1e-9 ? 0 : r.ifatt, '', `${tag} mistune loss`);
      check(shown(bl, 'env', 'RC range'), 0, r.rc_lo_ms, '', `${tag} RC lower`); check(shown(bl, 'env', 'RC range'), 'last', r.rc_hi_ms, '', `${tag} RC upper`); check(shown(bl, 'env', 'Recovers'), 0, r.recover_m, '', `${tag} recovered m`);
      check(shown(bl, 'disc', 'Peak Δf'), 0, r.patch.df, 'kHz', `${tag} peak deviation`);
      check(shown(bl, 'af', 'Volume'), 0, r.patch.vol, '', `${tag} volume`); check(shown(bl, 'af', 'RF gain'), 0, r.patch.rfGain, '', `${tag} RF gain`);
    });
  }
  it('LIBRARY (scipy.signal.butter): the IF mistune loss is the third-order Butterworth response 10·log10(1 + (2Δ/BW)⁶) at the offset of the IF from its nominal value', () => {
    const mistuned = R.bench.cases.filter((r) => Math.abs(r.ifatt) > 1e-6);
    expect(mistuned.length).toBeGreaterThan(0);
    for (const r of mistuned) near(BD.ctx(BD.state(r.patch)).rx.ifAtt, r.ifatt, { abs: 1e-9 }, JSON.stringify(r.patch));
    for (const r of R.bench.cases) near(BD.ctx(BD.state(r.patch)).rx.irrDb, r.irr_db, { abs: 1e-9 }, `image rejection ${JSON.stringify(r.patch)}`);
  });
});
