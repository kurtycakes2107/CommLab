// Module 5: learning platform (progress store, dashboard, course, quiz bee)
// Recovered from CommsLab v34 (main script lines 3892-5182).
import * as React from 'react';
import { rvLog } from '../review/review-store.js';
import { DesignHub, LessonLimits, LessonPractice } from '../practice/practice-ui.js';
import { LESSON_FM, MISC } from '../practice/problem-data.js';
import { COMPS, INIT, LESSONS, LS_KEY, REF2, Sub, TIERNAME, TRACKS, lessonOf, poolAll } from './course-content.js';
import { Mx } from '../ui/math-layout.js';
import { Icon, Readout, Slider } from '../ui/primitives.js';
import { dec } from '../core/units.js';
import { useEffect, useRef, useState } from '../core/react-hooks.js';
import { _defineProperty, _objectSpread, _slicedToArray, _toArray, _toConsumableArray } from '../core/helpers.js';

export function loadStore() {
  try {
    var r = localStorage.getItem(LS_KEY);
    if (r) {
      var j = JSON.parse(r);
      return _objectSpread(_objectSpread(_objectSpread({}, INIT), j), {}, {
        bee: _objectSpread(_objectSpread({}, INIT.bee), j.bee || {})
      });
    }
    var o = localStorage.getItem('comms-lms-v1');
    if (o) {
      var _j3 = JSON.parse(o),
        m = {
          A1: 'P1',
          A2: 'P2',
          A3: 'P3',
          A4: 'P4',
          A5: 'P5',
          B1: 'M1',
          B2: 'M2',
          B3: 'M3',
          B4: 'M4',
          C1: 'D1',
          C2: 'D2',
          C3: 'M5',
          C4: 'D4'
        },
        best = {};
      Object.keys(_j3.best || {}).forEach(function (k) {
        if (m[k]) best[m[k]] = _j3.best[k];
      });
      return _objectSpread(_objectSpread({}, INIT), {}, {
        name: _j3.name || INIT.name,
        xp: _j3.xp || INIT.xp,
        best: best,
        bee: _objectSpread(_objectSpread({}, INIT.bee), _j3.bee || {})
      });
    }
  } catch (e) {}
  return INIT;
}
export function saveStore(s) {
  try {
    localStorage.setItem(LS_KEY, JSON.stringify(s));
  } catch (e) {}
}
export var lessonsOf = function lessonsOf(t) {
  return LESSONS.filter(function (l) {
    return l.track === t;
  });
};
export var isOpen = function isOpen(id, st) {
  var l = LESSONS.find(function (x) {
      return x.id === id;
    }),
    ls = lessonsOf(l.track),
    i = ls.indexOf(l);
  return i === 0 || (st.best[ls[i - 1].id] || 0) >= 80;
};
export var comp = function comp(t, st) {
  var ls = lessonsOf(t);
  return ls.length ? Math.round(ls.reduce(function (a, l) {
    return a + (st.best[l.id] || 0);
  }, 0) / ls.length) : 0;
};
export var fmtT = function fmtT(s) {
  s = Math.floor(s);
  return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
};
export function Ring(_ref31) {
  var pct = _ref31.pct,
    _ref31$size = _ref31.size,
    size = _ref31$size === void 0 ? 120 : _ref31$size,
    _ref31$color = _ref31.color,
    color = _ref31$color === void 0 ? 'var(--green)' : _ref31$color;
  var r = size / 2 - 9,
    c = 2 * Math.PI * r;
  return React.createElement("svg", {
    width: size,
    height: size,
    viewBox: "0 0 ".concat(size, " ").concat(size),
    role: "img",
    "aria-label": "Overall competency ".concat(pct, " percent")
  }, React.createElement("circle", {
    cx: size / 2,
    cy: size / 2,
    r: r,
    fill: "none",
    stroke: "var(--line)",
    strokeWidth: "9"
  }), React.createElement("circle", {
    cx: size / 2,
    cy: size / 2,
    r: r,
    fill: "none",
    stroke: color,
    strokeWidth: "9",
    strokeLinecap: "round",
    strokeDasharray: "".concat(c * pct / 100, " ").concat(c),
    transform: "rotate(-90 ".concat(size / 2, " ").concat(size / 2, ")")
  }), React.createElement("text", {
    x: "50%",
    y: "50%",
    textAnchor: "middle",
    dominantBaseline: "central",
    fill: "var(--ink)",
    style: {
      font: '700 24px JetBrains Mono, monospace'
    }
  }, pct, "%"));
}
export function Dashboard(_ref32) {
  var st = _ref32.st,
    setSt = _ref32.setSt,
    openLesson = _ref32.openLesson,
    openTab = _ref32.openTab,
    live = _ref32.live;
  var _useState = useState('P'),
    _useState2 = _slicedToArray(_useState, 2),
    open = _useState2[0],
    setOpen = _useState2[1];
  var enr = st.enrolled.filter(function (t) {
      return !TRACKS[t].beeOnly;
    }),
    overall = enr.length ? Math.round(enr.reduce(function (a, t) {
      return a + comp(t, st);
    }, 0) / enr.length) : 0;
  var done = LESSONS.filter(function (l) {
    return (st.best[l.id] || 0) >= 80;
  }).length;
  var ms = [['Enroll in a subject', st.enrolled.length > 0], ['Finish Lesson 1', done > 0], ['Win a Quiz Bee match', st.bee.wins > 0], ['Reach 80% competency in a subject', Object.keys(TRACKS).some(function (t) {
    return lessonsOf(t).length && comp(t, st) >= 80;
  })]];
  var toggle = function toggle(t) {
    return setSt(function (s) {
      if (s.enrolled.includes(t)) return _objectSpread(_objectSpread({}, s), {}, {
        enrolled: s.enrolled.filter(function (x) {
          return x !== t;
        })
      });
      var first = !s.xpTracks.includes(t);
      return _objectSpread(_objectSpread({}, s), {}, {
        enrolled: [].concat(_toConsumableArray(s.enrolled), [t]),
        xpTracks: first ? [].concat(_toConsumableArray(s.xpTracks), [t]) : s.xpTracks,
        xp: s.xp + (first ? 50 : 0)
      });
    });
  };
  return React.createElement("div", {
    className: "grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]"
  }, React.createElement("div", {
    className: "grid gap-4 content-start"
  }, React.createElement("div", {
    className: "inset p-4 flex flex-wrap items-center gap-4"
  }, React.createElement(Ring, {
    pct: overall
  }), React.createElement("div", {
    className: "grid gap-2 min-w-0 flex-1",
    style: {
      minWidth: 180
    }
  }, React.createElement("div", {
    className: "lab"
  }, "Learner"), React.createElement("input", {
    "aria-label": "Learner name",
    id: "lname",
    value: st.name,
    maxLength: 24,
    onChange: function onChange(e) {
      return setSt(function (s) {
        return _objectSpread(_objectSpread({}, s), {}, {
          name: e.target.value
        });
      });
    },
    className: "mono",
    style: {
      background: 'var(--panel2)',
      border: '1px solid var(--line)',
      color: 'var(--ink)',
      padding: '5px 8px',
      borderRadius: 3,
      width: '100%'
    }
  }), React.createElement("div", {
    className: "mono text-[13px]"
  }, React.createElement("span", {
    className: "a"
  }, st.xp, " XP"), " ", React.createElement("span", {
    className: "d"
  }, "\xB7 level ", Math.floor(st.xp / 250) + 1)), React.createElement("div", {
    className: "mono text-[12px] d"
  }, done, "/", LESSONS.length, " lessons passed"))), React.createElement("div", {
    className: "inset p-3 grid gap-2"
  }, React.createElement("div", {
    className: "lab"
  }, "Core competency by subject"), Object.entries(TRACKS).map(function (_ref33) {
    var _ref34 = _slicedToArray(_ref33, 2),
      t = _ref34[0],
      T = _ref34[1];
    return React.createElement("div", {
      key: t,
      className: "grid gap-1"
    }, React.createElement("div", {
      className: "flex justify-between text-[12.5px] gap-2"
    }, React.createElement("span", {
      style: {
        color: st.enrolled.includes(t) ? T.color : 'var(--dim)'
      }
    }, t, " \xB7 ", T.name), React.createElement("span", {
      className: "mono"
    }, comp(t, st) + '%')), React.createElement("div", {
      className: "inset h-2 overflow-hidden"
    }, React.createElement("div", {
      style: {
        height: '100%',
        width: comp(t, st) + '%',
        background: T.color
      }
    })));
  }), React.createElement("div", {
    className: "d text-[11.5px]"
  }, "Gate: a lesson check must score 80% or higher to open the next lesson.")), React.createElement("div", {
    className: "inset p-3 grid gap-1 text-[13px]"
  }, React.createElement("div", {
    className: "lab mb-1"
  }, "Milestones"), ms.map(function (_ref35) {
    var _ref36 = _slicedToArray(_ref35, 2),
      m = _ref36[0],
      ok = _ref36[1];
    return React.createElement("div", {
      key: m,
      className: ok ? 'g' : 'd'
    }, ok ? '☑' : '☐', " ", m);
  })), React.createElement("div", {
    className: "inset p-3 grid gap-1 text-[13px]"
  }, React.createElement("div", {
    className: "lab mb-1"
  }, "Quiz bee record"), React.createElement("div", {
    className: "flex justify-between"
  }, React.createElement("span", {
    className: "d"
  }, "Matches / wins"), React.createElement("span", {
    className: "mono"
  }, st.bee.matches, " / ", st.bee.wins)), React.createElement("div", {
    className: "flex justify-between"
  }, React.createElement("span", {
    className: "d"
  }, "Best score"), React.createElement("span", {
    className: "mono a"
  }, st.bee.high)), React.createElement("div", {
    className: "flex justify-between"
  }, React.createElement("span", {
    className: "d"
  }, "Lifetime accuracy"), React.createElement("span", {
    className: "mono c"
  }, st.bee.total ? Math.round(st.bee.correct / st.bee.total * 100) : 0, "%")), React.createElement("button", {
    className: "btn on justify-self-start mt-1",
    onClick: function onClick() {
      return openTab('bee');
    }
  }, "Enter the arena"))), React.createElement("div", {
    className: "inset p-3 grid gap-2 content-start"
  }, React.createElement("div", {
    className: "lab"
  }, "Subjects and syllabus"), Object.entries(TRACKS).map(function (_ref37) {
    var _ref38 = _slicedToArray(_ref37, 2),
      t = _ref38[0],
      T = _ref38[1];
    var ls = lessonsOf(t),
      en = st.enrolled.includes(t);
    return React.createElement("div", {
      key: t,
      className: "panel"
    }, React.createElement("div", {
      className: "flex items-center gap-2 p-2"
    }, React.createElement("button", {
      className: "btn",
      "aria-expanded": open === t,
      onClick: function onClick() {
        return setOpen(open === t ? '' : t);
      }
    }, open === t ? '▾' : '▸'), React.createElement("span", {
      style: {
        color: T.color
      },
      className: "font-semibold text-[13px] min-w-0 flex-1"
    }, T.name), React.createElement("button", {
      className: "btn ".concat(en ? 'on' : ''),
      onClick: function onClick() {
        return toggle(t);
      }
    }, en ? 'Enrolled' : 'Enroll')), open === t && React.createElement("div", {
      className: "px-2 pb-2 grid gap-1"
    }, React.createElement("div", {
      className: "d text-[11.5px] px-1"
    }, "Related bench: ", T.bench), ls.length ? ls.map(function (l) {
      var ok = isOpen(l.id, st),
        b = st.best[l.id] || 0;
      return React.createElement("button", {
        key: l.id,
        disabled: !ok || !en,
        onClick: function onClick() {
          return openLesson(l.id);
        },
        className: "btn text-left flex items-center gap-2",
        style: {
          textTransform: 'none',
          letterSpacing: 0,
          fontSize: 13,
          opacity: ok && en ? 1 : .55
        }
      }, React.createElement("span", {
        className: "mono d w-8"
      }, l.id), React.createElement("span", {
        className: "flex-1 min-w-0"
      }, l.title), React.createElement("span", {
        className: "mono text-[11px]"
      }, !en ? 'not enrolled' : !ok ? '🔒 locked' : b >= 80 ? React.createElement("span", {
        className: "g"
      }, "\u2714 ", b, "%") : b ? React.createElement("span", {
        className: "a"
      }, b, "%") : 'open'));
    }) : React.createElement("div", {
      className: "d text-[12.5px] p-2"
    }, "Quiz-bee-only track: play it from the arena (Algorithmic Logic category).")));
  })));
}
export function Course(_ref39) {
  var lesson = _ref39.lesson,
    st = _ref39.st,
    setSt = _ref39.setSt,
    ctx = _ref39.ctx,
    go = _ref39.go,
    openLesson = _ref39.openLesson,
    openComp = _ref39.openComp,
    openFormula = _ref39.openFormula;
  var L = lesson,
    _useState3 = useState(0),
    _useState4 = _slicedToArray(_useState3, 2),
    t = _useState4[0],
    setT = _useState4[1],
    _useState5 = useState(false),
    _useState6 = _slicedToArray(_useState5, 2),
    play = _useState6[0],
    setPlay = _useState6[1],
    _useState7 = useState(0),
    _useState8 = _slicedToArray(_useState7, 2),
    shown = _useState8[0],
    setShown = _useState8[1],
    _useState9 = useState([]),
    _useState10 = _slicedToArray(_useState9, 2),
    lines = _useState10[0],
    setLines = _useState10[1],
    _useState11 = useState(null),
    _useState12 = _slicedToArray(_useState11, 2),
    chk = _useState12[0],
    setChk = _useState12[1],
    _useState13 = useState(null),
    _useState14 = _slicedToArray(_useState13, 2),
    res = _useState14[0],
    setRes = _useState14[1];
  useEffect(function () {
    setT(0);
    setPlay(false);
    setShown(0);
    setLines([]);
    setChk(null);
    setRes(null);
  }, [L.id]);
  useEffect(function () {
    if (!play) return;
    var id = setInterval(function () {
      return setT(function (x) {
        if (x + 4 >= L.len) {
          setPlay(false);
          return L.len;
        }
        return x + 4;
      });
    }, 200);
    return function () {
      return clearInterval(id);
    };
  }, [play, L.id]);
  useEffect(function () {
    if (!lines.length || shown >= lines.length) return;
    var id = setTimeout(function () {
      return setShown(function (n) {
        return n + 1;
      });
    }, 260);
    return function () {
      return clearTimeout(id);
    };
  }, [shown, lines]);
  var cur = _toConsumableArray(L.notes).reverse().find(function (n) {
      return n[0] <= t;
    }),
    ls = lessonsOf(L.track),
    idx = ls.indexOf(L),
    next = ls[idx + 1];
  var startChk = function startChk() {
    var pool = poolAll().filter(function (q) {
      return q.lesson === L.id;
    }).sort(function () {
      return Math.random() - .5;
    });
    setChk({
      qs: pool.slice(0, 3),
      i: 0,
      pick: null,
      right: 0
    });
    setRes(null);
  };
  var lock = function lock(c) {
    if (chk && chk.pick === null) rvLog('L:' + L.id, c === chk.qs[chk.i].ans, {
      src: 'L'
    });
    setChk(function (k) {
      return k.pick !== null ? k : _objectSpread(_objectSpread({}, k), {}, {
        pick: c,
        right: k.right + (c === k.qs[k.i].ans ? 1 : 0)
      });
    });
  };
  var adv = function adv() {
    if (chk.i + 1 < chk.qs.length) {
      setChk(_objectSpread(_objectSpread({}, chk), {}, {
        i: chk.i + 1,
        pick: null
      }));
      return;
    }
    var pct = Math.round(chk.right / chk.qs.length * 100),
      prev = st.best[L.id] || 0,
      first = prev < 80 && pct >= 80;
    setSt(function (s) {
      return _objectSpread(_objectSpread({}, s), {}, {
        best: _objectSpread(_objectSpread({}, s.best), {}, _defineProperty({}, L.id, Math.max(prev, pct))),
        xp: s.xp + (first ? 100 : 0)
      });
    });
    setRes({
      pct: pct,
      first: first,
      pass: pct >= 80
    });
    setChk(null);
  };
  var q = chk && chk.qs[chk.i];
  return React.createElement("div", {
    className: "grid grid-cols-[minmax(0,1fr)] gap-4"
  }, React.createElement("div", {
    className: "flex flex-wrap items-center gap-2"
  }, React.createElement("span", {
    className: "lab"
  }, "Subject: ", TRACKS[L.track].name, " \xB7 Lesson"), React.createElement("select", {
    id: "lessonsel",
    "aria-label": "Select lesson",
    value: L.id,
    onChange: function onChange(e) {
      return openLesson(e.target.value);
    },
    className: "mono",
    style: {
      background: 'var(--panel2)',
      color: 'var(--ink)',
      border: '1px solid var(--line)',
      padding: '5px 8px',
      borderRadius: 3,
      maxWidth: '100%'
    }
  }, Object.entries(TRACKS).map(function (_ref40) {
    var _ref41 = _slicedToArray(_ref40, 2),
      t = _ref41[0],
      T = _ref41[1];
    return React.createElement("optgroup", {
      key: t,
      label: T.name
    }, lessonsOf(t).map(function (l) {
      return React.createElement("option", {
        key: l.id,
        value: l.id,
        disabled: !isOpen(l.id, st) || !st.enrolled.includes(l.track)
      }, l.id, " \xB7 ", l.title, !isOpen(l.id, st) ? ' (locked)' : '');
    }));
  })), React.createElement("span", {
    className: "mono d text-[12px]"
  }, "best check: ", st.best[L.id] || 0, "%")), React.createElement("div", {
    className: "grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-2"
  }, React.createElement("div", {
    className: "inset p-3 grid grid-cols-[minmax(0,1fr)] gap-2 content-start"
  }, React.createElement("div", {
    className: "lab g"
  }, "Simulated video player"), React.createElement("div", {
    className: "panel p-3 grid gap-2",
    style: {
      background: '#0a0d10'
    }
  }, React.createElement("div", {
    className: "text-[15px] font-semibold"
  }, L.title), React.createElement("div", {
    className: "text-[13px] leading-relaxed",
    style: {
      minHeight: 54,
      color: 'var(--green)'
    },
    "aria-live": "polite"
  }, cur ? React.createElement(Sub, {
    t: cur[1]
  }) : 'Press play to start the lecture.'), React.createElement("div", {
    className: "flex items-center gap-2"
  }, React.createElement("button", {
    className: "btn on",
    onClick: function onClick() {
      if (t >= L.len) setT(0);
      setPlay(function (p) {
        return !p;
      });
    }
  }, React.createElement("span", {
    className: "inline-flex items-center gap-1"
  }, React.createElement(Icon, {
    name: play ? 'Pause' : 'Play',
    size: 13
  }), play ? 'Pause' : 'Play')), React.createElement("input", {
    id: "scrub",
    "aria-label": "Seek",
    type: "range",
    min: 0,
    max: L.len,
    step: 1,
    value: t,
    onChange: function onChange(e) {
      return setT(+e.target.value);
    }
  }), React.createElement("span", {
    className: "mono text-[12px] whitespace-nowrap"
  }, fmtT(t), " / ", fmtT(L.len)))), React.createElement("div", {
    className: "lab mt-1"
  }, "Time-stamped notes"), React.createElement("div", {
    className: "grid gap-1"
  }, L.notes.map(function (_ref42) {
    var _ref43 = _slicedToArray(_ref42, 2),
      s = _ref43[0],
      x = _ref43[1];
    return React.createElement("button", {
      key: s,
      onClick: function onClick() {
        return setT(s);
      },
      className: "text-left flex gap-2 text-[12.5px]",
      style: {
        background: 'none',
        border: 0,
        color: cur && cur[0] === s ? 'var(--green)' : s <= t ? 'var(--ink)' : 'var(--dim)',
        cursor: 'pointer',
        padding: '2px 0'
      }
    }, React.createElement("span", {
      className: "mono a"
    }, fmtT(s)), React.createElement("span", null, React.createElement(Sub, {
      t: x
    })));
  })), React.createElement("div", {
    className: "lab mt-1"
  }, "Reading"), React.createElement("div", {
    className: "text-[13px] leading-relaxed"
  }, React.createElement(Sub, {
    t: L.reading
  })), COMPS.some(function (c) {
    return c.lessons.includes(L.id);
  }) && React.createElement(React.Fragment, null, React.createElement("div", {
    className: "lab mt-1"
  }, "Learning competencies"), React.createElement("div", {
    className: "flex flex-wrap gap-1"
  }, COMPS.filter(function (c) {
    return c.lessons.includes(L.id);
  }).map(function (c) {
    return React.createElement("button", {
      key: c.id,
      className: "btn",
      title: c.t,
      onClick: function onClick() {
        return openComp(c.id);
      }
    }, c.id);
  })))), React.createElement("div", {
    className: "grid grid-cols-[minmax(0,1fr)] gap-4 content-start"
  }, React.createElement("div", {
    className: "inset p-3 grid gap-2"
  }, React.createElement("div", {
    className: "flex items-center gap-2"
  }, React.createElement("span", {
    className: "lab c"
  }, "Interactive sandbox log"), React.createElement("button", {
    className: "btn ml-auto",
    onClick: function onClick() {
      setLines(L.sandbox(ctx));
      setShown(0);
    }
  }, "Run sandbox"), L.go && React.createElement("button", {
    className: "btn",
    onClick: function onClick() {
      return go(L.go);
    }
  }, "Open bench")), React.createElement("div", {
    className: "mono text-[12px] leading-relaxed",
    style: {
      minHeight: 120,
      color: 'var(--green)'
    }
  }, lines.length ? lines.slice(0, shown).map(function (x, i) {
    return React.createElement("div", {
      key: i,
      style: {
        color: x[0] === '>' ? 'var(--amber)' : 'var(--green)'
      }
    }, x);
  }) : React.createElement("span", {
    className: "d"
  }, "Run the sandbox to print this lesson's values from the live simulator state."))), React.createElement("div", {
    className: "inset p-3 grid gap-2"
  }, React.createElement("div", {
    className: "lab a"
  }, "Lesson check \xB7 3 questions \xB7 80% to advance"), !chk && React.createElement("div", {
    className: "flex flex-wrap items-center gap-2"
  }, React.createElement("button", {
    className: "btn on",
    onClick: startChk
  }, res ? 'Retake check' : 'Start check'), res && React.createElement("span", {
    className: res.pass ? 'g' : 'r'
  }, res.pass ? 'Passed' : 'Not yet', ": ", res.pct, "%", res.first ? ' · +100 XP' : ''), res && res.pass && next && React.createElement("button", {
    className: "btn on cy",
    onClick: function onClick() {
      return openLesson(next.id);
    }
  }, "Next: ", next.id)), chk && q && React.createElement("div", {
    className: "grid gap-2"
  }, React.createElement("div", {
    className: "mono text-[12px] d"
  }, "Question ", chk.i + 1, "/", chk.qs.length), React.createElement("div", {
    className: "text-[14.5px] leading-snug"
  }, React.createElement(Sub, {
    t: q.q
  })), React.createElement("div", {
    className: "grid gap-2"
  }, q.choices.map(function (c, k) {
    var dn = chk.pick !== null,
      good = k === q.ans,
      bad = dn && k === chk.pick && !good;
    return React.createElement("button", {
      key: k,
      disabled: dn,
      onClick: function onClick() {
        return lock(k);
      },
      className: "btn text-left",
      style: {
        textTransform: 'none',
        letterSpacing: 0,
        fontSize: 13.5,
        padding: '8px 10px',
        borderColor: dn && good ? 'var(--green)' : bad ? 'var(--red)' : 'var(--line)',
        background: dn && good ? '#12261b' : bad ? '#2a1414' : 'var(--panel2)'
      }
    }, React.createElement("span", {
      className: "mono d mr-2"
    }, 'ABCD'[k]), React.createElement(Sub, {
      t: c
    }));
  })), chk.pick !== null && React.createElement("div", {
    className: "grid gap-2",
    role: "status"
  }, React.createElement("div", {
    className: "text-[13px]"
  }, React.createElement("span", {
    className: chk.pick === q.ans ? 'g' : 'r'
  }, chk.pick === q.ans ? 'Correct. ' : 'Not quite. '), React.createElement(Sub, {
    t: q.sol
  })), React.createElement("button", {
    className: "btn on justify-self-start",
    onClick: adv
  }, chk.i + 1 >= chk.qs.length ? 'Finish check' : 'Next')))), LESSON_FM[L.id] && React.createElement(LessonPractice, {
    L: L,
    st: st,
    setSt: setSt,
    openFormula: openFormula
  }), React.createElement(LessonLimits, {
    id: L.id
  }))));
}
export var BASE = {
    E: 10,
    A: 20,
    D: 30
  },
  TORDER = {
    E: 0,
    A: 1,
    D: 2
  };
