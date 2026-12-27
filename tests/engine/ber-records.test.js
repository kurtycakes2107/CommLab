// R03.2: export of every block at full precision and a re-import that gives an identical analysis; strict parsing; no measured claims accepted.
import { describe, it, expect } from 'vitest';
import * as B from '../../src/engine/ber-validation.js';
import * as R from '../../src/engine/ber-records.js';
import { EngineeringError } from '../../src/engine/quantity.js';

const now = () => Promise.resolve();
async function sample(over = {}) { return B.runBlocks({ ebn0Db: 9.6, phaseDeg: 15, N: 50000, blocks: 12, seed: 4242, yieldFn: now, ...over }); }

describe('R03.2 export and re-import', () => {
  it('a finished run exports every block (including empty ones) and re-imports to an identical analysis', async () => {
    const run = await sample({ ebn0Db: 11, phaseDeg: 0 }), rec = R.buildRunRecord(run);               // 11 dB: most blocks are empty
    expect(rec.blocks.length).toBe(12); expect(rec.blocks.filter((b) => b.errors === 0).length).toBeGreaterThan(3);
    const back = R.parseRecord(R.serializeRecord(rec));
    expect(back.problems).toEqual([]); expect(back.complete).toBe(true);
    expect(JSON.stringify(back.record.analysis)).toBe(JSON.stringify(rec.analysis));
    expect(back.record.blocks).toEqual(rec.blocks); expect(back.record.raw_digest).toBe(rec.raw_digest);
  });
  it('writes doubles at full precision: every bound and probability parses back to the same bits', async () => {
    const rec = R.buildRunRecord(await sample()), back = JSON.parse(R.serializeRecord(rec));
    expect(back.analysis.theory.p).toBe(rec.analysis.theory.p); expect(back.analysis.pooled.bounds.exact).toBe(rec.analysis.pooled.bounds.exact);
    for (let i = 0; i < rec.analysis.perBlock.length; i++) expect(back.analysis.perBlock[i].bounds.wilson).toBe(rec.analysis.perBlock[i].bounds.wilson);
    expect(String(rec.analysis.theory.p).replace(/\D/g, '').length).toBeGreaterThan(14);
  });
  it('labels itself as simulated, with the noise convention, the seed and how the seed was obtained', async () => {
    const rec = R.buildRunRecord(await sample({ seed: undefined }));
    expect(rec.data_origin).toBe('SIMULATED'); expect(rec.evidence_class).toBe('APP_NUMERICAL'); expect(rec.notice).toMatch(/not measurements/);
    expect(rec.noise_convention).toMatch(/1\/\(2 gamma\)/); expect(rec.config.seedSource).toBe('generated'); expect(Number.isFinite(rec.config.seed)).toBe(true);
    const again = await sample({ seed: rec.config.seed }); expect(again.blocks.map((b) => b.errors)).toEqual(rec.blocks.map((b) => b.errors));
  });
  it('a cancelled run is exported as incomplete, with the finished blocks only and the interrupted block labelled', async () => {
    const ac = new AbortController(); let n = 0;
    const run = await B.runBlocks({ ebn0Db: 8, phaseDeg: 0, N: 200000, blocks: 10, seed: 5, chunk: 50000, signal: ac.signal, yieldFn: () => { if (++n === 10) ac.abort(); return Promise.resolve(); } });
    const rec = R.buildRunRecord(run), back = R.parseRecord(R.serializeRecord(rec));
    expect(rec.status).toBe('cancelled'); expect(rec.blocks.length).toBeLessThan(10); expect(rec.cancelled_block.complete).toBe(false);
    expect(back.complete).toBe(false); expect(back.status).toMatch(/^incomplete/); expect(rec.config.blocksPlanned).toBe(10);
  });
  it('edited counts, a wrong digest or a wrong stored analysis are reported, and the analysis is recomputed from the counts', async () => {
    const rec = R.buildRunRecord(await sample()), t = JSON.parse(R.serializeRecord(rec));
    t.blocks[3].errors += 1; const r1 = R.parseRecord(JSON.stringify(t));
    expect(r1.problems.join(' ')).toMatch(/raw_digest differs/); expect(r1.problems.join(' ')).toMatch(/stored analysis differs/);
    expect(r1.record.blocks[3].errors).toBe(rec.blocks[3].errors + 1); expect(r1.record.analysis.pooled.errors).toBe(rec.analysis.pooled.errors + 1);
    const t2 = JSON.parse(R.serializeRecord(rec)); t2.analysis.pooled.bounds.exact = 0.5; expect(R.parseRecord(JSON.stringify(t2)).problems.join(' ')).toMatch(/stored analysis differs/);
  });
  it('rejects wrong schema, a measured claim, impossible counts, repeated blocks and malformed numbers with an EngineeringError', async () => {
    const rec = R.buildRunRecord(await sample()), base = () => JSON.parse(R.serializeRecord(rec));
    const expectReject = (mut, re) => { const t = base(); mut(t); let err; try { R.parseRecord(JSON.stringify(t)); } catch (e) { err = e; } expect(err, String(re)).toBeInstanceOf(EngineeringError); expect(err.message).toMatch(re); };
    expectReject((t) => { t.schema = 'other/1'; }, /unsupported schema/);
    expectReject((t) => { t.data_origin = 'MEASURED'; }, /simulator records only/);
    expectReject((t) => { t.blocks[0].errors = t.config.N + 1; }, /exceed/);
    expectReject((t) => { t.blocks[0].errors = -1; }, /whole number/);
    expectReject((t) => { t.blocks[0].errors = 1.5; }, /whole number/);
    expectReject((t) => { t.blocks[1].block = t.blocks[0].block; }, /repeated/);
    expectReject((t) => { t.blocks[2].decisionsEvaluated = 10; }, /only complete blocks/);
    expectReject((t) => { t.config.N = 0; }, /N must be/);
    expectReject((t) => { t.config.confidence = 1; }, /confidence/);
    expectReject((t) => { t.config.ebn0Db = 'x'; }, /finite number/);
    expect(() => R.parseRecord('not json')).toThrow(/not valid JSON/);
    expect(() => R.parseRecord('null')).toThrow(/unsupported schema/);
  });
  it('the raw digest covers every input: changing the SNR, phase, N, planned blocks, seed, confidence or any count changes it', async () => {
    const rec = R.buildRunRecord(await sample({ N: 2000, blocks: 4 })), d0 = R.rawDigest(rec), change = (f) => { const c = JSON.parse(JSON.stringify(rec)); f(c); return R.rawDigest(c); };
    const seen = new Set([d0]);
    for (const f of [(c) => { c.config.ebn0Db += 0.001; }, (c) => { c.config.phaseDeg += 1; }, (c) => { c.config.N += 1; }, (c) => { c.config.blocksPlanned += 1; }, (c) => { c.config.seed += 1; }, (c) => { c.config.confidence = 0.99; }, (c) => { c.blocks[1].errors += 1; }, (c) => { c.blocks[2].decisionsEvaluated -= 1; }]) { const d = change(f); expect(seen.has(d)).toBe(false); seen.add(d); }
    expect(change((c) => { c.notes = 'x'; c.analysis = null; })).toBe(d0);                    // notes and the stored analysis are not part of the raw digest
  });
  it('the CSV has one row per block, a pooled row, and the notice that the data are simulated', async () => {
    const rec = R.buildRunRecord(await sample()), lines = R.recordToCsv(rec).trim().split('\n');
    expect(lines[0]).toMatch(/SIMULATED/); expect(lines[1]).toMatch(/seed=4242/); expect(lines[2]).toMatch(/^block,decisions,errors/); expect(lines.length).toBe(3 + 12 + 1); expect(lines[lines.length - 1]).toMatch(/^pooled,600000,/);
  });
  it('Np < 100: no dispersion claim is made; p = 0 (200 dB): every block empty, N_detect infeasible, and the infinite value survives the round trip', async () => {
    const small = R.buildRunRecord(await B.runBlocks({ ebn0Db: 9, phaseDeg: 0, N: 1000, blocks: 3, seed: 1, yieldFn: now }));
    expect(small.analysis.dispersion.applicable).toBe(false); expect(small.analysis.dispersion.note).toMatch(/Np < 100/);
    const zero = R.buildRunRecord(await B.runBlocks({ ebn0Db: 200, phaseDeg: 0, N: 1000, blocks: 3, seed: 1, yieldFn: now }));
    expect(zero.analysis.theory.p).toBe(0); expect(zero.analysis.pooled.errors).toBe(0); expect(zero.analysis.dispersion.statistic).toBe(null);
    expect(zero.analysis.sizing.nDetect.feasible).toBe(false); expect(zero.analysis.sizing.nDetect.n).toBe(Infinity);
    const text = R.serializeRecord(zero); expect(text).toMatch(/"Infinity"/);
    const back = R.parseRecord(text); expect(back.problems).toEqual([]); expect(back.record.analysis.sizing.nDetect.n).toBe(Infinity);
  });
});
