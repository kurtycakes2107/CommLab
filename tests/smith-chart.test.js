// Smith chart lab (module 15): the single-stub solver, the slotted-line construction and the quarter-wave positions, each checked against an
// independent scan of the line. The scan uses only the engine's line rotation (itself checked against scikit-rf in tests/engine) and plain
// arithmetic written in this file; it does not call SM.stub, SM.loadFromMin or SM.qw to decide what the answer is.
//
// What a stub match is: at the distance d from the load where the line's input admittance has real part 1, a shunt stub whose susceptance
// cancels the imaginary part leaves y = 1, a match. The scan finds those distances by walking the line in small steps and bisecting each sign
// change of Re y(d) - 1; the stub length then comes from the input admittance of a short- or open-circuited line, again by rotating Gamma.
import { describe, it, expect } from 'vitest';
import '../src/all.js';
import { SM } from '../src/tools/smith-chart.js';
import { cx, cabs, gammaFromZ, zFromGamma, gammaAlongLine, vswrFromMag } from '../src/engine/rf.js';

const inv = (z) => { const d = z.re * z.re + z.im * z.im; return cx(z.re / d, -z.im / d); };
const yAt = (zl, d) => inv(zFromGamma(gammaAlongLine(gammaFromZ(cx(zl[0], zl[1]), 1), d), 1));   // input admittance d wavelengths from the load toward the generator
const stubY = (len, type) => inv(zFromGamma(gammaAlongLine(cx(type === 'open' ? 1 : -1, 0), len), 1));   // shunt stub: a line ending in an open or a short

/** Distances in (0, 0.5) where Re y(d) = 1, by walking the line and bisecting every sign change. */
function scanMatchPoints(zl) {
  const f = (d) => yAt(zl, d).re - 1, N = 20000, out = [];
  if (Math.abs(f(0)) < 1e-12) out.push(0);                       // a load whose own conductance is already 1 matches at d = 0 (z = 0.5 - 0.5j is one)
  let prev = f(1e-9);
  for (let i = 1; i <= N; i++) {
    const d = (i / N) * 0.5, cur = f(Math.min(d, 0.5 - 1e-9));
    if ((prev < 0) !== (cur < 0) && Math.abs(prev) > 1e-12) {
      let lo = ((i - 1) / N) * 0.5, hi = d;
      for (let k = 0; k < 60; k++) { const mid = (lo + hi) / 2; if ((f(mid) < 0) === (f(lo) < 0)) lo = mid; else hi = mid; }
      out.push((lo + hi) / 2);
    }
    prev = cur;
  }
  return out;
}

const LOADS = []; for (const r of [0.05, 0.2, 0.5, 1.5, 3, 10]) for (const x of [-8, -2, -0.5, 0.5, 2, 8]) LOADS.push([r, x]);

describe('Smith chart: single-stub match against an independent scan of the line', () => {
  it('finds the same two stub positions as the scan, for 36 loads (R 0.05 to 10, X -8 to 8, normalised)', () => {
    for (const zl of LOADS) {
      const scan = scanMatchPoints(zl), sol = SM.stub(zl, 'short').map((s) => s.d).sort((a, b) => a - b);
      expect(scan.length, `scan for ${zl}`).toBe(2);
      expect(sol.length, `solver for ${zl}`).toBe(2);
      for (let i = 0; i < 2; i++) expect(Math.abs(sol[i] - scan[i]), `${zl} d${i}: solver ${sol[i]} scan ${scan[i]}`).toBeLessThan(1e-9);
    }
  });
  it('the stub the solver reports, short or open, makes the input admittance 1 and the reflection zero (checked by rotating Gamma, not by the solver)', () => {
    let n = 0;
    for (const zl of LOADS) for (const type of ['short', 'open']) for (const s of SM.stub(zl, type)) {
      expect(s.len, `${zl} ${type}: length in [0, 0.5)`).toBeGreaterThanOrEqual(0); expect(s.len).toBeLessThan(0.5);
      const y = yAt(zl, s.d), ys = stubY(s.len, type), tot = cx(y.re + ys.re, y.im + ys.im);
      expect(Math.abs(tot.re - 1), `${zl} ${type} d=${s.d}: Re y`).toBeLessThan(1e-9); expect(Math.abs(tot.im), `${zl} ${type} d=${s.d}: Im y`).toBeLessThan(1e-9);
      expect(cabs(gammaFromZ(inv(tot), 1)), `${zl} ${type}: |Gamma| after the stub`).toBeLessThan(1e-9);
      expect(Math.abs(s.yin[0] - y.re) + Math.abs(s.yin[1] - y.im), `${zl} ${type}: reported y at the junction`).toBeLessThan(1e-9);
      n++;
    }
    expect(n).toBe(36 * 2 * 2);
  });
  it('an already matched load needs no stub, and a load with no conductance has no solution', () => {
    const m = SM.stub([1, 0], 'short'); expect(m.length).toBe(1); expect(m[0].matched).toBe(true); expect(m[0].len).toBe(0);
    expect(SM.stub([0, 1], 'short')).toEqual([]); expect(SM.stub([Infinity, 0], 'open')).toEqual([]);
  });
});

