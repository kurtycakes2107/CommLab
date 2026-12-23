// Characterisation capture for plan item P1-5. NOT part of the test run.
//
// Records what the Digital Lab's own random-number and Monte Carlo functions (DG.rng, DG.gauss, DG.mcBpsk, DG.bitsFor in
// src/digital/digital-lab.js) returned BEFORE they were replaced by calls into src/engine/statistics.js. The result is
// tests/fixtures/legacy-montecarlo.json, which tests/engine/statistics.test.js compares the new code against.
// To reproduce: check out the commit named in the fixture's meta.capturedAt (the last one before P1-5), `npm ci`, run
//   node tests/engine/legacy-capture-mc.mjs tests/fixtures/legacy-montecarlo.json
// Run on any later commit it would capture the NEW functions and the comparison would prove nothing, so the fixture is committed, not regenerated.
import fs from 'node:fs';
import { execSync } from 'node:child_process';
import '../../src/all.js';
import { DG } from '../../src/digital/digital-lab.js';

const out = process.argv[2]; if (!out) { console.error('usage: node tests/engine/legacy-capture-mc.mjs <out.json>'); process.exit(2); }
const seeds = [0, 1, 2, 7, 42, 12345, 2147483647, 4294967295];
const cases = {
  rng: seeds.map((s) => { const R = DG.rng(s); return { seed: s, first: Array.from({ length: 24 }, () => R()) }; }),
  gauss: seeds.map((s) => { const R = DG.rng(s); return { seed: s, first: Array.from({ length: 24 }, () => DG.gauss(R)) }; }),
  mcBpsk: [],
  bitsFor: [0.1, 0.01, 1e-3, 1e-5, 3.8721e-6, 1e-8].map((b) => ({ ber: b, bits: DG.bitsFor(b) })),
};
for (const db of [0, 2, 4, 6, 8]) for (const n of [1000, 20000, 100000]) for (const seed of [1, 2, 3, 42]) {
  const r = DG.mcBpsk(Math.pow(10, db / 10), n, seed);
  cases.mcBpsk.push({ ebn0Db: db, n, seed, errors: r.errors, ber: r.ber, lo: r.lo, hi: r.hi });
}
// the 0-error case and the all-error limit, which the Wilson formula treats specially
const z = DG.mcBpsk(Math.pow(10, 1.2), 10, 5); cases.mcBpsk.push({ ebn0Db: 12, n: 10, seed: 5, errors: z.errors, ber: z.ber, lo: z.lo, hi: z.hi });
const meta = { capturedAt: execSync('git rev-parse HEAD').toString().trim(), note: 'outputs of DG.rng, DG.gauss, DG.mcBpsk, DG.bitsFor from src/digital/digital-lab.js before P1-5' };
fs.writeFileSync(out, JSON.stringify({ meta, cases }, null, 1));
console.log('wrote', out, Object.fromEntries(Object.entries(cases).map(([k, v]) => [k, v.length])));
