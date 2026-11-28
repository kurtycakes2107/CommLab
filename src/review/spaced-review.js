// Module 11: weak-spots review UI
// Recovered from CommsLab v34 (main script lines 39081-40782).
import * as React from 'react';
import { NR } from '../derivation/notes-review.js';
import { rvCompKeys, rvDescribe, rvGenFor, rvMake, rvPack, rvPrac, rvStmtOf, rvUniverse } from './review-content.js';
import { RV, RV_SUBJ_ORDER, rvClip, rvExamMs, rvHash, rvLoad, rvLog, rvReset, rvSave, rvSetConf, rvSubjName, rvSubject, useRvStore } from './review-store.js';
import { MpDesign, MpMistake } from '../specialty/more-practice.js';
import { MiniTable, Note, RoGrid, useBoxW } from '../specialty/ui.js';
import { Box, ChallengePanel, Pill, Seg } from '../labs/lab-ui.js';
import { PackCtx, labLoad, labPoke, labSave } from '../labs/lab-content.js';
import { D_BTN, DesignProblem, PracticeProblem, dSeed } from '../practice/practice-ui.js';
import { CF_Q, DEP, MISC } from '../practice/problem-data.js';
import { Rx } from '../reference/formulas.js';
import { F_INPUT } from '../reference/formula-data.js';
import { GL } from '../learn/glossary-data.js';
import { COMPS, Sub, poolAll } from '../learn/course-content.js';
import { Icon, Readout } from '../ui/primitives.js';
import { useEffect, useMemo, useState } from '../core/react-hooks.js';
import { _objectSpread, _slicedToArray, _toConsumableArray } from '../core/helpers.js';

