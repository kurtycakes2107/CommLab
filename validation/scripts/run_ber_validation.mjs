#!/usr/bin/env node
// BER validation runner: compares the PRODUCTION engine (src/engine/ber-validation.js) with the independent references and writes a case ledger.
//
//   node validation/scripts/run_ber_validation.mjs --set development|heldout [--tier quick|full] [--out DIR] [--require-clean]
//
// quick  every deterministic comparison (theory, bounds, coverage, sizing, fixtures, malformed input, repeatability) and the numeric negative controls.
// full   quick + the seeded BIT-LEVEL simulations (Appendix A: 4 SNR values; the 21 extended cells, or the held-out cells) + the simulation negative controls.
//
// The acceptance rules are the frozen T1 to T12 and the statistical rules of docs/validation/VALIDATION_PLAN.md. Nothing here changes a tolerance.
// The reference values are read from validation/reference_cases/ber-*.json and are never computed here; the manifests are inputs only.
// A stochastic cell is run ONCE with its manifest seed. A failure is reported as a failure, never rerun.
// Exit code: 0 all required cases PASS and no negative control was MISSED (a control with no applicable case in the set is listed as NOT EXERCISED, never as caught); 1 otherwise; 2 setup problem (digest mismatch, missing file).
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import * as B from '../../src/engine/ber-validation.js';
import { erfc } from '../../src/engine/digital.js';
import { EngineeringError } from '../../src/engine/quantity.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const arg = (name, dflt) => { const i = process.argv.indexOf('--' + name); return i < 0 ? dflt : (process.argv[i + 1] && !process.argv[i + 1].startsWith('--') ? process.argv[i + 1] : true); };
const SET = arg('set', 'development'), TIER = arg('tier', 'quick'), REQUIRE_CLEAN = process.argv.includes('--require-clean');
if (!['development', 'heldout'].includes(SET) || !['quick', 'full'].includes(TIER)) { console.error('usage: --set development|heldout --tier quick|full'); process.exit(2); }

