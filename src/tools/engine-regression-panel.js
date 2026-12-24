// Engine regression suite panel (module 16, Answer Checker): runs src/engine/selftest.js in the page and shows exactly what ran.
// It is separate from the Answer Checker proper: that one re-computes the 95 calculators by a second route; this one checks the
// engine and the Link Lab's link budget against values that came from other software or from hand derivation.
import * as React from 'react';
import { Box } from '../labs/lab-ui.js';
import { Icon } from '../ui/primitives.js';
import { sySaveFile, syDay } from '../sync/offline-sync.js';
import { runSelfTests, makeCase } from '../engine/selftest.js';
import { REFERENCE as R } from '../engine/reference-data.js';
import { LAST_VERIFIED } from '../engine/registry.js';
import { linkMath } from '../core/bench-model.js';
import { DEFAULTS } from '../core/bench-defaults.js';
import { useState } from '../core/react-hooks.js';
import { _slicedToArray } from '../core/helpers.js';

/** Production code paths against the independent reference (the only part of the suite that reaches outside src/engine). */
export function appCases() {
  return R.bench_defaults.map(function (c, i) {
    return makeCase('G0' + (i + 1), 'regression', 'noise-cascade', 'Link Lab defaults (1.010 MHz, 800 km, 0 dBm, 2 dBi + 2 dBi, 1.5 dB feeder, LNA 15 dB / 2.5 dB, mixer −7 dB / 7 dB, IF 30 dB / 4 dB, B = 10 kHz), source at ' + c.Ts + ' K: path loss, signal at the antenna, NF, T_e, SNR in and out, capacity',
      'independent stage-by-stage noise-power computation with mpmath (validation/scripts/generate_reference_cases.py)', { abs: 1e-6, rel: 1e-9 }, function () {
        var lk = linkMath(Object.assign({}, DEFAULTS, { T: c.Ts, B: c.B }), DEFAULTS.fc);
        return [[lk.fspl, c.fspl_db, 'path loss'], [lk.Sant, c.sant_dbm, 'signal at antenna'], [lk.NFdB, c.nf_db, 'NF'], [lk.Te, c.te_k, 'Te'], [lk.snrIn, c.snr_in_db, 'SNR in'], [lk.snrOut, c.snr_out_db, 'SNR out'], [lk.C, c.capacity_bps, 'capacity']];
      });
  });
}

function sci(x) { return x === 0 ? '0' : Number.isFinite(x) ? x.toExponential(1) : '–'; }

