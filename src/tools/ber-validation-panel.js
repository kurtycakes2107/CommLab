// BER validation workspace (module 16, Answer Checker): a fixed-N, seeded, bit-level BPSK experiment with one-sided bounds and their coverage,
// export/import of every block, and an in-page comparison with the independent reference values.
//
// Everything on this panel is SIMULATED in the page by src/engine/ber-validation.js (ideal coherent BPSK, real AWGN, perfect timing). None of it is a
// measurement. The physical experiment that would test the model against hardware has not been run: docs/validation/LAB_PROTOCOL.md says what it needs.
import * as React from 'react';
import { Box } from '../labs/lab-ui.js';
import { ScreenModels } from '../ui/model-info.js';
import { DgNum } from '../digital/digital-lab.js';
import { F_INPUT } from '../reference/formula-data.js';
import { sySaveFile, syDay } from '../sync/offline-sync.js';
import * as B from '../engine/ber-validation.js';
import * as R from '../engine/ber-records.js';
import { compareWithReference } from '../engine/ber-reference-check.js';

const MAX_TOTAL_DECISIONS = 2e7, MAX_N = 2e6, MAX_BLOCKS = 200, COVERAGE_TERMS = 2e6;
const sci = (x, d = 4) => (x === 0 ? '0' : Number.isFinite(x) ? x.toExponential(d) : String(x));
const int = (x) => (Number.isFinite(x) ? Math.round(x).toLocaleString('en-US') : String(x));
const pct = (x) => (x * 100).toFixed(2) + ' %';

