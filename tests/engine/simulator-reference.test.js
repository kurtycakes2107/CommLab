// Independent checks for the nine simulators that had none (P1-4b): lab-das, lab-dt, lab-tna, lab-bh, lab-dc, lab-sa, spec-wl, spec-ip, spec-sec.
//
// The expected values come from validation/scripts/generate_simulator_reference.py, which never reads the JavaScript. Each block says
// what kind of evidence its checks are:
//   LIBRARY       a library the app does not use computes the answer (networkx, sympy, Python integers, numpy FFT, mpmath integration)
//   DERIVED       the app's rounded constant is compared with a value derived from c, the Boltzmann constant or pi
//   SECOND ROUTE  the same documented equation evaluated another way (linear power, exact fractions); catches coding slips in
//                 lengths, counts, signs and unit conversions, but shares the modelling choices
//   PROPERTY      an identity the model must satisfy (energy conservation, no faster than light, a limit)
// None of this validates the models against measurements. The model registry says, per simulator, what stays unchecked.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import '../../src/all.js';
import { near } from './helpers.js';
import { LAB } from '../../src/labs/lab-models.js';
import { TNA, BHN, DCN, SAN } from '../../src/labs/network-models.js';
import { SP } from '../../src/specialty/models.js';
import { makeRng } from '../../src/engine/statistics.js';
import { clopperPearson } from '../../src/engine/statistics.js';

