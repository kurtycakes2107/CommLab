// Baseband / SDR acquisition protocol support for the BER experiment (requirements R04.1 to R04.4).
//
// WHAT THIS MODULE IS: the rules and the arithmetic for a physical experiment that has NOT been run (no hardware, no capture, no data exists in this
// project). It can freeze a manifest with a digest, import a raw acquisition against that manifest, keep every excluded and missing row with its
// reason, propagate stated input uncertainties to a predicted error probability, and make a PASS / FAIL / INCONCLUSIVE statement with a guard band.
//
// WHAT IT NEVER DOES: invent an instrument, a calibration, an operator, a measured value or a sign-off. Every such field is typed in by a person; a
// manifest that leaves one empty cannot be frozen as a measurement. Data produced by `makeSyntheticAcquisition` carry data_origin SYNTHETIC and the
// evidence class SYNTHETIC_ACQUISITION permanently; nothing here can turn them into MEASURED_LAB.
//
// The evidence class MEASURED_LAB means only "declared by an operator with all the traceability fields the manifest requires, and every check the
// software can make passed". The software cannot verify that an instrument existed or was calibrated; it can only refuse to proceed without the claim.
import { EngineeringError } from './quantity.js';
import { sha256Hex } from './hash.js';
import { lgam, betaQuantile } from './special.js';
import * as B from './ber-validation.js';

export const MANIFEST_SCHEMA = 'commslab.ber.manifest/1';
export const RAW_SCHEMA = 'commslab.ber.raw/1';
export const EVIDENCE = { SYNTHETIC: 'SYNTHETIC_ACQUISITION', MEASURED: 'MEASURED_LAB', INCOMPLETE: 'INCOMPLETE_MEASUREMENT' };
const bad = (code, msg, info) => new EngineeringError(code, msg, info);
const isStr = (x) => typeof x === 'string' && x.trim().length > 0;
const isNum = (x) => typeof x === 'number' && Number.isFinite(x);
const isInt = (x, lo = 0) => Number.isInteger(x) && x >= lo;

// ---- canonical form and digest ------------------------------------------------------------------------------------------------------------------
/** JSON with sorted object keys and no whitespace; numbers in JSON's shortest round-trip form. Non-finite numbers and undefined are refused. */
export function canonicalJson(v) {
  if (v === null || typeof v === 'string' || typeof v === 'boolean') return JSON.stringify(v);
  if (typeof v === 'number') { if (!Number.isFinite(v)) throw bad('invalid-input', 'a manifest cannot contain NaN or Infinity', { value: v }); return JSON.stringify(v); }
  if (Array.isArray(v)) return '[' + v.map(canonicalJson).join(',') + ']';
  if (typeof v === 'object') return '{' + Object.keys(v).sort().filter((k) => v[k] !== undefined).map((k) => JSON.stringify(k) + ':' + canonicalJson(v[k])).join(',') + '}';
  throw bad('invalid-input', `a manifest cannot contain a ${typeof v}`, { value: String(v) });
}
/** The content that the digest covers: everything except the digest itself, the freeze flag and the sign-off (which attest the digest, not the other way round). */
function digestContent(m) { const { digest, frozen, sign_off, ...rest } = m; return rest; }
export function manifestDigest(m) { return sha256Hex(canonicalJson(digestContent(m))); }