const sha256File = (f) => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const sh = (c) => { try { return execSync(c, { cwd: ROOT, stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim(); } catch { return ''; } };
const EPS = 2.220446049250313e-16, yieldFn = () => Promise.resolve();

// ---- inputs and their digests --------------------------------------------------------------------------------------------------------------------
const casesDir = path.join(ROOT, 'validation/cases/ber'), refDir = path.join(ROOT, 'validation/reference_cases');
const manifestPath = path.join(casesDir, `manifest-${SET}.json`), refPath = path.join(refDir, `ber-reference-${SET}.json`), bitPath = path.join(refDir, `ber-bit-fixtures-${SET}.json`);
const digests = {};
for (const f of [manifestPath, refPath, bitPath]) { if (!fs.existsSync(f)) { console.error('missing ' + f); process.exit(2); } digests[path.relative(ROOT, f)] = sha256File(f); }
const listed = new Map();
for (const sums of ['SHA256SUMS', 'FIXTURE_SHA256SUMS']) for (const line of fs.readFileSync(path.join(casesDir, sums), 'utf8').split('\n')) { const m = line.match(/^([0-9a-f]{64})\s+(\S+)$/); if (m) listed.set(m[2].replace(/^\.\//, ''), m[1]); }
for (const [f, d] of Object.entries(digests)) {
  const key = f.replace(/^validation\//, '').replace(/^cases\/ber\//, '');
  const want = listed.get(path.basename(f)) || listed.get(key) || listed.get(f.replace(/^validation\//, ''));
  if (want !== d) { console.error(`digest mismatch for ${f}: recorded ${want}, file ${d}. The frozen inputs changed; stop.`); process.exit(2); }
}
const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8')), REF = JSON.parse(fs.readFileSync(refPath, 'utf8')), BITS = JSON.parse(fs.readFileSync(bitPath, 'utf8'));
const dirty = sh('git status --porcelain').split('\n').filter(Boolean);
if (REQUIRE_CLEAN && dirty.length) { console.error('the working tree is not clean; evidence runs need a clean tree:\n' + dirty.join('\n')); process.exit(2); }
const revision = sh('git rev-parse HEAD') || 'unknown';
const runId = `${new Date().toISOString().replace(/[-:]/g, '').replace(/\..*/, 'Z')}-${revision.slice(0, 8)}-${SET}-${TIER}`;
const outDir = path.resolve(arg('out', path.join(ROOT, 'validation/results/ber', runId)));
fs.mkdirSync(outDir, { recursive: true });
const t0 = Date.now(), timestamp = new Date().toISOString();

// ---- the ledger ----------------------------------------------------------------------------------------------------------------------------------
const rows = [], negatives = [], simulations = [];
const num = (s) => (typeof s === 'string' ? (s === '-inf' ? -Infinity : Number.parseFloat(s)) : s);
function row(r) {
  const full = { case_id: r.case_id, requirement_id: r.requirement, criterion_id: r.criterion, quantity: r.quantity, units: r.units || '1', revision_id: revision, reference_revision: digests[path.relative(ROOT, refPath)].slice(0, 16),
    replicate_id: r.replicate ?? 0, configured_inputs: r.inputs, measured_inputs: null, reference_outputs: r.ref, application_outputs: r.app, instrument_id: null, timestamp,
    signed_residual: r.residual ?? null, abs_residual: r.residual == null ? null : Math.abs(r.residual), tolerance: r.tol ?? null, tolerance_kind: r.tolKind || null,
    uncertainty_basis: 'numerical tolerance (frozen, VALIDATION_PLAN.md section 3); not a physical acceptance rule', decision: r.decision, reason: r.reason || '',
    evidence_class: r.evidence || 'APP_NUMERICAL vs REFERENCE_NUMERICAL', seed: r.seed ?? null, raw_file_digest: r.digest || null, calibration_status: 'not_applicable', exclusions: r.exclusions || [] };
  rows.push(full); return full;
}
/** Compare two numbers under |Δ| <= abs + rel·|ref|; the stated tolerance is recorded with the row. */
function cmp(r, app, ref, { abs = 0, rel = 0 }) {
  const residual = app - ref, tol = abs + rel * Math.abs(ref);
  const ok = Number.isFinite(app) && Number.isFinite(ref) ? Math.abs(residual) <= tol : app === ref;
  return row({ ...r, app: { value: app }, ref: { value: ref, ...(r.refExtra || {}) }, residual: Number.isFinite(residual) ? residual : null, tol, tolKind: `abs ${abs}${rel ? ` + rel ${rel}` : ''}`, decision: ok ? 'PASS' : 'FAIL', reason: ok ? '' : `|app - ref| = ${Math.abs(residual)} exceeds ${tol}` });
}
const exact = (r, app, ref) => row({ ...r, app: { value: app }, ref: { value: ref }, residual: typeof app === 'number' && typeof ref === 'number' ? app - ref : null, tol: 0, tolKind: 'exact', decision: JSON.stringify(app) === JSON.stringify(ref) ? 'PASS' : 'FAIL', reason: JSON.stringify(app) === JSON.stringify(ref) ? '' : `app ${JSON.stringify(app)} != ref ${JSON.stringify(ref)}` });

// ---- T1 to T4: theory ----------------------------------------------------------------------------------------------------------------------------
for (const t of REF.theory || []) {
  const inp = { ebn0_db: t.ebn0_db, phase_deg: t.phase_deg, N: t.N }, p = B.berBpskPhase(t.ebn0_db, t.phase_deg), x2 = t.x * t.x;
  const worst = Math.max(Math.abs(p - t.p_mp), Math.abs(p - t.p_scipy_erfc), Math.abs(p - t.p_scipy_ndtr));
  row({ case_id: t.id, requirement: 'R01.1', criterion: 'T1', quantity: 'p', inputs: inp, app: { value: p }, ref: { p_mp: t.p_mp, p_scipy_erfc: t.p_scipy_erfc, p_scipy_ndtr: t.p_scipy_ndtr }, residual: p - t.p_mp, tol: 1e-13, tolKind: 'abs, against all three references',
    decision: worst <= 1e-13 ? 'PASS' : 'FAIL', reason: worst <= 1e-13 ? '' : `largest |Δ| over the three references ${worst}`, digest: digests[path.relative(ROOT, refPath)] });
  cmp({ case_id: t.id, requirement: 'R01.2', criterion: 'T2', quantity: 'ln p', inputs: inp }, B.lnBerBpskPhase(t.ebn0_db, t.phase_deg), num(t.ln_p_mp), { abs: 1e-12 + 8 * EPS * x2 });
  const lnp0 = B.lnProbZeroErrorsBpsk(t.ebn0_db, t.phase_deg, t.N), refp0 = num(t.ln_P0_mp);
  if (Number.isFinite(refp0)) cmp({ case_id: t.id, requirement: 'R01.4', criterion: 'T3', quantity: 'ln P(K=0)', inputs: inp }, lnp0, refp0, { abs: (1e-12 + 8 * EPS * x2) * Math.max(1, Math.abs(refp0)) });
  else row({ case_id: t.id, requirement: 'R01.4', criterion: 'T3', quantity: 'ln P(K=0)', inputs: inp, app: { value: lnp0 }, ref: { value: '1 - p below 1e-60 (not representable in the reference either)' }, tol: null, tolKind: 'one-sided: app < -1e7', decision: lnp0 < -1e7 ? 'PASS' : 'FAIL', reason: lnp0 < -1e7 ? '' : 'P(K=0) should be astronomically small' });
  if (t.p_mp > 0 && t.p_mp < 0.5 && Number.isFinite(refp0)) cmp({ case_id: t.id, requirement: 'R01.4', criterion: 'T3', quantity: 'ln P(K=0) from p alone, lnProbZeroErrors(N, p)', inputs: { ...inp, p: t.p_mp } }, B.lnProbZeroErrors(t.N, t.p_mp), refp0, { abs: (1e-12 + 8 * EPS * x2) * Math.max(1, Math.abs(refp0)) });
  const ek = B.expectedErrors(t.N, Math.min(1, p));
  cmp({ case_id: t.id, requirement: 'R01.4', criterion: 'T4', quantity: 'E[K] = N p', inputs: inp }, ek, t.expected_errors_Np, { abs: 1e-300, rel: 1e-12 + 1e-12 + 8 * EPS * x2 });
}
for (const a of REF.appendix_a || []) {
  const inp = { ebn0_db: a.ebn0_db, phase_deg: 0, N: manifest.N };
  cmp({ case_id: a.id, requirement: 'R01.1', criterion: 'T1', quantity: 'p', inputs: inp }, B.berBpskPhase(a.ebn0_db, 0), a.p_mp, { abs: 1e-13 });
  cmp({ case_id: a.id, requirement: 'R01.4', criterion: 'T3', quantity: 'ln P(K=0)', inputs: inp }, B.lnProbZeroErrorsBpsk(a.ebn0_db, 0, manifest.N), num(a.ln_P0_mp), { abs: (1e-12 + 8 * EPS * 10 ** (a.ebn0_db / 10)) * Math.max(1, Math.abs(num(a.ln_P0_mp))) });
}

// ---- the extended cells: p, E[K], P0, coverage thresholds, N_detect ---------------------------------------------------------------------------------
for (const e of REF.extended || []) {
  const inp = { ebn0_db: e.ebn0_db, phase_deg: e.phase_deg, N: e.N, confidence: 1 - e.alpha }, p = B.berBpskPhase(e.ebn0_db, e.phase_deg), x2 = (10 ** (e.ebn0_db / 10)) * Math.cos(e.phase_deg * Math.PI / 180) ** 2;
  cmp({ case_id: e.id, requirement: 'R01.1', criterion: 'T1', quantity: 'p', inputs: inp }, p, e.p_mp, { abs: 1e-13 });
  cmp({ case_id: e.id, requirement: 'R01.4', criterion: 'T4', quantity: 'E[K]', inputs: inp }, B.expectedErrors(e.N, p), e.expected_errors_Np, { rel: 2e-12 + 8 * EPS * x2 });
  cmp({ case_id: e.id, requirement: 'R01.4', criterion: 'T3', quantity: 'ln P(K=0)', inputs: inp }, B.lnProbZeroErrorsBpsk(e.ebn0_db, e.phase_deg, e.N), num(e.ln_P0_mp), { abs: (1e-12 + 8 * EPS * x2) * Math.max(1, Math.abs(num(e.ln_P0_mp))) });
  const cov = B.coverageOfBounds(e.N, p, 1 - e.alpha);
  for (const m of ['exact', 'wald', 'wilson']) cmp({ case_id: e.id, requirement: 'R02.4', criterion: 'T7', quantity: `coverage of the one-sided ${m} bound`, inputs: inp, refExtra: { value_string: e.coverage[m + '_str'] } }, cov[m], e.coverage[m], { abs: 1e-9 });
  for (const m of ['exact', 'wald', 'wilson']) exact({ case_id: e.id, requirement: 'R02.4', criterion: 'T8', quantity: `smallest error count whose ${m} bound reaches p`, inputs: inp }, cov.thresholds[m], e.thresholds[m + '_j']);
  row({ case_id: e.id, requirement: 'R02.4', criterion: 'T7', quantity: 'exact coverage >= 0.95', inputs: inp, app: { value: cov.exact }, ref: { value: '>= 0.95 - 1e-9' }, residual: cov.exact - 0.95, tol: 1e-9, tolKind: 'one-sided', decision: cov.exact >= 0.95 - 1e-9 ? 'PASS' : 'FAIL' });
  cmp({ case_id: e.id, requirement: 'R02.3', criterion: 'T7', quantity: 'exact coverage, series vs incomplete beta', inputs: inp }, cov.exact, cov.exactViaBeta, { abs: 1e-9 });
  row({ case_id: e.id, requirement: 'R02.4', criterion: 'T7', quantity: 'probability mass beyond the summed support', inputs: inp, app: { value: cov.massBeyond }, ref: { value: '<= 1e-12 (reported)' }, residual: cov.massBeyond, tol: 1e-12, tolKind: 'one-sided', decision: cov.massBeyond <= 1e-12 ? 'PASS' : 'FAIL' });
  const d = B.nDetect(p, 1 - e.alpha);
  exact({ case_id: e.id, requirement: 'R02.5', criterion: 'T9', quantity: 'N_detect', units: 'decisions', inputs: inp }, d.n, e.n_detect);
  row({ case_id: e.id, requirement: 'R02.5', criterion: 'T9', quantity: 'N_detect neighbours verified', inputs: inp, app: { n: d.n, ambiguous: d.ambiguous, P_at_n: 1 - Math.pow(1 - p, d.n), P_at_n_minus_1: d.n > 1 ? 1 - Math.pow(1 - p, d.n - 1) : null }, ref: { requirement: 'P(>=1 error) >= 1 - alpha at n, below it at n-1' },
    tol: null, tolKind: 'inequality', decision: !d.ambiguous && 1 - Math.pow(1 - p, d.n) >= (1 - e.alpha) - 1e-9 && (d.n === 1 || 1 - Math.pow(1 - p, d.n - 1) < (1 - e.alpha) + 1e-9) ? 'PASS' : 'FAIL' });
}

// ---- upper bounds, sizing, stress ---------------------------------------------------------------------------------------------------------------------
for (const u of REF.upper_bounds || []) {
  const inp = { k: u.k, N: u.N, confidence: u.confidence }, b = B.upperBounds(u.k, u.N, u.confidence);
  cmp({ case_id: u.id, requirement: 'R02.1', criterion: 'T5', quantity: 'z (one-sided)', inputs: inp }, b.z, Number.parseFloat(u.z_one_sided), { rel: 1e-12 });
  cmp({ case_id: u.id, requirement: 'R02.1', criterion: 'T5', quantity: 'Wald upper bound', inputs: inp }, b.wald, u.wald, { rel: 1e-12 });
  cmp({ case_id: u.id, requirement: 'R02.1', criterion: 'T5', quantity: 'Wilson upper bound', inputs: inp }, b.wilson, u.wilson, { rel: 1e-12 });
  cmp({ case_id: u.id, requirement: 'R02.1', criterion: 'T6', quantity: 'exact upper bound (beta quantile)', inputs: inp, refExtra: { value_string: u.exact_str } }, b.exact, u.exact, { rel: 1e-9 });
  cmp({ case_id: u.id, requirement: 'R02.3', criterion: 'T6', quantity: 'exact upper bound (bisection on the binomial tail)', inputs: inp }, b.exactByTail, u.exact, { rel: 1e-9 });
  cmp({ case_id: u.id, requirement: 'R02.3', criterion: 'T6', quantity: 'beta route vs tail route', inputs: inp }, b.exact, b.exactByTail, { rel: 1e-9 });
}
if (REF.sizing) {
  for (const r of REF.sizing.min_n_zero_count) {
    const m = B.nMinZeroCount(r.target, r.confidence), inp = { target: r.target, confidence: r.confidence };
    exact({ case_id: `NMIN-${r.target}-${r.confidence}`, requirement: 'R02.5', criterion: 'T9', quantity: 'N_min (zero-count upper bound <= target)', units: 'decisions', inputs: inp }, m.n, r.n_min);
    row({ case_id: `NMIN-${r.target}-${r.confidence}`, requirement: 'R02.5', criterion: 'T9', quantity: 'N_min neighbours', inputs: inp, app: { at_n: m.upperBoundAtN, at_n_minus_1: m.upperBoundAtNMinus1 }, ref: { at_n: r.upper_bound_at_n, at_n_minus_1: r.upper_bound_at_n_minus_1 }, tol: null, tolKind: 'inequality',
      decision: m.upperBoundAtN <= r.target && (m.upperBoundAtNMinus1 === null || m.upperBoundAtNMinus1 > r.target) ? 'PASS' : 'FAIL' });
  }
  for (const r of REF.sizing.detect) {
    const inp = { p: r.p, confidence: r.confidence }, d = B.nDetect(r.p, r.confidence), id = `NDET-${r.p}-${r.confidence}`;
    if (r.infeasible) row({ case_id: id, requirement: 'R02.6', criterion: 'T9', quantity: 'N_detect (p = 0)', inputs: inp, app: { n: d.n, feasible: d.feasible }, ref: { infeasible: true }, tol: 0, tolKind: 'exact', decision: !d.feasible ? 'PASS' : 'FAIL' });
    else { const r1 = exact({ case_id: id, requirement: 'R02.5', criterion: 'T9', quantity: 'N_detect', units: 'decisions', inputs: inp }, d.n, r.n_detect); if (r.exact_tie) { r1.reason = (r1.reason ? r1.reason + '; ' : '') + `exact decimal tie, application ambiguous flag = ${d.ambiguous}`; if (!d.ambiguous) { r1.decision = 'FAIL'; r1.reason += ' (an exact tie must be flagged)'; } } }
  }
}
for (const s of REF.stress || []) {
  const inp = { ebn0_db: s.ebn0_db, phase_deg: s.phase_deg, N: s.N, observed_errors: s.observed_errors }, b = B.upperBounds(s.observed_errors, s.N, 0.95);
  cmp({ case_id: s.id, requirement: 'R02.2', criterion: 'T6', quantity: 'exact upper bound after zero errors', inputs: inp }, b.exact, s.exact_upper_bound, { rel: 1e-9 });
  row({ case_id: s.id, requirement: 'R02.2', criterion: 'T5', quantity: 'zero errors at positive p: Wald bound is 0 and flagged; theoretical p > 0', inputs: inp, app: { wald: b.wald, warnings: b.warnings, p: B.berBpskPhase(s.ebn0_db, s.phase_deg) }, ref: { wald: s.wald_upper_bound, p_positive: s.p_mp > 0 }, tol: 0, tolKind: 'exact + warning present',
    decision: b.wald === 0 && b.warnings.some((w) => /not evidence that the error probability is 0/.test(w)) && B.berBpskPhase(s.ebn0_db, s.phase_deg) > 0 ? 'PASS' : 'FAIL', reason: s.meaning });
}

// ---- T10: sign decisions on supplied bits and noise --------------------------------------------------------------------------------------------------
for (const f of BITS.fixtures) {
  const r = B.decideBlock({ bits: f.bits, noise: f.noise, ebn0Db: f.ebn0_db, phaseDeg: f.phase_deg }), inp = { ebn0_db: f.ebn0_db, phase_deg: f.phase_deg, symbols: f.symbols };
  let wrong = 0; for (let i = 0; i < f.symbols; i++) if (r.decisions[i] !== f.decisions[i]) wrong++;
  row({ case_id: f.id, requirement: 'R01.7', criterion: 'T10', quantity: 'sign decisions (every element)', units: 'decisions', inputs: inp, app: { decisions_evaluated: r.decisionsEvaluated, mismatching_decisions: wrong }, ref: { decisions: f.symbols, mismatching_decisions: 0 }, residual: wrong, tol: 0, tolKind: 'exact', decision: wrong === 0 && r.decisionsEvaluated === f.symbols ? 'PASS' : 'FAIL', reason: wrong ? `${wrong} decisions differ` : '', digest: digests[path.relative(ROOT, bitPath)] });
  exact({ case_id: f.id, requirement: 'R01.7', criterion: 'T10', quantity: 'error count', units: 'decisions', inputs: inp }, r.errors, f.errors);
}

// ---- T11: malformed input ------------------------------------------------------------------------------------------------------------------------------
const NUMLIKE = { NaN: NaN, Infinity: Infinity, '-Infinity': -Infinity };
const mapArgs = (a) => Object.fromEntries(Object.entries(a).map(([k, v]) => [k, typeof v === 'string' && v in NUMLIKE ? NUMLIKE[v] : v]));
for (const m of REF.malformed || []) {
  const a = mapArgs(m.args); let outcome;
  try {
    if (m.call === 'upper_bound') { B.exactUpper(a.k, a.N, a.confidence); B.waldUpper(a.k, a.N, a.confidence); B.wilsonUpper(a.k, a.N, a.confidence); }
    else if (m.call === 'theory') B.berBpskPhase(a.ebn0_db, a.phase_deg);
    else if (m.call === 'detect') B.nDetect(a.p, a.confidence);
    else if (m.call === 'run_block') B.simulateBlock({ ebn0Db: a.ebn0_db, phaseDeg: a.phase_deg, N: a.N, seed: a.seed });
    else throw new Error('unknown call ' + m.call);
    outcome = { rejected: false, returned: 'a value' };
  } catch (e) { outcome = e instanceof EngineeringError ? { rejected: true, code: e.code } : { rejected: false, threw_non_engineering_error: String(e && e.message) }; }
  row({ case_id: m.id, requirement: 'R01.6', criterion: 'T11', quantity: `malformed input to ${m.call}`, inputs: { call: m.call, args: m.args, note: m.note || null }, app: outcome, ref: { expect: m.expect }, tol: null, tolKind: 'categorical', decision: outcome.rejected ? 'PASS' : 'FAIL', reason: outcome.rejected ? '' : 'the input was not rejected with an EngineeringError' });
}

// ---- T12: repeatability and chunk independence --------------------------------------------------------------------------------------------------
{
  const cfg = { ebn0Db: 6, phaseDeg: 15, N: 150000, seed: 424242, block: 3 }, a = B.simulateBlock(cfg), b = B.simulateBlock(cfg), counts = {};
  for (const c of [1, 1000, 65536]) { const s = B.createBlockSimulator(cfg); while (!s.finished) s.step(c); counts[c] = s.snapshot().errors; }
  row({ case_id: 'REPEAT-seed', requirement: 'R03.3', criterion: 'T12', quantity: 'same seed, same count; any chunk size', inputs: cfg, app: { first: a.errors, second: b.errors, by_chunk: counts }, ref: { expect: 'all equal' }, tol: 0, tolKind: 'exact', seed: cfg.seed, evidence: 'APP_NUMERICAL',
    decision: a.errors === b.errors && Object.values(counts).every((v) => v === a.errors) ? 'PASS' : 'FAIL' });
}

// ---- numeric negative controls: every wrong implementation must FAIL the comparator the correct one passes -----------------------------------------
function nc(id, requirement, description, caught, total, detail) {
  negatives.push({ id, requirement, description, caught, total, decision: total === 0 ? 'NOT_APPLICABLE' : caught === total ? 'PASS' : 'FAIL', meaning: total === 0 ? 'NOT EXERCISED: this set holds no case in which the wrong implementation differs from the right one, so the control proves nothing here (it is not counted as caught)' : caught === total ? 'CAUGHT: the comparator failed the wrong implementation in every case' : `MISSED: the comparator accepted the wrong implementation in ${total - caught} of ${total} cases`, detail: detail || null, evidence_class: 'NEGATIVE_CONTROL' });
}
{
  const cells = [...(REF.theory || []).filter((t) => t.p_mp > 1e-13 && t.p_mp < 0.4).map((t) => ({ id: t.id, db: t.ebn0_db, ph: t.phase_deg, p: t.p_mp })), ...(REF.extended || []).map((e) => ({ id: e.id, db: e.ebn0_db, ph: e.phase_deg, p: e.p_mp }))];
  let c = 0; for (const x of cells) if (Math.abs(B.berBpskPhase(x.db - 3, x.ph) - x.p) > 1e-13 && Math.abs(B.berBpskPhase(x.db - 3, x.ph) - x.p) / x.p > 1e-6) c++;
  nc('NC1a', 'R02.8', '3 dB noise-scaling error: p computed at Eb/N0 - 3 dB, compared with T1', c, cells.length);
  const ph = cells.filter((x) => Math.abs(x.ph) > 0 && Math.abs(x.ph) < 90 && x.p > 1e-300); let c2 = 0, c3 = 0, eq3 = 0;
  // sin(phi) and cos(phi) are the same number at 45 degrees (and 225, ...): the wrong code is then not wrong, an equivalent mutant that no comparator can tell apart.
  // Decided from the angle alone, before any comparison, and listed in the control's detail (added 2026-12-27 after the held-out run, see VALIDATION_PLAN section 8).
  for (const x of ph) {
    if (Math.abs(Math.sin(x.ph * Math.PI / 180) - Math.cos(x.ph * Math.PI / 180)) < 1e-12) { eq3++; continue; } const g = 10 ** (x.db / 10), a = x.ph * Math.PI / 180; if (Math.abs(0.5 * erfc(Math.sqrt(g) * Math.cos(a) ** 2) - x.p) > 1e-13 + 1e-6 * x.p) c2++; if (Math.abs(0.5 * erfc(Math.sqrt(g) * Math.sin(a)) - x.p) > 1e-13 + 1e-6 * x.p) c3++; }
  nc('NC2a', 'R02.8', 'wrong phase factor: cos^2(phi) instead of cos(phi) in the erfc argument', c2, ph.length); nc('NC2b', 'R02.8', 'wrong phase factor: sin(phi) instead of cos(phi)', c3, ph.length - eq3, eq3 ? `${eq3} cell(s) at phi = 45 degrees excluded as equivalent: sin(phi) = cos(phi) there, so the wrong code gives the right number` : null);
  const st = REF.stress || []; let c4 = 0; for (const s of st) if (!(0 === s.p_mp) && Math.abs(0 - s.p_mp) / s.p_mp > 0.5) c4++;
  nc('NC3', 'R02.8', 'a zero error count taken as an exact BER of 0 (compared with the theoretical p > 0 of the stress cells)', c4, st.length);
  const ub = (REF.upper_bounds || []).filter((u) => u.k > 0 && u.k < u.N); let c5 = 0, c6 = 0, equivalent = 0, n5 = 0, n6 = 0, eq6 = 0;
  for (const u of ub) {
    const p = u.k / u.N, wrong = Math.min(1, p + 1.959963984540054 * Math.sqrt(p * (1 - p) / u.N));
    if (u.confidence === 0.95) { if (wrong === u.wald) equivalent++; else { n5++; if (Math.abs(wrong - u.wald) / u.wald > 1e-12) c5++; } }      // when both z give the clamped value 1 the wrong code is indistinguishable (an equivalent mutant)
    // the control clamps the wrong confidence to 0.9999; for a case already at 0.9999 the wrong code is the right code (an equivalent mutant), decided from the confidence alone
    if (u.confidence >= 0.9999) { eq6++; continue; }
    n6++; const wrongC = B.exactUpper(u.k, u.N, Math.min(0.9999, u.confidence + 0.02)); if (Math.abs(wrongC - u.exact) / u.exact > 1e-9) c6++;
  }
  nc('NC4', 'R02.8', 'two-sided z = 1.96 used for a one-sided 95 % Wald bound', c5, n5, equivalent ? `${equivalent} row(s) excluded as equivalent: the Wald bound is clamped to 1 for either z, so no comparator could tell the two apart` : null);
  nc('NC5', 'R02.8', 'wrong confidence level: the exact bound at confidence + 0.02', c6, n6, eq6 ? `${eq6} case(s) at confidence 0.9999 excluded as equivalent: the control cannot raise the confidence above 0.9999, so its wrong code equals the right code` : null);
  const fx = BITS.fixtures.filter((f) => f.symbols > 8); let c7 = 0;
  for (const f of fx) {
    // corrupt ONE noise sample so that the decision at the middle symbol is forced to the opposite value (y = -d), then replay and compare exactly
    const i = Math.floor(f.symbols / 2), noise = f.noise.slice(), c = B.cosDeg(f.phase_deg), sigma = B.noiseSigma(f.ebn0_db);
    noise[i] = (-f.decisions[i] - f.bits[i] * c) / sigma;
    const r = B.decideBlock({ bits: f.bits, noise, ebn0Db: f.ebn0_db, phaseDeg: f.phase_deg }); let diff = 0; for (let j = 0; j < f.symbols; j++) if (r.decisions[j] !== f.decisions[j]) diff++;
    if (diff === 1) c7++;
  }
  nc('NC6', 'R01.7', 'one corrupted noise sample forcing one decision to flip: the exact comparator must report exactly that one mismatch in every fixture', c7, fx.length);
  const tie = BITS.fixtures.find((f) => f.id === 'SPECIAL-tie-90'), wrongTie = tie.bits.map((b) => (b * B.cosDeg(90) + 0 > 0 ? 1 : -1));        // the wrong convention: sign(0) = -1
  nc('NC7', 'R01.7', 'wrong tie convention (sign(0) = -1): the tie fixture must fail', wrongTie.some((d, i) => d !== tie.decisions[i]) ? 1 : 0, 1);
}

// ---- full tier: bit-level simulations -----------------------------------------------------------------------------------------------------------------
async function simulateCell(c, ebn0Db, phaseDeg, blocks, seed) {
  const run = await B.runBlocks({ ebn0Db, phaseDeg, N: c.N, blocks, seed, yieldFn }); return run;
}
/** Every planned block is kept, every block evaluated all N decisions, and the run is complete: a run that drops empty blocks or stops early cannot pass. */
function completeness(id, run, c) {
  const okBlocks = run.status === 'complete' && run.blocks.length === c.blocks && run.blocks.every((b) => b.complete && b.decisionsEvaluated === c.N);
  const okTotal = run.decisionsEvaluated === c.blocks * c.N && run.blocks.reduce((s2, b) => s2 + b.errors, 0) === run.errors && run.seed === c.master_seed && run.seedSource === 'given';
  row({ case_id: id, requirement: 'R03.2', criterion: 'completeness', quantity: 'all planned blocks retained (empty ones included), each with N decisions; totals consistent; the seed used is the manifest seed and is recorded as given', units: 'decisions',
    inputs: { blocks: c.blocks, N: c.N }, app: { status: run.status, blocks_retained: run.blocks.length, decisions: run.decisionsEvaluated, empty_blocks: run.blocks.filter((b) => b.errors === 0).length }, ref: { blocks: c.blocks, decisions: c.blocks * c.N },
    residual: run.decisionsEvaluated - c.blocks * c.N, tol: 0, tolKind: 'exact', decision: okBlocks && okTotal ? 'PASS' : 'FAIL', seed: c.master_seed, evidence: 'APP_NUMERICAL' });
}
async function fullTier() {
  // Appendix A: bit-level pooled counts against the manuscript's 99.9 % exact binomial prediction interval, plus the binomial adapter (a separate experiment)
  for (const a of REF.appendix_a || []) {
    const c = manifest.cases.appendix_a.find((x) => x.id === a.id), s = Date.now(), run = await simulateCell(c, c.ebn0_db, 0, c.blocks, c.master_seed);
    completeness(a.id, run, c);
    const [lo, hi] = a.pooled_interval_0p999, inside = run.errors >= lo && run.errors <= hi, seedAd = c.master_seed;
    simulations.push({ id: a.id, kind: 'appendix_a_bit_level', ebn0_db: c.ebn0_db, phase_deg: 0, N: c.N, blocks: c.blocks, seed: c.master_seed, decisions_evaluated: run.decisionsEvaluated, pooled_errors: run.errors, per_block_errors: run.blocks.map((b) => b.errors), elapsed_ms: Date.now() - s, evidence_class: 'APP_NUMERICAL', status: run.status });
    row({ case_id: a.id, requirement: 'R01.8', criterion: 'statistical (manuscript Appendix A)', quantity: 'pooled errors in 100 blocks x 100,000 bit-level decisions', units: 'errors', inputs: { ebn0_db: c.ebn0_db, N: c.N, blocks: c.blocks }, app: { pooled_errors: run.errors, decisions: run.decisionsEvaluated, expected: a.pooled_expected }, ref: { interval_99p9: [lo, hi] },
      residual: run.errors - a.pooled_expected, tol: null, tolKind: 'inside the 99.9 % exact binomial prediction interval', decision: inside ? 'PASS' : 'FAIL', reason: inside ? '' : 'pooled count outside the prediction interval', seed: c.master_seed, evidence: 'APP_NUMERICAL vs REFERENCE_NUMERICAL (bit-level simulation)' });
    const ad = B.runBinomialAdapter({ N: c.N, p: a.p_mp, draws: c.binomial_draws, seed: seedAd });
    row({ case_id: a.id, requirement: 'R01.8', criterion: 'statistical (manuscript Appendix A)', quantity: 'empty-block fraction of 100,000 AGGREGATE binomial draws (not bit-level)', inputs: { N: c.N, p: a.p_mp, draws: c.binomial_draws }, app: { empty_fraction: ad.emptyFraction, evidence: ad.evidence }, ref: { P0: a.P0_mp, tolerance: c.empty_fraction_tolerance },
      residual: ad.emptyFraction - a.P0_mp, tol: c.empty_fraction_tolerance, tolKind: 'abs (manuscript 0.006)', decision: Math.abs(ad.emptyFraction - a.P0_mp) < c.empty_fraction_tolerance ? 'PASS' : 'FAIL', seed: seedAd, evidence: 'AGGREGATE_BINOMIAL_ADAPTER' });
    const nonEmpty = run.blocks.filter((b) => b.errors > 0), pooledBer = run.errors / run.decisionsEvaluated;
    simulations[simulations.length - 1].empty_blocks = run.blocks.length - nonEmpty.length; simulations[simulations.length - 1].pooled_ber = pooledBer;
  }
  // the extended (or held-out) cells
  for (const e of REF.extended || []) {
    const c = manifest.cases.extended.find((x) => x.id === e.id), plan = e.simulation_plan, s = Date.now(), run = await simulateCell(c, c.ebn0_db, c.phase_deg, c.blocks, c.master_seed);
    completeness(e.id, run, c);
    const K = run.blocks.map((b) => b.errors), empty = K.filter((k) => k === 0).length, mean = e.expected_errors_Np, v = mean * (1 - e.p_mp), disp = K.reduce((s2, k) => s2 + (k - mean) ** 2 / v, 0);
    const inPooled = run.errors >= plan.pooled_interval[0] && run.errors <= plan.pooled_interval[1], inEmpty = empty >= plan.empty_blocks_interval[0] && empty <= plan.empty_blocks_interval[1];
    simulations.push({ id: e.id, kind: 'extended_bit_level', ebn0_db: c.ebn0_db, phase_deg: c.phase_deg, N: c.N, blocks: c.blocks, seed: c.master_seed, decisions_evaluated: run.decisionsEvaluated, pooled_errors: run.errors, empty_blocks: empty, per_block_errors: K, dispersion_statistic: disp, elapsed_ms: Date.now() - s, evidence_class: 'APP_NUMERICAL', status: run.status, theoretical_p: run.theoreticalP, expected_pooled: plan.pooled_expected });
    const power = plan.pooled_expected >= 100 ? 'strong (>= 100 expected errors pooled)' : plan.pooled_expected >= 5 ? 'moderate' : 'weak: a pass means only that no contradiction was seen';
    const base = { case_id: e.id, requirement: 'R01.9', criterion: 'statistical (family-wise, VALIDATION_PLAN section 4)', inputs: { ebn0_db: c.ebn0_db, phase_deg: c.phase_deg, N: c.N, blocks: c.blocks, per_test_level: plan.per_test_level }, seed: c.master_seed, evidence: 'APP_NUMERICAL vs REFERENCE_NUMERICAL (bit-level simulation)' };
    row({ ...base, quantity: 'pooled errors', units: 'errors', app: { pooled_errors: run.errors, decisions: run.decisionsEvaluated }, ref: { interval: plan.pooled_interval, expected: plan.pooled_expected, power }, residual: run.errors - plan.pooled_expected, tol: null, tolKind: 'inside the exact binomial prediction interval', decision: inPooled ? 'PASS' : 'FAIL', reason: inPooled ? `power: ${power}` : `outside the interval; power: ${power}` });
    row({ ...base, quantity: 'blocks with zero errors (all retained)', units: 'blocks', app: { empty_blocks: empty, of: K.length }, ref: { interval: plan.empty_blocks_interval, expected: plan.empty_blocks_expected }, residual: empty - plan.empty_blocks_expected, tol: null, tolKind: 'inside the exact binomial prediction interval', decision: inEmpty ? 'PASS' : 'FAIL' });
    if (plan.dispersion_applicable) row({ ...base, quantity: 'dispersion of block counts (independence check)', app: { statistic: disp }, ref: { interval: plan.dispersion_interval, degrees_of_freedom: c.blocks }, residual: disp - c.blocks, tol: null, tolKind: 'inside the chi-square interval', decision: disp >= plan.dispersion_interval[0] && disp <= plan.dispersion_interval[1] ? 'PASS' : 'FAIL' });
    else row({ ...base, quantity: 'dispersion of block counts', app: { statistic: disp }, ref: { reason: 'Np < 100: the chi-square approximation is not applicable' }, tol: null, tolKind: 'n/a', decision: 'NOT_APPLICABLE', reason: 'Np < 100' });
  }
  // simulation negative controls: the wrong model, run through the same comparator and the same number of blocks, must be rejected where the test has power
  const strong = (REF.extended || []).filter((e) => e.simulation_plan.pooled_expected >= 1000).slice(0, 3);
  let caughtScale = 0, caughtPhase = 0, phaseCells = 0, caughtOmit = 0, omitTotal = 0;
  for (const e of strong) {
    const c = manifest.cases.extended.find((x) => x.id === e.id), [lo, hi] = e.simulation_plan.pooled_interval;
    const wrongScale = await simulateCell(c, c.ebn0_db - 3, c.phase_deg, c.blocks, c.master_seed + 5000);
    if (wrongScale.errors < lo || wrongScale.errors > hi) caughtScale++;
    if (c.phase_deg > 0) {
      phaseCells++; const cosP = Math.cos(c.phase_deg * Math.PI / 180), phWrong = (Math.acos(cosP * cosP) * 180) / Math.PI, wrongPh = await simulateCell(c, c.ebn0_db, phWrong, c.blocks, c.master_seed + 6000);
      if (wrongPh.errors < lo || wrongPh.errors > hi) caughtPhase++;
    }
  }
  nc('NC1b', 'R02.8', '3 dB noise-scaling error in the SIMULATION (Eb/N0 - 3 dB), pooled count tested against the correct interval, first three cells with >= 1000 expected pooled errors', caughtScale, strong.length);
  if (phaseCells) nc('NC2c', 'R02.8', "wrong phase factor in the SIMULATION (phi' with cos phi' = cos^2 phi), same cells that have a phase offset", caughtPhase, phaseCells);
  // NC8. Applicability is decided from the REFERENCE values alone, before looking at the run: the wrong estimate (errors of the non-empty blocks over the decisions of the
  // non-empty blocks, scaled to all decisions) has expectation about pooled_expected / (1 - P0); the control can only detect it where that lies beyond the interval.
  // (Added after the first full run showed 2 misses at 3 % effects; recorded in the plan change log. Cells it excludes are listed, not hidden.)
  const na = [];
  for (const sim of simulations.filter((x) => x.kind === 'extended_bit_level')) {
    const e = REF.extended.find((x) => x.id === sim.id), plan = e.simulation_plan, nonEmpty = sim.per_block_errors.filter((k) => k > 0);
    if (sim.empty_blocks === 0) { na.push(`${sim.id}: no empty block was observed, so the wrong estimator equals the right one`); continue; }
    if (nonEmpty.length === 0) { na.push(`${sim.id}: every block was empty, the wrong estimator is undefined`); continue; }
    const expectedWrong = plan.pooled_expected / (1 - plan.P0);
    if (!(expectedWrong > plan.pooled_interval[1])) { na.push(`${sim.id}: the wrong estimate's expectation ${expectedWrong.toFixed(1)} lies inside the interval [${plan.pooled_interval}] (effect ${(100 * (expectedWrong / plan.pooled_expected - 1)).toFixed(1)} %)`); continue; }
    omitTotal++;
    const wrongCount = nonEmpty.reduce((a2, b2) => a2 + b2, 0) / (nonEmpty.length * sim.N) * sim.decisions_evaluated;
    if (wrongCount > plan.pooled_interval[1] || wrongCount < plan.pooled_interval[0]) caughtOmit++;
  }
  nc('NC8', 'R02.8', 'empty blocks omitted: the BER from the non-empty blocks only, tested against the pooled interval, in the simulated cells where the effect is larger than the interval', caughtOmit, omitTotal, na.length ? 'not applicable (listed, not hidden): ' + na.join(' | ') : null);
}

// ---- run ----------------------------------------------------------------------------------------------------------------------------------------------
(async () => {
  if (TIER === 'full') await fullTier();
  const count = (d) => rows.filter((r) => r.decision === d).length, byReq = {};
  for (const r of rows) { const k = r.requirement_id; byReq[k] = byReq[k] || { PASS: 0, FAIL: 0, NOT_APPLICABLE: 0, INCONCLUSIVE: 0, NOT_RUN: 0 }; byReq[k][r.decision] = (byReq[k][r.decision] || 0) + 1; }
  const failed = rows.filter((r) => r.decision === 'FAIL'), missed = negatives.filter((n) => n.decision === 'FAIL');
  const worst = {};
  for (const r of rows) if (r.abs_residual != null && r.tolerance > 0 && /^abs|^rel/.test(r.tolerance_kind || '')) { const ratio = r.abs_residual / r.tolerance; const k = `${r.criterion_id} ${r.quantity}`; if (!worst[k] || ratio > worst[k].ratio) worst[k] = { case_id: r.case_id, ratio, abs_residual: r.abs_residual, tolerance: r.tolerance }; }
  const run = { schema_version: 'commslab.ber.run/1', run_id: runId, set: SET, tier: TIER, command: `node validation/scripts/run_ber_validation.mjs --set ${SET} --tier ${TIER}`, started_utc: timestamp, elapsed_ms: Date.now() - t0,
    revision_id: revision, working_tree_dirty: dirty.length > 0, dirty_files: dirty, node: process.version, platform: `${process.platform} ${process.arch}`, input_digests: digests,
    reference_provenance: REF.provenance, family_wise: REF.family_wise, counts: { rows: rows.length, PASS: count('PASS'), FAIL: count('FAIL'), NOT_APPLICABLE: count('NOT_APPLICABLE'), INCONCLUSIVE: count('INCONCLUSIVE'), NOT_RUN: count('NOT_RUN') },
    negative_controls: { total: negatives.length, caught: negatives.filter((n) => n.decision === 'PASS').length, missed: missed.length, not_exercised: negatives.filter((n) => n.decision === 'NOT_APPLICABLE').length }, by_requirement: byReq, largest_residual_to_tolerance_ratio: Object.fromEntries(Object.entries(worst).sort((a, b) => b[1].ratio - a[1].ratio).slice(0, 12)),
    first_failures: failed.slice(0, 20).map((r) => ({ case_id: r.case_id, criterion: r.criterion_id, quantity: r.quantity, reason: r.reason })), exit_code: failed.length || missed.length ? 1 : 0 };
  const csvCell = (v) => { const s = v == null ? '' : typeof v === 'object' ? JSON.stringify(v) : String(v); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
  const cols = ['case_id', 'requirement_id', 'criterion_id', 'quantity', 'units', 'revision_id', 'reference_revision', 'replicate_id', 'configured_inputs', 'reference_outputs', 'application_outputs', 'signed_residual', 'abs_residual', 'tolerance', 'tolerance_kind', 'uncertainty_basis', 'decision', 'reason', 'evidence_class', 'seed', 'raw_file_digest', 'timestamp'];
  fs.writeFileSync(path.join(outDir, 'ledger.json'), JSON.stringify(rows, null, 1) + '\n');
  fs.writeFileSync(path.join(outDir, 'ledger.csv'), cols.join(',') + '\n' + rows.map((r) => cols.map((c) => csvCell(r[c])).join(',')).join('\n') + '\n');
  fs.writeFileSync(path.join(outDir, 'negative_controls.json'), JSON.stringify(negatives, null, 1) + '\n');
  if (simulations.length) fs.writeFileSync(path.join(outDir, 'simulations.json'), JSON.stringify(simulations, null, 1) + '\n');
  fs.writeFileSync(path.join(outDir, 'run.json'), JSON.stringify(run, null, 1) + '\n');
  const sums = fs.readdirSync(outDir).filter((f) => f !== 'SHA256SUMS').sort().map((f) => `${sha256File(path.join(outDir, f))}  ${f}`);
  fs.writeFileSync(path.join(outDir, 'SHA256SUMS'), sums.join('\n') + '\n');
  console.log(`BER validation ${SET}/${TIER}: ${rows.length} rows  PASS ${run.counts.PASS}  FAIL ${run.counts.FAIL}  N/A ${run.counts.NOT_APPLICABLE};  negative controls ${run.negative_controls.caught}/${run.negative_controls.total} caught${run.negative_controls.not_exercised ? ', ' + run.negative_controls.not_exercised + ' not exercised' : ''};  ${run.elapsed_ms} ms`);
  for (const f of run.first_failures) console.log(`  FAIL ${f.case_id} [${f.criterion}] ${f.quantity}: ${f.reason}`);
  for (const n of missed) console.log(`  MISSED negative control ${n.id}: ${n.meaning}`);
  console.log('wrote ' + path.relative(ROOT, outDir));
  process.exit(run.exit_code);
})();