const R = JSON.parse(fs.readFileSync(path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../validation/reference_cases/simulator-reference.json'), 'utf8'));
const KT = R.constants.kT0_dbm_per_hz;

describe('reference file', () => {
  it('records which libraries produced it and has a section for each simulator', () => {
    for (const k of ['networkx', 'sympy', 'mpmath', 'numpy', 'scipy', 'python']) expect(R.provenance[k], k).toBeTruthy();
    for (const k of ['das', 'dt', 'tna', 'bh', 'dc', 'sa', 'wl', 'ip', 'sec']) expect(R[k], k).toBeTruthy();
  });
});

// ------------------------------------------------------------------------------------------------------------------ lab-das
describe('lab-das: distributed antenna system', () => {
  const D = LAB.das;
  it('DERIVED: the 1 m free-space term 20·log10 f − 27.55 matches 20·log10(4π f / c) to 0.003 dB (the constant is rounded to four figures)', () => {
    expect(Math.abs(R.constants.fspl_1m_const_db + 27.55)).toBeLessThan(0.003);
    for (const r of R.das.fspl_1m) near(D.fspl1m(r.f_mhz), r.db, { abs: 0.003 }, `${r.f_mhz} MHz`);
  });
  it('SECOND ROUTE: cable loss per 100 m scales as the square root of frequency from the 900 MHz value', () => {
    for (const r of R.das.cable_per_100m) near(D.cableLoss100(r.a900, r.f_mhz), r.db, { rel: 1e-12 }, `${r.a900} dB at ${r.f_mhz} MHz`);
    near(D.cableLoss100(4, 3600) / D.cableLoss100(4, 900), 2, { rel: 1e-12 }, 'four times the frequency doubles the loss');
  });
  it('SECOND ROUTE and PROPERTY: the splitter loss is the linear power split plus 0.5 dB, and the outputs together carry the input minus that excess', () => {
    for (const r of R.das.splitter) near(D.splitLoss(r.n), r.db, { abs: 1e-12 }, `1:${r.n}`);
    for (let n = 2; n <= 64; n++) near(n * Math.pow(10, -D.splitLoss(n) / 10), Math.pow(10, -0.05), { rel: 1e-12 }, `power balance 1:${n}`);
    expect(D.splitLoss(1)).toBe(0);
  });
  for (const c of R.das.cases) {
    it(`SECOND ROUTE: per-branch power, balancing pad, EIRP and fibre budget in linear milliwatts (${c.params.mode}, ${c.params.apf * c.params.nf} branches: ${c.name})`, () => {
      const br = D.branches(c.params);
      expect(br.rows.length).toBe(c.rows.length);
      for (const ref of c.rows) {
        const row = br.rows.find((x) => x.floor === ref.floor && x.ant === ref.ant); expect(row, `floor ${ref.floor} antenna ${ref.ant}`).toBeTruthy();
        near(row.P, ref.P, { abs: 1e-9 }, `P f${ref.floor}a${ref.ant}`); near(row.Pout, ref.Pout, { abs: 1e-9 }, 'Pout'); near(row.eirp, ref.eirp, { abs: 1e-9 }, 'EIRP');
        near(row.pad, ref.pad, { abs: 1e-9 }, 'pad');
        if (ref.fiberKm !== undefined) { near(row.fiberKm, ref.fiberKm, { abs: 1e-12 }, 'fibre km'); near(row.optLoss, ref.optLoss, { abs: 1e-9 }, 'optical loss'); near(row.optMargin, ref.optMargin, { abs: 1e-9 }, 'optical margin'); }
      }
    });
    it(`LIBRARY (exact geometry): the coverage grid at 1 m and 2 m resolution (${c.name})`, () => {
      const br = D.branches(c.params);
      for (const cv of c.coverage) {
        const g = D.coverage(c.params, br, c.params.floor, cv.res);
        expect(g.cols).toBe(cv.cols); expect(g.rows).toBe(cv.rows);
        expect(g.holeCells, `hole cells at ${cv.res} m`).toBe(cv.holeCells);
        near(g.pct, cv.pct, { abs: 1e-9 }, `% covered at ${cv.res} m`); near(g.mean, cv.mean, { abs: 1e-9 }, 'mean'); near(g.min, cv.min, { abs: 1e-9 }, 'min'); near(g.max, cv.max, { abs: 1e-9 }, 'max');
      }
    });
  }
  it('SECOND ROUTE: the reach (distance at which the level falls to the target) matches the closed-form inverse, and the forward model returns the target there', () => {
    for (const r of R.das.reach) {
      const p = { ...D.DEF, ...r.params };
      near(D.reach(r.eirp, p), r.d_m, { rel: 1e-10 }, `reach at ${r.eirp} dBm EIRP`);
      const d = D.reach(r.eirp, p), rx = r.eirp - 10 * Math.log10(12 * p.rb) - (20 * Math.log10(p.fMHz) - 27.55 + 10 * p.nexp * Math.log10(d));
      near(rx, p.target, { abs: 1e-9 }, 'round trip');
    }
  });
});

// -------------------------------------------------------------------------------------------------------------------- lab-dt
describe('lab-dt: drive test', () => {
  const T = LAB.dt, p0 = { ...T.DEF };
  it('SECOND ROUTE: the macro-urban path loss 40(1 − 4·10⁻³ h_b)·log10 R − 18·log10 h_b + 21·log10 f + 80 with R in km, at least 35 m', () => {
    for (const r of R.dt.pathloss) near(T.pathLoss(r.d_m, r.f_mhz, r.hb), r.db, { abs: 1e-9 }, `${r.d_m} m, ${r.f_mhz} MHz, ${r.hb} m`);
    expect(T.pathLoss(5, 1800, 15)).toBe(T.pathLoss(35, 1800, 15));
  });
  it('the 2 GHz, 15 m case agrees with the widely quoted form 128.1 + 37.6·log10 R to 0.1 dB (that quoted form is from memory, not checked against the specification here)', () => {
    near(R.dt.anchor_2ghz_15m.intercept_db, 128.1, { abs: 0.1 }, 'intercept'); near(R.dt.anchor_2ghz_15m.slope_db_per_decade, 37.6, { abs: 1e-12 }, 'slope');
    near(T.pathLoss(1000, 2000, 15), R.dt.anchor_2ghz_15m.intercept_db, { abs: 1e-9 }, 'app at 1 km'); near(T.pathLoss(10000, 2000, 15) - T.pathLoss(1000, 2000, 15), 37.6, { abs: 1e-9 }, 'app slope');
  });
  it('DERIVED: the noise per 15 kHz resource element uses −174 dBm/Hz, within 0.03 dB of k·T0 (−173.975 dBm/Hz)', () => {
    for (const r of R.dt.noise_per_re) { const v = T.noiseRE({ ...p0, nfUE: r.nf, rise: r.rise }); near(v, r.dbm, { abs: 0.03 }, `NF ${r.nf} rise ${r.rise}`); expect(v).toBeLessThan(r.dbm); }
  });
  it('SECOND ROUTE: throughput = bandwidth · 0.75 · min(5.55, log2(1 + SINR)) for the six LTE channel widths', () => {
    for (const r of R.dt.tput) near(T.tput({ ...p0, rb: r.rb }, r.sinr_db), r.mbps, { rel: 1e-12, abs: 1e-12 }, `${r.rb} RB at ${r.sinr_db} dB`);
  });
  it('PROPERTY: the six resource-block counts occupy 77 % to 90 % of their channel (6 RB in 1.4 MHz up to 100 RB in 20 MHz)', () => {
    for (const r of R.dt.rb_occupancy) { expect(r.occupied_fraction).toBeGreaterThan(0.77 - 1e-9); expect(r.occupied_fraction).toBeLessThan(0.9 + 1e-9); }
    expect(T.RB.map((x) => x[0])).toEqual(R.dt.rb_occupancy.map((x) => x.rb));
  });
  it('SECOND ROUTE: the coverage hole is a smoothstep, 3u² − 2u³ in u = 1 − d/r: full depth at the centre, half at u = ½, zero at and beyond the edge', () => {
    for (const r of R.dt.hole) {
      const p = { ...p0, hole: r.hole, isd: r.isd }, h = T.holeZone(p);
      near(T.holeLoss(p, h.x + r.d_over_r * h.r, h.y), r.db, { abs: 1e-9 }, `hole ${r.hole} dB at ${r.d_over_r} r`);
    }
    const p = { ...p0, hole: 22 }, h = T.holeZone(p);
    near(T.holeLoss(p, h.x, h.y), 22, { abs: 1e-12 }, 'centre'); near(T.holeLoss(p, h.x + h.r / 2, h.y), 11, { abs: 1e-9 }, 'half way'); expect(T.holeLoss(p, h.x + h.r, h.y)).toBe(0);
  });
  it('SECOND ROUTE: SINR, RSRQ and RSSI per resource element from linear powers, for six cell mixes', () => {
    for (const r of R.dt.quality) {
      const q = T.quality({ ...p0, load: r.load, own: r.own, nfUE: r.nf, rise: r.rise }, r.r, r.s);
      near(q.sinr, r.sinr, { abs: 1e-9 }, `SINR ${JSON.stringify(r.r)}`); near(q.rsrq, r.rsrq, { abs: 1e-9 }, 'RSRQ'); near(q.rssiRE, r.rssiRE, { abs: 1e-9 }, 'RSSI per RE');
    }
  });
  it('PROPERTY: an unloaded single cell with no noise has RSRQ = −10·log10 2 = −3.01 dB (2 of the 12 resource elements carry the cell reference signal), and a load only lowers SINR and RSRQ', () => {
    const q0 = T.quality({ ...p0, load: 0, own: 0, nfUE: -200, rise: 0 }, [-80], 0);
    near(q0.rsrq, -10 * Math.log10(2), { abs: 1e-6 }, 'RSRQ upper bound');
    let prev = Infinity, prevQ = Infinity;
    for (const load of [0, 20, 40, 60, 80, 100]) { const q = T.quality({ ...p0, load, own: load }, [-85, -92, -99], 0); expect(q.sinr).toBeLessThanOrEqual(prev); expect(q.rsrq).toBeLessThanOrEqual(prevQ); prev = q.sinr; prevQ = q.rsrq; }
  });
});

// ------------------------------------------------------------------------------------------------------------------- lab-tna
describe('lab-tna: telecom network architecture', () => {
  it('SECOND ROUTE (exact fractions): every delay component, the one-way and round-trip latency, for 4G and 5G (15 to 120 kHz), core and edge, three BLER values and three network sizes', () => {
    for (const r of R.tna.latency) {
      const L = TNA.latency({ ...TNA.DEF, gen: r.gen, edge: r.edge, scs: r.scs, bler: r.bler, kmBh: r.kmBh, kmCore: r.kmCore, kmSrv: r.kmSrv, aggHops: r.aggHops });
      const tag = JSON.stringify([r.gen, r.edge, r.scs, r.bler, r.kmBh, r.kmCore, r.kmSrv]);
      L.parts.forEach((x, i) => near(x[1], r.parts[i], { abs: 1e-12 }, `${tag} part ${x[0]}`));
      near(L.one, r.one, { abs: 1e-12 }, `${tag} one way`); near(L.rtt, r.rtt, { abs: 1e-12 }, `${tag} round trip`); near(L.slot, r.slot, { abs: 1e-15 }, `${tag} slot`); near(L.air, r.air, { abs: 1e-12 }, `${tag} air`);
    }
    expect(R.tna.latency.length).toBe(90);
  });
  it('DERIVED: the 5G NR slot length halves with each doubling of the subcarrier spacing (numerology: 15, 30, 60, 120 kHz = 1, ½, ¼, ⅛ ms)', () => {
    for (const n of R.tna.nr_numerology) near(TNA.latency({ ...TNA.DEF, gen: '5g', scs: n.scs_khz }).slot, n.slot_ms, { abs: 1e-15 }, `${n.scs_khz} kHz`);
  });
  it('DERIVED: the 5 µs per km fibre delay is within 3 % of the delay for a typical silica fibre group index of 1.468 (4.90 µs/km), so it is not faster than light in glass', () => {
    const derived = R.tna.fibre_us_per_km_for_group_index_1468; near(TNA.MS_KM * 1000, derived, { rel: 0.03 }, 'µs per km'); expect(TNA.MS_KM * 1000).toBeGreaterThan(derived);
  });
  it('PROPERTY: the round-trip time is never below the fibre round trip over the kilometres the model itself uses', () => {
    for (const r of R.tna.latency) { const L = TNA.latency({ ...TNA.DEF, gen: r.gen, edge: r.edge, scs: r.scs, bler: r.bler, kmBh: r.kmBh, kmCore: r.kmCore, kmSrv: r.kmSrv, aggHops: r.aggHops }); expect(L.rtt).toBeGreaterThan(2 * r.path_km * R.tna.fibre_us_per_km_for_group_index_1468 / 1000); }
  });
  it('SECOND ROUTE (exact fractions): cell capacity, users, the four per-user rates, the bottleneck and the backhaul and core loads, for 40 seeded parameter sets', () => {
    expect(R.tna.capacity.length).toBe(40);
    for (const r of R.tna.capacity) {
      const C = TNA.capacity({ ...TNA.DEF, bw: r.bw, se: r.se, dl: r.dl, sec: r.sec, act: r.act, bh: r.bh, sites: r.sites, core: r.core, transit: r.transit });
      const tag = JSON.stringify([r.bw, r.se, r.dl, r.sec, r.act, r.bh, r.sites, r.core, r.transit]);
      near(C.cell, r.cell, { rel: 1e-12 }, `${tag} cell`); expect(C.users, tag).toBe(r.users);
      C.hops.forEach((h, i) => near(h[1], r.hops[i], { rel: 1e-12 }, `${tag} hop ${h[0]}`));
      near(C.rate, r.rate, { rel: 1e-12 }, `${tag} rate`); expect(C.bn, `${tag} bottleneck`).toBe(r.bn);
      near(C.bhNeed, r.bhNeed, { rel: 1e-12 }, 'bhNeed'); near(C.coreNeed, r.coreNeed, { rel: 1e-12 }, 'coreNeed'); near(C.siteLoad, r.siteLoad, { rel: 1e-12 }, 'siteLoad');
    }
  });
});

// -------------------------------------------------------------------------------------------------------------------- lab-bh
describe('lab-bh: backhaul ring', () => {
  const key = (s) => [...s.path, s.tail].sort();
  it('LIBRARY (networkx): every route, isolation, hop count and link load, for 17 failures × protection on and off × two traffic levels', () => {
    expect(R.bh.cases.length).toBe(68);
    for (const c of R.bh.cases) {
      const p = { ...BHN.DEF, ...c.params }, res = BHN.route(p, c.fail), tag = `${c.fail} prot=${c.params.prot} dem=${c.params.dem}`;
      c.sites.forEach((ref, i) => {
        const s = res.sites[i]; expect(s.id).toBe(ref.id);
        expect(!!s.iso, `${tag} ${s.id} isolated`).toBe(ref.isolated);
        if (!ref.isolated) { expect(key(s), `${tag} ${s.id} links`).toEqual(ref.links); expect(s.path.length + 1, `${tag} ${s.id} hops (ring links + the tail)`).toBe(ref.hops); }
        near(s.d, ref.d, { abs: 1e-9 }, `${tag} ${s.id} demand`); near(s.carried, ref.carried, { abs: 1e-9 }, `${tag} ${s.id} carried`);
      });
      for (const [id, load] of Object.entries(c.load)) near(res.links[id].load, load, { abs: 1e-9 }, `${tag} load ${id}`);
    }
  });
  it('PROPERTY: after proportional reduction no link carries more than its capacity, and nothing carried exceeds what was offered', () => {
    for (const c of R.bh.cases) {
      const p = { ...BHN.DEF, ...c.params }, res = BHN.route(p, c.fail), used = {};
      for (const s of res.sites) { expect(s.carried).toBeLessThanOrEqual(s.d + 1e-9); for (const l of [...(s.path || []), s.tail]) if (s.path) used[l] = (used[l] || 0) + s.carried; }
      for (const [id, v] of Object.entries(used)) expect(v, `${c.fail} ${id}`).toBeLessThanOrEqual(res.links[id].cap + 1e-9);
    }
  });
  it('LIBRARY (networkx loads): the ring capacity needed is the busiest ring link under any single failure, and the failure that causes it is named', () => {
    for (const [dem, grow, capR, capT] of [[60, 1, 500, 200], [300, 1.5, 600, 250]]) {
      let need = 0, worst = 'none';
      for (const f of ['none', 'r0', 'r1', 'r2', 'r3', 'r4', 'h1', 'h2', 'h3', 'h4']) {
        const c = R.bh.cases.find((x) => x.fail === f && x.params.prot === true && x.params.dem === dem && x.params.grow === grow); expect(c, `${f} at ${dem}`).toBeTruthy();
        for (let k = 0; k < 5; k++) if (c.load['r' + k] > need + 1e-9) { need = c.load['r' + k]; worst = f; }
      }
      const o = BHN.calc({ ...BHN.DEF, dem, grow, capR, capT, fail: 'none' }); near(o.need, need, { abs: 1e-9 }, `need at ${dem}`); expect(o.worst, `worst at ${dem}`).toBe(worst);
    }
  });
  it('SECOND ROUTE and LIBRARY: Vigants–Barnett unavailability with the two ring directions found by networkx, protected and unprotected, in % and minutes per year', () => {
    expect(R.bh.minutes_per_year).toBe(525960);
    for (const a of R.bh.availability) {
      const p = { ...BHN.DEF, A: a.A, B: a.B, f: a.f, FM: a.FM, kmR: a.kmR, kmT: a.kmT, ueq: a.ueq, fail: 'none' }, o = BHN.calc(p);
      near(o.Ur, a.Ur, { rel: 1e-12 }, 'ring hop unavailability'); near(o.Ut, a.Ut, { rel: 1e-12 }, 'tail unavailability');
      a.sites.forEach((ref, i) => { const s = o.av[i]; expect(s.id).toBe(ref.id); expect(s.nP).toBe(ref.nP); expect(s.nA).toBe(ref.nA);
        for (const k of ['u0', 'u1', 'a0', 'a1', 'm0', 'm1']) near(s[k], ref[k], { rel: 1e-12, abs: 1e-15 }, `${ref.id} ${k}`); });
    }
  });
  it('PROPERTY: +10 dB of fade margin divides the multipath unavailability by 10, it grows as d³, and it is linear in frequency', () => {
    const U = (o) => BHN.calc({ ...BHN.DEF, ueq: 0, fail: 'none', ...o }).Ur;
    near(U({ FM: 25 }) / U({ FM: 35 }), 10, { rel: 1e-12 }, '10 dB'); near(U({ kmR: 12 }) / U({ kmR: 6 }), 8, { rel: 1e-12 }, 'd³'); near(U({ f: 36 }) / U({ f: 18 }), 2, { rel: 1e-12 }, 'f');
  });
});

// -------------------------------------------------------------------------------------------------------------------- lab-dc
describe('lab-dc: leaf-spine data centre', () => {
  it('LIBRARY (exact integer counting): the ECMP collision probability 1 − m!/((m−n)! mⁿ) for 70 (flows, uplinks) pairs, including n > m (certain)', () => {
    for (const r of R.dc.collide) near(DCN.collide(r.n, r.m), r.p, { abs: 1e-12 }, `${r.n} flows over ${r.m}`);
    expect(DCN.collide(5, 4)).toBe(1); expect(DCN.collide(1, 8)).toBe(0);
  });
  it('LIBRARY (seeded simulation, 99.9 % exact interval): hashing n flows over m uplinks collides with the probability the formula gives', () => {
    for (const [n, m, seed] of [[4, 8, 11], [8, 16, 12], [3, 4, 13]]) {
      const rng = makeRng(seed), trials = 200000; let k = 0;
      for (let t = 0; t < trials; t++) { const used = new Set(); let dup = false; for (let i = 0; i < n; i++) { const u = Math.floor(rng() * m); if (used.has(u)) dup = true; used.add(u); } if (dup) k++; }
      const ci = clopperPearson(k, trials, 0.999), p = DCN.collide(n, m);
      expect(p >= ci.lower && p <= ci.upper, `${n} flows over ${m}: formula ${p} outside [${ci.lower}, ${ci.upper}] after ${k}/${trials}`).toBe(true);
    }
  });
  it('SECOND ROUTE (exact fractions): servers, oversubscription, offered load, utilisation, cables, modules, border load, switch scaling limits, for 11 designs', () => {
    for (const c of R.dc.cases) {
      const o = DCN.calc({ ...DCN.DEF, ...c.params }), tag = JSON.stringify(c.params);
      for (const k of ['servers', 'down', 'upI', 'up', 'live', 'fabLinks', 'srvLinks', 'modules']) expect(o[k], `${tag} ${k}`).toBe(c[k]);
      for (const k of ['ovsI', 'offered', 'utilI', 'perSrv', 't2', 't3', 'ext', 'bord', 'bUtil']) near(o[k], c[k], { rel: 1e-12 }, `${tag} ${k}`);
      if (c.live > 0) { near(o.ovs, c.ovs, { rel: 1e-12 }, `${tag} ovs`); near(o.util, c.util, { rel: 1e-12 }, `${tag} util`); } else { expect(o.ovs).toBe(Infinity); expect(o.util).toBe(Infinity); }
      near(o.bis, c.bis_formula, { rel: 1e-12 }, `${tag} bisection`); near(o.pc, c.collide, { abs: 1e-12 }, `${tag} collision`);
    }
  });
  it('LIBRARY (networkx max flow): the bisection bandwidth n/2 · min(server downlink, uplink) is the max flow between two halves of the leaves, for even leaf counts', () => {
    for (const c of R.dc.cases) if (c.bis_maxflow !== undefined) near(DCN.calc({ ...DCN.DEF, ...c.params }).bis, c.bis_maxflow, { rel: 1e-12 }, `${JSON.stringify(c.params)}`);
    for (const r of R.dc.maxflow_sweep) {
      const p = { ...DCN.DEF, nLeaf: r.nLeaf, srv: r.down / 25, nic: 25, uplG: r.uplG, upl: r.live, fail: 0 };
      near(DCN.calc(p).bis, r.tbps, { rel: 1e-12 }, `${r.nLeaf} leaves, ${r.down} G down, ${r.live} × ${r.uplG} G up`);
    }
    expect(R.dc.maxflow_sweep.length).toBe(24);
  });
  it('DERIVED: a three-tier fat tree of k-port switches carries k³/4 hosts, as the model\u2019s limit for three tiers (k = 4 … 128)', () => {
    for (const r of R.dc.fat_tree_hosts) near(DCN.calc({ ...DCN.DEF, rad: r.k }).t3, r.hosts, { abs: 0 }, `k = ${r.k}`);
  });
  it('PROPERTY: the chosen optic is the shortest-reach module that still covers the distance, and none is offered beyond the longest', () => {
    for (const speed of Object.keys(DCN.OPT)) {
      const table = DCN.OPT[speed], longest = Math.max(...table.map((o) => o[2]));
      for (const m of [0.5, 2, 3, 5, 50, 100, 120, 250, 400, 1000, 2500, 9000, 10000, 20000, 45000, 100000]) {
        const got = DCN.optic(Number(speed), m), fit = table.filter((o) => o[2] >= m);
        if (!fit.length) { expect(got, `${speed} G at ${m} m`).toBeNull(); expect(m).toBeGreaterThan(longest); } else { expect(got.reach, `${speed} G at ${m} m`).toBe(Math.min(...fit.map((o) => o[2]))); expect(got.reach).toBeGreaterThanOrEqual(m); }
      }
    }
  });
});

// -------------------------------------------------------------------------------------------------------------------- lab-sa
describe('lab-sa: spectrum analyzer', () => {
  const S = SAN;
  it('LIBRARY (numerical integration): 1.0645 is the noise bandwidth of a Gaussian filter divided by its 3 dB bandwidth, √(π / (4 ln 2)) = 1.06447', () => {
    near(R.sa.enbw_ratio_numeric, R.sa.enbw_ratio_closed_form, { rel: 1e-12 }, 'integral vs closed form'); near(1.0645, R.sa.enbw_ratio_numeric, { rel: 5e-5 }, 'the app constant');
  });
  it('LIBRARY (numerical integration): 2.51 dB is how far a log detector reads below the mean power of noise, −γ · 10 / ln 10 = −2.507 dB', () => {
    near(R.sa.log_detector_bias_db, R.sa.log_detector_bias_closed_form_db, { abs: 1e-12 }, 'integral vs closed form'); near(-2.51, R.sa.log_detector_bias_db, { abs: 0.004 }, 'the app constant');
  });
  it('DERIVED: the displayed average noise level matches kT0 + 10·log10(1.06447·RBW) + NF + attenuation − 2.507 dB within the sum of the three roundings (0.03 dB)', () => {
    for (const pre of [false, true]) for (const rbw of [1, 10, 300, 1e3, 1e5, 3e6]) for (const att of [0, 10, 20, 40]) {
      const ref = KT + 10 * Math.log10(R.sa.enbw_ratio_numeric * rbw) + (pre ? S.NFPRE : S.NF0) + att + R.sa.log_detector_bias_db;
      near(S.danl(rbw, att, pre), ref, { abs: 0.03 }, `RBW ${rbw} att ${att} preamp ${pre}`);
    }
  });
  it('PROPERTY: the noise level rises 10 dB per decade of RBW and 1 dB per dB of attenuation, and the preamplifier lowers it by exactly the noise-figure difference', () => {
    near(S.danl(1e4, 10, false) - S.danl(1e3, 10, false), 10, { abs: 1e-12 }, 'decade'); near(S.danl(1e3, 30, false) - S.danl(1e3, 10, false), 20, { abs: 1e-12 }, 'attenuator');
    near(S.danl(1e3, 10, true) - S.danl(1e3, 10, false), S.NFPRE - S.NF0, { abs: 1e-12 }, 'preamp');
  });
  it('PROPERTY: the minimum sweep time falls as 1/RBW², or 1/(RBW·VBW) when the video filter is narrower, and is linear in span', () => {
    near(S.tMin(1e6, 1e3, 1e3) / S.tMin(1e6, 1e4, 1e4), 100, { rel: 1e-12 }, 'RBW'); near(S.tMin(1e6, 1e3, 100) / S.tMin(1e6, 1e3, 1e3), 10, { rel: 1e-12 }, 'VBW'); near(S.tMin(2e6, 1e3, 1e3) / S.tMin(1e6, 1e3, 1e3), 2, { rel: 1e-12 }, 'span');
  });
  const prodsOf = (o) => S.calc({ ...S.DEF, rbwAuto: false, rbw: 1e3, attAuto: false, att: 20, ...o });
  it('LIBRARY (numpy FFT of a cubic nonlinearity): the third-order product made inside the analyzer is 2·P₁ + P₂ − 2·TOI, in dBm at the mixer', () => {
    const o = prodsOf({ sc: 'close', f0: 100, span: 1 }), att = o.att, G = o.G;
    const p3 = o.prods.filter((x) => x.kind === 'int3'); expect(p3.length).toBe(2);
    const low = p3.find((x) => Math.abs(x.f - (2 * 100 - 100.02)) < 1e-9), high = p3.find((x) => Math.abs(x.f - (2 * 100.02 - 100)) < 1e-9);
    const pm = (P) => P - att + G, refLow = R.sa.intermod.find((x) => x.L1 === pm(-30) && x.L2 === pm(-33) && x.toi === S.TOI), refHigh = R.sa.intermod.find((x) => x.L1 === pm(-33) && x.L2 === pm(-30) && x.toi === S.TOI);
    expect(refLow && refHigh, 'reference points for the closely spaced pair').toBeTruthy();
    near(low.P, refLow.im3_low + att - G, { abs: 1e-6 }, '2f₁ − f₂'); near(high.P, refHigh.im3_low + att - G, { abs: 1e-6 }, '2f₂ − f₁');
  });
  it('LIBRARY (numpy FFT of a quadratic nonlinearity): the second harmonic made inside the analyzer is 2·P − SHI', () => {
    const o = prodsOf({ sc: 'tx', f0: 300, span: 600 }), att = o.att, G = o.G, int2 = o.prods.filter((x) => x.kind === 'int2'); expect(int2.length).toBeGreaterThan(0);
    for (const x of int2) { const sig = o.sig.find((s) => 2 * s.f === x.f && x.from === s.what); const ref = R.sa.harmonic.find((h) => h.L === sig.P - att + G && h.shi === S.SHI); expect(ref, `reference for ${sig.what}`).toBeTruthy(); near(x.P, ref.h2 + att - G, { abs: 1e-6 }, sig.what); }
  });
  it('LIBRARY (numpy FFT): the amplifier two-tone scenario puts its IM3 products at 3P − 2·OIP3 for three drive levels', () => {
    for (const drv of [-10, -5, 0]) {
      const im = S.sigs({ ...S.DEF, sc: 'two', drv }).filter((x) => x.what.startsWith('IM3')); expect(im.length).toBe(2);
      const ref = R.sa.intermod.find((x) => x.L1 === drv && x.L2 === drv && x.toi === 25); expect(ref, `drive ${drv}`).toBeTruthy(); for (const x of im) near(x.P, ref.im3_low, { abs: 1e-6 }, `drive ${drv}`);
    }
  });
});

// -------------------------------------------------------------------------------------------------------------------- spec-wl
describe('spec-wl: Wi-Fi, Bluetooth, Zigbee and LoRa link', () => {
  const W = SP.wl;
  it('DERIVED: with an exponent of 2 and no walls the path loss equals free space, 20·log10(4π d f / c), to 0.003 dB', () => {
    for (const r of R.wl.free_space) near(W.pathLoss({ ...W.DEF, f: r.f_mhz, n: 2, wall: 0 }, r.d_m), r.db, { abs: 0.003 }, `${r.f_mhz} MHz at ${r.d_m} m`);
  });
  it('PROPERTY: path loss grows 10·n dB per decade of distance, one wall adds its loss, and RSSI is the link budget minus that loss', () => {
    const p = { ...W.DEF, n: 3.2, wall: 2, wallLoss: 6 };
    near(W.pathLoss(p, 100) - W.pathLoss(p, 10), 32, { abs: 1e-9 }, 'per decade'); near(W.pathLoss({ ...p, wall: 3 }, 50) - W.pathLoss(p, 50), 6, { abs: 1e-12 }, 'one wall');
    near(W.rssi(p, 40), p.tx + p.gt + p.gr - p.loss - W.pathLoss(p, 40), { abs: 1e-12 }, 'budget');
  });
  it('PROPERTY: the range for a sensitivity is the distance at which the received level, less the fade margin, equals it (round trip through the forward model)', () => {
    for (const [tech, sens] of [['w24', -82], ['w5', -64], ['ble', -95], ['lora', -123]]) for (const n of [2, 3, 4]) for (const wall of [0, 2]) {
      const p = { ...W.DEF, tech, n, wall, f: 2437 }, d = W.range(p, sens); near(W.rssi(p, d) - p.shadow, sens, { abs: 1e-9 }, `${tech} n=${n} walls=${wall}`);
    }
  });
  it('SECOND ROUTE (exact fractions): LoRa symbol time, symbols in the payload, low-data-rate optimisation, time on air and bit rate for 6 spreading factors × 3 bandwidths × 6 payload sizes', () => {
    expect(R.wl.lora.length).toBe(108);
    for (const r of R.wl.lora) { const L = W.lora(r.sf, r.bw, r.pl), tag = `SF${r.sf} ${r.bw} kHz ${r.pl} B`; near(L.Tsym, r.Tsym, { rel: 1e-12 }, `${tag} Tsym`); expect(L.de, `${tag} DE`).toBe(r.de); expect(L.np, `${tag} symbols`).toBe(r.np); near(L.toa, r.toa, { rel: 1e-12 }, `${tag} time on air`); near(L.rb, r.rb, { rel: 1e-12 }, `${tag} bit rate`); }
  });
  it('the SF7, 125 kHz, 20-byte packet takes 56.576 ms and the bit rate is 5.47 kbit/s, the widely quoted values (recalled, not checked against the Semtech document here)', () => {
    const L = W.lora(7, 125, 20); near(L.toa, 0.056576, { abs: 1e-9 }, 'time on air'); near(L.rb, 5468.75, { abs: 1e-9 }, 'bit rate');
  });
  it('DERIVED: the LoRa receiver sensitivity is the thermal noise floor from k·T0 plus the noise figure plus the required SNR; the SNR column falls 2.5 dB per spreading factor from −7.5 dB', () => {
    for (const r of R.wl.sensitivity_noise_floor_dbm) for (const nf of [4, 6, 8]) { const ms = W.modes({ ...W.DEF, tech: 'lora', bw: r.bw_khz, nf }); ms.forEach((m) => near(m.sens, r.dbm + nf + W.SNRSF[m.sf], { abs: 0.03 }, `SF${m.sf} ${r.bw_khz} kHz NF ${nf}`)); }
    for (let sf = 7; sf <= 12; sf++) near(W.SNRSF[sf], -7.5 - 2.5 * (sf - 7), { abs: 1e-12 }, `SF${sf}`);
  });
  it('SECOND ROUTE (exact fractions): duty-cycle gap, packets per day, average current and battery life, for five LoRa sensors', () => {
    for (const c of R.wl.lora_calc) {
      const o = W.calc({ ...W.DEF, ...c.params }), tag = JSON.stringify(c.params);
      near(o.lora.toa, c.toa, { rel: 1e-12 }, `${tag} toa`); near(o.minGap, c.minGap, { rel: 1e-12 }, `${tag} minGap`); near(o.perDay, c.perDay, { rel: 1e-12 }, `${tag} per day`); near(o.iavg, c.iavg_ma, { rel: 1e-9 }, `${tag} average current`); near(o.life, c.life_years, { rel: 1e-9 }, `${tag} life`);
    }
  });
});

// -------------------------------------------------------------------------------------------------------------------- spec-ip
describe('spec-ip: OSPF shortest-path routing', () => {
  const I = SP.ip, key = (paths) => JSON.stringify(paths.map((p) => [...p]).sort((a, b) => { for (let i = 0; i < Math.min(a.length, b.length); i++) if (a[i] !== b[i]) return a[i] - b[i]; return a.length - b.length; }));
  it('SECOND ROUTE: interface cost = max(1, ⌊reference bandwidth ÷ link bandwidth⌋)', () => { for (const r of R.ip.cost) expect(I.cost(r.bw, r.ref), `${r.bw} at ${r.ref}`).toBe(r.cost); });
  it('the topology in the model is the 7 routers and 10 links the reference used', () => {
    expect(I.LINKS.map((l) => [l[0], l[1], l[2]])).toEqual(R.ip.links);
  });
  it('LIBRARY (networkx Dijkstra and all_shortest_paths): total cost and the complete set of equal-cost paths for every router pair, 4 reference bandwidths × 22 failure sets (including a partition)', () => {
    expect(R.ip.routes.length).toBe(88); let compared = 0, unreachable = 0;
    for (const r of R.ip.routes) {
      for (let s = 0; s < 7; s++) {
        const S = I.spf({ ref: r.ref, src: s, down: r.down });
        for (let t = 0; t < 7; t++) {
          if (t === s) continue; const ref = r.rows[`${s}>${t}`], tag = `ref ${r.ref} down ${JSON.stringify(r.down)} ${s}→${t}`;
          if (ref === null) { expect(S.dist[t], tag).toBe(Infinity); unreachable++; continue; }
          expect(S.dist[t], `${tag} cost`).toBe(ref.cost); expect(key(S.paths(t)), `${tag} paths`).toBe(JSON.stringify(ref.paths)); compared++;
        }
      }
    }
    expect(compared).toBeGreaterThan(3000); expect(unreachable).toBeGreaterThan(0);
  });
  it('LIBRARY (networkx all_simple_paths, brute force): the best bottleneck bandwidth between two routers over every loop-free path, for 22 failure sets', () => {
    expect(R.ip.widest.length).toBe(22);
    for (const w of R.ip.widest) for (let s = 0; s < 7; s++) for (let t = 0; t < 7; t++) { if (s === t) continue; const got = I.bestBw({ ref: 100, src: s, dst: t, down: w.down }).bw; expect(got, `down ${JSON.stringify(w.down)} ${s}→${t}`).toBe(w.rows[`${s}>${t}`]); }
  });
  it('PROPERTY: the route shown in the calculator (calc) agrees with the shortest-path result, and its ECMP count equals the number of equal-cost paths', () => {
    for (const r of R.ip.routes.filter((x) => x.ref === 10000)) for (const [s, t] of [[0, 6], [6, 0], [1, 5]]) {
      const o = I.calc({ ...I.DEF, ref: r.ref, src: s, dst: t, down: r.down }), ref = r.rows[`${s}>${t}`];
      if (ref === null) { expect(o.row).toBeNull(); continue; } expect(o.row.cost).toBe(ref.cost); expect(o.row.ecmp).toBe(ref.paths.length);
    }
  });
});

// ------------------------------------------------------------------------------------------------------------------- spec-sec
describe('spec-sec: key strength and Diffie–Hellman', () => {
  const S = SP.sec;
  it('LIBRARY (sympy, sieve of Eratosthenes): trial-division primality agrees for every n up to 5000 and for 20 probes up to 999983 (Carmichael 561 and the largest UI value among them)', () => {
    const primes = new Set(R.sec.primes_to_5000);
    for (let n = 0; n <= 5000; n++) expect(S.isPrime(n), `n = ${n}`).toBe(primes.has(n));
    for (const r of R.sec.prime_probes) expect(S.isPrime(r.n), `n = ${r.n}`).toBe(r.prime);
  });
  it('LIBRARY (Python pow(b, e, m)): modular exponentiation for 200 seeded triples with moduli up to 999983, where the intermediate products stay below 2⁵³', () => {
    expect(R.sec.powmod.length).toBe(200); for (const r of R.sec.powmod) expect(S.powmod(r.b, r.e, r.m), `${r.b}^${r.e} mod ${r.m}`).toBe(r.r);
    expect(999983 * 999983).toBeLessThan(Number.MAX_SAFE_INTEGER);
  });
  it('LIBRARY (sympy n_order, discrete_log, isprime): public values, shared keys, the generator order and the eavesdropper\u2019s search for 17 parameter sets', () => {
    for (const r of R.sec.dh) {
      const o = S.calcDH({ ...S.DEF, mode: 'dh', p: r.p, g: r.g, a: r.a, b: r.b }), tag = JSON.stringify([r.p, r.g, r.a, r.b]);
      expect(o.pr, `${tag} prime`).toBe(r.pr);
      if (r.A !== undefined) { expect(o.A, `${tag} A`).toBe(r.A); expect(o.B, `${tag} B`).toBe(r.B); expect(o.Ka, `${tag} Alice's key`).toBe(r.Ka); expect(o.Kb, `${tag} Bob's key`).toBe(r.Kb); expect(o.same, tag).toBe(r.Ka === r.Kb); expect(o.ord, `${tag} order`).toBe(r.ord); expect(o.eve, `${tag} search steps`).toBe(r.eve); }
      else { expect(o.same, `${tag} no exchange`).toBe(false); expect(o.A).toBe(0); }
    }
  });
  it('SECOND ROUTE (exact fractions): expected search time = 2^(bits − 1) ÷ rate, in seconds and years, for eight key sizes and guess rates', () => {
    for (const r of R.sec.key) { const o = S.calcKey({ ...S.DEF, mode: 'key', src: 'bits', bits: r.bits, rate: r.rate }); near(o.secs, r.secs, { rel: 1e-10 }, `${r.bits} bits at ${r.rate}`); near(Math.pow(10, o.logYears), r.years, { rel: 1e-10 }, 'years'); near(Math.log10(o.secs), r.log10_secs, { abs: 1e-10 }, 'log10 seconds'); }
  });
  it('SECOND ROUTE: password entropy = length · log2(alphabet size), and the key length for a password feeds the same search time', () => {
    for (const r of R.sec.password) { const o = S.calcKey({ ...S.DEF, mode: 'key', src: 'pwd', len: r.len, cs: r.cs, rate: 1e10 }); near(o.bits, r.bits, { rel: 1e-14 }, `${r.len} × ${r.cs}`); near(Math.log10(o.secs), (r.bits - 1) * Math.log10(2) - 10, { abs: 1e-9 }, 'search time'); }
  });
  it('PROPERTY: one more key bit doubles the search time, and ten times the guess rate divides it by ten', () => {
    const t = (bits, rate) => S.calcKey({ ...S.DEF, mode: 'key', src: 'bits', bits, rate }).secs;
    near(t(81, 1e9) / t(80, 1e9), 2, { rel: 1e-12 }, 'bit'); near(t(80, 1e9) / t(80, 1e10), 10, { rel: 1e-12 }, 'rate');
  });
});
