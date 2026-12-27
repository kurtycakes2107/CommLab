// The JSON Schemas in validation/schemas/ describe the files the BER tools read and write. They are checked with ajv (a separate implementation of JSON Schema)
// against real objects produced by the modules, and against deliberately broken copies, which must be rejected.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import Ajv2020 from 'ajv/dist/2020.js';
import * as B from '../../src/engine/ber-validation.js';
import * as R from '../../src/engine/ber-records.js';
import * as P from '../../src/engine/ber-protocol.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const load = (f) => JSON.parse(fs.readFileSync(path.join(root, 'validation/schemas', f), 'utf8'));
const ajv = new Ajv2020({ allErrors: true, strict: true });
const V = { manifest: ajv.compile(load('ber-manifest.schema.json')), raw: ajv.compile(load('ber-raw.schema.json')), record: ajv.compile(load('ber-run-record.schema.json')), ledger: ajv.compile(load('ber-ledger-row.schema.json')) };
const errs = (v) => JSON.stringify((v.errors || []).slice(0, 3));
const example = JSON.parse(fs.readFileSync(path.join(root, 'validation/protocol/ber-protocol-manifest.dry-run.json'), 'utf8'));

describe('JSON Schemas for the BER files', () => {
  it('a frozen dry-run manifest and a frozen MEASUREMENT manifest conform; a draft with a missing field does not', () => {
    const frozen = P.freezeManifest(example, {});
    expect(V.manifest(frozen), errs(V.manifest)).toBe(true);
    const m = { ...example, campaign_type: 'MEASUREMENT', instruments: [{ role: 'signal source', id: 'TEST-1', calibration_certificate_id: 'TEST-CERT', calibration_valid_until_utc: '2099-01-01' }] };
    expect(V.manifest(P.freezeManifest(m, { operator: 'placeholder operator', reviewer: 'placeholder reviewer', date_utc: '2099-01-01T00:00:00Z' })), errs(V.manifest)).toBe(true);
    for (const f of ['objective', 'decision_rule', 'notes_on_scope', 'uncertainty_budget']) { const d = { ...example }; delete d[f]; expect(V.manifest(d), f).toBe(false); }
    expect(V.manifest({ ...example, confidence: 1 })).toBe(false); expect(V.manifest({ ...example, schema: 'x' })).toBe(false); expect(V.manifest({ ...example, campaign_type: 'LAB' })).toBe(false);
  });
  it('a synthetic acquisition conforms and one without its generator does not', async () => {
    const m = P.freezeManifest(example, {}), acq = await P.makeSyntheticAcquisition(m, { kind: 'nominal', seed: 1, withBits: false, dropBlocks: [2], excludeBlocks: [3], ruleId: example.exclusion_rules[0].id });
    expect(V.raw(JSON.parse(JSON.stringify(acq))), errs(V.raw)).toBe(true);
    const bad = JSON.parse(JSON.stringify(acq)); delete bad.generator; expect(V.raw(bad)).toBe(false);
    const bad2 = JSON.parse(JSON.stringify(acq)); bad2.configurations[0].blocks[0].errors = -1; expect(V.raw(bad2)).toBe(false);
    const bad3 = JSON.parse(JSON.stringify(acq)); bad3.manifest_digest = 'abc'; expect(V.raw(bad3)).toBe(false);
  });
  it('an exported simulator record conforms, including a p = 0 record with "Infinity" strings; claiming MEASURED does not', async () => {
    for (const db of [9.6, 200]) {
      const rec = JSON.parse(R.serializeRecord(R.buildRunRecord(await B.runBlocks({ ebn0Db: db, phaseDeg: 0, N: 5000, blocks: 3, seed: 1, yieldFn: () => Promise.resolve() }))));
      expect(V.record(rec), errs(V.record)).toBe(true);
      expect(V.record({ ...rec, data_origin: 'MEASURED' })).toBe(false); expect(V.record({ ...rec, evidence_class: 'MEASURED_LAB' })).toBe(false); expect(V.record({ ...rec, raw_digest: 'x' })).toBe(false);
    }
  });
  it('every row of a freshly produced quick-tier ledger, and of every committed ledger, conforms; broken rows do not', () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ber-ledger-'));
    try {
      const r = spawnSync(process.execPath, [path.join(root, 'validation/scripts/run_ber_validation.mjs'), '--set', 'development', '--tier', 'quick', '--out', tmp], { cwd: root, encoding: 'utf8', timeout: 120000 });
      expect(r.status, r.stderr).toBe(0);
      const fresh = JSON.parse(fs.readFileSync(path.join(tmp, 'ledger.json'), 'utf8'));
      expect(fresh.length).toBeGreaterThan(1000);
      for (const row of fresh) if (!V.ledger(row)) throw new Error(`fresh ${row.case_id}: ${errs(V.ledger)}`);
      const resDir = path.join(root, 'validation/results/ber');
      for (const d of fs.readdirSync(resDir)) {
        const f = path.join(resDir, d, 'ledger.json'); if (!fs.existsSync(f)) continue;
        for (const row of JSON.parse(fs.readFileSync(f, 'utf8'))) if (!V.ledger(row)) throw new Error(`${d} ${row.case_id}: ${errs(V.ledger)}`);
      }
      const row = fresh[0];
      expect(V.ledger({ ...row, decision: 'MAYBE' })).toBe(false); expect(V.ledger({ ...row, measured_inputs: { x: 1 } })).toBe(false); expect(V.ledger({ ...row, requirement_id: 'R9.9' })).toBe(false);
      const { case_id, ...rest } = row; expect(V.ledger(rest)).toBe(false);
    } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
  });
});