export function EnginePanel() {
  var _a = React.useState(null), res = _a[0], setRes = _a[1], _b = React.useState(''), msg = _b[0], setMsg = _b[1];
  function run() { setMsg(''); setRes(runSelfTests(appCases())); }
  function save() {
    if (!res) return;
    sySaveFile('engine-regression-' + syDay() + '.json', JSON.stringify(res, null, 1), 'application/json').then(function (r) { setMsg(r.ok ? 'Offered the results as a JSON file.' : r.declined ? 'Not saved.' : 'This view could not save the file. Open the page in a normal browser tab.'); });
  }
  var ok = res && res.failed === 0 && res.skipped === 0;
  return React.createElement('div', { 'data-added': 'engine-regression' }, React.createElement(Box, { title: 'Engine regression suite (independent references)' },
    React.createElement('p', { className: 'm-0 text-[13px] leading-relaxed max-w-3xl' },
      'Runs the calculation engine (src/engine) and the Link Lab link budget against values that were not produced by this code: hand derivations and numbers from mpmath, scipy, numpy and scikit-rf. ',
      'Every run gives the same numbers: the statistical cases use fixed random seeds, named in each case, and the rest use none. It runs here in the page and changes nothing. A skipped case would be listed as skipped, never as passed. ',
      'It covers the engine and the Link Lab only; the 95 calculators are covered by the Answer Checker above, and the other simulators are not yet covered (see docs/VALIDATION_MATRIX.md).'),
    React.createElement('div', { className: 'flex flex-wrap items-center gap-2 mt-3' },
      React.createElement('button', { className: 'btn', id: 'engine-run', onClick: run }, 'Run the engine regression suite'),
      res && React.createElement('button', { className: 'btn', onClick: save }, 'Save the results (JSON)'),
      msg && React.createElement('span', { className: 'd text-[12px]', role: 'status' }, msg)),
    res && React.createElement('div', { className: 'grid gap-3 mt-3', 'aria-live': 'polite' },
      React.createElement('div', { className: ok ? 'g' : 'r', role: 'status' }, React.createElement('b', null, ok ? 'All ' + res.total + ' cases passed.' : res.failed + ' of ' + res.total + ' cases failed.'), ' ' + res.points + ' values compared in ' + res.ms + ' ms.'),
      React.createElement('div', { className: 'grid gap-2 grid-cols-2 md:grid-cols-4 mono text-[12px]' },
        [['Cases', res.total], ['Passed', res.passed], ['Failed', res.failed], ['Skipped', res.skipped], ['Values compared', res.points], ['Max absolute error', sci(res.maxAbsErr)], ['Max relative error', sci(res.maxRelErr)], ['Max log error (dB)', sci(res.maxLogErr)]].map(function (p) {
          return React.createElement('div', { key: p[0], className: 'inset p-2' }, React.createElement('div', { className: 'lab' }, p[0]), React.createElement('div', { className: 'text-[16px]' }, String(p[1])));
        })),
      React.createElement('div', { className: 'mono d text-[12px]' }, 'Run ' + res.ranAt + ' · engine ' + res.engineVersion + ' · references: numpy ' + res.referenceProvenance.numpy + ', scipy ' + res.referenceProvenance.scipy + ', mpmath ' + res.referenceProvenance.mpmath + ', scikit-rf ' + res.referenceProvenance['scikit-rf'] + ' (generated ' + res.referenceProvenance.generated_utc + ') · random seed: none · registry verified ' + LAST_VERIFIED),
      React.createElement('div', { className: 'overflow-auto' },
        React.createElement('table', { className: 'mono text-[12px] w-full' },
          React.createElement('caption', { className: 'lab text-left mb-1' }, 'Verification categories'),
          React.createElement('thead', null, React.createElement('tr', null, ['Category', 'Cases', 'Status'].map(function (h) { return React.createElement('th', { key: h, scope: 'col', className: 'text-left pr-2' }, h); }))),
          React.createElement('tbody', null, res.categories.map(function (c) {
            return React.createElement('tr', { key: c.id }, React.createElement('th', { scope: 'row', className: 'text-left pr-2' }, c.label), React.createElement('td', { className: 'pr-2' }, c.cases), React.createElement('td', null, c.implemented ? 'implemented' : 'NOT IMPLEMENTED: ' + c.why));
          })))),
      React.createElement('div', { className: 'overflow-auto' },
        React.createElement('table', { className: 'mono text-[12px] w-full' },
          React.createElement('caption', { className: 'lab text-left mb-1' }, 'Cases'),
          React.createElement('thead', null, React.createElement('tr', null, ['Id', 'Category', 'Case', 'Values', 'Max abs', 'Max rel', 'Result'].map(function (h) { return React.createElement('th', { key: h, scope: 'col', className: 'text-left pr-2' }, h); }))),
          React.createElement('tbody', null, res.results.map(function (r) {
            return React.createElement('tr', { key: r.id }, React.createElement('th', { scope: 'row', className: 'text-left pr-2' }, r.id), React.createElement('td', { className: 'pr-2' }, r.category),
              React.createElement('td', { className: 'pr-2 font-sans', style: { minWidth: 260 } }, r.title, React.createElement('div', { className: 'd text-[12px]' }, 'Reference: ' + r.reference + (r.message ? ' · ' + r.message : ''))),
              React.createElement('td', { className: 'pr-2' }, r.points), React.createElement('td', { className: 'pr-2' }, sci(r.maxAbsErr)), React.createElement('td', { className: 'pr-2' }, sci(r.maxRelErr)),
              React.createElement('td', { className: r.status === 'pass' ? 'g' : 'r' }, r.status === 'pass' ? '✓ pass' : '✗ ' + r.status.toUpperCase()));
          }))))
    )));
}