// ---- the manifest ---------------------------------------------------------------------------------------------------------------------------------
/** Everything that must be present for a manifest to be usable; returns the list of problems (empty = valid as a draft). Does not require sign-off. */
export function validateManifest(m) {
  const p = [];
  if (!m || typeof m !== 'object') return ['the manifest is not an object'];
  if (m.schema !== MANIFEST_SCHEMA) p.push(`schema must be ${MANIFEST_SCHEMA}`);
  if (!isStr(m.protocol_id)) p.push('protocol_id is missing');
  if (!isStr(m.version)) p.push('version is missing');
  if (!isStr(m.objective)) p.push('the objective is missing');
  if (m.campaign_type !== 'MEASUREMENT' && m.campaign_type !== 'SYNTHETIC_DRY_RUN') p.push('campaign_type must be MEASUREMENT or SYNTHETIC_DRY_RUN');
  if (!(m.confidence > 0 && m.confidence < 1)) p.push('confidence must be strictly between 0 and 1');
  if (!Array.isArray(m.configurations) || !m.configurations.length) p.push('at least one configuration is needed');
  else {
    const ids = new Set();
    m.configurations.forEach((c, i) => {
      if (!c || !isStr(c.id)) p.push(`configuration ${i}: id missing`); else if (ids.has(c.id)) p.push(`configuration id ${c.id} is repeated`); else ids.add(c.id);
      if (!c || !isNum(c.ebn0Db_nominal)) p.push(`configuration ${c && c.id}: ebn0Db_nominal must be a finite number (dB)`);
      if (!c || !isNum(c.phaseDeg_nominal)) p.push(`configuration ${c && c.id}: phaseDeg_nominal must be a finite number (degrees)`);
      if (!c || !isInt(c.N, 1)) p.push(`configuration ${c && c.id}: N (decisions per block) must be a whole number of at least 1`);
      if (!c || !isInt(c.blocks, 1)) p.push(`configuration ${c && c.id}: blocks must be a whole number of at least 1`);
    });
  }
  const a = m.data_acquisition;
  if (!a || typeof a !== 'object') p.push('data_acquisition is missing');
  else {
    if (!isStr(a.tx_sequence)) p.push('data_acquisition.tx_sequence (how the transmitted bits are defined or stored) is missing');
    if (!isStr(a.alignment_method)) p.push('data_acquisition.alignment_method is missing');
    if (!isInt(a.max_alignment_offset_bits, 0)) p.push('data_acquisition.max_alignment_offset_bits must be a whole number of at least 0');
  }
  if (!Array.isArray(m.exclusion_rules)) p.push('exclusion_rules must be a list (it may be empty)');
  else m.exclusion_rules.forEach((r, i) => { if (!r || !isStr(r.id) || !isStr(r.description)) p.push(`exclusion rule ${i} needs an id and a description`); });
  if (!m.missing_data_policy || !(m.missing_data_policy.max_missing_block_fraction >= 0 && m.missing_data_policy.max_missing_block_fraction <= 1)) p.push('missing_data_policy.max_missing_block_fraction must be between 0 and 1');
  const d = m.decision_rule;
  if (!d || typeof d !== 'object') p.push('decision_rule is missing');
  else {
    if (!(d.alpha > 0 && d.alpha < 1)) p.push('decision_rule.alpha must be strictly between 0 and 1');
    if (d.require_independence_check !== undefined && typeof d.require_independence_check !== 'boolean') p.push('decision_rule.require_independence_check must be true or false when given');
    if (!(isNum(d.implementation_loss_allowance_db) && d.implementation_loss_allowance_db >= 0)) p.push('decision_rule.implementation_loss_allowance_db must be a number of at least 0 (dB)');
    if (!(d.dispersion_alpha > 0 && d.dispersion_alpha < 1)) p.push('decision_rule.dispersion_alpha must be strictly between 0 and 1');
  }
  if (!m.uncertainty_budget || !Array.isArray(m.uncertainty_budget.components)) p.push('uncertainty_budget.components is missing');
  else p.push(...validateBudget(m.uncertainty_budget.components));
  if (!Array.isArray(m.instruments)) p.push('instruments must be a list');
  if (!isStr(m.notes_on_scope)) p.push('notes_on_scope (what the model does not cover) is missing');
  return p;
}
/** Extra requirements for a MEASUREMENT: named instruments with calibration identifiers, nothing left blank. */
function measurementRequirements(m) {
  const p = [];
  if (m.campaign_type !== 'MEASUREMENT') return p;
  if (!m.instruments.length) p.push('a MEASUREMENT needs at least one instrument entry');
  m.instruments.forEach((i, k) => {
    for (const f of ['role', 'id', 'calibration_certificate_id', 'calibration_valid_until_utc']) if (!i || !isStr(i[f])) p.push(`instrument ${k}: ${f} must be filled in by the operator`);
  });
  return p;
}
function signOffProblems(s, m) {
  const p = [];
  if (!s || typeof s !== 'object') return ['the sign-off is missing'];
  if (m.campaign_type === 'MEASUREMENT') for (const f of ['operator', 'reviewer', 'date_utc']) if (!isStr(s[f])) p.push(`sign_off.${f} must be entered by a person`);
  return p;
}
/** Freeze: validates, computes the digest, attaches the sign-off. A manifest cannot be frozen as a MEASUREMENT with an empty instrument or sign-off field. */
export function freezeManifest(draft, signOff = {}) {
  const problems = [...validateManifest(draft), ...measurementRequirements(draft), ...signOffProblems(signOff, draft)];
  if (problems.length) throw bad('manifest-not-freezable', `the manifest cannot be frozen: ${problems.join('; ')}`, { problems });
  const digest = manifestDigest(draft);
  return { ...draft, frozen: true, digest, sign_off: { ...signOff, digest_attested: digest } };
}
/** Is a manifest frozen, unmodified since, and (for a MEASUREMENT) fully signed? */
export function verifyManifest(m) {
  const problems = [...validateManifest(m)];
  if (!m || m.frozen !== true) problems.push('the manifest is not frozen');
  else {
    const d = manifestDigest(m);
    if (m.digest !== d) problems.push(`the digest ${m.digest} does not match the content (${d}): the manifest was changed after it was frozen`);
    if (!m.sign_off || m.sign_off.digest_attested !== m.digest) problems.push('the sign-off does not attest this digest');
    problems.push(...measurementRequirements(m), ...signOffProblems(m.sign_off, m));
  }
  return { ok: problems.length === 0, problems };
}
export const plannedTotals = (m) => ({ blocks: m.configurations.reduce((s, c) => s + c.blocks, 0), decisions: m.configurations.reduce((s, c) => s + c.blocks * c.N, 0) });

