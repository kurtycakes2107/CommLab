// Practice and design-problem UI, misconception and confusable-term widgets
// Recovered from CommsLab v34 (main script lines 11752-12949).
import * as React from 'react';
import { rvLog } from '../review/review-store.js';
import { Seg } from '../labs/lab-ui.js';
import { BD } from '../bench/bench-data.js';
import { FIG, SetupFigure, TryNumbers } from './figures.js';
import { COMP_FM, CONFUSE, DEP, FLIM, LESSON_FM, LLIM, MISC, depthIds } from './problem-data.js';
import { Rx } from '../reference/formulas.js';
import { FORMS, F_INPUT, F_SUBS } from '../reference/formula-data.js';
import { TRACKS } from '../learn/course-content.js';
import { Icon } from '../ui/primitives.js';
import { useEffect, useMemo, useRef, useState } from '../core/react-hooks.js';
import { _defineProperty, _objectSpread, _slicedToArray, _toConsumableArray, _typeof } from '../core/helpers.js';

export var D_KEY = 'comms-depth-v1';
export var _dc = null;
export function dLoad() {
  if (_dc) return _dc;
  try {
    var r = localStorage.getItem(D_KEY);
    _dc = r ? JSON.parse(r) : {};
  } catch (e) {
    _dc = {};
  }
  if (!_dc || _typeof(_dc) !== 'object') _dc = {};
  return _dc;
}
export var dGet = function dGet(k, d) {
  var c = dLoad();
  return c[k] === undefined ? d : c[k];
};
export var dSet = function dSet(k, v) {
  var c = dLoad();
  c[k] = v;
  try {
    localStorage.setItem(D_KEY, JSON.stringify(c));
  } catch (e) {}
};
export var dSeed = function dSeed() {
  return 1 + Math.floor(Math.random() * 1e6);
};
export var dTol = function dTol(u, exact, kind) {
  return kind === 'str' ? 'Type it exactly as the working will show it. Spaces are ignored.' : exact ? 'Enter the exact value.' : /^dB/.test(u || '') ? 'Accepted within ±0.15 dB.' : u === '°' ? 'Accepted within 1 % (at least 0.05°).' : 'Accepted within 1 %. Give 3 or 4 significant figures.';
};
export var D_BTN = {
  textTransform: 'none',
  letterSpacing: 0
};
export function AnswerBox(_ref87) {
  var uid = _ref87.uid,
    label = _ref87.label,
    unit = _ref87.unit,
    kind = _ref87.kind,
    exact = _ref87.exact,
    check = _ref87.check,
    answerText = _ref87.answerText,
    working = _ref87.working,
    onResolved = _ref87.onResolved,
    onDone = _ref87.onDone,
    nextLabel = _ref87.nextLabel,
    onNext = _ref87.onNext,
    extra = _ref87.extra,
    tolNote = _ref87.tolNote,
    after = _ref87.after;
  var _useState99 = useState(''),
    _useState100 = _slicedToArray(_useState99, 2),
    raw = _useState100[0],
    setRaw = _useState100[1],
    _useState101 = useState('open'),
    _useState102 = _slicedToArray(_useState101, 2),
    st = _useState102[0],
    setSt = _useState102[1],
    _useState103 = useState(''),
    _useState104 = _slicedToArray(_useState103, 2),
    msg = _useState104[0],
    setMsg = _useState104[1],
    _useState105 = useState(false),
    _useState106 = _slicedToArray(_useState105, 2),
    showSol = _useState106[0],
    setShowSol = _useState106[1];
  var resolved = useRef(false),
    fin = useRef(false);
  var settle = function settle(ok) {
    if (!resolved.current) {
      resolved.current = true;
      if (onResolved) onResolved(ok);
    }
  };
  var finish = function finish() {
    if (!fin.current) {
      fin.current = true;
      if (onDone) onDone();
    }
  };
  var submit = function submit(e) {
    e.preventDefault();
    if (st === 'ok') return;
    var r = check(raw);
    if (r.bad) {
      setSt('bad');
      setMsg(kind === 'str' ? 'Type your answer first.' : 'Enter a plain number, for example 12.5, −3 or 1.2e6 (for 1.2 × 10^{6}).');
      return;
    }
    if (r.ok) {
      setSt('ok');
      setMsg('Correct.');
      setShowSol(true);
      settle(true);
      finish();
    } else {
      setSt('wrong');
      setMsg('Not quite. Check the units and the rounding, then try again, or open the worked solution.');
      settle(false);
    }
  };
  var toggle = function toggle() {
    if (!showSol) {
      settle(false);
      finish();
    }
    setShowSol(function (s) {
      return !s;
    });
  };
  var done = st === 'ok' || showSol;
  var lab = unit && label.endsWith(' (' + unit + ')') ? label.slice(0, -(unit.length + 3)) : label;
  return React.createElement("div", {
    className: "grid grid-cols-[minmax(0,1fr)] gap-2"
  }, React.createElement("form", {
    onSubmit: submit,
    className: "grid grid-cols-[minmax(0,1fr)] gap-2"
  }, React.createElement("label", {
    htmlFor: uid,
    className: "text-[13.5px] leading-snug"
  }, React.createElement("span", {
    className: "d"
  }, "Find "), React.createElement("span", {
    className: "font-semibold"
  }, React.createElement(Rx, {
    t: lab
  })), unit && React.createElement("span", {
    className: "d"
  }, " in ", React.createElement(Rx, {
    t: unit
  }))), React.createElement("div", {
    className: "flex flex-wrap items-center gap-2"
  }, React.createElement("input", {
    id: uid,
    className: "mono",
    type: "text",
    inputMode: kind === 'str' ? 'text' : 'decimal',
    autoComplete: "off",
    spellCheck: "false",
    value: raw,
    readOnly: st === 'ok',
    "aria-invalid": st === 'wrong' || st === 'bad',
    onChange: function onChange(e) {
      setRaw(e.target.value);
      if (st === 'wrong' || st === 'bad') {
        setSt('open');
        setMsg('');
      }
    },
    style: _objectSpread(_objectSpread({}, F_INPUT), {}, {
      flex: '1 1 140px',
      width: 'auto'
    })
  }), React.createElement("button", {
    type: "submit",
    className: "btn on",
    disabled: st === 'ok'
  }, "Check"), React.createElement("button", {
    type: "button",
    className: "btn ".concat(showSol ? 'on am' : ''),
    "aria-expanded": showSol,
    onClick: toggle
  }, showSol ? 'Hide worked solution' : 'Worked solution'), extra), React.createElement("div", {
    className: "d text-[11.5px]"
  }, tolNote || dTol(unit, exact, kind))), React.createElement("div", {
    role: "status",
    "aria-live": "polite",
    className: "text-[13px]",
    style: {
      minHeight: 18,
      color: st === 'ok' ? 'var(--green)' : st === 'wrong' ? 'var(--red)' : 'var(--amber)'
    }
  }, React.createElement(Rx, {
    t: msg
  })), showSol && React.createElement("div", {
    className: "inset p-2 grid grid-cols-[minmax(0,1fr)] gap-1",
    style: {
      borderColor: 'var(--green)'
    }
  }, React.createElement("div", {
    className: "lab g"
  }, "Worked solution"), working().map(function (w, i) {
    return React.createElement("div", {
      key: i,
      className: "mono text-[12.5px] leading-relaxed break-words",
      style: {
        whiteSpace: 'pre-wrap'
      }
    }, React.createElement(Rx, {
      t: w
    }));
  }), React.createElement("div", {
    className: "mono text-[13px] pt-1"
  }, React.createElement("span", {
    className: "d"
  }, "Answer "), React.createElement("span", {
    className: "g"
  }, React.createElement(Rx, {
    t: answerText
  })))), done && after, done && onNext && React.createElement("button", {
    type: "button",
    className: "btn on cy justify-self-start",
    onClick: onNext
  }, nextLabel || 'Next'));
}
export function PracticeProblem(_ref88) {
  var p = _ref88.p,
    uid = _ref88.uid,
    onResolved = _ref88.onResolved,
    onDone = _ref88.onDone,
    nextLabel = _ref88.nextLabel,
    onNext = _ref88.onNext,
    extra = _ref88.extra,
    noFig = _ref88.noFig;
  var t = p.target,
    worded = !!(p.worded && p.words),
    hasFig = !noFig && FIG.has(p);
  var _useState107 = useState(function () {
      return dGet('fig', true) !== false;
    }),
    _useState108 = _slicedToArray(_useState107, 2),
    showFig = _useState108[0],
    setShowFig = _useState108[1];
  var flipFig = function flipFig() {
    var nv = !showFig;
    setShowFig(nv);
    dSet('fig', nv);
  };
  return React.createElement("div", {
    className: "grid grid-cols-[minmax(0,1fr)] gap-3"
  }, hasFig && React.createElement("div", {
    className: "grid grid-cols-[minmax(0,1fr)] gap-1.5",
    "data-figbox": "1"
  }, React.createElement("div", {
    className: "flex flex-wrap items-center gap-2"
  }, React.createElement("div", {
    className: "lab"
  }, "Setup diagram"), React.createElement("button", {
    type: "button",
    className: "btn",
    style: {
      padding: '2px 8px'
    },
    "aria-pressed": showFig,
    onClick: flipFig
  }, React.createElement("span", {
    className: "inline-flex items-center gap-1"
  }, React.createElement(Icon, {
    name: showFig ? 'EyeOff' : 'Eye',
    size: 12
  }), showFig ? 'Hide' : 'Show'))), showFig && React.createElement(SetupFigure, {
    p: p
  })), worded ? React.createElement("div", {
    className: "grid grid-cols-[minmax(0,1fr)] gap-1.5",
    "data-worded": "1"
  }, React.createElement("div", {
    className: "lab"
  }, "Problem"), React.createElement("p", {
    className: "m-0 text-[14px] leading-relaxed max-w-3xl"
  }, React.createElement(Rx, {
    t: p.words
  }))) : React.createElement("div", {
    className: "grid grid-cols-[minmax(0,1fr)] gap-1"
  }, React.createElement("div", {
    className: "lab"
  }, "Given"), React.createElement("dl", {
    className: "m-0 grid gap-x-3 gap-y-0.5 text-[13px]",
    style: {
      gridTemplateColumns: 'fit-content(55%) minmax(0,1fr)'
    }
  }, p.given.map(function (g) {
    return React.createElement(React.Fragment, {
      key: g.k
    }, React.createElement("dt", {
      className: "c"
    }, React.createElement(Rx, {
      t: g.label
    })), React.createElement("dd", {
      className: "m-0 mono"
    }, React.createElement(Rx, {
      t: g.txt ? String(g.val) : DEP.withUnit(g.val, g.unit)
    })));
  }))), React.createElement(AnswerBox, {
    uid: uid,
    label: t.label,
    unit: t.unit,
    kind: t.kind,
    exact: t.exact,
    check: function check(raw) {
      return DEP.check(p, raw);
    },
    working: function working() {
      return DEP.steps(p);
    },
    answerText: t.label + ' = ' + (t.kind === 'str' ? t.ans : DEP.withUnit(t.ans, t.unit)),
    onResolved: onResolved,
    onDone: onDone,
    nextLabel: nextLabel,
    onNext: onNext,
    extra: extra,
    tolNote: t.note,
    after: hasFig ? React.createElement(TryNumbers, {
      p: p
    }) : null
  }));
}
export function PracticeBox(_ref89) {
  var fid = _ref89.fid;
  var _useState109 = useState(dSeed),
    _useState110 = _slicedToArray(_useState109, 2),
    seed = _useState110[0],
    setSeed = _useState110[1],
    _useState111 = useState('num'),
    _useState112 = _slicedToArray(_useState111, 2),
    mode = _useState112[0],
    setMode = _useState112[1];
  var p0 = useMemo(function () {
      return DEP.make(fid, seed);
    }, [fid, seed]),
    p = useMemo(function () {
      return p0 ? _objectSpread(_objectSpread({}, p0), {}, {
        worded: mode === 'word' && !!p0.words
      }) : p0;
    }, [p0, mode]);
  var _useState113 = useState(function () {
      return dGet('prac', {})[fid] || {
        n: 0,
        ok: 0
      };
    }),
    _useState114 = _slicedToArray(_useState113, 2),
    stat = _useState114[0],
    setStat = _useState114[1];
  var rec = function rec(ok) {
    rvLog('F:' + fid, ok);
    var all = _objectSpread({}, dGet('prac', {})),
      s = all[fid] || {
        n: 0,
        ok: 0
      };
    all[fid] = {
      n: s.n + 1,
      ok: s.ok + (ok ? 1 : 0)
    };
    dSet('prac', all);
    setStat(all[fid]);
  };
  if (!p) return React.createElement("div", {
    className: "inset p-2 d text-[12.5px]"
  }, "No practice problem is available for this formula.");
  return React.createElement("div", {
    className: "inset p-3 grid grid-cols-[minmax(0,1fr)] gap-3",
    style: {
      borderColor: 'var(--amber)'
    }
  }, React.createElement("div", {
    className: "flex flex-wrap items-baseline gap-2"
  }, React.createElement("span", {
    className: "lab a"
  }, "Practice \xB7 new random values each time"), React.createElement("span", {
    className: "mono d text-[11.5px] ml-auto"
  }, stat.n ? "".concat(stat.ok, " of ").concat(stat.n, " right on the first check") : 'no attempts yet')), p.words && React.createElement(Seg, {
    label: "Problem style",
    value: mode,
    options: [['num', 'Numbers given'], ['word', 'Worded problem']],
    onChange: setMode
  }), React.createElement(PracticeProblem, {
    key: seed + mode,
    p: p,
    uid: 'pq-' + fid,
    onResolved: rec,
    extra: React.createElement("button", {
      type: "button",
      className: "btn",
      onClick: function onClick() {
        return setSeed(dSeed());
      }
    }, React.createElement("span", {
      className: "inline-flex items-center gap-1"
    }, React.createElement(Icon, {
      name: "Shuffle",
      size: 13
    }), "New problem"))
  }), React.createElement("div", {
    className: "d text-[11.5px] leading-relaxed"
  }, "The answer comes from the same calculator as \u201CTry it\u201D, so the two cannot disagree. A worded problem hides the list of givens in a short scenario, so you pick the numbers out yourself. Values are random and simulated."));
}
export function PracticeSet(_ref90) {
  var ids = _ref90.ids,
    _ref90$n = _ref90.n,
    n = _ref90$n === void 0 ? 5 : _ref90$n,
    label = _ref90.label,
    best = _ref90.best,
    onDone = _ref90.onDone,
    pre = _ref90.pre,
    hint = _ref90.hint,
    gen = _ref90.gen;
  var _useState115 = useState(null),
    _useState116 = _slicedToArray(_useState115, 2),
    run = _useState116[0],
    setRun = _useState116[1];
  var start = function start() {
    var ps = gen ? gen(n, dSeed()) : DEP.set(ids, n, dSeed());
    setRun({
      ps: ps,
      i: 0,
      res: [],
      dn: false,
      fin: null
    });
  };
  var rec = function rec(ok) {
    var q = run && run.ps[run.i];
    if (q && q.fid && run.res[run.i] === undefined) rvLog((q.bench ? 'B:' : 'F:') + q.fid, ok);
    setRun(function (r) {
      if (!r) return r;
      var res = _toConsumableArray(r.res);
      if (res[r.i] === undefined) res[r.i] = ok;
      return _objectSpread(_objectSpread({}, r), {}, {
        res: res
      });
    });
  };
  var fdone = function fdone() {
    return setRun(function (r) {
      return r ? _objectSpread(_objectSpread({}, r), {}, {
        dn: true
      }) : r;
    });
  };
  var next = function next() {
    if (run.i + 1 < run.ps.length) {
      setRun(function (r) {
        return _objectSpread(_objectSpread({}, r), {}, {
          i: r.i + 1,
          dn: false
        });
      });
      return;
    }
    var ok = run.res.filter(Boolean).length,
      pct = Math.round(ok / run.ps.length * 100),
      note = onDone ? onDone(pct) : '';
    setRun(function (r) {
      return _objectSpread(_objectSpread({}, r), {}, {
        fin: {
          ok: ok,
          pct: pct,
          note: note
        }
      });
    });
  };
  var p = run && run.ps[run.i];
  return React.createElement("div", {
    className: "panel p-3 grid grid-cols-[minmax(0,1fr)] gap-2"
  }, React.createElement("div", {
    className: "lab a"
  }, label), hint && React.createElement("div", {
    className: "d text-[12px]"
  }, hint), !run && React.createElement("div", {
    className: "flex flex-wrap items-center gap-2"
  }, React.createElement("button", {
    className: "btn on",
    onClick: start
  }, React.createElement("span", {
    className: "inline-flex items-center gap-1"
  }, React.createElement(Icon, {
    name: "PencilRuler",
    size: 13
  }), best !== undefined && best !== null ? 'New practice set' : 'Start practice set')), best !== undefined && best !== null && React.createElement("span", {
    className: "mono text-[12px] d"
  }, "best ", best, "%")), run && !run.fin && p && React.createElement("div", {
    className: "grid grid-cols-[minmax(0,1fr)] gap-2"
  }, React.createElement("div", {
    className: "flex flex-wrap items-baseline gap-2"
  }, React.createElement("span", {
    className: "mono text-[12px] d"
  }, "Problem ", run.i + 1, "/", run.ps.length), React.createElement("span", {
    className: "text-[12.5px] c"
  }, React.createElement(Rx, {
    t: p.name
  }))), React.createElement(PracticeProblem, {
    key: run.i,
    p: p,
    uid: pre + '-ps-' + run.i,
    onResolved: rec,
    onDone: fdone,
    nextLabel: run.i + 1 >= run.ps.length ? 'Finish set' : 'Next problem',
    onNext: next
  })), run && run.fin && React.createElement("div", {
    className: "grid grid-cols-[minmax(0,1fr)] gap-2",
    role: "status"
  }, React.createElement("div", {
    className: "text-[14px]"
  }, React.createElement("span", {
    className: run.fin.pct >= 80 ? 'g' : 'a'
  }, run.fin.pct >= 80 ? 'Well done' : 'Keep going', ": ", run.fin.ok, " of ", run.ps.length, " right on the first check (", run.fin.pct, "%)."), run.fin.note && React.createElement("span", {
    className: "a"
  }, " ", run.fin.note)), React.createElement("ul", {
    className: "m-0 pl-0 list-none grid grid-cols-[minmax(0,1fr)] gap-0.5 text-[12.5px]"
  }, run.ps.map(function (q, k) {
    return React.createElement("li", {
      key: k,
      className: "flex gap-2"
    }, React.createElement("span", {
      className: run.res[k] ? 'g' : 'r',
      "aria-label": run.res[k] ? 'right' : 'missed'
    }, run.res[k] ? '✓' : '✗'), React.createElement("span", {
      className: "d"
    }, React.createElement(Rx, {
      t: q.name
    })));
  })), React.createElement("button", {
    className: "btn on justify-self-start",
    onClick: start
  }, "Another set")));
}
export function DesignRun(_ref91) {
  var d = _ref91.d,
    onFinish = _ref91.onFinish,
    pre = _ref91.pre;
  var _useState117 = useState(0),
    _useState118 = _slicedToArray(_useState117, 2),
    i = _useState118[0],
    setI = _useState118[1],
    _useState119 = useState([]),
    _useState120 = _slicedToArray(_useState119, 2),
    res = _useState120[0],
    setRes = _useState120[1],
    _useState121 = useState([]),
    _useState122 = _slicedToArray(_useState121, 2),
    dn = _useState122[0],
    setDn = _useState122[1];
  var N = d.steps.length,
    fin = dn.filter(Boolean).length === N;
  var sent = useRef(false);
  var ok = res.filter(Boolean).length,
    pct = Math.round(ok / N * 100);
  useEffect(function () {
    if (fin && !sent.current) {
      sent.current = true;
      onFinish(pct);
    }
  }, [fin]);
  var mark = function mark(k, ok2) {
    return setRes(function (r) {
      var a = _toConsumableArray(r);
      if (a[k] === undefined) a[k] = ok2;
      return a;
    });
  };
  var done = function done(k) {
    return setDn(function (a) {
      var b = _toConsumableArray(a);
      b[k] = true;
      return b;
    });
  };
  return React.createElement("div", {
    className: "grid grid-cols-[minmax(0,1fr)] gap-3"
  }, React.createElement("div", {
    className: "grid grid-cols-[minmax(0,1fr)] gap-1"
  }, React.createElement("div", {
    className: "lab"
  }, "Given"), React.createElement("dl", {
    className: "m-0 grid gap-x-3 gap-y-0.5 text-[13px]",
    style: {
      gridTemplateColumns: 'fit-content(55%) minmax(0,1fr)'
    }
  }, d.given.map(function (g, k) {
    return React.createElement(React.Fragment, {
      key: k
    }, React.createElement("dt", {
      className: "c"
    }, React.createElement(Rx, {
      t: g[0]
    })), React.createElement("dd", {
      className: "m-0 mono"
    }, React.createElement(Rx, {
      t: typeof g[1] === 'number' ? DEP.withUnit(g[1], g[2]) : String(g[1])
    })));
  }))), d.steps.slice(0, i + 1).map(function (s, k) {
    return React.createElement("div", {
      key: k,
      className: "inset p-3 grid grid-cols-[minmax(0,1fr)] gap-2",
      style: {
        borderColor: k < i || dn[k] ? 'var(--line)' : 'var(--cyan)'
      }
    }, React.createElement("div", {
      className: "mono text-[12px] d"
    }, "Step ", k + 1, " of ", N, dn[k] && React.createElement("span", {
      className: res[k] ? 'g' : 'a'
    }, res[k] ? ' · right on the first check' : ' · worked through')), React.createElement(AnswerBox, {
      uid: pre + '-st-' + k,
      label: s.q,
      unit: s.u,
      kind: s.s ? 'str' : 'num',
      exact: s.x,
      check: function check(raw) {
        return DEP.checkStep(s, raw);
      },
      working: function working() {
        return s.w;
      },
      answerText: s.q + ' = ' + (s.s ? s.a : DEP.withUnit(s.a, s.u)),
      onResolved: function onResolved(o) {
        return mark(k, o);
      },
      onDone: function onDone() {
        return done(k);
      },
      nextLabel: k + 1 >= N ? null : 'Next step',
      onNext: k === i && k + 1 < N ? function () {
        return setI(k + 1);
      } : null,
      tolNote: s.note
    }));
  }), fin && React.createElement("div", {
    className: "panel p-3 grid grid-cols-[minmax(0,1fr)] gap-1",
    role: "status",
    style: {
      borderColor: 'var(--green)'
    }
  }, React.createElement("div", {
    className: "text-[14px]"
  }, React.createElement("span", {
    className: pct >= 80 ? 'g' : 'a'
  }, "Design complete: ", ok, " of ", N, " steps right on the first check (", pct, "%).")), React.createElement("div", {
    className: "d text-[12px]"
  }, "The model is simplified and every figure is simulated. Check the assumptions of each formula in Section 7 before applying it to a real design.")));
}
export function DesignProblem(_ref92) {
  var d = _ref92.d,
    pre = _ref92.pre,
    openFormula = _ref92.openFormula,
    onSaved = _ref92.onSaved;
  var _useState123 = useState(dSeed),
    _useState124 = _slicedToArray(_useState123, 2),
    seed = _useState124[0],
    setSeed = _useState124[1];
  var run = useMemo(function () {
    return DEP.makeDesign(d.id, seed);
  }, [d.id, seed]);
  var save = function save(pct) {
    var all = _objectSpread({}, dGet('dsg', {})),
      o = all[d.id] || {
        best: 0,
        runs: 0
      };
    all[d.id] = {
      best: Math.max(o.best, pct),
      runs: o.runs + 1
    };
    dSet('dsg', all);
    rvLog('D:' + d.id, pct >= 80, {
      src: 'D',
      name: d.title
    });
    if (onSaved) onSaved(pct);
  };
  return React.createElement("div", {
    className: "grid grid-cols-[minmax(0,1fr)] gap-3"
  }, React.createElement("p", {
    className: "m-0 text-[13px] leading-relaxed"
  }, React.createElement(Rx, {
    t: d.intro
  })), React.createElement("div", {
    className: "flex flex-wrap items-center gap-2 text-[12px]"
  }, React.createElement("span", {
    className: "d"
  }, "Formulas used"), d.refs.split(' ').map(function (id) {
    var f = FORMS.find(function (x) {
      return x.id === id;
    });
    return f ? openFormula ? React.createElement("button", {
      key: id,
      className: "btn",
      style: _objectSpread(_objectSpread({}, D_BTN), {}, {
        padding: '2px 7px'
      }),
      onClick: function onClick() {
        return openFormula(id, 'calc');
      }
    }, React.createElement(Rx, {
      t: f.name
    })) : React.createElement("span", {
      key: id,
      className: "mono c"
    }, React.createElement(Rx, {
      t: f.name
    })) : null;
  }), React.createElement("button", {
    className: "btn ml-auto",
    onClick: function onClick() {
      return setSeed(dSeed());
    }
  }, React.createElement("span", {
    className: "inline-flex items-center gap-1"
  }, React.createElement(Icon, {
    name: "Shuffle",
    size: 13
  }), "New numbers"))), React.createElement(DesignRun, {
    key: seed,
    d: run,
    pre: pre + '-' + d.id,
    onFinish: save
  }));
}
export function DesignHub(_ref93) {
  var pre = _ref93.pre,
    openFormula = _ref93.openFormula,
    subject = _ref93.subject,
    ids = _ref93.ids;
  var _useState125 = useState('ALL'),
    _useState126 = _slicedToArray(_useState125, 2),
    sub = _useState126[0],
    setSub = _useState126[1],
    _useState127 = useState(''),
    _useState128 = _slicedToArray(_useState127, 2),
    open = _useState128[0],
    setOpen = _useState128[1],
    _useState129 = useState(0),
    _useState130 = _slicedToArray(_useState129, 2),
    tick = _useState130[0],
    setTick = _useState130[1];
  var sb = subject || sub;
  var base = ids ? DEP.design.filter(function (d) {
    return ids.includes(d.id);
  }) : DEP.design.filter(function (d) {
    return !d.bench;
  });
  var list = base.filter(function (d) {
    return sb === 'ALL' || d.s === sb;
  });
  var best = dGet('dsg', {});
  var nSteps = useMemo(function () {
    return Object.fromEntries(DEP.design.map(function (d) {
      return [d.id, DEP.makeDesign(d.id, 1).steps.length];
    }));
  }, []);
  var doneN = base.filter(function (d) {
    return best[d.id];
  }).length;
  return React.createElement("div", {
    className: "grid grid-cols-[minmax(0,1fr)] gap-3"
  }, React.createElement("div", {
    className: "grid grid-cols-[minmax(0,1fr)] gap-1 max-w-3xl"
  }, React.createElement("div", {
    className: "lab g"
  }, "Multi-step design problems"), React.createElement("p", {
    className: "m-0 d text-[12.5px] leading-relaxed"
  }, "Each problem is a small design job: you work from a few given numbers through five or six linked steps, and every step uses the result of the one before. The numbers change each time you press \u201CNew numbers\u201D. ", doneN, " of ", base.length, " attempted.")), !subject && !ids && React.createElement("div", {
    className: "flex flex-wrap gap-2",
    role: "group",
    "aria-label": "Design problem subject"
  }, React.createElement("button", {
    className: "btn ".concat(sub === 'ALL' ? 'on' : ''),
    onClick: function onClick() {
      return setSub('ALL');
    }
  }, "All subjects"), F_SUBS.map(function (k) {
    return React.createElement("button", {
      key: k,
      className: "btn ".concat(sub === k ? 'on' : ''),
      onClick: function onClick() {
        return setSub(k);
      }
    }, TRACKS[k].name);
  })), React.createElement("div", {
    className: "grid grid-cols-[minmax(0,1fr)] gap-2"
  }, list.map(function (d) {
    var T = TRACKS[d.s] || BD.T[d.s],
      isOpen = open === d.id,
      b = best[d.id];
    return React.createElement("section", {
      key: d.id,
      className: "inset",
      style: {
        borderLeft: '3px solid ' + (b && b.best >= 80 ? 'var(--green)' : b ? 'var(--amber)' : 'var(--line)')
      }
    }, React.createElement("button", {
      "aria-expanded": isOpen,
      "aria-controls": pre + '-' + d.id + '-body',
      onClick: function onClick() {
        return setOpen(isOpen ? '' : d.id);
      },
      className: "w-full text-left p-3 flex flex-wrap gap-x-3 gap-y-1 items-baseline",
      style: {
        background: 'none',
        border: 0,
        color: 'inherit',
        cursor: 'pointer',
        font: 'inherit'
      }
    }, React.createElement("span", {
      className: "mono text-[12px]",
      style: {
        color: T.color,
        minWidth: 34
      }
    }, d.id), React.createElement("span", {
      className: "flex-1 text-[14px] font-semibold",
      style: {
        minWidth: 180
      }
    }, d.title), React.createElement("span", {
      className: "text-[11px] uppercase tracking-wider",
      style: {
        color: T.color
      }
    }, T.name), React.createElement("span", {
      className: "mono d text-[11.5px] whitespace-nowrap"
    }, nSteps[d.id], " steps", b ? " \xB7 best ".concat(b.best, "%") : '')), isOpen && React.createElement("div", {
      id: pre + '-' + d.id + '-body',
      className: "px-3 pb-3"
    }, React.createElement(DesignProblem, {
      d: d,
      pre: pre,
      openFormula: openFormula,
      onSaved: function onSaved() {
        return setTick(function (t) {
          return t + 1;
        });
      }
    })));
  })), list.length === 0 && React.createElement("div", {
    className: "inset p-4 d"
  }, "No design problems for this subject."));
}
export function Misconception(_ref94) {
  var id = _ref94.id;
  var m = MISC[id];
  var _useState131 = useState(null),
    _useState132 = _slicedToArray(_useState131, 2),
    pick = _useState132[0],
    setPick = _useState132[1];
  useEffect(function () {
    setPick(null);
  }, [id]);
  if (!m) return null;
  var answer = function answer(v) {
    if (pick !== null) return;
    setPick(v);
    rvLog('M:' + id, v === m.t, {
      src: 'M'
    });
    var all = _objectSpread({}, dGet('mc', {}));
    all[id] = Math.max(all[id] || 0, v === m.t ? 1 : 0);
    dSet('mc', all);
  };
  var was = dGet('mc', {})[id];
  return React.createElement("div", {
    className: "panel p-3 grid grid-cols-[minmax(0,1fr)] gap-2"
  }, React.createElement("div", {
    className: "flex flex-wrap items-baseline gap-2"
  }, React.createElement("span", {
    className: "lab a"
  }, "Common misconception \xB7 true or false?"), was === 1 && pick === null && React.createElement("span", {
    className: "mono text-[11.5px] g ml-auto"
  }, "answered correctly before")), React.createElement("p", {
    className: "m-0 text-[13.5px] leading-snug"
  }, React.createElement(Rx, {
    t: m.s
  })), React.createElement("div", {
    className: "flex flex-wrap gap-2"
  }, [[true, 'True'], [false, 'False']].map(function (_ref95) {
    var _ref96 = _slicedToArray(_ref95, 2),
      v = _ref96[0],
      l = _ref96[1];
    var dn = pick !== null,
      good = v === m.t,
      bad = dn && pick === v && !good;
    return React.createElement("button", {
      key: l,
      disabled: dn,
      className: "btn",
      onClick: function onClick() {
        return answer(v);
      },
      style: {
        borderColor: dn && good ? 'var(--green)' : bad ? 'var(--red)' : 'var(--line)',
        opacity: dn && !good && !bad ? .6 : 1
      }
    }, l);
  })), pick !== null && React.createElement("div", {
    className: "text-[13px] leading-relaxed",
    role: "status"
  }, React.createElement("span", {
    className: pick === m.t ? 'g' : 'r'
  }, pick === m.t ? 'Correct. ' : 'Not quite. '), "The statement is ", React.createElement("b", null, m.t ? 'true' : 'false'), ". ", React.createElement(Rx, {
    t: m.e
  })));
}
export function TopicLimits(_ref97) {
  var topic = _ref97.topic;
  var L = FLIM[topic];
  if (!L) return null;
  return React.createElement("details", {
    className: "inset p-3 text-[12.5px]"
  }, React.createElement("summary", {
    className: "cursor-pointer a"
  }, React.createElement("span", {
    className: "inline-flex items-center gap-1"
  }, React.createElement(Icon, {
    name: "AlertTriangle",
    size: 13
  }), "Assumptions, limits and common mistakes")), React.createElement("dl", {
    className: "m-0 mt-2 grid grid-cols-[minmax(0,1fr)] gap-2 leading-relaxed"
  }, React.createElement("div", null, React.createElement("dt", {
    className: "lab g"
  }, "Assumed by these formulas"), React.createElement("dd", {
    className: "m-0"
  }, React.createElement(Rx, {
    t: L.a
  }))), React.createElement("div", null, React.createElement("dt", {
    className: "lab a"
  }, "Where they stop working"), React.createElement("dd", {
    className: "m-0"
  }, React.createElement(Rx, {
    t: L.l
  }))), React.createElement("div", null, React.createElement("dt", {
    className: "lab r"
  }, "Common mistakes"), React.createElement("dd", {
    className: "m-0"
  }, React.createElement(Rx, {
    t: L.m
  })))));
}
export function LessonLimits(_ref98) {
  var id = _ref98.id;
  var L = LLIM[id];
  if (!L) return null;
  return React.createElement("div", {
    className: "inset p-3 grid grid-cols-[minmax(0,1fr)] gap-2"
  }, React.createElement("div", {
    className: "lab a"
  }, React.createElement("span", {
    className: "inline-flex items-center gap-1"
  }, React.createElement(Icon, {
    name: "AlertTriangle",
    size: 13
  }), "Limits and pitfalls")), React.createElement("p", {
    className: "m-0 text-[13px] leading-relaxed"
  }, React.createElement(Rx, {
    t: L.l
  })), L.p.length > 0 && React.createElement("ul", {
    className: "m-0 pl-4 list-disc text-[12.5px] leading-snug"
  }, L.p.map(function (x, i) {
    return React.createElement("li", {
      key: i,
      className: "mb-1"
    }, React.createElement(Rx, {
      t: x
    }));
  })));
}
export var fmChips = function fmChips(ids, openFormula) {
  return ids.map(function (id) {
    return FORMS.find(function (f) {
      return f.id === id;
    });
  }).filter(Boolean).map(function (f) {
    return React.createElement("button", {
      key: f.id,
      className: "btn",
      style: _objectSpread(_objectSpread({}, D_BTN), {}, {
        padding: '2px 7px'
      }),
      title: 'Open ' + f.name + ' in the formula table',
      onClick: function onClick() {
        return openFormula(f.id, 'calc');
      }
    }, React.createElement(Rx, {
      t: f.name
    }));
  });
};
export function CompPractice(_ref99) {
  var c = _ref99.c,
    st = _ref99.st,
    setSt = _ref99.setSt,
    openFormula = _ref99.openFormula;
  var ids = depthIds(COMP_FM[c.id]),
    best = (st.pr || {})[c.id];
  var done = function done(pct) {
    var prev = (st.pr || {})[c.id],
      first = (prev === undefined || prev < 80) && pct >= 80;
    setSt(function (s) {
      return _objectSpread(_objectSpread({}, s), {}, {
        pr: _objectSpread(_objectSpread({}, s.pr || {}), {}, _defineProperty({}, c.id, Math.max((s.pr || {})[c.id] || 0, pct))),
        xp: s.xp + (first ? 30 : 0)
      });
    });
    return first ? '+30 XP' : '';
  };
  return React.createElement("div", {
    className: "grid grid-cols-[minmax(0,1fr)] gap-2"
  }, React.createElement(PracticeSet, {
    key: c.id,
    ids: ids,
    n: 5,
    pre: 'cp-' + c.id,
    best: best,
    onDone: done,
    label: "Practice set \xB7 5 worked calculations \xB7 counts toward mastery once taken",
    hint: "Random values each time. Your best score is added to the evidence above."
  }), openFormula && React.createElement("div", {
    className: "flex flex-wrap items-center gap-1 text-[12px]"
  }, React.createElement("span", {
    className: "d"
  }, "Formulas behind it"), fmChips(ids.slice(0, 6), openFormula)));
}
export function LessonPractice(_ref100) {
  var L = _ref100.L,
    st = _ref100.st,
    setSt = _ref100.setSt,
    openFormula = _ref100.openFormula;
  var ids = depthIds(LESSON_FM[L.id]),
    best = (st.lp || {})[L.id];
  var done = function done(pct) {
    var prev = (st.lp || {})[L.id],
      first = (prev === undefined || prev < 80) && pct >= 80;
    setSt(function (s) {
      return _objectSpread(_objectSpread({}, s), {}, {
        lp: _objectSpread(_objectSpread({}, s.lp || {}), {}, _defineProperty({}, L.id, Math.max((s.lp || {})[L.id] || 0, pct))),
        xp: s.xp + (first ? 20 : 0)
      });
    });
    return first ? '+20 XP' : '';
  };
  return React.createElement("div", {
    className: "grid grid-cols-[minmax(0,1fr)] gap-2"
  }, React.createElement(PracticeSet, {
    key: L.id,
    ids: ids,
    n: 4,
    pre: 'lp-' + L.id,
    best: best,
    onDone: done,
    label: "Practice problems \xB7 4 worked calculations \xB7 does not lock the next lesson"
  }), openFormula && React.createElement("div", {
    className: "flex flex-wrap items-center gap-1 text-[12px]"
  }, React.createElement("span", {
    className: "d"
  }, "Formulas behind it"), fmChips(ids.slice(0, 6), openFormula)));
}
export function Confusables(_ref101) {
  var jumpTo = _ref101.jumpTo;
  var _useState133 = useState('ALL'),
    _useState134 = _slicedToArray(_useState133, 2),
    sub = _useState134[0],
    setSub = _useState134[1];
  var list = CONFUSE.filter(function (c) {
    return sub === 'ALL' || c.s === sub;
  });
  return React.createElement("div", {
    className: "grid grid-cols-[minmax(0,1fr)] gap-3"
  }, React.createElement("div", {
    className: "grid grid-cols-[minmax(0,1fr)] gap-1 max-w-3xl"
  }, React.createElement("div", {
    className: "lab g"
  }, "Easily confused terms"), React.createElement("p", {
    className: "m-0 d text-[12.5px] leading-relaxed"
  }, "Pairs and triples of terms that look alike but are not. Each card compares them side by side, gives a rule to remember, and works one small example. ", CONFUSE.length, " sets.")), React.createElement("div", {
    className: "flex flex-wrap gap-2",
    role: "group",
    "aria-label": "Subject filter"
  }, React.createElement("button", {
    className: "btn ".concat(sub === 'ALL' ? 'on' : ''),
    onClick: function onClick() {
      return setSub('ALL');
    }
  }, "All subjects"), Object.entries(TRACKS).map(function (_ref102) {
    var _ref103 = _slicedToArray(_ref102, 2),
      k = _ref103[0],
      T = _ref103[1];
    return React.createElement("button", {
      key: k,
      className: "btn ".concat(sub === k ? 'on' : ''),
      onClick: function onClick() {
        return setSub(k);
      }
    }, T.name);
  })), React.createElement("div", {
    className: "grid gap-3 lg:grid-cols-2 items-start"
  }, list.map(function (c) {
    var T = TRACKS[c.s];
    return React.createElement("article", {
      key: c.id,
      className: "inset p-3 grid grid-cols-[minmax(0,1fr)] gap-2 content-start min-w-0".concat(c.cols.length > 3 ? ' lg:col-span-2' : '')
    }, React.createElement("div", {
      className: "flex flex-wrap items-baseline gap-2"
    }, React.createElement("h3", {
      className: "m-0 text-[15px] font-semibold"
    }, React.createElement(Rx, {
      t: c.title
    })), React.createElement("span", {
      className: "text-[11px] uppercase tracking-wider",
      style: {
        color: T.color
      }
    }, T.name)), React.createElement("div", {
      style: {
        overflowX: 'auto'
      }
    }, React.createElement("table", {
      className: "text-[12.5px]",
      style: {
        borderCollapse: 'collapse',
        minWidth: '100%'
      }
    }, React.createElement("thead", null, React.createElement("tr", null, React.createElement("th", {
      scope: "col",
      style: {
        padding: "4px 8px",
        borderBottom: "1px solid var(--line)"
      }
    }, React.createElement("span", {
      className: "sr-only"
    }, "Aspect")), c.cols.map(function (h, i) {
      return React.createElement("th", {
        key: i,
        scope: "col",
        className: "lab text-left",
        style: {
          padding: '4px 8px',
          borderBottom: '1px solid var(--line)',
          textTransform: 'none',
          letterSpacing: 0,
          fontSize: 12,
          color: 'var(--cyan)'
        }
      }, React.createElement(Rx, {
        t: h
      }));
    }))), React.createElement("tbody", null, c.rows.map(function (r, i) {
      return React.createElement("tr", {
        key: i
      }, r.map(function (x, j) {
        return j === 0 ? React.createElement("th", {
          key: j,
          scope: "row",
          className: "text-left d font-normal",
          style: {
            padding: '4px 8px',
            borderBottom: '1px solid var(--line)',
            verticalAlign: 'top',
            minWidth: 84
          }
        }, React.createElement(Rx, {
          t: x
        })) : React.createElement("td", {
          key: j,
          style: {
            padding: '4px 8px',
            borderBottom: '1px solid var(--line)',
            verticalAlign: 'top',
            minWidth: 110
          }
        }, React.createElement(Rx, {
          t: x
        }));
      }));
    })))), React.createElement("div", {
      className: "text-[12.5px] leading-relaxed",
      style: {
        borderLeft: '3px solid var(--amber)',
        paddingLeft: 8
      }
    }, React.createElement("span", {
      className: "a"
    }, "Remember. "), React.createElement(Rx, {
      t: c.key
    })), React.createElement("div", {
      className: "text-[12.5px] leading-relaxed"
    }, React.createElement("span", {
      className: "g"
    }, "Example. "), React.createElement(Rx, {
      t: c.ex
    })), React.createElement("div", {
      className: "flex flex-wrap items-center gap-1 text-[12px]"
    }, React.createElement("span", {
      className: "d"
    }, "Terms"), c.terms.map(function (t) {
      return React.createElement("button", {
        key: t,
        className: "btn",
        style: _objectSpread(_objectSpread({}, D_BTN), {}, {
          padding: '2px 7px'
        }),
        onClick: function onClick() {
          return jumpTo(t);
        }
      }, t);
    })));
  })));
}
