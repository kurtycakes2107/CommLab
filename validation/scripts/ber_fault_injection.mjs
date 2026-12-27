#!/usr/bin/env node
// Fault injection for the BER validation: each mutant is one deliberate defect in a COPY of src/engine/ber-validation.js. The unit tests and the
// comparison runner are run against the copy; the mutant is DETECTED when any of them fails. Survivors are reported, never hidden, and are not
// "fixed" by loosening a tolerance: each is classified afterwards as an equivalent mutant (no observable difference) or as a gap in the checks.
//
//   node validation/scripts/ber_fault_injection.mjs [--out FILE] [--only M01,M02]
//
// The working tree is never modified: the mutant lives in a temporary mirror (src/engine copied; fixtures, tests, node_modules linked).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const arg = (name, dflt) => { const i = process.argv.indexOf('--' + name); return i < 0 ? dflt : process.argv[i + 1]; };
const only = (arg('only', '') || '').split(',').filter(Boolean);
const ENGINE = fs.readFileSync(path.join(ROOT, 'src/engine/ber-validation.js'), 'utf8');

/** id, what the defect models, [old, new] replacement (old must occur exactly once), channels that are expected to be able to see it. */
const MUTANTS = [
  { id: 'M01', what: 'noise variance 1/gamma instead of 1/(2 gamma) (the 3 dB error), in the noise scale used by the simulator and by decideBlock', full: true,
    edit: ['Math.sqrt(1 / (2 * ebn0DbToGamma(ebn0Db)))', 'Math.sqrt(1 / ebn0DbToGamma(ebn0Db))'] },
  { id: 'M02', what: 'theory p = erfc(x) instead of 0.5 erfc(x)', edit: ['  return 0.5 * erfc(x);\n}\nconst SQRT_PI', '  return erfc(x);\n}\nconst SQRT_PI'] },
  { id: 'M03', what: 'wrong phase factor: cos^2(phi) in the erfc argument', edit: ['Math.sqrt(ebn0DbToGamma(ebn0Db)) * cosDeg(phaseDeg);\n  return 0.5 * erfc(x);', 'Math.sqrt(ebn0DbToGamma(ebn0Db)) * cosDeg(phaseDeg) ** 2;\n  return 0.5 * erfc(x);'] },
  { id: 'M04', what: 'phase given in degrees but passed to Math.cos as radians', edit: ['Math.sqrt(ebn0DbToGamma(ebn0Db)) * cosDeg(phaseDeg);\n  return 0.5 * erfc(x);', 'Math.sqrt(ebn0DbToGamma(ebn0Db)) * Math.cos(phaseDeg);\n  return 0.5 * erfc(x);'] },
  { id: 'M05', what: 'two-sided z (alpha/2) used for the one-sided Wald/Wilson bounds', edit: ['qinv(1 - confidence); }', 'qinv((1 - confidence) / 2); }'] },
  { id: 'M06', what: 'exact k = 0 bound by the first-order formula -ln(1 - C)/N', edit: ['-Math.expm1(Math.log1p(-confidence) / N)', '-Math.log1p(-confidence) / N'] },
  { id: 'M07', what: 'Clopper-Pearson beta parameters shifted: (k, N - k + 1) instead of (k + 1, N - k)', edit: ['betaQuantile(confidence, k + 1, N - k)', 'betaQuantile(confidence, k, N - k + 1)'] },
  { id: 'M08', what: 'Wilson score centre term z^2/N instead of z^2/(2N)', edit: ['(u + (z * z) / (2 * N) + z *', '(u + (z * z) / N + z *'] },
  { id: 'M09', what: 'Wilson bound at k = N left to floating-point rounding (not defined as 1)', edit: ['function wilsonAt(k, N, z) { if (k === N) return 1; const u', 'function wilsonAt(k, N, z) { const u'] },
  { id: 'M10', what: 'N_min computed with log(1 - x) instead of log1p(-x) (cancellation for small targets)', edit: ['ceilRatio(Math.log1p(-confidence), Math.log1p(-target))', 'ceilRatio(Math.log(1 - confidence), Math.log(1 - target))'] },
  { id: 'M11', what: 'N_detect computed with log(1 - p) instead of log1p(-p)', edit: ['ceilRatio(Math.log1p(-confidence), Math.log1p(-p))', 'ceilRatio(Math.log(1 - confidence), Math.log(1 - p))'] },
  { id: 'M12', what: 'ln P(K=0) computed as N log(1 - p) instead of N log1p(-p)', edit: ['N * Math.log1p(-p);', 'N * Math.log(1 - p);'] },
  { id: 'M13', what: 'tie convention: sign(0) = -1 in decideBlock', edit: ['d = y >= 0 ? 1 : -1', 'd = y > 0 ? 1 : -1'] },
  { id: 'M14', what: 'noise stream shares the bit stream (same tag)', full: true, edit: ['makeNormal(makeStream(seed, block, 2))', 'makeNormal(makeStream(seed, block, 1))'] },
  { id: 'M15', what: 'every block reuses block index 0 (identical blocks)', full: true, edit: ['bitStream = makeStream(seed, block, 1), normal = makeNormal(makeStream(seed, block, 2))', 'bitStream = makeStream(seed, 0, 1), normal = makeNormal(makeStream(seed, 0, 2))'] },
  { id: 'M16', what: 'empty blocks left out of the pooled totals', full: true, edit: ['out.decisionsEvaluated += snap.decisionsEvaluated; out.errors += snap.errors;', 'if (snap.errors > 0) { out.decisionsEvaluated += snap.decisionsEvaluated; out.errors += snap.errors; }'] },
  { id: 'M17', what: 'simulated decision made on the wrong side (error when y > 0 for s = +1)', full: true, edit: ['if (s > 0 ? y < 0 : y >= 0) errors++;', 'if (s > 0 ? y > 0 : y <= 0) errors++;'] },
  { id: 'M18', what: 'a run that is cancelled still reports status complete', edit: ["out.status = 'cancelled';", "out.status = 'complete';"] },
  { id: 'M19', what: 'seed ignored: every run uses seed 1', full: true, edit: ['usedSeed = seed === undefined ? generateSeed() : finiteNumber(seed, \'seed\')', 'usedSeed = 1'] },
  { id: 'M20', what: 'exact coverage counts the lower tail instead of the upper (cum > alpha)', edit: ['if (jExact === Infinity && cum >= alpha)', 'if (jExact === Infinity && cum > 1 - alpha)'] },
];

