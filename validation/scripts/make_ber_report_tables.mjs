#!/usr/bin/env node
// Prints the result tables of docs/validation/VALIDATION_REPORT.md as GitHub markdown, read from the committed result directories only. No number is typed by hand.
//   node validation/scripts/make_ber_report_tables.mjs [--results validation/results/ber] > tables.md
// Exit 2 if a checksum in a run directory does not match (the table would not describe the committed files).
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const i = process.argv.indexOf('--results');
const RES = path.resolve(ROOT, i < 0 ? 'validation/results/ber' : process.argv[i + 1]);
const rj = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const g = (x, d = 4) => (x === 0 ? '0' : Number.isFinite(x) ? (Math.abs(x) < 1e-3 || Math.abs(x) >= 1e6 ? x.toExponential(d - 1) : String(+x.toPrecision(d))) : String(x));
const int = (x) => String(x).replace(/\B(?=(\d{3})+(?!\d))/g, ',');

const runs = fs.readdirSync(RES).filter((d) => fs.existsSync(path.join(RES, d, 'run.json'))).sort().map((d) => {
  const dir = path.join(RES, d);
  for (const line of fs.readFileSync(path.join(dir, 'SHA256SUMS'), 'utf8').split('\n').filter(Boolean)) {
    const [h, f] = line.split(/\s+/); const got = crypto.createHash('sha256').update(fs.readFileSync(path.join(dir, f))).digest('hex');
    if (got !== h) { console.error(`checksum mismatch: ${d}/${f}`); process.exit(2); }
  }
  return { id: d, dir, run: rj(path.join(dir, 'run.json')) };
});
const out = [];
const P = (s = '') => out.push(s);

P('### Runs (every row of every table below comes from these committed directories)');
P();
P('Exit codes are those printed by the commands in the run log of the report; the runners of the first revisions did not store the code in `run.json`, so the column is derived from the counts (FAIL = 0 and no missed control gives 0).');
P();
P('| Run directory | Revision | Set / tier | Clean tree | Comparisons | PASS | FAIL | N/A | Negative controls caught | Missed | Not exercised | Exit |');
P('|---|---|---|---|---|---|---|---|---|---|---|---|');
for (const r of runs) { const c = r.run.counts, n = r.run.negative_controls; P(`| \`${r.id}\` | \`${r.run.revision_id.slice(0, 7)}\` | ${r.run.set} / ${r.run.tier} | ${r.run.working_tree_dirty ? 'NO' : 'yes'} | ${c.rows} | ${c.PASS} | ${c.FAIL} | ${c.NOT_APPLICABLE} | ${n.caught} of ${n.total} | ${n.missed} | ${n.not_exercised ?? 'n/a (not recorded by that runner)'} | ${r.run.exit_code ?? (c.FAIL === 0 && n.missed === 0 ? 0 : 1)} |`); }
P();

const devFull = runs.filter((r) => r.run.set === 'development' && r.run.tier === 'full').pop();
const held = runs.filter((r) => r.run.set === 'heldout').pop();

