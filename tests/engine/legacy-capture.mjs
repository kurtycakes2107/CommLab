// Characterisation capture for plan item P1-2. NOT part of the test run.
//
// Records what the app's own copies of these formulas returned BEFORE they were replaced by calls into src/engine/:
//   SM.zToG gToZ vswr gammaFromSwr rl ml alongG zin qw firstMin (src/tools/smith-chart.js), rxMath and berTheory (src/core/bench-model.js),
//   erfc and Q (src/core/units.js), DG.erfc DG.Q DG.Qinv DG.berTheory DG.gammaFor (src/digital/digital-lab.js).
// The result is tests/fixtures/legacy-formulas.json, which tests/engine/consolidation.test.js compares the new code against.
// To reproduce: check out the commit named in the fixture's meta.capturedAt (the last one before P1-2), `npm ci`, run
//   node tests/engine/legacy-capture.mjs tests/fixtures/legacy-formulas.json
// Run on any later commit it would capture the NEW functions and the comparison would prove nothing, so the fixture is committed, not regenerated.
import fs from 'node:fs';
import { execSync } from 'node:child_process';
import '../../src/all.js';
import { erfc, Q } from '../../src/core/units.js';
import { berTheory, rxMath, BANDS, DIG } from '../../src/core/bench-model.js';
import { SM } from '../../src/tools/smith-chart.js';
import { DG } from '../../src/digital/digital-lab.js';

const out = process.argv[2]; if (!out) { console.error('usage: node tests/engine/legacy-capture.mjs <out.json>'); process.exit(2); }
// JSON cannot hold Infinity, -Infinity or NaN: they are written as these strings.
const enc = (v) => (typeof v === 'number' ? (Number.isNaN(v) ? 'NaN' : v === Infinity ? 'Infinity' : v === -Infinity ? '-Infinity' : Object.is(v, -0) ? '-0' : v) : Array.isArray(v) ? v.map(enc) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, enc(x)])) : v);
const cases = {};
const rec = (name, rows) => { cases[name] = rows.map(([inp, outp]) => ({ in: enc(inp), out: enc(outp) })); };

// ---------------- Smith chart ----------------
const reGrid = [0, 1e-13, 1e-9, 0.05, 0.1, 0.2, 0.5, 0.9, 1, 1.5, 2, 5, 10, 50, 1e3, 1e9, Infinity, -0.5, NaN];
const imGrid = [-100, -5, -2, -1, -0.5, -0.1, 0, 0.1, 0.5, 1, 2, 5, 100, Infinity, NaN];
const zs = []; for (const r of reGrid) for (const x of imGrid) zs.push([r, x]); zs.push([-1, 0], [-1, 1e-13], [-1 + 1e-13, 0]);
rec('SM.zToG', zs.map((z) => [z, SM.zToG(z)]));
const gs = []; for (const m of [0, 1e-13, 1e-9, 0.01, 0.1, 0.3, 0.5, 0.8, 0.9, 0.99, 0.999, 1 - 1e-11, 1 - 1e-13, 1, 1.0000001]) for (let a = 0; a < 360; a += 15) gs.push([m * Math.cos(a * Math.PI / 180), m * Math.sin(a * Math.PI / 180)]);
gs.push([1, 0], [1 - 1e-13, 0], [1 - 1e-12, 0], [1 - 1e-11, 0], [NaN, 0], [0, NaN], [-1, 0]);
rec('SM.gToZ', gs.map((g) => [g, SM.gToZ(g)]));
const mags = [0, 1e-14, 1e-12, 1e-12 * 1.0000001, 1e-9, 1e-6, 0.001, 0.01, 0.05, 0.1, 0.2, 0.333, 0.5, 0.7, 0.9, 0.99, 0.999999, 1 - 1e-9, 1 - 1e-11, 1 - 1e-12, 1 - 1e-13, 1, 1.5, NaN];
for (const f of ['vswr', 'rl', 'ml']) rec('SM.' + f, [...mags.map((m) => [m, SM[f](m)]), ...gs.slice(0, 40).map((g) => [g, SM[f](g)])]);
rec('SM.gammaFromSwr', [1, 1.0001, 1.01, 1.5, 2, 3, 10, 100, 1e6, Infinity, 0.5, NaN].map((s) => [s, SM.gammaFromSwr(s)]));
const ds = [0, 0.01, 0.05, 0.125, 0.2, 0.25, 0.3, 0.375, 0.5, 0.75, 1.1, -0.1, NaN];
const gsub = gs.filter((_, i) => i % 7 === 0);
rec('SM.alongG', gsub.flatMap((g) => ds.map((d) => [[g, d], SM.alongG(g, d)])));
const zsub = zs.filter((_, i) => i % 9 === 0);
rec('SM.zin', zsub.flatMap((z) => ds.map((d) => [[z, d], SM.zin(z, d)])));
rec('SM.qw', zsub.map((z) => [z, SM.qw(z)]));
rec('SM.firstMin', zsub.map((z) => [z, SM.firstMin(z)]));