/** Plot of k/N per block on a log axis. A block with ZERO errors is a downward triangle at its one-sided exact upper bound: no BER value is drawn for it. */
function BlockPlot({ analysis, N, confidence }) {
  const ref = React.useRef(null), _w = React.useState(640), w = _w[0], setW = _w[1];
  React.useLayoutEffect(function () {
    var el = ref.current; if (!el) return undefined;
    function f() { setW(Math.max(280, Math.round(el.getBoundingClientRect().width))); }
    f(); window.addEventListener('resize', f); return function () { window.removeEventListener('resize', f); };
  }, []);
  const rows = analysis.perBlock.concat([{ block: 'all', errors: analysis.pooled.errors, decisions: analysis.pooled.decisions, ber: analysis.pooled.ber, empty: analysis.pooled.errors === 0, bounds: analysis.pooled.bounds }]);
  const vals = []; rows.forEach(function (r) { if (r.errors > 0) vals.push(r.ber); vals.push(r.bounds.exact); });
  if (analysis.theory.p > 0) vals.push(analysis.theory.p);
  const lo = Math.min.apply(null, vals), hi = Math.max.apply(null, vals);
  const yMin = Math.pow(10, Math.floor(Math.log10(lo) - 0.2)), yMax = Math.min(1, Math.pow(10, Math.ceil(Math.log10(hi) + 0.2)));
  const h = 280, L = 58, Rm = 10, T = 12, Bm = 34, pw = w - L - Rm, ph = h - T - Bm, n = rows.length;
  const ly = function (y) { return T + ph * (1 - (Math.log10(y) - Math.log10(yMin)) / (Math.log10(yMax) - Math.log10(yMin))); };
  const lx = function (i) { return L + (i + 0.5) * (pw / n); };
  const decades = []; for (let e = Math.ceil(Math.log10(yMin)); e <= Math.floor(Math.log10(yMax)); e++) decades.push(e);
  const tri = function (x, y, key, color, title) { return React.createElement('path', { key: key, d: 'M' + (x - 5) + ' ' + (y - 6) + 'L' + (x + 5) + ' ' + (y - 6) + 'L' + x + ' ' + (y + 4) + 'Z', fill: color, stroke: '#0a0d10', strokeWidth: 1 }, React.createElement('title', null, title)); };
  const els = [];
  decades.forEach(function (e) { els.push(React.createElement('line', { key: 'g' + e, x1: L, x2: w - Rm, y1: ly(Math.pow(10, e)), y2: ly(Math.pow(10, e)), stroke: 'var(--line)', strokeWidth: 1 }), React.createElement('text', { key: 't' + e, x: L - 6, y: ly(Math.pow(10, e)) + 4, textAnchor: 'end', fill: 'var(--dim)', fontSize: 12, fontFamily: 'monospace' }, '1e' + String(e).replace('-', '\u2212'))); });
  if (analysis.theory.p > 0 && analysis.theory.p >= yMin && analysis.theory.p <= yMax) els.push(React.createElement('line', { key: 'th', x1: L, x2: w - Rm, y1: ly(analysis.theory.p), y2: ly(analysis.theory.p), stroke: '#3ddc84', strokeWidth: 1.5, strokeDasharray: '6 4' }, React.createElement('title', null, 'theoretical p = ' + sci(analysis.theory.p))));
  els.push(React.createElement('line', { key: 'sep', x1: lx(n - 2) + pw / n / 2, x2: lx(n - 2) + pw / n / 2, y1: T, y2: h - Bm, stroke: 'var(--line)', strokeDasharray: '2 3' }));
  rows.forEach(function (r, i) {
    const x = lx(i), label = (r.block === 'all' ? 'all blocks' : 'block ' + (r.block + 1)) + ': ' + int(r.errors) + ' errors in ' + int(r.decisions) + ' decisions';
    if (r.errors > 0) {
      els.push(React.createElement('line', { key: 'e' + i, x1: x, x2: x, y1: ly(r.ber), y2: ly(Math.min(1, r.bounds.exact)), stroke: '#38d0e8', strokeWidth: 1 }),
        React.createElement('circle', { key: 'c' + i, cx: x, cy: ly(r.ber), r: 3.5, fill: '#38d0e8', stroke: '#0a0d10' }, React.createElement('title', null, label + '; k/N = ' + sci(r.ber) + ', ' + Math.round(confidence * 100) + ' % one-sided exact upper bound ' + sci(r.bounds.exact))));
    } else els.push(tri(x, ly(r.bounds.exact), 'z' + i, 'var(--amber)', label + ': no error observed; the exact ' + Math.round(confidence * 100) + ' % upper bound is ' + sci(r.bounds.exact) + '. No BER value is plotted.'));
    if (n <= 24 || i === 0 || i === n - 1 || (i + 1) % 10 === 0) els.push(React.createElement('text', { key: 'x' + i, x: x, y: h - Bm + 16, textAnchor: 'middle', fill: 'var(--dim)', fontSize: 12, fontFamily: 'monospace' }, r.block === 'all' ? 'all' : String(r.block + 1)));
  });
  els.push(React.createElement('text', { key: 'xl', x: L + pw / 2, y: h - 4, textAnchor: 'middle', fill: 'var(--dim)', fontSize: 12 }, 'block (all = pooled)'));
  return React.createElement('div', { ref: ref, className: 'min-w-0' },
    React.createElement('svg', { width: w, height: h, viewBox: '0 0 ' + w + ' ' + h, role: 'img', 'aria-label': 'Error fraction k over N for each block on a logarithmic axis, with the theoretical probability as a dashed line. A block with no error is a downward triangle at its upper bound, not a point.', style: { display: 'block', maxWidth: '100%' } }, els),
    React.createElement('div', { className: 'flex flex-wrap gap-3 mono d text-[12px] mt-1' },
      React.createElement('span', null, '\u25CF k/N, with a bar up to the one-sided exact ' + Math.round(confidence * 100) + ' % bound'),
      React.createElement('span', { style: { color: 'var(--amber)' } }, '\u25BC zero errors: drawn at the upper bound, never as a BER'),
      React.createElement('span', { style: { color: '#3ddc84' } }, '- - theoretical p')));
}