describe('Smith chart: slotted-line construction and quarter-wave positions against an independent scan', () => {
  const profile = (zl) => { const G = gammaFromZ(cx(zl[0], zl[1]), 1), pts = []; for (let i = 0; i <= 50000; i++) { const d = (i / 50000) * 0.5; pts.push([d, cabs(cx(1 + gammaAlongLine(G, d).re, gammaAlongLine(G, d).im))]); } return { G, pts }; };
  const argmin = (pts) => pts.reduce((a, b) => (b[1] < a[1] ? b : a))[0], argmax = (pts) => pts.reduce((a, b) => (b[1] > a[1] ? b : a))[0];
  const circ = (a, b) => { const d = Math.abs(a - b) % 0.5; return Math.min(d, 0.5 - d); };
  it('a load built from a measured VSWR and first-minimum position has that VSWR and that first minimum when the line is scanned (24 cases)', () => {
    for (const s of [1.2, 2, 5, 20]) for (const dmin of [0.01, 0.1, 0.2, 0.25, 0.4, 0.49]) {
      const zl = SM.loadFromMin(s, dmin), { G, pts } = profile(zl);
      expect(Math.abs(vswrFromMag(cabs(G)) - s) / s, `VSWR for s=${s} dmin=${dmin}`).toBeLessThan(1e-9);
      expect(circ(argmin(pts), dmin), `first minimum for s=${s} dmin=${dmin}: scan ${argmin(pts)}`).toBeLessThan(2e-5);
      expect(circ(SM.firstMin(zl), dmin), `SM.firstMin for s=${s} dmin=${dmin}`).toBeLessThan(1e-9);
    }
  });
  it('the voltage maximum and minimum positions, impedances there and quarter-wave transformer values agree with the scan (12 loads)', () => {
    for (const zl of [[2, 1], [0.4, -0.6], [3, 0], [0.2, 0], [1.5, 1.5], [0.7, -2], [5, 5], [0.1, 0.4], [1, 2], [4, -3], [0.3, 0.3], [2, -0.5]]) {
      const q = SM.qw(zl), { G, pts } = profile(zl), s = vswrFromMag(cabs(G));
      expect(Math.abs(q.s - s) / s, `${zl}: VSWR`).toBeLessThan(1e-9);
      expect(circ(q.max.d, argmax(pts)), `${zl}: maximum at ${q.max.d}, scan ${argmax(pts)}`).toBeLessThan(2e-5); expect(circ(q.min.d, argmin(pts)), `${zl}: minimum`).toBeLessThan(2e-5);
      const zmax = zFromGamma(gammaAlongLine(G, q.max.d), 1), zmin = zFromGamma(gammaAlongLine(G, q.min.d), 1);
      expect(Math.abs(zmax.re - s) / s, `${zl}: R at the maximum is the VSWR`).toBeLessThan(1e-8); expect(Math.abs(zmax.im), `${zl}: X at the maximum`).toBeLessThan(1e-8);
      expect(Math.abs(zmin.re - 1 / s) * s, `${zl}: R at the minimum is 1/VSWR`).toBeLessThan(1e-8); expect(Math.abs(zmin.im), `${zl}: X at the minimum`).toBeLessThan(1e-8);
      expect(Math.abs(q.max.zt - Math.sqrt(s)), `${zl}: transformer at the maximum`).toBeLessThan(1e-12); expect(Math.abs(q.min.zt - 1 / Math.sqrt(s)), `${zl}: transformer at the minimum`).toBeLessThan(1e-12);
    }
  });
});