export function RvNotes(_ref215) {
  var items = _ref215.items,
    limits = _ref215.limits;
  return React.createElement(Box, {
    title: "How the schedule works"
  }, React.createElement("div", {
    className: "grid gap-3 md:grid-cols-2 grid-cols-[minmax(0,1fr)]"
  }, React.createElement("div", null, React.createElement("div", {
    className: "lab mb-1"
  }, "Rules"), React.createElement("ul", {
    className: "m-0 pl-4 grid gap-1 text-[12.5px] leading-snug d"
  }, items.map(function (a, i) {
    return React.createElement("li", {
      key: i
    }, a);
  }))), React.createElement("div", null, React.createElement("div", {
    className: "lab mb-1"
  }, "Limits"), React.createElement("ul", {
    className: "m-0 pl-4 grid gap-1 text-[12.5px] leading-snug d"
  }, limits.map(function (a, i) {
    return React.createElement("li", {
      key: i
    }, a);
  })))));
}
export function RvSkillList(_ref216) {
  var rows = _ref216.rows,
    now = _ref216.now,
    start = _ref216.start;
  var _useBoxW7 = useBoxW(),
    _useBoxW8 = _slicedToArray(_useBoxW7, 2),
    ref = _useBoxW8[0],
    w = _useBoxW8[1],
    narrow = w > 0 && w < 560;
  var nm = function nm(d) {
    return d.name.replace(/[_^{}]/g, '');
  };
  return React.createElement("div", {
    ref: ref,
    className: "min-w-0"
  }, narrow ? React.createElement("ul", {
    className: "m-0 p-0 list-none grid gap-2"
  }, rows.map(function (_ref217) {
    var k = _ref217.k,
      r = _ref217.r;
    var d = rvDescribe(k, r);
    return React.createElement("li", {
      key: k,
      className: "inset p-2 grid gap-1 text-[13px]"
    }, React.createElement("div", {
      className: "font-semibold"
    }, React.createElement(Rx, {
      t: d.name
    })), React.createElement("div", {
      className: "d text-[12px]"
    }, d.where), React.createElement("div", {
      className: "mono text-[12px]"
    }, React.createElement("span", {
      className: RV.weak(r) ? 'r' : 'g'
    }, Math.round(RV.acc(r) * 100), " % recent"), React.createElement("span", {
      className: "d"
    }, " \xB7 ", r.ok, "/", r.n, " right \xB7 box ", r.box, " \xB7 next review ", RV.when(r.due, now))), React.createElement("button", {
      className: "btn justify-self-start",
      onClick: function onClick() {
        return start([k]);
      },
      "aria-label": 'Practice ' + nm(d)
    }, "Practice"));
  })) : React.createElement(MiniTable, {
    minW: 640,
    cols: ['Skill', 'Where', 'Tries', 'Recent', 'Box', 'Next review', ''],
    rows: rows.map(function (_ref218) {
      var k = _ref218.k,
        r = _ref218.r;
      var d = rvDescribe(k, r);
      return [React.createElement("span", {
        className: "font-sans"
      }, React.createElement(Rx, {
        t: d.name
      })), React.createElement("span", {
        className: "d"
      }, d.where), r.ok + '/' + r.n, React.createElement("span", {
        className: RV.weak(r) ? 'r' : 'g'
      }, Math.round(RV.acc(r) * 100), " %"), String(r.box), RV.when(r.due, now), React.createElement("button", {
        className: "btn",
        onClick: function onClick() {
          return start([k]);
        },
        "aria-label": 'Practice ' + nm(d)
      }, "Practice")];
    })
  }));
}
export var RV_SIZES = [5, 8, 12];
export var rvLabUp = function rvLabUp(pk) {
  return function (f) {
    var n = f(labLoad(pk.key));
    labSave(n, pk.key);
    labPoke(pk.key);
  };
};
export function rvMcqFor(k, seed) {
  var t = k[0],
    id = k.slice(2);
  try {
    if (t === 'L') {
      var pool = poolAll().filter(function (q) {
        return q.lesson === id;
      });
      if (!pool.length) return null;
      var q = pool[seed % pool.length];
      return {
        stem: q.q,
        o: q.choices,
        a: q.ans,
        why: q.sol,
        fmt: 'sub'
      };
    }
    if (t === 'G') {
      var e = GL.find(function (x) {
        return x.t === id;
      });
      if (!e) return null;
      var _q2 = DEP.gdrill(e.s, GL.length, seed).find(function (x) {
        return x.t === id;
      });
      return _q2 ? {
        stem: _q2.stem,
        o: _q2.o,
        a: _q2.a,
        why: _q2.why,
        fmt: 'rx',
        lead: 'Which term is this?'
      } : null;
    }
    if (t === 'X') {
      var _q3 = CF_Q.find(function (x) {
        return rvHash(x.q) === id;
      });
      if (!_q3) return null;
      var R = DEP.rng(seed >>> 0),
        o = _q3.o.map(function (x, i) {
          return {
            x: x,
            c: i === _q3.a
          };
        });
      for (var i = o.length - 1; i > 0; i--) {
        var j = Math.floor(R() * (i + 1));
        var _ref219 = [o[j], o[i]];
        o[i] = _ref219[0];
        o[j] = _ref219[1];
      }
      return {
        stem: _q3.q,
        o: o.map(function (v) {
          return v.x;
        }),
        a: o.findIndex(function (v) {
          return v.c;
        }),
        why: _q3.why,
        fmt: 'rx'
      };
    }
    if (t === 'M') {
      var m = MISC[id];
      if (!m) return null;
      return {
        stem: m.s,
        o: ['True', 'False'],
        a: m.t ? 0 : 1,
        why: 'The statement is ' + (m.t ? 'true' : 'false') + '. ' + m.e,
        fmt: 'rx',
        lead: 'True or false?'
      };
    }
    if (t === 'N') return NR.mcq(k, seed);
    if (t === 'S') {
      var _q4 = rvStmtOf(k);
      if (!_q4) return null;
      return {
        stem: _q4.s.s,
        o: ['True', 'False'],
        a: _q4.s.t ? 0 : 1,
        why: 'The statement is ' + (_q4.s.t ? 'true' : 'false') + '. ' + _q4.s.e,
        fmt: 'rx',
        lead: 'True or false?'
      };
    }
  } catch (e) {}
  return null;
}
export function RvPractice(_ref220) {
  var k = _ref220.k,
    seed = _ref220.seed,
    onResult = _ref220.onResult,
    onNext = _ref220.onNext,
    last = _ref220.last;
  var p = useMemo(function () {
    return rvMake(k, seed);
  }, [k, seed]);
  if (!p) return React.createElement("div", {
    className: "inset p-2 d text-[12.5px]"
  }, "No problem could be built for this skill. Use Skip.");
  return React.createElement(PracticeProblem, {
    key: seed,
    noFig: true,
    p: p,
    uid: "rv-prob",
    onResolved: function onResolved(ok) {
      rvLog(k, ok);
      if (k[0] !== 'N') rvPrac(k, ok);
      onResult(ok);
    },
    nextLabel: last ? 'Finish review' : 'Next skill',
    onNext: onNext
  });
}
export function RvChallenge(_ref221) {
  var k = _ref221.k,
    r = _ref221.r,
    onResult = _ref221.onResult,
    onNext = _ref221.onNext,
    last = _ref221.last;
  var m = r.meta || {},
    pk = rvPack(m.pack),
    _useState245 = useState(null),
    _useState246 = _slicedToArray(_useState245, 2),
    res = _useState246[0],
    setRes = _useState246[1],
    fixedKind = k[0] === 'I';
  var gen = useMemo(function () {
    return fixedKind ? null : rvGenFor(pk, m.sim, m.id);
  }, [k]);
  var fixed = useMemo(function () {
    if (!fixedKind) return null;
    var ind = pk.ind.find(function (x) {
      return x.id === m.ind;
    });
    return ind ? ind.challenge() : null;
  }, [k]);
  var up = useMemo(function () {
    return rvLabUp(pk);
  }, [k]);
  return React.createElement(PackCtx.Provider, {
    value: pk
  }, fixedKind && React.createElement("div", {
    className: "d text-[12px] mb-2 leading-snug"
  }, "This brief has one fixed problem, so a pass partly shows that you remember it."), React.createElement(ChallengePanel, {
    gen: gen || undefined,
    fixed: fixed || undefined,
    simId: m.sim,
    indId: m.ind,
    idp: "rv",
    store: labLoad(pk.key),
    up: up,
    onSettle: function onSettle(ok) {
      setRes(ok);
      onResult(ok);
    }
  }), res !== null && React.createElement("div", {
    className: "mt-3 flex flex-wrap items-center gap-2",
    role: "status"
  }, React.createElement("span", {
    className: "text-[13px] ".concat(res ? 'g' : 'a')
  }, res ? 'Right on the first check.' : 'Counted as missed. You can still work it through here.'), React.createElement("button", {
    className: "btn on cy",
    onClick: onNext
  }, last ? 'Finish review' : 'Next skill')));
}
export function RvMistake(_ref222) {
  var k = _ref222.k,
    r = _ref222.r,
    onResult = _ref222.onResult,
    onNext = _ref222.onNext,
    last = _ref222.last;
  var m = r.meta || {},
    pk = rvPack(m.pack),
    _useState247 = useState(null),
    _useState248 = _slicedToArray(_useState247, 2),
    res = _useState248[0],
    setRes = _useState248[1];
  var gen = useMemo(function () {
    return rvGenFor(pk, m.sim, m.id);
  }, [k]);
  return React.createElement(PackCtx.Provider, {
    value: pk
  }, React.createElement(MpMistake, {
    simId: m.sim,
    gen: gen,
    idp: "rv",
    onSettle: function onSettle(ok) {
      setRes(ok);
      onResult(ok);
    }
  }), res !== null && React.createElement("div", {
    className: "mt-3 flex flex-wrap items-center gap-2",
    role: "status"
  }, React.createElement("span", {
    className: "text-[13px] ".concat(res ? 'g' : 'a')
  }, res ? 'Right on the first check.' : 'Counted as missed.'), React.createElement("button", {
    className: "btn on cy",
    onClick: onNext
  }, last ? 'Finish review' : 'Next skill')));
}
export function RvLabDesign(_ref223) {
  var k = _ref223.k,
    r = _ref223.r,
    onResult = _ref223.onResult,
    onNext = _ref223.onNext,
    last = _ref223.last;
  var m = r.meta || {},
    pk = rvPack(m.pack),
    _useState249 = useState(null),
    _useState250 = _slicedToArray(_useState249, 2),
    fin = _useState250[0],
    setFin = _useState250[1];
  return React.createElement(PackCtx.Provider, {
    value: pk
  }, React.createElement(MpDesign, {
    simId: m.sim,
    pre: "rv",
    onSaved: function onSaved(pct) {
      setFin(pct);
      onResult(pct >= 80);
    }
  }), fin !== null && React.createElement("div", {
    className: "mt-3 flex flex-wrap items-center gap-2",
    role: "status"
  }, React.createElement("span", {
    className: "text-[13px] ".concat(fin >= 80 ? 'g' : 'a')
  }, fin >= 80 ? 'Counted as right: 80 % or more of the steps were right on the first check.' : 'Counted as missed: fewer than 80 % of the steps were right on the first check.'), React.createElement("button", {
    className: "btn on cy",
    onClick: onNext
  }, last ? 'Finish review' : 'Next skill')));
}
export function RvMcq(_ref224) {
  var q = _ref224.q,
    onResult = _ref224.onResult,
    onNext = _ref224.onNext,
    last = _ref224.last,
    nextLabel = _ref224.nextLabel;
  var _useState251 = useState(null),
    _useState252 = _slicedToArray(_useState251, 2),
    pick = _useState252[0],
    setPick = _useState252[1],
    R = q.fmt === 'sub' ? Sub : Rx;
  var choose = function choose(i) {
    if (pick !== null) return;
    setPick(i);
    onResult(i === q.a);
  };
  return React.createElement("div", {
    className: "grid gap-3 grid-cols-[minmax(0,1fr)] max-w-3xl"
  }, React.createElement("div", {
    className: "text-[14px] leading-snug",
    style: {
      whiteSpace: 'pre-line'
    }
  }, q.lead && React.createElement("span", {
    className: "d"
  }, q.lead, " "), React.createElement(R, {
    t: q.stem
  })), React.createElement("div", {
    className: "grid gap-2 grid-cols-[minmax(0,1fr)]"
  }, q.o.map(function (t, i) {
    var dn = pick !== null,
      good = i === q.a,
      bad = dn && i === pick && !good;
    return React.createElement("button", {
      key: i,
      disabled: dn,
      onClick: function onClick() {
        return choose(i);
      },
      className: "btn text-left",
      style: _objectSpread(_objectSpread({}, D_BTN), {}, {
        fontSize: 13.5,
        padding: '8px 10px',
        borderColor: dn && good ? 'var(--green)' : bad ? 'var(--red)' : 'var(--line)',
        opacity: dn && !good && !bad ? .6 : 1
      })
    }, React.createElement(R, {
      t: t
    }));
  })), pick !== null && React.createElement("div", {
    className: "grid gap-2",
    role: "status"
  }, React.createElement("div", {
    className: "text-[13px] leading-relaxed"
  }, React.createElement("span", {
    className: pick === q.a ? 'g' : 'r'
  }, pick === q.a ? 'Correct. ' : 'Not quite. '), React.createElement(R, {
    t: q.why || ''
  })), React.createElement("button", {
    className: "btn on cy justify-self-start",
    onClick: onNext
  }, last ? 'Finish review' : nextLabel || 'Next skill')));
}
export function RvMcqItem(_ref225) {
  var k = _ref225.k,
    seed = _ref225.seed,
    _onResult = _ref225.onResult,
    onNext = _ref225.onNext,
    last = _ref225.last;
  var q = useMemo(function () {
    return rvMcqFor(k, seed);
  }, [k, seed]);
  if (!q) return React.createElement("div", {
    className: "inset p-2 d text-[12.5px]"
  }, "No question could be built for this skill. Use Skip.");
  return React.createElement(RvMcq, {
    q: q,
    onResult: function onResult(ok) {
      rvLog(k, ok);
      _onResult(ok);
    },
    onNext: onNext,
    last: last
  });
}
export function RvDesign(_ref226) {
  var k = _ref226.k,
    onResult = _ref226.onResult,
    onNext = _ref226.onNext,
    last = _ref226.last;
  var dd = DEP.design.find(function (x) {
      return x.id === k.slice(2);
    }),
    _useState253 = useState(null),
    _useState254 = _slicedToArray(_useState253, 2),
    fin = _useState254[0],
    setFin = _useState254[1];
  if (!dd) return React.createElement("div", {
    className: "inset p-2 d text-[12.5px]"
  }, "This design problem is no longer available. Use Skip.");
  return React.createElement("div", {
    className: "grid gap-3 grid-cols-[minmax(0,1fr)]"
  }, React.createElement(DesignProblem, {
    d: dd,
    pre: "rv",
    onSaved: function onSaved(pct) {
      setFin(pct);
      onResult(pct >= 80);
    }
  }), fin !== null && React.createElement("div", {
    className: "flex flex-wrap items-center gap-2",
    role: "status"
  }, React.createElement("span", {
    className: "text-[13px] ".concat(fin >= 80 ? 'g' : 'a')
  }, fin >= 80 ? 'Counted as right: 80 % or more of the steps were right on the first check.' : 'Counted as missed: fewer than 80 % of the steps were right on the first check.'), React.createElement("button", {
    className: "btn on cy",
    onClick: onNext
  }, last ? 'Finish review' : 'Next skill')));
}
export var RV_CONF = [['g', 'Guessing'], ['u', 'Not sure'], ['s', 'Sure']];
export function RvConf(_ref227) {
  var value = _ref227.value,
    locked = _ref227.locked,
    onChange = _ref227.onChange;
  return React.createElement("div", {
    className: "flex flex-wrap items-center gap-2 mb-3",
    role: "group",
    "aria-label": "How sure are you before you answer?"
  }, React.createElement("span", {
    className: "lab"
  }, "How sure are you? (optional)"), RV_CONF.map(function (_ref228) {
    var _ref229 = _slicedToArray(_ref228, 2),
      v = _ref229[0],
      l = _ref229[1];
    return React.createElement("button", {
      key: v,
      type: "button",
      disabled: locked,
      "aria-pressed": value === v,
      onClick: function onClick() {
        return onChange(value === v ? null : v);
      },
      className: "btn ".concat(value === v ? 'on cy' : ''),
      style: locked && value !== v ? {
        opacity: .5
      } : undefined
    }, l);
  }));
}
export function RvRun(_ref230) {
  var run = _ref230.run,
    setRun = _ref230.setRun,
    items = _ref230.items,
    onExit = _ref230.onExit;
  useEffect(function () {
    rvSetConf(run.conf);
    return function () {
      rvSetConf(null);
    };
  }, [run.conf, run.i]);
  var k = run.keys[run.i],
    r = items[k],
    d = r && rvDescribe(k, r),
    N = run.keys.length,
    last = run.i + 1 >= N;
  var result = function result(ok) {
    return setRun(function (x) {
      if (!x) return x;
      if (x.res[x.i] !== undefined) return x;
      var res = _toConsumableArray(x.res),
        cf = _toConsumableArray(x.cf || []);
      res[x.i] = ok;
      cf[x.i] = x.conf || null;
      return _objectSpread(_objectSpread({}, x), {}, {
        res: res,
        cf: cf
      });
    });
  };
  var adv = function adv() {
    return setRun(function (x) {
      return x.i + 1 >= x.keys.length ? _objectSpread(_objectSpread({}, x), {}, {
        fin: true,
        conf: null
      }) : _objectSpread(_objectSpread({}, x), {}, {
        i: x.i + 1,
        seed: dSeed(),
        conf: null
      });
    });
  };
  if (run.fin) {
    var now = Date.now(),
      right = run.res.filter(Boolean).length,
      done = run.res.filter(function (v) {
        return v !== undefined;
      }).length;
    return React.createElement(Box, {
      title: "Review finished",
      right: React.createElement("button", {
        className: "btn",
        onClick: onExit
      }, "Back to review home")
    }, React.createElement("div", {
      className: "text-[14px]",
      role: "status"
    }, React.createElement("span", {
      className: done && right / done >= 0.8 ? 'g' : 'a'
    }, right, " of ", done, " right on the first check."), done < N && React.createElement("span", {
      className: "d"
    }, " ", N - done, " skipped.")), function () {
      var cs = ['s', 'u', 'g'].map(function (c) {
        var idx = run.res.map(function (v, i) {
          return {
            v: v,
            c: (run.cf || [])[i]
          };
        }).filter(function (x) {
          return x.v !== undefined && x.c === c;
        });
        return {
          c: c,
          n: idx.length,
          ok: idx.filter(function (x) {
            return x.v;
          }).length
        };
      }).filter(function (x) {
        return x.n;
      });
      return cs.length ? React.createElement("div", {
        className: "text-[12.5px] mt-2 d",
        role: "status"
      }, cs.map(function (x) {
        return {
          s: 'Sure',
          u: 'Not sure',
          g: 'Guessing'
        }[x.c] + ': ' + x.ok + ' of ' + x.n + ' right';
      }).join(' · ')) : null;
    }(), React.createElement("ul", {
      className: "m-0 mt-3 pl-0 list-none grid grid-cols-[minmax(0,1fr)] gap-1 text-[13px]"
    }, run.keys.map(function (kk, i) {
      var dd = items[kk] && rvDescribe(kk, items[kk]),
        rr = items[kk],
        v = run.res[i],
        c = (run.cf || [])[i];
      return React.createElement("li", {
        key: kk,
        className: "flex flex-wrap gap-x-2"
      }, React.createElement("span", {
        className: v === undefined ? 'd' : v ? 'g' : 'r',
        "aria-label": v === undefined ? 'skipped' : v ? 'right' : 'missed'
      }, v === undefined ? '–' : v ? '✓' : '✗'), React.createElement("span", {
        className: "min-w-0"
      }, React.createElement(Rx, {
        t: dd ? dd.name : kk
      })), c && v !== undefined && React.createElement("span", {
        className: "d text-[12px]"
      }, "(", {
        g: 'guessed',
        u: 'not sure',
        s: 'sure'
      }[c], c === 's' && !v ? ', wrong' : '', ")"), rr && v !== undefined && React.createElement("span", {
        className: "d mono text-[12px]"
      }, "next review ", RV.when(rr.due, now)));
    })), React.createElement("p", {
      className: "d text-[12px] mt-3 mb-0 leading-snug"
    }, "A skill you got right moves up a box and comes back later. A right answer you marked as a guess does not move it up: it comes back tomorrow. A missed skill returns in 10 minutes and again in the next review."));
  }
  if (!r || !d) return React.createElement(Box, {
    title: "Review",
    right: React.createElement("button", {
      className: "btn",
      onClick: onExit
    }, "Stop")
  }, React.createElement("div", {
    className: "d text-[13px]"
  }, "This skill is no longer available."), React.createElement("button", {
    className: "btn mt-2",
    onClick: adv
  }, "Continue"));
  return React.createElement(Box, {
    title: "Review \xB7 skill ".concat(run.i + 1, " of ").concat(N),
    right: React.createElement(React.Fragment, null, React.createElement("button", {
      className: "btn",
      onClick: adv
    }, "Skip"), React.createElement("button", {
      className: "btn",
      onClick: onExit
    }, "Stop review"))
  }, React.createElement("div", {
    className: "h-1.5 rounded-sm mb-3",
    style: {
      background: 'var(--line)'
    },
    role: "progressbar",
    "aria-valuemin": 0,
    "aria-valuemax": N,
    "aria-valuenow": run.i,
    "aria-label": "Review progress"
  }, React.createElement("div", {
    className: "h-full rounded-sm",
    style: {
      width: run.i / N * 100 + '%',
      background: 'var(--green)'
    }
  })), React.createElement("div", {
    className: "flex flex-wrap items-center gap-2 mb-3"
  }, React.createElement(Pill, {
    color: d.tone
  }, d.src.toUpperCase()), React.createElement("span", {
    className: "text-[14px] font-semibold"
  }, React.createElement(Rx, {
    t: d.name
  })), React.createElement("span", {
    className: "d text-[12px] mono"
  }, d.where, " \xB7 box ", r.box, " of ", RV.BOX.length - 1, " \xB7 ", Math.round(RV.acc(r) * 100), " % recent")), React.createElement(RvConf, {
    value: run.conf || null,
    locked: run.res[run.i] !== undefined,
    onChange: function onChange(c) {
      return setRun(function (x) {
        return x && x.res[x.i] === undefined ? _objectSpread(_objectSpread({}, x), {}, {
          conf: c
        }) : x;
      });
    }
  }), k[0] === 'C' || k[0] === 'I' ? React.createElement(RvChallenge, {
    key: run.i + ':' + run.seed,
    k: k,
    r: r,
    onResult: result,
    onNext: adv,
    last: last
  }) : k[0] === 'D' ? React.createElement(RvDesign, {
    key: run.i + ':' + run.seed,
    k: k,
    onResult: result,
    onNext: adv,
    last: last
  }) : k[0] === 'K' ? React.createElement(RvMistake, {
    key: run.i + ':' + run.seed,
    k: k,
    r: r,
    onResult: result,
    onNext: adv,
    last: last
  }) : k[0] === 'U' ? React.createElement(RvLabDesign, {
    key: run.i + ':' + run.seed,
    k: k,
    r: r,
    onResult: result,
    onNext: adv,
    last: last
  }) : 'LGXMS'.includes(k[0]) || NR.isMcq(k) ? React.createElement(RvMcqItem, {
    key: run.i + ':' + run.seed,
    k: k,
    seed: run.seed,
    onResult: result,
    onNext: adv,
    last: last
  }) : React.createElement(RvPractice, {
    key: run.i + ':' + run.seed,
    k: k,
    seed: run.seed,
    onResult: result,
    onNext: adv,
    last: last
  }));
}
export function RvTransfer() {
  var s = useRvStore(),
    _useState255 = useState(''),
    _useState256 = _slicedToArray(_useState255, 2),
    code = _useState256[0],
    setCode = _useState256[1],
    _useState257 = useState(null),
    _useState258 = _slicedToArray(_useState257, 2),
    msg = _useState258[0],
    setMsg = _useState258[1],
    _useState259 = useState(false),
    _useState260 = _slicedToArray(_useState259, 2),
    open = _useState260[0],
    setOpen = _useState260[1];
  var text = open ? JSON.stringify(RV.pack(s)) : '';
  var copy = function copy() {
    var p = null;
    try {
      p = navigator.clipboard && navigator.clipboard.writeText(text);
    } catch (e) {}
    if (p && p.then) p.then(function () {
      return setMsg({
        ok: true,
        t: 'Copied to the clipboard.'
      });
    }, function () {
      return setMsg({
        ok: false,
        t: 'Copying was blocked here. Select the code and copy it by hand.'
      });
    });else setMsg({
      ok: false,
      t: 'Copying is not available here. Select the code and copy it by hand.'
    });
  };
  var imp = function imp() {
    var t = code.trim();
    if (!t) {
      setMsg({
        ok: false,
        t: 'Paste an export code first.'
      });
      return;
    }
    if (t.length > 3e6) {
      setMsg({
        ok: false,
        t: 'That text is too long to be a review log.'
      });
      return;
    }
    var j = null;
    try {
      j = JSON.parse(t);
    } catch (e) {
      setMsg({
        ok: false,
        t: 'That is not a valid export code. Paste the whole text.'
      });
      return;
    }
    var cl = RV.clean(j);
    if (!cl) {
      setMsg({
        ok: false,
        t: 'That text is not a review log from this app.'
      });
      return;
    }
    var cur = rvLoad(),
      m = RV.merge(cur, cl);
    cur.items = m.items;
    cur.days = m.days;
    cur.cal = m.cal;
    cur.exam = m.exam;
    rvSave();
    setMsg({
      ok: true,
      t: 'Imported ' + m.added + ' new and ' + m.updated + ' newer skills; ' + m.kept + ' already had a newer result here.' + (cl.dropped ? ' ' + cl.dropped + ' entries were skipped as invalid.' : '')
    });
    setCode('');
  };
  return React.createElement(Box, {
    title: "Move progress to another device",
    right: React.createElement("button", {
      className: "btn",
      "aria-expanded": open,
      onClick: function onClick() {
        return setOpen(function (o) {
          return !o;
        });
      }
    }, open ? 'Hide' : 'Show')
  }, React.createElement("p", {
    className: "m-0 text-[12.5px] leading-snug d"
  }, "The review log is stored in this browser only. Copy the export code here, then paste it into the same section on another device. Importing merges: for each skill the result with the later date is kept."), open && React.createElement("div", {
    className: "grid gap-3 mt-3 grid-cols-[minmax(0,1fr)]"
  }, React.createElement("div", {
    className: "grid gap-1.5"
  }, React.createElement("label", {
    htmlFor: "rv-export",
    className: "lab"
  }, "Export code"), React.createElement("textarea", {
    id: "rv-export",
    readOnly: true,
    rows: 4,
    value: text,
    onFocus: function onFocus(e) {
      return e.target.select();
    },
    className: "mono text-[11px]",
    style: _objectSpread(_objectSpread({}, F_INPUT), {}, {
      resize: 'vertical'
    })
  }), React.createElement("div", {
    className: "flex flex-wrap items-center gap-2"
  }, React.createElement("button", {
    className: "btn",
    onClick: copy
  }, "Copy export code"))), React.createElement("div", {
    className: "grid gap-1.5"
  }, React.createElement("label", {
    htmlFor: "rv-import",
    className: "lab"
  }, "Import code"), React.createElement("textarea", {
    id: "rv-import",
    rows: 4,
    value: code,
    onChange: function onChange(e) {
      setCode(e.target.value);
      setMsg(null);
    },
    placeholder: "Paste an export code from another device",
    className: "mono text-[11px]",
    style: _objectSpread(_objectSpread({}, F_INPUT), {}, {
      resize: 'vertical'
    })
  }), React.createElement("div", {
    className: "flex flex-wrap items-center gap-2"
  }, React.createElement("button", {
    className: "btn on cy",
    onClick: imp
  }, "Import and merge"))), React.createElement("div", {
    role: "status",
    "aria-live": "polite",
    className: "text-[12.5px] ".concat(msg ? msg.ok ? 'g' : 'r' : '')
  }, msg && msg.t)));
}
export var rvPct = function rvPct(v) {
  return Math.round(v * 100);
};
export var rvDate = function rvDate(ms) {
  return new Date(ms).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
};
export function RvSubjects(_ref231) {
  var items = _ref231.items,
    days = _ref231.days,
    now = _ref231.now,
    size = _ref231.size,
    start = _ref231.start;
  var bs = RV.bySubject(items, now, function (k) {
      return rvSubject(k) || '?';
    }),
    uni = rvUniverse(),
    ranked = RV.ranked(items);
  var cats = RV_SUBJ_ORDER.filter(function (c) {
    return bs[c] || uni[c];
  });
  return React.createElement("div", {
    className: "grid gap-3 md:grid-cols-2 grid-cols-[minmax(0,1fr)]"
  }, cats.map(function (c) {
    var o = bs[c] || {
        tracked: 0,
        solid: 0,
        weak: 0,
        due: 0
      },
      u = uni[c],
      im = RV.improve(days, now, c),
      T = Math.max(1, o.tracked),
      other = o.tracked - o.solid - o.weak;
    var keys = ranked.filter(function (x) {
      return rvSubject(x.k) === c;
    }).slice(0, size).map(function (x) {
      return x.k;
    });
    return React.createElement("div", {
      key: c,
      className: "inset p-2.5 grid gap-1.5 min-w-0",
      "data-subject": c
    }, React.createElement("div", {
      className: "font-semibold text-[13.5px]"
    }, rvSubjName(c)), React.createElement("div", {
      className: "flex h-3 rounded-sm overflow-hidden",
      style: {
        background: '#12171c'
      },
      role: "img",
      "aria-label": o.tracked ? "".concat(o.solid, " solid, ").concat(Math.max(0, other), " in progress, ").concat(o.weak, " weak of ").concat(o.tracked, " tracked skills") : 'No skills tracked yet'
    }, React.createElement("div", {
      style: {
        width: o.solid / T * 100 + '%',
        background: 'var(--green)'
      }
    }), React.createElement("div", {
      style: {
        width: Math.max(0, other) / T * 100 + '%',
        background: 'var(--cyan)'
      }
    }), React.createElement("div", {
      style: {
        width: o.weak / T * 100 + '%',
        background: 'var(--red)'
      }
    })), React.createElement("div", {
      className: "mono text-[12px]"
    }, o.tracked ? React.createElement(React.Fragment, null, React.createElement("span", {
      className: "g"
    }, o.solid, " solid"), React.createElement("span", {
      className: "d"
    }, " \xB7 ", Math.max(0, other), " in progress \xB7 "), React.createElement("span", {
      className: o.weak ? 'r' : 'd'
    }, o.weak, " weak"), React.createElement("span", {
      className: "d"
    }, " \xB7 ", o.due, " due")) : React.createElement("span", {
      className: "d"
    }, "Nothing tracked yet")), React.createElement("div", {
      className: "d text-[12px]"
    }, o.tracked, " tracked", u ? ' of ' + u + ' skills (' + rvPct(Math.min(1, o.tracked / u)) + ' %)' : ''), React.createElement("div", {
      className: "text-[12px] d"
    }, im.delta === null ? 'Not enough answers in the last four weeks to compare.' : React.createElement(React.Fragment, null, "Last two weeks ", React.createElement("span", {
      className: "mono"
    }, rvPct(im.recent.ok / im.recent.n), " %"), " (", im.recent.n, "), the two before ", React.createElement("span", {
      className: "mono"
    }, rvPct(im.prev.ok / im.prev.n), " %"), " (", im.prev.n, "): ", React.createElement("span", {
      className: im.delta >= 0 ? 'g' : 'a'
    }, im.delta >= 0 ? 'up ' : 'down ', Math.abs(Math.round(im.delta)), " points"))), keys.length > 0 && React.createElement("button", {
      className: "btn justify-self-start",
      onClick: function onClick() {
        return start(keys);
      },
      "aria-label": 'Practice the weakest skills in ' + rvSubjName(c)
    }, "Practice the weakest (", keys.length, ")"));
  }));
}
export function RvCompetencies(_ref232) {
  var items = _ref232.items,
    size = _ref232.size,
    start = _ref232.start;
  var _useState261 = useState(false),
    _useState262 = _slicedToArray(_useState261, 2),
    all = _useState262[0],
    setAll = _useState262[1];
  var rows = COMPS.map(function (c) {
    var ks = rvCompKeys(c).filter(function (k) {
      return items[k];
    });
    return {
      c: c,
      ks: ks,
      m: ks.length ? ks.reduce(function (a, k) {
        return a + RV.acc(items[k]);
      }, 0) / ks.length : null
    };
  });
  var tracked = rows.filter(function (x) {
      return x.m !== null;
    }).sort(function (a, b) {
      return a.m - b.m || b.ks.length - a.ks.length;
    }),
    none = rows.length - tracked.length,
    shown = tracked.slice(0, all ? tracked.length : 8);
  if (!tracked.length) return React.createElement("div", {
    className: "d text-[13px]",
    role: "status"
  }, "No competency has any tracked skill yet. A competency counts its true-or-false card (Section 6), the check questions of its lessons and its glossary terms.");
  return React.createElement("div", {
    className: "grid gap-2 grid-cols-[minmax(0,1fr)]"
  }, React.createElement("div", {
    className: "d text-[12.5px]"
  }, tracked.length, " of ", rows.length, " competencies have at least one tracked skill; ", none, " have none yet. Weakest first."), React.createElement("ul", {
    className: "m-0 p-0 list-none grid gap-2 grid-cols-[minmax(0,1fr)]"
  }, shown.map(function (_ref233) {
    var c = _ref233.c,
      ks = _ref233.ks,
      m = _ref233.m;
    return React.createElement("li", {
      key: c.id,
      className: "inset p-2 grid gap-1 text-[13px]",
      "data-comp": c.id
    }, React.createElement("div", {
      className: "flex flex-wrap gap-x-2 items-baseline"
    }, React.createElement("span", {
      className: "mono text-[12px] d"
    }, c.id), React.createElement("span", {
      className: "min-w-0 font-semibold"
    }, rvClip(c.t, 100))), React.createElement("div", {
      className: "grid items-center gap-2 text-[12px]",
      style: {
        gridTemplateColumns: 'minmax(0,1fr) 44px'
      }
    }, React.createElement("div", {
      className: "h-2.5 rounded-sm",
      style: {
        background: '#12171c'
      }
    }, React.createElement("div", {
      className: "h-full rounded-sm",
      style: {
        width: rvPct(m) + '%',
        background: m < 0.6 ? 'var(--red)' : m < 0.8 ? 'var(--amber)' : 'var(--green)'
      }
    })), React.createElement("span", {
      className: "mono text-right"
    }, rvPct(m), " %")), React.createElement("div", {
      className: "d text-[12px]"
    }, "Average recent accuracy over ", ks.length, " tracked ", ks.length === 1 ? 'skill' : 'skills'), React.createElement("button", {
      className: "btn justify-self-start",
      onClick: function onClick() {
        return start(_toConsumableArray(ks).sort(function (a, b) {
          return RV.acc(items[a]) - RV.acc(items[b]);
        }).slice(0, size));
      },
      "aria-label": 'Practice competency ' + c.id
    }, "Practice"));
  })), tracked.length > 8 && React.createElement("button", {
    className: "btn justify-self-start",
    "aria-expanded": all,
    onClick: function onClick() {
      return setAll(function (a) {
        return !a;
      });
    }
  }, all ? 'Show the weakest 8' : 'Show all ' + tracked.length));
}
export function RvWeeks(_ref234) {
  var days = _ref234.days,
    now = _ref234.now;
  var t = RV.trend(days, now, 12),
    im = RV.improve(days, now),
    _useBoxW9 = useBoxW(),
    _useBoxW10 = _slicedToArray(_useBoxW9, 2),
    ref = _useBoxW10[0],
    w = _useBoxW10[1],
    tight = w > 0 && w < 420;
  var any = t.some(function (x) {
    return x.all.n > 0;
  });
  return React.createElement("div", {
    ref: ref,
    className: "grid gap-2 min-w-0"
  }, React.createElement("div", {
    className: "text-[13px]",
    role: "status"
  }, im.delta === null ? React.createElement("span", {
    className: "d"
  }, "Not enough answers yet to compare. It takes 10 or more in this and last week and 10 or more in the two weeks before.") : React.createElement(React.Fragment, null, "This and last week: ", React.createElement("span", {
    className: "mono"
  }, rvPct(im.recent.ok / im.recent.n), " %"), " right on the first check (", im.recent.n, " answers). The two weeks before: ", React.createElement("span", {
    className: "mono"
  }, rvPct(im.prev.ok / im.prev.n), " %"), " (", im.prev.n, "). ", React.createElement("span", {
    className: im.delta >= 0 ? 'g font-semibold' : 'a font-semibold'
  }, im.delta >= 0 ? 'Up ' : 'Down ', Math.abs(Math.round(im.delta)), " points."))), any ? React.createElement("div", {
    className: "flex items-end gap-1",
    style: {
      height: 104
    },
    role: "img",
    "aria-label": 'Accuracy per week, oldest first: ' + t.map(function (x) {
      return x.label + ' ' + (x.all.n ? rvPct(x.all.ok / x.all.n) + ' percent of ' + x.all.n : 'no answers');
    }).join(', ')
  }, t.map(function (x, i) {
    var a = x.all.n ? x.all.ok / x.all.n : 0;
    return React.createElement("div", {
      key: i,
      className: "flex-1 flex flex-col items-center justify-end gap-0.5 min-w-0",
      style: {
        height: '100%'
      },
      title: x.all.n ? "Week of ".concat(x.label, ": ").concat(rvPct(a), " % of ").concat(x.all.n) : "Week of ".concat(x.label, ": no answers")
    }, React.createElement("span", {
      className: "mono text-[10px]"
    }, x.all.n ? rvPct(a) : ''), React.createElement("div", {
      className: "w-full rounded-sm",
      style: {
        height: x.all.n ? Math.max(3, a * 56) : 2,
        background: x.all.n ? a >= 0.8 ? 'var(--green)' : a >= 0.6 ? 'var(--amber)' : 'var(--red)' : '#12171c'
      }
    }), React.createElement("span", {
      className: "d mono",
      style: {
        fontSize: 10
      }
    }, tight && i % 2 ? '' : x.label));
  })) : React.createElement("div", {
    className: "d text-[13px]"
  }, "No answers are logged in the last twelve weeks."), React.createElement(Note, null, "Bars are the share right on the first check in each week (weeks start on Monday; the number above a bar is the percentage). Reviews bring back what you missed, so a heavy review week can score lower without you knowing less."));
}
export function RvConfidence(_ref235) {
  var cal = _ref235.cal,
    items = _ref235.items,
    now = _ref235.now,
    start = _ref235.start;
  var rows = [['s', 'Sure'], ['u', 'Not sure'], ['g', 'Guessing']].map(function (_ref236) {
      var _ref237 = _slicedToArray(_ref236, 2),
        c = _ref237[0],
        l = _ref237[1];
      return {
        c: c,
        l: l,
        n: (cal[c] || {}).n || 0,
        ok: (cal[c] || {}).ok || 0
      };
    }),
    tot = rows.reduce(function (a, x) {
      return a + x.n;
    }, 0);
  var oc = Object.keys(items).filter(function (k) {
    return items[k].oc > 0;
  }).map(function (k) {
    return {
      k: k,
      r: items[k]
    };
  }).sort(function (a, b) {
    return b.r.oc - a.r.oc || RV.acc(a.r) - RV.acc(b.r);
  }).slice(0, 5);
  var sr = rows[0],
    gr = rows[2];
  return React.createElement("div", {
    className: "grid gap-2.5 grid-cols-[minmax(0,1fr)]"
  }, tot === 0 ? React.createElement("div", {
    className: "d text-[13px]",
    role: "status"
  }, "No confidence ratings yet. During a review, tap Guessing, Not sure or Sure before you answer. Leaving it blank is fine.") : React.createElement(React.Fragment, null, React.createElement("div", {
    className: "grid gap-1.5"
  }, rows.map(function (x) {
    return React.createElement("div", {
      key: x.c,
      className: "grid items-center gap-2 text-[12.5px]",
      style: {
        gridTemplateColumns: 'minmax(0,88px) minmax(0,1fr) minmax(0,92px)'
      },
      "data-conf": x.c
    }, React.createElement("span", {
      className: "d"
    }, x.l), React.createElement("div", {
      className: "h-3 rounded-sm",
      style: {
        background: '#12171c'
      }
    }, React.createElement("div", {
      className: "h-full rounded-sm",
      style: {
        width: (x.n ? x.ok / x.n * 100 : 0) + '%',
        background: x.c === 's' ? 'var(--green)' : x.c === 'u' ? 'var(--cyan)' : 'var(--amber)'
      }
    })), React.createElement("span", {
      className: "mono text-right"
    }, x.n ? rvPct(x.ok / x.n) + ' % of ' + x.n : 'none'));
  })), React.createElement("div", {
    className: "text-[12.5px] leading-snug",
    role: "status"
  }, sr.n >= 10 ? React.createElement(React.Fragment, null, "When you said sure you were right ", React.createElement("span", {
    className: "mono"
  }, rvPct(sr.ok / sr.n), " %"), " of the time. ", sr.ok / sr.n < 0.8 ? 'That is low for "sure", so check the list below before trusting that feeling. ' : '', gr.n >= 5 && gr.ok / gr.n >= 0.6 ? 'Your guesses are right more often than guessing explains, so you may know more than you think. ' : '') : React.createElement("span", {
    className: "d"
  }, "After 10 answers marked Sure this shows how far to trust that feeling."))), oc.length > 0 && React.createElement("div", {
    className: "grid gap-1.5"
  }, React.createElement("div", {
    className: "lab"
  }, "Wrong while sure"), React.createElement(RvSkillList, {
    rows: oc,
    now: now,
    start: start
  })));
}
export function RvExam(_ref238) {
  var s = _ref238.s,
    items = _ref238.items,
    now = _ref238.now,
    days = _ref238.days,
    start = _ref238.start,
    size = _ref238.size;
  var _useState263 = useState(s.exam ? s.exam.date : ''),
    _useState264 = _slicedToArray(_useState263, 2),
    date = _useState264[0],
    setDate = _useState264[1],
    _useState265 = useState(s.exam ? s.exam.name : ''),
    _useState266 = _slicedToArray(_useState265, 2),
    name = _useState266[0],
    setName = _useState266[1],
    _useState267 = useState(null),
    _useState268 = _slicedToArray(_useState267, 2),
    msg = _useState268[0],
    setMsg = _useState268[1],
    _useState269 = useState(!s.exam),
    _useState270 = _slicedToArray(_useState269, 2),
    edit = _useState270[0],
    setEdit = _useState270[1];
  var ex = rvExamMs(s),
    pl = RV.plan(items, now, ex, days),
    uni = rvUniverse(),
    bs = RV.bySubject(items, now, function (k) {
      return rvSubject(k) || '?';
    });
  var save = function save() {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      setMsg({
        ok: false,
        t: 'Pick a date first.'
      });
      return;
    }
    var ms = RV.dayMs(date);
    if (!(ms > now)) {
      setMsg({
        ok: false,
        t: 'Pick a date after today.'
      });
      return;
    }
    var st = rvLoad(),
      n = RV.capDue(st.items, now, ms);
    st.exam = {
      date: date,
      name: name.trim().slice(0, 80)
    };
    rvSave();
    setEdit(false);
    setMsg({
      ok: true,
      t: 'Exam date saved.' + (n ? ' ' + n + ' review ' + (n === 1 ? 'date was' : 'dates were') + ' moved earlier so every skill comes up before the exam.' : '')
    });
  };
  var clear = function clear() {
    var st = rvLoad();
    st.exam = null;
    rvSave();
    setDate('');
    setName('');
    setEdit(true);
    setMsg({
      ok: true,
      t: 'Exam date removed. Gaps grow normally again; review dates already pulled in stay where they are.'
    });
  };
  var thin = RV_SUBJ_ORDER.filter(function (c) {
    return uni[c] && ((bs[c] || {}).tracked || 0) / uni[c] < 0.25 && c !== 'B' && c !== 'X' && c !== 'N';
  });
  var past = s.exam && !pl && !(ex > now);
  return React.createElement("div", {
    className: "grid gap-3 grid-cols-[minmax(0,1fr)]"
  }, s.exam && !edit && React.createElement("div", {
    className: "text-[14px]",
    role: "status"
  }, React.createElement("span", {
    className: "font-semibold"
  }, s.exam.name || 'Exam'), " ", React.createElement("span", {
    className: "d"
  }, "\xB7 ", rvDate(ex)), pl && React.createElement("span", {
    className: "a"
  }, " \xB7 ", pl.daysLeft, " ", pl.daysLeft === 1 ? 'day' : 'days', " left"), past && React.createElement("span", {
    className: "r"
  }, " \xB7 this date has passed")), (edit || !s.exam) && React.createElement("div", {
    className: "flex flex-wrap items-end gap-3"
  }, React.createElement("div", {
    className: "grid gap-1"
  }, React.createElement("label", {
    htmlFor: "rv-exam-date",
    className: "lab"
  }, "Exam date"), React.createElement("input", {
    id: "rv-exam-date",
    type: "date",
    value: date,
    onChange: function onChange(e) {
      setDate(e.target.value);
      setMsg(null);
    },
    style: F_INPUT
  })), React.createElement("div", {
    className: "grid gap-1 min-w-0"
  }, React.createElement("label", {
    htmlFor: "rv-exam-name",
    className: "lab"
  }, "Name (optional)"), React.createElement("input", {
    id: "rv-exam-name",
    type: "text",
    maxLength: 80,
    value: name,
    onChange: function onChange(e) {
      return setName(e.target.value);
    },
    placeholder: "Board exam",
    style: _objectSpread(_objectSpread({}, F_INPUT), {}, {
      maxWidth: '100%'
    })
  })), React.createElement("button", {
    className: "btn on cy",
    onClick: save
  }, "Save exam date"), s.exam && React.createElement("button", {
    className: "btn",
    onClick: function onClick() {
      setEdit(false);
      setMsg(null);
    }
  }, "Cancel")), s.exam && !edit && React.createElement("div", {
    className: "flex flex-wrap gap-2"
  }, React.createElement("button", {
    className: "btn",
    onClick: function onClick() {
      setDate(s.exam.date);
      setName(s.exam.name || '');
      setEdit(true);
    }
  }, "Change"), React.createElement("button", {
    className: "btn",
    onClick: clear
  }, "Remove date")), React.createElement("div", {
    role: "status",
    "aria-live": "polite",
    className: "text-[12.5px] ".concat(msg ? msg.ok ? 'g' : 'r' : '')
  }, msg && msg.t), pl && React.createElement(React.Fragment, null, React.createElement(RoGrid, null, React.createElement(Readout, {
    label: "Days left",
    value: String(pl.daysLeft),
    color: "a",
    big: true,
    hint: "Counted to the start of the exam day"
  }), React.createElement(Readout, {
    label: "Skills to review",
    value: String(pl.toReview),
    color: "c",
    big: true,
    hint: pl.due + ' due now'
  }), React.createElement(Readout, {
    label: "Needed per day",
    value: String(pl.perDay),
    color: "c",
    big: true,
    hint: "At least one more review each"
  }), React.createElement(Readout, {
    label: "Your 7-day average",
    value: pl.avg7.toFixed(1),
    unit: "a day",
    color: pl.tracked && pl.avg7 >= pl.perDay ? 'g' : 'a',
    big: true,
    hint: "Answers logged per day"
  })), React.createElement("div", {
    className: "text-[13px] leading-snug",
    role: "status"
  }, !pl.tracked ? React.createElement("span", {
    className: "d"
  }, "Nothing is tracked yet, so there is nothing to pace. Answer questions in any section to build the schedule.") : pl.avg7 >= pl.perDay ? React.createElement("span", null, React.createElement("span", {
    className: "g font-semibold"
  }, "On pace."), " ", React.createElement("span", {
    className: "d"
  }, "You average ", pl.avg7.toFixed(1), " answers a day and need about ", pl.perDay, " to give every tracked skill one more review.")) : React.createElement("span", null, React.createElement("span", {
    className: "a font-semibold"
  }, "Behind pace."), " ", React.createElement("span", {
    className: "d"
  }, "You average ", pl.avg7.toFixed(1), " answers a day over the last week and need about ", pl.perDay, "."))), React.createElement("div", {
    className: "text-[12.5px] d leading-snug"
  }, pl.solid, " of ", pl.tracked, " tracked skills are solid (", rvPct(pl.ready), " %) and ", pl.weak, " are weak.", thin.length > 0 && React.createElement(React.Fragment, null, " Little or no practice yet in: ", thin.map(function (c) {
    return rvSubjName(c) + ' (' + ((bs[c] || {}).tracked || 0) + ' of ' + uni[c] + ')';
  }).join('; '), ". Skills you have never answered are not in the schedule, so cover them first."))), React.createElement("div", {
    className: "d text-[12px] leading-snug"
  }, "With a date set, no gap grows beyond half the time left, and every skill falls due by the day before the exam. Without one, gaps grow up to 90 days."));
}
export function Review() {
  var s = useRvStore(),
    _useState271 = useState(8),
    _useState272 = _slicedToArray(_useState271, 2),
    size = _useState272[0],
    setSize = _useState272[1],
    _useState273 = useState(null),
    _useState274 = _slicedToArray(_useState273, 2),
    run = _useState274[0],
    setRun = _useState274[1],
    _useState275 = useState(false),
    _useState276 = _slicedToArray(_useState275, 2),
    all = _useState276[0],
    setAll = _useState276[1],
    _useState277 = useState(false),
    _useState278 = _slicedToArray(_useState277, 2),
    ask = _useState278[0],
    setAsk = _useState278[1],
    _useState279 = useState(0),
    _useState280 = _slicedToArray(_useState279, 2),
    tick = _useState280[1];
  useEffect(function () {
    var t = setInterval(function () {
      return tick(function (x) {
        return x + 1;
      });
    }, 30000);
    return function () {
      return clearInterval(t);
    };
  }, []);
  var now = Date.now(),
    items = {};
  Object.keys(s.items).forEach(function (k) {
    if (rvDescribe(k, s.items[k])) items[k] = s.items[k];
  });
  var sum = RV.summary(items, now),
    q = RV.queue(items, now),
    ranked = RV.ranked(items),
    bk = RV.buckets(items, now),
    today = s.days[RV.dayKey(now)] || {
      n: 0,
      ok: 0
    };
  var start = function start(keys) {
    return setRun({
      keys: keys,
      i: 0,
      res: [],
      seed: dSeed(),
      fin: false
    });
  };
  var nowN = Math.min(size, q.length),
    weakRows = all ? ranked : ranked.filter(function (x) {
      return RV.weak(x.r);
    }),
    shown = weakRows.slice(0, all ? 40 : 12);
  var nextDue = Object.keys(items).map(function (k) {
    return items[k].due;
  }).filter(function (v) {
    return v > now;
  }).sort(function (a, b) {
    return a - b;
  })[0];
  var week = Array.from({
      length: 7
    }, function (_, i) {
      var d = new Date(now - (6 - i) * RV.DAY),
        v = s.days[RV.dayKey(d.getTime())] || {
          n: 0,
          ok: 0
        };
      return _objectSpread({
        l: d.toLocaleDateString('en-US', {
          weekday: 'short'
        })
      }, v);
    }),
    wmax = Math.max.apply(Math, [1].concat(_toConsumableArray(week.map(function (x) {
      return x.n;
    })))),
    bmax = Math.max.apply(Math, [1].concat(_toConsumableArray(bk.map(function (x) {
      return x.n;
    }))));
  return React.createElement("div", {
    className: "p-3 md:p-4 min-w-0 grid gap-4 grid-cols-[minmax(0,1fr)]"
  }, React.createElement("div", {
    className: "max-w-3xl text-[14px] leading-relaxed d"
  }, "Every practice problem, lab challenge, design problem, lesson check question, Quiz Bee question, glossary question and true-or-false card you answer is logged as right or wrong on the first check. This section turns that log into a schedule. Each skill has its own pace: skills you miss come back soon, and skills you keep getting right come back after longer and longer gaps. Where an activity can generate new values, a review uses fresh ones, so you cannot pass by remembering an answer."), React.createElement(RoGrid, null, React.createElement(Readout, {
    label: "Due now",
    value: String(sum.due),
    color: sum.due ? 'a' : 'g',
    big: true,
    hint: "Skills whose review date has arrived"
  }), React.createElement(Readout, {
    label: "Weak spots",
    value: String(sum.weak),
    color: sum.weak ? 'r' : 'g',
    big: true,
    hint: "Recent accuracy below 60 %"
  }), React.createElement(Readout, {
    label: "Skills tracked",
    value: String(sum.tracked),
    color: "c",
    big: true,
    hint: sum.mastered + ' in the top two boxes'
  }), React.createElement(Readout, {
    label: "Answered today",
    value: String(today.n),
    unit: today.n ? "(".concat(today.ok, " right)") : '',
    color: "c",
    big: true,
    hint: "First-check results logged today"
  })), run ? React.createElement(RvRun, {
    run: run,
    setRun: setRun,
    items: items,
    onExit: function onExit() {
      return setRun(null);
    }
  }) : React.createElement(Box, {
    title: "Today's review"
  }, sum.tracked === 0 ? React.createElement("div", {
    className: "text-[13.5px] leading-relaxed d",
    role: "status"
  }, "Nothing is logged yet. Answer practice problems, lab challenges, design problems, lesson checks or glossary questions anywhere in the app. Each skill you try shows up here with its review date.") : q.length ? React.createElement("div", {
    className: "grid gap-3 grid-cols-[minmax(0,1fr)]"
  }, React.createElement("div", {
    className: "text-[13.5px]",
    role: "status"
  }, React.createElement("span", {
    className: "a font-semibold"
  }, q.length, " ", q.length === 1 ? 'skill is' : 'skills are', " due."), " ", React.createElement("span", {
    className: "d"
  }, "The weakest come first.")), React.createElement("div", {
    className: "flex flex-wrap items-end gap-3"
  }, React.createElement(Seg, {
    label: "Skills in this review",
    value: size,
    options: RV_SIZES.map(function (n) {
      return [n, String(n)];
    }),
    onChange: setSize
  }), React.createElement("button", {
    className: "btn on cy",
    onClick: function onClick() {
      return start(q.slice(0, nowN).map(function (x) {
        return x.k;
      }));
    }
  }, React.createElement("span", {
    className: "inline-flex items-center gap-1"
  }, React.createElement(Icon, {
    name: "Play",
    size: 14
  }), "Start review (", nowN, ")")))) : React.createElement("div", {
    className: "grid gap-3 grid-cols-[minmax(0,1fr)]"
  }, React.createElement("div", {
    className: "text-[13.5px]",
    role: "status"
  }, React.createElement("span", {
    className: "g font-semibold"
  }, "Nothing is due right now."), " ", React.createElement("span", {
    className: "d"
  }, nextDue ? 'The next review is ' + RV.when(nextDue, now) + '.' : '')), React.createElement("div", {
    className: "flex flex-wrap items-end gap-3"
  }, React.createElement(Seg, {
    label: "Skills",
    value: size,
    options: RV_SIZES.map(function (n) {
      return [n, String(n)];
    }),
    onChange: setSize
  }), React.createElement("button", {
    className: "btn",
    onClick: function onClick() {
      return start(ranked.slice(0, Math.min(size, ranked.length)).map(function (x) {
        return x.k;
      }));
    }
  }, "Practice the weakest skills anyway")), React.createElement("div", {
    className: "d text-[12px] leading-snug"
  }, "A correct answer before a skill is due does not move it up a box, so extra practice never pushes a review date out."))), React.createElement(Box, {
    title: "Exam date and pacing"
  }, React.createElement(RvExam, {
    s: s,
    items: items,
    now: now,
    days: s.days,
    start: start,
    size: size
  })), sum.tracked > 0 && React.createElement(Box, {
    title: all ? 'All tracked skills' : 'Weak spots',
    right: React.createElement(Seg, {
      label: "Show",
      value: all ? 'all' : 'weak',
      options: [['weak', 'Weak spots'], ['all', 'All skills']],
      onChange: function onChange(v) {
        return setAll(v === 'all');
      }
    })
  }, shown.length ? React.createElement(React.Fragment, null, React.createElement(RvSkillList, {
    rows: shown,
    now: now,
    start: start
  }), weakRows.length > shown.length && React.createElement("div", {
    className: "d text-[12px] mt-2"
  }, "Showing ", shown.length, " of ", weakRows.length, ".")) : React.createElement("div", {
    className: "text-[13.5px] g",
    role: "status"
  }, "No weak spots. Every tracked skill is at 60 % or better over its last five results."), React.createElement(Note, null, "Recent accuracy is (right + 1) / (tries + 2) over the last five results, so one result alone cannot make a skill look strong or weak.")), sum.tracked > 0 && React.createElement(Box, {
    title: "Progress by subject"
  }, React.createElement(RvSubjects, {
    items: items,
    days: s.days,
    now: now,
    size: size,
    start: start
  }), React.createElement(Note, null, "Solid means box 2 or higher with recent accuracy of 60 % or better. Weak means below 60 %. The coverage figure counts the skills that exist in that subject, so it shows how much you have not tried yet.")), sum.tracked > 0 && React.createElement(Box, {
    title: "Progress by competency"
  }, React.createElement(RvCompetencies, {
    items: items,
    size: size,
    start: start
  })), React.createElement(Box, {
    title: "Improvement over the weeks"
  }, React.createElement(RvWeeks, {
    days: s.days,
    now: now
  })), React.createElement(Box, {
    title: "Confidence"
  }, React.createElement(RvConfidence, {
    cal: s.cal || {},
    items: items,
    now: now,
    start: start
  })), sum.tracked > 0 && React.createElement("div", {
    className: "grid gap-4 md:grid-cols-2 grid-cols-[minmax(0,1fr)]"
  }, React.createElement(Box, {
    title: "When skills come back"
  }, React.createElement("div", {
    className: "grid gap-1.5"
  }, bk.map(function (b) {
    return React.createElement("div", {
      key: b.l,
      className: "grid items-center gap-2 text-[12.5px]",
      style: {
        gridTemplateColumns: 'minmax(0,110px) minmax(0,1fr) 28px'
      }
    }, React.createElement("span", {
      className: "d"
    }, b.l), React.createElement("div", {
      className: "h-3 rounded-sm",
      style: {
        background: '#12171c'
      }
    }, React.createElement("div", {
      className: "h-full rounded-sm",
      style: {
        width: b.n / bmax * 100 + '%',
        background: b.l === 'Due now' ? 'var(--amber)' : 'var(--cyan)'
      }
    })), React.createElement("span", {
      className: "mono text-right"
    }, b.n));
  }))), React.createElement(Box, {
    title: "Last seven days"
  }, React.createElement("div", {
    className: "flex items-end gap-2",
    style: {
      height: 96
    },
    role: "img",
    "aria-label": 'Answers per day: ' + week.map(function (x) {
      return x.l + ' ' + x.n;
    }).join(', ')
  }, week.map(function (x, i) {
    return React.createElement("div", {
      key: i,
      className: "flex-1 flex flex-col items-center justify-end gap-1 min-w-0",
      style: {
        height: '100%'
      }
    }, React.createElement("span", {
      className: "mono text-[11px]"
    }, x.n || ''), React.createElement("div", {
      className: "w-full rounded-sm",
      style: {
        height: Math.max(2, x.n / wmax * 60),
        background: x.n && x.ok / x.n >= 0.8 ? 'var(--green)' : x.n ? 'var(--amber)' : '#12171c'
      }
    }), React.createElement("span", {
      className: "d text-[11px]"
    }, x.l));
  })), React.createElement(Note, null, "Green is a day at 80 % or better on the first check."))), React.createElement(RvNotes, {
    items: ['A skill is one thing you can be asked: a formula (Section 7), a bench problem type (Sections 1 to 4), a lab challenge or brief (Sections 9 and 10), a design problem, the check questions of one lesson, a glossary term, a confusable-terms question or a true-or-false card. Each answered question counts once, as right or wrong on the first check. Opening a worked solution before checking counts as wrong. A design problem counts as right when 80 % or more of its steps were right on the first check.', 'Quiz Bee answers are logged against the lesson the question belongs to, the same skill as that lesson\'s check questions. Questions from the competency bank are logged against that competency\'s true-or-false card, because both test the same competency. A question that times out is not logged, because running out of time does not show what you know.', 'Every skill has its own ease, which starts at 2.5. The first right answer brings a skill back after 1 day and the second after 3 days. After that each gap is the previous gap times the ease, with up to 50 % extra when you still remembered it after the date had passed, and never more than 90 days. Each right answer raises the ease by 0.05, so skills you know well spread out faster.', 'Confidence. Before you answer in a review you can tap Guessing, Not sure or Sure. A right answer marked Guessing does not move the skill up: it comes back in 1 day, the ease drops by 0.1, and the answer does not count toward recent accuracy. A right answer marked Sure raises the ease by 0.1 instead of 0.05. A wrong answer marked Sure lowers the ease by 0.3 instead of 0.2 and is listed under Wrong while sure; marked Guessing it lowers it by 0.1. Leaving it blank is treated as Not sure and is left out of the confidence figures.', 'A wrong answer sends the skill to box 0 and brings it back in 10 minutes. Once you get it right again its gap restarts at a quarter of the gap it had before, and at least one day. Boxes 1 to 5 mark gaps of 1, 3, 7, 14 and 30 days or more.', 'A right answer before a skill is due changes nothing, so repeating a skill does not push it out.', 'Exam date. With a date saved, no new gap is longer than half the time left (at least 1 day), every skill falls due no later than the start of the day before the exam, and review dates already beyond that are moved up. Pacing counts every tracked skill as needing at least one more review before then.', 'A weak spot is a skill whose recent accuracy, (right + 1) / (tries + 2) over the last five results, is below 60 %. Subject progress groups skills as P, M, D and T by their lesson subject, and as bench problems, lab challenges or confusable terms. Competency progress averages the recent accuracy of its true-or-false card, its lessons and its glossary terms. Weekly accuracy keeps the last 120 days.', 'Practice counts from before this section existed have no dates and no order. Skills already below the weak line are due today; the others get a first review tomorrow.', 'Formulas, bench problems, generated challenges, design problems and glossary terms get new values or new wording in a review. A formula comes up either with its numbers listed or as a worded problem, whichever the draw gives. Lesson questions, confusable-terms questions, true-or-false cards and the fixed lab briefs can repeat, so for those a pass partly shows that you remember the item. Challenges solved in a review count in the solved totals in Sections 9 and 10.'],
    limits: ['The gaps are adapted from SM-2 (Piotr Wozniak, SuperMemo), which grows each gap by an ease factor, and the box numbers follow the Leitner idea (Sebastian Leitner, 1972). SM-2 itself uses six grades; this app uses right or wrong plus an optional three-level confidence, and the constants (1 and 3 days, +0.05, -0.2, a quarter after a miss, the confidence adjustments, half the time left before an exam) are this app\'s own choices, not tuned on your data. Cepeda and co-workers (Psychological Bulletin, 2006) found that the best gap grows with how long you need to remember, which is why an exam date shortens the gaps, but no schedule suits every goal.', 'Pacing only knows the skills you have already tried. Anything you have never answered is not in the schedule, so the number of reviews needed is a floor: a missed skill comes back sooner and needs more.', 'The weekly figures are first-check accuracy on whatever you were asked, and a review brings back the skills you are weakest on. A lower week does not prove you know less, and a higher one may only mean easier questions. Confidence figures need many answers before they say much.', 'The log lives in this browser. To move it to another device, copy the export code below and import it there; for each skill the newer result wins, and the exam date on the device you import into is kept. Clearing site data erases the log.', 'There are no push reminders. The Review item in the side menu shows how many skills are due whenever the page is open.']
  }), React.createElement(RvTransfer, null), sum.tracked > 0 && React.createElement("div", {
    className: "flex flex-wrap items-center gap-2 text-[12.5px]"
  }, !ask ? React.createElement("button", {
    className: "btn",
    onClick: function onClick() {
      return setAsk(true);
    }
  }, "Erase review history") : React.createElement(React.Fragment, null, React.createElement("span", {
    className: "a"
  }, "This removes every date, box, confidence figure and weekly count in this section. Your exam date and the practice counts in Sections 1 to 8 stay."), React.createElement("button", {
    className: "btn on am",
    onClick: function onClick() {
      rvReset();
      setAsk(false);
      setRun(null);
    }
  }, "Yes, erase"), React.createElement("button", {
    className: "btn",
    onClick: function onClick() {
      return setAsk(false);
    }
  }, "Cancel"))));
}