function TheoryReadouts({ a, N, blocks, confidence }) {
  const t = a.theory, d = a.sizing.nDetect, items = [
    ['Theoretical p', sci(t.p, 6)], ['E[K] per block, N p', t.expectedErrorsPerBlock < 1e6 ? t.expectedErrorsPerBlock.toPrecision(6) : sci(t.expectedErrorsPerBlock, 4)],
    ['P(K = 0) per block', t.P0 < 1e-300 ? 'below 1e-300 (ln = ' + t.lnP0.toFixed(1) + ')' : sci(t.P0, 4)], ['Expected empty blocks', t.expectedEmptyBlocks < 1e-3 ? sci(t.expectedEmptyBlocks, 2) : t.expectedEmptyBlocks.toPrecision(4)],
    ['N_detect (' + Math.round(confidence * 100) + ' %)', d.feasible ? int(d.n) + (d.ambiguous ? ' (exact tie)' : '') + ' decisions' : 'infeasible: p = 0'], ['N_min, zero-count bound 1e\u22125', int(a.sizing.nMinZeroCount1e5.n) + ' decisions']];
  return React.createElement('div', { className: 'grid gap-2 grid-cols-2 md:grid-cols-3 mono text-[12px]' }, items.map(function (p) { return React.createElement('div', { key: p[0], className: 'inset p-2' }, React.createElement('div', { className: 'lab' }, p[0]), React.createElement('div', { className: 'text-[14px] break-words' }, p[1])); }));
}

function CoverageTable({ N, p, confidence }) {
  if (!(p > 0 && p < 1) || N * Math.min(p, 1 - p) > COVERAGE_TERMS) return React.createElement('p', { className: 'm-0 d text-[12px]' }, 'Coverage is not computed here: it sums the binomial term by term, and this N p is too large for a quick answer (the validation runner does the 21 reference cells).');
  const c = B.coverageOfBounds(N, p, confidence), rows = [['Wald', c.wald, c.thresholds.wald], ['Wilson', c.wilson, c.thresholds.wilson], ['Exact (Clopper-Pearson)', c.exact, c.thresholds.exact]];
  return React.createElement('div', { className: 'overflow-auto', tabIndex: 0, role: 'region', 'aria-label': 'Coverage table, scrollable' }, React.createElement('table', { className: 'mono text-[12px] w-full' },
    React.createElement('caption', { className: 'lab text-left mb-1' }, 'Coverage of each one-sided ' + Math.round(confidence * 100) + ' % bound at N = ' + int(N) + ' and p = ' + sci(p, 4)),
    React.createElement('thead', null, React.createElement('tr', null, ['Bound', 'Coverage', 'Needs at least k errors', 'Reads'].map(function (h) { return React.createElement('th', { key: h, scope: 'col', className: 'text-left pr-2' }, h); }))),
    React.createElement('tbody', null, rows.map(function (r) { const ok = r[1] >= confidence - 1e-9; return React.createElement('tr', { key: r[0] }, React.createElement('th', { scope: 'row', className: 'text-left pr-2' }, r[0]), React.createElement('td', { className: 'pr-2' }, r[1].toFixed(6)), React.createElement('td', { className: 'pr-2' }, int(r[2])), React.createElement('td', { className: ok ? 'g' : 'r' }, ok ? 'at least nominal' : 'BELOW nominal by ' + ((confidence - r[1]) * 100).toFixed(2) + ' points')); }))),
    React.createElement('p', { className: 'm-0 mt-1 d text-[12px]' }, 'Coverage is a property of the procedure, summed exactly over every possible count k at this N and p (mass beyond the sum: ' + sci(c.massBeyond, 1) + '). It is not the probability that p is below the bound from one run.'));
}

