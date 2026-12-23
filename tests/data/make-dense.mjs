// Builds the two derived fixtures from the one the app generated:
//   userdata-35.1.0-dense.json   the generated data plus filled progress maps, written from the store schemas read in the 35.1.0 source (SYNTHETIC additions, listed in meta.synthetic)
//   userdata-legacy-v1.json      only the old learning-platform key comms-lms-v1 (the format migrated by loadStore), SYNTHETIC
// These are shaped like what 35.1.0 writes, so that a build's handling of populated stores can be tested; they are not recorded from a person.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const dir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../fixtures');
const gen = JSON.parse(fs.readFileSync(path.join(dir, 'userdata-35.1.0-generated.json'), 'utf8'));
const T = 1766400000000;   // 2025-12-22T10:40:00Z, a fixed instant so the file is reproducible
const d = JSON.parse(JSON.stringify(gen)); const s = d.storage; const synthetic = [];
const put = (k, f, what) => { const o = JSON.parse(s[k] || '{}'); f(o); s[k] = JSON.stringify(o); synthetic.push(k + ': ' + what); };
put('comms-lms-v2', (o) => { o.xp = 340; o.best = { P1: 92, P2: 85, P3: 70, P4: 55, M1: 88, M2: 81 }; o.cc = { 'P-01': 100, 'P-02': 80, 'M-01': 100 }; o.pr = { 'P-01': 75, 'M-01': 60 }; o.bee = { matches: 5, wins: 3, high: 120, correct: 31, total: 40 }; }, 'best, cc, pr, bee, xp');
put('comms-lab-v1', (o) => { o.solved = { das: 2, 'mw-fresnel': 1, 'dt-hole': 3, fo: 1 }; }, 'solved');
put('comms-audit-v1', (o) => { o.rev = { 'G:Bandwidth': { v: 'a', n: 'Dr Example', r: 'Lecturer', c: '', t: T, h: '' }, 'G:Noise figure (NF)': { v: 'c', n: 'Dr Example', r: 'Lecturer', c: 'Define at 290 K.', t: T + 60000, h: '' } }; }, 'rev (2 sign-offs)');
put('comms-mock-v1', (o) => { o.hist = [{ t: T, n: 20, right: 14, blank: 1, secs: 840, limit: 1800, reason: 'done', subj: { Principles: [10, 8], Modulation: [10, 6] }, kinds: { num: [8, 5], mcq: [12, 9] } }]; }, 'hist (1 attempt)');
put('comms-depth-v1', (o) => { o.mc = { ...(o.mc || {}), 'B2-3': 1, 'B4-3': 0, 'B1-1': 1 }; o.prac = { 'am-index': { n: 4, ok: 3 }, 'carson': { n: 2, ok: 1 } }; o.dsg = { 'D-fm-link': { best: 85, runs: 2 } }; o.fig = true; }, 'mc, prac, dsg, fig (shapes read from practice-ui.js dSet calls; the ids are examples)');
d.meta = { ...d.meta, derivedFrom: 'userdata-35.1.0-generated.json', synthetic, note: 'generated data plus synthetic fills, see synthetic' };
fs.writeFileSync(path.join(dir, 'userdata-35.1.0-dense.json'), JSON.stringify(d, null, 1) + '\n');
const legacy = { meta: { synthetic: ['comms-lms-v1: the pre-v2 learning store, lesson ids A1..C4 as migrated by loadStore'], note: 'SYNTHETIC' }, storage: { 'comms-lms-v1': JSON.stringify({ name: 'Old Learner', xp: 220, best: { A1: 90, A2: 80, B1: 85, C3: 70 }, bee: { matches: 2, wins: 1, high: 60, correct: 12, total: 20 } }) } };
fs.writeFileSync(path.join(dir, 'userdata-legacy-v1.json'), JSON.stringify(legacy, null, 1) + '\n');
console.log('dense:', synthetic.length, 'synthetic fills; sizes', Object.values(s).reduce((a, v) => a + v.length, 0), 'chars');