// ---- uncertainty budget ---------------------------------------------------------------------------------------------------------------------------
const DIST = { normal: 1, uniform: Math.sqrt(3), triangular: Math.sqrt(6) };
/** Each component: { id, description, quantity: 'ebn0_db' | 'phase_deg', type: 'A' | 'B', distribution, value, sensitivity } where value is the standard deviation (normal) or the half-width (uniform, triangular). */
export function validateBudget(components) {
  const p = [], ids = new Set();
  components.forEach((c, i) => {
    if (!c || !isStr(c.id)) p.push(`budget component ${i}: id missing`); else if (ids.has(c.id)) p.push(`budget component id ${c.id} is repeated`); else ids.add(c.id);
    if (!c || !['ebn0_db', 'phase_deg'].includes(c.quantity)) p.push(`budget component ${c && c.id}: quantity must be ebn0_db or phase_deg`);
    if (!c || !['A', 'B'].includes(c.type)) p.push(`budget component ${c && c.id}: type must be A (from repeated observations) or B (other information)`);
    if (!c || !(c.distribution in DIST)) p.push(`budget component ${c && c.id}: distribution must be normal, uniform or triangular`);
    if (!c || !(isNum(c.value) && c.value >= 0)) p.push(`budget component ${c && c.id}: value must be a number of at least 0`);
    if (!c || !isNum(c.sensitivity)) p.push(`budget component ${c && c.id}: sensitivity must be a number (1 when the component adds directly to the quantity)`);
    if (!c || !isStr(c.basis)) p.push(`budget component ${c && c.id}: basis (where the number comes from) must be stated`);
  });
  return p;
}
/** Standard uncertainty of one component, in the unit of its quantity: u = value / divisor, multiplied by |sensitivity|. */
export const componentStandardUncertainty = (c) => Math.abs(c.sensitivity) * c.value / DIST[c.distribution];
/** Combined standard uncertainty per quantity, components independent. Correlated components must be merged by the operator into one entry. */
export function combineBudget(components) {
  const problems = validateBudget(components); if (problems.length) throw bad('invalid-input', problems.join('; '), { problems });
  const out = { ebn0_db: { u: 0, components: [] }, phase_deg: { u: 0, components: [] }, assumption: 'components are independent; a correlated pair must be merged into one component by the operator' };
  for (const c of components) { const u = componentStandardUncertainty(c); out[c.quantity].components.push({ id: c.id, u, distribution: c.distribution, type: c.type }); out[c.quantity].u += u * u; }
  for (const q of ['ebn0_db', 'phase_deg']) { out[q].u = Math.sqrt(out[q].u); for (const c of out[q].components) c.share = out[q].u > 0 ? (c.u * c.u) / (out[q].u * out[q].u) : 0; }
  return out;
}
function draw(c, next, normal) {
  const x = c.distribution === 'normal' ? c.value * normal() : c.distribution === 'uniform' ? c.value * (2 * B.uniform53(next) - 1) : c.value * (B.uniform53(next) - B.uniform53(next));      // triangular: difference of two uniforms
  return c.sensitivity * x;
}
/**
 * Predicted error probability with the stated input uncertainties: the TRUE Eb/N0 and phase are taken as nominal plus the sum of the components, each drawn from its
 * own distribution (seeded, independent). Returns the nominal p, a first-order estimate, and the Monte Carlo distribution of p including quantiles. `lossDb` shifts the
 * Eb/N0 DOWN (an allowed implementation loss) for the upper end of the acceptance zone.
 */
export function predictBer({ ebn0Db, phaseDeg, components = [], draws = 20000, seed = 1, alpha = 0.05, lossDb = 0 }) {
  const problems = validateBudget(components); if (problems.length) throw bad('invalid-input', problems.join('; '), { problems });
  if (!(alpha > 0 && alpha < 1)) throw bad('invalid-confidence', 'alpha must be strictly between 0 and 1', {});
  if (!isInt(draws, 100)) throw bad('invalid-count', 'at least 100 draws are needed', {});
  const next = B.makeStream(seed, 0, 7), normal = B.makeNormal(B.makeStream(seed, 0, 8)), E = components.filter((c) => c.quantity === 'ebn0_db'), F = components.filter((c) => c.quantity === 'phase_deg');
  const ps = new Float64Array(draws), psLoss = new Float64Array(draws), shifts = new Float64Array(draws);
  for (let i = 0; i < draws; i++) {
    let e = ebn0Db, f = phaseDeg; for (const c of E) e += draw(c, next, normal); for (const c of F) f += draw(c, next, normal);
    ps[i] = B.berBpskPhase(e, f); psLoss[i] = B.berBpskPhase(e - lossDb, f); shifts[i] = e - ebn0Db;
  }
  const sorted = (a) => Float64Array.from(a).sort(), q = (a, u) => a[Math.min(a.length - 1, Math.max(0, Math.round(u * (a.length - 1))))];
  const s = sorted(ps), sl = sorted(psLoss), mean = ps.reduce((a, b) => a + b, 0) / draws, sd = Math.sqrt(ps.reduce((a, b) => a + (b - mean) ** 2, 0) / (draws - 1));
  const p0 = B.berBpskPhase(ebn0Db, phaseDeg), h = 1e-4, dpdE = (B.berBpskPhase(ebn0Db + h, phaseDeg) - B.berBpskPhase(ebn0Db - h, phaseDeg)) / (2 * h), dpdF = (B.berBpskPhase(ebn0Db, phaseDeg + h) - B.berBpskPhase(ebn0Db, phaseDeg - h)) / (2 * h);
  const comb = combineBudget(components);
  return { nominalP: p0, linear: { dpDEbn0Db: dpdE, dpDPhaseDeg: dpdF, uP: Math.hypot(dpdE * comb.ebn0_db.u, dpdF * comb.phase_deg.u), note: 'first-order propagation; the Monte Carlo columns are the ones used for decisions' },
    mc: { draws, seed, mean, sd, lo: q(s, alpha / 2), hi: q(s, 1 - alpha / 2), loWithLoss: q(sl, alpha / 2), hiWithLoss: q(sl, 1 - alpha / 2), alpha, lossDb }, budget: comb, ps };
}
/** Tail probabilities of a count K under the mixture of Binomial(N, p_j) over the predicted draws: how surprising is k when p itself is uncertain? */
export function mixtureTail(k, N, ps) {
  let cdf = 0, cdfBelow = 0; for (const p of ps) { cdf += B.binomCdfViaBeta(k, N, p); cdfBelow += k > 0 ? B.binomCdfViaBeta(k - 1, N, p) : 0; }
  cdf /= ps.length; cdfBelow /= ps.length; return { cdf, sf: 1 - cdfBelow };
}

