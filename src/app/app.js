// App: side navigation, search palette, start-here guide, home view, shared bench state and routing
// Recovered from CommsLab v34 (main script lines 62094-64240).
import * as React from 'react';
import { DEFAULTS, isoBand } from '../core/bench-defaults.js';
import { NV, NavCtx, setNavGo } from '../nav/model.js';
import { benchLogPush, benchLogStart } from '../core/bench-log.js';
import { LR, LabReport, LrCaptureBtn } from '../report/lab-report.js';
import { AccountMenu, useAccount } from '../account/account.js';
import { DerivationLab } from '../derivation/derivation-lab.js';
import { DigitalLab } from '../digital/digital-lab.js';
import { CheckerLab } from '../tools/answer-checker.js';
import { SmithLab } from '../tools/smith-chart.js';
import { OfflineSync } from '../sync/offline-sync.js';
import { ContentReview } from '../review/content-review.js';
import { MockExam, useMkStore } from '../review/mock-exam.js';
import { Review } from '../review/spaced-review.js';
import { rvDescribe, useRvDue } from '../review/review-content.js';
import { useRvStore } from '../review/review-store.js';
import { SpecLab } from '../specialty/spec-lab.js';
import { SPEC_SIMS } from '../specialty/content.js';
import { Lab } from '../labs/lab-hub.js';
import { LAB_SIMS } from '../labs/lab-content.js';
import { useWide } from '../labs/lab-models.js';
import { BenchDepth } from '../bench/bench-depth.js';
import { SIMNAV, SIMX, simPut } from '../practice/figures.js';
import { CONFUSE } from '../practice/problem-data.js';
import { Formulas } from '../reference/formulas.js';
import { FORMS, FTABLES } from '../reference/formula-data.js';
import { Competencies, mast } from '../learn/competencies.js';
import { Glossary } from '../learn/glossary.js';
import { GL } from '../learn/glossary-data.js';
import { Platform, loadStore, saveStore } from '../learn/course-platform.js';
import { COMPS, LESSONS, TRACKS } from '../learn/course-content.js';
import { Link } from '../bench/link-lab.js';
import { ModPanel } from '../bench/modulation-panel.js';
import { Receiver, useSpeaker } from '../bench/receiver.js';
import { BlockDiagram } from '../bench/block-diagram.js';
import { Icon, SecHead } from '../ui/primitives.js';
import { ScreenModels } from '../ui/model-info.js';
import { DIG, amModel, fmModel, linkMath, rxMath } from '../core/bench-model.js';
import { clamp, dec, fmtBps, fmtF, fmtHz, toDB } from '../core/units.js';
import { useCallback, useEffect, useMemo, useRef, useState } from '../core/react-hooks.js';
import { BR } from '../core/brand.js';
import { _extends, _objectSpread, _slicedToArray, _toConsumableArray, _typeof } from '../core/helpers.js';

