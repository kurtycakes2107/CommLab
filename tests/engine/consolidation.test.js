// P1-2: the Smith chart, the Bench receiver and BER, and the Digital Lab's Q and BER now call src/engine/. These tests say what changed and what did not.
//
// 1. tests/fixtures/legacy-formulas.json holds what the app's own copies returned BEFORE the change (captured at the commit named in its meta by
//    tests/engine/legacy-capture.mjs, 3,927 cases). The new code is compared with it. A difference is allowed only where this file lists it, with the reason.
// 2. A scan of src/ fails if one of these formulas is written out again outside the engine, and lists the copies that are kept on purpose.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import '../../src/all.js';
import { erfc, Q } from '../../src/core/units.js';
import { berTheory, rxMath } from '../../src/core/bench-model.js';
import { SM } from '../../src/tools/smith-chart.js';
import { DG } from '../../src/digital/digital-lab.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const LEGACY = JSON.parse(fs.readFileSync(path.join(root, 'tests/fixtures/legacy-formulas.json'), 'utf8'));
const dec = (v) => (v === 'NaN' ? NaN : v === 'Infinity' ? Infinity : v === '-Infinity' ? -Infinity : v === '-0' ? -0 : Array.isArray(v) ? v.map(dec) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, dec(x)])) : v);
const flat = (v, p = '') => (Array.isArray(v) ? v.flatMap((x, k) => flat(x, `${p}[${k}]`)) : v && typeof v === 'object' ? Object.entries(v).flatMap(([k, x]) => flat(x, `${p}.${k}`)) : [[p, v]]);
const rel = (a, b) => Math.abs(a - b) / Math.max(Math.abs(b), 1e-300);

/** Compare every number in the new result with the captured one. `tol` is the largest relative difference allowed (0 = identical; -0 equals 0, NaN equals NaN).
 *  `intended(input, path, got, want)` returns a reason string for a difference that is deliberate, or null. Returns what was seen, for the summary test. */
function compare(name, call, { tol = 0, intended = () => null, floor = 1e-300, circular = 0 } = {}) {
  const rows = LEGACY.cases[name]; let n = 0, exact = 0, maxRel = 0; const reasons = {};
  for (const r of rows) {
    const input = dec(r.in), want = dec(r.out), got = call(input), W = new Map(flat(want));
    for (const [p, g] of flat(got)) {
      if (!W.has(p)) continue; const w = W.get(p); n++;
      const same = g === w || (Number.isNaN(g) && Number.isNaN(w));
      if (same) { exact++; continue; }
      const why = intended(input, p, g, w);
      if (why) { reasons[why] = (reasons[why] || 0) + 1; continue; }
      const bothNumbers = typeof g === 'number' && typeof w === 'number' && Number.isFinite(g) && Number.isFinite(w);
      let d = bothNumbers ? Math.abs(g - w) : Infinity;
      if (bothNumbers && circular) d = Math.min(d % circular, circular - (d % circular));   // a distance that wraps (0.5 wavelength) differs by the same amount either side of the seam
      const ok = bothNumbers && (d <= floor || (circular ? d <= tol : d <= tol * Math.abs(w)));
      expect(ok, `${name}(${JSON.stringify(r.in)})${p}: now ${g}, was ${w}`).toBe(true);
      if (bothNumbers && !circular) maxRel = Math.max(maxRel, rel(g, w));
    }
  }
  return { n, exact, maxRel, reasons };
}