// ---- chi-square (for the dispersion check) -------------------------------------------------------------------------------------------------------
/** Regularised lower incomplete gamma P(a, x): series for x < a + 1, continued fraction (Lentz) otherwise. */
function gammaP(a, x) {
  if (x <= 0) return 0;
  if (x < a + 1) { let sum = 1 / a, term = sum; for (let n = 1; n < 10000; n++) { term *= x / (a + n); sum += term; if (Math.abs(term) < Math.abs(sum) * 1e-17) break; } return sum * Math.exp(-x + a * Math.log(x) - lgam(a)); }
  const tiny = 1e-300; let b = x + 1 - a, c = 1 / tiny, d = 1 / b, h = d;
  for (let i = 1; i < 10000; i++) { const an = -i * (i - a); b += 2; d = an * d + b; if (Math.abs(d) < tiny) d = tiny; c = b + an / c; if (Math.abs(c) < tiny) c = tiny; d = 1 / d; const del = d * c; h *= del; if (Math.abs(del - 1) < 1e-16) break; }
  return 1 - Math.exp(-x + a * Math.log(x) - lgam(a)) * h;
}
export const chiSquareCdf = (x, df) => gammaP(df / 2, x / 2);
/** Quantile of chi-square with `df` degrees of freedom by bisection on the CDF (monotone, bracketed). */
export function chiSquareQuantile(q, df) {
  if (!(q > 0 && q < 1) || !(df > 0)) throw bad('invalid-input', 'chiSquareQuantile needs 0 < q < 1 and df > 0', {});
  let lo = 0, hi = Math.max(10, df * 4); while (chiSquareCdf(hi, df) < q) hi *= 2;
  for (let i = 0; i < 200; i++) { const mid = (lo + hi) / 2; if (chiSquareCdf(mid, df) < q) lo = mid; else hi = mid; if (hi - lo < 1e-13 * hi) break; }
  return (lo + hi) / 2;
}
/** Two-sided exact (Clopper-Pearson) interval for p from k errors in N decisions at confidence 1 - alpha. */
export function exactTwoSided(k, N, alpha) {
  const lo = k === 0 ? 0 : betaQuantile(alpha / 2, k, N - k + 1), hi = k === N ? 1 : betaQuantile(1 - alpha / 2, k + 1, N - k);
  return { lo, hi };
}
/** The Eb/N0 (dB) at which the ideal model gives p, found by bisection on the monotone model; null outside [-40, 80] dB. */
export function equivalentEbn0Db(p, phaseDeg) {
  if (!(p > 0 && p < 0.5) || Math.abs(B.cosDeg(phaseDeg)) < 1e-12) return null;
  let lo = -40, hi = 80; if (B.berBpskPhase(lo, phaseDeg) < p || B.berBpskPhase(hi, phaseDeg) > p) return null;
  for (let i = 0; i < 200; i++) { const mid = (lo + hi) / 2; if (B.berBpskPhase(mid, phaseDeg) > p) lo = mid; else hi = mid; }
  return (lo + hi) / 2;
}

// ---- importing an acquisition ---------------------------------------------------------------------------------------------------------------------
const bitsOf = (s, what, problems) => { if (typeof s !== 'string' || !/^[01]*$/.test(s)) { problems.push(`${what}: bits must be a string of 0 and 1`); return null; } return s; };
/**
 * Import a raw acquisition (schema commslab.ber.raw/1) against a FROZEN manifest. Never throws on data problems: it returns `ok: false` with every problem
 * listed, so nothing is silently dropped. Rows that are excluded or missing are kept with their reasons. `files` (optional) maps a raw file name to its bytes
 * so the declared SHA-256 can be checked; without them the checksums are reported as unverified.
 */