function BlockTable({ a }) {
  return React.createElement('div', { className: 'overflow-auto', style: { maxHeight: 320 }, tabIndex: 0, role: 'region', 'aria-label': 'Per-block results table, scrollable' }, React.createElement('table', { className: 'mono text-[12px] w-full', id: 'ber-block-table' },
    React.createElement('caption', { className: 'lab text-left mb-1' }, 'Every block, including the ones with no error, and the pooled row'),
    React.createElement('thead', null, React.createElement('tr', null, ['Block', 'Errors k', 'k/N', 'Wald upper', 'Wilson upper', 'Exact upper'].map(function (h) { return React.createElement('th', { key: h, scope: 'col', className: 'text-left pr-2' }, h); }))),
    React.createElement('tbody', null, a.perBlock.map(function (r) { return React.createElement('tr', { key: r.block }, React.createElement('th', { scope: 'row', className: 'text-left pr-2' }, r.block + 1), React.createElement('td', { className: 'pr-2' }, int(r.errors)), React.createElement('td', { className: 'pr-2' }, r.errors === 0 ? '0 (no BER claimed)' : sci(r.ber, 5)), React.createElement('td', { className: 'pr-2' }, sci(r.bounds.wald, 5) + (r.errors === 0 ? ' \u2190 zero is the approximation failing' : '')), React.createElement('td', { className: 'pr-2' }, sci(r.bounds.wilson, 5)), React.createElement('td', null, sci(r.bounds.exact, 5))); }),
      React.createElement('tr', { key: 'pooled', style: { borderTop: '1px solid var(--line)' } }, React.createElement('th', { scope: 'row', className: 'text-left pr-2' }, 'Pooled'), React.createElement('td', { className: 'pr-2' }, int(a.pooled.errors)), React.createElement('td', { className: 'pr-2' }, a.pooled.errors === 0 ? '0 (no BER claimed)' : sci(a.pooled.ber, 5)), React.createElement('td', { className: 'pr-2' }, sci(a.pooled.bounds.wald, 5)), React.createElement('td', { className: 'pr-2' }, sci(a.pooled.bounds.wilson, 5)), React.createElement('td', null, sci(a.pooled.bounds.exact, 5))))));
}

/** How the pooled count sits in the model's own binomial distribution. This checks the simulator against the formula it implements; it says nothing about hardware. */
function Consistency({ a, N }) {
  const n = a.pooled.decisions, k = a.pooled.errors, p = a.theory.p;
  if (!(p > 0 && p < 1)) return null;
  if (Math.min(k, n - k) > 5e6) return React.createElement('p', { className: 'm-0 d text-[12px]' }, 'The binomial tail of the pooled count is not computed for this size.');
  const lower = B.binomCdf(k, n, p), upper = k > 0 ? 1 - B.binomCdf(k - 1, n, p) : 1, inside = lower > 0.0005 && upper > 0.0005;
  return React.createElement('div', { className: inside ? 'g' : 'r', role: 'status' },
    React.createElement('b', null, inside ? 'The pooled count is consistent with the model it implements ' : 'The pooled count is unusual for the model it implements '),
    '(P(K \u2264 k) = ' + sci(lower, 3) + ', P(K \u2265 k) = ' + sci(upper, 3) + ' for Binomial(' + int(n) + ', p), checked at 0.1 % two-sided). ',
    a.dispersion.applicable && a.dispersion.statistic !== null ? 'Block-to-block dispersion statistic ' + a.dispersion.statistic.toFixed(1) + ' (about ' + a.perBlock.length + ' expected for independent decisions). ' : a.dispersion.note + '. ',
    'This compares a seeded software simulation with its own formula. It is not evidence about a receiver.');
}

