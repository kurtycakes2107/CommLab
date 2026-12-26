// Independent checks for the parts the P1-4b and P1-4c panels listed as unchecked (P1-4d): the drive run of lab-dt (handover with
// time-to-trigger, radio-link failure, re-establishment, the report and the heat map), the displayed trace and automatic rules of lab-sa,
// the widest-path bottleneck of spec-ip, and the 4G/5G comparison of lab-tna.
//
// The expected values come from validation/scripts/generate_unchecked_parts_reference.py, which never reads the JavaScript. Each block says
// what kind of evidence its checks are:
//   LIBRARY       a library the app does not use computes the answer (networkx for the widest path and equal-cost paths; scipy.integrate.quad
//                 for the mean and spread of the logarithm of noisy power, checked against mpmath at 25 digits inside the generator)
//   SECOND ROUTE  the same documented rules written again with a different structure and exact arithmetic (a sample counter against exact
//                 fractions of a second instead of a floating-point timer; exact fractions for the 4G/5G comparison). Catches coding slips
//                 in counters, thresholds, signs and bookkeeping; the RULES were read from the lab's own statement of them, so a wrong rule
//                 shared by both would pass
//   PROPERTY      an identity or bound the model must satisfy
// None of this validates the models against measurements. The model registry says, per simulator, what stays unchecked.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import '../../src/all.js';
import { near } from './helpers.js';
import { LAB } from '../../src/labs/lab-models.js';
import { LAB_LEARN } from '../../src/labs/lab-content.js';
import { SAN, TNA, erfx } from '../../src/labs/network-models.js';
import { SP } from '../../src/specialty/models.js';