export function importAcquisition(manifest, acq, files = {}) {
  const problems = [], warnings = [], mv = verifyManifest(manifest);
  if (!mv.ok) return { ok: false, problems: ['the manifest is not usable: ' + mv.problems.join('; ')], warnings, configurations: [], evidence_class: EVIDENCE.INCOMPLETE };
  if (!acq || typeof acq !== 'object' || acq.schema !== RAW_SCHEMA) return { ok: false, problems: [`the acquisition schema must be ${RAW_SCHEMA}`], warnings, configurations: [], evidence_class: EVIDENCE.INCOMPLETE };
  if (acq.manifest_digest !== manifest.digest) problems.push(`the acquisition was recorded against manifest ${acq.manifest_digest}, not the frozen ${manifest.digest}`);
  if (acq.data_origin !== 'MEASURED' && acq.data_origin !== 'SYNTHETIC') problems.push('data_origin must be MEASURED or SYNTHETIC');
  if (acq.data_origin === 'SYNTHETIC' && !(acq.generator && isStr(acq.generator.kind))) problems.push('a SYNTHETIC acquisition must say how it was generated (generator.kind)');
  if (manifest.campaign_type === 'SYNTHETIC_DRY_RUN' && acq.data_origin === 'MEASURED') problems.push('a SYNTHETIC_DRY_RUN manifest cannot receive measured data');
  if (manifest.campaign_type === 'MEASUREMENT' && acq.data_origin === 'SYNTHETIC') warnings.push('synthetic data were supplied against a MEASUREMENT manifest; they are kept as SYNTHETIC_ACQUISITION and cannot count as the measurement');
  const rawChecks = [];
  for (const f of Array.isArray(acq.raw_files) ? acq.raw_files : []) {
    const r = { name: f && f.name, declared_sha256: f && f.sha256, verified: false };
    if (!f || !isStr(f.name) || !/^[0-9a-f]{64}$/.test(f.sha256 || '')) { problems.push(`raw file entry ${JSON.stringify(f && f.name)} needs a name and a 64-hex SHA-256`); }
    else if (files[f.name]) { const got = sha256Hex(files[f.name]); r.computed_sha256 = got; r.verified = got === f.sha256; if (!r.verified) problems.push(`raw file ${f.name}: SHA-256 ${got} differs from the declared ${f.sha256}`); }
    else r.note = 'bytes not supplied: checksum declared but not verified here';
    rawChecks.push(r);
  }
  const byConfig = new Map((Array.isArray(acq.configurations) ? acq.configurations : []).map((c) => [c && c.configuration_id, c]));
  for (const id of byConfig.keys()) if (!manifest.configurations.some((c) => c.id === id)) problems.push(`configuration ${JSON.stringify(id)} is not in the manifest`);
  const rules = new Set(manifest.exclusion_rules.map((r) => r.id)), maxOff = manifest.data_acquisition.max_alignment_offset_bits, out = [];
  for (const cfg of manifest.configurations) {
    const got = byConfig.get(cfg.id), rows = got && Array.isArray(got.blocks) ? got.blocks : [], seen = new Set(), ok = [], excluded = [], missing = [];
    for (const r of rows) {
      const tag = `${cfg.id} block ${r && r.block}`;
      if (!r || !isInt(r.block, 0) || r.block >= cfg.blocks) { problems.push(`${tag}: block index outside 0..${cfg.blocks - 1}`); continue; }
      if (seen.has(r.block)) { problems.push(`${tag}: repeated`); continue; } seen.add(r.block);
      if (r.status === 'MISSING') { if (!isStr(r.reason)) problems.push(`${tag}: a missing block needs a reason`); missing.push({ block: r.block, reason: r.reason || '' }); continue; }
      let errors = r.errors, decisions = r.decisions;
      if (r.tx !== undefined || r.rx !== undefined) {
        const tx = bitsOf(r.tx, `${tag} tx`, problems), rx = bitsOf(r.rx, `${tag} rx`, problems), off = r.alignment_offset_bits ?? 0;
        if (tx === null || rx === null) continue;
        if (!isInt(off, 0) || off > maxOff) { problems.push(`${tag}: alignment offset ${off} bits outside 0..${maxOff} allowed by the manifest`); continue; }
        if (tx.length !== cfg.N) { problems.push(`${tag}: ${tx.length} transmitted bits but the manifest has N = ${cfg.N}`); continue; }
        if (rx.length < off + tx.length) { problems.push(`${tag}: alignment mismatch: ${rx.length} received bits cannot cover ${tx.length} transmitted bits at offset ${off}`); continue; }
        if (rx.length > off + tx.length) warnings.push(`${tag}: ${rx.length - off - tx.length} trailing received bits ignored`);
        let e = 0; for (let i = 0; i < tx.length; i++) if (tx.charCodeAt(i) !== rx.charCodeAt(i + off)) e++;
        if (errors !== undefined && errors !== e) { problems.push(`${tag}: the stated error count ${errors} differs from ${e} counted from the bits`); continue; }
        errors = e; decisions = tx.length;
      }
      if (!isInt(errors, 0) || !isInt(decisions, 1)) { problems.push(`${tag}: errors and decisions must be whole numbers`); continue; }
      if (decisions !== cfg.N) { problems.push(`${tag}: ${decisions} decisions but the manifest has N = ${cfg.N}; partial blocks are not counted`); continue; }
      if (errors > decisions) { problems.push(`${tag}: ${errors} errors exceed ${decisions} decisions`); continue; }
      if (r.status === 'EXCLUDED') {
        if (!rules.has(r.rule_id)) problems.push(`${tag}: excluded under rule ${JSON.stringify(r.rule_id)} which the frozen manifest does not define`);
        if (!isStr(r.reason)) problems.push(`${tag}: an excluded block needs a reason`);
        excluded.push({ block: r.block, errors, decisions, rule_id: r.rule_id, reason: r.reason || '' }); continue;
      }
      if (r.status !== 'OK') { problems.push(`${tag}: status must be OK, EXCLUDED or MISSING`); continue; }
      ok.push({ block: r.block, errors, decisions });
    }
    for (let b = 0; b < cfg.blocks; b++) if (!seen.has(b)) missing.push({ block: b, reason: 'planned in the manifest, not present in the import' });
    out.push({ id: cfg.id, planned_blocks: cfg.blocks, N: cfg.N, ok, excluded, missing, measured_ebn0Db: got && got.measured_ebn0Db !== undefined ? got.measured_ebn0Db : null });
  }
  let evidence;
  if (acq.data_origin === 'SYNTHETIC') evidence = EVIDENCE.SYNTHETIC;
  else {
    const need = []; if (!isStr(acq.operator)) need.push('operator'); if (!isStr(acq.started_utc)) need.push('started_utc'); if (!Array.isArray(acq.instrument_ids) || !acq.instrument_ids.length) need.push('instrument_ids'); if (!rawChecks.length) need.push('raw_files');
    for (const i of manifest.instruments) if (!(acq.instrument_ids || []).includes(i.id)) need.push(`instrument ${i.id} not listed in the acquisition`);
    if (need.length) problems.push('traceability fields missing: ' + need.join(', '));
    evidence = problems.length ? EVIDENCE.INCOMPLETE : EVIDENCE.MEASURED;
  }
  return { ok: problems.length === 0, problems, warnings, configurations: out, raw_files: rawChecks, evidence_class: evidence, data_origin: acq.data_origin, acquisition_id: acq.acquisition_id ?? null, manifest_digest: manifest.digest };
}