export function BerValidationPanel() {
  const _p = React.useState({ ebn0Db: 9.6, phaseDeg: 0, N: 100000, blocks: 20, confidence: 0.95, ownSeed: false, seed: 2027 }), prm = _p[0], setPrm = _p[1];
  const _r = React.useState({ status: 'idle', progress: null, record: null, problems: [], error: '', note: '' }), st = _r[0], setSt = _r[1];
  const _c = React.useState(null), cmp = _c[0], setCmp = _c[1];
  const abortRef = React.useRef(null), fileRef = React.useRef(null);
  const set = function (k) { return function (v) { setPrm(function (o) { var n = Object.assign({}, o); n[k] = v; return n; }); }; };
  const total = prm.N * prm.blocks, tooBig = total > MAX_TOTAL_DECISIONS, running = st.status === 'running';
  const warn = B.simulabilityWarning(prm.ebn0Db, prm.phaseDeg);
  async function run() {
    const ac = new AbortController(); abortRef.current = ac;
    setSt({ status: 'running', progress: { blocksDone: 0, decisionsDone: 0, blocksPlanned: prm.blocks }, record: null, problems: [], error: '', note: '' });
    try {
      const res = await B.runBlocks({ ebn0Db: prm.ebn0Db, phaseDeg: prm.phaseDeg, N: prm.N, blocks: prm.blocks, seed: prm.ownSeed ? prm.seed : undefined, signal: ac.signal, onProgress: function (pg) { setSt(function (o) { return o.status === 'running' ? Object.assign({}, o, { progress: pg }) : o; }); } });
      const rec = R.buildRunRecord(res, { confidence: prm.confidence, createdAtUtc: new Date().toISOString() });
      setSt({ status: res.status, progress: { blocksDone: res.blocks.length, decisionsDone: res.decisionsEvaluated, blocksPlanned: prm.blocks }, record: rec, problems: [], error: '', note: res.status === 'cancelled' ? 'Cancelled: ' + res.blocks.length + ' complete block(s) kept. The block that was running is not counted.' : '' });
    } catch (e) { setSt({ status: 'error', progress: null, record: null, problems: [], error: e && e.message ? e.message : String(e), note: '' }); }
  }
  function cancel() { if (abortRef.current) abortRef.current.abort(); }
  function save(kind) {
    if (!st.record) return;
    const rec = st.record, name = 'ber-experiment-' + syDay() + '-seed' + rec.config.seed + (kind === 'csv' ? '.csv' : '.json');
    sySaveFile(name, kind === 'csv' ? R.recordToCsv(rec) : R.serializeRecord(rec), kind === 'csv' ? 'text/csv' : 'application/json').then(function (r) { setSt(function (o) { return Object.assign({}, o, { note: r.ok ? 'Offered ' + name + ' (every block, full precision).' : r.declined ? 'Not saved.' : 'This view could not save the file.' }); }); });
  }
  function load(ev) {
    const f = ev.target.files && ev.target.files[0]; ev.target.value = ''; if (!f) return;
    f.text().then(function (text) {
      try {
        const out = R.parseRecord(text);
        setSt({ status: out.complete ? 'imported' : 'imported-incomplete', progress: null, record: out.record, problems: out.problems, error: '', note: 'Imported ' + f.name + ': ' + out.status + (out.problems.length ? '. Problems found (the analysis below is recomputed from the counts).' : '. The stored analysis matches the one recomputed from the counts.') });
        setPrm(function (o) { return Object.assign({}, o, { ebn0Db: out.record.config.ebn0Db, phaseDeg: out.record.config.phaseDeg, N: out.record.config.N, blocks: out.record.config.blocksPlanned, confidence: out.record.config.confidence, ownSeed: true, seed: out.record.config.seed }); });
      } catch (e) { setSt({ status: 'error', progress: null, record: null, problems: [], error: 'Not imported: ' + (e && e.message ? e.message : String(e)), note: '' }); }
    });
  }
  const rec = st.record, a = rec && rec.analysis;
  const pg = st.progress;
  return React.createElement('div', { 'data-added': 'ber-validation', className: 'grid gap-4 mt-4' },
    React.createElement(Box, { title: 'BER experiment: fixed N, seeded, bit by bit (simulated)' },
      React.createElement('p', { className: 'm-0 text-[13px] leading-relaxed max-w-3xl' },
        'Each decision is made on a simulated received value y = s cos \u03C6 + n with n a Gaussian of variance 1/(2\u03B3) per real dimension (\u03B3 = Eb/N0, bit energy 1). N decisions per block and the number of blocks are fixed before the run, so the bounds below are valid for this design. ',
        'Stopping when a number of errors has been seen is a different design that these bounds do not cover. ',
        'Every number here is SIMULATED in this page; none is a measurement. The seed is recorded so a run can be repeated exactly.'),
      React.createElement('div', { className: 'grid gap-3 mt-3 grid-cols-2 md:grid-cols-3' },
        React.createElement(DgNum, { id: 'ber-ebn0', label: 'Eb/N0', unit: 'dB', value: prm.ebn0Db, onChange: set('ebn0Db'), min: -10, max: 30, step: 0.1 }),
        React.createElement(DgNum, { id: 'ber-phase', label: 'Phase offset \u03C6', unit: '\u00B0', value: prm.phaseDeg, onChange: set('phaseDeg'), min: -360, max: 360, step: 1, hint: 'p = \u00BD erfc(\u221A\u03B3 cos \u03C6)' }),
        React.createElement(DgNum, { id: 'ber-n', label: 'Decisions per block N', value: prm.N, onChange: function (v) { set('N')(Math.round(v)); }, min: 1, max: MAX_N, step: 1000 }),
        React.createElement(DgNum, { id: 'ber-blocks', label: 'Blocks to run', value: prm.blocks, onChange: function (v) { set('blocks')(Math.round(v)); }, min: 1, max: MAX_BLOCKS, step: 1 }),
        React.createElement('div', { className: 'min-w-0' }, React.createElement('label', { htmlFor: 'ber-conf', className: 'lab block mb-0.5' }, 'Confidence of the one-sided bounds'),
          React.createElement('select', { id: 'ber-conf', className: 'mono', value: prm.confidence, onChange: function (e) { set('confidence')(+e.target.value); }, style: F_INPUT }, [0.9, 0.95, 0.99].map(function (c) { return React.createElement('option', { key: c, value: c }, Math.round(c * 100) + ' %'); }))),
        React.createElement('div', { className: 'min-w-0' },
          React.createElement(DgNum, { id: 'ber-seed', label: 'Seed', value: prm.seed, onChange: function (v) { setPrm(function (o) { return Object.assign({}, o, { seed: Math.round(v), ownSeed: true }); }); }, min: 0, max: 9007199254740991, step: 1, hint: prm.ownSeed ? 'your seed' : 'a fresh seed is drawn each run and recorded' }),
          React.createElement('label', { htmlFor: 'ber-own-seed', className: 'flex items-center gap-2 text-[12px] mt-1 cursor-pointer' }, React.createElement('input', { id: 'ber-own-seed', type: 'checkbox', checked: prm.ownSeed, onChange: function (e) { set('ownSeed')(e.target.checked); } }), 'Use this seed'))),
      warn && React.createElement('p', { className: 'm-0 mt-2 r text-[12px]', role: 'status' }, warn),
      tooBig && React.createElement('p', { className: 'm-0 mt-2 r text-[12px]', role: 'status', id: 'ber-too-big' }, 'N \u00D7 blocks = ' + int(total) + ' decisions is more than the ' + int(MAX_TOTAL_DECISIONS) + ' this page will run in one go (about 2 s per 2\u00D710\u2077 decisions). Reduce N or the number of blocks.'),
      React.createElement('div', { className: 'flex flex-wrap items-center gap-2 mt-3' },
        React.createElement('button', { className: 'btn', id: 'ber-run', onClick: run, disabled: running || tooBig }, 'Run the experiment'),
        React.createElement('button', { className: 'btn', id: 'ber-cancel', onClick: cancel, disabled: !running }, 'Cancel'),
        React.createElement('button', { className: 'btn', id: 'ber-save-json', onClick: function () { save('json'); }, disabled: !rec }, 'Save every block (JSON)'),
        React.createElement('button', { className: 'btn', id: 'ber-save-csv', onClick: function () { save('csv'); }, disabled: !rec }, 'Save every block (CSV)'),
        React.createElement('button', { className: 'btn', id: 'ber-import', onClick: function () { fileRef.current && fileRef.current.click(); }, disabled: running }, 'Import a saved experiment'),
        React.createElement('input', { ref: fileRef, id: 'ber-file', type: 'file', accept: '.json,application/json', onChange: load, style: { display: 'none' }, 'aria-label': 'Saved BER experiment file' })),
      pg && React.createElement('div', { className: 'mt-2 mono text-[12px]', role: 'status', 'aria-live': 'polite', id: 'ber-progress' },
        (running ? 'Running: ' : st.status === 'cancelled' ? 'Cancelled: ' : 'Done: ') + int(pg.blocksDone) + ' of ' + int(pg.blocksPlanned) + ' blocks, ' + int(pg.decisionsDone) + ' decisions evaluated',
        React.createElement('div', { style: { height: 6, background: 'var(--line)', borderRadius: 3, marginTop: 4 } }, React.createElement('div', { style: { height: 6, borderRadius: 3, background: '#38d0e8', width: Math.min(100, 100 * pg.decisionsDone / (pg.blocksPlanned * prm.N)) + '%' } }))),
      st.error && React.createElement('p', { className: 'm-0 mt-2 r text-[13px]', role: 'alert', id: 'ber-error' }, st.error),
      st.note && React.createElement('p', { className: 'm-0 mt-2 d text-[12px]', role: 'status', id: 'ber-note' }, st.note),
      st.problems.length > 0 && React.createElement('ul', { className: 'm-0 mt-2 r text-[12px]', id: 'ber-problems' }, st.problems.map(function (x, i) { return React.createElement('li', { key: i }, x); }))),
    a && React.createElement(Box, { title: 'Result' + (rec.config.seedSource === 'generated' ? ' (seed drawn and recorded)' : '') },
      React.createElement('div', { className: 'grid gap-3', 'aria-live': 'polite' },
        React.createElement('div', { className: 'mono d text-[12px]', id: 'ber-meta' }, 'SIMULATED \u00B7 seed ' + rec.config.seed + ' (' + rec.config.seedSource + ') \u00B7 Eb/N0 ' + rec.config.ebn0Db + ' dB \u00B7 \u03C6 ' + rec.config.phaseDeg + '\u00B0 \u00B7 N ' + int(rec.config.N) + ' \u00B7 ' + rec.blocks.length + ' of ' + rec.config.blocksPlanned + ' blocks \u00B7 raw digest ' + rec.raw_digest.slice(0, 16) + '\u2026'),
        React.createElement(TheoryReadouts, { a: a, N: rec.config.N, blocks: rec.config.blocksPlanned, confidence: rec.config.confidence }),
        React.createElement('div', { className: 'grid gap-2 grid-cols-2 md:grid-cols-4 mono text-[12px]', id: 'ber-pooled' }, [['Decisions evaluated', int(a.pooled.decisions)], ['Pooled errors', int(a.pooled.errors)], ['Empty blocks', a.pooled.emptyBlocks + ' of ' + rec.blocks.length], ['Expected pooled errors', a.pooled.expectedErrors.toPrecision(6)]].map(function (p) { return React.createElement('div', { key: p[0], className: 'inset p-2' }, React.createElement('div', { className: 'lab' }, p[0]), React.createElement('div', { className: 'text-[14px]' }, p[1])); })),
        React.createElement(Consistency, { a: a, N: rec.config.N }),
        React.createElement(BlockPlot, { analysis: a, N: rec.config.N, confidence: rec.config.confidence }),
        a.pooled.bounds.warnings.length > 0 && React.createElement('ul', { className: 'm-0 d text-[12px]' }, a.pooled.bounds.warnings.map(function (w, i) { return React.createElement('li', { key: i }, w); })),
        React.createElement(BlockTable, { a: a }),
        React.createElement(CoverageTable, { N: rec.config.N, p: a.theory.p, confidence: rec.config.confidence }))),
    React.createElement(Box, { title: 'The application against the independent reference' },
      React.createElement('p', { className: 'm-0 text-[13px] leading-relaxed max-w-3xl' },
        'Computes now, in this page, the error probability, ln P(K = 0), the coverage and thresholds of the three bounds, N_detect for the 21 reference cells, 12 upper bounds and 6 sample sizes, and sets each next to the reference value from SciPy and 60-digit mpmath (a separate program that imports nothing from this application). ',
        'The tolerances are the ones frozen before the comparison (docs/validation/VALIDATION_PLAN.md). The full comparison, with the seeded simulations and the negative controls, is validation/scripts/run_ber_validation.mjs.'),
      React.createElement('div', { className: 'flex flex-wrap items-center gap-2 mt-3' }, React.createElement('button', { className: 'btn', id: 'ber-compare', onClick: function () { setCmp(compareWithReference()); } }, 'Compare with the reference')),
      cmp && React.createElement('div', { className: 'grid gap-3 mt-3', 'aria-live': 'polite', id: 'ber-compare-result' },
        React.createElement('div', { className: cmp.failed === 0 ? 'g' : 'r', role: 'status' }, React.createElement('b', null, cmp.failed === 0 ? 'All ' + cmp.total + ' values agree with the reference.' : cmp.failed + ' of ' + cmp.total + ' values disagree.'), ' Reference: SciPy ' + cmp.provenance.scipy + ', NumPy ' + cmp.provenance.numpy + ', mpmath ' + cmp.provenance.mpmath + ' (' + cmp.provenance.evidence_class + ').'),
        React.createElement('div', { className: 'overflow-auto', tabIndex: 0, role: 'region', 'aria-label': 'Agreement by quantity, scrollable' }, React.createElement('table', { className: 'mono text-[12px] w-full' },
          React.createElement('caption', { className: 'lab text-left mb-1' }, 'Agreement by quantity (largest residual as a fraction of its tolerance)'),
          React.createElement('thead', null, React.createElement('tr', null, ['Quantity', 'Values', 'Agree', 'Largest residual / tolerance'].map(function (h) { return React.createElement('th', { key: h, scope: 'col', className: 'text-left pr-2' }, h); }))),
          React.createElement('tbody', null, Object.keys(cmp.groups).map(function (g) { const x = cmp.groups[g]; return React.createElement('tr', { key: g }, React.createElement('th', { scope: 'row', className: 'text-left pr-2' }, g), React.createElement('td', { className: 'pr-2' }, x.total), React.createElement('td', { className: 'pr-2' }, x.passed), React.createElement('td', null, x.maxRatio === 0 ? 'exact' : x.maxRatio.toExponential(1))); })))),
        React.createElement('details', null, React.createElement('summary', { className: 'cursor-pointer text-[13px]' }, 'Every value: application, reference, residual'),
          React.createElement('div', { className: 'overflow-auto', style: { maxHeight: 360 }, tabIndex: 0, role: 'region', 'aria-label': 'Every compared value, scrollable' }, React.createElement('table', { className: 'mono text-[12px] w-full' },
            React.createElement('thead', null, React.createElement('tr', null, ['Case', 'Quantity', 'Application', 'Reference', 'Residual', 'OK'].map(function (h) { return React.createElement('th', { key: h, scope: 'col', className: 'text-left pr-2' }, h); }))),
            React.createElement('tbody', null, cmp.rows.map(function (r, i) { return React.createElement('tr', { key: i }, React.createElement('th', { scope: 'row', className: 'text-left pr-2' }, r.id), React.createElement('td', { className: 'pr-2' }, r.quantity), React.createElement('td', { className: 'pr-2' }, String(r.app)), React.createElement('td', { className: 'pr-2' }, String(r.ref)), React.createElement('td', { className: 'pr-2' }, r.residual === null ? 'n/a' : sci(r.residual, 2)), React.createElement('td', { className: r.ok ? 'g' : 'r' }, r.ok ? 'yes' : 'NO')); }))))))),
    React.createElement('p', { className: 'm-0 d text-[12px] max-w-3xl' }, 'Scope: ideal coherent BPSK, real AWGN of known variance, perfect timing and a constant known phase offset, independent decisions. Not covered: filtering, intersymbol interference, fading, quantisation, a real receiver. The physical test of the model has not been run; see docs/validation/LAB_PROTOCOL.md.'),
    React.createElement(ScreenModels, { screen: 'm16:ber' }));
}
