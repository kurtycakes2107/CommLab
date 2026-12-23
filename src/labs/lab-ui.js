// Shared Engineering/Specialty lab widgets and simulator shell
// Recovered from CommsLab v34 (main script lines 19159-19931).
import * as React from 'react';
import { rvLog } from '../review/review-store.js';
import { MorePractice } from '../specialty/more-practice.js';
import { usePack } from './lab-content.js';
import { LAB } from './lab-models.js';
import { Icon, M } from '../ui/primitives.js';
import { ScreenModels } from '../ui/model-info.js';
import { simScreen } from '../engine/registry-simulators.js';
import { clamp } from '../core/units.js';
import { useCallback, useEffect, useMemo, useRef, useState } from '../core/react-hooks.js';
import { _defineProperty, _objectSpread, _slicedToArray } from '../core/helpers.js';

export var HALO = {
  paintOrder: 'stroke',
  stroke: '#0a0d10',
  strokeWidth: 3,
  strokeLinejoin: 'round'
};
export function SimTag(_ref133) {
  var _ref133$text = _ref133.text,
    text = _ref133$text === void 0 ? 'SIMULATED' : _ref133$text;
  return React.createElement("span", {
    className: "mono text-[10.5px] px-1.5 py-0.5 rounded-sm whitespace-nowrap",
    style: {
      border: '1px solid var(--amber)',
      color: 'var(--amber)',
      letterSpacing: '.12em'
    }
  }, text);
}
export function Pill(_ref134) {
  var children = _ref134.children,
    _ref134$color = _ref134.color,
    color = _ref134$color === void 0 ? 'var(--dim)' : _ref134$color;
  return React.createElement("span", {
    className: "mono text-[10.5px] px-1.5 py-0.5 rounded-sm",
    style: {
      border: '1px solid ' + color,
      color: color,
      letterSpacing: '.06em',
      maxWidth: '100%',
      overflowWrap: 'anywhere'
    }
  }, children);
}
export function Eq(_ref135) {
  var t = _ref135.t;
  var lines = Array.isArray(t) ? t : [t];
  return React.createElement("div", {
    className: "inset px-3 py-2 my-2 overflow-x-auto"
  }, React.createElement("div", {
    className: "grid gap-1 text-[13px] leading-relaxed c grid-cols-[minmax(0,1fr)]",
    style: {
      minWidth: 'min-content'
    }
  }, lines.map(function (l, i) {
    return React.createElement("div", {
      key: i,
      style: {
        whiteSpace: 'pre'
      }
    }, React.createElement(M, {
      t: l
    }));
  })));
}
export function Warn(_ref136) {
  var list = _ref136.list,
    _ref136$tone = _ref136.tone,
    tone = _ref136$tone === void 0 ? 'am' : _ref136$tone;
  if (!list || !list.length) return null;
  var col = tone === 'r' ? 'var(--red)' : 'var(--amber)';
  return React.createElement("div", {
    role: "status",
    className: "grid gap-1 px-3 py-2 text-[12.5px] leading-snug grid-cols-[minmax(0,1fr)]",
    style: {
      border: '1px solid ' + col,
      borderRadius: 3,
      background: '#14110a'
    }
  }, list.map(function (w, i) {
    return React.createElement("div", {
      key: i,
      className: "flex gap-2"
    }, React.createElement("span", {
      style: {
        color: col,
        flexShrink: 0
      }
    }, React.createElement(Icon, {
      name: "AlertTriangle",
      size: 14
    })), React.createElement("span", null, w));
  }));
}
export function LNum(_ref137) {
  var id = _ref137.id,
    value = _ref137.value,
    min = _ref137.min,
    max = _ref137.max,
    dp = _ref137.dp,
    _onChange2 = _ref137.onChange,
    unit = _ref137.unit,
    _ref137$w = _ref137.w,
    w = _ref137$w === void 0 ? 70 : _ref137$w,
    label = _ref137.label;
  var fmt = function fmt(v) {
    return dp !== undefined ? (+v).toFixed(dp) : String(+(+v).toPrecision(6));
  };
  var _useState171 = useState(fmt(value)),
    _useState172 = _slicedToArray(_useState171, 2),
    t = _useState172[0],
    setT = _useState172[1],
    _useState173 = useState(false),
    _useState174 = _slicedToArray(_useState173, 2),
    foc = _useState174[0],
    setFoc = _useState174[1];
  useEffect(function () {
    if (!foc) setT(fmt(value));
  }, [value, foc]);
  var n = parseFloat(t),
    bad = !(Number.isFinite(n) && n >= min && n <= max);
  return React.createElement("span", {
    className: "inline-flex items-baseline gap-1"
  }, React.createElement("input", {
    id: id,
    type: "text",
    inputMode: "decimal",
    "aria-label": label,
    "aria-invalid": bad,
    title: bad ? 'Allowed range: ' + min + ' to ' + max : undefined,
    value: t,
    onFocus: function onFocus() {
      return setFoc(true);
    },
    onBlur: function onBlur() {
      return setFoc(false);
    },
    onChange: function onChange(e) {
      var v = e.target.value;
      setT(v);
      var x = parseFloat(v);
      if (Number.isFinite(x) && x >= min && x <= max) _onChange2(x);
    },
    className: "mono text-right text-[13px] px-1 py-0.5 rounded-sm",
    style: {
      width: w,
      background: '#0c0f12',
      color: 'var(--cyan)',
      border: '1px solid ' + (bad ? 'var(--red)' : 'var(--line)'),
      outline: 'none'
    }
  }), unit && React.createElement("span", {
    className: "d text-[12px]"
  }, unit));
}
export function LSlider(_ref138) {
  var id = _ref138.id,
    label = _ref138.label,
    value = _ref138.value,
    min = _ref138.min,
    max = _ref138.max,
    _ref138$step = _ref138.step,
    step = _ref138$step === void 0 ? 1 : _ref138$step,
    _onChange3 = _ref138.onChange,
    unit = _ref138.unit,
    dp = _ref138.dp,
    log = _ref138.log,
    _ref138$tone = _ref138.tone,
    tone = _ref138$tone === void 0 ? '' : _ref138$tone,
    hint = _ref138.hint;
  var toS = function toS(v) {
      return log ? Math.log10(v) : v;
    },
    v0 = clamp(value, min, max),
    smin = toS(min),
    smax = toS(max),
    sstep = log ? (smax - smin) / 400 : step;
  var d = dp !== undefined ? dp : step < 1 ? Math.max(0, Math.ceil(-Math.log10(step) - 1e-9)) : 0;
  return React.createElement("div", {
    className: "min-w-0"
  }, React.createElement("div", {
    className: "flex justify-between items-baseline gap-2"
  }, React.createElement("label", {
    htmlFor: id + '-r',
    className: "lab"
  }, label), React.createElement(LNum, {
    id: id,
    label: label + ' value',
    value: value,
    min: min,
    max: max,
    dp: log ? undefined : d,
    unit: unit,
    onChange: _onChange3
  })), React.createElement("input", {
    id: id + '-r',
    type: "range",
    className: tone,
    min: smin,
    max: smax,
    step: sstep,
    value: toS(v0),
    onChange: function onChange(e) {
      var v = parseFloat(e.target.value);
      if (log) {
        v = +Math.pow(10, v).toPrecision(3);
      } else v = Math.round(v / step) * step;
      _onChange3(clamp(+v.toPrecision(10), min, max));
    }
  }), hint && React.createElement("div", {
    className: "d text-[11px] leading-snug"
  }, hint));
}
export function LSelect(_ref139) {
  var id = _ref139.id,
    label = _ref139.label,
    value = _ref139.value,
    options = _ref139.options,
    _onChange4 = _ref139.onChange,
    hint = _ref139.hint;
  return React.createElement("div", {
    className: "min-w-0"
  }, React.createElement("label", {
    htmlFor: id,
    className: "lab block mb-0.5"
  }, label), React.createElement("select", {
    id: id,
    value: String(value),
    onChange: function onChange(e) {
      var o = options.find(function (a) {
        return String(a[0]) === e.target.value;
      });
      if (o) _onChange4(o[0]);
    },
    className: "w-full text-[13px] px-1.5 py-1 rounded-sm",
    style: {
      background: '#0c0f12',
      color: 'var(--ink)',
      border: '1px solid var(--line)'
    }
  }, options.map(function (o) {
    return React.createElement("option", {
      key: String(o[0]),
      value: String(o[0])
    }, o[1]);
  })), hint && React.createElement("div", {
    className: "d text-[11px] leading-snug mt-0.5"
  }, hint));
}
export function Seg(_ref140) {
  var label = _ref140.label,
    value = _ref140.value,
    options = _ref140.options,
    onChange = _ref140.onChange,
    _ref140$tone = _ref140.tone,
    tone = _ref140$tone === void 0 ? '' : _ref140$tone;
  return React.createElement("div", {
    className: "min-w-0"
  }, label && React.createElement("div", {
    className: "lab mb-0.5"
  }, label), React.createElement("div", {
    className: "flex flex-wrap gap-1",
    role: "group",
    "aria-label": label
  }, options.map(function (o) {
    return React.createElement("button", {
      key: String(o[0]),
      className: "btn ".concat(value === o[0] ? 'on ' + tone : ''),
      "aria-pressed": value === o[0],
      onClick: function onClick() {
        return onChange(o[0]);
      }
    }, o[1]);
  })));
}
export function Check(_ref141) {
  var id = _ref141.id,
    label = _ref141.label,
    value = _ref141.value,
    _onChange5 = _ref141.onChange,
    hint = _ref141.hint;
  return React.createElement("label", {
    htmlFor: id,
    className: "flex items-start gap-2 cursor-pointer text-[13px]"
  }, React.createElement("input", {
    id: id,
    type: "checkbox",
    checked: !!value,
    onChange: function onChange(e) {
      return _onChange5(e.target.checked);
    },
    style: {
      marginTop: 3
    }
  }), React.createElement("span", null, React.createElement("span", null, label), hint && React.createElement("span", {
    className: "d block text-[11px] leading-snug"
  }, hint)));
}
export function LTabs(_ref142) {
  var tabs = _ref142.tabs,
    cur = _ref142.cur,
    onChange = _ref142.onChange,
    idp = _ref142.idp;
  var key = function key(e) {
    var i = tabs.findIndex(function (t) {
      return t[0] === cur;
    });
    if (e.key === 'ArrowRight') {
      onChange(tabs[(i + 1) % tabs.length][0]);
      e.preventDefault();
    }
    if (e.key === 'ArrowLeft') {
      onChange(tabs[(i + tabs.length - 1) % tabs.length][0]);
      e.preventDefault();
    }
  };
  return React.createElement("div", {
    role: "tablist",
    "aria-label": "Sections",
    className: "flex flex-wrap gap-1",
    onKeyDown: key
  }, tabs.map(function (_ref143) {
    var _ref144 = _slicedToArray(_ref143, 2),
      id = _ref144[0],
      l = _ref144[1];
    return React.createElement("button", {
      key: id,
      role: "tab",
      id: idp + '-t-' + id,
      "aria-selected": cur === id,
      "aria-controls": idp + '-p',
      tabIndex: cur === id ? 0 : -1,
      className: "btn ".concat(cur === id ? 'on cy' : ''),
      onClick: function onClick() {
        return onChange(id);
      }
    }, l);
  }));
}
export function Box(_ref145) {
  var title = _ref145.title,
    right = _ref145.right,
    children = _ref145.children,
    _ref145$className = _ref145.className,
    className = _ref145$className === void 0 ? '' : _ref145$className;
  return React.createElement("section", {
    className: "panel ".concat(className),
    style: {
      minWidth: 0
    }
  }, (title || right) && React.createElement("div", {
    className: "flex flex-wrap items-center gap-2 px-3 py-2 border-b",
    style: {
      borderColor: 'var(--line)'
    }
  }, React.createElement("h3", {
    className: "m-0 text-[12px] font-semibold tracking-[.14em] uppercase"
  }, title), React.createElement("div", {
    className: "ml-auto flex flex-wrap gap-2 items-center"
  }, right)), React.createElement("div", {
    className: "p-3 min-w-0"
  }, children));
}
export function Assump(_ref146) {
  var items = _ref146.items,
    limits = _ref146.limits;
  return React.createElement(Box, {
    title: "Units, assumptions and limits",
    className: "mt-4"
  }, React.createElement("div", {
    className: "grid gap-3 md:grid-cols-2 grid-cols-[minmax(0,1fr)]"
  }, React.createElement("div", null, React.createElement("div", {
    className: "lab mb-1"
  }, "Assumptions"), React.createElement("ul", {
    className: "m-0 pl-4 grid gap-1 text-[12.5px] leading-snug d"
  }, items.map(function (a, i) {
    return React.createElement("li", {
      key: i
    }, a);
  }))), React.createElement("div", null, React.createElement("div", {
    className: "lab mb-1"
  }, "What this model cannot do"), React.createElement("ul", {
    className: "m-0 pl-4 grid gap-1 text-[12.5px] leading-snug d"
  }, limits.map(function (a, i) {
    return React.createElement("li", {
      key: i
    }, a);
  })), React.createElement("p", {
    className: "mt-2 mb-0 text-[12px] d"
  }, "This is a teaching model. It is not industry-grade planning software, and none of its output is a measurement of a real system."))));
}
export function useCanvasDraw(draw) {
  var cv = useRef(null),
    dr = useRef(draw);
  dr.current = draw;
  var paint = useCallback(function () {
    var c = cv.current;
    if (!c) return;
    var dpr = Math.min(2, window.devicePixelRatio || 1),
      w = c.clientWidth,
      h = c.clientHeight;
    if (!w || !h) return;
    if (c.width !== Math.round(w * dpr) || c.height !== Math.round(h * dpr)) {
      c.width = Math.round(w * dpr);
      c.height = Math.round(h * dpr);
    }
    var g = c.getContext('2d');
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, w, h);
    dr.current(g, w, h);
  }, []);
  useEffect(function () {
    paint();
  });
  useEffect(function () {
    var c = cv.current;
    if (!c || !window.ResizeObserver) return;
    var ro = new ResizeObserver(function () {
      return paint();
    });
    ro.observe(c);
    return function () {
      return ro.disconnect();
    };
  }, [paint]);
  return cv;
}
export function pwrColor(v) {
  var lo = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : -115;
  var hi = arguments.length > 2 && arguments[2] !== undefined ? arguments[2] : -65;
  var a = arguments.length > 3 && arguments[3] !== undefined ? arguments[3] : 1;
  var t = clamp((v - lo) / (hi - lo), 0, 1),
    h = Math.round(t * 125);
  return "hsla(".concat(h, ",75%,").concat(38 + t * 8, "%,").concat(a, ")");
}
export function LearnPane(_ref147) {
  var kind = _ref147.kind,
    simId = _ref147.simId;
  var P = usePack(),
    L = P.learn[simId];
  if (kind === 'how') return React.createElement("div", {
    className: "grid gap-3 max-w-3xl grid-cols-[minmax(0,1fr)]"
  }, L.how.map(function (p, i) {
    return React.createElement("p", {
      key: i,
      className: "m-0 leading-relaxed text-[14px]"
    }, p);
  }));
  if (kind === 'princ') return React.createElement("div", {
    className: "grid gap-4 max-w-3xl grid-cols-[minmax(0,1fr)]"
  }, P.princ[L.princ].map(function (p, i) {
    return React.createElement("div", {
      key: i
    }, React.createElement("h4", {
      className: "m-0 mb-1 text-[13px] font-semibold g"
    }, p.h), React.createElement(Eq, {
      t: p.eq
    }), React.createElement("p", {
      className: "m-0 text-[13px] leading-relaxed d"
    }, p.txt));
  }));
  return React.createElement("ul", {
    className: "m-0 pl-5 grid gap-2 max-w-3xl text-[14px] leading-relaxed"
  }, P.prac[L.practice].map(function (p, i) {
    return React.createElement("li", {
      key: i
    }, p);
  }));
}
export function ChallengePanel(_ref148) {
  var gen = _ref148.gen,
    fixed = _ref148.fixed,
    store = _ref148.store,
    up = _ref148.up,
    label = _ref148.label,
    simId = _ref148.simId,
    indId = _ref148.indId,
    onSettle = _ref148.onSettle,
    idp = _ref148.idp;
  var PK = usePack().key,
    IDP = idp || PK;
  var _useState175 = useState(function () {
      return 1 + Math.floor(Math.random() * 9000);
    }),
    _useState176 = _slicedToArray(_useState175, 2),
    seed = _useState176[0],
    setSeed = _useState176[1];
  var ch = useMemo(function () {
    return fixed || gen(seed);
  }, [seed, fixed]);
  var _useState177 = useState({}),
    _useState178 = _slicedToArray(_useState177, 2),
    vals = _useState178[0],
    setVals = _useState178[1],
    _useState179 = useState(null),
    _useState180 = _slicedToArray(_useState179, 2),
    res = _useState180[0],
    setRes = _useState180[1],
    _useState181 = useState(false),
    _useState182 = _slicedToArray(_useState181, 2),
    sol = _useState182[0],
    setSol = _useState182[1],
    _useState183 = useState(false),
    _useState184 = _slicedToArray(_useState183, 2),
    hint = _useState184[0],
    setHint = _useState184[1],
    credited = useRef(false),
    settled = useRef(false);
  useEffect(function () {
    setVals({});
    setRes(null);
    setSol(false);
    setHint(false);
    credited.current = false;
    settled.current = false;
  }, [seed, fixed]);
  var settle = function settle(ok) {
    if (settled.current) return;
    settled.current = true;
    if (gen && !fixed && simId) rvLog('C:' + PK + ':' + simId + ':' + ch.id, ok, {
      src: 'C',
      pack: PK,
      sim: simId,
      id: ch.id,
      name: ch.title
    });else if (fixed && indId) rvLog('I:' + PK + ':' + ch.id, ok, {
      src: 'I',
      pack: PK,
      ind: indId,
      id: ch.id,
      name: ch.title
    });
    if (onSettle) onSettle(ok);
  };
  var check = function check() {
    var r = LAB.chal.check(ch, vals);
    setRes(r);
    settle(r.every(Boolean));
    if (r.every(Boolean) && !credited.current) {
      credited.current = true;
      up(function (s) {
        return _objectSpread(_objectSpread({}, s), {}, {
          solved: _objectSpread(_objectSpread({}, s.solved), {}, _defineProperty({}, ch.id, (s.solved[ch.id] || 0) + 1))
        });
      });
    }
  };
  var done = res && res.every(Boolean),
    n = store.solved[ch.id] || 0;
  var fm = function fm(p, v) {
    var d = p.dp !== undefined ? p.dp : Math.abs(v) < 10 ? 2 : 1;
    return Number(v).toFixed(d);
  };
  return React.createElement("div", {
    className: "grid gap-3 max-w-3xl grid-cols-[minmax(0,1fr)]"
  }, React.createElement("div", {
    className: "flex flex-wrap items-center gap-2"
  }, React.createElement("h4", {
    className: "m-0 text-[14px] font-semibold g"
  }, ch.title), n > 0 && React.createElement(Pill, {
    color: "var(--green)"
  }, "SOLVED ", n, "x")), React.createElement("p", {
    className: "m-0 leading-relaxed text-[14px]"
  }, ch.story), React.createElement("dl", {
    className: "m-0 grid gap-x-3 gap-y-1 text-[13px] inset px-3 py-2",
    style: {
      gridTemplateColumns: 'fit-content(55%) minmax(0,1fr)'
    }
  }, ch.given.map(function (g, i) {
    return React.createElement(React.Fragment, {
      key: i
    }, React.createElement("dt", {
      className: "d"
    }, g[0]), React.createElement("dd", {
      className: "m-0 mono"
    }, g[1]));
  })), ch.table && React.createElement("div", {
    className: "overflow-x-auto"
  }, React.createElement("table", {
    className: "mono text-[12.5px] w-full",
    style: {
      borderCollapse: 'collapse',
      minWidth: 'min-content'
    }
  }, React.createElement("thead", null, React.createElement("tr", null, ch.table.cols.map(function (c, i) {
    return React.createElement("th", {
      key: i,
      className: "lab text-left px-2 py-1",
      style: {
        borderBottom: '1px solid var(--line)'
      }
    }, c);
  }))), React.createElement("tbody", null, ch.table.rows.map(function (r, i) {
    return React.createElement("tr", {
      key: i
    }, r.map(function (c, j) {
      return React.createElement("td", {
        key: j,
        className: "px-2 py-0.5",
        style: {
          borderBottom: '1px solid #1b2128'
        }
      }, c);
    }));
  })))), React.createElement("div", {
    className: "grid gap-2 grid-cols-[minmax(0,1fr)]"
  }, ch.parts.map(function (p, i) {
    return React.createElement("div", {
      key: p.id,
      className: "flex flex-wrap items-center gap-2"
    }, React.createElement("label", {
      htmlFor: 'ch-' + IDP + '-' + p.id,
      className: "text-[13px] flex-1 min-w-[180px]"
    }, p.label), React.createElement("input", {
      id: 'ch-' + IDP + '-' + p.id,
      type: "text",
      inputMode: "decimal",
      value: vals[p.id] || '',
      onChange: function onChange(e) {
        setVals(function (v) {
          return _objectSpread(_objectSpread({}, v), {}, _defineProperty({}, p.id, e.target.value));
        });
        setRes(null);
      },
      className: "mono text-right text-[13px] px-1.5 py-1 rounded-sm",
      style: {
        width: 96,
        background: '#0c0f12',
        color: 'var(--cyan)',
        border: '1px solid ' + (res ? res[i] ? 'var(--green)' : 'var(--red)' : 'var(--line)')
      }
    }), React.createElement("span", {
      className: "d text-[12px] w-10"
    }, p.unit), React.createElement("span", {
      style: {
        width: 20
      },
      "aria-live": "polite"
    }, res && (res[i] ? React.createElement("span", {
      className: "g"
    }, React.createElement(Icon, {
      name: "Check",
      size: 16
    })) : React.createElement("span", {
      className: "r"
    }, React.createElement(Icon, {
      name: "X",
      size: 16
    })))), sol && React.createElement("span", {
      className: "mono text-[12px] a"
    }, "= ", fm(p, p.ans)));
  })), React.createElement("div", {
    className: "flex flex-wrap gap-2"
  }, React.createElement("button", {
    className: "btn on cy",
    onClick: check
  }, "Check answers"), React.createElement("button", {
    className: "btn",
    onClick: function onClick() {
      return setHint(function (h) {
        return !h;
      });
    }
  }, hint ? 'Hide hint' : 'Hint'), React.createElement("button", {
    className: "btn",
    onClick: function onClick() {
      settle(false);
      setSol(true);
    }
  }, "Show solution"), !fixed && React.createElement("button", {
    className: "btn",
    onClick: function onClick() {
      return setSeed(function (s) {
        return s % 9000 + 1 + Math.floor(Math.random() * 50);
      });
    }
  }, "New scenario")), React.createElement("div", {
    "aria-live": "polite"
  }, res && React.createElement("div", {
    className: "text-[13px] ".concat(done ? 'g' : 'a')
  }, done ? 'All parts are within tolerance. Well done.' : res.filter(Boolean).length + ' of ' + res.length + ' parts correct. Tolerance is small, so check the units and rounding.')), hint && React.createElement("div", {
    className: "text-[13px] d inset px-3 py-2"
  }, ch.hint), sol && React.createElement("div", {
    className: "inset px-3 py-2"
  }, React.createElement("div", {
    className: "lab mb-1"
  }, "Worked solution"), React.createElement("ol", {
    className: "m-0 pl-5 grid gap-1 text-[13px] leading-snug"
  }, ch.steps.map(function (s, i) {
    return React.createElement("li", {
      key: i,
      className: "mono",
      style: {
        wordBreak: 'break-word'
      }
    }, s);
  }))));
}
export function SimShell(_ref149) {
  var sim = _ref149.sim,
    params = _ref149.params,
    setParams = _ref149.setParams,
    def = _ref149.def,
    scen = _ref149.scen,
    store = _ref149.store,
    up = _ref149.up,
    children = _ref149.children;
  var _useState185 = useState('sim'),
    _useState186 = _slicedToArray(_useState185, 2),
    tab = _useState186[0],
    setTab = _useState186[1];
  var _useState187 = useState(0),
    _useState188 = _slicedToArray(_useState187, 2),
    sc = _useState188[0],
    setSc = _useState188[1];
  var gens = usePack().gens;
  var apply = function apply(i) {
    setSc(i);
    setParams(_objectSpread(_objectSpread({}, def), scen[i].p));
  };
  var reset = function reset() {
    setSc(0);
    setParams(_objectSpread({}, def));
  };
  var tabs = [['sim', 'Simulator'], ['how', 'How it works'], ['princ', 'Engineering principles'], ['prac', 'Practical application'], ['chal', 'Engineering challenge'], ['more', 'More practice']];
  return React.createElement("div", null, React.createElement("div", {
    className: "flex flex-wrap items-center gap-2 mb-3"
  }, React.createElement("span", {
    className: "g"
  }, React.createElement(Icon, {
    name: sim.icon,
    size: 20
  })), React.createElement("h3", {
    className: "m-0 text-[16px] font-semibold tracking-[.1em] uppercase"
  }, sim.name), React.createElement(SimTag, null), React.createElement("div", {
    className: "ml-auto flex flex-wrap gap-2 items-end"
  }, tab === 'sim' && React.createElement(React.Fragment, null, React.createElement("div", {
    style: {
      minWidth: 210
    }
  }, React.createElement(LSelect, {
    id: 'sc-' + sim.id,
    label: "Example scenario",
    value: sc,
    options: scen.map(function (s, i) {
      return [i, s.name];
    }),
    onChange: apply
  })), React.createElement("button", {
    className: "btn",
    onClick: reset
  }, React.createElement("span", {
    className: "inline-flex items-center gap-1"
  }, React.createElement(Icon, {
    name: "RotateCcw",
    size: 13
  }), "Reset"))))), React.createElement(LTabs, {
    tabs: tabs,
    cur: tab,
    onChange: setTab,
    idp: 'lt-' + sim.id
  }), React.createElement("div", {
    id: 'lt-' + sim.id + '-p',
    role: "tabpanel",
    "aria-labelledby": 'lt-' + sim.id + '-t-' + tab,
    className: "mt-3 min-w-0"
  }, tab === 'sim' && children, tab === 'sim' && React.createElement(ScreenModels, {
    screen: simScreen(sim.id)
  }), tab === 'how' && React.createElement(LearnPane, {
    kind: "how",
    simId: sim.id
  }), tab === 'princ' && React.createElement(LearnPane, {
    kind: "princ",
    simId: sim.id
  }), tab === 'prac' && React.createElement(LearnPane, {
    kind: "prac",
    simId: sim.id
  }), tab === 'chal' && React.createElement(ChallengePanel, {
    gen: gens[sim.id],
    simId: sim.id,
    store: store,
    up: up
  }), tab === 'more' && React.createElement(MorePractice, {
    simId: sim.id
  })));
}
