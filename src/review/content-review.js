// Module 13: content review and reviewer sign-off
// Recovered from CommsLab v34 (main script lines 45731-46855).
import * as React from 'react';
import { NR } from '../derivation/notes-review.js';
import { AUD } from './audit-data.js';
import { rvSubjName } from './review-store.js';
import { Box, Pill, Seg } from '../labs/lab-ui.js';
import { FORMS, F_INPUT } from '../reference/formula-data.js';
import { GL } from '../learn/glossary-data.js';
import { COMPS, LESSONS } from '../learn/course-content.js';
import { useEffect, useState } from '../core/react-hooks.js';
import { _objectSpread, _slicedToArray, _typeof } from '../core/helpers.js';

export var AU = {
  KEY: 'comms-audit-v1',
  MAXC: 600,
  MAXN: 80,
  MAXREV: 2000,
  PAGE: 15
};
AU.KINDS = [['G', 'Glossary'], ['C', 'Competencies'], ['L', 'Lessons'], ['F', 'Formulas'], ['N', 'Sections 15 to 18']];
AU.VERDICTS = [['a', 'Approved'], ['c', 'Changes needed'], ['d', 'Disagrees']];
AU.CHECKS = [['ok', 'Matched'], ['part', 'Needs a look'], ['gap', 'Not found']];
AU.KEYRE = /^[GCLFN]:[^\u0000-\u001f]{1,200}$/;
AU.kindName = function (c) {
  return (AU.KINDS.find(function (x) {
    return x[0] === c;
  }) || ['', c])[1];
};
AU.verdictName = function (v) {
  return (AU.VERDICTS.find(function (x) {
    return x[0] === v;
  }) || ['', 'Not reviewed'])[1];
};
AU.checkName = function (c) {
  return (AU.CHECKS.find(function (x) {
    return x[0] === c;
  }) || ['', c])[1];
};
AU.beyond = function (it) {
  return !!it && (it.c === 'G' || it.c === 'N') && /Not found in the (course )?deck|Not found in the course decks/.test(it.a || '');
};
AU.str = function (v, n) {
  return typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n) : '';
};
AU.hash = function (str) {
  str = String(str);
  var h = 5381;
  for (var i = 0; i < str.length; i++) h = (h * 33 ^ str.charCodeAt(i)) >>> 0;
  return h.toString(36);
};
AU.cleanRec = function (o) {
  if (!o || _typeof(o) !== 'object') return null;
  var v = o.v,
    n = AU.str(o.n, AU.MAXN);
  if (!AU.VERDICTS.some(function (x) {
    return x[0] === v;
  }) || !n) return null;
  var t = Number.isFinite(o.t) && o.t > 0 && o.t < 8.64e15 ? Math.floor(o.t) : 0;
  if (!t) return null;
  var h = typeof o.h === 'string' && /^[0-9a-z]{1,16}$/.test(o.h) ? o.h : '';
  return {
    v: v,
    n: n,
    r: AU.str(o.r, AU.MAXN),
    c: AU.str(o.c, AU.MAXC),
    t: t,
    h: h
  };
};
AU.empty = function () {
  return {
    v: 1,
    who: {
      n: '',
      r: ''
    },
    rev: {}
  };
};
AU.cleanState = function (j) {
  var s = AU.empty();
  if (!j || _typeof(j) !== 'object' || Array.isArray(j)) return s;
  if (j.who && _typeof(j.who) === 'object') {
    s.who.n = AU.str(j.who.n, AU.MAXN);
    s.who.r = AU.str(j.who.r, AU.MAXN);
  }
  if (j.rev && _typeof(j.rev) === 'object' && !Array.isArray(j.rev)) {
    var n = 0;
    for (var _i22 = 0, _Object$keys = Object.keys(j.rev); _i22 < _Object$keys.length; _i22++) {
      var k = _Object$keys[_i22];
      if (n >= AU.MAXREV) break;
      if (!AU.KEYRE.test(k)) continue;
      var r = AU.cleanRec(j.rev[k]);
      if (r) {
        s.rev[k] = r;
        n++;
      }
    }
  }
  return s;
};
AU.pack = function (s) {
  return {
    app: 'comms-audit',
    v: 1,
    who: s.who,
    rev: s.rev
  };
};
AU.readCode = function (j) {
  return !j || _typeof(j) !== 'object' || j.app !== 'comms-audit' || j.v !== 1 ? null : AU.cleanState(j);
};
AU.merge = function (cur, inc) {
  var added = 0,
    updated = 0,
    kept = 0;
  for (var _i23 = 0, _Object$keys2 = Object.keys(inc.rev); _i23 < _Object$keys2.length; _i23++) {
    var k = _Object$keys2[_i23];
    var a = cur.rev[k],
      b = inc.rev[k];
    if (!a) {
      cur.rev[k] = b;
      added++;
    } else if (b.t > a.t) {
      cur.rev[k] = b;
      updated++;
    } else kept++;
  }
  if (!cur.who.n && inc.who.n) {
    cur.who.n = inc.who.n;
    cur.who.r = inc.who.r;
  }
  return {
    added: added,
    updated: updated,
    kept: kept
  };
};
AU.status = function (rec, stamp) {
  return !rec ? 'none' : rec.h && stamp && rec.h !== stamp ? 'stale' : rec.v;
};
AU.canSign = function (who, verdict) {
  return !!who && !!AU.str(who.n, AU.MAXN) && (verdict !== 'a' || !!AU.str(who.r, AU.MAXN));
};
AU.sign = function (s, key, verdict, comment, stamp, now) {
  if (!AU.KEYRE.test(key) || !AU.canSign(s.who, verdict)) return false;
  var rec = AU.cleanRec({
    v: verdict,
    n: s.who.n,
    r: s.who.r,
    c: comment,
    t: now,
    h: stamp
  });
  if (!rec) return false;
  if (!s.rev[key] && Object.keys(s.rev).length >= AU.MAXREV) return false;
  s.rev[key] = rec;
  return true;
};
AU.counts = function (items, rev, stampOf) {
  var mk = function mk() {
    return {
      n: 0,
      ok: 0,
      part: 0,
      gap: 0,
      a: 0,
      c: 0,
      d: 0,
      none: 0,
      stale: 0
    };
  };
  var out = {
    all: mk()
  };
  AU.KINDS.forEach(function (k) {
    out[k[0]] = mk();
  });
  items.forEach(function (it) {
    var st = AU.status(rev[it.k], stampOf(it.k)),
      o = out[it.c];
    [out.all, o].forEach(function (x) {
      if (!x) return;
      x.n++;
      x[it.st]++;
      x[st]++;
    });
  });
  return out;
};
AU.filter = function (items, rev, stampOf, f) {
  var q = AU.str(f.q || '', 80).toLowerCase();
  return items.filter(function (it) {
    if (f.kind && f.kind !== 'all' && it.c !== f.kind) return false;
    if (f.sub && f.sub !== 'all' && it.s !== f.sub) return false;
    if (f.cl && f.cl !== 'all') {
      if (f.cl === 'flag') {
        if (it.st === 'ok') return false;
      } else if (it.st !== f.cl) return false;
    }
    if (f.sc === 'beyond' && !AU.beyond(it)) return false;
    if (f.rv && f.rv !== 'all') {
      var st = AU.status(rev[it.k], stampOf(it.k));
      if (f.rv === 'open') {
        if (st !== 'none' && st !== 'stale') return false;
      } else if (st !== f.rv) return false;
    }
    if (q && !(it.t + ' ' + it.a + ' ' + (it.nt || '') + ' ' + (it.fx || '')).toLowerCase().includes(q)) return false;
    return true;
  });
};
AU.isoDate = function (t) {
  var d = new Date(t);
  return isNaN(d) ? '' : d.getUTCFullYear() + '-' + String(d.getUTCMonth() + 1).padStart(2, '0') + '-' + String(d.getUTCDate()).padStart(2, '0');
};
AU.tsv = function (items, rev, stampOf, subjName) {
  var cell = function cell(x) {
    return String(x == null ? '' : x).replace(/[\t\r\n]+/g, ' ');
  };
  var head = ['Kind', 'Subject', 'Item', 'Claude check', 'What the check found', 'Claude note', 'Changed in this audit', 'Beyond the course decks', 'Reviewer verdict', 'Reviewer', 'Role', 'Comment', 'Date'];
  var rows = items.map(function (it) {
    var r = rev[it.k],
      st = AU.status(r, stampOf(it.k));
    return [AU.kindName(it.c), subjName(it.s), it.t, AU.checkName(it.st), it.a, it.nt || '', it.fx || '', AU.beyond(it) ? 'Yes' : '', st === 'stale' ? 'Changed since sign-off' : AU.verdictName(st), r ? r.n : '', r ? r.r : '', r ? r.c : '', r ? AU.isoDate(r.t) : ''];
  });
  return [head].concat(rows).map(function (r) {
    return r.map(cell).join('\t');
  }).join('\n');
};
export var _au = null,
  _auTimer = 0,
  _auIdx = null;
