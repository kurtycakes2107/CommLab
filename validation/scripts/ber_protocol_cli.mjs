#!/usr/bin/env node
// Command-line tool for the baseband / SDR BER protocol (docs/validation/LAB_PROTOCOL.md). It reads and writes files only; it never talks to equipment or a network.
//
//   node validation/scripts/ber_protocol_cli.mjs freeze  <draft.json> [--sign-off signoff.json] --out <frozen.json>
//   node validation/scripts/ber_protocol_cli.mjs verify  <frozen.json>
//   node validation/scripts/ber_protocol_cli.mjs analyze <frozen.json> <raw.json> [--files <dir with the raw capture files>] --out <dir>
//   node validation/scripts/ber_protocol_cli.mjs dryrun  --out <dir>            (SYNTHETIC data through the whole chain, every outcome class)
//
// The sign-off file is typed by a person: { "operator": ..., "reviewer": ..., "date_utc": ... }. For a MEASUREMENT manifest nothing here fills it in.
// Exit code: 0 done; 1 refused (the manifest cannot be frozen / verified, or the import found problems); 2 usage error.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as P from '../../src/engine/ber-protocol.js';
import { sha256Hex } from '../../src/engine/hash.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const [cmd, ...rest] = process.argv.slice(2);
const flag = (n) => { const i = rest.indexOf('--' + n); return i < 0 ? null : rest[i + 1]; };
const positional = rest.filter((x, i) => !x.startsWith('--') && !(i > 0 && rest[i - 1].startsWith('--')));
const readJson = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const writeJson = (f, v) => { fs.mkdirSync(path.dirname(path.resolve(f)), { recursive: true }); fs.writeFileSync(f, JSON.stringify(v, null, 1) + '\n'); };
const usage = () => { console.error(fs.readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n').slice(1, 9).join('\n').replace(/^\/\/ ?/gm, '')); process.exit(2); };

function loadFiles(dir) {
  const out = {}; if (!dir) return out;
  for (const f of fs.readdirSync(dir)) { const p = path.join(dir, f); if (fs.statSync(p).isFile()) out[f] = new Uint8Array(fs.readFileSync(p)); }
  return out;
}
const cfgTable = (a) => a.configurations.map((c) => `${c.id.padEnd(14)} ${c.decision.padEnd(12)} k=${c.errors} N=${c.decisions} p^=${c.pHat.toExponential(3)} zone [${c.acceptance_zone.lo.toExponential(2)}, ${c.acceptance_zone.hi.toExponential(2)}] measured [${c.measured_interval.lo.toExponential(2)}, ${c.measured_interval.hi.toExponential(2)}]${c.gates.length ? ' gates: ' + c.gates.join(',') : ''}${c.caveats.length ? ' [independence assumed, not verified]' : ''}`).join('\n');

if (cmd === 'freeze') {
  const [draftFile] = positional, out = flag('out'); if (!draftFile || !out) usage();
  const signOff = flag('sign-off') ? readJson(flag('sign-off')) : {};
  try { const frozen = P.freezeManifest(readJson(draftFile), signOff); writeJson(out, frozen); console.log(`frozen ${out}\ndigest ${frozen.digest}`); }
  catch (e) { console.error('REFUSED: ' + e.message); process.exit(1); }
} else if (cmd === 'verify') {
  const [f] = positional; if (!f) usage();
  const v = P.verifyManifest(readJson(f)); console.log(v.ok ? 'OK: frozen, unchanged since, sign-off complete' : 'NOT OK:\n  ' + v.problems.join('\n  ')); process.exit(v.ok ? 0 : 1);
} else if (cmd === 'analyze') {
  const [mf, rf] = positional, out = flag('out'); if (!mf || !rf || !out) usage();
  const manifest = readJson(mf), raw = readJson(rf), imp = P.importAcquisition(manifest, raw, loadFiles(flag('files')));
  fs.mkdirSync(out, { recursive: true });
  writeJson(path.join(out, 'import.json'), imp);
  if (!imp.ok) { console.error('IMPORT REFUSED (' + imp.evidence_class + '):\n  ' + imp.problems.join('\n  ')); process.exit(1); }
  const an = P.analyseAcquisition(manifest, imp); writeJson(path.join(out, 'analysis.json'), { ...an, input_digests: { manifest: manifest.digest, raw_file: sha256Hex(fs.readFileSync(rf)) } });
  console.log(`${an.evidence_class}\n${cfgTable(an)}\n${an.statement}`);
} else if (cmd === 'dryrun') {
  const out = flag('out'); if (!out) usage();
  const draft = readJson(path.join(ROOT, 'validation/protocol/ber-protocol-manifest.dry-run.json')), manifest = P.freezeManifest(draft, {}), results = [];
  const cases = [
    ['nominal', { kind: 'nominal', seed: 11 }, 'model data: never a FAIL'],
    ['implementation-loss-1dB', { kind: 'shifted', shiftDb: -1, seed: 12 }, 'a 1 dB loss: FAIL'],
    ['better-than-ideal-1dB', { kind: 'shifted', shiftDb: 1, seed: 13 }, 'better than the ideal model: FAIL, check the Eb/N0 estimate'],
    ['independent-extra-flips', { kind: 'extra_flips', flipProb: 0.01, seed: 14 }, 'deliberate independent errors: FAIL'],
    ['bursty-errors', { kind: 'bursts', burst: 40, seed: 15 }, 'correlated errors: INCONCLUSIVE (dispersion gate)'],
    ['missing-blocks', { kind: 'nominal', seed: 16, dropBlocks: [0, 1, 2, 3, 4] }, 'a quarter of the blocks missing: INCONCLUSIVE'],
    ['zero-errors', { kind: 'zero', seed: 17 }, 'no errors anywhere: interval only, never BER 0'],
  ];
  for (const [id, opts, expectation] of cases) {
    const acq = await P.makeSyntheticAcquisition(manifest, opts), imp = P.importAcquisition(manifest, acq), an = P.analyseAcquisition(manifest, imp);
    fs.mkdirSync(path.join(out, id), { recursive: true }); writeJson(path.join(out, id, 'raw.json'), acq); writeJson(path.join(out, id, 'analysis.json'), an);
    results.push({ id, expectation, evidence_class: an.evidence_class, decisions: an.configurations.map((c) => ({ configuration: c.id, decision: c.decision, gates: c.gates, errors: c.errors, decisions_evaluated: c.decisions })) });
    console.log(`--- ${id}: ${expectation}\n${cfgTable(an)}`);
  }
  writeJson(path.join(out, 'dry-run-summary.json'), { schema: 'commslab.ber.dryrun/1', evidence_class: 'SYNTHETIC_ACQUISITION', statement: 'Every acquisition here was generated by software. This exercises the protocol machinery. It is not a measurement and says nothing about any receiver.', manifest_digest: manifest.digest, node: process.version, results });
  fs.writeFileSync(path.join(out, 'manifest.frozen.json'), JSON.stringify(manifest, null, 1) + '\n');
} else usage();
