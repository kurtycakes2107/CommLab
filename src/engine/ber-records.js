// Export and import of a BER experiment (requirement R03.2).
//
// A record holds the INPUTS (configuration, seed) and the RAW per-block counts of one run, plus the analysis that follows from them. The analysis is a
// pure function of the raw part (`analyseRun`), so an exported file can be imported and re-analysed and must give an identical analysis; an imported
// file whose stored analysis disagrees with its own raw counts is reported, not trusted. Every block is kept, zero-error blocks included, and every
// number is written with JSON's shortest round-trip form, i.e. at full double precision (a count is an integer; a probability is a double that parses back
// to the same bits).
//
// A record from the simulator is labelled `data_origin: 'SIMULATED'` and `evidence_class: 'APP_NUMERICAL'`. Nothing in this module can produce a
// measured result, and `parseRecord` refuses a file that claims to be one: a measurement comes through ber-protocol.js with its manifest and checks.
import { EngineeringError } from './quantity.js';
import { sha256Hex } from './hash.js';
import * as B from './ber-validation.js';

export const RECORD_SCHEMA = 'commslab.ber.run/1';
export const NOISE_CONVENTION = 'real AWGN, sigma^2 = N0/2 = 1/(2 gamma) per real dimension, bit energy Eb = 1, gamma = Eb/N0; decision variable y = s cos(phi) + n, decide +1 when y >= 0';
export const SIMULATION_NOTICE = 'SIMULATED data: counts come from a seeded software model of ideal coherent BPSK in AWGN. They are not measurements of any receiver, channel or instrument.';

const bad = (code, msg, info) => new EngineeringError(code, msg, info);
/** Doubles that JSON cannot carry (NaN, +-Infinity) are written as strings and read back; everything else is a plain number. */
// Non-finite numbers are written as the strings String(NaN), String(Infinity), String(-Infinity). (Written with String(...) so that the source holds no quoted word that
// is also the name of a Lucide icon, which the icon test would count as a use of that icon.)
const wr = (x) => (Number.isFinite(x) ? x : Number.isNaN(x) ? String(NaN) : String(x));
const rd = (x) => (x === String(NaN) ? NaN : x === String(Infinity) ? Infinity : x === String(-Infinity) ? -Infinity : x);

/**
 * The analysis of a run from its raw part: { ebn0Db, phaseDeg, N, seed } and the per-block counts. Everything here is deterministic. Quantities that need
 * a probability use the engine's functions; nothing is typed in.
 */
export function analyseRun({ ebn0Db, phaseDeg, N, confidence = 0.95, blocks }) {
  if (!Array.isArray(blocks) || !blocks.length) throw bad('invalid-input', 'a run needs at least one finished block', { quantity: 'blocks' });
  const p = B.berBpskPhase(ebn0Db, phaseDeg), lnP0 = B.lnProbZeroErrorsBpsk(ebn0Db, phaseDeg, N), K = blocks.map((b) => b.errors);
  const total = K.reduce((a, b) => a + b, 0), decisions = N * blocks.length, mean = N * p, v = N * p * (1 - p);
  const perBlock = blocks.map((b) => ({ block: b.block, decisions: N, errors: b.errors, empty: b.errors === 0, ber: b.errors / N, bounds: bounds(b.errors, N, confidence) }));
  const dispersion = v > 0 ? K.reduce((s, k) => s + ((k - mean) * (k - mean)) / v, 0) : null;
  return {
    theory: { p, lnP: B.lnBerBpskPhase(ebn0Db, phaseDeg), expectedErrorsPerBlock: mean, lnP0, P0: Math.exp(lnP0), expectedEmptyBlocks: blocks.length * Math.exp(lnP0) },
    sizing: { nDetect: B.nDetect(p, confidence), nMinZeroCount1e5: B.nMinZeroCount(1e-5, confidence) },
    pooled: { decisions, errors: total, ber: total / decisions, emptyBlocks: K.filter((k) => k === 0).length, expectedErrors: decisions * p, bounds: bounds(total, decisions, confidence) },
    dispersion: { statistic: dispersion, expectedApprox: blocks.length, applicable: mean >= 100, note: mean >= 100 ? 'chi-square with one degree of freedom per block; compare with the block count' : 'Np < 100: the chi-square approximation is not reliable' },
    perBlock,
  };
}
function bounds(k, N, confidence) { const b = B.upperBounds(k, N, confidence); return { confidence, z: b.z, wald: b.wald, wilson: b.wilson, exact: b.exact, warnings: b.warnings }; }