function mirror(dir, mutated) {
  fs.mkdirSync(path.join(dir, 'src'), { recursive: true });
  fs.cpSync(path.join(ROOT, 'src/engine'), path.join(dir, 'src/engine'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'src/engine/ber-validation.js'), mutated);
  for (const f of ['package.json', 'vite.config.js']) fs.copyFileSync(path.join(ROOT, f), path.join(dir, f));
  fs.symlinkSync(path.join(ROOT, 'node_modules'), path.join(dir, 'node_modules'));
  fs.mkdirSync(path.join(dir, 'tests/engine'), { recursive: true });
  fs.copyFileSync(path.join(ROOT, 'tests/engine/ber-validation.test.js'), path.join(dir, 'tests/engine/ber-validation.test.js'));
  fs.mkdirSync(path.join(dir, 'validation/scripts'), { recursive: true });
  fs.copyFileSync(path.join(ROOT, 'validation/scripts/run_ber_validation.mjs'), path.join(dir, 'validation/scripts/run_ber_validation.mjs'));
  for (const d of ['validation/cases', 'validation/reference_cases', 'validation/reference']) { fs.mkdirSync(path.dirname(path.join(dir, d)), { recursive: true }); fs.symlinkSync(path.join(ROOT, d), path.join(dir, d)); }
}
const run = (cmd, args, cwd, timeout) => { const r = spawnSync(cmd, args, { cwd, encoding: 'utf8', timeout, maxBuffer: 64 * 1024 * 1024 }); return { code: r.status, out: (r.stdout || '') + (r.stderr || '') }; };