export var _auSubs = new Set();
export function auLoad() {
  if (_au) return _au;
  var j = null;
  try {
    j = JSON.parse(localStorage.getItem(AU.KEY));
  } catch (e) {}
  _au = AU.cleanState(j);
  return _au;
}
export function auFlush() {
  clearTimeout(_auTimer);
  _auTimer = 0;
  if (typeof window !== 'undefined' && window.__syHold) return;
  try {
    localStorage.setItem(AU.KEY, JSON.stringify(_au));
  } catch (e) {}
}
export function auSave(now) {
  _auSubs.forEach(function (f) {
    return f();
  });
  if (now) auFlush();else {
    clearTimeout(_auTimer);
    _auTimer = setTimeout(auFlush, 300);
  }
}
export function useAuStore() {
  var _useState299 = useState(0),
    _useState300 = _slicedToArray(_useState299, 2),
    f = _useState300[1];
  useEffect(function () {
    var g = function g() {
      return f(function (x) {
        return x + 1;
      });
    };
    _auSubs.add(g);
    return function () {
      _auSubs["delete"](g);
    };
  }, []);
  return auLoad();
}
export function auIndex() {
  if (_auIdx) return _auIdx;
  var m = new Map();
  GL.forEach(function (g) {
    return m.set('G:' + g.t, AU.hash(JSON.stringify([g.t, g.d, g.f])));
  });
  COMPS.forEach(function (c) {
    return m.set('C:' + c.id, AU.hash(JSON.stringify([c.unit, c.lv, c.t, c.refs, c.terms])));
  });
  LESSONS.forEach(function (l) {
    return m.set('L:' + l.id, AU.hash(JSON.stringify([l.title, l.notes, l.reading])));
  });
  FORMS.forEach(function (f) {
    return m.set('F:' + f.id, AU.hash(JSON.stringify([f.name, f.x, f.v, f.pg, f.note, f.fix])));
  });
  NR.reg().forEach(function (x) {
    return m.set(x.k, NR.stampOf(x.k));
  });
  return _auIdx = m;
}
export var auStamp = function auStamp(k) {
  return auIndex().get(k) || '';
};
export var _auAll = null;
export function auItems() {
  if (_auAll) return _auAll;
  var idx = auIndex(),
    have = new Set(),
    out = [];
  AUD.items.forEach(function (i) {
    if (idx.has(i.k)) {
      have.add(i.k);
      out.push(i);
    }
  });
  var add = function add(k, c, sb, t) {
    if (have.has(k)) return;
    have.add(k);
    out.push({
      k: k,
      c: c,
      s: sb,
      t: t,
      st: 'part',
      late: true,
      a: 'Added after the source check of ' + AUD.asof + '. Not yet checked against the decks and textbooks.'
    });
  };
  GL.forEach(function (g) {
    return add('G:' + g.t, 'G', g.s, g.t);
  });
  COMPS.forEach(function (c) {
    return add('C:' + c.id, 'C', c.s, c.id + ' · ' + c.unit);
  });
  LESSONS.forEach(function (l) {
    return add('L:' + l.id, 'L', l.track, l.id + ' · ' + l.title);
  });
  FORMS.forEach(function (f) {
    return add('F:' + f.id, 'F', f.s, f.id + ' · ' + f.name);
  });
  NR.reg().forEach(function (x) {
    return add(x.k, 'N', x.s, x.t);
  });
  return _auAll = out;
}
export var auSubj = function auSubj(c) {
  return c === 'all' ? 'All subjects' : rvSubjName(c);
};
export var auDate = function auDate(t) {
  return new Date(t).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
};
export var AU_TONE = {
  ok: 'var(--green)',
  part: 'var(--amber)',
  gap: 'var(--red)',
  a: 'var(--green)',
  c: 'var(--amber)',
  d: 'var(--red)',
  none: 'var(--dim)',
  stale: 'var(--amber)'
};
export var auVerdictLabel = function auVerdictLabel(st) {
  return st === 'stale' ? 'Changed since sign-off' : AU.verdictName(st);
};
export var AU_KIND_OPTS = [['all', 'All']].concat(AU.KINDS);
export var AU_SUB_OPTS = [['all', 'All'], ['P', 'Principles'], ['M', 'Modulation'], ['D', 'Data comms'], ['T', 'Transmission']];
export var AU_CL_OPTS = [['all', 'All'], ['flag', 'Needs a look or not found'], ['ok', 'Matched'], ['part', 'Needs a look'], ['gap', 'Not found']];
export var AU_SC_OPTS = [['all', 'All'], ['beyond', 'Beyond the course decks']];
export var AU_RV_OPTS = [['all', 'All'], ['open', 'Not yet signed off'], ['a', 'Approved'], ['c', 'Changes needed'], ['d', 'Disagrees'], ['stale', 'Changed since sign-off']];
export function AuSummary(_ref248) {
  var items = _ref248.items,
    rev = _ref248.rev,
    uncovered = _ref248.uncovered,
    beyond = _ref248.beyond,
    onBeyond = _ref248.onBeyond;
  var nBeyond = items.filter(function (i) {
    return AU.beyond(i) && i.c === 'N';
  }).length;
  var c = AU.counts(items, rev, auStamp),
    rows = AU.KINDS.map(function (k) {
      return [k[0], k[1]];
    }).concat([['all', 'All items']]);
  var th = 'lab text-right px-2 py-1',
    td = 'mono px-2 py-1 text-right';
  return React.createElement("div", {
    className: "grid gap-2 grid-cols-[minmax(0,1fr)]"
  }, React.createElement("div", {
    className: "overflow-x-auto"
  }, React.createElement("table", {
    className: "text-[12.5px] w-full",
    style: {
      borderCollapse: 'collapse',
      minWidth: 'max-content'
    }
  }, React.createElement("caption", {
    className: "sr-only"
  }, "Items by source check and by reviewer sign-off"), React.createElement("thead", null, React.createElement("tr", null, React.createElement("th", {
    scope: "col",
    className: "lab text-left px-2 py-1"
  }, "Kind"), React.createElement("th", {
    scope: "col",
    className: th
  }, "Items"), React.createElement("th", {
    scope: "col",
    className: th + ' g'
  }, "Matched"), React.createElement("th", {
    scope: "col",
    className: th + ' a'
  }, "Needs a look"), React.createElement("th", {
    scope: "col",
    className: th + ' r'
  }, "Not found"), React.createElement("th", {
    scope: "col",
    className: th + ' g'
  }, "Approved"), React.createElement("th", {
    scope: "col",
    className: th + ' a'
  }, "Changes needed"), React.createElement("th", {
    scope: "col",
    className: th + ' r'
  }, "Disagrees"), React.createElement("th", {
    scope: "col",
    className: th
  }, "Not reviewed"))), React.createElement("tbody", null, rows.map(function (_ref249) {
    var _ref250 = _slicedToArray(_ref249, 2),
      k = _ref250[0],
      name = _ref250[1];
    var o = c[k];
    return React.createElement("tr", {
      key: k,
      style: {
        borderTop: '1px solid var(--line)',
        fontWeight: k === 'all' ? 600 : 400
      }
    }, React.createElement("th", {
      scope: "row",
      className: "text-left px-2 py-1 font-normal"
    }, name), React.createElement("td", {
      className: td
    }, o.n), React.createElement("td", {
      className: td
    }, o.ok), React.createElement("td", {
      className: td
    }, o.part), React.createElement("td", {
      className: td
    }, o.gap), React.createElement("td", {
      className: td
    }, o.a), React.createElement("td", {
      className: td
    }, o.c), React.createElement("td", {
      className: td
    }, o.d), React.createElement("td", {
      className: td
    }, o.none + o.stale));
  })))), c.all.stale > 0 && React.createElement("div", {
    className: "text-[12.5px] a",
    role: "status"
  }, c.all.stale, " signed-off ", c.all.stale === 1 ? 'item has' : 'items have', " changed since the sign-off and count as not reviewed."), uncovered > 0 && React.createElement("div", {
    className: "text-[12.5px] a",
    role: "status"
  }, uncovered, " ", uncovered === 1 ? 'item was' : 'items were', " added after the source check. ", uncovered === 1 ? 'It is' : 'They are', " listed below as \u201CNeeds a look\u201D and ", uncovered === 1 ? 'has' : 'have', " not been checked against the decks and textbooks."), beyond > 0 && React.createElement("div", {
    className: "text-[12.5px] a",
    role: "status"
  }, beyond, " ", beyond === 1 ? 'item is' : 'items are', " beyond the course decks", nBeyond > 0 ? ' (' + (beyond - nBeyond) + ' glossary ' + (beyond - nBeyond === 1 ? 'term' : 'terms') + ', ' + nBeyond + ' from Sections 15, 17 and 18)' : '', ": ", beyond === 1 ? 'it comes' : 'they come', " from the textbooks, the competency list or this app\u2019s own additions, not from the ECE 222, 313, 321 or 322 slides. A lecturer should say whether to keep ", beyond === 1 ? 'it' : 'them', ". ", React.createElement("button", {
    className: "btn ml-1",
    onClick: onBeyond
  }, "Show ", beyond === 1 ? 'it' : 'them')));
}
export function AuSign(_ref251) {
  var it = _ref251.it,
    rec = _ref251.rec,
    onClose = _ref251.onClose;
  var s = auLoad(),
    _useState301 = useState(rec ? rec.v : 'a'),
    _useState302 = _slicedToArray(_useState301, 2),
    v = _useState302[0],
    setV = _useState302[1],
    _useState303 = useState(rec ? rec.c : ''),
    _useState304 = _slicedToArray(_useState303, 2),
    c = _useState304[0],
    setC = _useState304[1],
    _useState305 = useState(null),
    _useState306 = _slicedToArray(_useState305, 2),
    msg = _useState306[0],
    setMsg = _useState306[1],
    _useState307 = useState(false),
    _useState308 = _slicedToArray(_useState307, 2),
    ask = _useState308[0],
    setAsk = _useState308[1];
  var id = 'au-' + AU.hash(it.k);
  var save = function save() {
    if (!AU.str(s.who.n, AU.MAXN)) {
      setMsg('Enter your name in "Reviewing as" first.');
      return;
    }
    if (!AU.canSign(s.who, v)) {
      setMsg('Approving also needs your role in "Reviewing as".');
      return;
    }
    if (!AU.sign(s, it.k, v, c, auStamp(it.k), Date.now())) {
      setMsg('This sign-off could not be saved.');
      return;
    }
    auSave(true);
    onClose();
  };
  var clear = function clear() {
    delete s.rev[it.k];
    auSave(true);
    onClose();
  };
  return React.createElement("div", {
    className: "grid gap-2 grid-cols-[minmax(0,1fr)] mt-1 pt-2",
    style: {
      borderTop: '1px solid var(--line)'
    }
  }, React.createElement("fieldset", {
    className: "m-0 p-0 border-0 min-w-0"
  }, React.createElement("legend", {
    className: "lab mb-1 p-0"
  }, "Your verdict on this item"), React.createElement("div", {
    className: "flex flex-wrap gap-x-4 gap-y-1"
  }, AU.VERDICTS.map(function (_ref252) {
    var _ref253 = _slicedToArray(_ref252, 2),
      k = _ref253[0],
      l = _ref253[1];
    return React.createElement("label", {
      key: k,
      htmlFor: id + '-v-' + k,
      className: "flex items-center gap-1.5 text-[13px] cursor-pointer"
    }, React.createElement("input", {
      id: id + '-v-' + k,
      type: "radio",
      name: id + '-v',
      checked: v === k,
      onChange: function onChange() {
        setV(k);
        setMsg(null);
      }
    }), l);
  }))), React.createElement("div", {
    className: "grid gap-1"
  }, React.createElement("label", {
    htmlFor: id + '-c',
    className: "lab"
  }, "Comment (optional, up to ", AU.MAXC, " characters)"), React.createElement("textarea", {
    id: id + '-c',
    rows: 2,
    maxLength: AU.MAXC,
    value: c,
    onChange: function onChange(e) {
      return setC(e.target.value);
    },
    className: "text-[13px]",
    style: _objectSpread(_objectSpread({}, F_INPUT), {}, {
      resize: 'vertical'
    })
  })), React.createElement("div", {
    className: "flex flex-wrap items-center gap-2"
  }, React.createElement("button", {
    className: "btn on cy",
    onClick: save
  }, "Save sign-off"), React.createElement("button", {
    className: "btn",
    onClick: onClose
  }, "Cancel"), rec && !ask && React.createElement("button", {
    className: "btn ml-auto",
    onClick: function onClick() {
      return setAsk(true);
    }
  }, "Remove my sign-off"), rec && ask && React.createElement("span", {
    className: "ml-auto flex flex-wrap items-center gap-2 text-[12.5px]"
  }, "Remove this sign-off? ", React.createElement("button", {
    className: "btn on am",
    onClick: clear
  }, "Yes, remove"), React.createElement("button", {
    className: "btn",
    onClick: function onClick() {
      return setAsk(false);
    }
  }, "Keep it"))), React.createElement("div", {
    role: "status",
    "aria-live": "polite",
    className: "text-[12.5px] r"
  }, msg));
}
export function AuRow(_ref254) {
  var it = _ref254.it,
    rev = _ref254.rev,
    open = _ref254.open,
    onToggle = _ref254.onToggle;
  var rec = rev[it.k],
    st = AU.status(rec, auStamp(it.k));
  return React.createElement("li", {
    className: "inset px-3 py-2 grid gap-1.5 grid-cols-[minmax(0,1fr)]"
  }, React.createElement("div", {
    className: "flex flex-wrap items-baseline gap-x-2 gap-y-1"
  }, React.createElement(Pill, null, AU.kindName(it.c).toUpperCase()), React.createElement("span", {
    className: "font-semibold text-[13.5px] min-w-0",
    style: {
      overflowWrap: 'anywhere'
    }
  }, it.t), React.createElement("span", {
    className: "d text-[11.5px]"
  }, auSubj(it.s)), AU.beyond(it) && React.createElement(Pill, {
    color: "var(--amber)"
  }, "BEYOND THE COURSE DECKS"), it.late && React.createElement(Pill, {
    color: "var(--amber)"
  }, "ADDED AFTER THE CHECK")), React.createElement("div", {
    className: "flex flex-wrap items-center gap-2"
  }, React.createElement("span", {
    className: "lab"
  }, "Source check"), React.createElement(Pill, {
    color: AU_TONE[it.st]
  }, AU.checkName(it.st).toUpperCase()), React.createElement("span", {
    className: "lab ml-2"
  }, "Reviewer"), React.createElement(Pill, {
    color: AU_TONE[st]
  }, auVerdictLabel(st).toUpperCase())), React.createElement("p", {
    className: "m-0 d text-[12.5px] leading-snug",
    style: {
      overflowWrap: 'anywhere'
    }
  }, it.a), it.nt && React.createElement("p", {
    className: "m-0 text-[12.5px] leading-snug",
    style: {
      overflowWrap: 'anywhere'
    }
  }, React.createElement("span", {
    className: "lab"
  }, "Note "), it.nt), AU.beyond(it) && React.createElement("p", {
    className: "m-0 text-[12.5px] leading-snug",
    style: {
      overflowWrap: 'anywhere'
    }
  }, React.createElement("span", {
    className: "lab"
  }, "For the lecturer "), it.c === 'N' ? 'The course deck for this subject does not mention this idea.' : 'The course decks never mention this term.', " Choose \u201CApproved\u201D to keep it, or \u201CChanges needed\u201D (and say why in the comment) to reword or drop it."), it.fx && React.createElement("p", {
    className: "m-0 text-[12.5px] leading-snug a",
    style: {
      overflowWrap: 'anywhere'
    }
  }, React.createElement("span", {
    className: "lab a"
  }, "Changed in this audit "), it.fx), rec && React.createElement("p", {
    className: "m-0 text-[12.5px] leading-snug",
    style: {
      overflowWrap: 'anywhere'
    }
  }, React.createElement("span", {
    className: "lab"
  }, "Signed "), rec.n, rec.r ? ', ' + rec.r : '', " \xB7 ", auDate(rec.t), rec.c ? ' · “' + rec.c + '”' : ''), open ? React.createElement(AuSign, {
    it: it,
    rec: rec,
    onClose: function onClose() {
      return onToggle(null);
    }
  }) : React.createElement("div", null, React.createElement("button", {
    className: "btn",
    "aria-expanded": false,
    onClick: function onClick() {
      return onToggle(it.k);
    },
    "aria-label": (rec ? 'Change sign-off for ' : 'Sign off ') + it.t
  }, rec ? 'Change sign-off' : 'Sign off')));
}
export function AuBulk(_ref255) {
  var list = _ref255.list,
    rev = _ref255.rev;
  var s = auLoad(),
    _useState309 = useState('a'),
    _useState310 = _slicedToArray(_useState309, 2),
    v = _useState310[0],
    setV = _useState310[1],
    _useState311 = useState(false),
    _useState312 = _slicedToArray(_useState311, 2),
    ask = _useState312[0],
    setAsk = _useState312[1],
    _useState313 = useState(null),
    _useState314 = _slicedToArray(_useState313, 2),
    msg = _useState314[0],
    setMsg = _useState314[1];
  var todo = list.filter(function (it) {
    var st = AU.status(rev[it.k], auStamp(it.k));
    return st === 'none' || st === 'stale';
  });
  useEffect(function () {
    setAsk(false);
  }, [list.length, v]);
  var go = function go() {
    var n = 0;
    todo.forEach(function (it) {
      if (AU.sign(s, it.k, v, 'Signed in bulk from a filtered view.', auStamp(it.k), Date.now())) n++;
    });
    auSave(true);
    setAsk(false);
    setMsg(n + ' ' + (n === 1 ? 'item' : 'items') + ' signed as ' + AU.verdictName(v).toLowerCase() + '.');
  };
  var ok = AU.canSign(s.who, v);
  return React.createElement("div", {
    className: "grid gap-2 grid-cols-[minmax(0,1fr)]"
  }, React.createElement("div", {
    className: "lab"
  }, "Sign off everything in this view at once"), React.createElement("p", {
    className: "m-0 text-[12.5px] leading-snug d"
  }, "Use this only after you have read the items. It skips items you have already signed and marks the rest (", todo.length, " here) with the verdict below, under your name."), React.createElement("div", {
    className: "flex flex-wrap items-center gap-2"
  }, React.createElement(Seg, {
    value: v,
    options: AU.VERDICTS.filter(function (x) {
      return x[0] !== 'd';
    }),
    onChange: function onChange(x) {
      setV(x);
      setMsg(null);
    }
  }), !ask && React.createElement("button", {
    className: "btn",
    disabled: !todo.length,
    onClick: function onClick() {
      if (!ok) {
        setMsg(v === 'a' ? 'Enter your name and role in "Reviewing as" first.' : 'Enter your name in "Reviewing as" first.');
        return;
      }
      setMsg(null);
      setAsk(true);
    }
  }, "Sign ", todo.length, " ", todo.length === 1 ? 'item' : 'items', "\u2026"), ask && React.createElement("span", {
    className: "flex flex-wrap items-center gap-2 text-[12.5px]"
  }, "Sign ", todo.length, " ", todo.length === 1 ? 'item' : 'items', " as ", AU.verdictName(v).toLowerCase(), ", as ", s.who.n, "? ", React.createElement("button", {
    className: "btn on am",
    onClick: go
  }, "Yes, sign them"), React.createElement("button", {
    className: "btn",
    onClick: function onClick() {
      return setAsk(false);
    }
  }, "Cancel"))), React.createElement("div", {
    role: "status",
    "aria-live": "polite",
    className: "text-[12.5px] a"
  }, msg));
}
export function AuTransfer(_ref256) {
  var items = _ref256.items,
    rev = _ref256.rev;
  var s = auLoad(),
    _useState315 = useState(false),
    _useState316 = _slicedToArray(_useState315, 2),
    open = _useState316[0],
    setOpen = _useState316[1],
    _useState317 = useState(''),
    _useState318 = _slicedToArray(_useState317, 2),
    code = _useState318[0],
    setCode = _useState318[1],
    _useState319 = useState(null),
    _useState320 = _slicedToArray(_useState319, 2),
    msg = _useState320[0],
    setMsg = _useState320[1];
  var text = open ? JSON.stringify(AU.pack(s)) : '';
  var copyText = function copyText(t, done) {
    var p = null;
    try {
      p = navigator.clipboard && navigator.clipboard.writeText(t);
    } catch (e) {}
    if (p && p.then) p.then(function () {
      return setMsg({
        ok: true,
        t: done
      });
    }, function () {
      return setMsg({
        ok: false,
        t: 'Copying was blocked here. Select the text and copy it by hand.'
      });
    });else setMsg({
      ok: false,
      t: 'Copying is not available here. Select the text and copy it by hand.'
    });
  };
  var imp = function imp() {
    var t = code.trim();
    if (!t) {
      setMsg({
        ok: false,
        t: 'Paste a sign-off code first.'
      });
      return;
    }
    if (t.length > 3e6) {
      setMsg({
        ok: false,
        t: 'That text is too long to be a sign-off code.'
      });
      return;
    }
    var j = null;
    try {
      j = JSON.parse(t);
    } catch (e) {
      setMsg({
        ok: false,
        t: 'That is not a valid sign-off code. Paste the whole text.'
      });
      return;
    }
    var cl = AU.readCode(j);
    if (!cl) {
      setMsg({
        ok: false,
        t: 'That text is not a sign-off code from this register.'
      });
      return;
    }
    var m = AU.merge(s, cl);
    auSave(true);
    setMsg({
      ok: true,
      t: 'Imported ' + m.added + ' new and ' + m.updated + ' newer sign-offs; ' + m.kept + ' already had a newer one here.'
    });
    setCode('');
  };
  var tsv = function tsv() {
    return copyText(AU.tsv(items, rev, auStamp, auSubj), 'Table copied. Paste it into a spreadsheet.');
  };
  return React.createElement(Box, {
    title: "Keep or move the sign-offs",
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
  }, "Sign-offs are stored in this browser only. Copy the sign-off code to keep a copy or to carry the register to another device; importing merges, and for each item the later sign-off wins. The table copy is for a spreadsheet or for filing with course records."), open && React.createElement("div", {
    className: "grid gap-3 mt-3 grid-cols-[minmax(0,1fr)]"
  }, React.createElement("div", {
    className: "grid gap-1.5"
  }, React.createElement("label", {
    htmlFor: "au-export",
    className: "lab"
  }, "Sign-off code"), React.createElement("textarea", {
    id: "au-export",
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
    onClick: function onClick() {
      return copyText(text, 'Copied to the clipboard.');
    }
  }, "Copy sign-off code"), React.createElement("button", {
    className: "btn",
    onClick: tsv
  }, "Copy the whole register as a table"))), React.createElement("div", {
    className: "grid gap-1.5"
  }, React.createElement("label", {
    htmlFor: "au-import",
    className: "lab"
  }, "Import code"), React.createElement("textarea", {
    id: "au-import",
    rows: 4,
    value: code,
    onChange: function onChange(e) {
      setCode(e.target.value);
      setMsg(null);
    },
    placeholder: "Paste a sign-off code from another device",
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
export function ContentReview() {
  var s = useAuStore(),
    items = auItems(),
    rev = s.rev;
  var _useState321 = useState({
      kind: 'all',
      sub: 'all',
      cl: 'all',
      rv: 'all',
      sc: 'all',
      q: ''
    }),
    _useState322 = _slicedToArray(_useState321, 2),
    f = _useState322[0],
    setF = _useState322[1],
    _useState323 = useState(0),
    _useState324 = _slicedToArray(_useState323, 2),
    page = _useState324[0],
    setPage = _useState324[1],
    _useState325 = useState(null),
    _useState326 = _slicedToArray(_useState325, 2),
    open = _useState326[0],
    setOpen = _useState326[1];
  var patch = function patch(o) {
    setF(function (x) {
      return _objectSpread(_objectSpread({}, x), o);
    });
    setPage(0);
    setOpen(null);
  };
  var uncovered = items.filter(function (i) {
      return i.late;
    }).length,
    beyond = items.filter(AU.beyond).length;
  var list = AU.filter(items, rev, auStamp, f),
    pages = Math.max(1, Math.ceil(list.length / AU.PAGE)),
    pg = Math.min(page, pages - 1),
    shown = list.slice(pg * AU.PAGE, pg * AU.PAGE + AU.PAGE);
  var changed = items.filter(function (i) {
      return i.fx;
    }),
    nSheet = FORMS.filter(function (f) {
      return f.fix;
    }).length;
  return React.createElement("div", {
    className: "grid gap-4 grid-cols-[minmax(0,1fr)]"
  }, React.createElement(Box, {
    title: "What this register is"
  }, React.createElement("div", {
    className: "grid gap-2 text-[13px] leading-relaxed max-w-3xl"
  }, React.createElement("p", {
    className: "m-0"
  }, React.createElement("b", null, "Nothing in this app has been reviewed by a domain expert."), " The glossary, competencies, lessons and formulas were written by Claude from the course decks, the Tomasi and Frenzel textbooks and the formula sheet. This section shows what Claude could check and what it could not, and gives a lecturer or other qualified reviewer one place to approve, query or reject each item."), React.createElement("p", {
    className: "m-0"
  }, React.createElement("b", null, "What the source check did."), " For each item it searched the text of the supplied decks and textbooks: where a term is taught, whether the cited slide range really contains the competency's terms, whether the figures in a lesson or definition appear in the sources, and whether the constants in a formula appear. Because the formula sheet is an image, Claude also compared every formula and constant on its pages with the app by eye, page by page; ", nSheet, " ", nSheet === 1 ? 'place where' : 'places where', " the sheet disagrees with the textbooks or with its own symbol list ", nSheet === 1 ? 'is' : 'are', " corrected in the app and explained on that formula's card. Page numbers are PDF page numbers of the files supplied (page 1 is the first page of the PDF), not the printed page numbers of the books. Claude also read every glossary definition, and ", changed.length, " ", changed.length === 1 ? 'item was' : 'items were', " corrected as a result (listed below)."), React.createElement("p", {
    className: "m-0"
  }, React.createElement("b", null, "What it cannot do."), " It matches text. It cannot tell whether a definition is the best one, whether a lesson is taught in the right order, or whether the wording is what your lecturer expects. The formula sheet and the ECE Handbook (EST) are photographs, so they cannot be searched as text: the sheet was compared by eye, and in the handbook only the pages named in the item notes were compared. Most of the handbook is practice questions and was not checked formula by formula."), React.createElement("p", {
    className: "m-0"
  }, React.createElement("b", null, "What a sign-off is."), " A note saved in this browser with your name, role, verdict, comment and date. The app cannot verify who typed the name, so it is a record for the course file, not a credential. If an item's text changes after you sign it, the sign-off stops counting and the item shows as changed."))), React.createElement(Box, {
    title: "Where things stand"
  }, React.createElement(AuSummary, {
    items: items,
    rev: rev,
    uncovered: uncovered,
    beyond: beyond,
    onBeyond: function onBeyond() {
      return patch({
        kind: 'all',
        sc: 'beyond'
      });
    }
  })), changed.length > 0 && React.createElement(Box, {
    title: 'Changed in this audit (' + changed.length + ')'
  }, React.createElement("ul", {
    className: "m-0 pl-0 list-none grid gap-2 grid-cols-[minmax(0,1fr)] text-[12.5px] leading-snug"
  }, changed.map(function (i) {
    return React.createElement("li", {
      key: i.k
    }, React.createElement("span", {
      className: "font-semibold"
    }, i.t), " ", React.createElement("span", {
      className: "d"
    }, "(", AU.kindName(i.c), ")"), React.createElement("div", {
      className: "d mt-0.5"
    }, i.fx));
  }))), React.createElement(Box, {
    title: "Reviewing as"
  }, React.createElement("div", {
    className: "grid gap-2 sm:grid-cols-2 grid-cols-[minmax(0,1fr)] max-w-2xl"
  }, React.createElement("div", {
    className: "grid gap-1"
  }, React.createElement("label", {
    htmlFor: "au-name",
    className: "lab"
  }, "Your name"), React.createElement("input", {
    id: "au-name",
    type: "text",
    autoComplete: "off",
    maxLength: AU.MAXN,
    value: s.who.n,
    onChange: function onChange(e) {
      s.who.n = e.target.value.slice(0, AU.MAXN);
      auSave(false);
    },
    className: "text-[13px]",
    style: F_INPUT
  })), React.createElement("div", {
    className: "grid gap-1"
  }, React.createElement("label", {
    htmlFor: "au-role",
    className: "lab"
  }, "Your role"), React.createElement("input", {
    id: "au-role",
    type: "text",
    autoComplete: "off",
    maxLength: AU.MAXN,
    value: s.who.r,
    placeholder: "for example Lecturer, ECE 313",
    onChange: function onChange(e) {
      s.who.r = e.target.value.slice(0, AU.MAXN);
      auSave(false);
    },
    className: "text-[13px]",
    style: F_INPUT
  })))), React.createElement(Box, {
    title: 'Items (' + list.length + ')'
  }, React.createElement("div", {
    className: "grid gap-3 grid-cols-[minmax(0,1fr)]"
  }, React.createElement("div", {
    className: "grid gap-3 md:grid-cols-2 grid-cols-[minmax(0,1fr)]"
  }, React.createElement(Seg, {
    label: "Kind",
    value: f.kind,
    options: AU_KIND_OPTS,
    onChange: function onChange(v) {
      return patch({
        kind: v
      });
    }
  }), React.createElement(Seg, {
    label: "Subject",
    value: f.sub,
    options: AU_SUB_OPTS,
    onChange: function onChange(v) {
      return patch({
        sub: v
      });
    }
  }), React.createElement(Seg, {
    label: "Source check",
    value: f.cl,
    options: AU_CL_OPTS,
    onChange: function onChange(v) {
      return patch({
        cl: v
      });
    }
  }), React.createElement(Seg, {
    label: "Reviewer",
    value: f.rv,
    options: AU_RV_OPTS,
    onChange: function onChange(v) {
      return patch({
        rv: v
      });
    }
  }), React.createElement(Seg, {
    label: "Scope",
    value: f.sc,
    options: AU_SC_OPTS,
    onChange: function onChange(v) {
      return patch({
        sc: v
      });
    }
  })), React.createElement("div", {
    className: "grid gap-1 max-w-md"
  }, React.createElement("label", {
    htmlFor: "au-q",
    className: "lab"
  }, "Search these items"), React.createElement("input", {
    id: "au-q",
    type: "search",
    autoComplete: "off",
    maxLength: 80,
    value: f.q,
    onChange: function onChange(e) {
      return patch({
        q: e.target.value
      });
    },
    placeholder: "a term, a page or a word from the note",
    className: "text-[13px]",
    style: F_INPUT
  })), list.length > 0 && React.createElement(AuBulk, {
    list: list,
    rev: rev
  }), React.createElement("ul", {
    className: "m-0 pl-0 list-none grid gap-2 grid-cols-[minmax(0,1fr)]",
    "aria-label": "Register items"
  }, shown.map(function (it) {
    return React.createElement(AuRow, {
      key: it.k,
      it: it,
      rev: rev,
      open: open === it.k,
      onToggle: setOpen
    });
  })), !list.length && React.createElement("div", {
    className: "d text-[13px]",
    role: "status"
  }, "No item matches these filters."), list.length > AU.PAGE && React.createElement("div", {
    className: "flex flex-wrap items-center gap-2 text-[12.5px]",
    role: "navigation",
    "aria-label": "Pages of items"
  }, React.createElement("button", {
    className: "btn",
    disabled: pg <= 0,
    onClick: function onClick() {
      setPage(pg - 1);
      setOpen(null);
    }
  }, "Previous"), React.createElement("span", {
    className: "mono d"
  }, "page ", pg + 1, " of ", pages), React.createElement("button", {
    className: "btn",
    disabled: pg >= pages - 1,
    onClick: function onClick() {
      setPage(pg + 1);
      setOpen(null);
    }
  }, "Next")))), React.createElement(AuTransfer, {
    items: items,
    rev: rev
  }), React.createElement("div", {
    className: "d text-[12px] leading-snug max-w-3xl"
  }, "Source check of ", AUD.asof, ". Sources searched: ", Object.keys(AUD.srcs).map(function (k) {
    return k + ' = ' + AUD.srcs[k];
  }).join('; '), "."));
}