// ---- the decision ----------------------------------------------------------------------------------------------------------------------------------
/**
 * One configuration: measured counts against the model with the stated input uncertainties. Rule (frozen in the manifest, applied here):
 *   M = exact two-sided interval for the true error probability from the retained blocks, level 1 - alpha;
 *   Z = acceptance zone [lower alpha/2 quantile of p(true Eb/N0), upper 1 - alpha/2 quantile of p(true Eb/N0 - allowed loss)];
 *   PASS if M lies inside Z, FAIL if M and Z are disjoint, INCONCLUSIVE otherwise.
 * Gates that can only worsen the decision to INCONCLUSIVE: too many missing blocks, block counts more dispersed (or less) than independent decisions allow around their own mean
 * (correlated or duplicated errors: the binomial interval is then not valid), and an exclusion that changes the decision.
 */
export function decideConfiguration(manifest, cfgImport, { draws = 20000, seed = 1 } = {}) {
  const cfg = manifest.configurations.find((c) => c.id === cfgImport.id), d = manifest.decision_rule, alpha = d.alpha, reasons = [], gates = [], caveats = [];
  const K = cfgImport.ok.map((b) => b.errors), blocks = K.length, N = cfg.N, total = K.reduce((a, b) => a + b, 0), decisions = blocks * N;
  const missingFraction = (cfgImport.missing.length) / cfg.blocks, maxMiss = manifest.missing_data_policy.max_missing_block_fraction;
  const ebn0 = isNum(cfgImport.measured_ebn0Db) ? cfgImport.measured_ebn0Db : cfg.ebn0Db_nominal;
  const pred = predictBer({ ebn0Db: ebn0, phaseDeg: cfg.phaseDeg_nominal, components: manifest.uncertainty_budget.components, draws, seed, alpha, lossDb: d.implementation_loss_allowance_db });
  if (!blocks) return { id: cfg.id, decision: 'INCONCLUSIVE', reasons: ['no retained block'], gates: [], caveats: [], retained_blocks: 0, evidence: 'none' };
  const M = exactTwoSided(total, decisions, alpha), Z = { lo: pred.mc.lo, hi: pred.mc.hiWithLoss };
  if (missingFraction > maxMiss) { gates.push('missing'); reasons.push(`${(100 * missingFraction).toFixed(1)} % of the planned blocks are missing, more than the ${(100 * maxMiss).toFixed(1)} % the manifest allows`); }
  // Independence check: dispersion of the block counts around the OBSERVED mean (so that a real offset from the model, which is what the decision is about, is not
  // mistaken for correlated errors): D = sum (K_b - Kbar)^2 / (Kbar (1 - pHat)) is about chi-square with B - 1 degrees of freedom for independent decisions.
  const kbar = total / blocks, pObs = total / decisions, v = kbar * (1 - pObs);
  let dispersion = null;
  if (kbar >= 100 && blocks >= 3 && v > 0) {
    const D = K.reduce((s2, k) => s2 + (k - kbar) ** 2 / v, 0), a = d.dispersion_alpha, df = blocks - 1, lo = chiSquareQuantile(a / 2, df), hi = chiSquareQuantile(1 - a / 2, df);
    dispersion = { statistic: D, df, lo, hi, applicable: true, around: 'observed mean', verdict: D > hi ? 'over' : D < lo ? 'under' : 'ok' };
    if (D > hi) { gates.push('overdispersed'); reasons.push(`block counts vary more than independent decisions allow (statistic ${D.toFixed(1)} above ${hi.toFixed(1)}): errors may be correlated or bursty, so the binomial interval is not valid`); }
    if (D < lo) { gates.push('underdispersed'); reasons.push(`block counts vary less than independent decisions allow (statistic ${D.toFixed(1)} below ${lo.toFixed(1)}): duplicated, filtered or synthesised counts?`); }
  } else {
    dispersion = { applicable: false, note: 'fewer than 100 observed errors per block (or fewer than 3 blocks): the dispersion check cannot be made, so correlated errors cannot be excluded from the counts alone' };
    caveats.push('independence of the errors is ASSUMED, not verified: with fewer than 100 errors per block the block-to-block dispersion cannot be tested, and bursty errors would make the interval too narrow');
    if (d.require_independence_check === true) { gates.push('independence-unverified'); reasons.push('the manifest requires the independence check and it cannot be made at this error count, so no PASS or FAIL is claimed'); }
  }
  let decision = M.lo >= Z.lo && M.hi <= Z.hi ? 'PASS' : M.lo > Z.hi || M.hi < Z.lo ? 'FAIL' : 'INCONCLUSIVE';
  if (decision === 'PASS' && gates.length) { reasons.unshift('the counts lie inside the acceptance zone, but a data-quality gate failed, so no PASS is claimed'); decision = 'INCONCLUSIVE'; }
  else if (decision === 'FAIL' && (gates.includes('overdispersed') || gates.includes('underdispersed') || gates.includes('independence-unverified'))) { reasons.unshift('the counts lie outside the acceptance zone, but they do not behave like independent decisions, so no FAIL is claimed'); decision = 'INCONCLUSIVE'; }
  else if (decision === 'PASS') reasons.push('the measured interval lies entirely inside the acceptance zone');
  else if (decision === 'FAIL') reasons.push(M.lo > Z.hi ? 'the measured error probability is above the zone allowed by the model, the input uncertainty and the implementation-loss allowance' : 'the measured error probability is below the ideal model by more than the input uncertainty allows: check the Eb/N0 estimate, the noise bandwidth and the alignment');
  else reasons.push('the measured interval overlaps the edge of the acceptance zone: the data cannot decide');
  let withExcluded = null;
  if (cfgImport.excluded.length) {
    const all = [...cfgImport.ok, ...cfgImport.excluded], tot = all.reduce((s, b) => s + b.errors, 0), M2 = exactTwoSided(tot, all.length * N, alpha);
    const dec2 = M2.lo >= Z.lo && M2.hi <= Z.hi ? 'PASS' : M2.lo > Z.hi || M2.hi < Z.lo ? 'FAIL' : 'INCONCLUSIVE';
    withExcluded = { decision: dec2, interval: M2, errors: tot, decisions: all.length * N };
    if (dec2 !== decision) { gates.push('exclusion-sensitive'); reasons.push(`including the ${cfgImport.excluded.length} excluded block(s) would change the decision to ${dec2}; the exclusion decides the outcome`); if (decision !== 'INCONCLUSIVE') decision = 'INCONCLUSIVE'; }
  }
  const pHat = total / decisions, shift = equivalentEbn0Db(pHat, cfg.phaseDeg_nominal);
  return { id: cfg.id, decision, reasons, gates, caveats, retained_blocks: blocks, excluded_blocks: cfgImport.excluded.length, missing_blocks: cfgImport.missing.length, N, decisions, errors: total, pHat,
    measured_interval: M, acceptance_zone: Z, predicted: { nominalP: pred.nominalP, mc: { ...pred.mc }, linear: pred.linear, ebn0Db_used: ebn0 }, dispersion, with_excluded: withExcluded,
    equivalent_ebn0Db: shift, equivalent_shift_db: shift === null ? null : shift - ebn0, mixture: mixtureTail(total, decisions, pred.ps.length > 400 ? pred.ps.subarray(0, 400) : pred.ps),
    sizing: { nDetect95: B.nDetect(pred.nominalP, 0.95), expectedErrorsRetained: decisions * pred.nominalP } };
}
export function analyseAcquisition(manifest, imported, opts) {
  if (!imported.ok) return { ok: false, problems: imported.problems, evidence_class: imported.evidence_class, configurations: [] };
  return { ok: true, evidence_class: imported.evidence_class, data_origin: imported.data_origin, configurations: imported.configurations.map((c) => decideConfiguration(manifest, c, opts)),
    statement: imported.evidence_class === EVIDENCE.MEASURED ? 'MEASURED_LAB: declared by the operator with the traceability the manifest requires; the software cannot verify the instruments themselves.' : 'SYNTHETIC_ACQUISITION: generated by software. It tests the protocol and the arithmetic. It is not a measurement and proves nothing about any receiver.' };
}

