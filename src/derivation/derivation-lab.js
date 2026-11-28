// Module 18: derivation trainer and notes-review UI
// Recovered from CommsLab v34 (main script lines 55964-57851).
import * as React from 'react';
import { NR } from './notes-review.js';
import { DV, DVD, DVP, DV_TOP, dvPlain, dvSeed } from './derivation-data.js';
import { DG } from '../digital/digital-lab.js';
import { RvMcq } from '../review/spaced-review.js';
import { rvLog } from '../review/review-store.js';
import { Assump, Box, LSelect, LTabs } from '../labs/lab-ui.js';
import { F_INPUT } from '../reference/formula-data.js';
import { Mx } from '../ui/math-layout.js';
import { Icon } from '../ui/primitives.js';
import { useMemo, useRef, useState } from '../core/react-hooks.js';
import { _defineProperty, _objectSpread, _slicedToArray } from '../core/helpers.js';

export function DvTxt(_ref297) {
  var t = _ref297.t;
  var parts = String(t).split(/(_\{[^}]*\}|\^\{[^}]*\})/g);
  return React.createElement(React.Fragment, null, parts.map(function (p, i) {
    return p.startsWith('_{') ? React.createElement("sub", {
      key: i
    }, p.slice(2, -1)) : p.startsWith('^{') ? React.createElement("sup", {
      key: i
    }, p.slice(2, -1)) : React.createElement(React.Fragment, {
      key: i
    }, p);
  }));
}
export function DvBody(_ref298) {
  var s = _ref298.s;
  return React.createElement("div", {
    className: "min-w-0"
  }, React.createElement("div", {
    className: "text-[13px] leading-snug",
    style: {
      overflowWrap: 'anywhere'
    }
  }, React.createElement(DvTxt, {
    t: s.t
  })), React.createElement("div", {
    className: "mt-1 text-[14px] min-w-0",
    style: {
      overflowWrap: 'anywhere'
    }
  }, React.createElement(Mx, {
    t: s.f
  })));
}
export function DvHead(_ref299) {
  var item = _ref299.item;
  return React.createElement("div", {
    className: "grid gap-1.5 min-w-0"
  }, React.createElement("div", {
    className: "flex flex-wrap items-baseline gap-x-3 gap-y-1"
  }, React.createElement("h3", {
    className: "m-0 text-[15px] font-semibold"
  }, React.createElement(DvTxt, {
    t: item.title
  })), React.createElement("span", {
    className: "lab"
  }, item.topic)), React.createElement("p", {
    className: "m-0 text-[13px] leading-relaxed max-w-3xl d"
  }, React.createElement("span", {
    className: "lab mr-1"
  }, "Given"), React.createElement(DvTxt, {
    t: item.givens
  })), React.createElement("div", {
    className: "flex flex-wrap items-baseline gap-x-3 gap-y-1 text-[14px]"
  }, React.createElement("span", {
    className: "lab"
  }, "Result to reach"), React.createElement(Mx, {
    t: item.result
  })), React.createElement("p", {
    className: "m-0 text-[12px] d max-w-3xl"
  }, React.createElement(DvTxt, {
    t: item.source
  })));
}
export function DvOrder(_ref300) {
  var item = _ref300.item;
  var _useState489 = useState(dvSeed),
    _useState490 = _slicedToArray(_useState489, 2),
    seed = _useState490[0],
    setSeed = _useState490[1];
  var pool = useMemo(function () {
    return DV.pool(item, DG.rng(seed));
  }, [item, seed]);
  var all = useMemo(function () {
    var m = {};
    item.steps.concat(item.decoys).forEach(function (s) {
      m[s.id] = s;
    });
    return m;
  }, [item]);
  var nOrders = useMemo(function () {
    return DV.countOrders(item);
  }, [item]);
  var _useState491 = useState([]),
    _useState492 = _slicedToArray(_useState491, 2),
    picked = _useState492[0],
    setPicked = _useState492[1],
    _useState493 = useState(null),
    _useState494 = _slicedToArray(_useState493, 2),
    g = _useState494[0],
    setG = _useState494[1],
    _useState495 = useState(null),
    _useState496 = _slicedToArray(_useState495, 2),
    hint = _useState496[0],
    setHint = _useState496[1],
    _useState497 = useState(''),
    _useState498 = _slicedToArray(_useState497, 2),
    msg = _useState498[0],
    setMsg = _useState498[1],
    _useState499 = useState({
      s: 0,
      t: 0
    }),
    _useState500 = _slicedToArray(_useState499, 2),
    score = _useState500[0],
    setScore = _useState500[1];
  var counted = useRef(-1);
  var avail = pool.filter(function (id) {
    return picked.indexOf(id) < 0;
  });
  var edit = function edit(np, m) {
    setPicked(np);
    setG(null);
    setHint(null);
    setMsg(m || '');
  };
  var add = function add(id) {
    return edit(picked.concat(id), 'Added as step ' + (picked.length + 1) + '.');
  };
  var drop = function drop(i) {
    return edit(picked.filter(function (_, k) {
      return k !== i;
    }), 'Step ' + (i + 1) + ' removed; it is back in the list of available steps.');
  };
  var move = function move(i, d) {
    var j = i + d;
    if (j < 0 || j >= picked.length) return;
    var np = picked.slice(),
      t = np[i];
    np[i] = np[j];
    np[j] = t;
    edit(np, 'Moved to position ' + (j + 1) + '.');
  };
  var note = function note(r) {
    if (counted.current !== seed) {
      counted.current = seed;
      rvLog('N:do:' + item.id + ':nd', !!(r && r.valid));
      setScore(function (x) {
        return {
          s: x.s + (r && r.valid ? 1 : 0),
          t: x.t + 1
        };
      });
    }
  };
  var check = function check() {
    if (!picked.length) {
      setMsg('Add some steps first.');
      return;
    }
    var r = DV.grade(item, picked);
    setG(r);
    setHint(null);
    setMsg('');
    note(r);
  };
  var nextHint = function nextHint() {
    var nx = DV.model(item).find(function (id) {
      return picked.indexOf(id) < 0 && all[id].needs.every(function (n) {
        return picked.indexOf(n) >= 0;
      });
    });
    setG(null);
    if (nx) {
      setHint(nx);
      setMsg('A step that could come next is marked in the list of available steps.');
    } else {
      setHint(null);
      setMsg(picked.length >= item.steps.length ? 'Every step has been used; press Check.' : 'No further step is ready. Look at the order of the steps you have.');
    }
  };
  var reveal = function reveal() {
    var m = DV.model(item);
    note(null);
    setPicked(m);
    setG(DV.grade(item, m));
    setHint(null);
    setMsg('This is the textbook order. Other orders are also correct when steps do not depend on each other.');
  };
  var again = function again() {
    setSeed(dvSeed());
    edit([], 'New shuffle.');
  };
  var rows = g && g.rows.length === picked.length ? g.rows : null;
  var stColor = function stColor(s) {
    return s === 'ok' ? 'var(--green)' : s === 'decoy' ? 'var(--red)' : s ? 'var(--amber)' : 'var(--line)';
  };
  var early = function early(r) {
    var p = [];
    if (r.later.length) p.push('Needs ' + (r.later.length > 1 ? 'steps ' : 'step ') + r.later.map(function (n) {
      return picked.indexOf(n) + 1;
    }).join(', ') + ', which ' + (r.later.length > 1 ? 'come' : 'comes') + ' after it.');
    if (r.absent.length) p.push(r.absent.length === 1 ? 'Needs a step you have not added yet.' : 'Needs ' + r.absent.length + ' steps you have not added yet.');
    return p.join(' ');
  };
  var cnt = function cnt(k) {
    return rows ? rows.filter(function (r) {
      return r.status === k;
    }).length : 0;
  };
  return React.createElement("div", {
    className: "grid gap-3 grid-cols-[minmax(0,1fr)]"
  }, React.createElement(Box, {
    title: "Order the steps",
    right: React.createElement("span", {
      className: "d text-[12px]"
    }, "Right on the first check: ", score.s, " of ", score.t, " this visit")
  }, React.createElement("div", {
    className: "grid gap-3 grid-cols-[minmax(0,1fr)]"
  }, React.createElement("p", {
    className: "m-0 text-[13px] leading-relaxed max-w-3xl"
  }, "Build the derivation. This one has ", React.createElement("b", null, item.steps.length, " steps"), ". Add them in an order where every step has what it uses above it. Some cards are plausible but wrong; leave those out. Steps that do not depend on each other may swap."), React.createElement("div", {
    className: "grid gap-4 md:grid-cols-2 grid-cols-[minmax(0,1fr)]"
  }, React.createElement("section", {
    "aria-label": "Your derivation",
    className: "min-w-0 order-1 md:order-2 grid gap-2 content-start"
  }, React.createElement("div", {
    className: "lab"
  }, "Your derivation (", picked.length, " ", picked.length === 1 ? 'step' : 'steps', ")"), picked.length === 0 && React.createElement("div", {
    className: "inset p-3 text-[12.5px] d"
  }, "Nothing yet. Add steps from the list."), React.createElement("ol", {
    className: "m-0 p-0 grid gap-2 list-none",
    "data-picked": true
  }, picked.map(function (id, i) {
    var s = all[id],
      r = rows ? rows[i] : null;
    return React.createElement("li", {
      key: id,
      "data-row": i,
      "data-sid": id,
      className: "inset p-2 min-w-0",
      style: {
        borderColor: stColor(r && r.status),
        borderWidth: r ? 2 : 1
      }
    }, React.createElement("div", {
      className: "flex gap-2 min-w-0"
    }, React.createElement("span", {
      className: "mono text-[12px] d shrink-0",
      style: {
        minWidth: '1.4em'
      }
    }, i + 1, "."), React.createElement(DvBody, {
      s: s
    })), r && React.createElement("div", {
      className: "mt-1.5 text-[12.5px] leading-snug",
      style: {
        overflowWrap: 'anywhere'
      }
    }, r.status === 'ok' && React.createElement("span", {
      className: "g"
    }, "This step fits here."), r.status === 'early' && React.createElement("span", {
      className: "a"
    }, early(r)), r.status === 'decoy' && React.createElement("span", {
      className: "r"
    }, React.createElement(DvTxt, {
      t: s.why
    })), r.status === 'repeat' && React.createElement("span", {
      className: "a"
    }, "Already used above."), g.valid && r.status === 'ok' && React.createElement("span", {
      className: "d block mt-0.5"
    }, "Why: ", React.createElement(DvTxt, {
      t: s.why
    }))), React.createElement("div", {
      className: "flex flex-wrap gap-1.5 mt-1.5"
    }, React.createElement("button", {
      className: "btn",
      onClick: function onClick() {
        return move(i, -1);
      },
      disabled: i === 0,
      "aria-label": 'Move step ' + (i + 1) + ' up',
      title: "Move up"
    }, React.createElement(Icon, {
      name: "ChevronUp",
      size: 14
    })), React.createElement("button", {
      className: "btn",
      onClick: function onClick() {
        return move(i, 1);
      },
      disabled: i === picked.length - 1,
      "aria-label": 'Move step ' + (i + 1) + ' down',
      title: "Move down"
    }, React.createElement(Icon, {
      name: "ChevronDown",
      size: 14
    })), React.createElement("button", {
      className: "btn",
      onClick: function onClick() {
        return drop(i);
      },
      "aria-label": 'Remove step ' + (i + 1),
      title: "Remove"
    }, React.createElement(Icon, {
      name: "X",
      size: 14
    }))));
  }))), React.createElement("section", {
    "aria-label": "Available steps",
    className: "min-w-0 order-2 md:order-1 grid gap-2 content-start"
  }, React.createElement("div", {
    className: "lab"
  }, "Available steps (", avail.length, ")"), avail.length === 0 && React.createElement("div", {
    className: "inset p-3 text-[12.5px] d"
  }, "All cards are in your derivation."), React.createElement("ul", {
    className: "m-0 p-0 grid gap-2 list-none",
    "data-avail": true
  }, avail.map(function (id) {
    var s = all[id];
    return React.createElement("li", {
      key: id,
      "data-sid": id,
      className: "inset p-2 min-w-0",
      style: {
        borderColor: hint === id ? 'var(--cy, #38bdf8)' : 'var(--line)',
        borderWidth: hint === id ? 2 : 1
      }
    }, React.createElement(DvBody, {
      s: s
    }), React.createElement("div", {
      className: "flex flex-wrap items-center gap-2 mt-1.5"
    }, React.createElement("button", {
      className: "btn",
      "data-add": id,
      onClick: function onClick() {
        return add(id);
      },
      "aria-label": 'Add as step ' + (picked.length + 1) + ': ' + dvPlain(s.t)
    }, "Add"), hint === id && React.createElement("span", {
      className: "text-[12px]",
      style: {
        color: 'var(--cy, #38bdf8)'
      }
    }, "Could come next")));
  })))), React.createElement("div", {
    className: "flex flex-wrap gap-2"
  }, React.createElement("button", {
    className: "btn on",
    onClick: check
  }, "Check"), React.createElement("button", {
    className: "btn",
    onClick: nextHint
  }, "Hint"), React.createElement("button", {
    className: "btn",
    onClick: reveal
  }, "Show the textbook order"), React.createElement("button", {
    className: "btn",
    onClick: again
  }, "New shuffle"), picked.length > 0 && React.createElement("button", {
    className: "btn",
    onClick: function onClick() {
      return edit([], 'Cleared.');
    }
  }, "Clear")), React.createElement("div", {
    role: "status",
    className: "text-[13px] leading-snug min-w-0",
    "data-feedback": true
  }, msg && React.createElement("div", {
    className: "d"
  }, msg), g && g.valid && React.createElement("div", {
    className: "inset p-3 mt-1"
  }, React.createElement("div", {
    className: "g font-semibold"
  }, "Correct."), React.createElement("div", {
    className: "mt-1"
  }, "Every step has what it uses above it, and no wrong turn is in the list. ", nOrders === 1 ? 'This derivation has exactly one correct order.' : 'This derivation has ' + nOrders + ' correct orders, because steps that do not depend on each other can swap. Yours is one of them.'), React.createElement("div", {
    className: "mt-1.5 flex flex-wrap items-baseline gap-2"
  }, React.createElement("span", {
    className: "lab"
  }, "Result"), React.createElement(Mx, {
    t: item.result
  }))), g && !g.valid && React.createElement("div", {
    className: "inset p-3 mt-1"
  }, React.createElement("div", {
    className: "a font-semibold"
  }, g.ok, " of ", g.total, " steps fit where they are."), React.createElement("ul", {
    className: "m-0 mt-1 pl-4 grid gap-0.5"
  }, cnt('decoy') > 0 && React.createElement("li", null, cnt('decoy'), " ", cnt('decoy') === 1 ? 'card is a wrong turn' : 'cards are wrong turns', " (red). Read the reason and take ", cnt('decoy') === 1 ? 'it' : 'them', " out."), cnt('early') > 0 && React.createElement("li", null, cnt('early'), " ", cnt('early') === 1 ? 'step is' : 'steps are', " out of place (amber): ", cnt('early') === 1 ? 'it uses' : 'they use', " a result that is not established above ", cnt('early') === 1 ? 'it' : 'them', "."), cnt('repeat') > 0 && React.createElement("li", null, cnt('repeat'), " repeated ", cnt('repeat') === 1 ? 'step' : 'steps', "."), g.missing.length > 0 && React.createElement("li", null, g.missing.length, " ", g.missing.length === 1 ? 'step of the derivation is' : 'steps of the derivation are', " still missing.")))))));
}
export function DvReasons(_ref301) {
  var item = _ref301.item;
  var _useState501 = useState(dvSeed),
    _useState502 = _slicedToArray(_useState501, 2),
    seed = _useState502[0],
    setSeed = _useState502[1];
  var opts = useMemo(function () {
    return DV.reasonOptions(item, DG.rng(seed));
  }, [item, seed]);
  var _useState503 = useState({}),
    _useState504 = _slicedToArray(_useState503, 2),
    picks = _useState504[0],
    setPicks = _useState504[1],
    _useState505 = useState(null),
    _useState506 = _slicedToArray(_useState505, 2),
    g = _useState506[0],
    setG = _useState506[1],
    _useState507 = useState(false),
    _useState508 = _slicedToArray(_useState507, 2),
    show = _useState508[0],
    setShow = _useState508[1],
    _useState509 = useState({
      s: 0,
      t: 0
    }),
    _useState510 = _slicedToArray(_useState509, 2),
    score = _useState510[0],
    setScore = _useState510[1];
  var counted = useRef(-1);
  var whyOf = useMemo(function () {
    var m = {};
    item.steps.forEach(function (s) {
      m[s.id] = s.why;
    });
    return m;
  }, [item]);
  var done = item.steps.every(function (s) {
    return picks[s.id];
  });
  var check = function check() {
    var r = DV.gradeReasons(item, picks);
    setG(r);
    if (counted.current !== seed) {
      counted.current = seed;
      rvLog('N:do:' + item.id + ':rs', !!r.valid);
      setScore(function (x) {
        return {
          s: x.s + (r.valid ? 1 : 0),
          t: x.t + 1
        };
      });
    }
  };
  var reveal = function reveal() {
    if (counted.current !== seed) {
      counted.current = seed;
      rvLog('N:do:' + item.id + ':rs', false);
      setScore(function (x) {
        return {
          s: x.s,
          t: x.t + 1
        };
      });
    }
    setShow(true);
    setG(DV.gradeReasons(item, picks));
  };
  var again = function again() {
    setSeed(dvSeed());
    setPicks({});
    setG(null);
    setShow(false);
  };
  var rowOf = function rowOf(id) {
    return g ? g.rows.find(function (r) {
      return r.id === id;
    }) : null;
  };
  return React.createElement(Box, {
    title: "Match the reasons",
    right: React.createElement("span", {
      className: "d text-[12px]"
    }, "All right on the first check: ", score.s, " of ", score.t, " this visit")
  }, React.createElement("div", {
    className: "grid gap-3 grid-cols-[minmax(0,1fr)]"
  }, React.createElement("p", {
    className: "m-0 text-[13px] leading-relaxed max-w-3xl"
  }, "The steps are in the textbook order. For each one, choose the reason that justifies it. Each reason fits exactly one step."), React.createElement("ol", {
    className: "m-0 p-0 grid gap-2 list-none"
  }, item.steps.map(function (s, i) {
    var r = rowOf(s.id),
      id = 'dv-r-' + s.id,
      cur = picks[s.id] || '';
    return React.createElement("li", {
      key: s.id,
      "data-sid": s.id,
      className: "inset p-2 min-w-0",
      style: {
        borderColor: r ? r.ok ? 'var(--green)' : 'var(--red)' : 'var(--line)',
        borderWidth: r ? 2 : 1
      }
    }, React.createElement("div", {
      className: "flex gap-2 min-w-0"
    }, React.createElement("span", {
      className: "mono text-[12px] d shrink-0",
      style: {
        minWidth: '1.4em'
      }
    }, i + 1, "."), React.createElement(DvBody, {
      s: s
    })), React.createElement("div", {
      className: "mt-1.5"
    }, React.createElement("label", {
      htmlFor: id,
      className: "lab block mb-0.5"
    }, "Reason for step ", i + 1), React.createElement("select", {
      id: id,
      value: cur,
      onChange: function onChange(e) {
        setPicks(function (p) {
          return _objectSpread(_objectSpread({}, p), {}, _defineProperty({}, s.id, e.target.value));
        });
        setG(null);
      },
      className: "w-full text-[13px] px-1.5 py-1 rounded-sm",
      style: {
        background: '#0c0f12',
        color: 'var(--ink)',
        border: '1px solid var(--line)'
      }
    }, React.createElement("option", {
      value: ""
    }, "Choose a reason\u2026"), opts.map(function (o) {
      return React.createElement("option", {
        key: o.id,
        value: o.id
      }, dvPlain(o.why));
    })), cur && React.createElement("div", {
      className: "text-[12px] d mt-1 leading-snug",
      style: {
        overflowWrap: 'anywhere'
      }
    }, React.createElement(DvTxt, {
      t: whyOf[cur]
    })), r && React.createElement("div", {
      className: "text-[12.5px] mt-1",
      role: "status"
    }, r.ok ? React.createElement("span", {
      className: "g"
    }, "Right.") : React.createElement("span", {
      className: "r"
    }, "That reason belongs to another step.")), show && r && !r.ok && React.createElement("div", {
      className: "text-[12.5px] mt-0.5 g",
      style: {
        overflowWrap: 'anywhere'
      }
    }, "Reason: ", React.createElement(DvTxt, {
      t: s.why
    }))));
  })), React.createElement("div", {
    className: "flex flex-wrap gap-2"
  }, React.createElement("button", {
    className: "btn on",
    onClick: check,
    disabled: !done,
    "aria-disabled": !done
  }, "Check"), React.createElement("button", {
    className: "btn",
    onClick: reveal
  }, "Show the right reasons"), React.createElement("button", {
    className: "btn",
    onClick: again
  }, "New shuffle"), !done && React.createElement("span", {
    className: "d text-[12px] self-center"
  }, "Choose a reason for every step to check.")), React.createElement("div", {
    role: "status",
    className: "text-[13px]"
  }, g && g.valid && React.createElement("div", {
    className: "inset p-3 g font-semibold"
  }, "Correct: every step is paired with its own reason."), g && !g.valid && React.createElement("div", {
    className: "inset p-3 a"
  }, g.ok, " of ", g.total, " reasons are right. The ones in red are not."))));
}
export function DvUse(_ref302) {
  var item = _ref302.item;
  var counted = useRef(-1);
  var _useState511 = useState(0),
    _useState512 = _slicedToArray(_useState511, 2),
    n = _useState512[0],
    setN = _useState512[1],
    _useState513 = useState({}),
    _useState514 = _slicedToArray(_useState513, 2),
    vals = _useState514[0],
    setVals = _useState514[1],
    _useState515 = useState(null),
    _useState516 = _slicedToArray(_useState515, 2),
    res = _useState516[0],
    setRes = _useState516[1],
    _useState517 = useState(false),
    _useState518 = _slicedToArray(_useState517, 2),
    show = _useState518[0],
    setShow = _useState518[1],
    _useState519 = useState({
      s: 0,
      t: 0
    }),
    _useState520 = _slicedToArray(_useState519, 2),
    score = _useState520[0],
    setScore = _useState520[1];
  var P = useMemo(function () {
    return DVP.make(item.id, null, DG.rng(dvSeed()));
  }, [item.id, n]);
  var reset = function reset() {
    setVals({});
    setRes(null);
    setShow(false);
  };
  var next = function next() {
    setN(function (k) {
      return k + 1;
    });
    reset();
  };
  var check = function check() {
    var r = {};
    var allOk = true,
      any = true;
    P.fields.forEach(function (f) {
      var o = DVP.check(f, vals[f.id] || '');
      r[f.id] = o;
      if (o !== true) allOk = false;
      if (o === null) any = false;
    });
    setRes(r);
    if (any && counted.current !== n) {
      counted.current = n;
      rvLog('N:dv:' + P.id + ':' + P.variant, allOk);
      setScore(function (s) {
        return {
          s: s.s + (allOk ? 1 : 0),
          t: s.t + 1
        };
      });
    }
  };
  return React.createElement(Box, {
    title: "Use the result",
    right: React.createElement("span", {
      className: "d text-[12px]"
    }, "Solved first try: ", score.s, " of ", score.t, " this visit")
  }, React.createElement("div", {
    className: "grid gap-3 grid-cols-[minmax(0,1fr)]"
  }, React.createElement("div", {
    className: "flex flex-wrap items-baseline gap-x-3 gap-y-1 text-[14px]"
  }, React.createElement("span", {
    className: "lab"
  }, "Uses the result"), React.createElement(Mx, {
    t: item.result
  })), React.createElement("p", {
    className: "m-0 text-[13.5px] leading-relaxed max-w-3xl"
  }, React.createElement(DvTxt, {
    t: P.text
  })), React.createElement("div", {
    className: "grid gap-3 sm:grid-cols-2 grid-cols-[minmax(0,1fr)] max-w-3xl"
  }, P.fields.map(function (f) {
    var id = 'dv-u-' + f.id,
      st = res ? res[f.id] : undefined;
    return React.createElement("div", {
      key: f.id,
      className: "min-w-0"
    }, React.createElement("label", {
      htmlFor: id,
      className: "lab block mb-0.5"
    }, f.label, f.unit ? ' (' + f.unit + ')' : ''), React.createElement("input", {
      id: id,
      className: "mono",
      type: "text",
      inputMode: "decimal",
      autoComplete: "off",
      spellCheck: "false",
      value: vals[f.id] || '',
      "aria-invalid": st === false || st === null,
      style: _objectSpread(_objectSpread({}, F_INPUT), {}, {
        borderColor: st === true ? 'var(--green)' : st === false ? 'var(--red)' : st === null ? 'var(--amber)' : 'var(--line)'
      }),
      onChange: function onChange(e) {
        setVals(function (v) {
          return _objectSpread(_objectSpread({}, v), {}, _defineProperty({}, f.id, e.target.value));
        });
        if (res) setRes(null);
      },
      onKeyDown: function onKeyDown(e) {
        if (e.key === 'Enter') check();
      }
    }), React.createElement("div", {
      className: "text-[11.5px] mt-0.5",
      role: "status"
    }, st === true ? React.createElement("span", {
      className: "g"
    }, "Correct.") : st === false ? React.createElement("span", {
      className: "r"
    }, "Not correct", show ? '' : ' yet', ".") : st === null ? React.createElement("span", {
      className: "a"
    }, "Enter a number.") : React.createElement("span", {
      className: "d"
    }, f.log ? 'Within about 20 %.' : f.unit === 'dB' || f.unit === 'dBm' ? 'Within about 0.1 dB.' : f.unit === 'bits' ? 'A whole number.' : 'Within the tolerance (about 1 %).')));
  })), React.createElement("div", {
    className: "flex flex-wrap gap-2"
  }, React.createElement("button", {
    className: "btn on",
    onClick: check
  }, "Check"), React.createElement("button", {
    className: "btn",
    onClick: function onClick() {
      return setShow(function (s) {
        return !s;
      });
    },
    "aria-expanded": show
  }, show ? 'Hide' : 'Show', " solution"), React.createElement("button", {
    className: "btn",
    onClick: next
  }, "New problem")), show && React.createElement("div", {
    className: "inset p-3 min-w-0"
  }, React.createElement("div", {
    className: "lab mb-1"
  }, "Worked solution"), React.createElement("ol", {
    className: "m-0 pl-5 grid gap-1.5 text-[13px] leading-snug list-decimal"
  }, P.steps.map(function (t, i) {
    return React.createElement("li", {
      key: i,
      style: {
        overflowWrap: 'anywhere'
      }
    }, React.createElement(DvTxt, {
      t: t.replace(/-(?=\d)/g, '−')
    }));
  })), React.createElement("div", {
    className: "mt-2 mono text-[12.5px] g flex flex-wrap gap-x-5 gap-y-1",
    "data-answers": true,
    style: {
      overflowWrap: 'anywhere'
    }
  }, P.fields.map(function (f) {
    return React.createElement("span", {
      key: f.id
    }, f.label.split(' (')[0] + ' = ' + DVP.show(f) + (f.unit ? ' ' + f.unit : ''));
  }))), React.createElement("p", {
    className: "m-0 d text-[12px] max-w-3xl"
  }, "Simulated problem: random values from short lists of realistic numbers, so no answer is a measurement of a real system. Your first check on each problem is written into the Weak-spots review (Section 11).")));
}
export function DvModel(_ref303) {
  var item = _ref303.item;
  var nOrders = useMemo(function () {
    return DV.countOrders(item);
  }, [item]);
  var num = {};
  item.steps.forEach(function (s, i) {
    num[s.id] = i + 1;
  });
  return React.createElement(Box, {
    title: "The derivation"
  }, React.createElement("div", {
    className: "grid gap-3 grid-cols-[minmax(0,1fr)]"
  }, React.createElement("ol", {
    className: "m-0 p-0 grid gap-2 list-none"
  }, item.steps.map(function (s, i) {
    return React.createElement("li", {
      key: s.id,
      className: "inset p-2 min-w-0",
      "data-sid": s.id
    }, React.createElement("div", {
      className: "flex gap-2 min-w-0"
    }, React.createElement("span", {
      className: "mono text-[12px] d shrink-0",
      style: {
        minWidth: '1.4em'
      }
    }, i + 1, "."), React.createElement(DvBody, {
      s: s
    })), React.createElement("div", {
      className: "text-[12px] d mt-1.5 leading-snug",
      style: {
        overflowWrap: 'anywhere'
      }
    }, "Why: ", React.createElement(DvTxt, {
      t: s.why
    })), React.createElement("div", {
      className: "text-[12px] d mt-0.5"
    }, s.needs.length ? 'Uses ' + (s.needs.length > 1 ? 'steps ' : 'step ') + s.needs.map(function (n) {
      return num[n];
    }).join(', ') + '.' : 'Starting fact; uses no earlier step.'));
  })), React.createElement("p", {
    className: "m-0 text-[13px] leading-relaxed max-w-3xl d"
  }, nOrders === 1 ? 'Each step uses the one before it, so there is exactly one correct order.' : 'This is the textbook order. ' + nOrders + ' orders are correct in all, because steps that do not use each other can swap.'), React.createElement("div", null, React.createElement("div", {
    className: "lab mb-1"
  }, "Common wrong turns"), React.createElement("ul", {
    className: "m-0 p-0 grid gap-2 list-none"
  }, item.decoys.map(function (d) {
    return React.createElement("li", {
      key: d.id,
      className: "inset p-2 min-w-0"
    }, React.createElement(DvBody, {
      s: d
    }), React.createElement("div", {
      className: "text-[12.5px] r mt-1.5 leading-snug",
      style: {
        overflowWrap: 'anywhere'
      }
    }, React.createElement(DvTxt, {
      t: d.why
    })));
  })))));
}
export function DerivationLab() {
  var _useState521 = useState('thermal'),
    _useState522 = _slicedToArray(_useState521, 2),
    id = _useState522[0],
    setId = _useState522[1],
    _useState523 = useState('order'),
    _useState524 = _slicedToArray(_useState523, 2),
    tab = _useState524[0],
    setTab = _useState524[1];
  var item = DVD.find(function (d) {
    return d.id === id;
  }) || DVD[0];
  return React.createElement("div", {
    className: "p-3 md:p-4 min-w-0 grid gap-4 grid-cols-[minmax(0,1fr)]"
  }, React.createElement(LTabs, {
    tabs: DV_TOP,
    cur: tab,
    onChange: setTab,
    idp: "dv"
  }), React.createElement(Box, {
    title: "Derivation"
  }, React.createElement("div", {
    className: "grid gap-3 grid-cols-[minmax(0,1fr)]"
  }, React.createElement(LSelect, {
    id: "dv-pick",
    label: "Which derivation",
    value: id,
    options: DVD.map(function (d) {
      return [d.id, d.topic + ': ' + dvPlain(d.title)];
    }),
    onChange: setId
  }), React.createElement(DvHead, {
    item: item
  }))), React.createElement("div", {
    role: "tabpanel",
    id: "dv-p",
    "aria-labelledby": 'dv-t-' + tab,
    className: "min-w-0"
  }, tab === 'order' && React.createElement("div", {
    className: "grid gap-4 grid-cols-[minmax(0,1fr)]"
  }, React.createElement(DvOrder, {
    key: id,
    item: item
  }), React.createElement(NrDo, {
    key: id + 'o',
    item: item,
    kinds: ['nd', 'dc'],
    title: "Quick check on the steps"
  })), tab === 'reasons' && React.createElement("div", {
    className: "grid gap-4 grid-cols-[minmax(0,1fr)]"
  }, React.createElement(DvReasons, {
    key: id,
    item: item
  }), React.createElement(NrDo, {
    key: id + 'r',
    item: item,
    kinds: ['rs'],
    title: "Quick check on the reasons"
  })), tab === 'use' && React.createElement("div", {
    className: "grid gap-4 grid-cols-[minmax(0,1fr)]"
  }, React.createElement(DvUse, {
    key: id,
    item: item
  }), React.createElement(NrTf, {
    sec: "dv"
  }), React.createElement(NrFm, {
    sec: "dv"
  })), tab === 'model' && React.createElement(DvModel, {
    key: id,
    item: item
  })), React.createElement(Assump, {
    items: ['Each derivation is a standard textbook route to a standard result, written in this app’s own words. Where a book proves a result by another route, that route is not graded.', 'An order counts as correct when every step comes after the steps it directly uses. The count of correct orders is the number of such orders, found by counting every way to arrange the steps without breaking that rule.', 'The wrong-turn cards are plausible mistakes written by the author. They are not taken from any exam or textbook.', 'The “use the result” problems are simulated: random values from short lists of realistic numbers. Their answers were checked against separate routes (waveform integration, Bessel-function power, noise-power propagation, a scan of the standing wave, the handbook path-loss form).'],
    limits: ['Results hold only under the stated givens (matched load, white Gaussian noise, ideal receivers, free space, lossless line).', 'Carson’s rule is a rule of thumb. The first β + 1 sideband pairs hold about 97 % or more of the power; the exact bandwidth depends on how “significant” is defined.', 'Nine derivations only. There is no free-form entry and no grading of your own algebra.', 'Not yet recorded in the Weak-Spots Review, and not covered by the Section 16 answer checker.']
  }));
}
export function NrTf(_ref304) {
  var sec = _ref304.sec;
  var list = NR.TF.filter(function (x) {
      return x.sec === sec;
    }),
    pickNext = function pickNext(cur) {
      return list.length < 2 ? 0 : (cur + 1 + Math.floor(Math.random() * (list.length - 1))) % list.length;
    };
  var _useState525 = useState(function () {
      return Math.floor(Math.random() * list.length);
    }),
    _useState526 = _slicedToArray(_useState525, 2),
    i = _useState526[0],
    setI = _useState526[1],
    _useState527 = useState(0),
    _useState528 = _slicedToArray(_useState527, 2),
    n = _useState528[0],
    setN = _useState528[1],
    _useState529 = useState({
      s: 0,
      t: 0
    }),
    _useState530 = _slicedToArray(_useState529, 2),
    score = _useState530[0],
    setScore = _useState530[1];
  var q = list[i],
    mq = useMemo(function () {
      return NR.mcq('N:tf:' + q.id);
    }, [q.id]);
  return React.createElement(Box, {
    title: "True or false",
    right: React.createElement("span", {
      className: "d text-[12px]"
    }, "Right first time: ", score.s, " of ", score.t, " this visit")
  }, React.createElement(RvMcq, {
    key: i + ':' + n,
    q: mq,
    nextLabel: "Next statement",
    onResult: function onResult(ok) {
      rvLog('N:tf:' + q.id, ok);
      setScore(function (s) {
        return {
          s: s.s + (ok ? 1 : 0),
          t: s.t + 1
        };
      });
    },
    onNext: function onNext() {
      setI(pickNext(i));
      setN(function (k) {
        return k + 1;
      });
    },
    last: false
  }), React.createElement("p", {
    className: "m-0 mt-3 d text-[12px] max-w-3xl"
  }, "Short statements written for this app and checked against its formulas. Your first answer to each one is written into the Weak-spots review (Section 11)."));
}
export function NrFm(_ref305) {
  var sec = _ref305.sec;
  var list = NR.FM.filter(function (x) {
      return x.sec === sec;
    }),
    pickNext = function pickNext(cur) {
      return list.length < 2 ? 0 : (cur + 1 + Math.floor(Math.random() * (list.length - 1))) % list.length;
    };
  var _useState531 = useState(function () {
      return Math.floor(Math.random() * list.length);
    }),
    _useState532 = _slicedToArray(_useState531, 2),
    i = _useState532[0],
    setI = _useState532[1],
    _useState533 = useState(0),
    _useState534 = _slicedToArray(_useState533, 2),
    n = _useState534[0],
    setN = _useState534[1],
    _useState535 = useState({
      s: 0,
      t: 0
    }),
    _useState536 = _slicedToArray(_useState535, 2),
    score = _useState536[0],
    setScore = _useState536[1];
  var q = list[i],
    mq = useMemo(function () {
      return NR.mcq('N:fm:' + q.id);
    }, [q.id]);
  return React.createElement(Box, {
    title: "Find the mistake",
    right: React.createElement("span", {
      className: "d text-[12px]"
    }, "Right first time: ", score.s, " of ", score.t, " this visit")
  }, React.createElement(RvMcq, {
    key: i + ':' + n,
    q: mq,
    nextLabel: "Next worked solution",
    onResult: function onResult(ok) {
      rvLog('N:fm:' + q.id, ok);
      setScore(function (s) {
        return {
          s: s.s + (ok ? 1 : 0),
          t: s.t + 1
        };
      });
    },
    onNext: function onNext() {
      setI(pickNext(i));
      setN(function (k) {
        return k + 1;
      });
    },
    last: false
  }), React.createElement("p", {
    className: "m-0 mt-3 d text-[12px] max-w-3xl"
  }, "Short worked solutions written for this app, each with one wrong step or none. Your first answer to each one is written into the Weak-spots review (Section 11)."));
}
export function NrDo(_ref306) {
  var item = _ref306.item,
    kinds = _ref306.kinds,
    title = _ref306.title;
  var _useState537 = useState(function () {
      return Math.floor(Math.random() * 1e9) + 1;
    }),
    _useState538 = _slicedToArray(_useState537, 2),
    seed = _useState538[0],
    setSeed = _useState538[1],
    _useState539 = useState(0),
    _useState540 = _slicedToArray(_useState539, 2),
    n = _useState540[0],
    setN = _useState540[1],
    _useState541 = useState({
      s: 0,
      t: 0
    }),
    _useState542 = _slicedToArray(_useState541, 2),
    score = _useState542[0],
    setScore = _useState542[1];
  var ks = kinds.filter(function (k) {
      return NR.doMcq('N:do:' + item.id + ':' + k, 1);
    }),
    kind = ks.length ? ks[n % ks.length] : null;
  var key = kind ? 'N:do:' + item.id + ':' + kind : null,
    mq = useMemo(function () {
      return key ? NR.doMcq(key, seed) : null;
    }, [key, seed]);
  if (!mq) return null;
  return React.createElement(Box, {
    title: title,
    right: React.createElement("span", {
      className: "d text-[12px]"
    }, "Right first time: ", score.s, " of ", score.t, " this visit")
  }, React.createElement(RvMcq, {
    key: seed + ':' + n,
    q: mq,
    nextLabel: "Next question",
    onResult: function onResult(ok) {
      rvLog(key, ok);
      setScore(function (s) {
        return {
          s: s.s + (ok ? 1 : 0),
          t: s.t + 1
        };
      });
    },
    onNext: function onNext() {
      setSeed(Math.floor(Math.random() * 1e9) + 1);
      setN(function (k) {
        return k + 1;
      });
    },
    last: false
  }));
}
