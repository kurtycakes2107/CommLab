// Module 6: learning competencies
// Recovered from CommsLab v34 (main script lines 5780-6399).
import * as React from 'react';
import { CompPractice, Misconception } from '../practice/practice-ui.js';
import { COMP_FM } from '../practice/problem-data.js';
import { Ring } from './course-platform.js';
import { CDECK, COMPS, LESSONS, LVL, Sub, TRACKS, pgRange, poolAll, refUnit } from './course-content.js';
import { Icon } from '../ui/primitives.js';
import { useEffect, useState } from '../core/react-hooks.js';
import { _defineProperty, _objectSpread, _slicedToArray, _toConsumableArray } from '../core/helpers.js';

export var evid = function evid(c, st) {
  return [].concat(_toConsumableArray(c.lessons.map(function (l) {
    return ['Lesson ' + l + ' check', st.best[l] || 0];
  })), _toConsumableArray(c.chk ? [['Quick check', (st.cc || {})[c.id] || 0]] : []), _toConsumableArray((st.pr || {})[c.id] !== undefined ? [['Practice set (best)', (st.pr || {})[c.id], true]] : []));
};
export var mast = function mast(c, st) {
  var e = evid(c, st);
  return e.length ? Math.round(e.reduce(function (a, x) {
    return a + x[1];
  }, 0) / e.length) : 0;
};
export var mLevel = function mLevel(p) {
  return p >= 80 ? {
    n: 'Proficient',
    c: 'g'
  } : p >= 50 ? {
    n: 'Developing',
    c: 'a'
  } : p > 0 ? {
    n: 'Beginning',
    c: 'r'
  } : {
    n: 'Not started',
    c: 'd'
  };
};
export var compsOf = function compsOf(t) {
  return COMPS.filter(function (c) {
    return c.s === t;
  });
};
export var slideRange = pgRange;
export function CompCheck(_ref60) {
  var c = _ref60.c,
    st = _ref60.st,
    setSt = _ref60.setSt;
  var _useState67 = useState(null),
    _useState68 = _slicedToArray(_useState67, 2),
    chk = _useState68[0],
    setChk = _useState68[1],
    _useState69 = useState(null),
    _useState70 = _slicedToArray(_useState69, 2),
    res = _useState70[0],
    setRes = _useState70[1];
  useEffect(function () {
    setChk(null);
    setRes(null);
  }, [c.id]);
  var prev = (st.cc || {})[c.id] || 0;
  var start = function start() {
    var pool = poolAll().filter(function (q) {
      return q.lesson === c.id;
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
  var lock = function lock(k) {
    return setChk(function (x) {
      return x.pick !== null ? x : _objectSpread(_objectSpread({}, x), {}, {
        pick: k,
        right: x.right + (k === x.qs[x.i].ans ? 1 : 0)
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
      first = prev < 80 && pct >= 80;
    setSt(function (s) {
      return _objectSpread(_objectSpread({}, s), {}, {
        cc: _objectSpread(_objectSpread({}, s.cc || {}), {}, _defineProperty({}, c.id, Math.max((s.cc || {})[c.id] || 0, pct))),
        xp: s.xp + (first ? 50 : 0)
      });
    });
    setRes({
      pct: pct,
      first: first
    });
    setChk(null);
  };
  var q = chk && chk.qs[chk.i];
  return React.createElement("div", {
    className: "panel p-3 grid gap-2"
  }, React.createElement("div", {
    className: "lab a"
  }, "Quick check \xB7 3 questions \xB7 80% to reach proficiency"), !chk && React.createElement("div", {
    className: "flex flex-wrap items-center gap-2"
  }, React.createElement("button", {
    className: "btn on",
    onClick: start
  }, prev || res ? 'Retake quick check' : 'Start quick check'), res && React.createElement("span", {
    className: res.pct >= 80 ? 'g' : 'r',
    role: "status"
  }, res.pct >= 80 ? 'Passed' : 'Not yet', ": ", res.pct, "%", res.first ? ' · +50 XP' : ''), !res && prev > 0 && React.createElement("span", {
    className: "mono text-[12px] d"
  }, "best ", prev, "%")), chk && q && React.createElement("div", {
    className: "grid gap-2"
  }, React.createElement("div", {
    className: "mono text-[12px] d"
  }, "Question ", chk.i + 1, "/", chk.qs.length), React.createElement("div", {
    className: "text-[14px] leading-snug"
  }, React.createElement(Sub, {
    t: q.q
  })), React.createElement("div", {
    className: "grid gap-2"
  }, q.choices.map(function (ch, k) {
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
        opacity: dn && !good && !bad ? .6 : 1
      }
    }, React.createElement(Sub, {
      t: ch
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
  }, chk.i + 1 >= chk.qs.length ? 'Finish check' : 'Next'))));
}
export function CompCard(_ref61) {
  var c = _ref61.c,
    st = _ref61.st,
    setSt = _ref61.setSt,
    open = _ref61.open,
    toggle = _ref61.toggle,
    studyLesson = _ref61.studyLesson,
    openTerm = _ref61.openTerm,
    go = _ref61.go,
    openFormula = _ref61.openFormula;
  var p = mast(c, st),
    L = mLevel(p),
    T = TRACKS[c.s],
    ev = evid(c, st);
  return React.createElement("article", {
    id: 'lc-' + c.id,
    className: "inset",
    style: {
      borderLeft: '3px solid ' + (p >= 80 ? 'var(--green)' : p >= 50 ? 'var(--amber)' : 'var(--line)')
    }
  }, React.createElement("button", {
    "aria-expanded": open,
    "aria-controls": 'lcd-' + c.id,
    onClick: toggle,
    className: "w-full text-left p-3 flex flex-wrap gap-x-3 gap-y-1 items-start",
    style: {
      background: 'none',
      border: 0,
      color: 'inherit',
      cursor: 'pointer',
      font: 'inherit'
    }
  }, React.createElement("span", {
    className: "mono text-[12px] pt-[2px]",
    style: {
      color: T.color,
      minWidth: 40
    }
  }, c.id), React.createElement("span", {
    className: "flex-1 text-[13.5px] leading-snug",
    style: {
      minWidth: 180
    }
  }, React.createElement("span", {
    className: "d"
  }, "The learner can "), c.t), React.createElement("span", {
    className: "mono text-[11.5px] whitespace-nowrap pt-[2px] pl-[52px] sm:pl-0 ".concat(L.c)
  }, L.n, p ? ' · ' + p + '%' : '')), open && React.createElement("div", {
    id: 'lcd-' + c.id,
    className: "px-3 pb-3 grid gap-3 text-[12.5px]"
  }, React.createElement("div", {
    className: "flex flex-wrap gap-x-4 gap-y-1"
  }, React.createElement("span", null, React.createElement("span", {
    className: "d"
  }, "Level "), LVL[c.lv]), React.createElement("span", null, React.createElement("span", {
    className: "d"
  }, "Unit "), c.unit)), React.createElement("div", {
    className: "grid gap-1"
  }, React.createElement("div", {
    className: "lab"
  }, "Evidence"), ev.map(function (_ref62) {
    var _ref63 = _slicedToArray(_ref62, 3),
      n = _ref63[0],
      v = _ref63[1],
      tk = _ref63[2];
    return React.createElement("div", {
      key: n,
      className: "grid gap-1"
    }, React.createElement("div", {
      className: "flex justify-between gap-2"
    }, React.createElement("span", null, n), React.createElement("span", {
      className: "mono"
    }, v || tk ? v + '%' : 'not taken')), React.createElement("div", {
      className: "h-1.5 overflow-hidden",
      style: {
        background: 'var(--line)',
        borderRadius: 2
      }
    }, React.createElement("div", {
      style: {
        height: '100%',
        width: v + '%',
        background: v >= 80 ? 'var(--green)' : 'var(--amber)'
      }
    })));
  }), React.createElement("div", {
    className: "d text-[11.5px]"
  }, "Mastery is the average of the evidence above. 80% or more is proficient.")), React.createElement("div", {
    className: "grid gap-1"
  }, React.createElement("div", {
    className: "lab"
  }, "Reference ", _toConsumableArray(new Set(c.refs.map(function (r) {
    return refUnit(r.d);
  }))).join(' and ')), c.refs.map(function (r) {
    return React.createElement("div", {
      key: r.d + r.p,
      className: "flex flex-wrap gap-x-2"
    }, React.createElement("span", {
      className: "mono c"
    }, CDECK[r.d].code, " \xB7 ", refUnit(r.d), " ", slideRange(r.p)), React.createElement("span", {
      className: "d"
    }, CDECK[r.d].name));
  })), c.terms.length > 0 && React.createElement("div", {
    className: "grid gap-1"
  }, React.createElement("div", {
    className: "lab"
  }, "Key terms"), React.createElement("div", {
    className: "flex flex-wrap gap-1"
  }, c.terms.map(function (t) {
    return React.createElement("button", {
      key: t,
      className: "btn",
      style: {
        textTransform: 'none',
        letterSpacing: 0,
        padding: '2px 7px'
      },
      onClick: function onClick() {
        return openTerm(t);
      }
    }, t);
  }))), React.createElement("div", {
    className: "flex flex-wrap items-center gap-2"
  }, c.lessons.map(function (id) {
    var l = LESSONS.find(function (x) {
      return x.id === id;
    });
    return React.createElement("button", {
      key: id,
      className: "btn on cy",
      onClick: function onClick() {
        return studyLesson(id);
      }
    }, React.createElement("span", {
      className: "inline-flex items-center gap-1"
    }, React.createElement(Icon, {
      name: "GraduationCap",
      size: 13
    }), "Study ", id));
  }), c.rel.map(function (id) {
    var l = LESSONS.find(function (x) {
      return x.id === id;
    });
    return React.createElement("button", {
      key: id,
      className: "btn",
      title: l.title,
      onClick: function onClick() {
        return studyLesson(id);
      }
    }, "Review ", id);
  }), c.bench && React.createElement("button", {
    className: "btn",
    onClick: function onClick() {
      return go(c.bench);
    }
  }, "Open bench")), c.chk && React.createElement(CompCheck, {
    c: c,
    st: st,
    setSt: setSt
  }), COMP_FM[c.id] && React.createElement(CompPractice, {
    c: c,
    st: st,
    setSt: setSt,
    openFormula: openFormula
  }), React.createElement(Misconception, {
    id: c.id
  })));
}
export function Competencies(_ref64) {
  var st = _ref64.st,
    setSt = _ref64.setSt,
    studyLesson = _ref64.studyLesson,
    openTerm = _ref64.openTerm,
    go = _ref64.go,
    jump = _ref64.jump,
    openFormula = _ref64.openFormula;
  var _useState71 = useState('P'),
    _useState72 = _slicedToArray(_useState71, 2),
    sub = _useState72[0],
    setSub = _useState72[1],
    _useState73 = useState('ALL'),
    _useState74 = _slicedToArray(_useState73, 2),
    stat = _useState74[0],
    setStat = _useState74[1],
    _useState75 = useState(''),
    _useState76 = _slicedToArray(_useState75, 2),
    q = _useState76[0],
    setQ = _useState76[1],
    _useState77 = useState(''),
    _useState78 = _slicedToArray(_useState77, 2),
    openId = _useState78[0],
    setOpenId = _useState78[1];
  useEffect(function () {
    if (!jump) return;
    var c = COMPS.find(function (x) {
      return x.id === jump.id;
    });
    if (!c) return;
    setSub(c.s);
    setStat('ALL');
    setQ('');
    setOpenId(c.id);
    var id = setTimeout(function () {
      var el = document.getElementById('lc-' + c.id);
      if (el) el.scrollIntoView({
        block: 'center',
        behavior: 'smooth'
      });
    }, 80);
    return function () {
      return clearTimeout(id);
    };
  }, [jump]);
  var all = COMPS.map(function (c) {
    return {
      c: c,
      p: mast(c, st)
    };
  });
  var prof = all.filter(function (x) {
      return x.p >= 80;
    }).length,
    overall = Math.round(all.reduce(function (a, x) {
      return a + x.p;
    }, 0) / all.length);
  var bySub = function bySub(t) {
    var a = all.filter(function (x) {
      return x.c.s === t;
    });
    return {
      n: a.length,
      prof: a.filter(function (x) {
        return x.p >= 80;
      }).length,
      avg: Math.round(a.reduce(function (s, x) {
        return s + x.p;
      }, 0) / a.length)
    };
  };
  var ql = q.trim().toLowerCase();
  var match = function match(_ref65) {
    var c = _ref65.c,
      p = _ref65.p;
    return (sub === 'ALL' || c.s === sub) && (stat === 'ALL' || (stat === 'NEW' ? p === 0 : stat === 'PROG' ? p > 0 && p < 80 : p >= 80)) && (!ql || (c.id + ' ' + c.t + ' ' + c.unit + ' ' + c.terms.join(' ')).toLowerCase().includes(ql));
  };
  var shown = all.filter(match);
  var groups = [];
  shown.forEach(function (x) {
    var key = x.c.s + '|' + x.c.unit;
    var g = groups.find(function (y) {
      return y.key === key;
    });
    if (!g) {
      g = {
        key: key,
        s: x.c.s,
        unit: x.c.unit,
        items: []
      };
      groups.push(g);
    }
    g.items.push(x);
  });
  return React.createElement("div", {
    className: "p-4 grid gap-4"
  }, React.createElement("div", {
    className: "grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]"
  }, React.createElement("div", {
    className: "inset p-4 flex flex-wrap items-center gap-4"
  }, React.createElement(Ring, {
    pct: overall
  }), React.createElement("div", {
    className: "grid gap-1 min-w-0 flex-1",
    style: {
      minWidth: 170
    }
  }, React.createElement("div", {
    className: "lab"
  }, "Competency mastery"), React.createElement("div", {
    className: "mono text-[13px]"
  }, React.createElement("span", {
    className: "g"
  }, prof), " ", React.createElement("span", {
    className: "d"
  }, "of ", COMPS.length, " proficient")), React.createElement("div", {
    className: "mono text-[12px] d"
  }, COMPS.filter(function (c) {
    return c.chk;
  }).length, " use a quick check \xB7 ", COMPS.filter(function (c) {
    return c.lessons.length;
  }).length, " use lesson checks"))), React.createElement("div", {
    className: "inset p-3 grid gap-2 content-start"
  }, React.createElement("div", {
    className: "lab"
  }, "By subject"), Object.entries(TRACKS).map(function (_ref66) {
    var _ref67 = _slicedToArray(_ref66, 2),
      t = _ref67[0],
      T = _ref67[1];
    var b = bySub(t);
    return React.createElement("button", {
      key: t,
      onClick: function onClick() {
        return setSub(t);
      },
      className: "grid gap-1 text-left",
      style: {
        background: 'none',
        border: 0,
        color: 'inherit',
        cursor: 'pointer',
        padding: 0,
        font: 'inherit'
      },
      "aria-label": "Show ".concat(T.name, " competencies")
    }, React.createElement("div", {
      className: "flex justify-between gap-2 text-[12.5px]"
    }, React.createElement("span", {
      style: {
        color: T.color
      }
    }, T.name), React.createElement("span", {
      className: "mono"
    }, b.prof, "/", b.n, " \xB7 ", b.avg, "%")), React.createElement("div", {
      className: "h-2 overflow-hidden",
      style: {
        background: 'var(--line)',
        borderRadius: 2
      }
    }, React.createElement("div", {
      style: {
        height: '100%',
        width: b.avg + '%',
        background: T.color
      }
    })));
  }))), React.createElement("p", {
    className: "d text-[12.5px] leading-relaxed max-w-3xl m-0"
  }, "Each competency is a statement of what the learner can do, written from the chapter structure of the course decks. It points to the slides (or, for topics the decks do not cover, the textbook pages) that cover it, the glossary terms it uses, and the lessons or quick check that measure it. Slide and page numbers are PDF page numbers."), React.createElement("details", {
    className: "inset p-3 text-[12.5px]"
  }, React.createElement("summary", {
    className: "cursor-pointer lab"
  }, "Reference decks (", Object.keys(CDECK).length, ")"), React.createElement("div", {
    className: "grid gap-1 mt-2"
  }, Object.entries(CDECK).map(function (_ref68) {
    var _ref69 = _slicedToArray(_ref68, 2),
      k = _ref69[0],
      d = _ref69[1];
    return React.createElement("div", {
      key: k,
      className: "flex flex-wrap gap-x-3"
    }, React.createElement("span", {
      className: "mono c"
    }, d.code), React.createElement("span", null, d.name), React.createElement("span", {
      className: "d"
    }, d.n, " ", refUnit(k), " \xB7 ", COMPS.filter(function (c) {
      return c.refs.some(function (r) {
        return r.d === k;
      });
    }).length, " competencies"));
  }))), React.createElement("div", {
    className: "grid gap-3"
  }, React.createElement("div", {
    className: "flex flex-wrap gap-2",
    role: "group",
    "aria-label": "Subject filter"
  }, React.createElement("button", {
    className: "btn ".concat(sub === 'ALL' ? 'on' : ''),
    onClick: function onClick() {
      return setSub('ALL');
    }
  }, "All subjects"), Object.entries(TRACKS).map(function (_ref70) {
    var _ref71 = _slicedToArray(_ref70, 2),
      k = _ref71[0],
      T = _ref71[1];
    return React.createElement("button", {
      key: k,
      className: "btn ".concat(sub === k ? 'on' : ''),
      onClick: function onClick() {
        return setSub(k);
      }
    }, T.name);
  })), React.createElement("div", {
    className: "flex flex-wrap items-center gap-2",
    role: "group",
    "aria-label": "Status filter"
  }, [['ALL', 'All'], ['NEW', 'Not started'], ['PROG', 'In progress'], ['DONE', 'Proficient']].map(function (_ref72) {
    var _ref73 = _slicedToArray(_ref72, 2),
      k = _ref73[0],
      l = _ref73[1];
    return React.createElement("button", {
      key: k,
      className: "btn ".concat(stat === k ? 'on cy' : ''),
      onClick: function onClick() {
        return setStat(k);
      }
    }, l);
  }), React.createElement("label", {
    htmlFor: "csearch",
    className: "sr-only",
    style: {
      position: 'absolute',
      left: -9999
    }
  }, "Search competencies"), React.createElement("input", {
    id: "csearch",
    type: "search",
    value: q,
    onChange: function onChange(e) {
      return setQ(e.target.value);
    },
    placeholder: "Search e.g. VSWR, VLAN, Huffman",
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
  })), React.createElement("div", {
    className: "mono text-[12px] d",
    role: "status"
  }, "Showing ", shown.length, " of ", COMPS.length, " competencies")), shown.length === 0 && React.createElement("div", {
    className: "inset p-4 d"
  }, "No competencies match these filters."), groups.map(function (g) {
    return React.createElement("div", {
      key: g.key,
      className: "grid gap-2"
    }, React.createElement("div", {
      className: "flex flex-wrap items-baseline gap-2",
      style: {
        borderBottom: '1px solid var(--line)'
      }
    }, React.createElement("span", {
      className: "text-[13px] font-semibold"
    }, g.unit), sub === 'ALL' && React.createElement("span", {
      className: "text-[11px] uppercase tracking-wider",
      style: {
        color: TRACKS[g.s].color
      }
    }, TRACKS[g.s].name), React.createElement("span", {
      className: "mono d text-[11.5px] ml-auto"
    }, CDECK[g.items[0].c.refs[0].d].code, " \xB7 ", refUnit(g.items[0].c.refs[0].d), " ", slideRange(g.items[0].c.refs[0].p))), React.createElement("div", {
      className: "grid gap-2 md:grid-cols-2 items-start"
    }, g.items.map(function (_ref74) {
      var c = _ref74.c;
      return React.createElement(CompCard, {
        key: c.id,
        c: c,
        st: st,
        setSt: setSt,
        open: openId === c.id,
        toggle: function toggle() {
          return setOpenId(openId === c.id ? '' : c.id);
        },
        studyLesson: studyLesson,
        openTerm: openTerm,
        go: go,
        openFormula: openFormula
      });
    })));
  }));
}