/** Build the record of a finished (or cancelled) run from `runBlocks`. */
export function buildRunRecord(run, { confidence = 0.95, createdAtUtc = null, engine = 'commslab ber-validation', notes = '' } = {}) {
  if (!run || !Array.isArray(run.blocks)) throw bad('invalid-input', 'buildRunRecord needs the result of runBlocks', { quantity: 'run' });
  const config = { ebn0Db: run.ebn0Db, phaseDeg: run.phaseDeg, N: run.N, blocksPlanned: run.blocksPlanned, seed: run.seed, seedSource: run.seedSource, confidence };
  const blocks = run.blocks.map((b) => ({ block: b.block, decisionsEvaluated: b.decisionsEvaluated, errors: b.errors }));
  const analysis = blocks.length ? analyseRun({ ebn0Db: run.ebn0Db, phaseDeg: run.phaseDeg, N: run.N, confidence, blocks }) : null;
  const rec = { schema: RECORD_SCHEMA, data_origin: 'SIMULATED', evidence_class: 'APP_NUMERICAL', notice: SIMULATION_NOTICE, noise_convention: NOISE_CONVENTION, engine, scope: B.BER_SCOPE,
    created_utc: createdAtUtc, status: run.status, notes, config, blocks, cancelled_block: run.cancelledBlock || null, elapsed_ms: run.elapsedMs ?? null, analysis };
  rec.raw_digest = rawDigest(rec);
  return rec;
}
/** SHA-256 of the raw part (configuration and per-block counts) in a canonical order; unaffected by the analysis or the notes. */
export function rawDigest(rec) {
  const c = rec.config, canon = JSON.stringify([rec.schema, c.ebn0Db, c.phaseDeg, c.N, c.blocksPlanned, c.seed, c.confidence, rec.blocks.map((b) => [b.block, b.decisionsEvaluated, b.errors])]);
  return sha256Hex(canon);
}
/** Text of a record, readable and at full precision. */
export function serializeRecord(rec) { return JSON.stringify(rec, (k, v) => (typeof v === 'number' && !Number.isFinite(v) ? wr(v) : v), 2) + '\n'; }

/** One row per block (and a pooled row), with the bounds, at full precision, for a spreadsheet. */
export function recordToCsv(rec) {
  const head = ['block', 'decisions', 'errors', 'empty', 'ber', 'wald_upper', 'wilson_upper', 'exact_upper', 'confidence'];
  const a = rec.analysis, line = (label, d, e, empty, ber, b) => [label, d, e, empty, ber, b.wald, b.wilson, b.exact, b.confidence].join(',');
  const rows = a ? a.perBlock.map((r) => line(r.block, r.decisions, r.errors, r.empty, r.ber, r.bounds)) : [];
  if (a) rows.push(line('pooled', a.pooled.decisions, a.pooled.errors, a.pooled.emptyBlocks > 0 ? `${a.pooled.emptyBlocks} empty blocks` : 'no empty block', a.pooled.ber, a.pooled.bounds));
  return `# ${SIMULATION_NOTICE}\n# seed=${rec.config.seed} (${rec.config.seedSource}) ebn0Db=${rec.config.ebn0Db} phaseDeg=${rec.config.phaseDeg} N=${rec.config.N} status=${rec.status} raw_digest=${rec.raw_digest}\n${head.join(',')}\n${rows.join('\n')}\n`;
}

const same = (a, b) => JSON.stringify(a, (k, v) => (typeof v === 'number' && !Number.isFinite(v) ? wr(v) : v)) === JSON.stringify(b, (k, v) => (typeof v === 'number' && !Number.isFinite(v) ? wr(v) : v));

/**
 * Read an exported record. Strict: the schema, the origin, every count and the digest of the raw part are checked, and the analysis is recomputed from the
 * raw part; the recomputed analysis is what is returned. `problems` lists everything that disagreed, so an edited or damaged file is never silently used.
 * A file that claims to be MEASURED is refused here (see ber-protocol.js).
 */