describe('Smith chart arithmetic now comes from the engine and returns what it returned before', () => {
  it('Gamma <-> z, rotation along a line, input impedance: identical to the last bit', () => {
    for (const [name, f] of [['SM.zToG', (i) => SM.zToG(i)], ['SM.gToZ', (i) => SM.gToZ(i)], ['SM.alongG', (i) => SM.alongG(...i)], ['SM.zin', (i) => SM.zin(...i)]]) {
      const r = compare(name, f); expect(r.exact, name).toBe(r.n);
    }
  });
  it('VSWR, mismatch loss, quarter-wave positions and impedances: identical to the last bit', () => {
    for (const [name, f] of [['SM.vswr', (i) => SM.vswr(i)], ['SM.ml', (i) => SM.ml(i)], ['SM.qw', (i) => SM.qw(i)]]) {
      const r = compare(name, f); expect(r.exact, name).toBe(r.n);
    }
  });
  it('return loss is identical except for a |Gamma| above 1, which is not a passive load and is now NaN instead of a negative loss', () => {
    const r = compare('SM.rl', (i) => SM.rl(i), { intended: (inp, p, g, w) => (typeof inp === 'number' && inp > 1 + 1e-12 && Number.isNaN(g) ? 'passive loads only: |Gamma| > 1 gives NaN' : null) });
    expect(r.exact + Object.values(r.reasons).reduce((a, b) => a + b, 0)).toBe(r.n); expect(Object.values(r.reasons).reduce((a, b) => a + b, 0)).toBeGreaterThan(0);
  });
  it('|Gamma| from VSWR is identical except for a VSWR below 1, which cannot occur (the slider starts at 1.05) and is now NaN', () => {
    const r = compare('SM.gammaFromSwr', (i) => SM.gammaFromSwr(i), { intended: (inp, p, g) => (typeof inp === 'number' && inp < 1 && Number.isNaN(g) ? 'VSWR below 1 gives NaN' : null) });
    expect(Object.values(r.reasons).reduce((a, b) => a + b, 0)).toBe(1);
  });
  it('first voltage minimum agrees to 1e-14 of a wavelength (it is now the first maximum plus a quarter wave, a different order of rounding)', () => {
    compare('SM.firstMin', (i) => SM.firstMin(i), { tol: 1e-14, circular: 0.5 });
  });
  it('the limits keep their meaning: open circuit reads as Gamma = 1, VSWR is infinite at |Gamma| = 1, matched return loss is infinite', () => {
    expect(SM.zToG([Infinity, 0])).toEqual([1, 0]); expect(SM.zToG([NaN, 0])).toEqual([1, 0]); expect(SM.gToZ([1, 0])).toEqual([Infinity, 0]);
    expect(SM.vswr(1)).toBe(Infinity); expect(SM.vswr(1 - 1e-13)).toBe(Infinity); expect(SM.rl(0)).toBe(Infinity); expect(SM.ml(0) === 0).toBe(true);
    expect(() => SM.vswr(NaN)).not.toThrow(); expect(() => SM.alongG([0.5, 0], NaN)).not.toThrow(); expect(SM.vswr(NaN)).toBeNaN();
  });
});

describe('Bench receiver and BER', () => {
  it('rxMath is identical on every valid input; a local oscillator at or below 0 Hz now gives NaN and an error instead of numbers that look plausible', () => {
    const r = compare('rxMath', (i) => rxMath(i), { intended: (inp, p, g) => (!(inp.fLO > 0) && (Number.isNaN(g) || p === '.error.code' || p === '.error.message' || p === '.ifOk') ? 'non-positive frequency: NaN and an error' : null) });
    expect(Object.values(r.reasons).reduce((a, b) => a + b, 0)).toBeGreaterThan(0);
    const bad = rxMath({ band: 'AM', fc: 1, fLO: 0, Q: 50 }); expect(bad.error.code).toBe('non-positive-input'); expect(bad.fIF).toBeNaN();
    expect(rxMath({ band: 'AM', fc: 1.01, fLO: 1.465, Q: 50 }).error).toBeUndefined();
  });
  it('berTheory differs from before by at most 1.2e-7 relative, which is the accuracy of the 1980s fit of erfc that the engine replaced', () => {
    const r = compare('berTheory', (i) => berTheory(...i), { tol: 1.2e-7 }); expect(r.maxRel).toBeLessThan(1.2e-7);
  });
  it('erfc and Q (units.js) differ from before by at most 1.2e-7 relative, and are NaN for NaN', () => {
    compare('erfc(units)', (i) => erfc(i), { tol: 1.2e-7 }); compare('Q(units)', (i) => Q(i), { tol: 1.2e-7 });
    expect(erfc(NaN)).toBeNaN(); expect(Q(NaN)).toBeNaN();
  });
});