// ---------------- receiver ----------------
const rx = [];
for (const band of Object.keys(BANDS)) { const B = BANDS[band];
  for (const fc of [B.min, (B.min + B.max) / 2, B.def, B.max]) for (const dlo of [-2 * B.IF, -B.IF, -0.3 * B.IF, 0, 0.3 * B.IF, B.IF, 1.01 * B.IF, 2 * B.IF, 3 * B.IF]) for (const q of [10, 50, 100, 200]) {
    const s = { band, fc, fLO: fc + dlo, Q: q }; rx.push([s, rxMath(s)]); } }
for (const s of [{ band: 'AM', fc: 1, fLO: 0.2, Q: 50 }, { band: 'AM', fc: 1, fLO: 0.3, Q: 50 }, { band: 'FM', fc: 98.1, fLO: 0.05, Q: 100 }, { band: 'SW', fc: 9.5, fLO: 4, Q: 80 }]) rx.push([s, rxMath(s)]);
rec('rxMath', rx.map(([s, r]) => [s, { ...r, B: undefined }]));

// ---------------- BER ----------------
const es = []; for (let d = -10; d <= 45; d += 0.5) es.push(d); es.push(NaN, Infinity, -Infinity, 1e-9, 0.123456789);
rec('berTheory', Object.keys(DIG).flatMap((sch) => es.map((e) => [[sch, e], berTheory(sch, e)])));
const gl = []; for (let e = -3; e <= 4.01; e += 0.125) gl.push(Math.pow(10, e)); gl.push(0, 1, 2, 4, 25, NaN, -1);
rec('DG.berTheory', ['bpsk', 'bfsk', 'dpsk', 'nfsk', 'psk8', 'qam16', 'bogus'].flatMap((k) => gl.map((g) => [[k, g], DG.berTheory(k, g)])));
const xs = []; for (let x = -6; x <= 12.01; x += 0.25) xs.push(x); xs.push(0.1, 1.9999, 2, 2.0001, 2.9999, 3, 3.0001, 5.123, 8.5, 20, 26.5, 27, 30, Infinity, -Infinity, NaN);
rec('erfc(units)', xs.map((x) => [x, erfc(x)]));
rec('Q(units)', xs.map((x) => [x, Q(x)]));
rec('DG.erfc', xs.map((x) => [x, DG.erfc(x)]));
rec('DG.Q', xs.map((x) => [x, DG.Q(x)]));
rec('DG.Qinv', [1e-15, 1e-12, 1e-9, 1e-6, 1e-4, 1e-3, 0.01, 0.1, 0.25, 0.5, 0.75, 0.9, 0.99, 1 - 1e-9, 0, 1, -1, 2, NaN].map((p) => [p, DG.Qinv(p)]));
rec('DG.gammaFor', ['bpsk', 'bfsk', 'dpsk', 'nfsk', 'psk8', 'qam16'].flatMap((k) => [1e-1, 1e-2, 1e-3, 1e-5, 1e-7, 1e-9, 0.4, 0.5, 0, NaN].map((p) => [[k, p], DG.gammaFor(k, p)])));

let rev = 'unknown'; try { rev = execSync('git rev-parse --short HEAD', { encoding: 'utf8' }).trim(); } catch (e) {}
const meta = { capturedAt: rev, capturedBy: 'tests/engine/legacy-capture.mjs', note: 'values returned by the app functions before P1-2 replaced them with calls into src/engine/; Infinity, -Infinity, NaN and -0 are the strings "Infinity", "-Infinity", "NaN", "-0"', counts: Object.fromEntries(Object.entries(cases).map(([k, v]) => [k, v.length])) };
fs.writeFileSync(out, JSON.stringify({ meta, cases }) + '\n');
console.log('captured', Object.values(meta.counts).reduce((a, b) => a + b, 0), 'cases from', rev, '->', out);
