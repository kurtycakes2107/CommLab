// Model Information panel: what a model is, what it assumes, where it stops, and what it was checked against.
// Reads src/engine/registry.js; shows nothing that is not in the registry. Collapsed by default (progressive disclosure);
// native <details>, so it works from the keyboard and with a screen reader without any script.
import * as React from 'react';
import { CLASSES, ENGINE_VERSION, LAST_VERIFIED, byId } from '../engine/registry.js';
import { SCREENS } from '../engine/registry-simulators.js';

var CLS_COLOR = { analytical: 'var(--cyan)', numerical: 'var(--cyan)', statistical: 'var(--amber)', empirical: 'var(--amber)', illustrative: 'var(--amber)', timeScaled: 'var(--amber)', simplified: 'var(--amber)', imported: 'var(--amber)' };

export function ModelBadge(props) {
  var label = CLASSES[props.cls] || props.cls;
  // The class is written in words, so the badge does not depend on its colour to be read.
  return React.createElement('span', { className: 'mono', style: { display: 'inline-block', padding: '1px 6px', border: '1px solid ' + (CLS_COLOR[props.cls] || 'var(--line)'), color: CLS_COLOR[props.cls] || 'var(--ink)', borderRadius: 3, fontSize: 12, letterSpacing: '.04em' } }, 'Model class: ' + label);
}

function List(props) {
  if (!props.items || !props.items.length) return null;
  return React.createElement('div', null,
    React.createElement('div', { className: 'lab mb-1' }, props.title),
    React.createElement('ul', { className: 'm-0 pl-4 grid gap-1 text-[12.5px] leading-snug' }, props.items.map(function (t, i) { return React.createElement('li', { key: i }, t); })));
}

/** <ModelInfo id="noise-cascade" /> — renders nothing if the id is not registered (and the registry test fails for that). */
export function ModelInfo(props) {
  var m = byId(props.id);
  if (!m) return null;
  return React.createElement('details', { className: 'panel', 'data-added': 'model-info', 'data-model': m.id, style: { minWidth: 0 } },
    React.createElement('summary', { className: 'px-3 py-2 cursor-pointer flex flex-wrap items-center gap-2' },
      React.createElement('span', { className: 'text-[12px] font-semibold tracking-[.14em] uppercase' }, 'Model information: ' + m.name),
      React.createElement(ModelBadge, { cls: m.cls })),
    React.createElement('div', { className: 'p-3 grid grid-cols-[minmax(0,1fr)] gap-3 min-w-0 text-[12.5px] leading-snug' },
      React.createElement('p', { className: 'm-0' }, m.summary),
      React.createElement('div', null,
        React.createElement('div', { className: 'lab mb-1' }, 'Governing equations'),
        React.createElement('div', { className: 'inset p-2 mono text-[12px] grid gap-1 overflow-auto', tabIndex: 0, role: 'group', 'aria-label': 'Governing equations of ' + m.name }, m.equations.map(function (q, i) { return React.createElement('div', { key: i }, q); }))),
      React.createElement('div', { className: 'overflow-auto', tabIndex: 0, role: 'group', 'aria-label': 'Variables of ' + m.name },
        React.createElement('table', { className: 'mono text-[12px]' },
          React.createElement('caption', { className: 'lab text-left mb-1' }, 'Variables'),
          React.createElement('thead', null, React.createElement('tr', null, ['Symbol', 'Unit', 'Meaning'].map(function (h) { return React.createElement('th', { key: h, scope: 'col', className: 'text-left pr-2' }, h); }))),
          React.createElement('tbody', null, m.variables.map(function (v, i) { return React.createElement('tr', { key: i }, React.createElement('th', { scope: 'row', className: 'text-left pr-2' }, v[0]), React.createElement('td', { className: 'pr-2' }, v[1]), React.createElement('td', null, v[2])); })))),
      React.createElement('div', null, React.createElement('div', { className: 'lab mb-1' }, 'Units'), React.createElement('div', null, m.units)),
      React.createElement(List, { title: 'Assumptions', items: m.assumptions }),
      React.createElement('div', null, React.createElement('div', { className: 'lab mb-1' }, 'Validity range'), React.createElement('div', null, m.validity)),
      React.createElement('div', null, React.createElement('div', { className: 'lab mb-1' }, 'Numerical implementation'), React.createElement('div', null, m.numerics)),
      React.createElement(List, { title: 'Approximations', items: m.approximations }),
      React.createElement(List, { title: 'Known limitations', items: m.limitations }),
      React.createElement(List, { title: 'Reference sources (author and title; no page numbers are claimed)', items: m.references }),
      React.createElement('div', null,
        React.createElement('div', { className: 'lab mb-1' }, 'Validation'),
        React.createElement('div', null, m.validation.independent ? 'Checked against expected values that do not come from this code (hand derivations, exact arithmetic, mpmath, scipy, numpy, scikit-rf, networkx, sympy, ITU-Rpy):' : 'Internal consistency checks only (not independent):'),
        React.createElement('ul', { className: 'm-0 pl-4 grid gap-1' }, m.validation.tests.map(function (t, i) { return React.createElement('li', { key: i }, t); })),
        m.validation.note ? React.createElement('div', { className: 'd mt-1' }, m.validation.note) : null),
      React.createElement('div', { className: 'mono d' }, 'Model version ' + m.version + ' · engine ' + ENGINE_VERSION + ' · last verified ' + LAST_VERIFIED + ' · ' + m.module)));
}

/** <ScreenModels screen="m3" /> — the Model Information panels of one screen, as listed in SCREENS (src/engine/registry-simulators.js). Nothing for an unlisted key. */
export function ScreenModels(props) {
  var ids = SCREENS[props.screen] || [];
  if (!ids.length) return null;
  return React.createElement('div', { 'data-added': 'model-panels', 'data-screen': props.screen, className: 'grid gap-2 mt-3 min-w-0' },
    ids.map(function (id) { return React.createElement(ModelInfo, { key: id, id: id }); }));
}
