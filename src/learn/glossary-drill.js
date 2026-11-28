// Glossary drill
// Recovered from CommsLab v34 (main script lines 12950-13141).
import * as React from 'react';
import { rvHash, rvLog } from '../review/review-store.js';
import { D_BTN, dGet, dSeed, dSet } from '../practice/practice-ui.js';
import { DEP } from '../practice/problem-data.js';
import { Rx } from '../reference/formulas.js';
import { GL } from './glossary-data.js';
import { TRACKS } from './course-content.js';
import { Icon } from '../ui/primitives.js';
import { useState } from '../core/react-hooks.js';
import { _objectSpread, _slicedToArray } from '../core/helpers.js';

export function GDrill() {
  var _useState135 = useState('def'),
    _useState136 = _slicedToArray(_useState135, 2),
    mode = _useState136[0],
    setMode = _useState136[1],
    _useState137 = useState('ALL'),
    _useState138 = _slicedToArray(_useState137, 2),
    sub = _useState138[0],
    setSub = _useState138[1],
    _useState139 = useState(null),
    _useState140 = _slicedToArray(_useState139, 2),
    run = _useState140[0],
    setRun = _useState140[1],
    _useState141 = useState(0),
    _useState142 = _slicedToArray(_useState141, 2),
    tick = _useState142[0],
    setTick = _useState142[1];
  var key = mode === 'def' ? 'def-' + sub : 'cf';
  var best = dGet('gd', {})[key];
  var start = function start() {
    var seed = dSeed(),
      qs = mode === 'def' ? DEP.gdrill(sub, 10, seed) : DEP.cfdrill(10, seed);
    setRun({
      qs: qs,
      i: 0,
      pick: null,
      right: 0,
      fin: false
    });
  };
  var pick = function pick(k) {
    if (run && run.pick === null) {
      var q0 = run.qs[run.i];
      rvLog(q0.kind === 'def' ? 'G:' + q0.t : 'X:' + rvHash(q0.stem), k === q0.a, {
        src: q0.kind === 'def' ? 'G' : 'X'
      });
    }
    setRun(function (r) {
      return r.pick !== null ? r : _objectSpread(_objectSpread({}, r), {}, {
        pick: k,
        right: r.right + (k === r.qs[r.i].a ? 1 : 0)
      });
    });
  };
  var next = function next() {
    if (run.i + 1 < run.qs.length) {
      setRun(_objectSpread(_objectSpread({}, run), {}, {
        i: run.i + 1,
        pick: null
      }));
      return;
    }
    var pct = Math.round(run.right / run.qs.length * 100),
      all = _objectSpread({}, dGet('gd', {}));
    all[key] = Math.max(all[key] || 0, pct);
    dSet('gd', all);
    setRun(_objectSpread(_objectSpread({}, run), {}, {
      fin: true,
      pct: pct
    }));
    setTick(function (t) {
      return t + 1;
    });
  };
  var q = run && !run.fin && run.qs[run.i];
  return React.createElement("div", {
    className: "grid grid-cols-[minmax(0,1fr)] gap-3 max-w-3xl"
  }, React.createElement("div", {
    className: "grid grid-cols-[minmax(0,1fr)] gap-1"
  }, React.createElement("div", {
    className: "lab g"
  }, "Glossary drill"), React.createElement("p", {
    className: "m-0 d text-[12.5px] leading-relaxed"
  }, "Ten questions a round. Questions are generated from the ", GL.length, " glossary definitions, so every round is different. Your best score for each setting is kept in this browser.")), React.createElement("div", {
    className: "flex flex-wrap gap-2",
    role: "group",
    "aria-label": "Drill type"
  }, React.createElement("button", {
    className: "btn ".concat(mode === 'def' ? 'on cy' : ''),
    "aria-pressed": mode === 'def',
    onClick: function onClick() {
      setMode('def');
      setRun(null);
    }
  }, "Name the term"), React.createElement("button", {
    className: "btn ".concat(mode === 'cf' ? 'on cy' : ''),
    "aria-pressed": mode === 'cf',
    onClick: function onClick() {
      setMode('cf');
      setRun(null);
    }
  }, "Which one? (confusable terms)")), mode === 'def' && React.createElement("div", {
    className: "flex flex-wrap gap-2",
    role: "group",
    "aria-label": "Drill subject"
  }, React.createElement("button", {
    className: "btn ".concat(sub === 'ALL' ? 'on' : ''),
    onClick: function onClick() {
      setSub('ALL');
      setRun(null);
    }
  }, "All subjects"), Object.entries(TRACKS).map(function (_ref104) {
    var _ref105 = _slicedToArray(_ref104, 2),
      k = _ref105[0],
      T = _ref105[1];
    return React.createElement("button", {
      key: k,
      className: "btn ".concat(sub === k ? 'on' : ''),
      onClick: function onClick() {
        setSub(k);
        setRun(null);
      }
    }, T.name);
  })), !run && React.createElement("div", {
    className: "flex flex-wrap items-center gap-2"
  }, React.createElement("button", {
    className: "btn on",
    onClick: start
  }, React.createElement("span", {
    className: "inline-flex items-center gap-1"
  }, React.createElement(Icon, {
    name: "Dumbbell",
    size: 13
  }), "Start a round")), React.createElement("span", {
    className: "mono text-[12px] d"
  }, best !== undefined ? "best ".concat(best, "%") : 'not played yet')), q && React.createElement("div", {
    className: "inset p-3 grid grid-cols-[minmax(0,1fr)] gap-3"
  }, React.createElement("div", {
    className: "mono text-[12px] d"
  }, "Question ", run.i + 1, "/", run.qs.length, " \xB7 ", run.right, " right so far"), React.createElement("div", {
    className: "text-[14px] leading-snug"
  }, q.kind === 'def' ? React.createElement(React.Fragment, null, React.createElement("span", {
    className: "d"
  }, "Which term is this? "), React.createElement(Rx, {
    t: q.stem
  })) : React.createElement(Rx, {
    t: q.stem
  })), React.createElement("div", {
    className: "grid grid-cols-[minmax(0,1fr)] gap-2"
  }, q.o.map(function (t, k) {
    var dn = run.pick !== null,
      good = k === q.a,
      bad = dn && k === run.pick && !good;
    return React.createElement("button", {
      key: k,
      disabled: dn,
      onClick: function onClick() {
        return pick(k);
      },
      className: "btn text-left",
      style: _objectSpread(_objectSpread({}, D_BTN), {}, {
        fontSize: 13.5,
        padding: '8px 10px',
        borderColor: dn && good ? 'var(--green)' : bad ? 'var(--red)' : 'var(--line)',
        opacity: dn && !good && !bad ? .6 : 1
      })
    }, React.createElement(Rx, {
      t: t
    }));
  })), run.pick !== null && React.createElement("div", {
    className: "grid grid-cols-[minmax(0,1fr)] gap-2",
    role: "status"
  }, React.createElement("div", {
    className: "text-[13px] leading-relaxed"
  }, React.createElement("span", {
    className: run.pick === q.a ? 'g' : 'r'
  }, run.pick === q.a ? 'Correct. ' : 'Not quite. '), React.createElement(Rx, {
    t: q.why
  })), React.createElement("button", {
    className: "btn on justify-self-start",
    onClick: next
  }, run.i + 1 >= run.qs.length ? 'Finish round' : 'Next'))), run && run.fin && React.createElement("div", {
    className: "inset p-3 grid grid-cols-[minmax(0,1fr)] gap-2",
    role: "status"
  }, React.createElement("div", {
    className: "text-[14px]"
  }, React.createElement("span", {
    className: run.pct >= 80 ? 'g' : 'a'
  }, run.right, " of ", run.qs.length, " right (", run.pct, "%)."), " ", React.createElement("span", {
    className: "d"
  }, "Best ", dGet('gd', {})[key], "%.")), React.createElement("div", {
    className: "flex flex-wrap gap-2"
  }, React.createElement("button", {
    className: "btn on",
    onClick: start
  }, "Another round"), React.createElement("button", {
    className: "btn",
    onClick: function onClick() {
      return setRun(null);
    }
  }, "Change setting"))));
}