// ---- synthetic acquisitions (tests and dry run only) ----------------------------------------------------------------------------------------------
/**
 * A synthetic acquisition for a manifest, for exercising the importer and the decision rule. kind: 'nominal' (bit-level simulator at the configuration), 'shifted'
 * (the simulator at Eb/N0 shifted by `shiftDb`: a deliberate implementation loss or gain), 'extra_errors' (a fixed number of extra errors in every block: counted exactly, but not a random process),
 * 'extra_flips' (every decision additionally flipped independently with probability `flipProb`),
 * 'bursts' (a burst of `burst` consecutive errors starts with probability p/burst per decision, so the mean error count is unchanged and its variance is `burst` times larger), 'zero' (no errors at all), plus `dropBlocks` (indices removed) and `excludeBlocks` (indices excluded under `ruleId`).
 * Always data_origin SYNTHETIC with its generator recorded.
 */
export async function makeSyntheticAcquisition(manifest, { kind = 'nominal', seed = 1, shiftDb = 0, extraErrors = 0, flipProb = 0, burst = 1, dropBlocks = [], excludeBlocks = [], ruleId = null, withBits = false } = {}) {
  const configurations = [];
  for (const [ci, cfg] of manifest.configurations.entries()) {
    const rows = [];
    let counts;
    if (kind === 'zero') counts = new Array(cfg.blocks).fill(0);
    else if (kind === 'bursts') {
      const p = B.berBpskPhase(cfg.ebn0Db_nominal + shiftDb, cfg.phaseDeg_nominal), ad = B.makeBinomialSampler(cfg.N, p / burst), next = B.makeStream(seed + ci, 0, 9);
      counts = Array.from({ length: cfg.blocks }, () => Math.min(cfg.N, burst * ad.draw(B.uniform53(next))));
    } else {
      const run = await B.runBlocks({ ebn0Db: cfg.ebn0Db_nominal + (kind === 'shifted' ? shiftDb : 0), phaseDeg: cfg.phaseDeg_nominal, N: cfg.N, blocks: cfg.blocks, seed: seed + ci, yieldFn: () => Promise.resolve() });
      counts = run.blocks.map((b) => b.errors);
    }
    if (kind === 'extra_errors') counts = counts.map((k) => Math.min(cfg.N, k + extraErrors));                    // the SAME number in every block: not a random process, and the dispersion gate says so
    if (kind === 'extra_flips') {                                                                                  // every decision additionally flipped with probability flipProb, independently
      const next = B.makeStream(seed + 1000 * ci, 0, 10);
      counts = counts.map((k) => { const fixed = B.makeBinomialSampler(cfg.N - k, flipProb).draw(B.uniform53(next)), broken = k > 0 ? B.makeBinomialSampler(k, flipProb).draw(B.uniform53(next)) : 0; return k + fixed - broken; });
    }
    for (let b = 0; b < cfg.blocks; b++) {
      if (dropBlocks.includes(b)) continue;
      const row = { block: b, status: excludeBlocks.includes(b) ? 'EXCLUDED' : 'OK', errors: counts[b], decisions: cfg.N };
      if (row.status === 'EXCLUDED') { row.rule_id = ruleId; row.reason = 'synthetic exclusion for a test'; }
      if (withBits) { const tx = Array.from({ length: cfg.N }, (_, i) => ((i * 2654435761 + b) >>> 7) & 1), rx = tx.slice(), step = Math.max(1, Math.floor(cfg.N / Math.max(1, counts[b]))); for (let e = 0, i = 0; e < counts[b] && i < cfg.N; e++, i += step) rx[i] ^= 1; row.tx = tx.join(''); row.rx = rx.join(''); row.alignment_offset_bits = 0; }
      rows.push(row);
    }
    configurations.push({ configuration_id: cfg.id, blocks: rows });
  }
  return { schema: RAW_SCHEMA, manifest_digest: manifest.digest, acquisition_id: `SYNTH-${kind}-${seed}`, data_origin: 'SYNTHETIC', generator: { kind, seed, shiftDb, extraErrors, burst, simulator: 'bit-level (ber-validation.js) except bursts: aggregate binomial draws' }, raw_files: [], configurations };
}