export var multOf = function multOf(s) {
  return Math.min(3, 1 + 0.5 * Math.floor(s / 3));
};
export function Arena(_ref44) {
  var st = _ref44.st,
    setSt = _ref44.setSt,
    live = _ref44.live;
  var _useState15 = useState('ALL'),
    _useState16 = _slicedToArray(_useState15, 2),
    cat = _useState16[0],
    setCat = _useState16[1],
    _useState17 = useState('ALL'),
    _useState18 = _slicedToArray(_useState17, 2),
    tier = _useState18[0],
    setTier = _useState18[1],
    _useState19 = useState(10),
    _useState20 = _slicedToArray(_useState19, 2),
    n = _useState20[0],
    setN = _useState20[1],
    _useState21 = useState(false),
    _useState22 = _slicedToArray(_useState21, 2),
    ext = _useState22[0],
    setExt = _useState22[1];
  var _useState23 = useState('setup'),
    _useState24 = _slicedToArray(_useState23, 2),
    ph = _useState24[0],
    setPh = _useState24[1],
    _useState25 = useState([]),
    _useState26 = _slicedToArray(_useState25, 2),
    qs = _useState26[0],
    setQs = _useState26[1],
    _useState27 = useState(0),
    _useState28 = _slicedToArray(_useState27, 2),
    i = _useState28[0],
    setI = _useState28[1],
    _useState29 = useState(null),
    _useState30 = _slicedToArray(_useState29, 2),
    pick = _useState30[0],
    setPick = _useState30[1],
    _useState31 = useState(20),
    _useState32 = _slicedToArray(_useState31, 2),
    left = _useState32[0],
    setLeft = _useState32[1];
  var _useState33 = useState(0),
    _useState34 = _slicedToArray(_useState33, 2),
    score = _useState34[0],
    setScore = _useState34[1],
    _useState35 = useState(0),
    _useState36 = _slicedToArray(_useState35, 2),
    streak = _useState36[0],
    setStreak = _useState36[1],
    _useState37 = useState(0),
    _useState38 = _slicedToArray(_useState37, 2),
    strikes = _useState38[0],
    setStrikes = _useState38[1],
    _useState39 = useState(0),
    _useState40 = _slicedToArray(_useState39, 2),
    ok = _useState40[0],
    setOk = _useState40[1],
    _useState41 = useState(null),
    _useState42 = _slicedToArray(_useState41, 2),
    last = _useState42[0],
    setLast = _useState42[1],
    _useState43 = useState(false),
    _useState44 = _slicedToArray(_useState43, 2),
    elim = _useState44[0],
    setElim = _useState44[1];
  var dl = useRef(0),
    lim = useRef(20),
    saved = useRef(false);
  var q = qs[i],
    cats = ['ALL'].concat(_toConsumableArray(Object.values(TRACKS).map(function (t) {
      return t.cat;
    })));
  live.current = {
    ph: ph,
    score: score,
    streak: streak,
    strikes: strikes,
    mult: multOf(streak),
    i: i,
    n: qs.length
  };
  var timeFor = function timeFor(x) {
    return ext ? {
      E: 20,
      A: 45,
      D: 90
    }[x.tier] : 20;
  };
  var begin = function begin(x) {
    lim.current = timeFor(x);
    dl.current = Date.now() + lim.current * 1000;
    setLeft(lim.current);
  };
  var start = function start() {
    var p = poolAll().filter(function (x) {
      return (cat === 'ALL' || x.cat === cat) && (tier === 'ALL' || x.tier === tier);
    }).sort(function () {
      return Math.random() - .5;
    }).slice(0, n);
    if (tier === 'ALL') p = p.sort(function (a, b) {
      return TORDER[a.tier] - TORDER[b.tier];
    });
    if (!p.length) return;
    setQs(p);
    setI(0);
    setPick(null);
    setScore(0);
    setStreak(0);
    setStrikes(0);
    setOk(0);
    setLast(null);
    setElim(false);
    saved.current = false;
    setPh('play');
    lim.current = p[0] ? {
      E: 20,
      A: ext ? 45 : 20,
      D: ext ? 90 : 20
    }[p[0].tier] : 20;
    dl.current = Date.now() + lim.current * 1000;
    setLeft(lim.current);
  };
  var answer = function answer(c) {
    if (pick !== null || !q) return;
    var good = c === q.ans,
      frac = left / lim.current;
    if (c !== -1 && typeof rvLog === 'function') {
      var ls = lessonOf(q);
      if (LESSONS.some(function (l) {
        return l.id === ls;
      })) rvLog('L:' + ls, good, {
        src: 'L',
        bee: 1
      });else if (typeof MISC !== 'undefined' && MISC[ls]) rvLog('M:' + ls, good, {
        src: 'M',
        bee: 1
      });
    }
    if (good) {
      var ns = streak + 1,
        m = multOf(ns),
        pts = Math.round((BASE[q.tier] + (frac > 0.5 ? 5 : 0)) * m);
      setScore(function (s) {
        return s + pts;
      });
      setStreak(ns);
      setOk(function (o) {
        return o + 1;
      });
      setLast({
        good: true,
        pts: pts,
        m: m
      });
    } else {
      var k = strikes + 1;
      setStrikes(k);
      setStreak(0);
      setLast({
        good: false,
        out: c === -1
      });
      if (k >= 3) setElim(true);
    }
    setPick(c);
  };
  useEffect(function () {
    if (ph !== 'play' || pick !== null) return;
    var id = setInterval(function () {
      var l = Math.max(0, (dl.current - Date.now()) / 1000);
      setLeft(l);
      if (l <= 0) answer(-1);
    }, 150);
    return function () {
      return clearInterval(id);
    };
  });
  var finish = function finish() {
    if (saved.current) return;
    saved.current = true;
    var won = !elim && qs.length > 0;
    setSt(function (s) {
      return _objectSpread(_objectSpread({}, s), {}, {
        xp: s.xp + score,
        bee: {
          matches: s.bee.matches + 1,
          wins: s.bee.wins + (won ? 1 : 0),
          high: Math.max(s.bee.high, score),
          correct: s.bee.correct + ok,
          total: s.bee.total + Math.min(qs.length, i + 1)
        }
      });
    });
    setPh('done');
  };
  var next = function next() {
    if (elim || i + 1 >= qs.length) {
      finish();
      return;
    }
    var x = qs[i + 1];
    setI(i + 1);
    setPick(null);
    begin(x);
  };
  var frac = left / lim.current;
  var sel = {
    background: 'var(--panel2)',
    color: 'var(--ink)',
    border: '1px solid var(--line)',
    padding: '5px 8px',
    borderRadius: 3
  };
  if (ph === 'setup') return React.createElement("div", {
    className: "grid gap-4 md:grid-cols-2"
  }, React.createElement("div", {
    className: "grid gap-3 content-start"
  }, React.createElement("div", {
    className: "grid gap-1"
  }, React.createElement("label", {
    className: "lab",
    htmlFor: "bcat"
  }, "Category"), React.createElement("select", {
    id: "bcat",
    value: cat,
    onChange: function onChange(e) {
      return setCat(e.target.value);
    },
    className: "mono",
    style: sel
  }, cats.map(function (c) {
    return React.createElement("option", {
      key: c,
      value: c
    }, c === 'ALL' ? 'All categories' : c);
  }))), React.createElement("div", {
    className: "flex flex-wrap gap-2 items-center"
  }, React.createElement("span", {
    className: "lab mr-1"
  }, "Difficulty"), [['ALL', 'Mixed ramp'], ['E', 'Easy'], ['A', 'Medium'], ['D', 'Hard']].map(function (_ref45) {
    var _ref46 = _slicedToArray(_ref45, 2),
      k = _ref46[0],
      l = _ref46[1];
    return React.createElement("button", {
      key: k,
      className: "btn ".concat(tier === k ? 'on' : ''),
      onClick: function onClick() {
        return setTier(k);
      }
    }, l);
  })), React.createElement(Slider, {
    id: "bn",
    label: "Questions",
    value: n,
    min: 5,
    max: 25,
    step: 1,
    onChange: setN
  }), React.createElement("button", {
    className: "btn justify-self-start ".concat(ext ? 'on am' : ''),
    onClick: function onClick() {
      return setExt(!ext);
    }
  }, "Timer: ", ext ? 'extended (20/45/90 s)' : 'standard 20 s'), React.createElement("button", {
    className: "btn on justify-self-start",
    onClick: start
  }, "Start match")), React.createElement("div", {
    className: "inset p-3 text-[12.5px] grid gap-1 content-start"
  }, React.createElement("div", {
    className: "lab mb-1"
  }, "Rules"), React.createElement("div", null, "Base points: Easy 10, Medium 20, Hard 30. +5 for answering with more than half the time left."), React.createElement("div", null, "Streak multiplier: \xD71.5 after 3 correct in a row, \xD72 after 6, up to \xD73. A miss resets it."), React.createElement("div", null, "Three strikes (wrong answer or timeout) eliminates you. Explanations appear after you lock in."), React.createElement("div", null, "Points are added to your XP. Surviving the full match counts as a win.")));
  if (ph === 'done') return React.createElement("div", {
    className: "grid gap-4 md:grid-cols-2"
  }, React.createElement("div", {
    className: "grid gap-3 grid-cols-2 content-start"
  }, React.createElement(Readout, {
    label: "Match score",
    value: score,
    color: "g",
    big: true
  }), React.createElement(Readout, {
    label: "Result",
    value: elim ? 'Eliminated' : 'Survived',
    color: elim ? 'r' : 'g',
    big: true
  }), React.createElement(Readout, {
    label: "Correct",
    value: "".concat(ok, "/").concat(Math.min(qs.length, i + 1)),
    color: "c"
  }), React.createElement(Readout, {
    label: "XP earned",
    value: '+' + score,
    color: "a"
  }), React.createElement("div", {
    className: "col-span-2 flex gap-2"
  }, React.createElement("button", {
    className: "btn on",
    onClick: start
  }, "Rematch"), React.createElement("button", {
    className: "btn",
    onClick: function onClick() {
      return setPh('setup');
    }
  }, "Change settings"))), React.createElement("div", {
    className: "inset p-3 text-[13px] d"
  }, elim ? 'Three strikes ended the match. Review the lessons for the categories you missed, then rematch.' : 'You survived every question. Raise the difficulty or try another category.'));
  return React.createElement("div", {
    className: "grid gap-3"
  }, React.createElement("div", {
    className: "flex flex-wrap items-center gap-x-4 gap-y-1 mono text-[12px]"
  }, React.createElement("span", {
    className: "g"
  }, "Q ", i + 1, "/", qs.length), React.createElement("span", {
    className: "a"
  }, TIERNAME[q.tier]), React.createElement("span", {
    className: "d"
  }, q.cat), React.createElement("span", {
    className: "ml-auto c"
  }, "Score ", score), React.createElement("span", {
    className: "a"
  }, "Streak \xD7", multOf(streak).toFixed(1), " (", streak, ")"), React.createElement("span", {
    className: "r",
    "aria-label": "".concat(strikes, " of 3 strikes")
  }, [0, 1, 2].map(function (k) {
    return React.createElement("span", {
      key: k
    }, k < strikes ? '✖' : '☐');
  }))), React.createElement("div", {
    className: "inset h-3 overflow-hidden",
    role: "progressbar",
    "aria-valuenow": Math.round(left),
    "aria-valuemax": lim.current
  }, React.createElement("div", {
    style: {
      height: '100%',
      width: frac * 100 + '%',
      background: frac > 0.5 ? 'var(--green)' : frac > 0.25 ? 'var(--amber)' : 'var(--red)'
    }
  })), React.createElement("div", {
    className: "mono text-[12px] d"
  }, dec(left, 1), " s left"), React.createElement("div", {
    className: "text-[16px] leading-snug max-w-3xl"
  }, React.createElement(Sub, {
    t: q.q
  })), React.createElement("div", {
    className: "grid gap-2 md:grid-cols-2"
  }, q.choices.map(function (c, k) {
    var dn = pick !== null,
      good = k === q.ans,
      bad = dn && k === pick && !good;
    return React.createElement("button", {
      key: k,
      disabled: dn,
      onClick: function onClick() {
        return answer(k);
      },
      className: "btn text-left",
      style: {
        padding: '10px 12px',
        fontSize: 14,
        letterSpacing: 0,
        textTransform: 'none',
        borderColor: dn && good ? 'var(--green)' : bad ? 'var(--red)' : 'var(--line)',
        background: dn && good ? '#12261b' : bad ? '#2a1414' : 'var(--panel2)'
      }
    }, React.createElement("span", {
      className: "mono d mr-2"
    }, 'ABCD'[k]), React.createElement(Sub, {
      t: c
    }));
  })), pick !== null && React.createElement("div", {
    className: "inset p-3 grid gap-2",
    role: "status"
  }, React.createElement("div", {
    className: last.good ? 'g' : 'r'
  }, last.good ? "Correct. +".concat(last.pts, " points (\xD7").concat(last.m.toFixed(1), ")") : last.out ? 'Time is up. Strike added.' : 'Not quite. Strike added.', " Answer: ", React.createElement("b", null, 'ABCD'[q.ans], ". ", React.createElement(Sub, {
    t: q.choices[q.ans]
  }))), React.createElement("div", {
    className: "text-[13px]"
  }, React.createElement(Sub, {
    t: q.sol
  })), React.createElement("button", {
    className: "btn on justify-self-start",
    onClick: next
  }, elim ? 'See results' : i + 1 >= qs.length ? 'Finish match' : 'Next question')));
}
export function Platform(_ref47) {
  var go = _ref47.go,
    ctx = _ref47.ctx,
    jump = _ref47.jump,
    st = _ref47.st,
    setSt = _ref47.setSt,
    openComp = _ref47.openComp,
    openFormula = _ref47.openFormula;
  var _useState45 = useState('dash'),
    _useState46 = _slicedToArray(_useState45, 2),
    tab = _useState46[0],
    setTab = _useState46[1],
    _useState47 = useState('P1'),
    _useState48 = _slicedToArray(_useState47, 2),
    cur = _useState48[0],
    setCur = _useState48[1],
    _useState49 = useState('Type /dashboard, /learn [topic], /quizbee or /status'),
    _useState50 = _slicedToArray(_useState49, 2),
    msg = _useState50[0],
    setMsg = _useState50[1];
  var _useState51 = useState(''),
    _useState52 = _slicedToArray(_useState51, 2),
    cmd = _useState52[0],
    setCmd = _useState52[1],
    live = useRef({});
  var openLesson = function openLesson(id) {
    setCur(id);
    setTab('course');
  };
  useEffect(function () {
    if (!jump) return;
    var l = LESSONS.find(function (x) {
      return x.id === jump.id;
    });
    if (!l) return;
    if (isOpen(l.id, st) && st.enrolled.includes(l.track)) {
      setCur(l.id);
      setTab('course');
      setMsg('Launching ' + l.id + ': ' + l.title);
    } else {
      setTab('dash');
      setMsg(l.id + ' is locked or its subject is not enrolled. Pass the previous lesson check first.');
    }
  }, [jump]);
  var run = function run(e) {
    e.preventDefault();
    var _cmd$trim$split = cmd.trim().split(/\s+/),
      _cmd$trim$split2 = _toArray(_cmd$trim$split),
      c = _cmd$trim$split2[0],
      r = _cmd$trim$split2.slice(1),
      arg = r.join(' ').toLowerCase();
    setCmd('');
    if (c === '/dashboard') {
      setTab('dash');
      setMsg('Dashboard loaded.');
    } else if (c === '/quizbee') {
      setTab('bee');
      setMsg('Quiz Bee arena ready.');
    } else if (c === '/status') {
      var _L = live.current || {};
      setMsg("".concat(st.name, ": ").concat(st.xp, " XP \xB7 match score ").concat(_L.score || 0, " \xB7 streak \xD7").concat((_L.mult || 1).toFixed(1), " \xB7 strikes ").concat(_L.strikes || 0, "/3 \xB7 lessons passed ").concat(LESSONS.filter(function (l) {
        return (st.best[l.id] || 0) >= 80;
      }).length, "/").concat(LESSONS.length));
    } else if (c === '/learn') {
      var l = LESSONS.find(function (x) {
        return x.id.toLowerCase() === arg;
      }) || LESSONS.find(function (x) {
        return arg && (x.title.toLowerCase().includes(arg) || x.notes.some(function (n) {
          return n[1].toLowerCase().includes(arg);
        }));
      });
      if (!l) setMsg('No lesson found for "' + arg + '". Try /learn P1, /learn osi or /learn fm.');else if (!isOpen(l.id, st) || !st.enrolled.includes(l.track)) setMsg("".concat(l.id, " is locked or its subject is not enrolled. Pass the previous lesson check first."));else {
        openLesson(l.id);
        setMsg('Launching ' + l.id + ': ' + l.title);
      }
    } else setMsg('Unknown command. Available: /dashboard /learn [topic] /quizbee /status');
  };
  var L = LESSONS.find(function (l) {
    return l.id === cur;
  });
  return React.createElement("div", {
    className: "p-4 grid grid-cols-[minmax(0,1fr)] gap-4"
  }, React.createElement("div", {
    className: "flex flex-wrap items-center gap-2"
  }, [['dash', 'MOD_01 Dashboard'], ['course', 'MOD_02 Course engine'], ['bee', 'MOD_03 Quiz bee'], ['design', 'Design problems'], ['ref', 'Handbook reference']].map(function (_ref48) {
    var _ref49 = _slicedToArray(_ref48, 2),
      k = _ref49[0],
      l = _ref49[1];
    return React.createElement("button", {
      key: k,
      className: "btn ".concat(tab === k ? 'on' : ''),
      onClick: function onClick() {
        return setTab(k);
      }
    }, l);
  }), React.createElement("span", {
    className: "mono text-[12px] a ml-auto"
  }, st.name, " \xB7 ", st.xp, " XP")), React.createElement("form", {
    onSubmit: run,
    className: "flex flex-wrap items-center gap-2"
  }, React.createElement("label", {
    htmlFor: "cmd",
    className: "mono g"
  }, ">"), React.createElement("input", {
    id: "cmd",
    value: cmd,
    onChange: function onChange(e) {
      return setCmd(e.target.value);
    },
    placeholder: "/learn fm",
    className: "mono",
    style: {
      background: '#0c0f12',
      border: '1px solid var(--line)',
      color: 'var(--ink)',
      padding: '6px 8px',
      borderRadius: 3,
      flex: '1 1 200px',
      minWidth: 0
    }
  }), React.createElement("button", {
    className: "btn",
    type: "submit"
  }, "Run")), React.createElement("div", {
    className: "mono text-[12px] c",
    role: "status"
  }, msg), tab === 'dash' && React.createElement(Dashboard, {
    st: st,
    setSt: setSt,
    openLesson: openLesson,
    openTab: setTab,
    live: live
  }), tab === 'course' && React.createElement(Course, {
    lesson: L,
    st: st,
    setSt: setSt,
    ctx: ctx,
    go: go,
    openLesson: openLesson,
    openComp: openComp,
    openFormula: openFormula
  }), tab === 'bee' && React.createElement(Arena, {
    st: st,
    setSt: setSt,
    live: live
  }), tab === 'design' && React.createElement(DesignHub, {
    pre: "s5",
    openFormula: openFormula
  }), tab === 'ref' && React.createElement("div", {
    className: "grid gap-4"
  }, Object.entries(TRACKS).map(function (_ref50) {
    var _ref51 = _slicedToArray(_ref50, 2),
      k = _ref51[0],
      T = _ref51[1];
    return React.createElement("div", {
      key: k,
      className: "grid gap-2"
    }, React.createElement("div", {
      className: "font-semibold uppercase tracking-wider text-[13px]",
      style: {
        color: T.color
      }
    }, T.name), React.createElement("div", {
      className: "grid gap-3 md:grid-cols-2 xl:grid-cols-4"
    }, REF2.filter(function (r) {
      return r[0] === k;
    }).map(function (_ref52) {
      var _ref53 = _slicedToArray(_ref52, 5),
        t2 = _ref53[1],
        pg = _ref53[2],
        m = _ref53[3],
        f = _ref53[4];
      return React.createElement("div", {
        key: t2,
        className: "inset p-3 grid gap-2 content-start"
      }, React.createElement("div", {
        className: "flex justify-between gap-2 items-baseline"
      }, React.createElement("span", {
        className: "g font-semibold text-[13px]"
      }, t2), React.createElement("span", {
        className: "d mono text-[11px] whitespace-nowrap"
      }, pg)), f.map(function (x, i) {
        return React.createElement("div", {
          key: i,
          className: "a text-[12.5px]"
        }, React.createElement(Mx, {
          t: x
        }));
      }), m && React.createElement("button", {
        className: "btn justify-self-start",
        onClick: function onClick() {
          return go(m);
        }
      }, "Try on the bench"));
    })));
  }), React.createElement("div", {
    className: "d text-[12px]"
  }, "Reference pages are PDF pages of ", React.createElement("i", null, "The ECE Handbook: Electronics Systems and Technologies"), ". Questions are original, written from its topics.")));
}