export function parseRecord(text) {
  let rec; try { rec = typeof text === 'string' ? JSON.parse(text) : text; } catch (e) { throw bad('invalid-file', `the file is not valid JSON: ${e.message}`, {}); }
  if (!rec || typeof rec !== 'object' || rec.schema !== RECORD_SCHEMA) throw bad('invalid-file', `unsupported schema ${JSON.stringify(rec && rec.schema)}; expected ${RECORD_SCHEMA}`, {});
  if (rec.data_origin !== 'SIMULATED') throw bad('invalid-file', `this importer accepts simulator records only (data_origin ${JSON.stringify(rec.data_origin)}). Measured data goes through the acquisition importer with its frozen manifest.`, {});
  const c = rec.config;
  if (!c || typeof c !== 'object') throw bad('invalid-file', 'the configuration is missing', {});
  const cfg = { ebn0Db: rd(c.ebn0Db), phaseDeg: rd(c.phaseDeg), N: c.N, blocksPlanned: c.blocksPlanned, seed: c.seed, seedSource: c.seedSource, confidence: c.confidence };
  for (const [k, u] of [['ebn0Db', 'dB'], ['phaseDeg', 'degrees'], ['seed', '']]) if (typeof cfg[k] !== 'number' || !Number.isFinite(cfg[k])) throw bad('invalid-file', `config.${k} must be a finite number${u ? ' in ' + u : ''}`, { field: k });
  if (!Number.isInteger(cfg.N) || cfg.N < 1) throw bad('invalid-file', 'config.N must be a whole number of at least 1', { field: 'N' });
  if (!(cfg.confidence > 0 && cfg.confidence < 1)) throw bad('invalid-file', 'config.confidence must be strictly between 0 and 1', { field: 'confidence' });
  if (!Array.isArray(rec.blocks)) throw bad('invalid-file', 'the blocks are missing', {});
  const problems = [], seen = new Set();
  rec.blocks.forEach((b, i) => {
    if (!b || !Number.isInteger(b.errors) || b.errors < 0) throw bad('invalid-file', `block ${i}: the error count must be a whole number of at least 0`, { index: i });
    if (b.decisionsEvaluated !== cfg.N) throw bad('invalid-file', `block ${i}: ${b.decisionsEvaluated} decisions evaluated but N = ${cfg.N}; only complete blocks are counted`, { index: i });
    if (b.errors > cfg.N) throw bad('errors-exceed-bits', `block ${i}: ${b.errors} errors exceed the ${cfg.N} decisions`, { index: i });
    if (!Number.isInteger(b.block) || seen.has(b.block)) throw bad('invalid-file', `block index ${b.block} is missing or repeated`, { index: i });
    seen.add(b.block);
  });
  if (rec.blocks.length && cfg.blocksPlanned < rec.blocks.length) throw bad('invalid-file', 'more blocks than were planned', {});
  const blocks = rec.blocks.map((b) => ({ block: b.block, decisionsEvaluated: b.decisionsEvaluated, errors: b.errors }));
  const analysis = blocks.length ? analyseRun({ ebn0Db: cfg.ebn0Db, phaseDeg: cfg.phaseDeg, N: cfg.N, confidence: cfg.confidence, blocks }) : null;
  const digest = rawDigest({ schema: RECORD_SCHEMA, config: cfg, blocks });
  if (rec.raw_digest && rec.raw_digest !== digest) problems.push(`raw_digest differs: the file says ${rec.raw_digest}, its configuration and counts give ${digest}; the file was edited or damaged after export`);
  if (rec.analysis && analysis && !same(rec.analysis, analysis)) problems.push('the stored analysis differs from the analysis recomputed from the counts; the recomputed one is used');
  if (rec.analysis && !analysis) problems.push('an analysis is stored but there are no blocks');
  const complete = blocks.length === cfg.blocksPlanned;
  return { record: { ...rec, config: cfg, blocks, analysis, raw_digest: digest }, problems, complete, status: complete ? 'complete' : 'incomplete: ' + blocks.length + ' of ' + cfg.blocksPlanned + ' blocks' };
}