export function NvDue(_ref334) {
  var n = _ref334.n,
    full = _ref334.full;
  if (!(n > 0)) return null;
  return full ? React.createElement("span", {
    className: "mono a ml-auto text-[11px]",
    "aria-hidden": "true"
  }, n) : React.createElement("span", {
    "aria-hidden": "true",
    style: {
      position: 'absolute',
      top: 3,
      right: 4,
      width: 8,
      height: 8,
      borderRadius: 8,
      background: 'var(--amber)'
    }
  });
}
export function SideNav(_ref335) {
  var cur = _ref335.cur,
    wide = _ref335.wide,
    open = _ref335.open,
    drawer = _ref335.drawer,
    onToggle = _ref335.onToggle,
    onExpand = _ref335.onExpand,
    onPick = _ref335.onPick,
    onClose = _ref335.onClose,
    cats = _ref335.cats,
    setCats = _ref335.setCats,
    onSearch = _ref335.onSearch;
  var ref = useRef(null),
    dueN = useRvDue();
  var full = wide ? open : true;
  var shown = wide || drawer;
  var curCat = NV.cat(cur);
  useEffect(function () {
    if (!drawer || wide) return;
    var f = function f(e) {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', f);
    var b = ref.current && ref.current.querySelector('button[data-nav]');
    if (b) b.focus();
    return function () {
      return document.removeEventListener('keydown', f);
    };
  }, [drawer, wide]);
  if (!shown) return null;
  var isOpen = function isOpen(id) {
    return cats.indexOf(id) >= 0;
  };
  var toggleCat = function toggleCat(id) {
    return setCats(function (c) {
      return c.indexOf(id) >= 0 ? c.filter(function (x) {
        return x !== id;
      }) : [].concat(_toConsumableArray(c), [id]);
    });
  };
  var railCat = function railCat(id) {
    setCats(function (c) {
      return c.indexOf(id) >= 0 ? c : [].concat(_toConsumableArray(c), [id]);
    });
    if (onExpand) onExpand();
  };
  var dueTitle = function dueTitle(l) {
    return dueN ? l + ', ' + dueN + ' due' : l;
  };
  var body = React.createElement("nav", {
    ref: ref,
    id: "side-nav",
    "aria-label": "Modules",
    className: "panel p-1.5 grid gap-1 grid-cols-[minmax(0,1fr)]"
  }, React.createElement("button", {
    "data-nav": "toggle",
    className: "btn w-full flex items-center gap-2 ".concat(full ? '' : 'justify-center'),
    "aria-expanded": wide ? open : true,
    "aria-controls": "side-nav",
    "aria-label": wide ? open ? 'Collapse navigation' : 'Expand navigation' : 'Close navigation',
    title: wide ? open ? 'Collapse navigation' : 'Expand navigation' : 'Close navigation',
    onClick: onToggle
  }, React.createElement(Icon, {
    name: wide ? open ? 'PanelLeftClose' : 'PanelLeftOpen' : 'X',
    size: 16
  }), full && React.createElement("span", {
    className: "d"
  }, wide ? 'Collapse' : 'Close')), React.createElement("button", {
    "data-nav": "home",
    className: "nvrow ".concat(cur === 'home' ? 'on' : '', " ").concat(full ? '' : 'justify-center'),
    "aria-current": cur === 'home' ? 'page' : undefined,
    "aria-label": "Home",
    title: "Home: the dashboard",
    onClick: function onClick() {
      return onPick('home');
    }
  }, React.createElement(Icon, {
    name: "LayoutDashboard",
    size: 16
  }), full && React.createElement("span", {
    className: "min-w-0 truncate"
  }, "Home")), React.createElement("button", {
    "data-nav": "search",
    className: "nvrow ".concat(full ? '' : 'justify-center'),
    "aria-label": "Search",
    "aria-haspopup": "dialog",
    title: "Search modules, lessons, formulas and terms ( / )",
    onClick: onSearch
  }, React.createElement(Icon, {
    name: "Search",
    size: 16
  }), full && React.createElement(React.Fragment, null, React.createElement("span", {
    className: "min-w-0 truncate d"
  }, "Search"), React.createElement("kbd", {
    className: "mono d ml-auto text-[11px]",
    "aria-hidden": "true"
  }, "/"))), React.createElement("div", {
    className: "h-px my-0.5",
    style: {
      background: 'var(--line)'
    },
    "aria-hidden": "true"
  }), NV.cats.map(function (c) {
    var op = full && isOpen(c.id),
      here = curCat && curCat.id === c.id,
      due = c.mods.indexOf('m11') >= 0;
    return React.createElement("div", {
      key: c.id,
      role: "group",
      "aria-label": c.name
    }, React.createElement("button", {
      "data-cat": c.id,
      className: "nvcat ".concat(here ? 'here' : '', " ").concat(full ? '' : 'justify-center'),
      style: {
        position: 'relative'
      },
      "aria-expanded": full ? op : undefined,
      "aria-controls": full ? 'nvc-' + c.id : undefined,
      "aria-label": full ? undefined : c.name + (here ? ' (current)' : ''),
      title: c.name,
      onClick: function onClick() {
        return full ? toggleCat(c.id) : railCat(c.id);
      }
    }, React.createElement(Icon, {
      name: c.icon,
      size: 16
    }), full && React.createElement(React.Fragment, null, React.createElement("span", {
      className: "min-w-0 flex-1 leading-tight"
    }, c.name), React.createElement(Icon, {
      name: op ? 'ChevronDown' : 'ChevronRight',
      size: 14
    })), !full && due && React.createElement(NvDue, {
      n: dueN,
      full: false
    })), op && React.createElement("div", {
      id: 'nvc-' + c.id,
      className: "grid gap-0.5 mt-0.5 ml-2.5 pl-1.5 grid-cols-[minmax(0,1fr)]",
      style: {
        borderLeft: '1px solid var(--line)'
      }
    }, c.mods.map(function (id) {
      var m = NV.mod(id);
      return React.createElement("button", {
        key: id,
        "data-nav": id,
        className: "nvrow ".concat(cur === id ? 'on' : ''),
        "aria-current": cur === id ? 'page' : undefined,
        "aria-label": id === 'm11' ? dueTitle(m.name) : m.name,
        title: m.name + ': ' + m.desc,
        onClick: function onClick() {
          return onPick(id);
        }
      }, React.createElement("span", {
        className: "mono d text-[11px] w-[18px] text-right shrink-0"
      }, m.n), React.createElement(Icon, {
        name: m.icon,
        size: 15
      }), React.createElement("span", {
        className: "min-w-0 leading-tight py-0.5"
      }, m.name), id === 'm11' && React.createElement(NvDue, {
        n: dueN,
        full: true
      }));
    })));
  }));
  if (wide) return React.createElement("aside", {
    className: "navw shrink-0",
    style: {
      width: open ? 256 : 52,
      position: 'sticky',
      alignSelf: 'flex-start',
      top: 'calc(var(--hh,56px) + env(safe-area-inset-top,0px) + 8px)',
      maxHeight: 'calc(100vh - var(--hh,56px) - 24px)',
      overflowY: 'auto'
    }
  }, body);
  return React.createElement(React.Fragment, null, React.createElement("div", {
    onClick: onClose,
    "aria-hidden": "true",
    style: {
      position: 'fixed',
      inset: 0,
      background: 'rgba(0,0,0,.55)',
      zIndex: 40
    }
  }), React.createElement("aside", {
    style: {
      position: 'fixed',
      top: 0,
      bottom: 0,
      left: 0,
      width: 288,
      maxWidth: '86vw',
      zIndex: 50,
      overflowY: 'auto',
      background: 'var(--bg)',
      borderRight: '1px solid var(--line)',
      padding: 'calc(env(safe-area-inset-top,0px) + 12px) 12px 12px calc(env(safe-area-inset-left,0px) + 12px)'
    }
  }, body));
}
export function ModCrumb(_ref336) {
  var id = _ref336.id;
  var _React$useContext4 = React.useContext(NavCtx),
    go = _React$useContext4.go,
    c = NV.cat(id);
  return React.createElement("div", {
    className: "flex flex-wrap items-center gap-x-2 gap-y-1 px-3 pt-2.5 pb-0"
  }, React.createElement("nav", {
    "aria-label": "Breadcrumb",
    className: "flex flex-wrap items-center gap-x-2 gap-y-1"
  }, React.createElement("button", {
    type: "button",
    className: "nvcrumb",
    onClick: function onClick() {
      return go('home');
    }
  }, React.createElement(Icon, {
    name: "LayoutDashboard",
    size: 12
  }), "Home"), c && React.createElement(React.Fragment, null, React.createElement("span", {
    className: "d text-[12px]",
    "aria-hidden": "true"
  }, "/"), React.createElement("span", {
    className: "lab",
    "data-crumb-cat": true
  }, c.name))), LR.CAPTURABLE.indexOf(id) >= 0 && React.createElement(LrCaptureBtn, {
    id: id
  }));
}
export var _nvIdx = null;
export function nvIndex() {
  if (!_nvIdx) _nvIdx = NV.buildIndex({
    LAB_SIMS: LAB_SIMS,
    SPEC_SIMS: SPEC_SIMS,
    LESSONS: LESSONS,
    TRACKS: TRACKS,
    FORMS: FORMS,
    GL: GL,
    COMPS: COMPS
  });
  return _nvIdx;
}
export function SearchPalette(_ref337) {
  var onClose = _ref337.onClose,
    onRun = _ref337.onRun;
  var _useState585 = useState(''),
    _useState586 = _slicedToArray(_useState585, 2),
    q = _useState586[0],
    setQ = _useState586[1],
    _useState587 = useState(0),
    _useState588 = _slicedToArray(_useState587, 2),
    sel = _useState588[0],
    setSel = _useState588[1],
    inp = useRef(null),
    box = useRef(null);
  var idx = useMemo(nvIndex, []);
  var typed = q.trim().length > 0;
  var items = useMemo(function () {
    return typed ? NV.search(idx, q, 40) : idx.filter(function (i) {
      return i.type === 'Module';
    });
  }, [q, idx, typed]);
  useEffect(function () {
    setSel(0);
  }, [q]);
  useEffect(function () {
    if (inp.current) inp.current.focus();
  }, []);
  useEffect(function () {
    var e = document.getElementById('nvs-' + sel);
    if (e && e.scrollIntoView) e.scrollIntoView({
      block: 'nearest'
    });
  }, [sel, items]);
  var key = function key(e) {
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      onClose();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (items.length) setSel(function (i) {
        return (i + 1) % items.length;
      });
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (items.length) setSel(function (i) {
        return (i + items.length - 1) % items.length;
      });
    } else if (e.key === 'Home' && e.target === inp.current && e.ctrlKey) {
      e.preventDefault();
      setSel(0);
    } else if (e.key === 'Enter') {
      if (items[sel]) {
        e.preventDefault();
        onRun(items[sel]);
      }
    } else if (e.key === 'Tab') {
      var f = box.current ? Array.from(box.current.querySelectorAll('input,button')) : [];
      if (!f.length) return;
      var a = document.activeElement,
        i = f.indexOf(a);
      if (e.shiftKey && i <= 0) {
        e.preventDefault();
        f[f.length - 1].focus();
      } else if (!e.shiftKey && i === f.length - 1) {
        e.preventDefault();
        f[0].focus();
      }
    }
  };
  var lastCat = null;
  return React.createElement("div", {
    style: {
      position: 'fixed',
      inset: 0,
      zIndex: 60,
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'flex-start',
      padding: 'calc(env(safe-area-inset-top,0px) + 8vh) 12px 12px',
      background: 'rgba(0,0,0,.6)'
    },
    onMouseDown: function onMouseDown(e) {
      if (e.target === e.currentTarget) onClose();
    }
  }, React.createElement("div", {
    ref: box,
    role: "dialog",
    "aria-modal": "true",
    "aria-label": "Search",
    className: "panel w-full",
    style: {
      maxWidth: 600,
      maxHeight: '80vh',
      display: 'flex',
      flexDirection: 'column'
    },
    onKeyDown: key
  }, React.createElement("div", {
    className: "flex items-center gap-2 p-2.5",
    style: {
      borderBottom: '1px solid var(--line)'
    }
  }, React.createElement("span", {
    className: "d"
  }, React.createElement(Icon, {
    name: "Search",
    size: 16
  })), React.createElement("input", {
    ref: inp,
    type: "text",
    value: q,
    onChange: function onChange(e) {
      return setQ(e.target.value);
    },
    placeholder: "Search modules, lessons, formulas, terms\u2026",
    "aria-label": "Search modules, lessons, formulas and terms",
    role: "combobox",
    "aria-expanded": "true",
    "aria-controls": "nvs-list",
    "aria-activedescendant": items.length ? 'nvs-' + sel : undefined,
    "aria-autocomplete": "list",
    autoComplete: "off",
    spellCheck: false,
    className: "flex-1 min-w-0 bg-transparent border-0 outline-none text-[15px]",
    style: {
      color: 'var(--ink)',
      fontFamily: 'var(--sans)'
    }
  }), React.createElement("button", {
    type: "button",
    className: "btn",
    "aria-label": "Close search",
    onClick: onClose,
    style: {
      padding: '4px 7px'
    }
  }, React.createElement(Icon, {
    name: "X",
    size: 14
  }))), React.createElement("div", {
    id: "nvs-list",
    role: "listbox",
    "aria-label": typed ? 'Search results' : 'All modules',
    className: "overflow-y-auto p-1.5",
    style: {
      minHeight: 0
    }
  }, items.map(function (it, i) {
    var c = it.type === 'Module' ? NV.cat(it.run.id) : null,
      head = !typed && c && c.id !== lastCat ? c : null;
    if (c) lastCat = c.id;
    return React.createElement(React.Fragment, {
      key: it.type + it.label + i
    }, head && React.createElement("div", {
      className: "lab px-2 pt-2 pb-1",
      role: "presentation"
    }, head.name), React.createElement("button", {
      type: "button",
      role: "option",
      id: 'nvs-' + i,
      "aria-selected": sel === i,
      tabIndex: -1,
      className: "nvopt",
      onMouseMove: function onMouseMove() {
        if (sel !== i) setSel(i);
      },
      onClick: function onClick() {
        return onRun(it);
      }
    }, React.createElement("span", {
      className: sel === i ? 'c' : 'd'
    }, React.createElement(Icon, {
      name: it.type === 'Module' ? NV.mod(it.run.id).icon : NV.TYPE_ICON[it.type],
      size: 16
    })), React.createElement("span", {
      className: "min-w-0 flex-1"
    }, React.createElement("span", {
      className: "block truncate"
    }, it.label), React.createElement("span", {
      className: "block truncate d text-[11.5px]"
    }, it.sub)), React.createElement("span", {
      className: "lab shrink-0"
    }, it.type)));
  }), typed && !items.length && React.createElement("div", {
    className: "d p-3 text-[13px]"
  }, "Nothing matches \u201C", q.trim(), "\u201D. Try a topic (noise figure), a module (Smith chart) or a formula (Nyquist).")), React.createElement("div", {
    className: "d text-[11.5px] px-3 py-2 flex flex-wrap gap-x-4 gap-y-1",
    style: {
      borderTop: '1px solid var(--line)'
    },
    "aria-live": "polite"
  }, React.createElement("span", null, typed ? items.length >= 40 ? 'Best 40 matches' : items.length + (items.length === 1 ? ' match' : ' matches') : '18 modules'), React.createElement("span", {
    className: "mono"
  }, "\u2191\u2193 move \xB7 Enter open \xB7 Esc close"))));
}
export var SH = {
  KEY: 'comms-start-v1',
  PASS: 80
};
SH.COURSES = [{
  t: 'P',
  code: 'ECE 222'
}, {
  t: 'M',
  code: 'ECE 313'
}, {
  t: 'D',
  code: 'ECE 321'
}, {
  t: 'T',
  code: 'ECE 322'
}];
SH.tracks = SH.COURSES.map(function (c) {
  return c.t;
});
SH.course = function (t) {
  return SH.COURSES.find(function (c) {
    return c.t === t;
  }) || null;
};
SH.clean = function (raw) {
  var o = raw;
  if (typeof o === 'string') {
    try {
      o = JSON.parse(o);
    } catch (e) {
      o = null;
    }
  }
  if (!o || _typeof(o) !== 'object' || Array.isArray(o)) o = {};
  return {
    open: o.open === true ? true : o.open === false ? false : null,
    course: SH.tracks.indexOf(o.course) >= 0 ? o.course : null
  };
};
SH.scored = function (best) {
  var b = best && _typeof(best) === 'object' ? best : {};
  return Object.keys(b).some(function (k) {
    return typeof b[k] === 'number' && b[k] > 0;
  });
};
SH.fresh = function (best, recent) {
  return !SH.scored(best) && !(Array.isArray(recent) && recent.length > 0);
};
SH.title = function (best) {
  return SH.scored(best) ? 'Continue learning' : 'Start here';
};
SH.isOpen = function (prefs, fresh) {
  return prefs && prefs.open !== null && prefs.open !== undefined ? prefs.open : !!fresh;
};
SH.passed = function (best, id) {
  return !!best && typeof best[id] === 'number' && best[id] >= SH.PASS;
};
SH.pool = function (lessons, track) {
  return track ? lessons.filter(function (l) {
    return l.track === track;
  }) : lessons.slice();
};
SH.next = function (lessons, best, track) {
  return SH.pool(lessons, track).find(function (l) {
    return !SH.passed(best, l.id);
  }) || null;
};
SH.count = function (lessons, best, track) {
  var p = SH.pool(lessons, track);
  return {
    passed: p.filter(function (l) {
      return SH.passed(best, l.id);
    }).length,
    total: p.length
  };
};
SH.mins = function (l) {
  return Math.max(1, Math.round((l && l.len > 0 ? l.len : 0) / 60));
};
export function useStartPrefs() {
  var _useState589 = useState(function () {
      var raw = null;
      try {
        raw = localStorage.getItem(SH.KEY);
      } catch (e) {}
      return SH.clean(raw);
    }),
    _useState590 = _slicedToArray(_useState589, 2),
    p = _useState590[0],
    setP = _useState590[1];
  var upd = useCallback(function (patch) {
    return setP(function (prev) {
      var n = SH.clean(_objectSpread(_objectSpread({}, prev), patch));
      try {
        localStorage.setItem(SH.KEY, JSON.stringify(n));
      } catch (e) {}
      return n;
    });
  }, []);
  return [p, upd];
}
export var SH_STEPS = [{
  k: 'learn',
  t: 'Learn',
  d: 'Read a lesson and take its check. A score of 80% or more opens the next lesson.',
  b: [{
    id: 'm5',
    label: 'Open the lessons'
  }]
}, {
  k: 'practise',
  t: 'Practise',
  d: 'Most formula cards come with random practice problems and worked solutions.',
  b: [{
    id: 'm7',
    label: 'Open the Formula Library'
  }]
}, {
  k: 'explore',
  t: 'Explore',
  d: 'The simulators run the same equations. Change a value and watch the result respond.',
  b: [{
    id: 'm1',
    label: 'Open the first simulator'
  }]
}, {
  k: 'test',
  t: 'Test and review',
  d: 'A timed mock exam shows where you stand. The Weak-spots review brings back the problems you attempted, on a spaced schedule.',
  b: [{
    id: 'm12',
    label: 'Take a mock exam'
  }, {
    id: 'm11',
    label: 'Open the review',
    due: true
  }]
}];
export function StartHere(_ref338) {
  var st = _ref338.st,
    recent = _ref338.recent,
    due = _ref338.due,
    go = _ref338.go,
    run = _ref338.run,
    setSt = _ref338.setSt;
  var _useStartPrefs = useStartPrefs(),
    _useStartPrefs2 = _slicedToArray(_useStartPrefs, 2),
    pf = _useStartPrefs2[0],
    upd = _useStartPrefs2[1];
  var best = st && st.best || {},
    track = pf.course,
    fresh = SH.fresh(best, recent),
    open = SH.isOpen(pf, fresh);
  var nx = SH.next(LESSONS, best, track),
    cnt = SH.count(LESSONS, best, track),
    crs = SH.course(track);
  var start = function start() {
    if (!nx) return;
    if (setSt && st && Array.isArray(st.enrolled) && st.enrolled.indexOf(nx.track) < 0) setSt(function (s) {
      return s.enrolled.indexOf(nx.track) >= 0 ? s : _objectSpread(_objectSpread({}, s), {}, {
        enrolled: s.enrolled.concat(nx.track)
      });
    });
    run({
      kind: 'lesson',
      id: nx.id
    });
  };
  return React.createElement("section", {
    className: "inset p-3 mt-3 sm:mt-4",
    "aria-labelledby": "sh-h",
    "data-start-here": true,
    "data-open": open ? '1' : '0'
  }, React.createElement("div", {
    className: "flex flex-wrap items-center gap-x-3 gap-y-1"
  }, React.createElement("h3", {
    id: "sh-h",
    className: "m-0 text-[15px] font-semibold"
  }, SH.title(best)), open && React.createElement("span", {
    className: "d text-[12.5px] min-w-0 hidden sm:block sm:flex-1"
  }, "New to the app? This takes a minute."), React.createElement("button", {
    type: "button",
    className: "btn ml-auto",
    "data-sh-toggle": true,
    "aria-expanded": open,
    "aria-controls": open ? 'sh-body' : undefined,
    onClick: function onClick() {
      return upd({
        open: !open
      });
    }
  }, open ? 'Hide the guide' : 'Show the guide')), React.createElement("div", {
    className: "flex flex-wrap items-center gap-x-4 gap-y-2 mt-2",
    "data-sh-next": true
  }, nx ? React.createElement(React.Fragment, null, React.createElement("div", {
    className: "min-w-0 flex-1",
    style: {
      flexBasis: '15rem'
    }
  }, React.createElement("div", {
    className: "d text-[12.5px]"
  }, "Next lesson", crs ? ' in ' + crs.code : ''), React.createElement("div", {
    className: "font-semibold leading-snug",
    style: {
      fontSize: 14
    }
  }, React.createElement("span", {
    className: "mono c"
  }, nx.id), " \xB7 ", nx.title), React.createElement("div", {
    className: "d text-[12.5px]"
  }, SH.mins(nx), " min \xB7 ", cnt.passed, " of ", cnt.total, " lessons passed", crs ? '' : ' in all four subjects')), React.createElement("button", {
    type: "button",
    className: "btn on cy",
    "data-sh-start": true,
    "aria-label": 'Start lesson ' + nx.id + ': ' + nx.title,
    onClick: start
  }, "Start lesson")) : React.createElement(React.Fragment, null, React.createElement("div", {
    className: "min-w-0 flex-1",
    style: {
      flexBasis: '15rem'
    }
  }, React.createElement("div", {
    className: "font-semibold",
    style: {
      fontSize: 14
    }
  }, crs ? 'All ' + cnt.total + ' ' + crs.code + ' lessons are passed.' : 'All ' + cnt.total + ' lessons are passed.'), React.createElement("div", {
    className: "d text-[12.5px]"
  }, "Test yourself next, or pick another course below.")), React.createElement("button", {
    type: "button",
    className: "btn on cy",
    "data-sh-start": true,
    onClick: function onClick() {
      return go('m12');
    }
  }, "Take a mock exam"))), open && React.createElement("div", {
    id: "sh-body",
    className: "grid gap-x-6 gap-y-4 mt-4 lg:grid-cols-2"
  }, React.createElement("div", {
    className: "min-w-0 lg:col-start-1"
  }, React.createElement("div", {
    className: "font-semibold text-[13px]",
    id: "sh-c-h"
  }, "Your course ", React.createElement("span", {
    className: "d font-normal"
  }, "(optional)")), React.createElement("div", {
    className: "d text-[12.5px] mb-2"
  }, "Pick one and the next lesson follows it. Pick it again to clear it."), React.createElement("div", {
    role: "group",
    "aria-labelledby": "sh-c-h",
    className: "grid gap-2",
    style: {
      gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,10.5rem),1fr))'
    }
  }, SH.COURSES.map(function (c) {
    var n = SH.count(LESSONS, best, c.t),
      on = track === c.t;
    return React.createElement("button", {
      key: c.t,
      type: "button",
      "data-sh-course": c.t,
      "aria-pressed": on,
      className: 'btn text-left flex flex-col items-start gap-0.5' + (on ? ' on cy' : ''),
      style: {
        height: 'auto',
        padding: '7px 10px'
      },
      onClick: function onClick() {
        return upd({
          course: on ? null : c.t
        });
      }
    }, React.createElement("span", {
      className: "mono"
    }, c.code), React.createElement("span", {
      className: "leading-snug",
      style: {
        fontSize: 12.5
      }
    }, TRACKS[c.t].name), React.createElement("span", {
      className: "mono d",
      style: {
        fontSize: 12
      }
    }, n.passed, " of ", n.total, " passed"));
  }))), React.createElement("div", {
    className: "min-w-0 lg:col-start-2 lg:row-start-1 lg:row-span-2"
  }, React.createElement("div", {
    className: "font-semibold text-[13px] mb-2"
  }, "How to use it"), React.createElement("ol", {
    className: "m-0 p-0 grid gap-3 list-none",
    "data-sh-steps": true
  }, SH_STEPS.map(function (s, i) {
    return React.createElement("li", {
      key: s.k,
      className: "flex items-start gap-3",
      "data-sh-step": s.k
    }, React.createElement("span", {
      className: "mono c shrink-0 text-center",
      style: {
        width: 22,
        fontSize: 15,
        lineHeight: '22px'
      },
      "aria-hidden": "true"
    }, i + 1), React.createElement("div", {
      className: "min-w-0 flex-1 grid gap-1.5"
    }, React.createElement("div", {
      className: "text-[13px] leading-snug"
    }, React.createElement("b", null, s.t, "."), " ", React.createElement("span", {
      className: "d"
    }, s.d)), React.createElement("div", {
      className: "flex flex-wrap gap-2"
    }, s.b.map(function (b) {
      return React.createElement("button", {
        key: b.id,
        type: "button",
        className: "btn flex items-center gap-1.5",
        "data-sh-go": b.id,
        onClick: function onClick() {
          return go(b.id);
        }
      }, b.label, b.due && due > 0 && React.createElement("span", {
        className: "mono a"
      }, due, " due"));
    }))));
  }))), React.createElement("div", {
    className: "d text-[12.5px] leading-relaxed grid gap-3 min-w-0 content-start lg:col-start-1",
    "data-sh-notes": true
  }, React.createElement("div", {
    className: "flex flex-wrap items-center gap-x-3 gap-y-1.5"
  }, React.createElement("span", {
    className: "min-w-0 flex-1",
    style: {
      flexBasis: '14rem'
    }
  }, React.createElement("b", {
    style: {
      color: 'var(--ink)'
    }
  }, "Saving."), " Your progress is kept in this browser only. Offline and sync can save it as a file, or keep your devices in step when this page is open in Claude."), React.createElement("button", {
    type: "button",
    className: "btn",
    "data-sh-go": "m14",
    onClick: function onClick() {
      return go('m14');
    }
  }, "Offline and sync")), React.createElement("div", null, React.createElement("b", {
    style: {
      color: 'var(--ink)'
    }
  }, "Finding things."), " Use the Search button at the top, or press / on a keyboard, to find any module, lesson, formula or term."), React.createElement("div", {
    className: "flex flex-wrap items-center gap-x-3 gap-y-1.5"
  }, React.createElement("span", {
    className: "min-w-0 flex-1",
    style: {
      flexBasis: '14rem'
    }
  }, React.createElement("b", {
    style: {
      color: 'var(--ink)'
    }
  }, "Instructor or reviewer?"), " Content review lists what was checked against the course decks and where a reviewer signs off. The Answer checker re-derives practice answers by a second route. Each student can download a results file (CSV) from Offline and sync."), React.createElement("span", {
    className: "flex flex-wrap gap-2"
  }, React.createElement("button", {
    type: "button",
    className: "btn",
    "data-sh-go": "m13",
    onClick: function onClick() {
      return go('m13');
    }
  }, "Content review"), React.createElement("button", {
    type: "button",
    className: "btn",
    "data-sh-go": "m16",
    onClick: function onClick() {
      return go('m16');
    }
  }, "Answer checker"))))));
}
export function BrandMark(_ref339) {
  var _ref339$size = _ref339.size,
    size = _ref339$size === void 0 ? 24 : _ref339$size,
    title = _ref339.title,
    className = _ref339.className;
  var a = title ? {
    role: 'img',
    'aria-label': title
  } : {
    'aria-hidden': true
  };
  return React.createElement("svg", _extends({
    viewBox: "0 0 32 32",
    width: size,
    height: size,
    focusable: "false",
    className: className,
    style: {
      flex: 'none',
      display: 'block'
    }
  }, a), React.createElement("rect", {
    x: "1.5",
    y: "1.5",
    width: "29",
    height: "29",
    rx: "8",
    style: {
      fill: 'var(--panel)',
      stroke: 'var(--cyan)'
    },
    strokeWidth: "1.6"
  }), React.createElement("path", {
    d: BR.MARK.axis,
    style: {
      stroke: 'var(--dim)'
    },
    strokeWidth: "1",
    opacity: ".4"
  }), React.createElement("path", {
    d: BR.MARK.wave,
    fill: "none",
    style: {
      stroke: 'var(--cyan)'
    },
    strokeWidth: "2.2",
    strokeLinecap: "round",
    strokeLinejoin: "round"
  }), React.createElement("circle", {
    cx: BR.MARK.dot[0],
    cy: BR.MARK.dot[1],
    r: "2.2",
    style: {
      fill: 'var(--green)'
    }
  }));
}
export function Wordmark(_ref340) {
  var className = _ref340.className,
    style = _ref340.style;
  return React.createElement("span", {
    className: className,
    style: _objectSpread({
      textTransform: 'none'
    }, style)
  }, "Comms", React.createElement("span", {
    style: {
      color: 'var(--cyan)'
    }
  }, "Lab"));
}
export function BrandLine() {
  return React.createElement("div", {
    className: "flex flex-wrap items-center gap-x-2 gap-y-1 mb-2",
    "data-brand-line": true,
    style: {
      color: 'var(--ink)'
    }
  }, React.createElement(BrandMark, {
    size: 20
  }), React.createElement("b", {
    className: "font-semibold"
  }, React.createElement(Wordmark, null)), React.createElement("span", {
    className: "d"
  }, '· ' + BR.FULL), React.createElement("span", {
    className: "c font-medium"
  }, BR.TAGLINE));
}
export var NV_QUICK = ['m1', 'm2', 'm3', 'm4', 'm15', 'm17'];
export function HomeStat(_ref341) {
  var label = _ref341.label,
    value = _ref341.value,
    sub = _ref341.sub,
    tone = _ref341.tone;
  return React.createElement("div", {
    className: "nvtile"
  }, React.createElement("div", {
    className: "lab"
  }, label), React.createElement("div", {
    className: "mono text-[19px] leading-tight mt-0.5 ".concat(tone || '')
  }, value), sub && React.createElement("div", {
    className: "d text-[11.5px] mt-0.5"
  }, sub));
}
export function homeFigures(st, rs, mk, due) {
  var best = st.best || {},
    passed = LESSONS.filter(function (l) {
      return (best[l.id] || 0) >= 80;
    }).length;
  var prof = COMPS.filter(function (c) {
      return mast(c, st) >= 80;
    }).length,
    started = COMPS.filter(function (c) {
      return mast(c, st) > 0;
    }).length;
  var tracked = 0;
  Object.keys(rs.items).forEach(function (k) {
    if (rvDescribe(k, rs.items[k])) tracked++;
  });
  var hist = mk.hist || [],
    last = hist.length ? hist[hist.length - 1] : null;
  var lastPct = last ? Math.round(last.right / last.n * 100) : null,
    bestPct = hist.length ? Math.max.apply(Math, _toConsumableArray(hist.map(function (h) {
      return Math.round(h.right / h.n * 100);
    }))) : null;
  var bee = st.bee || {};
  return {
    passed: passed,
    lessons: LESSONS.length,
    xp: st.xp || 0,
    prof: prof,
    started: started,
    comps: COMPS.length,
    tracked: tracked,
    due: due,
    sittings: hist.length,
    lastPct: lastPct,
    bestPct: bestPct,
    matches: bee.matches || 0,
    wins: bee.wins || 0
  };
}
export function HomeBody(_ref342) {
  var live = _ref342.live,
    st = _ref342.st,
    recent = _ref342.recent,
    go = _ref342.go,
    run = _ref342.run,
    setSt = _ref342.setSt;
  var rs = useRvStore(),
    mk = useMkStore(),
    due = useRvDue();
  var F = homeFigures(st, rs, mk, due);
  var cardBtn = function cardBtn(id, extra) {
    var m = NV.mod(id);
    return React.createElement("button", {
      key: id,
      type: "button",
      "data-home-card": id,
      className: "nvcard",
      onClick: function onClick() {
        return go(id);
      }
    }, React.createElement("span", {
      className: "flex items-center gap-2 min-w-0"
    }, React.createElement("span", {
      className: "c"
    }, React.createElement(Icon, {
      name: m.icon,
      size: 18
    })), React.createElement("span", {
      className: "mono d text-[11.5px]"
    }, m.n), React.createElement("span", {
      className: "font-semibold min-w-0 truncate",
      style: {
        fontSize: 14
      }
    }, m.name)), React.createElement("span", {
      className: "d text-[12.5px] leading-snug"
    }, m.desc), extra && React.createElement("span", {
      className: "mono text-[12px] g truncate",
      "data-live": true
    }, extra));
  };
  return React.createElement("div", {
    className: "grid gap-4"
  }, React.createElement("div", {
    className: "panel p-4"
  }, React.createElement("div", {
    className: "flex flex-wrap items-start gap-x-6 gap-y-3"
  }, React.createElement("div", {
    className: "min-w-0 flex-1",
    style: {
      flexBasis: '22rem'
    }
  }, React.createElement("div", {
    className: "flex items-center gap-3",
    "data-home-brand": true
  }, React.createElement(BrandMark, {
    size: 48
  }), React.createElement("div", {
    className: "min-w-0"
  }, React.createElement("h2", {
    className: "m-0 text-[26px] leading-none font-semibold",
    style: {
      letterSpacing: '-.01em'
    }
  }, React.createElement(Wordmark, null)), React.createElement("div", {
    className: "d mt-1.5 text-[12.5px] leading-snug"
  }, BR.FULL), React.createElement("div", {
    className: "c mt-0.5 font-semibold leading-snug",
    style: {
      fontSize: 14
    },
    "data-home-tagline": true
  }, BR.TAGLINE))), React.createElement("p", {
    className: "d mt-2 mb-0 leading-normal max-w-2xl"
  }, BR.DESC, " Use it with ECE 222, 313, 321 and 322: read a lesson, practise with worked solutions, run the equations in a simulator, then test yourself.", React.createElement("span", {
    className: "hidden sm:inline"
  }, " The equations follow Tomasi and Frenzel.")))), React.createElement(StartHere, {
    st: st,
    recent: recent,
    due: due,
    go: go,
    run: run,
    setSt: setSt
  }), React.createElement("div", {
    className: "flex flex-wrap gap-2 mt-4",
    role: "group",
    "aria-label": "Shortcuts"
  }, React.createElement("button", {
    type: "button",
    className: "btn flex items-center gap-1.5",
    "data-home-go": "m7",
    onClick: function onClick() {
      return go('m7');
    }
  }, React.createElement(Icon, {
    name: "Sigma",
    size: 14
  }), "Formula Library"), React.createElement("button", {
    type: "button",
    className: "btn flex items-center gap-1.5",
    "data-home-go": "m5",
    onClick: function onClick() {
      return go('m5');
    }
  }, React.createElement(Icon, {
    name: "GraduationCap",
    size: 14
  }), "Lessons and practice"), React.createElement("button", {
    type: "button",
    className: "btn flex items-center gap-1.5",
    "data-home-go": "m11",
    onClick: function onClick() {
      return go('m11');
    }
  }, React.createElement(Icon, {
    name: "Repeat",
    size: 14
  }), "Weak-spots review", due > 0 && React.createElement("span", {
    className: "mono a"
  }, due, " due")), React.createElement("button", {
    type: "button",
    className: "btn flex items-center gap-1.5",
    "data-home-go": "m12",
    onClick: function onClick() {
      return go('m12');
    }
  }, React.createElement(Icon, {
    name: "Timer",
    size: 14
  }), "Mock exam"), React.createElement("button", {
    type: "button",
    className: "btn flex items-center gap-1.5",
    "data-home-go": "m16",
    onClick: function onClick() {
      return go('m16');
    }
  }, React.createElement(Icon, {
    name: "ShieldCheck",
    size: 14
  }), "Answer checker"), React.createElement("button", {
    type: "button",
    className: "btn flex items-center gap-1.5",
    "data-home-go": "m19",
    onClick: function onClick() {
      return go('m19');
    }
  }, React.createElement(Icon, {
    name: "FileText",
    size: 14
  }), "Lab report"))), React.createElement("div", null, React.createElement("h3", {
    className: "lab m-0 mb-1"
  }, "Simulators"), React.createElement("p", {
    className: "d text-[12.5px] leading-snug mt-0 mb-2 max-w-3xl"
  }, "The four bench simulators share one live state. Change the carrier, the local oscillator or the noise floor in one and the block cards, the scope and the link budget respond at once."), React.createElement("div", {
    className: "grid gap-3",
    style: {
      gridTemplateColumns: 'repeat(auto-fill,minmax(min(100%,17rem),1fr))'
    }
  }, NV_QUICK.map(function (id) {
    return cardBtn(id, live[id]);
  }))), React.createElement("div", {
    className: "grid gap-4",
    style: {
      gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,22rem),1fr))'
    }
  }, React.createElement("div", {
    className: "panel p-3",
    "data-home-progress": true
  }, React.createElement("h3", {
    className: "lab m-0 mb-2"
  }, "Your progress"), React.createElement("div", {
    className: "grid gap-2",
    style: {
      gridTemplateColumns: 'repeat(auto-fill,minmax(8.5rem,1fr))'
    }
  }, React.createElement(HomeStat, {
    label: "Lessons passed",
    value: F.passed + ' / ' + F.lessons,
    sub: "best score 80% or more",
    tone: F.passed ? 'g' : ''
  }), React.createElement(HomeStat, {
    label: "Competencies",
    value: F.prof + ' / ' + F.comps,
    sub: F.started + ' started',
    tone: F.prof ? 'g' : ''
  }), React.createElement(HomeStat, {
    label: "Review due",
    value: F.due,
    sub: F.tracked + ' items tracked',
    tone: F.due ? 'a' : ''
  }), React.createElement(HomeStat, {
    label: "Mock exam",
    value: F.lastPct === null ? 'none yet' : F.lastPct + '%',
    sub: F.sittings ? F.sittings + (F.sittings === 1 ? ' sitting' : ' sittings') + ', best ' + F.bestPct + '%' : 'no sittings yet',
    tone: F.lastPct === null ? 'd' : 'c'
  }), React.createElement(HomeStat, {
    label: "Quiz bee",
    value: F.wins + ' / ' + F.matches,
    sub: "matches won",
    tone: F.matches ? 'c' : ''
  }), React.createElement(HomeStat, {
    label: "XP",
    value: F.xp,
    sub: "Learning Platform"
  })), React.createElement("div", {
    className: "mt-2",
    "aria-hidden": "true",
    style: {
      height: 4,
      background: '#0c0f12',
      border: '1px solid var(--line)',
      borderRadius: 2
    }
  }, React.createElement("div", {
    style: {
      height: '100%',
      width: (F.lessons ? Math.round(F.passed / F.lessons * 100) : 0) + '%',
      background: 'var(--cyan)'
    }
  })), React.createElement("div", {
    className: "d text-[11.5px] mt-1.5"
  }, "Read from the progress saved in this browser. Nothing here is estimated.")), React.createElement("div", {
    className: "panel p-3",
    "data-home-recent": true
  }, React.createElement("h3", {
    className: "lab m-0 mb-2"
  }, "Recently opened"), recent.length ? React.createElement("div", {
    className: "grid gap-1 grid-cols-[minmax(0,1fr)]"
  }, recent.map(function (id) {
    var m = NV.mod(id),
      c = NV.cat(id);
    return React.createElement("button", {
      key: id,
      type: "button",
      "data-home-recent-item": id,
      className: "nvrow",
      onClick: function onClick() {
        return go(id);
      }
    }, React.createElement("span", {
      className: "mono d text-[11px] w-[18px] text-right shrink-0"
    }, m.n), React.createElement("span", {
      className: "c"
    }, React.createElement(Icon, {
      name: m.icon,
      size: 15
    })), React.createElement("span", {
      className: "min-w-0 truncate"
    }, m.name), React.createElement("span", {
      className: "d text-[11.5px] ml-auto shrink-0 hidden sm:inline"
    }, c.name));
  })) : React.createElement("div", {
    className: "d text-[13px]"
  }, "Modules you open appear here, newest first. The list is kept in this browser only."))), React.createElement("div", null, React.createElement("h3", {
    className: "lab m-0 mb-2"
  }, "Browse by category"), React.createElement("div", {
    className: "grid gap-3",
    style: {
      gridTemplateColumns: 'repeat(auto-fill,minmax(min(100%,19rem),1fr))'
    }
  }, NV.cats.map(function (c) {
    return React.createElement("div", {
      key: c.id,
      className: "panel p-3 min-w-0",
      "data-home-cat": c.id
    }, React.createElement("div", {
      className: "flex items-center gap-2"
    }, React.createElement("span", {
      className: "c"
    }, React.createElement(Icon, {
      name: c.icon,
      size: 18
    })), React.createElement("span", {
      className: "font-semibold min-w-0 truncate",
      style: {
        fontSize: 14
      }
    }, c.name), React.createElement("span", {
      className: "mono d text-[11.5px] ml-auto"
    }, c.mods.length)), React.createElement("div", {
      className: "d text-[12.5px] leading-snug mt-1 mb-2"
    }, c.blurb), React.createElement("div", {
      className: "grid gap-0.5 grid-cols-[minmax(0,1fr)]"
    }, c.mods.map(function (id) {
      var m = NV.mod(id);
      return React.createElement("button", {
        key: id,
        type: "button",
        "data-home-mod": id,
        className: "nvrow",
        onClick: function onClick() {
          return go(id);
        }
      }, React.createElement("span", {
        className: "mono d text-[11px] w-[18px] text-right shrink-0"
      }, m.n), React.createElement("span", {
        className: "min-w-0 truncate"
      }, m.name), id === 'm11' && due > 0 && React.createElement("span", {
        className: "mono a ml-auto text-[11px]"
      }, due));
    })));
  }))));
}
export function HomeView(props) {
  var _React$useContext5 = React.useContext(NavCtx),
    cur = _React$useContext5.cur,
    on = cur === 'home';
  return React.createElement("section", {
    id: "home",
    hidden: !on,
    "aria-label": "Home",
    className: "mb-5"
  }, on && React.createElement(HomeBody, props));
}
// Modules mount the first time they are opened and keep their state from then on. While a module is not shown it is
// frozen: React keeps what it rendered last and skips it when the app state changes, so moving a slider in module 2
// does not re-render the other modules you have visited. Opening the page with ?mount=all gives the original v34
// behaviour (every module mounted at start and re-rendered on every change). It exists to debug a suspected lazy-mount
// problem and for the equivalence test against v34, whose scripted session depends on the order modules mount in.
var MOUNT_ALL = function () {
  try {
    return /[?&]mount=all(&|$)/.test(window.location.search);
  } catch (e) {
    return false;
  }
}();
var Frozen = React.memo(function Frozen(_ref) {
  return _ref.content;
}, function (_prev, next) {
  return !MOUNT_ALL && !next.on;
});
export function Section(_ref343) {
  var id = _ref343.id,
    icon = _ref343.icon,
    title = _ref343.title,
    sub = _ref343.sub,
    children = _ref343.children,
    right = _ref343.right;
  var _React$useContext6 = React.useContext(NavCtx),
    cur = _React$useContext6.cur,
    on = cur === id;
  return React.createElement("section", {
    id: id,
    hidden: !on,
    className: "panel mb-5",
    style: {
      scrollMarginTop: 'calc(var(--hh,70px) + env(safe-area-inset-top,0px) + 8px)'
    }
  }, React.createElement(Frozen, {
    on: on,
    content: on || MOUNT_ALL ? React.createElement(React.Fragment, null, React.createElement(ModCrumb, {
      id: id
    }), React.createElement(SecHead, {
      icon: icon,
      title: title,
      sub: sub,
      right: right
    }), children) : null
  }));
}
export function App() {
  var _useState591 = useState(DEFAULTS),
    _useState592 = _slicedToArray(_useState591, 2),
    s = _useState592[0],
    setS = _useState592[1];
  var _useState593 = useState(loadStore),
    _useState594 = _slicedToArray(_useState593, 2),
    st = _useState594[0],
    setStRaw = _useState594[1];
  var setSt = useCallback(function (f) {
    return setStRaw(function (prev) {
      var nx = typeof f === 'function' ? f(prev) : f;
      saveStore(nx);
      return nx;
    });
  }, []);
  var set = useCallback(function (p) {
    return setS(function (prev) {
      return _objectSpread(_objectSpread({}, prev), typeof p === 'function' ? p(prev) : p);
    });
  }, []);
  var setBand = function setBand(b) {
    return set(function (prev) {
      return _objectSpread(_objectSpread({}, isoBand(b)), (b === 'AM' || b === 'FM') && (prev.mode === 'AM' || prev.mode === 'FM') ? {
        mode: b
      } : {});
    });
  };
  var setMode = function setMode(m) {
    return set(function (prev) {
      return _objectSpread({
        mode: m
      }, (m === 'AM' || m === 'FM') && prev.band !== m ? isoBand(m) : {});
    });
  };
  var _useState595 = useState('mix'),
    _useState596 = _slicedToArray(_useState595, 2),
    sel = _useState596[0],
    setSel = _useState596[1],
    _useState597 = useState(false),
    _useState598 = _slicedToArray(_useState597, 2),
    sound = _useState598[0],
    setSound = _useState598[1];
  var rx = rxMath(s),
    lk = linkMath(s, s.fc);
  var am = useMemo(function () {
    return amModel(s.Vc, s.Vm);
  }, [s.Vc, s.Vm]);
  var fm = useMemo(function () {
    return fmModel(s.Vc, s.df, s.fmFm);
  }, [s.Vc, s.df, s.fmFm]);
  var mod = {
    am: am,
    fm: fm
  };
  var modBw = s.mode === 'AM' ? 2 * s.amFm : s.mode === 'FM' ? fm.carson : 2 * s.fb / DIG[s.dig].k * 1;
  var ctx = {
    s: s,
    rx: rx,
    am: am,
    fm: fm,
    mode: s.mode === 'DIG' ? 'DIG' : s.mode,
    lk: lk
  };
  var au = useRef({
    tone: 1000,
    sig: 0,
    noise: 0
  });
  var att = Math.pow(10, -rx.ifAtt / 40),
    snrEff = lk.snrOut - rx.ifAtt + s.rfGain * 0;
  au.current = {
    tone: (s.mode === 'FM' ? s.fmFm : s.amFm) * 1000,
    sig: 0.12 * s.vol / 100 * att * (sel ? 1 : 1),
    noise: 0.1 * s.vol / 100 * Math.min(1, Math.pow(10, -clamp(snrEff, 0, 50) / 20) * 3 + (rx.ifOk ? 0 : 0.4))
  };
  useSpeaker(sound, au);
  var snap = useRef(s),
    live = useRef({});
  live.current = {
    s: s,
    rx: rx,
    lk: lk
  };
  useEffect(function () {
    // the log is a store outside React state (core/bench-log.js): a new line re-renders only module 4's console
    var push = benchLogPush;
    benchLogStart(BR.NAME + ' bench online. All blocks share one live state.');
    var n = 0;
    var id = setInterval(function () {
      n++;
      var _live$current = live.current,
        a = _live$current.s,
        r = _live$current.rx,
        l = _live$current.lk,
        prev = snap.current,
        ch = [];
      var w = {
        fc: function fc(v) {
          return "f_c \u2192 ".concat(fmtF(v));
        },
        fLO: function fLO(v) {
          return "f_LO \u2192 ".concat(fmtF(v));
        },
        band: function band(v) {
          return "band \u2192 ".concat(v);
        },
        mode: function mode(v) {
          return "modulation \u2192 ".concat(v);
        },
        Q: function Q(v) {
          return "Q \u2192 ".concat(v);
        },
        B: function B(v) {
          return "B \u2192 ".concat(fmtHz(v));
        },
        T: function T(v) {
          return "T \u2192 ".concat(dec(v, 0), " K");
        },
        Ps: function Ps(v) {
          return "P_s \u2192 ".concat(dec(v, 1), " dBm");
        },
        dist: function dist(v) {
          return "d \u2192 ".concat(dec(v, 1), " km");
        },
        Vm: function Vm(v) {
          return "V_m \u2192 ".concat(dec(v, 1), " V");
        },
        Vc: function Vc(v) {
          return "V_c \u2192 ".concat(dec(v, 1), " V");
        },
        df: function df(v) {
          return "\u0394f \u2192 ".concat(dec(v, 1), " kHz");
        },
        dig: function dig(v) {
          return "scheme \u2192 ".concat(v);
        },
        fb: function fb(v) {
          return "f_b \u2192 ".concat(v, " kb/s");
        }
      };
      Object.keys(w).forEach(function (k) {
        if (a[k] !== prev[k]) ch.push(w[k](a[k]));
      });
      snap.current = a;
      if (ch.length) push('evt', 'SET ' + ch.slice(0, 4).join('; '));
      if (n % 4 === 0) push('tick', "Pr=".concat(dec(l.Sant, 1), " dBm | N=").concat(dec(toDB(l.Nin / 1e-3), 1), " dBm | SNR=").concat(dec(l.snrOut, 1), " dB | NF=").concat(dec(l.NFdB, 2), " dB | G=").concat(dec(l.gain, 1), " dB | A=").concat(dec(l.att, 1), " dB | f_IF=").concat(fmtF(r.fIF)));
    }, 500);
    return function () {
      return clearInterval(id);
    };
  }, []);
  var wide = useWide(),
    _useState601 = useState(function () {
      try {
        return localStorage.getItem('comms-nav') !== '0';
      } catch (e) {
        return true;
      }
    }),
    _useState602 = _slicedToArray(_useState601, 2),
    navOpen = _useState602[0],
    setNavOpen = _useState602[1],
    _useState603 = useState(false),
    _useState604 = _slicedToArray(_useState603, 2),
    drawer = _useState604[0],
    setDrawer = _useState604[1];
  var _useState605 = useState(function () {
      try {
        return NV.fromHash(window.location.hash);
      } catch (e) {
        return NV.HOME;
      }
    }),
    _useState606 = _slicedToArray(_useState605, 2),
    cur = _useState606[0],
    setCur = _useState606[1];
  var _useState607 = useState(function () {
      var c = [];
      try {
        c = NV.openClean(localStorage.getItem(NV.CATS_KEY));
      } catch (e) {}
      var k = null;
      try {
        k = NV.cat(NV.fromHash(window.location.hash));
      } catch (e) {}
      return k && c.indexOf(k.id) < 0 ? c.concat(k.id) : c;
    }),
    _useState608 = _slicedToArray(_useState607, 2),
    cats = _useState608[0],
    setCats = _useState608[1];
  var _useState609 = useState(function () {
      try {
        return NV.recentClean(localStorage.getItem(NV.RECENT_KEY));
      } catch (e) {
        return [];
      }
    }),
    _useState610 = _slicedToArray(_useState609, 2),
    recent = _useState610[0],
    setRecent = _useState610[1];
  var _useState611 = useState(false),
    _useState612 = _slicedToArray(_useState611, 2),
    pal = _useState612[0],
    setPal = _useState612[1],
    sbtn = useRef(null),
    mbtn = useRef(null);
  var toggleNav = function toggleNav() {
    if (wide) setNavOpen(function (o) {
      var n = !o;
      try {
        localStorage.setItem('comms-nav', n ? '1' : '0');
      } catch (e) {}
      return n;
    });else setDrawer(function (d) {
      return !d;
    });
  };
  var expandNav = function expandNav() {
    setNavOpen(true);
    try {
      localStorage.setItem('comms-nav', '1');
    } catch (e) {}
  };
  var hdr = useRef(null),
    A = useAccount();
  useEffect(function () {
    var el = hdr.current;
    if (!el) return;
    var f = function f() {
      return document.documentElement.style.setProperty('--hh', el.offsetHeight + 'px');
    };
    f();
    var ro = window.ResizeObserver ? new ResizeObserver(f) : null;
    if (ro) ro.observe(el);
    window.addEventListener('resize', f);
    return function () {
      if (ro) ro.disconnect();
      window.removeEventListener('resize', f);
    };
  }, []);
  useEffect(function () {
    if (wide) setDrawer(false);
  }, [wide]);
  useEffect(function () {
    if (cur === NV.HOME) return;
    setRecent(function (r) {
      var n = NV.recentPush(r, cur);
      try {
        localStorage.setItem(NV.RECENT_KEY, JSON.stringify(n));
      } catch (e) {}
      return n;
    });
    var k = NV.cat(cur);
    if (k) setCats(function (c) {
      return c.indexOf(k.id) < 0 ? c.concat(k.id) : c;
    });
  }, [cur]);
  useEffect(function () {
    try {
      localStorage.setItem(NV.CATS_KEY, JSON.stringify(cats));
    } catch (e) {}
  }, [cats]);
  useEffect(function () {
    var f = function f() {
      var id = NV.HOME;
      try {
        id = NV.fromHash(window.location.hash);
      } catch (e) {}
      setCur(id);
      setDrawer(false);
      setPal(false);
      try {
        window.scrollTo(0, 0);
      } catch (e) {}
    };
    window.addEventListener('popstate', f);
    window.addEventListener('hashchange', f);
    return function () {
      window.removeEventListener('popstate', f);
      window.removeEventListener('hashchange', f);
    };
  }, []);
  useEffect(function () {
    var f = function f(e) {
      var t = e.target,
        tag = t && t.tagName,
        edit = !!t && (t.isContentEditable || tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT');
      if ((e.key === 'k' || e.key === 'K') && (e.ctrlKey || e.metaKey) && !e.altKey) {
        e.preventDefault();
        setPal(true);
        return;
      }
      if (e.key === '/' && !edit && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        setPal(true);
      }
    };
    document.addEventListener('keydown', f);
    return function () {
      return document.removeEventListener('keydown', f);
    };
  }, []);
  var go = function go(id) {
    if (!NV.valid(id)) return;
    setDrawer(false);
    setPal(false);
    setCur(id);
    try {
      if (window.location.hash !== '#' + id) window.history.pushState(null, '', '#' + id);
    } catch (e) {}
    try {
      window.scrollTo({
        top: 0,
        left: 0,
        behavior: A.set.smooth ? 'smooth' : 'auto'
      });
    } catch (e) {
      try {
        window.scrollTo(0, 0);
      } catch (e2) {}
    }
  };
  var goRef = useRef(go);
  goRef.current = go;
  // one stable function and a context value that only changes when the page changes, so consumers of NavCtx are not
  // re-rendered by unrelated state changes
  var goStable = useCallback(function (id) {
    return goRef.current(id);
  }, []);
  var navValue = useMemo(function () {
    return {
      cur: cur,
      go: goStable
    };
  }, [cur, goStable]);
  useEffect(function () {
    setNavGo(goStable);
    return function () {
      setNavGo(null);
    };
  }, [goStable]);
  var firstNav = useRef(true);
  useEffect(function () {
    if (firstNav.current) {
      firstNav.current = false;
      return;
    }
    var a = document.activeElement;
    if (a && a !== document.body && a.getClientRects().length > 0) return;
    var e = document.getElementById(cur),
      h = e && e.querySelector('h2');
    if (h) {
      h.setAttribute('tabindex', '-1');
      try {
        h.focus({
          preventScroll: true
        });
      } catch (x) {}
    }
  }, [cur]);
  useEffect(function () {
    // a single-page app has to keep the document title in step with the view (WCAG 2.4.2)
    var m = NV.mod(cur);
    document.title = m ? m.name + ' \u2013 ' + BR.NAME : BR.TITLE;
  }, [cur]);
  var closeDrawer = function closeDrawer() {
    setDrawer(false);
    var b = mbtn.current;
    if (b) b.focus();
  };
  var closePal = function closePal() {
    setPal(false);
    var b = sbtn.current;
    if (b) b.focus();
  };
  var _useState613 = useState(null),
    _useState614 = _slicedToArray(_useState613, 2),
    jump = _useState614[0],
    setJump = _useState614[1],
    studyLesson = function studyLesson(id) {
      setJump({
        id: id,
        n: Date.now()
      });
      go('m5');
    };
  var _useState615 = useState(null),
    _useState616 = _slicedToArray(_useState615, 2),
    cj = _useState616[0],
    setCj = _useState616[1],
    openComp = function openComp(id) {
      setCj({
        id: id,
        n: Date.now()
      });
      go('m6');
    };
  var _useState617 = useState(null),
    _useState618 = _slicedToArray(_useState617, 2),
    tj = _useState618[0],
    setTj = _useState618[1],
    openTerm = function openTerm(t) {
      setTj({
        t: t,
        n: Date.now()
      });
      go('m8');
    };
  var _useState619 = useState(null),
    _useState620 = _slicedToArray(_useState619, 2),
    fj = _useState620[0],
    setFj = _useState620[1],
    openFormula = function openFormula(id, mode) {
      setFj({
        id: id,
        mode: mode || 'calc',
        n: Date.now()
      });
      go('m7');
    };
  var _useState621 = useState(null),
    _useState622 = _slicedToArray(_useState621, 2),
    sj = _useState622[0],
    setSj = _useState622[1];
  SIMNAV.calc = function (p) {
    simPut(p.fid, SIMX.calcVals(p));
    openFormula(p.fid, 'calc');
  };
  SIMNAV.sim = function (p) {
    var x = SIMX.sim[p.fid];
    if (!x) return;
    simPut(x.id, x.pre(p));
    setSj({
      id: x.id,
      n: Date.now()
    });
    go('m9');
  };
  var mlab = s.mode === 'DIG' ? s.dig : s.mode;
  var liveCards = {
    m1: mlab + ' · ' + fmtF(s.fc),
    m2: 'f_IF ' + fmtF(rx.fIF) + (rx.ifOk ? '' : ' · check IF'),
    m3: mlab + ' · BW ' + fmtHz(modBw * 1000),
    m4: 'SNR ' + dec(lk.snrOut, 1) + ' dB · C ' + fmtBps(lk.C)
  };
  var runTarget = function runTarget(r) {
    if (!r) return;
    if (r.kind === 'go') go(r.id);else if (r.kind === 'lesson') studyLesson(r.id);else if (r.kind === 'formula') openFormula(r.id, r.mode);else if (r.kind === 'term') openTerm(r.t);else if (r.kind === 'comp') openComp(r.id);
  };
  var runSearch = function runSearch(it) {
    setPal(false);
    runTarget(it.run);
  };
  var chips = [['Mode', s.mode === 'DIG' ? s.dig : s.mode, 'g'], ['f_RF', fmtF(s.fc), 'g'], ['f_IF', fmtF(rx.fIF), rx.ifOk ? 'g' : 'r'], ['SNR', dec(lk.snrOut, 1) + ' dB', lk.snrOut < 10 ? 'r' : 'c'], ['C', fmtBps(lk.C), 'a']];
  return React.createElement("div", {
    style: {
      maxWidth: 1480,
      margin: '0 auto'
    }
  }, React.createElement("a", {
    href: "#main",
    className: "skip-link",
    onClick: function onClick(e) {
      // the page uses #hash for routing, so the link must not change the hash
      e.preventDefault();
      var m = document.getElementById('main');
      if (m) {
        m.setAttribute('tabindex', '-1');
        m.focus();
      }
    }
  }, "Skip to content"), React.createElement("header", {
    ref: hdr,
    className: "sticky z-20 mb-4 py-2",
    style: {
      top: 'env(safe-area-inset-top,0px)',
      background: 'var(--bg)',
      borderBottom: '1px solid var(--line)'
    }
  }, React.createElement("div", {
    className: "flex flex-wrap items-center gap-x-4 gap-y-2"
  }, React.createElement("div", {
    className: "flex items-center gap-2 order-1"
  }, React.createElement("button", {
    ref: mbtn,
    className: "btn lg:hidden",
    "aria-label": "Open navigation",
    "aria-expanded": drawer,
    "aria-controls": "side-nav",
    onClick: toggleNav,
    style: {
      padding: '5px 8px'
    }
  }, React.createElement(Icon, {
    name: "Menu",
    size: 18
  })), React.createElement(BrandMark, {
    size: 28
  }), React.createElement("h1", {
    className: "m-0 text-[17px] sm:text-[20px] font-semibold",
    style: {
      letterSpacing: '.01em'
    }
  }, React.createElement("button", {
    type: "button",
    "data-brand": true,
    "aria-label": BR.NAME + ', go to Home',
    title: "Home",
    onClick: function onClick() {
      return go('home');
    },
    style: {
      background: 'none',
      border: 0,
      padding: 0,
      margin: 0,
      color: 'inherit',
      font: 'inherit',
      letterSpacing: 'inherit',
      textTransform: 'none',
      cursor: 'pointer'
    }
  }, React.createElement(Wordmark, null)))), A.set.chips && React.createElement("div", {
    className: "order-3 min-[1180px]:order-2 w-full min-[1180px]:w-auto min-[1180px]:ml-auto flex flex-wrap gap-x-4 gap-y-1 mono text-[12px]",
    "data-readouts": true,
    role: "group",
    "aria-label": "Simulator bench readouts",
    title: "Live readouts from the simulator bench (Sections 1 to 4)"
  }, chips.map(function (_ref344) {
    var _ref345 = _slicedToArray(_ref344, 3),
      k = _ref345[0],
      v = _ref345[1],
      c = _ref345[2];
    return React.createElement("span", {
      key: k
    }, React.createElement("span", {
      className: "d"
    }, k, " "), React.createElement("span", {
      className: c
    }, v));
  })), React.createElement("div", {
    className: A.set.chips ? 'order-2 min-[1180px]:order-3 ml-auto min-[1180px]:ml-0' : 'order-2 ml-auto'
  }, React.createElement("div", {
    className: "flex items-center gap-2"
  }, React.createElement("button", {
    ref: sbtn,
    type: "button",
    "data-search-open": true,
    className: "btn flex items-center gap-2",
    "aria-label": "Search modules, lessons, formulas and terms",
    "aria-haspopup": "dialog",
    title: "Search ( / )",
    onClick: function onClick() {
      return setPal(true);
    },
    style: {
      padding: '5px 8px'
    }
  }, React.createElement(Icon, {
    name: "Search",
    size: 16
  }), React.createElement("span", {
    className: "hidden sm:inline d",
    style: {
      textTransform: 'none',
      letterSpacing: 0,
      minWidth: '7.5rem',
      textAlign: 'left'
    }
  }, "Search\u2026"), React.createElement("kbd", {
    className: "mono d hidden md:inline text-[11px]",
    "aria-hidden": "true"
  }, "/")), React.createElement(AccountMenu, {
    A: A,
    go: go,
    onResetBench: function onResetBench() {
      return setS(DEFAULTS);
    }
  }))))), React.createElement(NavCtx.Provider, {
    value: navValue
  }, React.createElement("div", {
    className: "flex items-start gap-4"
  }, React.createElement(SideNav, {
    cur: cur,
    wide: wide,
    open: navOpen,
    drawer: drawer,
    onToggle: toggleNav,
    onExpand: expandNav,
    onPick: go,
    onClose: closeDrawer,
    cats: cats,
    setCats: setCats,
    onSearch: function onSearch() {
      return setPal(true);
    }
  }), React.createElement("main", {
    id: "main",
    className: "min-w-0 flex-1"
  }, React.createElement(HomeView, {
    live: liveCards,
    st: st,
    recent: recent,
    go: go,
    run: runTarget,
    setSt: setSt
  }), React.createElement(Section, {
    id: "m1",
    icon: "Network",
    title: "1 \xB7 Block diagram engine",
    sub: "Frenzel-style system flow, with scenarios, challenges and practice"
  }, React.createElement(BlockDiagram, {
    c: ctx,
    sel: sel,
    setSel: setSel
  }), React.createElement(BenchDepth, {
    m: "m1",
    s: s,
    set: set,
    sel: sel,
    setSel: setSel,
    st: st,
    setSt: setSt,
    openFormula: openFormula
  }), React.createElement(ScreenModels, {
    screen: "m1"
  })), React.createElement(Section, {
    id: "m2",
    icon: "Gauge",
    title: "2 \xB7 Superheterodyne control deck",
    sub: "Tomasi RF math: f_IF, f_img, IFRR, with challenges and practice"
  }, React.createElement(Receiver, {
    s: s,
    set: set,
    setBand: setBand,
    rx: rx,
    lk: lk,
    sound: sound,
    setSound: setSound
  }), React.createElement(BenchDepth, {
    m: "m2",
    s: s,
    set: set,
    sel: sel,
    setSel: setSel,
    st: st,
    setSt: setSt,
    openFormula: openFormula
  }), React.createElement(ScreenModels, {
    screen: "m2"
  })), React.createElement(Section, {
    id: "m3",
    icon: "Activity",
    title: "3 \xB7 Oscilloscope and spectrum analyzer",
    sub: "AM, FM and digital modulation, with challenges and practice"
  }, React.createElement(ModPanel, {
    s: s,
    set: set,
    setMode: setMode,
    mod: mod,
    lk: lk
  }), React.createElement(BenchDepth, {
    m: "m3",
    s: s,
    set: set,
    sel: sel,
    setSel: setSel,
    st: st,
    setSt: setSt,
    openFormula: openFormula
  }), React.createElement(ScreenModels, {
    screen: "m3"
  })), React.createElement(Section, {
    id: "m4",
    icon: "Calculator",
    title: "4 \xB7 Link budget and noise lab",
    sub: "N = kTB, Friis noise figure, Shannon\u2013Hartley, with challenges and practice"
  }, React.createElement(Link, {
    s: s,
    set: set,
    lk: lk,
    modBw: modBw
  }), React.createElement(BenchDepth, {
    m: "m4",
    s: s,
    set: set,
    sel: sel,
    setSel: setSel,
    st: st,
    setSt: setSt,
    openFormula: openFormula
  })), React.createElement(Section, {
    id: "m5",
    icon: "GraduationCap",
    title: "5 \xB7 Learning platform",
    sub: "Four subjects: lessons, practice problems, design problems and quiz bee"
  }, React.createElement(Platform, {
    go: go,
    ctx: ctx,
    jump: jump,
    st: st,
    setSt: setSt,
    openComp: openComp,
    openFormula: openFormula
  })), React.createElement(Section, {
    id: "m6",
    icon: "Target",
    title: "6 \xB7 Learning competencies",
    sub: COMPS.length + ' competencies aligned to the course decks'
  }, React.createElement(Competencies, {
    st: st,
    setSt: setSt,
    studyLesson: studyLesson,
    openTerm: openTerm,
    go: go,
    jump: cj,
    openFormula: openFormula
  })), React.createElement(Section, {
    id: "m7",
    icon: "Sigma",
    title: "7 \xB7 Formula table",
    sub: FORMS.length + ' formulas and ' + FTABLES.length + ' tables from the PADAYON ENGINEER sheet, with practice and design problems'
  }, React.createElement(Formulas, {
    openTerm: openTerm,
    jump: fj
  })), React.createElement(Section, {
    id: "m8",
    icon: "BookOpen",
    title: "8 \xB7 Glossary",
    sub: GL.length + ' terms, ' + CONFUSE.length + ' confusable sets and a drill'
  }, React.createElement(Glossary, {
    studyLesson: studyLesson,
    focus: tj,
    openFormula: openFormula
  })), React.createElement(Section, {
    id: "m9",
    icon: "FlaskConical",
    title: "9 \xB7 Communications Engineering Lab",
    sub: "Industry briefs and nine simulators: DAS, microwave, drive test, fiber, network, backhaul, data center, TV, analyzer"
  }, React.createElement(Lab, {
    sj: sj
  })), React.createElement(Section, {
    id: "m10",
    icon: "Compass",
    title: "10 \xB7 Specialty Fields",
    sub: "Satellite, telephony, radar, wireless, arrays, routing, optical, HF, VHF, EMC, security"
  }, React.createElement(SpecLab, null)), React.createElement(Section, {
    id: "m11",
    icon: "Repeat",
    title: "11 \xB7 Weak-spots review",
    sub: "Spaced repetition over the practice problems and lab challenges you have attempted"
  }, React.createElement(Review, null)), React.createElement(Section, {
    id: "m12",
    icon: "Timer",
    title: "12 \xB7 Mock exam",
    sub: "A timed, board-style sitting with mixed topics, a score breakdown and results that feed the review"
  }, React.createElement(MockExam, null)), React.createElement(Section, {
    id: "m13",
    icon: "ClipboardCheck",
    title: "13 \xB7 Content review",
    sub: "What Claude checked against the course sources, what it changed, and where a qualified reviewer signs items off"
  }, React.createElement(ContentReview, null)), React.createElement(Section, {
    id: "m14",
    icon: "RefreshCw",
    title: "14 \xB7 Offline and sync",
    sub: "Save an offline copy, move your progress by file, or keep it in step across your devices"
  }, React.createElement(OfflineSync, null)), React.createElement(Section, {
    id: "m15",
    icon: "CircleDot",
    title: "15 \xB7 Smith chart lab",
    sub: "Read loads, move along a line, match with a stub or a quarter-wave transformer, and practise"
  }, React.createElement(SmithLab, null)), React.createElement(Section, {
    id: "m16",
    icon: "ShieldCheck",
    title: "16 \xB7 Answer checker",
    sub: "Check every calculator and design-problem answer against a second, separately written route"
  }, React.createElement(CheckerLab, null)), React.createElement(Section, {
    id: "m17",
    icon: "Radio",
    title: "17 \xB7 Digital communications lab",
    sub: "Bit errors and the Q function, pulse shaping and the eye, line codes, PCM and multiplexing, error coding, and practice"
  }, React.createElement(DigitalLab, null)), React.createElement(Section, {
    id: "m18",
    icon: "ListOrdered",
    title: "18 \xB7 Derivation trainer",
    sub: "Put a derivation in order, match each step to its reason, use the result on a problem, and read the whole derivation"
  }, React.createElement(DerivationLab, null)), React.createElement(Section, {
    id: "m19",
    icon: "FileText",
    title: "19 \xB7 Lab report",
    sub: "Capture runs from the labs, add your notes, then print the report or save it as a file"
  }, React.createElement(LabReport, null)), React.createElement("footer", {
    className: "d text-[11.5px] leading-relaxed"
  }, React.createElement(BrandLine, null), "Educational model. Carrier cycles on the scope are time-compressed; IF filter and preselector are idealised single-pole and third-order responses. Quiz questions follow topics in The ECE Handbook (EST). Learning competencies follow the ECE 222, 313, 321 and 322 course decks. The formula table follows the PADAYON ENGINEER formula sheet, with the page cited on each card. The Engineering Lab uses simplified, labelled models (ITU-R P.838/P.530 for rain, 3GPP TR 36.942 for macro path loss) and synthetic data only. Practice problems in Sections 5, 6 and 7 use random simulated values, and their answers come from the same calculators as the formula table; the assumptions and limits notes are written for this app from standard textbook results (Carson's rule for about 98 % of FM power, IPC-2141 microstrip validity, RFC 3021 for /31 links, the 4/3 earth-radius model). The scenarios, challenges, practice and design problems under Sections 1 to 4 compute every figure from the bench's own models (mixing, image rejection and Q, AM power and Carson bandwidth, nearest-neighbour bit error rates for 8-PSK and QAM, the Friis noise formula and the Shannon\u2013Hartley limit), and their notes on assumptions and limits are written for this app from the same textbook results. The Specialty Fields section uses the same approach: ITU-R P.618 and P.838 for satellite rain fade, ETSI EN 302 307 (DVB-S2) thresholds, Erlang B and C, Albersheim's radar detection formula, IEEE 802.11n and Semtech LoRa figures, ITU-T G.984 optical classes, ICNIRP exposure levels and NIST SP 800-57 key strengths. Equations follow Tomasi, ", React.createElement("i", null, "Electronic Communications Systems"), ", and Frenzel, ", React.createElement("i", null, "Principles of Electronic Communication Systems"), "."))), pal && React.createElement(SearchPalette, {
    onClose: closePal,
    onRun: runSearch
  })));
}