const R = JSON.parse(fs.readFileSync(path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../validation/reference_cases/unchecked-parts-reference.json'), 'utf8'));

describe('reference file', () => {
  it('records its generator and has a section for each simulator part', () => {
    expect(R.provenance.generator).toBe('validation/scripts/generate_unchecked_parts_reference.py');
    for (const k of ['dt', 'sa', 'ip', 'tna', 'erf', 'mw_p530']) expect(R[k], k).toBeTruthy();
    expect(R.dt.cases.length).toBe(24); expect(R.dt.crafted.length).toBe(15); expect(R.sa.cases.length).toBe(15); expect(R.ip.cases.length).toBe(1344); expect(R.tna.cases.length).toBe(30); expect(R.mw_p530.rows.length).toBe(84);
  });
});

// ------------------------------------------------------------------------------------------------------------------------ lab-dt
const D = LAB.dt;
const EV = (e) => ({ k: e.k, kind: e.kind, from: e.frm, to: e.to });
function compareRun(c, run, tag, floatTimer) {
  const events = floatTimer && c.events_float_timer ? c.events_float_timer : c.events;
  const srv = floatTimer && c.srv_float_timer ? c.srv_float_timer : c.srv;
  expect(run.smp.length, `${tag} sample count`).toBe(c.n);
  expect(run.events.map((e) => ({ k: e.k, kind: e.kind, from: e.from, to: e.to })), `${tag} events`).toEqual(events.map(EV));
  run.events.forEach((e, i) => {
    near(e.s, events[i].s, { abs: 1e-9 }, `${tag} event ${i} distance`); near(e.t, events[i].t, { rel: 1e-12, abs: 1e-12 }, `${tag} event ${i} time`);
    near(e.rf, events[i].rf, { abs: 1e-9 }, `${tag} event ${i} serving power`); near(e.rt, events[i].rt, { abs: 1e-9 }, `${tag} event ${i} target power`);
  });
  expect(run.smp.map((s) => s.srv).join(''), `${tag} serving cell at every sample`).toBe(srv);
  for (const r of (floatTimer && c.samples_float_timer ? c.samples_float_timer : c.samples)) {
    const s = run.smp[r.k];
    near(s.s, r.s, { abs: 1e-9 }, `${tag} k=${r.k} s`); near(s.x, r.x, { abs: 1e-9 }, `${tag} k=${r.k} x`); near(s.y, r.y, { abs: 1e-9 }, `${tag} k=${r.k} y`);
    r.r.forEach((v, i) => near(s.r[i], v, { abs: 1e-9 }, `${tag} k=${r.k} cell ${i} power`));
    for (const f of ['rsrp', 'sinr', 'rsrq', 'rssi', 'dist', 'tput']) near(s[f], r[f], { abs: 1e-9, rel: 1e-12 }, `${tag} k=${r.k} ${f}`);
  }
}
function compareReport(c, p, run, tag) {
  const rp = D.report(p, run), e = floatCase(c) ? c.report_float_timer : c.report;
  expect(rp.n, tag).toBe(e.n); near(rp.dist, e.dist, { abs: 1e-9 }, tag + ' distance'); near(rp.dur, e.dur, { rel: 1e-12 }, tag + ' duration');
  for (const [a, fields] of [['rsrp', ['mean', 'min', 'max']], ['sinr', ['mean', 'min', 'max']], ['rsrq', ['mean', 'min']], ['tput', ['mean', 'min']]])
    for (const f of fields) near(rp[a][f], e[a][f], { abs: 1e-9, rel: 1e-12 }, `${tag} ${a}.${f}`);
  for (const f of ['pctR', 'pctS', 'badPct']) near(rp[f], e[f], { abs: 1e-9 }, `${tag} ${f}`);
  expect([rp.ho, rp.pp, rp.rlf], `${tag} handovers, ping-pongs, radio-link failures`).toEqual([e.ho, e.pp, e.rlf]);
  expect(rp.holes.length, `${tag} holes`).toBe(e.holes.length);
  rp.holes.forEach((h, i) => {
    const x = e.holes[i];
    expect([h.kind, h.srv, h.dom], `${tag} hole ${i}`).toEqual([x.kind, x.srv, x.dom]);
    for (const f of ['len', 'minRsrp', 'minSinr', 'domRsrp']) near(h[f], x[f], { abs: 1e-9 }, `${tag} hole ${i} ${f}`);
    near(h.from, x.frm, { abs: 1e-9 }, `${tag} hole ${i} from`); near(h.to, x.to, { abs: 1e-9 }, `${tag} hole ${i} to`);
    near(h.at[0], x.at[0], { abs: 1e-9 }, `${tag} hole ${i} x`); near(h.at[1], x.at[1], { abs: 1e-9 });
  });
}
// The reference's exact-fraction timer and a plain floating-point timer agree except where the sum of n samples of 1/speed seconds falls on
// 1 s to within rounding. At 180 km/h one sample is 0.1 s and ten of them sum to 0.9999999999999999 in floating point, so a 1 s timer without
// a tolerance fires one sample late. Until P1-4e the app's radio-link-failure timer had no tolerance (it now has the same 1e-9 s as the
// time-to-trigger), and those cases were compared with the floating-point reference. All cases are now compared with the exact one; the
// reference still records what the plain floating-point timer would do, so the next test can show that the tolerance matters.
function floatCase() { return false; }

describe('lab-dt: the drive run (shadowing 0 dB), geometry, decision logic and report', () => {
  it('SECOND ROUTE: serving cell at every sample, every handover / failure / re-establishment event, and the received power, SINR, RSRQ, RSSI and throughput of every 29th sample, for 24 settings', () => {
    for (const c of R.dt.cases) {
      const p = { ...D.DEF, sigma: 0, ...c.p }, run = D.run(p), tag = JSON.stringify(c.p);
      compareRun(c, run, tag, floatCase(c));
    }
  });
  it('SECOND ROUTE: the report (means, minima, shares above the thresholds, handover, ping-pong and failure counts, and every coverage or interference hole) for the same 24 settings', () => {
    for (const c of R.dt.cases) { const p = { ...D.DEF, sigma: 0, ...c.p }; compareReport(c, p, D.run(p), JSON.stringify(c.p)); }
  });
  it('SECOND ROUTE: the decision logic on crafted received-power sequences (noisy neighbours that flap around the A3 offset, ping-pong, deep fades, recovery, a locked cell, ties)', () => {
    const saved = D.rsrpAt;
    try {
      for (const c of R.dt.crafted) {
        const p = { ...D.DEF, sigma: 0, ...c.p }; let k = 0;
        D.rsrpAt = () => c.rsrp[k++];                       // the radio part is replaced by the crafted sequence: only the decision logic is exercised
        const run = D.run(p), tag = 'crafted ' + JSON.stringify(c.p);
        expect(k, tag + ' one call per sample').toBe(c.n);
        compareRun(c, run, tag, floatCase(c)); compareReport(c, p, run, tag);
      }
    } finally { D.rsrpAt = saved; }
    // the set exercises what it is meant to: failures, re-establishment, ping-pong and a locked cell
    const kinds = new Set(R.dt.crafted.flatMap((c) => c.events.map((e) => e.kind)));
    expect([...kinds].sort()).toEqual(['HO', 'REEST', 'RLF']);
    expect(R.dt.crafted.some((c) => c.report.pp > 5)).toBe(true); expect(R.dt.crafted.some((c) => c.p.lock === 1 && c.report.rlf >= 1 && c.report.ho === 0)).toBe(true);
  });
  it('FIXED in P1-4e: the 1 s radio-link-failure timer has a 1e-9 s tolerance like the time-to-trigger, so at 180 km/h (0.1 s per sample) it fires on the tenth sample, where a timer without one fires on the eleventh', () => {
    const c = R.dt.crafted.find((x) => x.p.speed === 180); expect(c.rlf_timer_float_differs).toBe(true);
    const exact = c.events.find((e) => e.kind === 'RLF'), late = c.events_float_timer.find((e) => e.kind === 'RLF');
    expect(late.k - exact.k, 'a timer without tolerance is one sample late in the reference').toBe(1);
    const saved = D.rsrpAt;
    try { let k = 0; D.rsrpAt = () => c.rsrp[k++]; const run = D.run({ ...D.DEF, sigma: 0, ...c.p }); expect(run.events.find((e) => e.kind === 'RLF').k, 'the app fires with the exact timer').toBe(exact.k); } finally { D.rsrpAt = saved; }
    const g = R.dt.cases.find((x) => x.rlf_timer_float_differs); expect(g.p.speed).toBe(180);
    const gr = D.run({ ...D.DEF, sigma: 0, ...g.p }); expect(gr.events.find((e) => e.kind === 'RLF').k).toBe(g.events.find((e) => e.kind === 'RLF').k);
    // and the time-to-trigger, which has a 1e-9 s tolerance, fires exactly on the sample where n samples reach it (90 km/h: 0.2 s per sample)
    for (const ttt of [200, 400, 1000]) {
      const g = R.dt.cases.find((x) => x.p.speed === 90 && x.p.ttt === ttt); expect(g.rlf_timer_float_differs).toBe(false);
    }
  });
  it('SECOND ROUTE: the heat map is the strongest cell at the centre of each grid square, for three settings (Float32 storage)', () => {
    for (const h of R.dt.heat) {
      const p = { ...D.DEF, sigma: 0, ...h.p }, g = D.heat(p, h.res);
      expect([g.cols, g.rows, g.res]).toEqual([h.cols, h.rows, h.res]);
      for (const q of h.pts) near(g.g[q.i], q.v, { abs: 1e-4, rel: 1e-6 }, `grid ${q.i}`);
    }
  });
  it('PROPERTY: the shadowing field is repeatable, has standard deviation within 3 % of sigma and no mean, stays within 2.315 sigma (so the 2.5 sigma clamp never acts), and is independent between cells', () => {
    const p = { ...D.DEF, sigma: 6, seed: 3 };
    const a = D.shadow(p, 1, 123.4, 567.8); expect(D.shadow(p, 1, 123.4, 567.8)).toBe(a); expect(D.shadow({ ...p, seed: 4 }, 1, 123.4, 567.8)).not.toBe(a); expect(D.shadow(p, 2, 123.4, 567.8)).not.toBe(a);
    let n = 0, s = 0, s2 = 0, mx = 0, c01 = 0;
    for (let seed = 1; seed <= 6; seed++) for (let x = 0; x < 3000; x += 13.7) for (let y = 0; y < 2000; y += 17.9) {
      const pp = { ...p, seed }, v = D.shadow(pp, 0, x, y), w = D.shadow(pp, 1, x, y); n++; s += v; s2 += v * v; mx = Math.max(mx, Math.abs(v)); c01 += v * w;
    }
    const m = s / n, sd = Math.sqrt(s2 / n - m * m);
    expect(Math.abs(m), 'mean').toBeLessThan(0.1); expect(sd / 6, 'sd / sigma').toBeGreaterThan(0.97); expect(sd / 6).toBeLessThan(1.03);
    // the value noise is (n − 0.5)/0.216 with n between 0 and 1, so |g| ≤ 0.5/0.216 = 2.315: the ±2.5 sigma clamp in the lab never acts (found in P1-4d)
    expect(mx, 'largest value').toBeLessThanOrEqual(6 * 0.5 / 0.216 + 1e-9); expect(mx / 6, 'the field comes within 25 % of its bound').toBeGreaterThan(1.7);
    expect(Math.abs(c01 / n) / (sd * sd), 'correlation between two cells').toBeLessThan(0.05);
    // the lab text states these figures (P1-4e): "about 0.99 times the chosen value and no value exceeds 2.32 times it"
    let nb = 0, sb = 0, sb2 = 0;                                                       // a larger sample (2.6 million points over 30 km × 20 km, about 0.15 s): the spread settles at 0.994 sigma
    for (let seed = 1; seed <= 3; seed++) for (let x = 0; x < 30000; x += 23.3) for (let y = 0; y < 20000; y += 29.7) { const v = D.shadow({ ...p, seed }, 0, x, y); nb++; sb += v; sb2 += v * v; }
    const sdBig = Math.sqrt(sb2 / nb - (sb / nb) ** 2) / 6; expect(Math.abs(sdBig - 0.99), 'sd / sigma about 0.99').toBeLessThan(0.006); expect(sdBig).toBeLessThan(1);
    const text = LAB_LEARN.dt.assump.join(' ');
    expect(text).toMatch(/about 0\.99 times the chosen value/); expect(text).toMatch(/no value exceeds 2\.32 times it/); expect(mx / 6).toBeLessThan(2.32);
    // the field is value noise on a 50 m grid: points 1 m apart differ by far less than sigma, points 200 m apart are nearly unrelated
    let near1 = 0, far = 0, m1 = 0, mf = 0;
    for (let x = 0; x < 3000; x += 29.3) for (let y = 0; y < 2000; y += 31.7) { const v = D.shadow(p, 0, x, y); near1 += (v - D.shadow(p, 0, x + 1, y)) ** 2; far += v * D.shadow(p, 0, x + 200, y); m1++; mf++; }
    expect(Math.sqrt(near1 / m1), 'rms change over 1 m').toBeLessThan(0.15 * 6); expect(Math.abs(far / mf) / (sd * sd), 'correlation at 200 m').toBeLessThan(0.1);
  });
});

// ------------------------------------------------------------------------------------------------------------------------ lab-sa
describe('lab-sa: automatic rules, sweep time and the displayed trace', () => {
  it('LIBRARY (scipy.special.erf): the analyzer\'s error function, which sets the skirt of a modulated channel, agrees with erf to 1e-12 from −5 to 5 (the 13-digit rounding of the reference); the Abramowitz and Stegun 7.1.26 fit it used until P1-4e would fail this by more than 1e5 times', () => {
    let worst = 0, old = 0;
    const as = (x) => { const t = 1 / (1 + 0.3275911 * Math.abs(x)); return (x < 0 ? -1 : 1) * (1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x)); };
    R.erf.x.forEach((x, i) => { worst = Math.max(worst, Math.abs(erfx(x) - R.erf.erf[i])); old = Math.max(old, Math.abs(as(x) - R.erf.erf[i])); });
    expect(worst).toBeLessThan(1e-12); expect(old, 'the old fit is the 1.5e-7 one').toBeGreaterThan(5e-8);
    expect(erfx(0)).toBe(0); expect(erfx(-1.3)).toBe(-erfx(1.3)); expect(erfx(40)).toBe(1); expect(erfx(-40)).toBe(-1); expect(erfx(Infinity)).toBe(1);
  });
  it('SECOND ROUTE: the automatic resolution bandwidth is the largest step of the 1-3 sequence not above 1.2 times a hundredth of the span, for 19 spans', () => {
    for (const r of R.sa.auto_rbw) expect(SAN.autoRbw(r.span), `span ${r.span} MHz`).toBe(r.rbw);
  });
  it('SECOND ROUTE: the automatic attenuation puts the reference level 10 dB below the mixer maximum, in 5 dB steps from 0 to 70 dB, for 20 reference levels (JavaScript rounding of halves)', () => {
    for (const r of R.sa.auto_att) expect(SAN.autoAtt(r.ref), `ref ${r.ref} dBm`).toBe(r.att);
  });
  it('SECOND ROUTE: the fastest sweep is 2.5 span / (RBW × min(RBW, VBW))', () => {
    for (const r of R.sa.tmin) near(SAN.tMin(r.span_hz, r.rbw, r.vbw), r.tmin, { rel: 1e-12 }, JSON.stringify(r));
  });
  it('the lab constants are the ones the reference uses', () => {
    const k = R.sa.constants; for (const f of ['NF0', 'NFPRE', 'GPRE', 'TOI', 'SHI', 'MAXMIX', 'PN10', 'PNFLOOR', 'K', 'N']) expect(SAN[f], f).toBe(k[f]);
  });
  it('SECOND ROUTE: RBW, VBW, attenuation, preamp gain, noise bandwidth, sweep time, UNCAL flag, displayed noise level, number of averages, strongest-signal level, mixer level and the three warnings, for 14 settings', () => {
    for (const c of R.sa.cases) {
      const o = SAN.calc({ ...SAN.DEF, ...c.p }), tag = JSON.stringify(c.p);
      expect([o.rbw, o.vbw, o.att, o.G, o.nAvg, o.uncal], tag).toEqual([c.rbw, c.vbw, c.att, c.G, c.nAvg, c.uncal]);
      const want = { enbw: c.enbw, tmin: c.tmin, tswp: c.tswp, dn: c.danl, top: c.top, mix: c.mix, lo: c.lo, hi: c.hi };
      for (const f of Object.keys(want)) near(o[f], want[f], { rel: 1e-12, abs: 1e-12 }, `${tag} ${f}`);
      expect(o.warn.some((w) => /^The strongest signal puts/.test(w)), tag + ' mixer warning').toBe(c.warn_mix);
      expect(o.warn.some((w) => /^A signal is above the reference level/.test(w)), tag + ' reference warning').toBe(c.warn_top);
      expect(o.warn.some((w) => /^UNCAL/.test(w)), tag + ' UNCAL warning').toBe(c.uncal);
      expect(o.warn.some((w) => /below 0 Hz/.test(w)), tag + ' negative-frequency warning').toBe(c.warn_neg);
    }
  });
  it('SECOND ROUTE: the products made inside the analyzer (second harmonic 2f at 2P − SHI − att + G, third order 2f1 − f2 at 2P1 + P2 − 2 TOI − att + G, in the order the lab lists them)', () => {
    for (const c of R.sa.cases) {
      const o = SAN.calc({ ...SAN.DEF, ...c.p }), tag = JSON.stringify(c.p);
      expect(o.prods.length, tag).toBe(c.prods.length);
      o.prods.forEach((x, i) => { near(x.f, c.prods[i].f, { rel: 1e-12 }, `${tag} product ${i} frequency`); near(x.P, c.prods[i].P, { abs: 1e-9 }, `${tag} product ${i} level`); expect(x.kind).toBe(c.prods[i].kind); });
    }
  });
  it('LIBRARY (scipy quad, checked against mpmath): the displayed trace has the exact statistics of the log-averaged noisy power: inside the exact support at every point, at most 1 % of the points beyond 4.5 standard errors (all on the high side, where the exponential noise has its tail) and a mean z² near 1 when several sweeps are averaged, and a uniform probability integral transform for single sweeps', () => {
    let nz = 0, nOne = 0;
    for (const c of R.sa.cases) {
      const o = SAN.calc({ ...SAN.DEF, ...c.p }), tag = JSON.stringify(c.p);
      expect(o.fr.length).toBe(401); near(o.fr[0], c.lo, { rel: 1e-12 }); near(o.fr[400], c.hi, { rel: 1e-12 });
      if (c.nAvg === 1) {
        // one noisy sweep: the level is 10 log10(P + pn E) with E = -ln(1 - 0.999999 U); U can be recovered from the level and must be uniform
        const u = [];
        for (let k = 0; k < 401; k++) {
          const e = (Math.pow(10, o.y[k] / 10) - c.P_lin[k]) / Math.pow(10, c.pn_db / 10);
          expect(e, `${tag} point ${k}: level below the noise-free power by more than the erf slack`).toBeGreaterThan(-(c.P_slack_lin || 0) / Math.pow(10, c.pn_db / 10) - 1e-6);
          u.push((1 - Math.exp(-Math.max(e, 0))) / 0.999999);
        }
        u.sort((a, b) => a - b); let ks = 0; u.forEach((v, i) => { ks = Math.max(ks, Math.abs(v - (i + 1) / 401), Math.abs(v - i / 401)); });
        expect(ks, `${tag} Kolmogorov-Smirnov distance of the 401 points from uniform`).toBeLessThan(1.95 / Math.sqrt(401)); nOne++;
        continue;
      }
      let sz = 0, sz2 = 0, used = 0, beyond = 0;
      const pn = Math.pow(10, c.pn_db / 10), emax = -Math.log(1 - 0.999999);          // each sweep is 10 log10(P + pn E) with 0 <= E <= emax
      for (let k = 0; k < 401; k++) {
        const se = c.sd[k] / Math.sqrt(c.nAvg), z = (o.y[k] - c.mu[k]) / Math.max(se, 1e-9);
        const slack = c.P_slack_lin || 0;                                              // the 13-digit rounding of the reference (the app's erf is exact to 1e-15 since P1-4e)
        expect(o.y[k], `${tag} point ${k} below the noise-free power`).toBeGreaterThanOrEqual(10 * Math.log10(Math.max(c.P_lin[k] - slack, 1e-30)) - 1e-9);
        expect(o.y[k], `${tag} point ${k} above the largest the noise can give`).toBeLessThanOrEqual(10 * Math.log10(c.P_lin[k] + slack + pn * emax) + 1e-9);
        if (Math.abs(o.y[k] - c.mu[k]) > 4.5 * se + 4.343 * slack / Math.max(c.P_lin[k], 1e-300) + 1e-9) { beyond++; expect(o.y[k] - c.mu[k], `${tag} point ${k} beyond 4.5 standard errors on the low side`).toBeGreaterThan(0); }
        if (se > 1e-3) { sz += z; sz2 += z * z; used++; }
      }
      expect(beyond, `${tag} points beyond 4.5 standard errors`).toBeLessThanOrEqual(4);
      if (used >= 100) { expect(Math.abs(sz / used), `${tag} mean z`).toBeLessThan(4.5 / Math.sqrt(used)); expect(sz2 / used, `${tag} mean z²`).toBeGreaterThan(0.6); expect(sz2 / used).toBeLessThan(1.5); nz++; }
    }
    expect(nz).toBeGreaterThanOrEqual(2); expect(nOne).toBeGreaterThanOrEqual(6);
  });
  it('PROPERTY: where nothing else is in a bin, the trace shows the noise 2.51 dB below its power mean (the mean of ln E for exponential E is −0.5772, i.e. −2.507 dB)', () => {
    const c = R.sa.cases.find((x) => x.p.sc === 'weak' && x.p.vbwr === 0.01), o = SAN.calc({ ...SAN.DEF, ...c.p }); expect(c.nAvg).toBe(100);
    const pn = Math.pow(10, c.pn_db / 10), quiet = []; for (let k = 0; k < 401; k++) if (c.P_lin[k] < 1e-3 * pn) quiet.push(k);
    expect(quiet.length).toBeGreaterThan(300);
    const mean = (f) => quiet.reduce((a, k) => a + f(k), 0) / quiet.length;
    near(mean((k) => c.mu[k]), c.pn_db - 2.507, { abs: 0.05 }, 'the exact mean of the quiet bins');
    const se = Math.sqrt(quiet.reduce((a, k) => a + (c.sd[k] ** 2) / c.nAvg, 0)) / quiet.length;
    near(mean((k) => o.y[k]), mean((k) => c.mu[k]), { abs: 4.5 * se }, 'the quiet bins of the app trace');
    near(c.danl, c.pn_db - 2.51, { abs: 1e-9 }, 'the displayed-noise formula uses the same −2.51 dB');
  });
  it('PROPERTY (independent re-statement of the rule): the peak list holds every local maximum over ±2 points that is 13 dB above the displayed noise and 12 dB above the median of ±15 points, highest first, nothing else', () => {
    for (const c of R.sa.cases) {
      const o = SAN.calc({ ...SAN.DEF, ...c.p }), y = o.y, tag = JSON.stringify(c.p), N = y.length;
      const median = (a, b) => { const t = []; for (let j = Math.max(0, a); j <= Math.min(N - 1, b); j++) t.push(y[j]); t.sort((u, v) => u - v); return t[t.length >> 1]; };
      const want = [];
      for (let k = 2; k < N - 2; k++) {
        const isMax = y[k] > y[k - 1] && y[k] >= y[k + 1] && y[k] > y[k - 2] && y[k] >= y[k + 2];
        if (isMax && y[k] > o.dn + 13 && y[k] > median(k - 15, k + 15) + 12) want.push(k);
      }
      let expected = want;
      if (!want.length) { let m = 0; for (let k = 1; k < N; k++) if (y[k] > y[m]) m = k; expected = y[m] > o.dn + 13 ? [m] : []; }
      expect(o.pk.map((x) => x.k).sort((a, b) => a - b), tag).toEqual(expected);
      for (let i = 1; i < o.pk.length; i++) expect(o.pk[i - 1].y >= o.pk[i].y, tag + ' highest first').toBe(true);
    }
  });
  it('the number of averages is rbw / min(rbw, vbw), at most 150, and the slowest video bandwidth in the menu (0.01 x RBW) gives 100, so the limit of 150 cannot be reached from the screen', () => {
    for (const [vbwr, want] of [[3, 1], [1, 1], [0.3, 3], [0.1, 10], [0.03, 33], [0.01, 100], [0.005, 150], [0.001, 150]]) {
      const o = SAN.calc({ ...SAN.DEF, sc: 'close', f0: 100.2, span: 1, rbwAuto: false, rbw: 1e4, vbwr, ref: -20, attAuto: true });
      expect(o.nAvg, 'vbw ratio ' + vbwr).toBe(want);
    }
  });
  it('PROPERTY: the highest peak of each trace lies within one resolution bandwidth (plus one point of the sweep) of a signal or an internal product that is inside the sweep', () => {
    let found = 0;
    for (const c of R.sa.cases) {
      const o = SAN.calc({ ...SAN.DEF, ...c.p }), step = (c.hi - c.lo) / 400, tol = c.rbw / 1e6 + step;
      const cand = [...c.signals.map((s) => s.f), ...c.prods.filter((q) => q.in_trace).map((q) => q.f)];
      const top = o.pk[0]; if (!top) { expect(Math.max(...o.y), 'no peak means nothing is 13 dB above the displayed noise').toBeLessThanOrEqual(o.dn + 13); continue; }
      found++;
      expect(cand.some((f) => Math.abs(f - top.f) <= tol + 0.5 * Math.max(0, ...c.signals.map((s) => s.bw))), `${JSON.stringify(c.p)}: top peak at ${top.f} MHz`).toBe(true);
    }
    expect(found).toBeGreaterThanOrEqual(9);
  });
});

// ------------------------------------------------------------------------------------------------------------------------ spec-ip
describe('spec-ip: widest-path bottleneck and the bottlenecks of the equal-cost paths', () => {
  it('LIBRARY (networkx): the best bottleneck bandwidth over every simple path, and the bottleneck of the path the lab chooses, which must be one of the equal-cost paths, for 1344 cases (4 reference bandwidths × 8 failure sets × 42 router pairs)', () => {
    let routed = 0, ecmp = 0, bad = 0;
    for (const c of R.ip.cases) {
      const o = SP.ip.calc({ ...SP.ip.DEF, ref: c.ref, src: c.src, dst: c.dst, down: c.down }), tag = JSON.stringify([c.ref, c.down, c.src, c.dst]);
      if (c.ecmp_bottlenecks === null) { expect(o.row, tag).toBeNull(); expect(c.best_bw, tag).toBe(0); bad++; continue; }
      routed++;
      expect(o.bestBw.bw, tag + ' widest path').toBe(c.best_bw);
      expect(c.ecmp_bottlenecks, tag + ' the chosen path is one of the equal-cost paths').toContain(o.bw);
      expect(o.row.all.map((pa) => Math.min(...pa.map((li) => SP.ip.LINKS[li][2]))).sort((a, b) => a - b), tag + ' bottleneck of each equal-cost path').toEqual(c.ecmp_bottlenecks);
      expect(o.row.ecmp, tag).toBe(c.ecmp_bottlenecks.length);
      const ecmpWarn = o.warn.some((w) => /^Equal-cost multipath/.test(w)), bwWarn = o.warn.some((w) => /bottleneck, but a path with a/.test(w));
      expect(ecmpWarn, tag + ' equal-cost warning').toBe(c.ecmp_bottlenecks.length > 1);
      expect(bwWarn, tag + ' slower-than-possible warning').toBe(o.bw < c.best_bw);
      if (ecmpWarn) for (const b of c.ecmp_bottlenecks) expect(o.warn.find((w) => /^Equal-cost multipath/.test(w)), tag).toContain(b + ' Mb/s');
      if (c.ecmp_bottlenecks.length > 1) ecmp++;
    }
    expect(routed).toBeGreaterThan(900); expect(ecmp).toBeGreaterThan(100); expect(bad).toBeGreaterThan(50);
  });
  it('PROPERTY: a reference bandwidth that is too low makes every fast link cost 1 and can route over a slower path than the widest one; a high one does not (the lab says so in its warning)', () => {
    const slower = (c) => c.ecmp_bottlenecks && c.best_bw > Math.max(...c.ecmp_bottlenecks);          // every equal-cost path is slower than the widest path
    const slow = R.ip.cases.filter((c) => c.ref === 100 && c.down.length === 0 && slower(c));
    const fast = R.ip.cases.filter((c) => c.ref === 100000 && c.down.length === 0 && slower(c));
    expect(slow.length).toBeGreaterThan(0); expect(fast.length).toBeLessThan(slow.length);
  });
});

// ------------------------------------------------------------------------------------------------------------------------ lab-tna
describe('lab-tna: the 4G / 5G comparison', () => {
  it('SECOND ROUTE (exact fractions): the three rows (4G with EPC, 5G with 5GC, 5G with an edge UPF) take the presets of each generation and the rest from the settings, for 30 settings', () => {
    for (const c of R.tna.cases) {
      const rows = TNA.compare({ ...TNA.DEF, ...c.q });
      expect(rows.map((r) => r[0])).toEqual(['4G / EPC', '5G / 5GC', '5G with edge UPF']);
      rows.forEach(([name, o], i) => {
        const e = c.rows[i], tag = name + ' ' + JSON.stringify(c.q);
        for (const f of ['one', 'rtt', 'slot', 'air', 'cell', 'rate', 'bhNeed', 'coreNeed']) near(o[f], e[f], { rel: 1e-12, abs: 1e-12 }, `${tag} ${f}`);
        expect([o.users, o.bn], tag).toEqual([e.users, e.bn]);
        e.hops.forEach((h, j) => near(o.hops[j][1], h, { rel: 1e-12 }, `${tag} hop ${j}`));
      });
    }
  });
  it('the presets are the ones the panel states (4G: 20 MHz, 2.2 bit/s/Hz, 100 % downlink, 15 kHz; 5G: 100 MHz, 7.8, 75 %, 30 kHz) and are used by the comparison, not the sliders', () => {
    for (const c of R.tna.cases) {
      const rows = TNA.compare({ ...TNA.DEF, ...c.q, bw: 3, se: 1, dl: 10, scs: 120 });
      c.rows.forEach((e, i) => { expect([e.bw, e.se, e.dl, e.scs]).toEqual(i === 0 ? [20, 2.2, 100, 15] : [100, 7.8, 75, 30]); near(rows[i][1].cell, e.cell, { rel: 1e-12 }); });
    }
  });
  it('PROPERTY: moving the user plane to the edge removes the core transport and the server distance beyond 20 km from the latency, and 5G radio latency is below 4G at the same distances', () => {
    for (const c of R.tna.cases) {
      const [g4, g5, edge] = TNA.compare({ ...TNA.DEF, ...c.q });
      expect(edge[1].one).toBeLessThan(g5[1].one); expect(g5[1].air).toBeLessThan(g4[1].air + 1e-12);
    }
  });
});

// ------------------------------------------------------------------------------------------------------------------------ lab-mw
describe('lab-mw: the Vigants form against ITU-R P.530-17 (a comparison of two published methods, not a check of the arithmetic)', () => {
  const W = LAB.mw;
  const dev = (A, B) => R.mw_p530.rows.map((r) => {
    const o = W.budget({ ...W.DEF, f: r.f, d: r.d, A, B, target: r.target });
    return { r, vig: o.fmReqMw, itu: r.fade_itu, diff: o.fmReqMw - r.fade_itu };
  });
  it('SECOND ROUTE: the fade margin the lab asks for is 10 log10(6e-7 · A · B · f · d³ / unavailability), for 84 sites, distances, frequencies and targets and the three terrain and climate pairs', () => {
    for (const fac of R.mw_p530.factors) for (const q of dev(fac.A, fac.B)) {
      const Ut = (100 - q.r.target) / 100;
      near(q.vig, 10 * Math.log10(6e-7 * fac.A * fac.B * q.r.f * Math.pow(q.r.d, 3) / Ut), { rel: 1e-12 }, `${q.r.site} ${q.r.d} km ${q.r.f} GHz ${q.r.target} %`);
    }
  });
  it('FINDING (itur, ITU-R P.530-17): for the default terrain and climate factors the required margin differs from the ITU-R P.530-17 fade depth by −17 to +11 dB across seven locations, 10 to 50 km, 6 and 11 GHz and 99.99 and 99.999 % (mean about 0, spread more than 20 dB), and the two other factor pairs move it by 9 dB each', () => {
    const d1 = dev(1, 0.25).map((q) => q.diff), d4 = dev(4, 0.5).map((q) => q.diff), d025 = dev(0.25, 0.125).map((q) => q.diff);
    const stat = (a) => ({ min: Math.min(...a), max: Math.max(...a), mean: a.reduce((s, v) => s + v, 0) / a.length });
    const s1 = stat(d1);
    expect(s1.min, 'smallest difference').toBeLessThan(-15); expect(s1.min).toBeGreaterThan(-18.5);
    expect(s1.max, 'largest difference').toBeGreaterThan(10); expect(s1.max).toBeLessThan(13);
    expect(Math.abs(s1.mean), 'mean difference').toBeLessThan(2);
    expect(s1.max - s1.min, 'spread').toBeGreaterThan(20);
    // the three pairs are ordered: the lab's factors move the answer by 9 dB (A·B ×8 = 9.03 dB) between them, which the site does not decide
    for (let i = 0; i < d1.length; i++) { near(d4[i] - d1[i], 10 * Math.log10(8), { abs: 1e-9 }); near(d1[i] - d025[i], 10 * Math.log10(8), { abs: 1e-9 }); }
    // P.530-17 depends on the place (geoclimatic factor and antenna altitude); the lab's form does not: at one distance, frequency and target the ITU answer varies by several dB between the seven locations
    const grp = R.mw_p530.rows.filter((r) => r.d === 30 && r.f === 6 && r.target === 99.99).map((r) => r.fade_itu);
    expect(Math.max(...grp) - Math.min(...grp), 'ITU-R P.530-17 spread between locations at 30 km, 6 GHz, 99.99 %').toBeGreaterThan(5);
  });
  it('the lab text says the Vigants form is not ITU-R P.530-17 and gives the spread the comparison found: about 17 dB below to 11 dB above (P1-4e)', () => {
    const d = dev(1, 0.25).map((q) => q.diff), text = LAB_LEARN.mw.assump.join(' ');
    expect(Math.round(-Math.min(...d)), 'largest shortfall, dB').toBe(17); expect(Math.round(Math.max(...d)), 'largest excess, dB').toBe(11);
    expect(text).toMatch(/not the ITU-R P\.530-17 method/); expect(text).toMatch(/from about 17 dB below to 11 dB above the P\.530-17 fade depth/); expect(text).toMatch(/ignores the location/);
  });
  it('the ITU-R P.530-17 depths grow with distance and frequency at each location, as the Recommendation\'s d^3.4 and f^0.8 terms require (sanity check on the reference)', () => {
    for (const site of new Set(R.mw_p530.rows.map((r) => r.site))) {
      const at = (d, f, t) => R.mw_p530.rows.find((r) => r.site === site && r.d === d && r.f === f && r.target === t).fade_itu;
      expect(at(30, 6, 99.99)).toBeGreaterThan(at(10, 6, 99.99)); expect(at(50, 6, 99.99)).toBeGreaterThan(at(30, 6, 99.99));
      expect(at(30, 11, 99.99)).toBeGreaterThan(at(30, 6, 99.99)); expect(at(30, 6, 99.999)).toBeGreaterThan(at(30, 6, 99.99));
    }
  });
});
