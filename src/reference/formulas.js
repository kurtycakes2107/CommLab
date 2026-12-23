// Module 7: formula library UI (cards, calculators, tables)
// Recovered from CommsLab v34 (main script lines 7588-8208).
import * as React from 'react';
import { simTake } from '../practice/figures.js';
import { DesignHub, PracticeBox, TopicLimits } from '../practice/practice-ui.js';
import { DEP, DS } from '../practice/problem-data.js';
import { CONSTS, FORMS, FTABLES, F_INPUT, F_SUBS, fNorm, fnum } from './formula-data.js';
import { readInputs, unitChoices } from './calc-units.js';
import { GL } from '../learn/glossary-data.js';
import { TRACKS } from '../learn/course-content.js';
import { Mx } from '../ui/math-layout.js';
import { Icon, M } from '../ui/primitives.js';
import { useEffect, useState } from '../core/react-hooks.js';
import { _defineProperty, _objectSpread, _slicedToArray } from '../core/helpers.js';

export function Rx(_ref75) {
  var t = _ref75.t;
  return React.createElement("span", null, String(t).split(/(_\{[^}]*\}|\^\{[^}]*\})/g).map(function (p, i) {
    return p.startsWith('_{') ? React.createElement("sub", {
      key: i
    }, p.slice(2, -1)) : p.startsWith('^{') ? React.createElement("sup", {
      key: i
    }, p.slice(2, -1)) : React.createElement(React.Fragment, {
      key: i
    }, p);
  }));
}
export function FCalc(_ref76) {
  var e = _ref76.e;
  var c = e.calc;
  var init = function init() {
    return Object.fromEntries(c.i.map(function (a) {
      return [a[0], String(a[3])];
    }));
  };
  var _useState79 = useState(function () {
      return _objectSpread(_objectSpread({}, init()), simTake(e.id));
    }),
    _useState80 = _slicedToArray(_useState79, 2),
    raw = _useState80[0],
    setRaw = _useState80[1];
  var _useUnits = useState({}),
    units = _useUnits[0],
    setUnits = _useUnits[1];
  var _inp = readInputs(c, raw, units),
    val = _inp.val,
    ok = _inp.ok,
    notes = _inp.notes;
  var out = null;
  if (ok) {
    try {
      out = c.o(val);
    } catch (err) {
      out = null;
    }
  }
  return React.createElement("div", {
    className: "inset p-2 grid grid-cols-[minmax(0,1fr)] gap-2",
    style: {
      borderColor: 'var(--cyan)'
    }
  }, React.createElement("div", {
    className: "grid gap-2 grid-cols-2 sm:grid-cols-3"
  }, c.i.map(function (a) {
    return React.createElement("div", {
      key: a[0],
      className: "grid gap-1 min-w-0 content-start",
      style: a[4] === 'text' ? {
        gridColumn: '1 / -1'
      } : undefined
    }, React.createElement("label", {
      htmlFor: e.id + '-' + a[0],
      className: "lab",
      style: {
        textTransform: 'none',
        letterSpacing: 0,
        fontSize: 12
      }
    }, React.createElement(Rx, {
      t: a[1]
    }), a[2] && React.createElement("span", {
      className: "d"
    }, " (", a[2], ")")), React.createElement("input", {
      id: e.id + '-' + a[0],
      className: "mono",
      type: a[4] === 'text' ? 'text' : 'number',
      step: "any",
      inputMode: a[4] === 'text' ? 'text' : 'decimal',
      value: raw[a[0]],
      style: F_INPUT,
      onChange: function onChange(ev) {
        var x = ev.target.value;
        setRaw(function (r) {
          return _objectSpread(_objectSpread({}, r), {}, _defineProperty({}, a[0], x));
        });
      }
    }), a[4] !== 'text' && unitChoices(a[2]) && React.createElement("select", {
      "data-added": "unit-select",
      id: e.id + '-' + a[0] + '-unit',
      "aria-label": 'Unit of ' + String(a[1]).replace(/[_^]\{([^}]*)\}/g, '$1') + ' (the formula uses ' + a[2] + ')',
      className: "mono",
      value: units[a[0]] || a[2],
      style: _objectSpread(_objectSpread({}, F_INPUT), {}, {
        width: 'auto',
        justifySelf: 'start',
        fontSize: 12,
        padding: '3px 6px',
        minHeight: 28
      }),
      onChange: function onChange(ev) {
        var u = ev.target.value;
        setUnits(function (r) {
          return _objectSpread(_objectSpread({}, r), {}, _defineProperty({}, a[0], u));
        });
      }
    }, unitChoices(a[2]).map(function (u) {
      return React.createElement("option", {
        key: u,
        value: u
      }, u);
    })), notes[a[0]] && React.createElement("div", {
      "data-added": "unit-note",
      className: "d",
      style: {
        fontSize: 11.5
      }
    }, notes[a[0]]));
  })), React.createElement("div", {
    className: "grid gap-2 grid-cols-2 sm:grid-cols-3",
    role: "status",
    "aria-live": "polite"
  }, out ? out.map(function (r, i) {
    return React.createElement("div", {
      key: i,
      className: "min-w-0 px-2 py-1",
      style: {
        border: '1px solid var(--line)',
        borderRadius: 3,
        gridColumn: typeof r[1] === 'string' && r[1].length > 14 ? '1 / -1' : undefined
      }
    }, React.createElement("div", {
      className: "lab",
      style: {
        textTransform: 'none',
        letterSpacing: 0,
        fontSize: 11.5
      }
    }, React.createElement(Rx, {
      t: r[0]
    })), React.createElement("div", {
      className: "mono g text-[14px] break-words"
    }, fnum(r[1]), r[2] && React.createElement("span", {
      className: "d text-[11.5px]"
    }, " ", React.createElement(Rx, {
      t: r[2]
    }))));
  }) : React.createElement("div", {
    className: "d text-[12.5px]",
    style: {
      gridColumn: '1 / -1'
    }
  }, "Enter a number in every field to see the result.")), React.createElement("button", {
    className: "btn justify-self-start",
    onClick: function onClick() {
      setUnits({});
      return setRaw(init());
    }
  }, "Reset values"));
}
export function FormCard(_ref77) {
  var e = _ref77.e,
    openTerm = _ref77.openTerm,
    jump = _ref77.jump;
  var _useState81 = useState(false),
    _useState82 = _slicedToArray(_useState81, 2),
    open = _useState82[0],
    setOpen = _useState82[1],
    _useState83 = useState(false),
    _useState84 = _slicedToArray(_useState83, 2),
    pr = _useState84[0],
    setPr = _useState84[1],
    _useState85 = useState(false),
    _useState86 = _slicedToArray(_useState85, 2),
    hi = _useState86[0],
    setHi = _useState86[1],
    _useState87 = useState(0),
    _useState88 = _slicedToArray(_useState87, 2),
    ck = _useState88[0],
    setCk = _useState88[1];
  useEffect(function () {
    if (jump && jump.id === e.id) {
      if (jump.mode === 'practice' && DS[e.id]) setPr(true);else if (e.calc) {
        setOpen(true);
        setCk(jump.n);
      }
      setHi(true);
      var t = setTimeout(function () {
        return setHi(false);
      }, 2600);
      return function () {
        return clearTimeout(t);
      };
    }
  }, [jump]);
  var T = TRACKS[e.s],
    eqs = e.x.split(/\s+;\s+/);
  var hasGl = e.gl && GL.some(function (g) {
    return g.t === e.gl;
  });
  return React.createElement("article", {
    id: 'f-' + e.id,
    className: "inset p-3 grid grid-cols-[minmax(0,1fr)] gap-2 content-start min-w-0",
    style: hi ? {
      borderColor: 'var(--cyan)',
      boxShadow: '0 0 0 2px var(--cyan)',
      transition: 'box-shadow .2s'
    } : undefined
  }, React.createElement("div", {
    className: "flex flex-wrap items-baseline gap-x-2 gap-y-1"
  }, React.createElement("h3", {
    className: "m-0 text-[15px] font-semibold"
  }, React.createElement(Rx, {
    t: e.name
  })), React.createElement("span", {
    className: "mono d text-[11px] ml-auto whitespace-nowrap",
    title: "Page of the formula sheet (est.pdf)"
  }, "sheet p.", e.pg)), React.createElement("div", {
    className: "mono a text-[13.5px] leading-relaxed break-words grid grid-cols-[minmax(0,1fr)] gap-1",
    style: {
      background: '#10151a',
      border: '1px solid var(--line)',
      borderRadius: 3,
      padding: '8px 10px'
    }
  }, eqs.map(function (q, i) {
    return React.createElement("div", {
      key: i
    }, React.createElement(Mx, {
      t: q
    }));
  })), e.v.length > 0 && React.createElement("dl", {
    className: "m-0 grid gap-x-3 gap-y-0.5 text-[12.5px]",
    style: {
      gridTemplateColumns: 'fit-content(55%) minmax(0,1fr)'
    }
  }, e.v.map(function (a, i) {
    return React.createElement(React.Fragment, {
      key: i
    }, React.createElement("dt", {
      className: "mono c"
    }, React.createElement(Rx, {
      t: a[0]
    })), React.createElement("dd", {
      className: "m-0 d leading-snug"
    }, React.createElement(Rx, {
      t: a[1]
    })));
  })), e.note && React.createElement("p", {
    className: "m-0 text-[12.5px] leading-relaxed",
    style: {
      color: 'var(--ink)'
    }
  }, React.createElement(Rx, {
    t: e.note
  })), e.fix && React.createElement("div", {
    className: "text-[12.5px] leading-relaxed",
    style: {
      borderLeft: '3px solid var(--amber)',
      paddingLeft: 8
    }
  }, React.createElement("span", {
    className: "a"
  }, "Corrected from the sheet. "), React.createElement(Rx, {
    t: e.fix
  })), React.createElement("div", {
    className: "flex flex-wrap gap-2 items-center"
  }, e.calc && React.createElement("button", {
    className: "btn ".concat(open ? 'on cy' : ''),
    "aria-expanded": open,
    onClick: function onClick() {
      return setOpen(!open);
    }
  }, React.createElement("span", {
    className: "inline-flex items-center gap-1"
  }, React.createElement(Icon, {
    name: "Calculator",
    size: 13
  }), open ? 'Hide calculator' : 'Try it')), DEP.has(e.id) && React.createElement("button", {
    className: "btn ".concat(pr ? 'on am' : ''),
    "aria-expanded": pr,
    onClick: function onClick() {
      return setPr(!pr);
    }
  }, React.createElement("span", {
    className: "inline-flex items-center gap-1"
  }, React.createElement(Icon, {
    name: "PencilRuler",
    size: 13
  }), pr ? 'Hide practice' : 'Practice')), hasGl && React.createElement("button", {
    className: "btn",
    style: {
      textTransform: 'none',
      letterSpacing: 0
    },
    onClick: function onClick() {
      return openTerm(e.gl);
    }
  }, React.createElement("span", {
    className: "inline-flex items-center gap-1"
  }, React.createElement(Icon, {
    name: "BookOpen",
    size: 13
  }), "Glossary: ", e.gl))), open && e.calc && React.createElement(FCalc, {
    key: ck,
    e: e
  }), pr && DEP.has(e.id) && React.createElement(PracticeBox, {
    fid: e.id
  }));
}
export function FTable(_ref78) {
  var t = _ref78.t;
  var T = TRACKS[t.s];
  return React.createElement("div", {
    className: "inset p-3 grid grid-cols-[minmax(0,1fr)] gap-2 content-start min-w-0"
  }, React.createElement("div", {
    className: "flex flex-wrap items-baseline gap-x-2"
  }, React.createElement("h3", {
    className: "m-0 text-[15px] font-semibold"
  }, t.title), React.createElement("span", {
    className: "text-[11px] uppercase tracking-wider",
    style: {
      color: T.color
    }
  }, T.name), React.createElement("span", {
    className: "mono d text-[11px] ml-auto"
  }, "sheet p.", t.pg)), React.createElement("div", {
    style: {
      overflowX: 'auto'
    }
  }, React.createElement("table", {
    className: "text-[12.5px]",
    style: {
      borderCollapse: 'collapse',
      minWidth: '100%'
    }
  }, React.createElement("thead", null, React.createElement("tr", null, t.cols.map(function (c, i) {
    return React.createElement("th", {
      key: i,
      scope: "col",
      className: "lab text-left",
      style: {
        padding: '4px 8px',
        borderBottom: '1px solid var(--line)',
        whiteSpace: 'nowrap'
      }
    }, c);
  }))), React.createElement("tbody", null, t.rows.map(function (r, i) {
    return React.createElement("tr", {
      key: i
    }, r.map(function (c, j) {
      return j === 0 ? React.createElement("th", {
        key: j,
        scope: "row",
        className: "text-left font-semibold",
        style: {
          padding: '4px 8px',
          borderBottom: '1px solid var(--line)',
          whiteSpace: 'nowrap',
          verticalAlign: 'top'
        }
      }, React.createElement(Rx, {
        t: c
      })) : React.createElement("td", {
        key: j,
        style: {
          padding: '4px 8px',
          borderBottom: '1px solid var(--line)',
          verticalAlign: 'top'
        }
      }, React.createElement(Rx, {
        t: c
      }));
    }));
  })))), t.note && React.createElement("p", {
    className: "m-0 d text-[12.5px] leading-relaxed"
  }, React.createElement(Rx, {
    t: t.note
  })));
}
export function Formulas(_ref79) {
  var openTerm = _ref79.openTerm,
    jump = _ref79.jump;
  var _useState89 = useState(''),
    _useState90 = _slicedToArray(_useState89, 2),
    q = _useState90[0],
    setQ = _useState90[1],
    _useState91 = useState('ALL'),
    _useState92 = _slicedToArray(_useState91, 2),
    sub = _useState92[0],
    setSub = _useState92[1],
    _useState93 = useState(false),
    _useState94 = _slicedToArray(_useState93, 2),
    calcOnly = _useState94[0],
    setCalcOnly = _useState94[1],
    _useState95 = useState('f'),
    _useState96 = _slicedToArray(_useState95, 2),
    tab = _useState96[0],
    setTab = _useState96[1],
    _useState97 = useState(null),
    _useState98 = _slicedToArray(_useState97, 2),
    jmp = _useState98[0],
    setJmp = _useState98[1];
  useEffect(function () {
    if (jump) setJmp(jump);
  }, [jump]);
  useEffect(function () {
    if (!jmp) return;
    setTab('f');
    setSub('ALL');
    setQ('');
    setCalcOnly(false);
    var a = setTimeout(function () {
        var el = document.getElementById('f-' + jmp.id);
        if (el) el.scrollIntoView({
          block: 'center',
          behavior: 'smooth'
        });
      }, 140),
      b = setTimeout(function () {
        return setJmp(null);
      }, 3200);
    return function () {
      clearTimeout(a);
      clearTimeout(b);
    };
  }, [jmp]);
  var focusForm = function focusForm(id, mode) {
    return setJmp({
      id: id,
      mode: mode || 'calc',
      n: Date.now()
    });
  };
  var ql = fNorm(q.trim());
  var hay = function hay(e) {
    return fNorm(e.name + ' ' + e.x + ' ' + e.topic + ' ' + e.note + ' ' + e.fix + ' ' + e.v.map(function (a) {
      return a.join(' ');
    }).join(' '));
  };
  var shown = FORMS.filter(function (e) {
    return (sub === 'ALL' || e.s === sub) && (!calcOnly || e.calc) && (!ql || hay(e).includes(ql));
  });
  var tshown = FTABLES.filter(function (t) {
    return (sub === 'ALL' || t.s === sub) && (!ql || fNorm(t.title + ' ' + t.cols.join(' ') + ' ' + t.rows.map(function (r) {
      return r.join(' ');
    }).join(' ')).includes(ql));
  });
  var bySub = {};
  shown.forEach(function (e) {
    var s = bySub[e.s] = bySub[e.s] || {};
    (s[e.topic] = s[e.topic] || []).push(e);
  });
  var fixes = FORMS.filter(function (e) {
    return e.fix;
  });
  var nCalc = FORMS.filter(function (e) {
    return e.calc;
  }).length;
  return React.createElement("div", {
    className: "p-4 grid gap-4"
  }, React.createElement("div", {
    className: "grid gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]"
  }, React.createElement("div", {
    className: "grid gap-3 content-start"
  }, React.createElement("div", {
    className: "grid gap-1"
  }, React.createElement("label", {
    htmlFor: "fsearch",
    className: "lab"
  }, "Search formulas, symbols and variables"), React.createElement("input", {
    id: "fsearch",
    type: "search",
    value: q,
    onChange: function onChange(e) {
      return setQ(e.target.value);
    },
    placeholder: "e.g. Friis, Carson, SWR, Nyquist, f_b",
    className: "mono",
    style: _objectSpread(_objectSpread({}, F_INPUT), {}, {
      padding: '8px 10px'
    })
  })), React.createElement("div", {
    className: "flex flex-wrap gap-2"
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
    className: "flex flex-wrap gap-2 items-center"
  }, React.createElement("div", {
    className: "flex gap-1",
    role: "tablist",
    "aria-label": "Formula sheet views"
  }, React.createElement("button", {
    role: "tab",
    "aria-selected": tab === 'f',
    className: "btn ".concat(tab === 'f' ? 'on cy' : ''),
    onClick: function onClick() {
      return setTab('f');
    }
  }, "Formulas"), React.createElement("button", {
    role: "tab",
    "aria-selected": tab === 't',
    className: "btn ".concat(tab === 't' ? 'on cy' : ''),
    onClick: function onClick() {
      return setTab('t');
    }
  }, "Tables"), React.createElement("button", {
    role: "tab",
    "aria-selected": tab === 'd',
    className: "btn ".concat(tab === 'd' ? 'on cy' : ''),
    onClick: function onClick() {
      return setTab('d');
    }
  }, "Design problems")), tab === 'f' && React.createElement("button", {
    className: "btn ".concat(calcOnly ? 'on am' : ''),
    "aria-pressed": calcOnly,
    onClick: function onClick() {
      return setCalcOnly(!calcOnly);
    }
  }, React.createElement("span", {
    className: "inline-flex items-center gap-1"
  }, React.createElement(Icon, {
    name: "Calculator",
    size: 13
  }), "Calculators only"))), React.createElement("div", {
    className: "mono text-[12px] d",
    role: "status"
  }, tab === 'f' ? "Showing ".concat(shown.length, " of ").concat(FORMS.length, " formulas (").concat(nCalc, " with calculators; every formula has numeric and worded practice problems)") : tab === 't' ? "Showing ".concat(tshown.length, " of ").concat(FTABLES.length, " tables") : "".concat(DEP.design.filter(function (d) {
    return sub === 'ALL' || d.s === sub;
  }).length, " design problems"), ql && tab !== 'd' ? " matching \"".concat(q.trim(), "\"") : '')), React.createElement("div", {
    className: "inset p-3 grid gap-2 content-start"
  }, React.createElement("div", {
    className: "lab g"
  }, "Constants on the sheet"), React.createElement("div", {
    className: "grid gap-x-4 gap-y-1 text-[12.5px] sm:grid-cols-2"
  }, CONSTS.map(function (c) {
    return React.createElement("div", {
      key: c[0],
      className: "flex flex-wrap items-baseline gap-x-2 min-w-0"
    }, React.createElement("span", {
      className: "mono c"
    }, React.createElement(M, {
      t: c[0]
    })), React.createElement("span", {
      className: "d"
    }, c[1]), React.createElement("span", {
      className: "mono a ml-auto"
    }, React.createElement(M, {
      t: c[2]
    })));
  })), React.createElement("details", {
    className: "text-[12.5px]"
  }, React.createElement("summary", {
    className: "cursor-pointer a"
  }, "Corrected from the sheet (", fixes.length, ")"), React.createElement("ul", {
    className: "m-0 mt-2 pl-4 grid gap-1 d leading-snug"
  }, fixes.map(function (e) {
    return React.createElement("li", {
      key: e.id
    }, React.createElement("span", {
      style: {
        color: 'var(--ink)'
      }
    }, React.createElement(Rx, {
      t: e.name
    })), ": ", React.createElement(Rx, {
      t: e.fix
    }));
  }))))), tab === 'f' && shown.length === 0 && React.createElement("div", {
    className: "inset p-4 d"
  }, "No formulas match. Try a shorter search, or clear the subject filter."), tab === 'f' && F_SUBS.filter(function (s) {
    return bySub[s];
  }).map(function (s) {
    return React.createElement("div", {
      key: s,
      className: "grid gap-3"
    }, React.createElement("div", {
      className: "flex flex-wrap items-baseline gap-2",
      style: {
        borderBottom: '1px solid var(--line)'
      }
    }, React.createElement("span", {
      className: "mono text-[17px]",
      style: {
        color: TRACKS[s].color
      }
    }, s), React.createElement("span", {
      className: "text-[14px] font-semibold"
    }, TRACKS[s].name), React.createElement("span", {
      className: "mono d text-[11.5px] ml-auto"
    }, Object.values(bySub[s]).reduce(function (n, a) {
      return n + a.length;
    }, 0), " formulas")), Object.entries(bySub[s]).map(function (_ref80) {
      var _ref81 = _slicedToArray(_ref80, 2),
        topic = _ref81[0],
        list = _ref81[1];
      return React.createElement("div", {
        key: topic,
        className: "grid gap-2"
      }, React.createElement("div", {
        className: "lab",
        style: {
          color: 'var(--dim)'
        }
      }, topic), React.createElement(TopicLimits, {
        topic: topic
      }), React.createElement("div", {
        className: "grid gap-3 md:grid-cols-2 items-start"
      }, list.map(function (e) {
        return React.createElement(FormCard, {
          key: e.id,
          e: e,
          openTerm: openTerm,
          jump: jmp
        });
      })));
    }));
  }), tab === 't' && tshown.length === 0 && React.createElement("div", {
    className: "inset p-4 d"
  }, "No tables match."), tab === 't' && React.createElement("div", {
    className: "grid gap-3 md:grid-cols-2 items-start"
  }, tshown.map(function (t) {
    return React.createElement(FTable, {
      key: t.id,
      t: t
    });
  })), tab === 'd' && React.createElement(DesignHub, {
    pre: "s7",
    subject: sub,
    openFormula: focusForm
  }));
}