// sanity: the unmutated copy must pass through exactly the same harness, otherwise a "detected" mutant means nothing
const results = [];
async function main() {
  const tmpBase = fs.mkdtempSync(path.join(os.tmpdir(), 'ber-mut-'));
  try {
    const cases = [{ id: 'M00', what: 'control: the unmutated engine (must NOT be detected)', edit: null }, ...MUTANTS].filter((m) => !only.length || only.includes(m.id) || m.id === 'M00');
    for (const m of cases) {
      let src = ENGINE;
      if (m.edit) { const n = src.split(m.edit[0]).length - 1; if (n !== 1) { results.push({ id: m.id, what: m.what, status: 'INVALID', reason: `the text to replace occurs ${n} times, not once` }); continue; } src = src.replace(m.edit[0], () => m.edit[1]); }
      const dir = path.join(tmpBase, m.id); mirror(dir, src);
      const channels = {};
      const unit = run('npx', ['vitest', 'run', 'tests/engine/ber-validation.test.js', '--reporter=dot'], dir, 300000);
      channels.unit_tests = { detected: unit.code !== 0, failed: (unit.out.match(/(\d+) failed/) || [])[1] ? Number(unit.out.match(/(\d+) failed/)[1]) : 0 };
      const quick = run('node', ['validation/scripts/run_ber_validation.mjs', '--set', 'development', '--tier', 'quick', '--out', path.join(dir, 'out-quick')], dir, 300000);
      channels.runner_quick = { detected: quick.code !== 0, exit: quick.code, first: (quick.out.split('\n').find((l) => /FAIL|MISSED/.test(l)) || '').slice(0, 200) };
      if (m.full || m.id === 'M00') { const full = run('node', ['validation/scripts/run_ber_validation.mjs', '--set', 'development', '--tier', 'full', '--out', path.join(dir, 'out-full')], dir, 590000); channels.runner_full = { detected: full.code !== 0, exit: full.code, first: (full.out.split('\n').find((l) => /FAIL|MISSED/.test(l)) || '').slice(0, 200) }; }
      const detected = Object.values(channels).some((c) => c.detected);
      results.push({ id: m.id, what: m.what, status: m.id === 'M00' ? (detected ? 'CONTROL_FAILED' : 'CONTROL_OK') : detected ? 'DETECTED' : 'SURVIVED', channels });
      console.log(`${m.id} ${results[results.length - 1].status}  ${Object.entries(channels).map(([k, v]) => `${k}:${v.detected ? 'caught' : 'quiet'}`).join(' ')}  ${m.what}`);
      fs.rmSync(dir, { recursive: true, force: true });
    }
  } finally { fs.rmSync(tmpBase, { recursive: true, force: true }); }
  const mut = results.filter((r) => r.id !== 'M00'), summary = { mutants: mut.length, detected: mut.filter((r) => r.status === 'DETECTED').length, survived: mut.filter((r) => r.status === 'SURVIVED').map((r) => r.id), invalid: mut.filter((r) => r.status === 'INVALID').map((r) => r.id), control: (results.find((r) => r.id === 'M00') || {}).status };
  const outFile = arg('out', null);
  if (outFile) { fs.mkdirSync(path.dirname(path.resolve(outFile)), { recursive: true }); fs.writeFileSync(outFile, JSON.stringify({ schema_version: 'commslab.ber.fault_injection/1', node: process.version, summary, results }, null, 1) + '\n'); }
  console.log(JSON.stringify(summary));
  process.exit(summary.control === 'CONTROL_OK' && !summary.invalid.length ? (summary.survived.length ? 1 : 0) : 2);
}
main();