describe('Digital Lab Q and BER', () => {
  // The old DG.erfc computed 1 - erf(x) for 2 <= x < 3, losing about five digits there (7e-12 relative at x = 2.9999); the engine uses the continued fraction.
  it('erfc and Q agree with before to 2e-11 relative; the difference is the old code\'s cancellation, not the new code\'s', () => {
    compare('DG.erfc', (i) => DG.erfc(i), { tol: 2e-11 }); compare('DG.Q', (i) => DG.Q(i), { tol: 2e-11 });
  });
  it('Q inverse and the SNR needed for a given BER agree with before to 1e-11 relative, and are NaN outside (0, 1)', () => {
    compare('DG.Qinv', (i) => DG.Qinv(i), { tol: 1e-11 }); compare('DG.gammaFor', (i) => DG.gammaFor(...i), { tol: 1e-11 });
    for (const p of [0, 1, -1, 2, NaN]) expect(DG.Qinv(p)).toBeNaN();
  });
  it('BER of six schemes agrees with before to 2e-11 relative, except a negative Eb/N0 (impossible), which is now NaN', () => {
    const r = compare('DG.berTheory', (i) => DG.berTheory(...i), { tol: 2e-11, intended: (inp, p, g) => (inp[1] < 0 && Number.isNaN(g) ? 'negative Eb/N0 gives NaN' : null) });
    expect(Object.values(r.reasons).reduce((a, b) => a + b, 0)).toBe(2);
    expect(DG.berTheory('bogus', 1)).toBeNaN();
  });
});

// ---------------------------------------------------------------------------------------------------------------------------------------------------
// No second copy of these formulas. Counts are exact on purpose: a new copy fails the test, and so does a removed one until this list is updated.
const FORMULAS = {
  'the 1.2e-7 erfc fit': /1\.26551223/g,
  'erfc by series or continued fraction': /2 \/ Math\.sqrt\(Math\.PI\) \* Math\.exp\(-x \* x\)|Math\.exp\(-x \* x\) \/ Math\.sqrt\(Math\.PI\)/g,
  'VSWR from |Gamma|': /\(1 \+ [A-Za-z_.]+\) \/ \(1 - [A-Za-z_.]+\)/g,
  'return loss': /-20 \* (?:Math\.log10|ck_log|L)\((?:m|g|gam|G)\)/g,
  'mismatch loss': /-10 \* (?:Math\.log10|ck_log|L)\(1 - (?:m \* m|g \* g|v\.r)/g,
  'single-circuit image rejection': /Math\.sqrt\(1 \+ [A-Za-z_.]+ \* [A-Za-z_.]+ \* rho \* rho\)/g,
  'IF filter response': /Math\.pow\(2 \* dIF \/ B\.ifBw, 6\)/g,
  'M-PSK and M-QAM bit error probability': /Math\.sin\(Math\.PI \/ (?:d\.M|8)\)|\(1 - 1 \/ Math\.sqrt\(d\.M\)\)/g,
  'DPSK and non-coherent FSK bit error probability': /0\.5 \* Math\.exp\(-g/g,
};
// Copies kept on purpose. Each is a worked solution, an answer key or a presented formula that is meant to carry its own arithmetic. They are NOT checked
// against the engine yet (plan item P1-2b), which is why they are counted here and not hidden.
const KEPT = {
  'VSWR from |Gamma|': { 'src/reference/formula-data.js': 1, 'src/tools/answer-checker.js': 2 },
  'return loss': { 'src/labs/lab-content.js': 1, 'src/tools/answer-checker.js': 3 },
  'mismatch loss': { 'src/labs/lab-content.js': 1, 'src/practice/problem-data.js': 1, 'src/tools/answer-checker.js': 2 },
  'single-circuit image rejection': { 'src/bench/bench-data.js': 3, 'src/reference/formula-data.js': 1, 'src/tools/answer-checker.js': 1 },
};
function srcFiles(dir) { return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => { const p = path.join(dir, e.name); return e.isDirectory() ? (e.name === 'engine' ? [] : srcFiles(p)) : p.endsWith('.js') ? [p] : []; }); }
describe('no second copy of the consolidated formulas in the app', () => {
  const files = srcFiles(path.join(root, 'src')).map((f) => [path.relative(root, f), fs.readFileSync(f, 'utf8')]);
  for (const [name, re] of Object.entries(FORMULAS)) {
    it(`${name}: only the kept copies exist outside src/engine`, () => {
      const found = Object.fromEntries(files.map(([f, text]) => [f, (text.match(re) || []).length]).filter(([, n]) => n > 0));
      expect(found).toEqual(KEPT[name] || {});
    });
  }
  it('the consolidated files contain none of them', () => {
    for (const f of ['src/tools/smith-chart.js', 'src/core/bench-model.js', 'src/core/units.js', 'src/digital/digital-lab.js']) {
      const text = fs.readFileSync(path.join(root, f), 'utf8');
      for (const [name, re] of Object.entries(FORMULAS)) expect((text.match(re) || []).length, `${f}: ${name}`).toBe(0);
    }
  });
});
