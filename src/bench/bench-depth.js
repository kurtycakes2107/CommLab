// Scenario, challenge and practice UI for modules 1-4
// Recovered from CommsLab v34 (main script lines 16025-16669).
import * as React from 'react';
import { commsShow } from '../nav/model.js';
import { rvLog } from '../review/review-store.js';
import { BD, BD_TABS, BP } from './bench-data.js';
import { D_BTN, DesignHub, Misconception, PracticeProblem, PracticeSet, dGet, dSeed, dSet } from '../practice/practice-ui.js';
import { DEP } from '../practice/problem-data.js';
import { Rx } from '../reference/formulas.js';
import { F_INPUT } from '../reference/formula-data.js';
import { Icon } from '../ui/primitives.js';
import { useEffect, useMemo, useState } from '../core/react-hooks.js';
import { _objectSpread, _slicedToArray } from '../core/helpers.js';

export function BenchLimits(_ref126) {
  var m = _ref126.m;
  return React.createElement("div", {
    className: "grid grid-cols-[minmax(0,1fr)] gap-2"
  }, React.createElement("p", {
    className: "m-0 d text-[12.5px] leading-relaxed max-w-3xl"
  }, "What each model on this bench assumes, where it stops being true, and the slips that come up most. Read these before trusting a number from the bench in a real design."), BD.sec[m].lim.map(function (L, i) {
    return React.createElement("details", {
      key: i,
      className: "inset p-3 text-[12.5px]",
      open: i === 0
    }, React.createElement("summary", {
      className: "cursor-pointer a"
    }, React.createElement("span", {
      className: "inline-flex items-center gap-1"
    }, React.createElement(Icon, {
      name: "AlertTriangle",
      size: 13
    }), React.createElement(Rx, {
      t: L.t
    }))), React.createElement("dl", {
      className: "m-0 mt-2 grid grid-cols-[minmax(0,1fr)] gap-2 leading-relaxed"
    }, React.createElement("div", null, React.createElement("dt", {
      className: "lab g"
    }, "Assumed by the model"), React.createElement("dd", {
      className: "m-0"
    }, React.createElement(Rx, {
      t: L.a
    }))), React.createElement("div", null, React.createElement("dt", {
      className: "lab a"
    }, "Where it stops working"), React.createElement("dd", {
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
  }));
}
export function ScenCard(_ref127) {
  var sc = _ref127.sc,
    loaded = _ref127.loaded,
    onLoad = _ref127.onLoad,
    onShow = _ref127.onShow;
  var c = useMemo(function () {
    return BD.ctx(BD.state(sc.patch), sc.sel);
  }, [sc]);
  var see = useMemo(function () {
    return sc.see(c);
  }, [c]);
  return React.createElement("article", {
    className: "inset p-3 grid grid-cols-[minmax(0,1fr)] gap-2 content-start min-w-0",
    style: {
      borderColor: loaded ? 'var(--green)' : 'var(--line)'
    }
  }, React.createElement("div", {
    className: "flex flex-wrap items-center gap-2"
  }, React.createElement("h4", {
    className: "m-0 text-[14.5px] font-semibold flex-1",
    style: {
      minWidth: 160
    }
  }, React.createElement(Rx, {
    t: sc.title
  })), React.createElement("button", {
    className: "btn ".concat(loaded ? 'on' : ''),
    style: D_BTN,
    onClick: onLoad
  }, loaded ? 'Loaded on the bench' : 'Load on the bench'), loaded && React.createElement("button", {
    className: "btn",
    style: D_BTN,
    onClick: onShow
  }, React.createElement("span", {
    className: "inline-flex items-center gap-1"
  }, React.createElement(Icon, {
    name: "ArrowUp",
    size: 13
  }), "Show the controls"))), React.createElement("p", {
    className: "m-0 text-[13px] leading-relaxed"
  }, React.createElement(Rx, {
    t: sc.story
  })), React.createElement("div", {
    className: "grid grid-cols-[minmax(0,1fr)] gap-0.5"
  }, React.createElement("div", {
    className: "lab c"
  }, "Values in this scenario"), see.map(function (x, i) {
    return React.createElement("div", {
      key: i,
      className: "mono text-[12.5px] break-words"
    }, React.createElement(Rx, {
      t: x
    }));
  })), React.createElement("div", {
    className: "grid grid-cols-[minmax(0,1fr)] gap-0.5"
  }, React.createElement("div", {
    className: "lab a"
  }, "Try it"), React.createElement("ul", {
    className: "m-0 pl-4 list-disc text-[12.5px] leading-snug"
  }, sc.tryit.map(function (x, i) {
    return React.createElement("li", {
      key: i,
      className: "mb-0.5"
    }, React.createElement(Rx, {
      t: x
    }));
  }))));
}
export function ChalCard(_ref128) {
  var ch = _ref128.ch,
    c = _ref128.c,
    active = _ref128.active,
    done = _ref128.done,
    onStart = _ref128.onStart,
    onApply = _ref128.onApply,
    onShow = _ref128.onShow,
    award = _ref128.award;
  var _useState143 = useState(false),
    _useState144 = _slicedToArray(_useState143, 2),
    hint = _useState144[0],
    setHint = _useState144[1],
    _useState145 = useState(false),
    _useState146 = _slicedToArray(_useState145, 2),
    sol = _useState146[0],
    setSol = _useState146[1],
    _useState147 = useState(false),
    _useState148 = _slicedToArray(_useState147, 2),
    peek = _useState148[0],
    setPeek = _useState148[1],
    _useState149 = useState(null),
    _useState150 = _slicedToArray(_useState149, 2),
    fin = _useState150[0],
    setFin = _useState150[1];
  var c0 = useMemo(function () {
    return BD.ctx(BD.state(ch.start), ch.sel);
  }, [ch]);
  var steps = useMemo(function () {
    return sol ? ch.steps(c0) : [];
  }, [sol, ch, c0]);
  var res = ch.checks.map(function (x) {
    return {
      ok: !!x.test(c),
      read: x.read(c),
      label: x.label
    };
  });
  var all = active && res.every(function (r) {
    return r.ok;
  });
  useEffect(function () {
    if (all && !fin) setFin(award(ch.id, peek));
  }, [all]);
  useEffect(function () {
    if (!active) {
      setFin(null);
    }
  }, [active]);
  var start = function start() {
    setPeek(false);
    setFin(null);
    onStart(ch);
  };
  var apply = function apply() {
    setPeek(true);
    setSol(true);
    onApply(ch, c0);
  };
  var nOk = res.filter(function (r) {
    return r.ok;
  }).length;
  return React.createElement("article", {
    className: "inset p-3 grid grid-cols-[minmax(0,1fr)] gap-2 content-start min-w-0",
    style: {
      borderColor: all ? 'var(--green)' : active ? 'var(--cyan)' : 'var(--line)'
    }
  }, React.createElement("div", {
    className: "flex flex-wrap items-baseline gap-2"
  }, React.createElement("h4", {
    className: "m-0 text-[14.5px] font-semibold flex-1",
    style: {
      minWidth: 160
    }
  }, React.createElement(Rx, {
    t: ch.title
  })), done ? React.createElement("span", {
    className: "mono text-[11.5px] g"
  }, done === 1 ? 'solved' : 'solved with the solution open') : null), React.createElement("p", {
    className: "m-0 text-[13px] leading-relaxed"
  }, React.createElement(Rx, {
    t: ch.story
  })), React.createElement("div", {
    className: "grid grid-cols-[minmax(0,1fr)] gap-1"
  }, React.createElement("div", {
    className: "lab c"
  }, active ? 'Checks · ' + nOk + ' of ' + res.length + ' met' : 'Checks'), res.map(function (r, i) {
    return React.createElement("div", {
      key: i,
      className: "flex gap-2 items-baseline text-[12.5px]"
    }, React.createElement("span", {
      className: active ? r.ok ? 'g' : 'r' : 'd',
      "aria-label": active ? r.ok ? 'met' : 'not met' : 'not started',
      style: {
        width: 14,
        flex: 'none'
      }
    }, active ? r.ok ? '✓' : '✗' : '·'), React.createElement("span", {
      className: "flex-1 min-w-0 break-words"
    }, React.createElement(Rx, {
      t: r.label
    })), active && React.createElement("span", {
      className: "mono d text-[11.5px] text-right break-words",
      style: {
        maxWidth: '45%'
      }
    }, r.read));
  }), !active && React.createElement("div", {
    className: "d text-[11.5px]"
  }, "Press \u201CStart\u201D to set the bench to the starting point and begin checking.")), React.createElement("div", {
    className: "flex flex-wrap items-center gap-2"
  }, React.createElement("button", {
    className: "btn on",
    style: D_BTN,
    onClick: start
  }, active ? 'Restart' : 'Start'), React.createElement("button", {
    className: "btn ".concat(hint ? 'on am' : ''),
    style: D_BTN,
    "aria-expanded": hint,
    onClick: function onClick() {
      return setHint(function (h) {
        return !h;
      });
    }
  }, "Hint"), React.createElement("button", {
    className: "btn ".concat(sol ? 'on am' : ''),
    style: D_BTN,
    "aria-expanded": sol,
    onClick: function onClick() {
      if (!sol) setPeek(true);
      setSol(!sol);
    }
  }, sol ? 'Hide worked solution' : 'Worked solution'), React.createElement("button", {
    className: "btn",
    style: D_BTN,
    onClick: apply
  }, "Apply the solution"), active && React.createElement("button", {
    className: "btn",
    style: D_BTN,
    onClick: onShow
  }, React.createElement("span", {
    className: "inline-flex items-center gap-1"
  }, React.createElement(Icon, {
    name: "ArrowUp",
    size: 13
  }), "Show the controls"))), hint && React.createElement("div", {
    className: "text-[12.5px] leading-relaxed",
    style: {
      borderLeft: '3px solid var(--amber)',
      paddingLeft: 8
    }
  }, React.createElement("span", {
    className: "a"
  }, "Hint. "), React.createElement(Rx, {
    t: ch.hint
  })), sol && React.createElement("div", {
    className: "inset p-2 grid grid-cols-[minmax(0,1fr)] gap-1",
    style: {
      borderColor: 'var(--green)'
    }
  }, React.createElement("div", {
    className: "lab g"
  }, "Worked solution (from the starting state)"), steps.map(function (w, i) {
    return React.createElement("div", {
      key: i,
      className: "mono text-[12.5px] leading-relaxed break-words",
      style: {
        whiteSpace: 'pre-wrap'
      }
    }, React.createElement("span", {
      className: "d"
    }, i + 1, ". "), React.createElement(Rx, {
      t: w
    }));
  })), all && React.createElement("div", {
    className: "text-[13px]",
    role: "status"
  }, React.createElement("span", {
    className: "g"
  }, "All checks met. "), fin && fin.note ? React.createElement("span", {
    className: "a"
  }, fin.note) : null));
}
export function BenchPracticeBox(_ref129) {
  var m = _ref129.m;
  var ids = BP.sec[m],
    _useState151 = useState('any'),
    _useState152 = _slicedToArray(_useState151, 2),
    tid = _useState152[0],
    setTid = _useState152[1],
    _useState153 = useState(dSeed),
    _useState154 = _slicedToArray(_useState153, 2),
    seed = _useState154[0],
    setSeed = _useState154[1];
  var pick = useMemo(function () {
    return tid !== 'any' ? tid : ids[Math.floor(DEP.rng(seed)() * ids.length)];
  }, [tid, seed]);
  var p = useMemo(function () {
    return BP.make(pick, seed);
  }, [pick, seed]);
  var _useState155 = useState(function () {
      return dGet('prac', {})[pick] || {
        n: 0,
        ok: 0
      };
    }),
    _useState156 = _slicedToArray(_useState155, 2),
    stat = _useState156[0],
    setStat = _useState156[1];
  useEffect(function () {
    setStat(dGet('prac', {})[pick] || {
      n: 0,
      ok: 0
    });
  }, [pick]);
  var rec = function rec(ok) {
    rvLog('B:' + pick, ok);
    var all = _objectSpread({}, dGet('prac', {})),
      s = all[pick] || {
        n: 0,
        ok: 0
      };
    all[pick] = {
      n: s.n + 1,
      ok: s.ok + (ok ? 1 : 0)
    };
    dSet('prac', all);
    setStat(all[pick]);
  };
  return React.createElement("div", {
    className: "inset p-3 grid grid-cols-[minmax(0,1fr)] gap-3",
    style: {
      borderColor: 'var(--amber)'
    }
  }, React.createElement("div", {
    className: "flex flex-wrap items-center gap-2"
  }, React.createElement("span", {
    className: "lab a"
  }, "Free practice \xB7 new random values each time"), React.createElement("label", {
    className: "flex items-center gap-1 text-[12px] ml-auto",
    style: {
      maxWidth: '100%'
    }
  }, React.createElement("span", {
    className: "d"
  }, "Problem type"), React.createElement("select", {
    value: tid,
    onChange: function onChange(e) {
      setTid(e.target.value);
      setSeed(dSeed());
    },
    style: _objectSpread(_objectSpread({}, F_INPUT), {}, {
      width: 'auto',
      maxWidth: '100%'
    }),
    "aria-label": "Problem type"
  }, React.createElement("option", {
    value: "any"
  }, "Any type"), ids.map(function (i) {
    return React.createElement("option", {
      key: i,
      value: i
    }, BP.T[i].name.replace(/_\{(\w+)\}/g, '$1'));
  })))), p && React.createElement(React.Fragment, null, React.createElement("div", {
    className: "flex flex-wrap items-baseline gap-2"
  }, React.createElement("span", {
    className: "text-[12.5px] c"
  }, React.createElement(Rx, {
    t: p.name
  })), React.createElement("span", {
    className: "mono d text-[11.5px] ml-auto"
  }, stat.n ? "".concat(stat.ok, " of ").concat(stat.n, " right on the first check") : 'no attempts yet')), React.createElement(PracticeProblem, {
    key: seed + pick,
    p: p,
    uid: 'bpq-' + m,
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
  })), React.createElement("div", {
    className: "d text-[11.5px] leading-relaxed"
  }, "Answers come from the same formulas as the bench. Values are random and simulated."));
}
export function BenchDepth(_ref130) {
  var m = _ref130.m,
    s = _ref130.s,
    set = _ref130.set,
    sel = _ref130.sel,
    setSel = _ref130.setSel,
    st = _ref130.st,
    setSt = _ref130.setSt,
    openFormula = _ref130.openFormula;
  var _useState157 = useState(false),
    _useState158 = _slicedToArray(_useState157, 2),
    open = _useState158[0],
    setOpen = _useState158[1],
    _useState159 = useState('scen'),
    _useState160 = _slicedToArray(_useState159, 2),
    tab = _useState160[0],
    setTab = _useState160[1],
    _useState161 = useState(''),
    _useState162 = _slicedToArray(_useState161, 2),
    loaded = _useState162[0],
    setLoaded = _useState162[1],
    _useState163 = useState(''),
    _useState164 = _slicedToArray(_useState163, 2),
    act = _useState164[0],
    setAct = _useState164[1],
    _useState165 = useState(0),
    _useState166 = _slicedToArray(_useState165, 2),
    setTick = _useState166[1];
  var S = BD.sec[m],
    c = useMemo(function () {
      return BD.ctx(s, sel);
    }, [s, sel]);
  var bc = dGet('bc', {}),
    bp = dGet('bp', {}),
    dsg = dGet('dsg', {}),
    mc = dGet('mc', {});
  var nChal = (S.chal || []).filter(function (x) {
      return bc[x.id];
    }).length,
    nTf = S.misc.filter(function (id) {
      return mc[id] === 1;
    }).length,
    nDs = S.design.filter(function (id) {
      return dsg[id];
    }).length;
  var show = function show() {
    if (!commsShow(m)) {
      var e = document.getElementById(m);
      if (e) e.scrollIntoView({
        behavior: 'smooth'
      });
    }
  };
  var loadScen = function loadScen(sc) {
    set(BD.state(sc.patch));
    setSel(sc.sel || 'mix');
    setLoaded(sc.id);
  };
  var startChal = function startChal(ch) {
    set(BD.state(ch.start));
    setSel(ch.sel || 'mix');
    setAct(ch.id);
  };
  var applyChal = function applyChal(ch, c0) {
    var sol = ch.solve(c0);
    set(_objectSpread(_objectSpread({}, BD.state(ch.start)), sol.patch));
    setSel(sol.sel !== undefined ? sol.sel : ch.sel || 'mix');
    setAct(ch.id);
  };
  var award = function award(id, peek) {
    var all = _objectSpread({}, dGet('bc', {})),
      prev = all[id];
    if (prev === 1) return {
      note: ''
    };
    if (!peek) {
      all[id] = 1;
      dSet('bc', all);
      setSt(function (x) {
        return _objectSpread(_objectSpread({}, x), {}, {
          xp: x.xp + 25
        });
      });
      setTick(function (t) {
        return t + 1;
      });
      return {
        note: '+25 XP'
      };
    }
    if (!prev) {
      all[id] = 2;
      dSet('bc', all);
      setTick(function (t) {
        return t + 1;
      });
    }
    return {
      note: 'The solution was open, so no XP this time. Restart and try it unaided to earn the XP.'
    };
  };
  var pracDone = function pracDone(pct) {
    var all = _objectSpread({}, dGet('bp', {})),
      prev = all[m],
      first = (prev === undefined || prev < 80) && pct >= 80;
    all[m] = Math.max(prev || 0, pct);
    dSet('bp', all);
    if (first) setSt(function (x) {
      return _objectSpread(_objectSpread({}, x), {}, {
        xp: x.xp + 20
      });
    });
    setTick(function (t) {
      return t + 1;
    });
    return first ? '+20 XP' : '';
  };
  return React.createElement("div", {
    className: "px-4 pb-4"
  }, React.createElement("div", {
    className: "inset",
    style: {
      borderColor: open ? 'var(--cyan)' : 'var(--line)'
    }
  }, React.createElement("button", {
    "aria-expanded": open,
    "aria-controls": 'bd-' + m,
    onClick: function onClick() {
      return setOpen(function (o) {
        return !o;
      });
    },
    className: "w-full text-left p-3 flex flex-wrap items-center gap-x-3 gap-y-1",
    style: {
      background: 'none',
      border: 0,
      color: 'inherit',
      cursor: 'pointer',
      font: 'inherit'
    }
  }, React.createElement("span", {
    className: "c"
  }, React.createElement(Icon, {
    name: open ? 'ChevronDown' : 'ChevronRight',
    size: 16
  })), React.createElement("span", {
    className: "font-semibold text-[14px] uppercase tracking-wider"
  }, "Go deeper"), React.createElement("span", {
    className: "d text-[12.5px] flex-1",
    style: {
      minWidth: 200
    }
  }, "Scenarios, live challenges, practice problems, a design problem, limits and true-or-false checks for this section."), React.createElement("span", {
    className: "mono d text-[11.5px]"
  }, (S.chal || []).length ? "challenges ".concat(nChal, "/").concat(S.chal.length) : '', bp[m] !== undefined ? " \xB7 practice best ".concat(bp[m], "%") : '', nDs ? ' · design done' : '', nTf ? " \xB7 T/F ".concat(nTf, "/").concat(S.misc.length) : '')), open && React.createElement("div", {
    id: 'bd-' + m,
    className: "px-3 pb-3 grid grid-cols-[minmax(0,1fr)] gap-3"
  }, React.createElement("div", {
    className: "flex flex-wrap gap-2",
    role: "group",
    "aria-label": "Depth tools"
  }, BD_TABS.map(function (_ref131) {
    var _ref132 = _slicedToArray(_ref131, 2),
      k = _ref132[0],
      l = _ref132[1];
    return React.createElement("button", {
      key: k,
      className: "btn ".concat(tab === k ? 'on cy' : ''),
      "aria-pressed": tab === k,
      style: D_BTN,
      onClick: function onClick() {
        return setTab(k);
      }
    }, l);
  })), tab === 'scen' && React.createElement("div", {
    className: "grid grid-cols-[minmax(0,1fr)] gap-3"
  }, React.createElement("p", {
    className: "m-0 d text-[12.5px] leading-relaxed max-w-3xl"
  }, "Each scenario sets every control on the bench to a case worth studying, then tells you what to look at. The numbers on the card are computed from the same models as the bench. Loading one replaces the current settings."), React.createElement("div", {
    className: "grid grid-cols-[minmax(0,1fr)] gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] items-start"
  }, S.scen.map(function (sc) {
    return React.createElement(ScenCard, {
      key: sc.id,
      sc: sc,
      loaded: loaded === sc.id,
      onLoad: function onLoad() {
        return loadScen(sc);
      },
      onShow: show
    });
  }))), tab === 'chal' && React.createElement("div", {
    className: "grid grid-cols-[minmax(0,1fr)] gap-3"
  }, React.createElement("p", {
    className: "m-0 d text-[12.5px] leading-relaxed max-w-3xl"
  }, "Each challenge sets the bench to a starting point and lists what must be true. Change the controls (or select a block) until every check turns green. The checks read the live bench, so the bench itself is the answer sheet. Solving one unaided earns 25 XP the first time; the worked solution and \u201CApply the solution\u201D show the method and count as help."), React.createElement("div", {
    className: "grid grid-cols-[minmax(0,1fr)] gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] items-start"
  }, S.chal.map(function (ch) {
    return React.createElement(ChalCard, {
      key: ch.id,
      ch: ch,
      c: c,
      active: act === ch.id,
      done: bc[ch.id],
      onStart: startChal,
      onApply: applyChal,
      onShow: show,
      award: award
    });
  }))), tab === 'prac' && React.createElement("div", {
    className: "grid grid-cols-[minmax(0,1fr)] gap-3"
  }, React.createElement(BenchPracticeBox, {
    m: m
  }), React.createElement(PracticeSet, {
    key: m,
    n: 5,
    pre: 'bp-' + m,
    gen: function gen(n, seed) {
      return BP.set(m, n, seed);
    },
    best: bp[m],
    onDone: pracDone,
    label: "Graded set \xB7 5 worked problems",
    hint: "Five different problem types from this section, random values each time. Reaching 80 % for the first time earns 20 XP."
  })), tab === 'dsg' && React.createElement(DesignHub, {
    pre: 'bd-' + m,
    ids: S.design,
    openFormula: openFormula
  }), tab === 'lim' && React.createElement(BenchLimits, {
    m: m
  }), tab === 'tf' && React.createElement("div", {
    className: "grid grid-cols-[minmax(0,1fr)] gap-3"
  }, React.createElement("p", {
    className: "m-0 d text-[12.5px] leading-relaxed max-w-3xl"
  }, "Statements that sound right and are not, or the other way round. Decide, then read why."), React.createElement("div", {
    className: "grid grid-cols-[minmax(0,1fr)] gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] items-start"
  }, S.misc.map(function (id) {
    return React.createElement(Misconception, {
      key: id,
      id: id
    });
  }))))));
}