if (devFull) {
  const L = rj(path.join(devFull.dir, 'ledger.json'));
  P(`### Comparisons by requirement and criterion (development, full tier, \`${devFull.run.revision_id.slice(0, 7)}\`)`);
  P();
  P('| Requirement | Criterion | Quantity | Rows | PASS | N/A | FAIL |');
  P('|---|---|---|---|---|---|---|');
  const grp = new Map();
  for (const r of L) { const k = `${r.requirement_id}|${r.criterion_id}|${r.quantity}`; const x = grp.get(k) || { n: 0, PASS: 0, NOT_APPLICABLE: 0, FAIL: 0, other: 0 }; x.n++; if (x[r.decision] !== undefined) x[r.decision]++; else x.other++; grp.set(k, x); }
  for (const [k, x] of [...grp].sort()) { const [req, cr, q] = k.split('|'); P(`| ${req} | ${cr.replace(/\|/g, '/')} | ${q} | ${x.n} | ${x.PASS} | ${x.NOT_APPLICABLE} | ${x.FAIL}${x.other ? ' (+' + x.other + ' other)' : ''} |`); }
  P();
  P('### Largest residual-to-tolerance ratios (a ratio of 1 would be the tolerance; development, full tier)');
  P();
  P('| Criterion and quantity | Case | Residual | Ratio |');
  P('|---|---|---|---|');
  for (const [k, v] of Object.entries(devFull.run.largest_residual_to_tolerance_ratio || {}).slice(0, 12)) P(`| ${k} | ${v.case_id} | ${g(v.abs_residual)} | ${g(v.ratio, 3)} |`);
  P();
  const simA = rj(path.join(devFull.dir, 'simulations.json')).filter((s) => s.kind === 'appendix_a_bit_level');
  P('### Manuscript Appendix A: 4 SNR values, 100 blocks of 100,000 bit-level decisions each (development, full tier)');
  P();
  P('Intervals: the exact binomial 99.9 % prediction interval for the pooled count; empty fractions come from 100,000 AGGREGATE binomial draws (the adapter; not a bit-level result) and are compared within the manuscript\'s 0.006.');
  P();
  P('| Eb/N0 (dB) | Theory p | Decisions | Expected errors | Observed errors | Observed BER | 99.9 % interval of the count | Inside | Empty fraction (aggregate draws) vs theory P(K=0) | Seed |');
  P('|---|---|---|---|---|---|---|---|---|---|');
  for (const s of simA) {
    const pr = L.find((r) => r.case_id === s.id && /^pooled errors/.test(r.quantity)), ef = L.find((r) => r.case_id === s.id && /^empty-block fraction/.test(r.quantity));
    P(`| ${s.ebn0_db} | ${g(pr.application_outputs.expected / s.decisions_evaluated)} | ${int(s.decisions_evaluated)} | ${g(pr.application_outputs.expected, 6)} | ${int(s.pooled_errors)} | ${g(s.pooled_errors / s.decisions_evaluated)} | [${int(pr.reference_outputs.interval_99p9[0])}, ${int(pr.reference_outputs.interval_99p9[1])}] | ${pr.decision} | ${g(ef.application_outputs.empty_fraction)} vs ${g(ef.reference_outputs.P0)} (${ef.decision}) | ${s.seed} |`);
  }
  P();
  const ext = rj(path.join(devFull.dir, 'simulations.json')).filter((s) => s.kind === 'extended_bit_level');
  P('### Extended grid: 21 cells, 100 blocks of 100,000 bit-level decisions each (development, full tier)');
  P();
  P('| Eb/N0 (dB) | φ (°) | p | Expected errors | Observed | Deviation (σ) | Empty blocks | Dispersion statistic [interval] | Decisions (pooled / empty / dispersion) |');
  P('|---|---|---|---|---|---|---|---|---|');
  for (const s of ext) {
    const pr = L.find((r) => r.case_id === s.id && r.quantity === 'pooled errors'), eb = L.find((r) => r.case_id === s.id && /^blocks with zero errors/.test(r.quantity)), dp = L.find((r) => r.case_id === s.id && /^dispersion of block counts/.test(r.quantity));
    const sd = Math.sqrt(s.decisions_evaluated * s.theoretical_p * (1 - s.theoretical_p));
    P(`| ${s.ebn0_db} | ${s.phase_deg} | ${g(s.theoretical_p)} | ${g(s.expected_pooled, 6)} | ${int(s.pooled_errors)} | ${g((s.pooled_errors - s.expected_pooled) / sd, 3)} | ${s.empty_blocks} | ${dp && dp.reference_outputs.interval ? `${g(dp.application_outputs.statistic, 4)} [${g(dp.reference_outputs.interval[0], 4)}, ${g(dp.reference_outputs.interval[1], 4)}] (df ${dp.reference_outputs.degrees_of_freedom})` : 'not applicable (Np < 100)'} | ${pr.decision} / ${eb.decision} / ${dp ? dp.decision : 'NOT_APPLICABLE'} |`);
  }
  P();
}
if (held) {
  const L = rj(path.join(held.dir, 'ledger.json')), sims = rj(path.join(held.dir, 'simulations.json'));
  P(`### Held-out set, evaluated once (\`${held.run.revision_id.slice(0, 7)}\`; see HELDOUT_EVALUATION.md)`);
  P();
  P('| Cell | Eb/N0 (dB) | φ (°) | p | Expected errors | Observed | Deviation (σ) | Empty blocks | Pooled / empty / dispersion |');
  P('|---|---|---|---|---|---|---|---|---|');
  for (const s of sims.filter((x) => x.kind && x.kind !== 'appendix_a_bit_level')) {
    const pr = L.find((r) => r.case_id === s.id && r.quantity === 'pooled errors'), eb = L.find((r) => r.case_id === s.id && /^blocks with zero errors/.test(r.quantity)), dp = L.find((r) => r.case_id === s.id && /^dispersion of block counts/.test(r.quantity));
    const sd = Math.sqrt(s.decisions_evaluated * s.theoretical_p * (1 - s.theoretical_p));
    P(`| ${s.id} | ${s.ebn0_db} | ${s.phase_deg} | ${g(s.theoretical_p)} | ${g(s.expected_pooled, 6)} | ${int(s.pooled_errors)} | ${g((s.pooled_errors - s.expected_pooled) / sd, 3)} | ${s.empty_blocks} | ${pr ? pr.decision : '-'} / ${eb ? eb.decision : '-'} / ${dp ? dp.decision : 'NOT_APPLICABLE'} |`);
  }
  P();
}
for (const r of runs.filter((x) => x.run.tier === 'full')) {
  P(`### Negative controls (${r.run.set}, ${r.run.tier}, \`${r.run.revision_id.slice(0, 7)}\`)`);
  P();
  P('| Control | What the wrong implementation does | Caught / applicable cases | Result |');
  P('|---|---|---|---|');
  for (const n of rj(path.join(r.dir, 'negative_controls.json'))) P(`| ${n.id} | ${n.description} | ${n.caught} / ${n.total}${n.detail ? ' (' + n.detail + ')' : ''} | ${n.total === 0 ? 'NOT EXERCISED: no applicable case in this set' + (n.decision === 'PASS' ? ' (the runner of that revision stored it as caught; read it as not exercised)' : '') : n.decision === 'PASS' ? 'caught' : 'MISSED'} |`);
  P();
}
const fdir = path.join(RES, 'fault-injection');
if (fs.existsSync(fdir)) {
  P('### Fault injection (faults added one at a time to a copy of the code; the working tree is never modified)');
  P();
  P('| File | Faults | Detected | Survived | Control |');
  P('|---|---|---|---|---|');
  for (const f of fs.readdirSync(fdir).filter((x) => x.endsWith('.json')).sort()) { const j = rj(path.join(fdir, f)); const sm = j.summary || j; P(`| \`${f}\` | ${sm.mutants} | ${sm.detected} | ${(sm.survived || []).join(', ') || 'none'} | ${sm.control} |`); }
  P();
}
console.log(out.join('\n'));
