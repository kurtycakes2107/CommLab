// Module 8: glossary
// Recovered from CommsLab v34 (main script lines 5451-5779).
import * as React from 'react';
import { AU } from '../review/content-review.js';
import { AUD } from '../review/audit-data.js';
import { GDrill } from './glossary-drill.js';
import { Confusables } from '../practice/practice-ui.js';
import { CONFUSE } from '../practice/problem-data.js';
import { FORMS } from '../reference/formula-data.js';
import { GL, GL_SORTED, glSlug } from './glossary-data.js';
import { LESSONS, Sub, TRACKS } from './course-content.js';
import { Mx } from '../ui/math-layout.js';
import { Icon } from '../ui/primitives.js';
import { useEffect, useState } from '../core/react-hooks.js';
import { _slicedToArray } from '../core/helpers.js';

export var _glBy = null;
export function glBeyond() {
  if (_glBy) return _glBy;
  var by = new Set();
  try {
    AUD.items.forEach(function (i) {
      if (i.c === 'G' && AU.beyond(i)) by.add(i.k.slice(2));
    });
  } catch (e) {}
  return _glBy = by;
}
export var GL_LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
export function GlossCard(_ref54) {
  var e = _ref54.e,
    hi = _ref54.hi,
    jumpTo = _ref54.jumpTo,
    studyLesson = _ref54.studyLesson,
    feature = _ref54.feature,
    openFormula = _ref54.openFormula;
  var T = TRACKS[e.s],
    L = LESSONS.find(function (l) {
      return l.id === e.l;
    }),
    fm = openFormula ? FORMS.find(function (f) {
      return f.gl === e.t && f.calc;
    }) : null;
  return React.createElement("article", {
    id: feature ? undefined : glSlug(e.t),
    className: "inset p-3 grid gap-2 content-start",
    style: {
      borderColor: hi ? 'var(--cyan)' : 'var(--line)',
      boxShadow: hi ? '0 0 0 2px var(--cyan)' : 'none',
      transition: 'box-shadow .2s'
    }
  }, React.createElement("div", {
    className: "flex flex-wrap items-baseline gap-2"
  }, React.createElement("h3", {
    className: "m-0 text-[15px] font-semibold"
  }, e.t), React.createElement("span", {
    className: "text-[11px] uppercase tracking-wider",
    style: {
      color: T.color
    }
  }, T.name), glBeyond().has(e.t) && React.createElement("span", {
    className: "text-[11px] uppercase tracking-wider a",
    style: {
      border: '1px solid var(--amber)',
      borderRadius: 3,
      padding: '0 5px'
    }
  }, "Beyond the course decks")), React.createElement("p", {
    className: "m-0 text-[13.5px] leading-relaxed"
  }, React.createElement(Sub, {
    t: e.d
  })), e.f && React.createElement("div", {
    className: "mono a text-[12.5px] break-words"
  }, React.createElement(Mx, {
    t: e.f
  })), React.createElement("div", {
    className: "flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px]"
  }, e.see.length > 0 && React.createElement("span", {
    className: "d"
  }, "See also"), e.see.map(function (n) {
    return React.createElement("button", {
      key: n,
      className: "btn",
      style: {
        textTransform: 'none',
        letterSpacing: 0,
        padding: '2px 7px'
      },
      onClick: function onClick() {
        return jumpTo(n);
      }
    }, n);
  })), (L || fm) && React.createElement("div", {
    className: "flex flex-wrap gap-2"
  }, L && React.createElement("button", {
    className: "btn justify-self-start",
    onClick: function onClick() {
      return studyLesson(L.id);
    }
  }, React.createElement("span", {
    className: "inline-flex items-center gap-1"
  }, React.createElement(Icon, {
    name: "GraduationCap",
    size: 13
  }), "Study lesson ", L.id)), fm && React.createElement("button", {
    className: "btn justify-self-start",
    onClick: function onClick() {
      return openFormula(fm.id, 'calc');
    }
  }, React.createElement("span", {
    className: "inline-flex items-center gap-1"
  }, React.createElement(Icon, {
    name: "Calculator",
    size: 13
  }), "Open calculator"))));
}
export function Glossary(_ref55) {
  var studyLesson = _ref55.studyLesson,
    focus = _ref55.focus,
    openFormula = _ref55.openFormula;
  var _useState53 = useState(''),
    _useState54 = _slicedToArray(_useState53, 2),
    q = _useState54[0],
    setQ = _useState54[1],
    _useState55 = useState(false),
    _useState56 = _slicedToArray(_useState55, 2),
    bey = _useState56[0],
    setBey = _useState56[1],
    _useState57 = useState('ALL'),
    _useState58 = _slicedToArray(_useState57, 2),
    sub = _useState58[0],
    setSub = _useState58[1],
    _useState59 = useState(''),
    _useState60 = _slicedToArray(_useState59, 2),
    lt = _useState60[0],
    setLt = _useState60[1],
    _useState61 = useState(''),
    _useState62 = _slicedToArray(_useState61, 2),
    foc = _useState62[0],
    setFoc = _useState62[1],
    _useState63 = useState('terms'),
    _useState64 = _slicedToArray(_useState63, 2),
    gtab = _useState64[0],
    setGtab = _useState64[1];
  var _useState65 = useState(function () {
      return Math.floor(Date.now() / 864e5) % GL_SORTED.length;
    }),
    _useState66 = _slicedToArray(_useState65, 2),
    feat = _useState66[0],
    setFeat = _useState66[1];
  var ql = q.trim().toLowerCase();
  var by = glBeyond(),
    base = GL_SORTED.filter(function (e) {
      return (sub === 'ALL' || e.s === sub) && (!bey || by.has(e.t)) && (!ql || (e.t + ' ' + e.d + ' ' + e.f).toLowerCase().includes(ql));
    });
  var have = new Set(base.map(function (e) {
    return e.t[0].toUpperCase();
  }));
  var shown = lt ? base.filter(function (e) {
    return e.t[0].toUpperCase() === lt;
  }) : base;
  var groups = {};
  shown.forEach(function (e) {
    (groups[e.t[0].toUpperCase()] = groups[e.t[0].toUpperCase()] || []).push(e);
  });
  var jumpTo = function jumpTo(n) {
    setGtab('terms');
    setQ('');
    setSub('ALL');
    setBey(false);
    setLt('');
    setFoc(n);
  };
  useEffect(function () {
    if (!foc) return;
    var id = setTimeout(function () {
      var el = document.getElementById(glSlug(foc));
      if (el) el.scrollIntoView({
        block: 'center',
        behavior: 'smooth'
      });
    }, 60);
    var off = setTimeout(function () {
      return setFoc('');
    }, 2600);
    return function () {
      clearTimeout(id);
      clearTimeout(off);
    };
  }, [foc]);
  useEffect(function () {
    if (focus && focus.t) jumpTo(focus.t);
  }, [focus]);
  var F = GL_SORTED[feat];
  return React.createElement("div", {
    className: "p-4 grid gap-4"
  }, React.createElement("div", {
    className: "flex flex-wrap gap-2",
    role: "tablist",
    "aria-label": "Glossary views"
  }, [['terms', 'Terms (' + GL.length + ')'], ['cf', 'Easily confused (' + CONFUSE.length + ')'], ['drill', 'Drill']].map(function (_ref56) {
    var _ref57 = _slicedToArray(_ref56, 2),
      k = _ref57[0],
      l = _ref57[1];
    return React.createElement("button", {
      key: k,
      role: "tab",
      "aria-selected": gtab === k,
      className: "btn ".concat(gtab === k ? 'on cy' : ''),
      onClick: function onClick() {
        return setGtab(k);
      }
    }, l);
  })), gtab === 'cf' && React.createElement(Confusables, {
    jumpTo: jumpTo
  }), gtab === 'drill' && React.createElement(GDrill, null), gtab === 'terms' && React.createElement("div", {
    className: "grid gap-4"
  }, React.createElement("div", {
    className: "grid gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]"
  }, React.createElement("div", {
    className: "grid gap-3 content-start"
  }, React.createElement("div", {
    className: "grid gap-1"
  }, React.createElement("label", {
    htmlFor: "gsearch",
    className: "lab"
  }, "Search terms, definitions and formulas"), React.createElement("input", {
    id: "gsearch",
    type: "search",
    value: q,
    onChange: function onChange(e) {
      setQ(e.target.value);
      setLt('');
    },
    placeholder: "e.g. image, Nyquist, VSWR",
    className: "mono",
    style: {
      background: '#0c0f12',
      border: '1px solid var(--line)',
      color: 'var(--ink)',
      padding: '8px 10px',
      borderRadius: 3,
      width: '100%'
    }
  })), React.createElement("div", {
    className: "flex flex-wrap gap-2"
  }, React.createElement("button", {
    className: "btn ".concat(sub === 'ALL' ? 'on' : ''),
    onClick: function onClick() {
      return setSub('ALL');
    }
  }, "All subjects"), Object.entries(TRACKS).map(function (_ref58) {
    var _ref59 = _slicedToArray(_ref58, 2),
      k = _ref59[0],
      T = _ref59[1];
    return React.createElement("button", {
      key: k,
      className: "btn ".concat(sub === k ? 'on' : ''),
      onClick: function onClick() {
        return setSub(k);
      }
    }, T.name);
  }), by.size > 0 && React.createElement("button", {
    className: "btn ".concat(bey ? 'on am' : ''),
    "aria-pressed": bey,
    onClick: function onClick() {
      setBey(!bey);
      setLt('');
    }
  }, "Beyond the course decks (", by.size, ")")), bey && React.createElement("div", {
    className: "text-[12.5px] leading-snug d",
    role: "note"
  }, "These terms come from the Tomasi and Frenzel textbooks or the competency list, not from the ECE 222, 313, 321 or 322 slides. A lecturer should say whether the course keeps them (Content review, Section 13)."), React.createElement("div", {
    className: "flex flex-wrap gap-1",
    role: "group",
    "aria-label": "Jump to letter"
  }, GL_LETTERS.map(function (L) {
    return React.createElement("button", {
      key: L,
      disabled: !have.has(L),
      onClick: function onClick() {
        return setLt(lt === L ? '' : L);
      },
      className: "btn ".concat(lt === L ? 'on cy' : ''),
      style: {
        padding: '3px 7px',
        minWidth: 28,
        opacity: have.has(L) ? 1 : .35
      }
    }, L);
  })), React.createElement("div", {
    className: "mono text-[12px] d",
    role: "status"
  }, "Showing ", shown.length, " of ", GL.length, " terms", ql ? " matching \"".concat(q.trim(), "\"") : '')), React.createElement("div", {
    className: "inset p-3 grid gap-2 content-start"
  }, React.createElement("div", {
    className: "flex items-center gap-2"
  }, React.createElement("span", {
    className: "lab g"
  }, "Term of the day"), React.createElement("button", {
    className: "btn ml-auto",
    onClick: function onClick() {
      return setFeat(Math.floor(Math.random() * GL_SORTED.length));
    }
  }, React.createElement("span", {
    className: "inline-flex items-center gap-1"
  }, React.createElement(Icon, {
    name: "Shuffle",
    size: 13
  }), "Random term"))), React.createElement(GlossCard, {
    e: F,
    hi: false,
    jumpTo: jumpTo,
    studyLesson: studyLesson,
    feature: true,
    openFormula: openFormula
  }), React.createElement("button", {
    className: "btn justify-self-start",
    onClick: function onClick() {
      return jumpTo(F.t);
    }
  }, "Show in list"))), shown.length === 0 && React.createElement("div", {
    className: "inset p-4 d"
  }, "No terms match. Try a shorter search, or clear the subject and letter filters."), Object.keys(groups).sort().map(function (L) {
    return React.createElement("div", {
      key: L,
      className: "grid gap-2"
    }, React.createElement("div", {
      className: "mono g text-[18px]",
      style: {
        borderBottom: '1px solid var(--line)'
      }
    }, L), React.createElement("div", {
      className: "grid gap-3 md:grid-cols-2"
    }, groups[L].map(function (e) {
      return React.createElement(GlossCard, {
        key: e.t,
        e: e,
        hi: foc === e.t,
        jumpTo: jumpTo,
        studyLesson: studyLesson,
        openFormula: openFormula
      });
    })));
  })));
}
