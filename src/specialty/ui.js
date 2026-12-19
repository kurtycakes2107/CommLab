// Module 10: Specialty UI adapters and charts
// Recovered from CommsLab v34 (main script lines 31817-36449).
import * as React from 'react';
import { SPEC_IND, SPEC_LEARN, SPEC_PATHS, SPEC_PRAC, SPEC_PRINC, SPEC_SIMS, f1, nfmt, niceRange } from './content.js';
import { RAD, REKM, SP } from './models.js';
import { mwAxis } from '../labs/microwave.js';
import { Assump, Box, Check, HALO, LNum, LSelect, LSlider, Pill, Seg, SimShell, SimTag, Warn } from '../labs/lab-ui.js';
import { usePack } from '../labs/lab-content.js';
import { DB, LU, UNDB, lgx } from '../labs/lab-models.js';
import { Readout } from '../ui/primitives.js';
import { clamp } from '../core/units.js';
import { useEffect, useMemo, useRef, useState } from '../core/react-hooks.js';
import { _defineProperty, _objectSpread, _slicedToArray, _toConsumableArray } from '../core/helpers.js';

export var logTicks = function logTicks(lo, hi) {
  var t = [];
  for (var e = Math.ceil(Math.log10(lo) - 1e-9); e <= Math.floor(Math.log10(hi) + 1e-9); e++) t.push(Math.pow(10, e));
  return t.length ? t : [lo, hi];
};
export var thinTicks = function thinTicks(t, m) {
  return t.length > m ? t.filter(function (_, i) {
    return i % Math.ceil(t.length / m) === 0;
  }) : t;
};
export var SVGBOX = {
  width: '100%',
  display: 'block',
  background: '#0a0d10',
  border: '1px solid var(--line)'
};
export var SPEC_UI = {};
export function useBoxW() {
  var ref = useRef(null),
    _useState217 = useState(0),
    _useState218 = _slicedToArray(_useState217, 2),
    w = _useState218[0],
    setW = _useState218[1];
  useEffect(function () {
    var e = ref.current;
    if (!e) return;
    var f = function f() {
      return setW(Math.round(e.clientWidth));
    };
    f();
    if (!window.ResizeObserver) return;
    var ro = new ResizeObserver(f);
    ro.observe(e);
    return function () {
      return ro.disconnect();
    };
  }, []);
  return [ref, w];
}
export function Scroll(_ref188) {
  var min = _ref188.min,
    children = _ref188.children;
  return React.createElement("div", {
    className: "overflow-x-auto"
  }, React.createElement("div", {
    style: {
      minWidth: min
    }
  }, children));
}
export function XYChart(_ref189) {
  var series = _ref189.series,
    _ref189$w = _ref189.w,
    w0 = _ref189$w === void 0 ? 480 : _ref189$w,
    _ref189$h = _ref189.h,
    h0 = _ref189$h === void 0 ? 250 : _ref189$h,
    xlog = _ref189.xlog,
    ylog = _ref189.ylog,
    xlab = _ref189.xlab,
    ylab = _ref189.ylab,
    xmin = _ref189.xmin,
    xmax = _ref189.xmax,
    ymin = _ref189.ymin,
    ymax = _ref189.ymax,
    _ref189$vlines = _ref189.vlines,
    vlines = _ref189$vlines === void 0 ? [] : _ref189$vlines,
    _ref189$hlines = _ref189.hlines,
    hlines = _ref189$hlines === void 0 ? [] : _ref189$hlines,
    _ref189$marks = _ref189.marks,
    marks = _ref189$marks === void 0 ? [] : _ref189$marks,
    aria = _ref189.aria,
    yfmt = _ref189.yfmt,
    xfmt = _ref189.xfmt,
    _ref189$legend = _ref189.legend,
    legend = _ref189$legend === void 0 ? true : _ref189$legend;
  var _useBoxW3 = useBoxW(),
    _useBoxW4 = _slicedToArray(_useBoxW3, 2),
    bref = _useBoxW4[0],
    bw = _useBoxW4[1],
    w = bw > 0 ? Math.max(300, bw) : w0,
    h = bw > 0 ? clamp(Math.round(w * 0.5), 210, 300) : h0;
  var L = ylab ? 54 : 46,
    R = 14,
    T = 14,
    B = xlab ? 40 : 26;
  var pts = series.flatMap(function (s) {
    return s.pts;
  }).filter(function (q) {
    return Number.isFinite(q[0]) && Number.isFinite(q[1]);
  });
  var okv = function okv(v, lg) {
    return Number.isFinite(v) && (!lg || v > 0);
  };
  var xs = pts.map(function (q) {
      return q[0];
    }).filter(function (v) {
      return okv(v, xlog);
    }),
    ys = [].concat(_toConsumableArray(pts.map(function (q) {
      return q[1];
    })), _toConsumableArray(hlines.map(function (l) {
      return l.y;
    })), _toConsumableArray(marks.map(function (m) {
      return m.y;
    }))).filter(function (v) {
      return okv(v, ylog);
    });
  var rng = function rng(vals, lo, hi, lg) {
    var a = lo !== undefined ? lo : Math.min.apply(Math, _toConsumableArray(vals)),
      b = hi !== undefined ? hi : Math.max.apply(Math, _toConsumableArray(vals));
    if (!Number.isFinite(a) || !Number.isFinite(b)) {
      a = lg ? 1 : 0;
      b = lg ? 10 : 1;
    }
    if (lg) {
      if (lo === undefined) a = Math.pow(10, Math.floor(Math.log10(a) + 1e-9));
      if (hi === undefined) b = Math.pow(10, Math.ceil(Math.log10(b) - 1e-9));
      if (!(b > a)) b = a * 10;
    } else {
      if (lo === undefined || hi === undefined) {
        var n = niceRange(a, b);
        if (lo === undefined) a = n[0];
        if (hi === undefined) b = n[1];
      }
      if (!(b > a)) b = a + 1;
    }
    return [a, b];
  };
  var _rng = rng(xs, xmin, xmax, xlog),
    _rng2 = _slicedToArray(_rng, 2),
    x0 = _rng2[0],
    x1 = _rng2[1],
    _rng3 = rng(ys, ymin, ymax, ylog),
    _rng4 = _slicedToArray(_rng3, 2),
    y0 = _rng4[0],
    y1 = _rng4[1];
  var fx = xlog ? Math.log10 : function (v) {
      return v;
    },
    fy = ylog ? Math.log10 : function (v) {
      return v;
    };
  var X = function X(v) {
    return L + (fx(clamp(v, x0, x1)) - fx(x0)) / (fx(x1) - fx(x0)) * (w - L - R);
  };
  var Y = function Y(v) {
    return T + (1 - (fy(clamp(v, y0, y1)) - fy(y0)) / (fy(y1) - fy(y0))) * (h - T - B);
  };
  var path = function path(p) {
    var d = '',
      pen = false;
    p.forEach(function (q) {
      if (!Number.isFinite(q[0]) || !Number.isFinite(q[1])) {
        pen = false;
        return;
      }
      d += (pen ? 'L' : 'M') + X(q[0]).toFixed(1) + ' ' + Y(q[1]).toFixed(1);
      pen = true;
    });
    return d;
  };
  var xt = thinTicks(xlog ? logTicks(x0, x1) : mwAxis(x0, x1, w < 420 ? 4 : 6), 8),
    yt = thinTicks(ylog ? logTicks(y0, y1) : mwAxis(y0, y1, 5), 9);
  var xf = xfmt || nfmt,
    yf = yfmt || nfmt;
  var hl = hlines.filter(function (l) {
    return Number.isFinite(l.y) && l.y >= y0 && l.y <= y1;
  }).map(function (l) {
    return _objectSpread(_objectSpread({}, l), {}, {
      py: Y(l.y)
    });
  });
  var lab = hl.filter(function (l) {
    return l.label;
  }).sort(function (a, b) {
    return a.py - b.py;
  });
  var last = -99;
  lab.forEach(function (l) {
    l.ly = Math.max(l.py - 4, last + 12);
    last = l.ly;
  });
  var vl = vlines.filter(function (l) {
    return Number.isFinite(l.x) && l.x >= x0 && l.x <= x1;
  });
  return React.createElement("div", {
    className: "min-w-0",
    ref: bref
  }, React.createElement("svg", {
    viewBox: "0 0 ".concat(w, " ").concat(h),
    role: "img",
    "aria-label": aria,
    style: SVGBOX
  }, yt.map(function (v) {
    return React.createElement("g", {
      key: 'y' + v
    }, React.createElement("line", {
      x1: L,
      x2: w - R,
      y1: Y(v),
      y2: Y(v),
      stroke: "#1b2128"
    }), React.createElement("text", {
      x: L - 5,
      y: Y(v) + 3,
      fontSize: "10",
      textAnchor: "end",
      fill: "var(--dim)",
      fontFamily: "var(--mono)"
    }, yf(v)));
  }), xt.map(function (v) {
    return React.createElement("g", {
      key: 'x' + v
    }, React.createElement("line", {
      x1: X(v),
      x2: X(v),
      y1: T,
      y2: h - B,
      stroke: "#14191f"
    }), React.createElement("text", {
      x: X(v),
      y: h - B + 13,
      fontSize: "10",
      textAnchor: "middle",
      fill: "var(--dim)",
      fontFamily: "var(--mono)"
    }, xf(v)));
  }), xlab && React.createElement("text", {
    x: (w + L - R) / 2,
    y: h - 5,
    fontSize: "10.5",
    textAnchor: "middle",
    fill: "var(--dim)",
    fontFamily: "var(--sans)"
  }, xlab), ylab && React.createElement("text", {
    x: "12",
    y: (h - B + T) / 2,
    fontSize: "10.5",
    fill: "var(--dim)",
    fontFamily: "var(--sans)",
    transform: "rotate(-90 12 ".concat((h - B + T) / 2, ")"),
    textAnchor: "middle"
  }, ylab), hl.map(function (l, i) {
    return React.createElement("g", {
      key: 'h' + i
    }, React.createElement("line", {
      x1: L,
      x2: w - R,
      y1: l.py,
      y2: l.py,
      stroke: l.color || 'var(--amber)',
      strokeDasharray: l.dash === false ? undefined : '5 4',
      strokeWidth: l.w || 1.2
    }), l.label && React.createElement("text", {
      x: l.left ? L + 6 : w - R - 4,
      y: l.ly,
      fontSize: "10.5",
      textAnchor: l.left ? 'start' : 'end',
      fill: l.color || 'var(--amber)',
      fontFamily: "var(--mono)",
      style: HALO
    }, l.label));
  }), vl.map(function (l, i) {
    var px = X(l.x),
      right = px > (w + L) / 2;
    return React.createElement("g", {
      key: 'v' + i
    }, React.createElement("line", {
      x1: px,
      x2: px,
      y1: T,
      y2: h - B,
      stroke: l.color || 'var(--cyan)',
      strokeDasharray: l.dash === false ? undefined : '3 3',
      strokeWidth: l.w || 1.2
    }), l.label && React.createElement("text", {
      x: px + (right ? -4 : 4),
      y: T + 11 + i * 12,
      fontSize: "10.5",
      textAnchor: right ? 'end' : 'start',
      fill: l.color || 'var(--cyan)',
      fontFamily: "var(--mono)",
      style: HALO
    }, l.label));
  }), series.map(function (s, i) {
    return React.createElement("path", {
      key: i,
      d: path(s.pts),
      fill: "none",
      stroke: s.color || 'var(--green)',
      strokeWidth: s.w || 2,
      strokeDasharray: s.dash,
      strokeLinejoin: "round"
    });
  }), marks.filter(function (m) {
    return Number.isFinite(m.x) && Number.isFinite(m.y);
  }).map(function (m, i) {
    var px = X(m.x),
      py = Y(m.y),
      right = px > (w + L) / 2;
    return React.createElement("g", {
      key: 'm' + i
    }, React.createElement("circle", {
      cx: px,
      cy: py,
      r: "4.5",
      fill: m.fill || '#fff',
      stroke: "#000"
    }), m.label && React.createElement("text", {
      x: px + (right ? -8 : 8),
      y: py - 7,
      fontSize: "10.5",
      textAnchor: right ? 'end' : 'start',
      fill: m.color || 'var(--ink)',
      fontFamily: "var(--mono)",
      style: HALO
    }, m.label));
  })), legend && series.some(function (s) {
    return s.label;
  }) && React.createElement("div", {
    className: "flex flex-wrap gap-x-4 gap-y-1 mt-1.5 text-[11.5px] d"
  }, series.filter(function (s) {
    return s.label;
  }).map(function (s, i) {
    return React.createElement("span", {
      key: i,
      className: "inline-flex items-center gap-1.5"
    }, React.createElement("svg", {
      width: "18",
      height: "8",
      "aria-hidden": "true"
    }, React.createElement("line", {
      x1: "0",
      x2: "18",
      y1: "4",
      y2: "4",
      stroke: s.color || 'var(--green)',
      strokeWidth: s.w || 2,
      strokeDasharray: s.dash
    })), s.label);
  })));
}
export function Waterfall(_ref190) {
  var steps = _ref190.steps,
    _ref190$lines = _ref190.lines,
    lines = _ref190$lines === void 0 ? [] : _ref190$lines,
    _ref190$w = _ref190.w,
    w0 = _ref190$w === void 0 ? 560 : _ref190$w,
    _ref190$h = _ref190.h,
    h = _ref190$h === void 0 ? 260 : _ref190$h,
    aria = _ref190.aria,
    base = _ref190.base,
    ylab = _ref190.ylab,
    fmt = _ref190.fmt;
  var _useBoxW5 = useBoxW(),
    _useBoxW6 = _slicedToArray(_useBoxW5, 2),
    bref = _useBoxW6[0],
    bw = _useBoxW6[1],
    w = Math.max(480, bw > 0 ? bw : w0);
  var run = null;
  var it = [];
  steps.forEach(function (s) {
    if (s.kind === 'abs') {
      it.push(_objectSpread(_objectSpread({}, s), {}, {
        a: null,
        b: s.v
      }));
      run = s.v;
    } else if (s.kind === 'd') {
      if (run === null) run = 0;
      var a = run,
        b = run + s.v;
      it.push(_objectSpread(_objectSpread({}, s), {}, {
        a: a,
        b: b
      }));
      run = b;
    } else it.push(_objectSpread(_objectSpread({}, s), {}, {
      a: null,
      b: run
    }));
  });
  var vals = [].concat(_toConsumableArray(it.map(function (x) {
    return x.b;
  })), _toConsumableArray(it.filter(function (x) {
    return x.a !== null;
  }).map(function (x) {
    return x.a;
  })), _toConsumableArray(lines.map(function (l) {
    return l.y;
  }))).filter(Number.isFinite);
  var lo = Math.min.apply(Math, _toConsumableArray(vals)),
    hi = Math.max.apply(Math, _toConsumableArray(vals)),
    pad = (hi - lo || 1) * 0.08;
  var nr = niceRange(base !== undefined ? base : lo - pad, hi + pad, 8),
    y0 = base !== undefined ? base : nr[0],
    y1 = nr[1];
  var L = ylab ? 54 : 46,
    R = 14,
    T = 14,
    B = 46,
    n = it.length,
    cw = (w - L - R) / n,
    Y = function Y(v) {
      return T + (1 - (clamp(v, y0, y1) - y0) / (y1 - y0)) * (h - T - B);
    },
    yt = mwAxis(y0, y1, 6),
    ff = fmt || function (v) {
      return f1(v, 1);
    };
  return React.createElement("div", {
    className: "overflow-x-auto",
    ref: bref
  }, React.createElement("svg", {
    viewBox: "0 0 ".concat(w, " ").concat(h),
    role: "img",
    "aria-label": aria,
    style: _objectSpread(_objectSpread({}, SVGBOX), {}, {
      minWidth: 480
    })
  }, yt.map(function (v) {
    return React.createElement("g", {
      key: v
    }, React.createElement("line", {
      x1: L,
      x2: w - R,
      y1: Y(v),
      y2: Y(v),
      stroke: "#1b2128"
    }), React.createElement("text", {
      x: L - 5,
      y: Y(v) + 3,
      fontSize: "10",
      textAnchor: "end",
      fill: "var(--dim)",
      fontFamily: "var(--mono)"
    }, nfmt(v)));
  }), ylab && React.createElement("text", {
    x: "12",
    y: (h - B + T) / 2,
    fontSize: "10.5",
    fill: "var(--dim)",
    fontFamily: "var(--sans)",
    transform: "rotate(-90 12 ".concat((h - B + T) / 2, ")"),
    textAnchor: "middle"
  }, ylab), it.map(function (s, i) {
    var x = L + i * cw + cw * 0.2,
      top = s.a === null ? s.b : Math.max(s.a, s.b),
      bot = s.a === null ? y0 : Math.min(s.a, s.b);
    var col = s.color || (s.kind === 'abs' ? '#2f6f8a' : s.kind === 'tot' ? '#1f7a4d' : s.v < 0 ? '#8c3b34' : '#1f7a4d');
    return React.createElement("g", {
      key: i
    }, React.createElement("rect", {
      x: x,
      y: Y(top),
      width: cw * 0.6,
      height: Math.max(1.5, Y(bot) - Y(top)),
      fill: col,
      opacity: ".92"
    }), React.createElement("text", {
      x: x + cw * 0.3,
      y: h - B + 13,
      fontSize: "10",
      textAnchor: "middle",
      fill: "var(--dim)",
      fontFamily: "var(--sans)"
    }, s.label), React.createElement("text", {
      x: x + cw * 0.3,
      y: h - B + 26,
      fontSize: "10",
      textAnchor: "middle",
      fill: "var(--ink)",
      fontFamily: "var(--mono)"
    }, s.kind === 'd' ? (s.v >= 0 ? '+' : '−') + ff(Math.abs(s.v)) : ff(s.b)), React.createElement("text", {
      x: x + cw * 0.3,
      y: Y(top) - 3,
      fontSize: "10",
      textAnchor: "middle",
      fill: "var(--ink)",
      fontFamily: "var(--mono)",
      style: HALO
    }, s.kind === 'd' ? ff(s.b) : ''));
  }), lines.map(function (l, i) {
    return Number.isFinite(l.y) && l.y >= y0 && l.y <= y1 && React.createElement("g", {
      key: 'l' + i
    }, React.createElement("line", {
      x1: L,
      x2: w - R,
      y1: Y(l.y),
      y2: Y(l.y),
      stroke: l.color || 'var(--amber)',
      strokeDasharray: l.dash ? '6 4' : undefined,
      strokeWidth: 1.4
    }), React.createElement("text", {
      x: l.right ? w - R - 4 : L + 6,
      y: Y(l.y) - 4,
      fontSize: "10.5",
      textAnchor: l.right ? 'end' : 'start',
      fill: l.color || 'var(--amber)',
      fontFamily: "var(--mono)",
      style: HALO
    }, l.label));
  })));
}
export function RoGrid(_ref191) {
  var children = _ref191.children,
    _ref191$cols = _ref191.cols,
    cols = _ref191$cols === void 0 ? 'md:grid-cols-4' : _ref191$cols;
  return React.createElement("div", {
    className: "grid grid-cols-2 ".concat(cols, " gap-2")
  }, children);
}
export function MiniTable(_ref192) {
  var cols = _ref192.cols,
    rows = _ref192.rows,
    hi = _ref192.hi,
    _ref192$minW = _ref192.minW,
    minW = _ref192$minW === void 0 ? 0 : _ref192$minW;
  return React.createElement("div", {
    className: "overflow-x-auto"
  }, React.createElement("table", {
    className: "mono text-[12.5px] w-full",
    style: {
      borderCollapse: 'collapse',
      minWidth: minW || 'min-content'
    }
  }, React.createElement("thead", null, React.createElement("tr", null, cols.map(function (c, i) {
    return React.createElement("th", {
      key: i,
      className: "lab text-left px-2 py-1",
      style: {
        borderBottom: '1px solid var(--line)'
      }
    }, c);
  }))), React.createElement("tbody", null, rows.map(function (r, i) {
    return React.createElement("tr", {
      key: i,
      style: hi === i ? {
        background: '#13241c'
      } : undefined
    }, r.map(function (c, j) {
      return React.createElement("td", {
        key: j,
        className: "px-2 py-0.5",
        style: {
          borderBottom: '1px solid #1b2128'
        }
      }, c);
    }));
  }))));
}
export function Note(_ref193) {
  var children = _ref193.children;
  return React.createElement("div", {
    className: "d text-[12px] mt-2 leading-snug"
  }, children);
}
export function GSim(_ref194) {
  var sim = _ref194.sim,
    spec = _ref194.spec,
    store = _ref194.store,
    up = _ref194.up;
  var _useState219 = useState(function () {
      return _objectSpread({}, spec.def);
    }),
    _useState220 = _slicedToArray(_useState219, 2),
    p = _useState220[0],
    setP = _useState220[1];
  var set = function set(k) {
    return function (v) {
      return setP(function (o) {
        return _objectSpread(_objectSpread({}, o), {}, _defineProperty({}, k, v));
      });
    };
  };
  var r = useMemo(function () {
    return spec.calc(p);
  }, [p]);
  var L = usePack().learn[sim.id];
  return React.createElement(SimShell, {
    sim: sim,
    params: p,
    setParams: setP,
    def: spec.def,
    scen: spec.scen,
    store: store,
    up: up
  }, React.createElement("div", {
    className: "grid gap-4 grid-cols-[minmax(0,1fr)] lg:grid-cols-[320px_minmax(0,1fr)] items-start"
  }, React.createElement("div", {
    className: "grid gap-3 grid-cols-[minmax(0,1fr)]"
  }, spec.controls(p, set, setP, r)), React.createElement("div", {
    className: "grid gap-4 grid-cols-[minmax(0,1fr)] min-w-0"
  }, React.createElement(Warn, {
    list: r.warn,
    tone: spec.tone ? spec.tone(p, r) : 'am'
  }), spec.view(p, r, set, setP))), React.createElement(Assump, {
    items: L.assump,
    limits: L.limits
  }));
}
export var thou = function thou(n) {
  return Number.isFinite(n) ? String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') : 'n/a';
};
export var sgn = function sgn(v) {
  var d = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : 1;
  return (v < 0 ? '−' : '') + Math.abs(v).toFixed(d);
};
export function SatGeom(_ref195) {
  var p = _ref195.p,
    r = _ref195.r;
  var W = 760,
    H = 200,
    x0 = 130,
    y0 = 168,
    e = p.el * RAD,
    Lq = Math.min(300, (y0 - 34) / Math.sin(e)),
    sx = x0 + Lq * Math.cos(e),
    sy = y0 - Lq * Math.sin(e);
  var arc = 44,
    ax = x0 + arc * Math.cos(e),
    ay = y0 - arc * Math.sin(e);
  return React.createElement("svg", {
    viewBox: "0 0 ".concat(W, " ").concat(H),
    role: "img",
    "aria-label": "Sketch of a station seeing a satellite at ".concat(p.el, " degrees elevation, slant range ").concat(Math.round(r.d), " km"),
    style: SVGBOX
  }, React.createElement("rect", {
    x: "10",
    y: y0,
    width: W - 20,
    height: H - y0 - 8,
    fill: "#10171b"
  }), React.createElement("line", {
    x1: "10",
    x2: W - 10,
    y1: y0,
    y2: y0,
    stroke: "#3a434d",
    strokeWidth: "1.5"
  }), React.createElement("line", {
    x1: x0,
    x2: x0 + arc * 2.6,
    y1: y0,
    y2: y0,
    stroke: "var(--dim)",
    strokeDasharray: "3 3"
  }), React.createElement("path", {
    d: "M ".concat(x0 + arc, " ").concat(y0, " A ").concat(arc, " ").concat(arc, " 0 0 0 ").concat(ax, " ").concat(ay),
    fill: "none",
    stroke: "var(--amber)",
    strokeWidth: "1.5"
  }), React.createElement("text", {
    x: x0 + arc + 10,
    y: y0 - 12,
    fontSize: "11",
    fill: "var(--amber)",
    fontFamily: "var(--mono)"
  }, "E = ", p.el, "\xB0"), React.createElement("line", {
    x1: x0,
    y1: y0,
    x2: sx,
    y2: sy,
    stroke: "var(--cyan)",
    strokeDasharray: "6 4",
    strokeWidth: "1.5"
  }), React.createElement("g", {
    transform: "translate(".concat(x0, ",").concat(y0, ") rotate(").concat(-p.el + 10, ")")
  }, React.createElement("path", {
    d: "M -14 -4 Q 0 -26 14 -4 Z",
    fill: "#12261b",
    stroke: "var(--green)",
    strokeWidth: "1.5"
  })), React.createElement("line", {
    x1: x0,
    x2: x0,
    y1: y0,
    y2: y0 - 6,
    stroke: "var(--green)",
    strokeWidth: "2"
  }), React.createElement("text", {
    x: x0,
    y: y0 + 17,
    fontSize: "11",
    textAnchor: "middle",
    fill: "var(--ink)",
    fontFamily: "var(--sans)"
  }, "Earth station"), React.createElement("g", null, React.createElement("rect", {
    x: sx - 9,
    y: sy - 6,
    width: "18",
    height: "12",
    fill: "#2f6f8a",
    stroke: "#cfd8e3"
  }), React.createElement("rect", {
    x: sx - 34,
    y: sy - 3,
    width: "22",
    height: "6",
    fill: "#1f7a4d",
    stroke: "#cfd8e3"
  }), React.createElement("rect", {
    x: sx + 12,
    y: sy - 3,
    width: "22",
    height: "6",
    fill: "#1f7a4d",
    stroke: "#cfd8e3"
  })), React.createElement("text", {
    x: sx,
    y: sy - 14,
    fontSize: "11",
    textAnchor: "middle",
    fill: "var(--ink)",
    fontFamily: "var(--mono)",
    style: HALO
  }, p.orb === 'GEO' ? 'GEO' : p.orb === 'CUS' ? '' : 'LEO/MEO', " satellite at ", thou(p.h), " km"), React.createElement("text", {
    x: (x0 + sx) / 2 + 8,
    y: (y0 + sy) / 2 - 8,
    fontSize: "11",
    fill: "var(--cyan)",
    fontFamily: "var(--mono)",
    style: HALO
  }, "slant range ", thou(r.d), " km \xB7 up and down ", SP.dur(r.delay)), React.createElement("text", {
    x: W - 14,
    y: H - 12,
    fontSize: "10",
    textAnchor: "end",
    fill: "var(--dim)",
    fontFamily: "var(--sans)"
  }, "Schematic: the angle E is true, the lengths are not to scale."));
}
SPEC_UI.sat = {
  def: SP.sat.DEF,
  scen: SP.sat.SCEN,
  calc: function calc(p) {
    return SP.sat.budget(p);
  },
  tone: function tone(p, r) {
    return r.mar0 < 0 ? 'r' : 'am';
  },
  controls: function controls(p, set, setP, r) {
    var S = SP.sat;
    return React.createElement(React.Fragment, null, React.createElement(Box, {
      title: "Orbit and geometry"
    }, React.createElement("div", {
      className: "grid gap-3 grid-cols-[minmax(0,1fr)]"
    }, React.createElement(LSelect, {
      id: "sp-s-orb",
      label: "Orbit",
      value: p.orb,
      options: [].concat(_toConsumableArray(S.ORB.map(function (o) {
        return [o[0], o[1]];
      })), [['CUS', 'Custom altitude']]),
      onChange: function onChange(v) {
        var o = S.ORB.find(function (x) {
          return x[0] === v;
        });
        setP(function (q) {
          return _objectSpread(_objectSpread({}, q), {}, {
            orb: v,
            h: o ? o[2] : q.h
          });
        });
      }
    }), React.createElement(LSlider, {
      id: "sp-s-h",
      label: "Orbit altitude",
      value: p.h,
      min: 300,
      max: 40000,
      log: true,
      unit: "km",
      onChange: function onChange(v) {
        return setP(function (q) {
          return _objectSpread(_objectSpread({}, q), {}, {
            h: v,
            orb: v > 34000 ? 'GEO' : 'CUS'
          });
        });
      }
    }), React.createElement(LSlider, {
      id: "sp-s-el",
      label: "Elevation angle at the station",
      value: p.el,
      min: 5,
      max: 90,
      step: 1,
      unit: "\xB0",
      onChange: set('el')
    }))), React.createElement(Box, {
      title: "Band and ground terminal"
    }, React.createElement("div", {
      className: "grid gap-3 grid-cols-[minmax(0,1fr)]"
    }, React.createElement(LSelect, {
      id: "sp-s-band",
      label: "Band",
      value: p.band,
      options: S.BAND.map(function (b) {
        return [b[0], b[1]];
      }),
      onChange: function onChange(v) {
        var b = S.BAND.find(function (x) {
          return x[0] === v;
        });
        setP(function (q) {
          return _objectSpread(_objectSpread({}, q), {}, {
            band: v,
            fu: b[2],
            fd: b[3]
          });
        });
      }
    }), React.createElement(LSlider, {
      id: "sp-s-ptx",
      label: "Transmit power at the dish",
      value: p.ptx,
      min: 0.1,
      max: 1000,
      log: true,
      unit: "W",
      onChange: set('ptx')
    }), React.createElement(LSlider, {
      id: "sp-s-D",
      label: "Dish diameter",
      value: p.D,
      min: 0.3,
      max: 13,
      log: true,
      unit: "m",
      onChange: set('D')
    }), React.createElement(LSlider, {
      id: "sp-s-eta",
      label: "Aperture efficiency",
      value: p.eta,
      min: 0.4,
      max: 0.8,
      step: 0.01,
      onChange: set('eta')
    }), React.createElement(LSlider, {
      id: "sp-s-feed",
      label: "Feed and cable loss",
      value: p.feed,
      min: 0,
      max: 3,
      step: 0.1,
      unit: "dB",
      onChange: set('feed')
    }), React.createElement(LSlider, {
      id: "sp-s-ts",
      label: "Receive system noise temperature",
      value: p.tsys,
      min: 50,
      max: 400,
      step: 5,
      unit: "K",
      onChange: set('tsys')
    }))), React.createElement(Box, {
      title: "Satellite transponder"
    }, React.createElement("div", {
      className: "grid gap-3 grid-cols-[minmax(0,1fr)]"
    }, React.createElement(LSlider, {
      id: "sp-s-gt",
      label: "Satellite G/T (uplink)",
      value: p.gtSat,
      min: -10,
      max: 25,
      step: 0.5,
      unit: "dB/K",
      onChange: set('gtSat')
    }), React.createElement(LSlider, {
      id: "sp-s-eirp",
      label: "Satellite EIRP (downlink)",
      value: p.eirpSat,
      min: 20,
      max: 65,
      step: 0.5,
      unit: "dBW",
      onChange: set('eirpSat')
    }))), React.createElement(Box, {
      title: "Carrier and modem"
    }, React.createElement("div", {
      className: "grid gap-3 grid-cols-[minmax(0,1fr)]"
    }, React.createElement(LSlider, {
      id: "sp-s-bw",
      label: "Carrier bandwidth",
      value: p.bw,
      min: 0.5,
      max: 200,
      log: true,
      unit: "MHz",
      onChange: set('bw')
    }), React.createElement(LSlider, {
      id: "sp-s-ro",
      label: "Roll-off",
      value: p.roll,
      min: 0.05,
      max: 0.35,
      step: 0.05,
      onChange: set('roll')
    }), React.createElement(LSelect, {
      id: "sp-s-mod",
      label: "Modulation and code (DVB-S2)",
      value: p.mod,
      options: S.MOD.map(function (m) {
        return [m[0], m[1] + ' (needs ' + m[2].toFixed(2) + ' dB)'];
      }),
      onChange: set('mod')
    }), React.createElement(LSlider, {
      id: "sp-s-imp",
      label: "Implementation loss",
      value: p.impl,
      min: 0,
      max: 3,
      step: 0.1,
      unit: "dB",
      onChange: set('impl')
    }), React.createElement(LSlider, {
      id: "sp-s-ol",
      label: "Other losses (gases, pointing, polarization)",
      value: p.loss,
      min: 0,
      max: 3,
      step: 0.1,
      unit: "dB",
      onChange: set('loss')
    }))), React.createElement(Box, {
      title: "Rain and availability"
    }, React.createElement("div", {
      className: "grid gap-3 grid-cols-[minmax(0,1fr)]"
    }, React.createElement(LSlider, {
      id: "sp-s-r",
      label: "Rain rate exceeded 0.01 % of the year",
      value: p.R001,
      min: 0,
      max: 150,
      step: 1,
      unit: "mm/h",
      onChange: set('R001'),
      hint: "Tropical coastal sites are often 100 to 130 mm/h"
    }), React.createElement(LSlider, {
      id: "sp-s-hr",
      label: "Rain height",
      value: p.hR,
      min: 0,
      max: 6,
      step: 0.1,
      unit: "km",
      onChange: set('hR')
    }), React.createElement(LSlider, {
      id: "sp-s-hs",
      label: "Station altitude",
      value: p.hs,
      min: 0,
      max: 3,
      step: 0.05,
      unit: "km",
      onChange: set('hs')
    }), React.createElement(LSlider, {
      id: "sp-s-lat",
      label: "Station latitude",
      value: p.lat,
      min: 0,
      max: 70,
      step: 1,
      unit: "\xB0",
      onChange: set('lat')
    }), React.createElement(LSelect, {
      id: "sp-s-av",
      label: "Availability target",
      value: p.avail,
      options: [99, 99.5, 99.9, 99.95, 99.99].map(function (a) {
        return [a, a + ' % of the year'];
      }),
      onChange: set('avail')
    }), React.createElement(LSelect, {
      id: "sp-s-pol",
      label: "Polarization",
      value: p.pol,
      options: [['C', 'Circular'], ['H', 'Horizontal'], ['V', 'Vertical']],
      onChange: set('pol')
    }))));
  },
  view: function view(p, r) {
    var ok0 = r.mar0 >= 0,
      ok1 = r.mar1 >= 0,
      sw = SP.sat.sweep(p);
    var st = !ok0 ? ['LINK DOES NOT CLOSE', 'var(--red)'] : !ok1 ? ['CLOSES IN CLEAR SKY, FAILS IN RAIN', 'var(--amber)'] : ['CLOSES, EVEN IN RAIN', 'var(--green)'];
    var row = function row(a, b, c) {
      var d = arguments.length > 3 && arguments[3] !== undefined ? arguments[3] : 2;
      return [a, Number.isFinite(b) ? f1(b, d) : '-', Number.isFinite(c) ? f1(c, d) : '-'];
    };
    return React.createElement(React.Fragment, null, React.createElement(Box, {
      title: "Geometry",
      right: React.createElement("span", {
        className: "mono text-[12px]",
        style: {
          color: st[1]
        }
      }, st[0])
    }, React.createElement(Scroll, {
      min: 560
    }, React.createElement(SatGeom, {
      p: p,
      r: r
    })), React.createElement("div", {
      className: "mt-2"
    }, React.createElement(RoGrid, null, React.createElement(Readout, {
      label: "Slant range",
      value: thou(r.d),
      unit: "km",
      color: "c",
      big: true
    }), React.createElement(Readout, {
      label: "Signal delay, up and down",
      value: SP.dur(r.delay),
      color: "a",
      big: true,
      hint: "Station to satellite to station: 2 d / c"
    }), React.createElement(Readout, {
      label: "Orbital period",
      value: SP.dur(r.T),
      color: "c"
    }), React.createElement(Readout, {
      label: "Footprint radius (5\xB0 elevation)",
      value: thou(r.foot),
      unit: "km",
      color: "c"
    }), React.createElement(Readout, {
      label: "Earth central angle",
      value: f1(r.lam, 1),
      unit: "\xB0",
      color: "c"
    }), React.createElement(Readout, {
      label: "Dish gain, up / down",
      value: f1(r.gU, 1) + ' / ' + f1(r.gD, 1),
      unit: "dBi",
      color: "c"
    }), React.createElement(Readout, {
      label: "Station EIRP",
      value: f1(r.eirpES, 1),
      unit: "dBW",
      color: "c"
    }), React.createElement(Readout, {
      label: "Longest pass above this elevation",
      value: p.orb === 'GEO' ? 'always visible' : SP.dur(SP.sat.pass(p.h, Math.max(p.el, 5))),
      color: "c"
    })))), React.createElement(Box, {
      title: "Link result",
      right: React.createElement(Pill, {
        color: "var(--cyan)"
      }, "Es/N0")
    }, React.createElement(RoGrid, null, React.createElement(Readout, {
      label: "Es/N0, clear sky",
      value: f1(r.es0, 1),
      unit: "dB",
      color: ok0 ? 'g' : 'r',
      big: true
    }), React.createElement(Readout, {
      label: "Es/N0, rain (".concat(p.avail, " %)"),
      value: f1(r.es1, 1),
      unit: "dB",
      color: ok1 ? 'g' : 'r',
      big: true
    }), React.createElement(Readout, {
      label: "Required (threshold + implementation)",
      value: f1(r.req, 2),
      unit: "dB",
      color: "c",
      big: true
    }), React.createElement(Readout, {
      label: "Information rate",
      value: f1(r.info, 1),
      unit: "Mb/s",
      color: "c",
      big: true,
      hint: "Symbol rate times bits per symbol after coding"
    }), React.createElement(Readout, {
      label: "Margin, clear sky",
      value: sgn(r.mar0),
      unit: "dB",
      color: ok0 ? 'g' : 'r'
    }), React.createElement(Readout, {
      label: "Margin, with rain",
      value: sgn(r.mar1),
      unit: "dB",
      color: ok1 ? 'g' : 'r'
    }), React.createElement(Readout, {
      label: "Rain fade, up / down",
      value: f1(r.AU, 1) + ' / ' + f1(r.AD, 1),
      unit: "dB",
      color: "a"
    }), React.createElement(Readout, {
      label: "Sky noise added by rain",
      value: f1(r.tRain, 0),
      unit: "K",
      color: "a"
    }))), React.createElement(Box, {
      title: "Link budget table"
    }, React.createElement(MiniTable, {
      cols: ['Item', 'Uplink', 'Downlink'],
      minW: 420,
      rows: [row('Frequency (GHz)', p.fu, p.fd, 1), row('Transmit EIRP (dBW)', r.eirpES, p.eirpSat), row('Free-space loss (dB)', r.fsU, r.fsD), row('Other losses (dB)', p.loss, p.loss), row('Receiver G/T, clear sky (dB/K)', p.gtSat, r.gtES), row('C/N0, clear sky (dBHz)', r.up0, r.dn0), row('Rain attenuation (dB)', r.AU, r.AD), row('Receiver G/T in rain (dB/K)', p.gtSat, r.gtRain), row('C/N0 with rain (dBHz)', r.up1, r.dn1)]
    }), React.createElement("div", {
      className: "mt-3"
    }, React.createElement(MiniTable, {
      cols: ['Combined link', 'Clear sky', 'With rain'],
      minW: 420,
      rows: [['Combined C/N0 (dBHz)', f1(r.t0, 2), f1(r.t1, 2)], ["Symbol rate ".concat(f1(r.Rs, 2), " Msym/s, level (dBHz)"), f1(r.RsDb, 1), f1(r.RsDb, 1)], ['Es/N0 (dB)', f1(r.es0, 2), f1(r.es1, 2)], ['Required Es/N0 (dB)', f1(r.req, 2), f1(r.req, 2)], ['Margin (dB)', sgn(r.mar0, 2), sgn(r.mar1, 2)]]
    })), React.createElement(Note, null, "Combined C/N0 adds the reciprocals of the uplink and downlink values in linear units; the weaker link dominates. Es/N0 = C/N0 \u2212 10 log(symbol rate).")), React.createElement(Box, {
      title: "Margin against elevation angle"
    }, React.createElement(XYChart, {
      series: [{
        pts: sw.map(function (q) {
          return [q.e, q.m0];
        }),
        color: 'var(--green)',
        label: 'Margin, clear sky'
      }, {
        pts: sw.map(function (q) {
          return [q.e, q.m1];
        }),
        color: 'var(--amber)',
        label: "Margin, rain at ".concat(p.avail, " % availability")
      }],
      xlab: "Elevation angle (degrees)",
      ylab: "Margin (dB)",
      xmin: 5,
      xmax: 90,
      hlines: [{
        y: 0,
        label: 'link just closes',
        color: 'var(--red)'
      }],
      vlines: [{
        x: p.el,
        label: 'now'
      }],
      marks: [{
        x: p.el,
        y: r.mar0,
        color: 'var(--green)'
      }, {
        x: p.el,
        y: r.mar1,
        color: 'var(--amber)'
      }],
      aria: "Link margin against elevation angle"
    }), React.createElement(Note, null, "At low elevation the path is longer and passes through more rain, so the margin falls. Design for the lowest elevation the service must work at.")));
  }
};
export function TrunkGrid(_ref196) {
  var N = _ref196.N,
    busy = _ref196.busy,
    color = _ref196.color;
  var n = Math.min(N, 400);
  return React.createElement("div", null, React.createElement("div", {
    className: "flex flex-wrap gap-[3px]",
    role: "img",
    "aria-label": "".concat(N, " circuits, about ").concat(busy, " busy on average")
  }, Array.from({
    length: n
  }, function (_, i) {
    return React.createElement("span", {
      key: i,
      style: {
        width: 13,
        height: 13,
        background: i < busy ? color : '#1b2128',
        border: '1px solid #2a323b'
      }
    });
  })), N > 400 && React.createElement("div", {
    className: "d text-[11px] mt-1"
  }, "Only the first 400 circuits are drawn."));
}
SPEC_UI.tel = {
  def: SP.tel.DEF,
  scen: SP.tel.SCEN,
  calc: function calc(p) {
    return SP.tel.calc(p);
  },
  tone: function tone(p, r) {
    return r.ok ? 'am' : 'r';
  },
  controls: function controls(p, set) {
    return React.createElement(React.Fragment, null, React.createElement(Box, {
      title: "Traffic model"
    }, React.createElement("div", {
      className: "grid gap-3 grid-cols-[minmax(0,1fr)]"
    }, React.createElement(Seg, {
      label: "What happens to a call that finds no free circuit?",
      value: p.mode,
      options: [['B', 'It is blocked (Erlang B)'], ['C', 'It waits in a queue (Erlang C)']],
      onChange: set('mode')
    }), React.createElement(LSlider, {
      id: "sp-t-lam",
      label: "Call attempts in the busy hour",
      value: p.lam,
      min: 5,
      max: 20000,
      log: true,
      unit: "calls/h",
      onChange: set('lam')
    }), React.createElement(LSlider, {
      id: "sp-t-h",
      label: "Mean holding time",
      value: p.hold,
      min: 10,
      max: 900,
      step: 5,
      unit: "s",
      onChange: set('hold')
    }))), React.createElement(Box, {
      title: p.mode === 'B' ? 'Trunk group' : 'Call centre'
    }, React.createElement("div", {
      className: "grid gap-3 grid-cols-[minmax(0,1fr)]"
    }, React.createElement(LSlider, {
      id: "sp-t-n",
      label: p.mode === 'B' ? 'Circuits in the group' : 'Agents or servers',
      value: p.N,
      min: 1,
      max: 400,
      step: 1,
      onChange: set('N')
    }), p.mode === 'B' ? React.createElement(LSlider, {
      id: "sp-t-g",
      label: "Grade of service target (blocking)",
      value: p.gos,
      min: 0.1,
      max: 10,
      step: 0.1,
      unit: "%",
      onChange: set('gos')
    }) : React.createElement(React.Fragment, null, React.createElement(LSlider, {
      id: "sp-t-sl",
      label: "Service level target",
      value: p.sl,
      min: 50,
      max: 99,
      step: 1,
      unit: "% answered",
      onChange: set('sl')
    }), React.createElement(LSlider, {
      id: "sp-t-tw",
      label: "\u2026within",
      value: p.tw,
      min: 5,
      max: 120,
      step: 5,
      unit: "s",
      onChange: set('tw')
    })))));
  },
  view: function view(p, r) {
    var T = SP.tel,
      cv = T.curve(p),
      B = p.mode === 'B';
    var busy = B ? Math.round(r.carried) : Math.round(Math.min(r.A, p.N));
    var st = r.unstable ? ['QUEUE GROWS WITHOUT LIMIT', 'var(--red)'] : r.ok ? [B ? 'WITHIN GRADE OF SERVICE' : 'SERVICE LEVEL MET', 'var(--green)'] : [B ? 'BLOCKING TOO HIGH' : 'SERVICE LEVEL MISSED', 'var(--red)'];
    var pooled = [1, 2, 3, 4, 6, 8, 10, 15, 20, 30, 40, 60, 80, 100, 150, 200, 300, 400].map(function (n) {
      return [n, T.capB(n, p.gos / 100) * (1 - p.gos / 100) / n * 100];
    });
    return React.createElement(React.Fragment, null, React.createElement(Box, {
      title: B ? 'Trunk group (Erlang B)' : 'Call centre (Erlang C)',
      right: React.createElement("span", {
        className: "mono text-[12px]",
        style: {
          color: st[1]
        }
      }, st[0])
    }, React.createElement(RoGrid, null, React.createElement(Readout, {
      label: "Offered traffic",
      value: f1(r.A, 2),
      unit: "Erlangs",
      color: "c",
      big: true,
      hint: "calls per hour \xD7 holding time / 3600"
    }), B ? React.createElement(React.Fragment, null, React.createElement(Readout, {
      label: "Blocking probability",
      value: f1(r.B * 100, 2),
      unit: "%",
      color: r.ok ? 'g' : 'r',
      big: true
    }), React.createElement(Readout, {
      label: "Carried traffic",
      value: f1(r.carried, 2),
      unit: "Erlangs",
      color: "c",
      big: true
    }), React.createElement(Readout, {
      label: "Circuit utilization",
      value: f1(r.util * 100, 0),
      unit: "%",
      color: "c",
      big: true
    }), React.createElement(Readout, {
      label: "Calls lost per hour",
      value: f1(r.lostCalls, 1),
      color: "a"
    }), React.createElement(Readout, {
      label: "Circuits needed for the target",
      value: String(r.needN),
      color: p.N >= r.needN ? 'g' : 'r'
    }), React.createElement(Readout, {
      label: "Traffic this group can carry at the target",
      value: f1(r.capA, 1),
      unit: "Erlangs",
      color: "c"
    }), React.createElement(Readout, {
      label: "Spare circuits (+) or shortfall (\u2212)",
      value: (p.N - r.needN >= 0 ? '+' : '−') + Math.abs(p.N - r.needN),
      color: p.N >= r.needN ? 'g' : 'r'
    })) : React.createElement(React.Fragment, null, React.createElement(Readout, {
      label: "Probability a call waits",
      value: r.unstable ? '100' : f1(r.Pw * 100, 1),
      unit: "%",
      color: r.unstable ? 'r' : 'c',
      big: true
    }), React.createElement(Readout, {
      label: "Service level",
      value: f1(r.sl * 100, 1),
      unit: "% in ".concat(p.tw, " s"),
      color: r.ok ? 'g' : 'r',
      big: true
    }), React.createElement(Readout, {
      label: "Average speed of answer",
      value: r.unstable ? 'infinite' : f1(r.asa, 1),
      unit: r.unstable ? '' : 's',
      color: "c",
      big: true
    }), React.createElement(Readout, {
      label: "Agent occupancy",
      value: f1(Math.min(r.util, 1) * 100, 0),
      unit: "%",
      color: "c",
      big: true
    }), React.createElement(Readout, {
      label: "Average wait of those who wait",
      value: r.unstable ? 'infinite' : f1(r.awd, 1),
      unit: r.unstable ? '' : 's',
      color: "a"
    }), React.createElement(Readout, {
      label: "Agents needed for the target",
      value: String(r.needN),
      color: p.N >= r.needN ? 'g' : 'r'
    }), React.createElement(Readout, {
      label: "Spare agents (+) or shortfall (\u2212)",
      value: (p.N - r.needN >= 0 ? '+' : '−') + Math.abs(p.N - r.needN),
      color: p.N >= r.needN ? 'g' : 'r'
    }))), React.createElement("div", {
      className: "mt-3"
    }, React.createElement("div", {
      className: "lab mb-1"
    }, B ? 'Circuits' : 'Agents', ": each square is one, filled = busy on average"), React.createElement(TrunkGrid, {
      N: p.N,
      busy: busy,
      color: B && !r.ok ? 'var(--red)' : 'var(--green)'
    }))), React.createElement(Box, {
      title: B ? 'Blocking against number of circuits' : 'Service level against number of agents'
    }, React.createElement(XYChart, {
      series: [{
        pts: B ? cv.a.map(function (q) {
          return [q[0], q[1] * 100];
        }) : cv.a.map(function (q) {
          return [q[0], q[1] * 100];
        }),
        color: B ? 'var(--green)' : 'var(--cyan)',
        label: B ? 'Blocking probability (%)' : 'Calls answered within the limit (%)'
      }],
      ylog: B,
      ymin: B ? 0.01 : 0,
      ymax: B ? 100 : 100,
      xlab: B ? 'Circuits' : 'Agents',
      ylab: B ? 'Blocking (%)' : 'Service level (%)',
      hlines: [B ? {
        y: p.gos,
        label: 'target ' + p.gos + ' %'
      } : {
        y: p.sl,
        label: 'target ' + p.sl + ' %'
      }],
      vlines: [{
        x: p.N,
        label: 'now'
      }, {
        x: r.needN,
        label: 'needed',
        color: 'var(--amber)'
      }],
      marks: [{
        x: p.N,
        y: B ? Math.max(r.B * 100, 0.01) : r.sl * 100
      }],
      aria: B ? 'Blocking against circuits' : 'Service level against agents'
    }), React.createElement(Note, null, B ? 'Blocking falls steeply once the group is larger than the traffic, then flattens: the last circuits carry little traffic each.' : 'The curve jumps once there are more agents than offered Erlangs; a few extra agents then improve the service level a great deal.')), B && React.createElement(Box, {
      title: "Why big groups are cheaper per Erlang"
    }, React.createElement(XYChart, {
      series: [{
        pts: pooled,
        color: 'var(--amber)',
        label: "Utilization of each circuit at ".concat(p.gos, " % blocking")
      }],
      xlog: true,
      xmin: 1,
      xmax: 400,
      ymin: 0,
      ymax: 100,
      xlab: "Circuits in the group",
      ylab: "Utilization (%)",
      vlines: [{
        x: p.N,
        label: 'this group'
      }],
      aria: "Circuit utilization against group size"
    }), React.createElement(Note, null, "At the same blocking target a group of 10 circuits keeps each circuit busy less than half the time, while a group of 100 keeps them busy over 80 % of the time.")));
  }
};
export function tailGamma(x, n) {
  var t = 1,
    s = 1;
  for (var k = 1; k < n; k++) {
    t *= x / k;
    s += t;
  }
  return Math.exp(-x) * s;
}
export function thrN(n, pfa) {
  var lo = 0,
    hi = n + 60 + 12 * Math.sqrt(n);
  for (var i = 0; i < 60; i++) {
    var m = (lo + hi) / 2;
    tailGamma(m, n) > pfa ? lo = m : hi = m;
  }
  return (lo + hi) / 2 / n;
}
export function RadProfile(_ref197) {
  var p = _ref197.p,
    r = _ref197.r;
  var cells = 300,
    hidden = p.R > r.hz;
  var noise = useMemo(function () {
    var rng = LU.rng(7 + p.n),
      a = [];
    for (var i = 0; i < cells; i++) {
      var s = 0;
      for (var k = 0; k < p.n; k++) s += -Math.log(Math.max(rng(), 1e-12));
      a.push(s / p.n);
    }
    return a;
  }, [p.n]);
  var thr = useMemo(function () {
    return thrN(p.n, p.pfa);
  }, [p.n, p.pfa]);
  var snr = hidden ? 0 : UNDB(r.snrT),
    tIdx = Math.min(cells - 1, Math.floor(r.Rapp / r.Ru * cells));
  var pts = noise.map(function (v, i) {
    return [(i + 0.5) / cells * r.Ru, 10 * lgx(Math.max(i === tIdx ? v + snr : v, 1e-3))];
  });
  var thrDb = 10 * lgx(thr),
    pk = 10 * lgx(1 + snr);
  return React.createElement("div", null, React.createElement(XYChart, {
    series: [{
      pts: pts,
      color: 'var(--green)',
      w: 1.4
    }],
    xmin: 0,
    xmax: r.Ru,
    ymin: -10,
    ymax: Math.ceil(Math.max(thrDb + 6, pk + 3) / 5) * 5,
    xlab: "Displayed range (km), from 0 to the unambiguous range",
    ylab: "Power above mean noise (dB)",
    hlines: [{
      y: thrDb,
      label: 'detection threshold',
      color: 'var(--red)',
      left: true
    }, {
      y: 0,
      label: 'mean noise',
      color: 'var(--dim)',
      dash: true,
      left: true
    }],
    vlines: hidden ? [] : [{
      x: (tIdx + 0.5) / cells * r.Ru,
      label: 'echo shown at ' + f1(r.Rapp, 1) + ' km'
    }],
    aria: "Simulated radar range display with noise, threshold and target echo",
    legend: false
  }), React.createElement(Note, null, "SIMULATED display after averaging ", p.n, " pulses cell by cell. ", hidden ? 'The target is below the horizon, so no echo is drawn.' : 'The echo is drawn at its mean power; real peaks fluctuate with the noise.', " The threshold is set for a false-alarm probability of ", p.pfa, ". ", r.fold > 0 && !hidden ? 'The true range (' + p.R + ' km) is folded back by ' + r.fold + ' unambiguous interval(s).' : ''));
}
SPEC_UI.rad = {
  def: SP.rad.DEF,
  scen: SP.rad.SCEN,
  calc: function calc(p) {
    return SP.rad.calc(p);
  },
  tone: function tone(p, r) {
    return r.mar < 0 || p.R > r.hz ? 'r' : 'am';
  },
  controls: function controls(p, set, setP) {
    var R = SP.rad;
    return React.createElement(React.Fragment, null, React.createElement(Box, {
      title: "Transmitter and antenna"
    }, React.createElement("div", {
      className: "grid gap-3 grid-cols-[minmax(0,1fr)]"
    }, React.createElement(LSlider, {
      id: "sp-r-f",
      label: "Frequency",
      value: p.f,
      min: 0.3,
      max: 35,
      log: true,
      unit: "GHz",
      onChange: set('f')
    }), React.createElement(LSlider, {
      id: "sp-r-p",
      label: "Peak power",
      value: p.ptk,
      min: 0.01,
      max: 5000,
      log: true,
      unit: "kW",
      onChange: set('ptk')
    }), React.createElement(LSlider, {
      id: "sp-r-d",
      label: "Antenna width",
      value: p.D,
      min: 0.2,
      max: 20,
      log: true,
      unit: "m",
      onChange: set('D')
    }), React.createElement(LSlider, {
      id: "sp-r-e",
      label: "Aperture efficiency",
      value: p.eta,
      min: 0.4,
      max: 0.8,
      step: 0.01,
      onChange: set('eta')
    }), React.createElement(LSlider, {
      id: "sp-r-ha",
      label: "Antenna height",
      value: p.ha,
      min: 1,
      max: 300,
      log: true,
      unit: "m",
      onChange: set('ha')
    }))), React.createElement(Box, {
      title: "Waveform and receiver"
    }, React.createElement("div", {
      className: "grid gap-3 grid-cols-[minmax(0,1fr)]"
    }, React.createElement(LSlider, {
      id: "sp-r-t",
      label: "Pulse width",
      value: p.tau,
      min: 0.1,
      max: 100,
      log: true,
      unit: "\xB5s",
      onChange: set('tau')
    }), React.createElement(LSlider, {
      id: "sp-r-prf",
      label: "Pulse repetition frequency",
      value: p.prf,
      min: 100,
      max: 20000,
      log: true,
      unit: "Hz",
      onChange: set('prf')
    }), React.createElement(LSlider, {
      id: "sp-r-n",
      label: "Pulses integrated",
      value: p.n,
      min: 1,
      max: 100,
      step: 1,
      onChange: set('n')
    }), React.createElement(LSlider, {
      id: "sp-r-nf",
      label: "Receiver noise figure",
      value: p.nf,
      min: 1,
      max: 10,
      step: 0.5,
      unit: "dB",
      onChange: set('nf')
    }), React.createElement(LSlider, {
      id: "sp-r-l",
      label: "System losses",
      value: p.loss,
      min: 0,
      max: 15,
      step: 0.5,
      unit: "dB",
      onChange: set('loss')
    }), React.createElement(LSlider, {
      id: "sp-r-pd",
      label: "Required detection probability",
      value: p.pd,
      min: 0.1,
      max: 0.9,
      step: 0.05,
      onChange: set('pd'),
      hint: "Albersheim's formula holds for 0.1 to 0.9"
    }), React.createElement(LSelect, {
      id: "sp-r-pfa",
      label: "False-alarm probability",
      value: p.pfa,
      options: R.PFA.map(function (x) {
        return [x[0], x[1]];
      }),
      onChange: set('pfa')
    }))), React.createElement(Box, {
      title: "Target"
    }, React.createElement("div", {
      className: "grid gap-3 grid-cols-[minmax(0,1fr)]"
    }, React.createElement(LSelect, {
      id: "sp-r-tg",
      label: "Target type",
      value: p.tgt,
      options: [].concat(_toConsumableArray(R.TGT.map(function (t) {
        return [t[0], t[1]];
      })), [['cus', 'Custom cross-section']]),
      onChange: function onChange(v) {
        var t = R.TGT.find(function (x) {
          return x[0] === v;
        });
        setP(function (q) {
          return _objectSpread(_objectSpread({}, q), {}, {
            tgt: v,
            rcs: t ? t[2] : q.rcs
          });
        });
      }
    }), React.createElement(LSlider, {
      id: "sp-r-rcs",
      label: "Radar cross-section",
      value: p.rcs,
      min: -30,
      max: 45,
      step: 0.5,
      unit: "dBsm",
      onChange: function onChange(v) {
        return setP(function (q) {
          return _objectSpread(_objectSpread({}, q), {}, {
            rcs: v,
            tgt: 'cus'
          });
        });
      }
    }), React.createElement(LSlider, {
      id: "sp-r-R",
      label: "Target range",
      value: p.R,
      min: 0.5,
      max: 600,
      log: true,
      unit: "km",
      onChange: set('R')
    }), React.createElement(LSlider, {
      id: "sp-r-v",
      label: "Target radial speed",
      value: p.v,
      min: 0,
      max: 1000,
      step: 5,
      unit: "m/s",
      onChange: set('v')
    }), React.createElement(LSlider, {
      id: "sp-r-alt",
      label: "Target altitude",
      value: p.alt,
      min: 10,
      max: 20000,
      log: true,
      unit: "m",
      onChange: set('alt')
    }))));
  },
  view: function view(p, r) {
    var hidden = p.R > r.hz,
      xmax = Math.min(2000, Math.max(300, r.Rmax * 3, p.R * 2));
    var sn = [];
    for (var i = 0; i <= 60; i++) {
      var R = 0.5 * Math.pow(xmax / 0.5, i / 60);
      sn.push([R, SP.rad.snr(p, R)]);
    }
    var st = hidden ? ['BELOW THE RADAR HORIZON', 'var(--red)'] : r.mar < 0 ? ['NOT DETECTED', 'var(--red)'] : r.fold > 0 ? ['DETECTED, BUT RANGE-FOLDED', 'var(--amber)'] : ['DETECTED', 'var(--green)'];
    return React.createElement(React.Fragment, null, React.createElement(Box, {
      title: "Detection",
      right: React.createElement("span", {
        className: "mono text-[12px]",
        style: {
          color: st[1]
        }
      }, st[0])
    }, React.createElement(RoGrid, null, React.createElement(Readout, {
      label: "Maximum range for this target",
      value: f1(r.Rmax, 1),
      unit: "km",
      color: "c",
      big: true
    }), React.createElement(Readout, {
      label: "SNR per pulse at the target",
      value: f1(r.snrT, 1),
      unit: "dB",
      color: r.mar < 0 ? 'r' : 'g',
      big: true
    }), React.createElement(Readout, {
      label: "SNR needed (Pd, Pfa, n)",
      value: f1(r.req, 1),
      unit: "dB",
      color: "c",
      big: true,
      hint: "Albersheim approximation"
    }), React.createElement(Readout, {
      label: "Detection probability at the target",
      value: f1(r.pdT * 100, 0),
      unit: "%",
      color: r.pdT >= p.pd ? 'g' : 'r',
      big: true
    }), React.createElement(Readout, {
      label: "Margin",
      value: sgn(r.mar),
      unit: "dB",
      color: r.mar < 0 ? 'r' : 'g'
    }), React.createElement(Readout, {
      label: "Radar horizon",
      value: f1(r.hz, 0),
      unit: "km",
      color: hidden ? 'r' : 'c'
    }), React.createElement(Readout, {
      label: "Antenna gain, beamwidth",
      value: f1(r.G, 1) + ' dBi, ' + f1(r.bw, 1) + '°',
      color: "c"
    }), React.createElement(Readout, {
      label: "Receiver noise power",
      value: f1(r.N, 1),
      unit: "dBW",
      color: "c"
    }))), React.createElement(Box, {
      title: "Timing and Doppler"
    }, React.createElement(RoGrid, null, React.createElement(Readout, {
      label: "Unambiguous range",
      value: f1(r.Ru, 1),
      unit: "km",
      color: r.fold > 0 ? 'a' : 'c',
      big: true,
      hint: "c / (2 PRF)"
    }), React.createElement(Readout, {
      label: "Range displayed for the target",
      value: f1(r.Rapp, 1),
      unit: "km",
      color: r.fold > 0 ? 'a' : 'g',
      big: true
    }), React.createElement(Readout, {
      label: "Range resolution",
      value: f1(r.dR, 0),
      unit: "m",
      color: "c",
      big: true
    }), React.createElement(Readout, {
      label: "Doppler shift",
      value: f1(r.fd / 1000, 2),
      unit: "kHz",
      color: "c",
      big: true
    }), React.createElement(Readout, {
      label: "Unambiguous speed",
      value: '±' + f1(r.vU, 0),
      unit: "m/s",
      color: Math.abs(p.v) > r.vU ? 'a' : 'c'
    }), React.createElement(Readout, {
      label: "Speed measured",
      value: f1(r.vAl, 0),
      unit: "m/s",
      color: Math.abs(p.v) > r.vU ? 'a' : 'g'
    }), React.createElement(Readout, {
      label: "Duty cycle",
      value: f1(r.duty * 100, 2),
      unit: "%",
      color: r.duty > 0.1 ? 'r' : 'c'
    }), React.createElement(Readout, {
      label: "Average power",
      value: f1(r.Pavg, 2),
      unit: "kW",
      color: "c"
    }))), React.createElement(Box, {
      title: "Signal-to-noise ratio against range"
    }, React.createElement(XYChart, {
      series: [{
        pts: sn,
        color: 'var(--green)',
        label: 'SNR per pulse (dB)'
      }],
      xlog: true,
      xmin: 0.5,
      xmax: xmax,
      xlab: "Range (km, log scale)",
      ylab: "SNR (dB)",
      hlines: [{
        y: r.req,
        label: 'needed for Pd and Pfa',
        color: 'var(--red)'
      }, {
        y: 0,
        label: '0 dB',
        color: 'var(--dim)'
      }],
      vlines: [{
        x: r.Rmax,
        label: 'maximum range'
      }, {
        x: r.hz,
        label: 'horizon',
        color: 'var(--amber)'
      }, {
        x: r.Ru,
        label: 'unambiguous',
        color: 'var(--dim)'
      }],
      marks: [{
        x: p.R,
        y: r.snrT,
        label: 'target'
      }],
      aria: "Single-pulse signal to noise ratio against range"
    }), React.createElement(Note, null, "The echo falls 12 dB for every doubling of range (fourth-power law). Detection needs the curve to stay above the red line.")), React.createElement(Box, {
      title: "Range display",
      right: React.createElement(SimTag, null)
    }, React.createElement(RadProfile, {
      p: p,
      r: r
    })));
  }
};
SPEC_UI.wl = {
  def: SP.wl.DEF,
  scen: SP.wl.SCEN,
  calc: function calc(p) {
    return SP.wl.calc(p);
  },
  tone: function tone(p, r) {
    return r.ok ? 'am' : 'r';
  },
  controls: function controls(p, set, setP, r) {
    var W = SP.wl,
      lora = p.tech === 'lora';
    return React.createElement(React.Fragment, null, React.createElement(Box, {
      title: "Technology and radio"
    }, React.createElement("div", {
      className: "grid gap-3 grid-cols-[minmax(0,1fr)]"
    }, React.createElement(LSelect, {
      id: "sp-w-t",
      label: "Technology",
      value: p.tech,
      options: W.TECH.map(function (t) {
        return [t[0], t[1]];
      }),
      onChange: function onChange(v) {
        var t = W.TECH.find(function (x) {
          return x[0] === v;
        });
        setP(function (q) {
          return _objectSpread(_objectSpread({}, q), {}, {
            tech: v,
            f: t[2],
            tx: t[3],
            n: t[4],
            m: 0
          });
        });
      }
    }), React.createElement(LSelect, {
      id: "sp-w-m",
      label: "Receiver mode",
      value: Math.min(p.m, r.ms.length - 1),
      options: r.ms.map(function (x, i) {
        return [i, x.name + ' (' + f1(x.sens, 0) + ' dBm)'];
      }),
      onChange: set('m')
    }), React.createElement(LSlider, {
      id: "sp-w-tx",
      label: "Transmit power",
      value: p.tx,
      min: -10,
      max: 30,
      step: 1,
      unit: "dBm",
      onChange: set('tx')
    }), lora && React.createElement(React.Fragment, null, React.createElement(LSelect, {
      id: "sp-w-bw",
      label: "LoRa bandwidth",
      value: p.bw,
      options: [[125, '125 kHz'], [250, '250 kHz'], [500, '500 kHz']],
      onChange: set('bw')
    }), React.createElement(LSlider, {
      id: "sp-w-nf",
      label: "Receiver noise figure",
      value: p.nf,
      min: 3,
      max: 12,
      step: 0.5,
      unit: "dB",
      onChange: set('nf')
    }), React.createElement(LSlider, {
      id: "sp-w-pl",
      label: "Payload",
      value: p.pl,
      min: 1,
      max: 220,
      step: 1,
      unit: "bytes",
      onChange: set('pl')
    })))), React.createElement(Box, {
      title: "Antennas and environment"
    }, React.createElement("div", {
      className: "grid gap-3 grid-cols-[minmax(0,1fr)]"
    }, React.createElement(LSlider, {
      id: "sp-w-gt",
      label: "Transmit antenna gain",
      value: p.gt,
      min: 0,
      max: 12,
      step: 0.5,
      unit: "dBi",
      onChange: set('gt')
    }), React.createElement(LSlider, {
      id: "sp-w-gr",
      label: "Receive antenna gain",
      value: p.gr,
      min: 0,
      max: 12,
      step: 0.5,
      unit: "dBi",
      onChange: set('gr')
    }), React.createElement(LSlider, {
      id: "sp-w-l",
      label: "Cable and connector loss",
      value: p.loss,
      min: 0,
      max: 5,
      step: 0.1,
      unit: "dB",
      onChange: set('loss')
    }), React.createElement(LSlider, {
      id: "sp-w-n",
      label: "Path-loss exponent",
      value: p.n,
      min: 2,
      max: 5,
      step: 0.1,
      onChange: set('n'),
      hint: "2 free space, 3 indoors, 3.5+ dense urban"
    }), React.createElement(LSlider, {
      id: "sp-w-w",
      label: "Walls on the path",
      value: p.wall,
      min: 0,
      max: 6,
      step: 1,
      onChange: set('wall')
    }), React.createElement(LSlider, {
      id: "sp-w-wl",
      label: "Loss per wall",
      value: p.wallLoss,
      min: 2,
      max: 15,
      step: 0.5,
      unit: "dB",
      onChange: set('wallLoss')
    }), React.createElement(LSlider, {
      id: "sp-w-sh",
      label: "Fade margin (body, movement, multipath)",
      value: p.shadow,
      min: 0,
      max: 20,
      step: 1,
      unit: "dB",
      onChange: set('shadow')
    }), React.createElement(LSlider, {
      id: "sp-w-d",
      label: "Distance",
      value: p.d,
      min: 1,
      max: 5000,
      log: true,
      unit: "m",
      onChange: set('d')
    }))), lora && React.createElement(Box, {
      title: "Duty cycle and battery"
    }, React.createElement("div", {
      className: "grid gap-3 grid-cols-[minmax(0,1fr)]"
    }, React.createElement(LSelect, {
      id: "sp-w-duty",
      label: "Regulatory duty-cycle limit",
      value: p.duty,
      options: [[0.1, '0.1 %'], [1, '1 %'], [10, '10 %']],
      onChange: set('duty')
    }), React.createElement(LSlider, {
      id: "sp-w-ev",
      label: "Reporting interval",
      value: p.every,
      min: 1,
      max: 1440,
      log: true,
      unit: "min",
      onChange: set('every')
    }), React.createElement(LSlider, {
      id: "sp-w-it",
      label: "Transmit current",
      value: p.itx,
      min: 10,
      max: 150,
      step: 1,
      unit: "mA",
      onChange: set('itx')
    }), React.createElement(LSlider, {
      id: "sp-w-is",
      label: "Sleep current",
      value: p.isl,
      min: 0.5,
      max: 50,
      step: 0.5,
      unit: "\xB5A",
      onChange: set('isl')
    }), React.createElement(LSlider, {
      id: "sp-w-io",
      label: "Other average current (sensor, wake-up, receive windows)",
      value: p.iovh,
      min: 0,
      max: 100,
      step: 1,
      unit: "\xB5A",
      onChange: set('iovh')
    }), React.createElement(LSlider, {
      id: "sp-w-b",
      label: "Battery capacity",
      value: p.batt,
      min: 100,
      max: 10000,
      log: true,
      unit: "mAh",
      onChange: set('batt')
    }))));
  },
  view: function view(p, r) {
    var W = SP.wl,
      lora = p.tech === 'lora',
      cur = r.cur,
      maxR = Math.max.apply(Math, _toConsumableArray(r.ms.map(function (x) {
        return x.range;
      })));
    var xmax = clamp(Math.max(maxR * 2, p.d * 2, 50), 50, 50000),
      pts = [];
    for (var i = 0; i <= 60; i++) {
      var d = Math.pow(xmax, i / 60);
      pts.push([d, W.rssi(p, d) - p.shadow]);
    }
    var st = r.ok ? ['LINK UP: ' + cur.name, 'var(--green)'] : ['LINK DOWN: ' + cur.name, 'var(--red)'];
    return React.createElement(React.Fragment, null, React.createElement(Box, {
      title: "Link at the chosen distance",
      right: React.createElement("span", {
        className: "mono text-[12px]",
        style: {
          color: st[1]
        }
      }, st[0])
    }, React.createElement(RoGrid, null, React.createElement(Readout, {
      label: "Path loss",
      value: f1(r.pl, 1),
      unit: "dB",
      color: "c",
      big: true
    }), React.createElement(Readout, {
      label: "Received signal",
      value: f1(r.rssi, 1),
      unit: "dBm",
      color: "c",
      big: true
    }), React.createElement(Readout, {
      label: "After the fade margin",
      value: f1(r.eff, 1),
      unit: "dBm",
      color: r.ok ? 'g' : 'r',
      big: true
    }), React.createElement(Readout, {
      label: "Sensitivity of ".concat(cur.name),
      value: f1(cur.sens, 1),
      unit: "dBm",
      color: "c",
      big: true
    }), React.createElement(Readout, {
      label: "Margin",
      value: sgn(r.margin),
      unit: "dB",
      color: r.ok ? 'g' : 'r'
    }), React.createElement(Readout, {
      label: "Range of this mode",
      value: cur.range >= 1000 ? f1(cur.range / 1000, 2) + ' km' : f1(cur.range, 0) + ' m',
      color: "c"
    }), React.createElement(Readout, {
      label: "Best mode the link supports now",
      value: r.best >= 0 ? r.ms[r.best].name : 'none',
      color: r.best >= 0 ? 'g' : 'r'
    }), React.createElement(Readout, {
      label: "Data rate of this mode",
      value: cur.rate >= 1 ? f1(cur.rate, 1) + ' Mb/s' : f1(cur.rate * 1000, 1) + ' kb/s',
      color: "c"
    }))), lora && r.lora && React.createElement(Box, {
      title: "LoRa timing and battery"
    }, React.createElement(RoGrid, null, React.createElement(Readout, {
      label: "Time on air",
      value: SP.dur(r.lora.toa),
      color: "a",
      big: true
    }), React.createElement(Readout, {
      label: "Symbol time",
      value: f1(r.lora.Tsym * 1000, 2),
      unit: "ms",
      color: "c",
      big: true
    }), React.createElement(Readout, {
      label: "Bit rate",
      value: f1(r.lora.rb, 0),
      unit: "b/s",
      color: "c",
      big: true
    }), React.createElement(Readout, {
      label: "Battery life",
      value: r.life >= 1 ? f1(r.life, 1) + ' years' : f1(r.life * 12, 1) + ' months',
      color: r.life < 1 ? 'a' : 'g',
      big: true,
      hint: "Capacity / average current; ignores self-discharge"
    }), React.createElement(Readout, {
      label: "Minimum gap under the duty limit",
      value: SP.dur(r.minGap + r.lora.toa),
      color: "c"
    }), React.createElement(Readout, {
      label: "Most packets per day allowed",
      value: thou(r.perDay),
      color: "c"
    }), React.createElement(Readout, {
      label: "Average current",
      value: f1(r.iavg * 1000, 1),
      unit: "\xB5A",
      color: "c"
    }), React.createElement(Readout, {
      label: "Payload symbols",
      value: String(r.lora.np),
      color: "c"
    }))), React.createElement(Box, {
      title: "Received signal against distance"
    }, React.createElement(XYChart, {
      series: [{
        pts: pts,
        color: 'var(--green)',
        label: 'Received signal minus the fade margin (dBm)'
      }],
      xlog: true,
      xmin: 1,
      xmax: xmax,
      xlab: "Distance (m, log scale)",
      ylab: "Signal (dBm)",
      hlines: _toConsumableArray(r.ms.map(function (x, i) {
        return i === r.i ? {
          y: x.sens,
          label: cur.name + ' sensitivity',
          color: 'var(--amber)',
          dash: false,
          w: 1.6
        } : {
          y: x.sens,
          color: '#4a5560',
          dash: false,
          w: .8
        };
      })),
      vlines: [{
        x: cur.range,
        label: 'range of ' + cur.name
      }],
      marks: [{
        x: p.d,
        y: r.eff,
        label: 'you are here'
      }],
      aria: "Received signal against distance with the sensitivity of each mode"
    }), React.createElement(Note, null, "Thin grey lines are the sensitivity of the other modes. A mode works where the green curve stays above its line.")), React.createElement(Box, {
      title: "Mode ladder"
    }, React.createElement(MiniTable, {
      cols: ['Mode', 'Sensitivity (dBm)', 'Rate', 'Range'],
      hi: r.i,
      minW: 420,
      rows: r.ms.map(function (x) {
        return [x.name, f1(x.sens, 1), x.rate >= 1 ? f1(x.rate, 1) + ' Mb/s' : f1(x.rate * 1000, 1) + ' kb/s', x.range >= 1000 ? f1(x.range / 1000, 2) + ' km' : f1(x.range, 0) + ' m'];
      })
    }), React.createElement(Note, null, "A more efficient mode gives a higher rate but needs a stronger signal, so its range is shorter. The highlighted row is the selected receiver mode.")));
  }
};
export function PolarPattern(_ref198) {
  var r = _ref198.r,
    p = _ref198.p;
  var W = 560,
    H = 300,
    cx = 280,
    cy = 270,
    Rm = 236,
    rad = function rad(db) {
      return Rm * (Math.max(db, -40) + 40) / 40;
    };
  var P = function P(a, db) {
    var rr = rad(db);
    return [cx + rr * Math.sin(a * RAD), cy - rr * Math.cos(a * RAD)];
  };
  var d = 'M ' + r.th.map(function (a, i) {
    var q = P(a, r.db[i]);
    return q[0].toFixed(1) + ' ' + q[1].toFixed(1);
  }).join(' L ') + " L ".concat(cx, " ").concat(cy, " Z");
  var lobes = [];
  if (r.grating) {
    var guard = Math.max(2 * (r.hpbw || 10), 8);
    for (var i = 1; i < r.th.length - 1; i++) if (r.db[i] > r.db[i - 1] && r.db[i] >= r.db[i + 1] && r.db[i] > -3 && Math.abs(r.th[i] - r.peakAt) > guard) lobes.push(i);
  }
  var pk = P(r.peakAt, 0);
  return React.createElement("svg", {
    viewBox: "0 0 ".concat(W, " ").concat(H),
    role: "img",
    "aria-label": "Array pattern, main beam at ".concat(r.peakAt, " degrees"),
    style: SVGBOX
  }, [0, -10, -20, -30, -40].map(function (db) {
    return React.createElement("g", {
      key: db
    }, React.createElement("path", {
      d: "M ".concat(cx - rad(db), " ").concat(cy, " A ").concat(rad(db), " ").concat(rad(db), " 0 0 1 ").concat(cx + rad(db), " ").concat(cy),
      fill: "none",
      stroke: db === 0 ? '#3a434d' : '#1b2128'
    }), db < 0 && React.createElement("text", {
      x: cx + 4,
      y: cy - rad(db) + 11,
      fontSize: "9.5",
      fill: "var(--dim)",
      fontFamily: "var(--mono)"
    }, db, " dB"));
  }), [-90, -60, -30, 0, 30, 60, 90].map(function (a) {
    var q = P(a, 0);
    return React.createElement("g", {
      key: a
    }, React.createElement("line", {
      x1: cx,
      y1: cy,
      x2: q[0],
      y2: q[1],
      stroke: "#1b2128"
    }), React.createElement("text", {
      x: cx + (Rm + 14) * Math.sin(a * RAD),
      y: cy - (Rm + 12) * Math.cos(a * RAD) + 3,
      fontSize: "10",
      textAnchor: "middle",
      fill: "var(--dim)",
      fontFamily: "var(--mono)"
    }, a, "\xB0"));
  }), React.createElement("path", {
    d: d,
    fill: "rgba(79,209,232,.14)",
    stroke: "var(--cyan)",
    strokeWidth: "1.6",
    strokeLinejoin: "round"
  }), React.createElement("line", {
    x1: cx,
    y1: cy,
    x2: pk[0],
    y2: pk[1],
    stroke: "var(--green)",
    strokeWidth: "1.5"
  }), lobes.map(function (i) {
    var q = P(r.th[i], r.db[i]);
    return React.createElement("circle", {
      key: i,
      cx: q[0],
      cy: q[1],
      r: "5",
      fill: "var(--red)",
      stroke: "#000"
    });
  }), React.createElement("circle", {
    cx: cx,
    cy: cy,
    r: "3",
    fill: "#fff"
  }), lobes.length > 0 && React.createElement("text", {
    x: "12",
    y: "20",
    fontSize: "11",
    fill: "var(--red)",
    fontFamily: "var(--mono)"
  }, "red dots: grating lobes"));
}
export function MimoDiagram(_ref199) {
  var nt = _ref199.nt,
    nr = _ref199.nr,
    corr = _ref199.corr;
  var W = 420,
    H = 150,
    gap = function gap(n) {
      return n > 1 ? 110 / (n - 1) : 0;
    },
    ty = function ty(i) {
      return nt > 1 ? 20 + i * 110 / (nt - 1) : 75;
    },
    ry = function ry(j) {
      return nr > 1 ? 20 + j * 110 / (nr - 1) : 75;
    };
  var lines = [];
  for (var i = 0; i < nt; i++) for (var j = 0; j < nr; j++) lines.push([i, j]);
  return React.createElement("svg", {
    viewBox: "0 0 ".concat(W, " ").concat(H),
    role: "img",
    "aria-label": "".concat(nt, " transmit and ").concat(nr, " receive antennas"),
    style: _objectSpread(_objectSpread({}, SVGBOX), {}, {
      maxWidth: 420
    })
  }, lines.map(function (_ref200, k) {
    var _ref201 = _slicedToArray(_ref200, 2),
      i = _ref201[0],
      j = _ref201[1];
    return React.createElement("line", {
      key: k,
      x1: "90",
      y1: ty(i),
      x2: W - 90,
      y2: ry(j),
      stroke: corr > 0.6 ? 'var(--amber)' : 'var(--cyan)',
      strokeOpacity: corr > 0.6 ? .35 : .45,
      strokeWidth: "1"
    });
  }), Array.from({
    length: nt
  }, function (_, i) {
    return React.createElement("g", {
      key: 't' + i
    }, React.createElement("circle", {
      cx: "90",
      cy: ty(i),
      r: "6",
      fill: "#12261b",
      stroke: "var(--green)"
    }));
  }), Array.from({
    length: nr
  }, function (_, j) {
    return React.createElement("g", {
      key: 'r' + j
    }, React.createElement("circle", {
      cx: W - 90,
      cy: ry(j),
      r: "6",
      fill: "#0f2429",
      stroke: "var(--cyan)"
    }));
  }), React.createElement("text", {
    x: "90",
    y: H - 4,
    fontSize: "10.5",
    textAnchor: "middle",
    fill: "var(--dim)",
    fontFamily: "var(--sans)"
  }, nt, " transmit"), React.createElement("text", {
    x: W - 90,
    y: H - 4,
    fontSize: "10.5",
    textAnchor: "middle",
    fill: "var(--dim)",
    fontFamily: "var(--sans)"
  }, nr, " receive"));
}
SPEC_UI.mimo = {
  def: SP.mimo.DEF,
  scen: SP.mimo.SCEN,
  calc: function calc(p) {
    return SP.mimo.calc(p);
  },
  controls: function controls(p, set) {
    return React.createElement(React.Fragment, null, React.createElement(Box, {
      title: "What to study"
    }, React.createElement(Seg, {
      value: p.mode,
      options: [['bf', 'Phased array and beam'], ['mimo', 'MIMO capacity']],
      onChange: set('mode')
    })), p.mode === 'bf' ? React.createElement(Box, {
      title: "Linear array"
    }, React.createElement("div", {
      className: "grid gap-3 grid-cols-[minmax(0,1fr)]"
    }, React.createElement(LSlider, {
      id: "sp-m-n",
      label: "Elements",
      value: p.N,
      min: 2,
      max: 64,
      step: 1,
      onChange: set('N')
    }), React.createElement(LSlider, {
      id: "sp-m-d",
      label: "Element spacing",
      value: p.dl,
      min: 0.25,
      max: 1.5,
      step: 0.05,
      unit: "\u03BB",
      onChange: set('dl'),
      hint: "Half a wavelength (0.5) is the usual choice"
    }), React.createElement(LSlider, {
      id: "sp-m-s",
      label: "Steering angle from broadside",
      value: p.steer,
      min: -80,
      max: 80,
      step: 1,
      unit: "\xB0",
      onChange: set('steer')
    }), React.createElement(Seg, {
      label: "Amplitude taper",
      value: p.taper,
      options: [['uni', 'Uniform'], ['ham', 'Hamming'], ['cos', 'Cosine']],
      onChange: set('taper')
    }))) : React.createElement(Box, {
      title: "MIMO channel"
    }, React.createElement("div", {
      className: "grid gap-3 grid-cols-[minmax(0,1fr)]"
    }, React.createElement(LSlider, {
      id: "sp-m-nt",
      label: "Transmit antennas",
      value: p.nt,
      min: 1,
      max: 8,
      step: 1,
      onChange: set('nt')
    }), React.createElement(LSlider, {
      id: "sp-m-nr",
      label: "Receive antennas",
      value: p.nr,
      min: 1,
      max: 8,
      step: 1,
      onChange: set('nr')
    }), React.createElement(LSlider, {
      id: "sp-m-snr",
      label: "Average SNR per receive antenna",
      value: p.snr,
      min: -5,
      max: 35,
      step: 1,
      unit: "dB",
      onChange: set('snr')
    }), React.createElement(LSlider, {
      id: "sp-m-c",
      label: "Antenna correlation",
      value: p.corr,
      min: 0,
      max: 0.99,
      step: 0.01,
      onChange: set('corr'),
      hint: "0 = rich scattering, near 1 = one dominant path"
    }), React.createElement(LSlider, {
      id: "sp-m-bw",
      label: "Channel bandwidth",
      value: p.bwm,
      min: 1,
      max: 400,
      log: true,
      unit: "MHz",
      onChange: set('bwm')
    }))));
  },
  view: function view(p, r) {
    if (p.mode === 'bf') {
      var pts = r.th.map(function (a, i) {
        return [a, Math.max(r.db[i], -60)];
      });
      return React.createElement(React.Fragment, null, React.createElement(Box, {
        title: "Array pattern",
        right: React.createElement(Pill, {
          color: "var(--cyan)"
        }, "half-plane, dB")
      }, React.createElement(RoGrid, null, React.createElement(Readout, {
        label: "Array directivity",
        value: f1(r.D, 1),
        unit: "dBi",
        color: "c",
        big: true,
        hint: "Isotropic elements, over the whole sphere"
      }), React.createElement(Readout, {
        label: "Beamwidth (\u22123 dB)",
        value: Number.isFinite(r.hpbw) ? f1(r.hpbw, 1) : 'n/a',
        unit: "\xB0",
        color: "c",
        big: true
      }), React.createElement(Readout, {
        label: "Highest sidelobe",
        value: Number.isFinite(r.sll) ? f1(r.sll, 1) : 'n/a',
        unit: "dB",
        color: r.sll > -10 ? 'a' : 'g',
        big: true
      }), React.createElement(Readout, {
        label: "Main beam points to",
        value: f1(r.peakAt, 1),
        unit: "\xB0",
        color: "g",
        big: true
      }), React.createElement(Readout, {
        label: "Gain over one element",
        value: f1(10 * lgx(p.N), 1),
        unit: "dB",
        color: "c",
        hint: "10 log N for an ideal array"
      }), React.createElement(Readout, {
        label: "Grating-lobe check",
        value: r.grating ? 'FAILS' : 'passes',
        color: r.grating ? 'r' : 'g'
      })), React.createElement("div", {
        className: "mt-2 grid gap-3 grid-cols-[minmax(0,1fr)]"
      }, React.createElement(Scroll, {
        min: 460
      }, React.createElement(PolarPattern, {
        r: r,
        p: p
      })), React.createElement(XYChart, {
        series: [{
          pts: pts,
          color: 'var(--cyan)'
        }],
        xmin: -90,
        xmax: 90,
        ymin: -50,
        ymax: 0,
        xlab: "Angle from broadside (degrees)",
        ylab: "Pattern (dB)",
        hlines: [{
          y: -3,
          label: '−3 dB',
          color: 'var(--amber)'
        }],
        vlines: [{
          x: r.peakAt,
          label: 'beam'
        }],
        legend: false,
        aria: "Array pattern in dB against angle"
      })), React.createElement(Note, null, "Steering is done by a phase step between neighbouring elements. Doubling the elements adds 3 dB of gain and halves the beamwidth. Increase the spacing past the limit and a second, full-strength beam appears.")));
    }
    var colors = ['var(--dim)', 'var(--cyan)', 'var(--amber)', 'var(--green)'];
    var ser = r.curves.map(function (c, i) {
      return {
        pts: c.pts,
        color: c.cur ? 'var(--green)' : colors[i % 3],
        w: c.cur ? 3 : 1.6,
        label: "".concat(c.nt, "\xD7").concat(c.nr).concat(c.cur ? ' (selected)' : '')
      };
    });
    return React.createElement(React.Fragment, null, React.createElement(Box, {
      title: "MIMO capacity",
      right: React.createElement(Pill, {
        color: "var(--cyan)"
      }, "Rayleigh, SIMULATED")
    }, React.createElement(RoGrid, null, React.createElement(Readout, {
      label: "Capacity",
      value: f1(r.C, 2),
      unit: "b/s/Hz",
      color: "g",
      big: true
    }), React.createElement(Readout, {
      label: "Single antenna, same SNR",
      value: f1(r.Cs, 2),
      unit: "b/s/Hz",
      color: "c",
      big: true
    }), React.createElement(Readout, {
      label: "Gain over one antenna",
      value: f1(r.gain, 2) + '×',
      color: "g",
      big: true
    }), React.createElement(Readout, {
      label: "Spatial streams possible",
      value: String(r.m),
      color: "c",
      big: true
    }), React.createElement(Readout, {
      label: "Throughput bound at ".concat(p.bwm, " MHz"),
      value: f1(r.thr, 0),
      unit: "Mb/s",
      color: "g"
    }), React.createElement(Readout, {
      label: "Single-antenna bound",
      value: f1(r.thrS, 0),
      unit: "Mb/s",
      color: "c"
    })), React.createElement("div", {
      className: "mt-2"
    }, React.createElement(MimoDiagram, {
      nt: p.nt,
      nr: p.nr,
      corr: p.corr
    }))), React.createElement(Box, {
      title: "Capacity against SNR"
    }, React.createElement(XYChart, {
      series: ser,
      xmin: 0,
      xmax: 30,
      ymin: 0,
      xlab: "Average SNR per receive antenna (dB)",
      ylab: "Capacity (b/s/Hz)",
      vlines: [{
        x: p.snr,
        label: 'now'
      }],
      marks: [{
        x: p.snr,
        y: r.C
      }],
      aria: "MIMO capacity against SNR for several antenna configurations"
    }), React.createElement(Note, null, "Capacity grows roughly in proportion to the smaller antenna count, but only if the paths are different. Raise the correlation to see the advantage disappear. Each curve averages 120 random channels with a fixed seed.")));
  }
};
export var bwTxt = function bwTxt(b) {
  return b >= 1000 ? b / 1000 + ' Gb/s' : b + ' Mb/s';
};
export function IpGraph(_ref202) {
  var p = _ref202.p,
    r = _ref202.r,
    toggle = _ref202.toggle;
  var I = SP.ip,
    W = 760,
    H = 320,
    xy = I.NODES.map(function (n) {
      return [n[1] + 20, n[2] + 8];
    });
  var used = new Set();
  (r.row ? r.row.all : []).forEach(function (pa) {
    return pa.forEach(function (li) {
      return used.add(li);
    });
  });
  var col = function col(bw) {
      return bw >= 10000 ? '#4fd1e8' : bw >= 1000 ? '#6fcf97' : '#e6b450';
    },
    wd = function wd(bw) {
      return bw >= 10000 ? 4.5 : bw >= 1000 ? 3 : 1.8;
    };
  return React.createElement("svg", {
    viewBox: "0 0 ".concat(W, " ").concat(H),
    role: "img",
    "aria-label": "Network of seven routers; the selected route is highlighted",
    style: SVGBOX
  }, I.LINKS.map(function (l, i) {
    var a = xy[l[0]],
      b = xy[l[1]],
      down = p.down.includes(i),
      on = used.has(i),
      mx = (a[0] + b[0]) / 2,
      my = (a[1] + b[1]) / 2;
    return React.createElement("g", {
      key: i
    }, on && React.createElement("line", {
      x1: a[0],
      y1: a[1],
      x2: b[0],
      y2: b[1],
      stroke: "var(--green)",
      strokeWidth: wd(l[2]) + 7,
      opacity: ".35",
      strokeLinecap: "round"
    }), React.createElement("line", {
      x1: a[0],
      y1: a[1],
      x2: b[0],
      y2: b[1],
      stroke: down ? 'var(--red)' : col(l[2]),
      strokeWidth: down ? 2 : wd(l[2]),
      strokeDasharray: down ? '5 5' : undefined,
      opacity: down ? .8 : 1
    }), React.createElement("line", {
      x1: a[0],
      y1: a[1],
      x2: b[0],
      y2: b[1],
      stroke: "transparent",
      strokeWidth: "18",
      style: {
        cursor: 'pointer'
      },
      onClick: function onClick() {
        return toggle(i);
      }
    }, React.createElement("title", null, "".concat(I.NODES[l[0]][0], " to ").concat(I.NODES[l[1]][0], ", ").concat(bwTxt(l[2]), ". Click to ").concat(down ? 'restore' : 'fail', " this link."))), React.createElement("text", {
      x: mx,
      y: my - 6,
      fontSize: "10.5",
      textAnchor: "middle",
      fill: down ? 'var(--red)' : 'var(--ink)',
      fontFamily: "var(--mono)",
      style: HALO
    }, down ? 'DOWN' : bwTxt(l[2]) + ' · cost ' + I.cost(l[2], p.ref)));
  }), I.NODES.map(function (n, i) {
    var isS = i === p.src,
      isD = i === p.dst;
    return React.createElement("g", {
      key: i
    }, React.createElement("circle", {
      cx: xy[i][0],
      cy: xy[i][1],
      r: "19",
      fill: isS ? '#0f2429' : isD ? '#2b2410' : '#12171c',
      stroke: isS ? 'var(--cyan)' : isD ? 'var(--amber)' : '#667',
      strokeWidth: "2"
    }), React.createElement("text", {
      x: xy[i][0],
      y: xy[i][1] + 4,
      fontSize: "12",
      textAnchor: "middle",
      fill: "var(--ink)",
      fontFamily: "var(--mono)"
    }, n[0]));
  }), React.createElement("text", {
    x: "12",
    y: H - 10,
    fontSize: "10.5",
    fill: "var(--dim)",
    fontFamily: "var(--sans)"
  }, "Click a link to fail it. Blue 10 Gb/s, green 1 Gb/s, amber 100 Mb/s; the green glow is the chosen route."));
}
SPEC_UI.ip = {
  def: SP.ip.DEF,
  scen: SP.ip.SCEN,
  calc: function calc(p) {
    return SP.ip.calc(p);
  },
  tone: function tone(p, r) {
    return r.row ? 'am' : 'r';
  },
  controls: function controls(p, set, setP) {
    var I = SP.ip,
      nm = function nm(i) {
        return I.NODES[i][0];
      };
    return React.createElement(React.Fragment, null, React.createElement(Box, {
      title: "OSPF settings"
    }, React.createElement("div", {
      className: "grid gap-3 grid-cols-[minmax(0,1fr)]"
    }, React.createElement(LSelect, {
      id: "sp-i-ref",
      label: "Reference bandwidth (on every router)",
      value: p.ref,
      options: I.REF.map(function (x) {
        return [x[0], x[1]];
      }),
      onChange: set('ref'),
      hint: "cost = reference bandwidth / link bandwidth, at least 1"
    }), React.createElement(LSelect, {
      id: "sp-i-src",
      label: "Source router",
      value: p.src,
      options: I.NODES.map(function (n, i) {
        return [i, n[0]];
      }),
      onChange: set('src')
    }), React.createElement(LSelect, {
      id: "sp-i-dst",
      label: "Destination router",
      value: p.dst,
      options: I.NODES.map(function (n, i) {
        return [i, n[0]];
      }),
      onChange: set('dst')
    }))), React.createElement(Box, {
      title: "Links in service"
    }, React.createElement("div", {
      className: "grid gap-2 grid-cols-[minmax(0,1fr)]"
    }, I.LINKS.map(function (l, i) {
      return React.createElement(Check, {
        key: i,
        id: 'sp-i-l' + i,
        label: "".concat(nm(l[0]), " \u2013 ").concat(nm(l[1]), ", ").concat(bwTxt(l[2]), ", cost ").concat(I.cost(l[2], p.ref)),
        value: !p.down.includes(i),
        onChange: function onChange(v) {
          return setP(function (q) {
            return _objectSpread(_objectSpread({}, q), {}, {
              down: v ? q.down.filter(function (x) {
                return x !== i;
              }) : [].concat(_toConsumableArray(q.down), [i])
            });
          });
        }
      });
    }))));
  },
  view: function view(p, r, set, setP) {
    var I = SP.ip,
      toggle = function toggle(i) {
        return setP(function (q) {
          return _objectSpread(_objectSpread({}, q), {}, {
            down: q.down.includes(i) ? q.down.filter(function (x) {
              return x !== i;
            }) : [].concat(_toConsumableArray(q.down), [i])
          });
        });
      };
    var nodes = function nodes(path, s) {
      var a = [s];
      path.forEach(function (li) {
        var l = I.LINKS[li];
        a.push(l[0] === a[a.length - 1] ? l[1] : l[0]);
      });
      return a.map(function (i) {
        return I.NODES[i][0];
      }).join(' → ');
    };
    var row = r.row,
      bott = function bott(pa) {
        return Math.min.apply(Math, _toConsumableArray(pa.map(function (li) {
          return I.LINKS[li][2];
        })));
      };
    return React.createElement(React.Fragment, null, React.createElement(Box, {
      title: "Shortest-path route",
      right: React.createElement("span", {
        className: "mono text-[12px]",
        style: {
          color: row ? 'var(--green)' : 'var(--red)'
        }
      }, row ? 'ROUTE FOUND' : 'NO ROUTE')
    }, React.createElement(Scroll, {
      min: 560
    }, React.createElement(IpGraph, {
      p: p,
      r: r,
      toggle: toggle
    })), React.createElement("div", {
      className: "mt-2"
    }, React.createElement(RoGrid, null, React.createElement(Readout, {
      label: "Path cost",
      value: row ? String(row.cost) : '-',
      color: "c",
      big: true
    }), React.createElement(Readout, {
      label: "Hops",
      value: row ? String(row.links.length) : '-',
      color: "c",
      big: true
    }), React.createElement(Readout, {
      label: "Equal-cost paths",
      value: row ? String(row.ecmp) : '-',
      color: row && row.ecmp > 1 ? 'a' : 'c',
      big: true
    }), React.createElement(Readout, {
      label: "Bottleneck of the chosen route",
      value: row ? bwTxt(r.bw) : '-',
      color: row && r.bw < r.bestBw.bw ? 'a' : 'g',
      big: true
    }), React.createElement(Readout, {
      label: "Best bottleneck available",
      value: row ? bwTxt(r.bestBw.bw) : '-',
      color: "c"
    }), React.createElement(Readout, {
      label: "Reference bandwidth",
      value: bwTxt(p.ref),
      color: "c"
    }))), row && React.createElement("div", {
      className: "mt-2 grid gap-1"
    }, row.all.map(function (pa, i) {
      return React.createElement("div", {
        key: i,
        className: "inset px-3 py-1.5 mono text-[12.5px] min-w-0",
        style: {
          wordBreak: 'break-word'
        }
      }, row.ecmp > 1 ? 'Path ' + (i + 1) + ': ' : 'Route: ', nodes(pa, p.src), " ", React.createElement("span", {
        className: "d"
      }, "(bottleneck ", bwTxt(bott(pa)), ")"));
    }))), React.createElement(Box, {
      title: "Routing table of ".concat(I.NODES[p.src][0], " (all destinations)")
    }, React.createElement(MiniTable, {
      cols: ['To', 'Cost', 'Route', 'Equal paths'],
      minW: 460,
      hi: r.rows.findIndex(function (x) {
        return x.t === p.dst;
      }),
      rows: r.rows.map(function (x) {
        return [I.NODES[x.t][0], x.cost === Infinity ? 'unreachable' : String(x.cost), x.path ? x.path.map(function (i) {
          return I.NODES[i][0];
        }).join(' → ') : '-', String(x.ecmp)];
      })
    }), React.createElement(Note, null, "OSPF does not know the speed of a link, only the cost it was given. If the reference bandwidth is lower than the fastest links, they all cost 1 and OSPF simply counts hops.")));
  }
};
SPEC_UI.opt = {
  def: SP.opt.DEF,
  scen: SP.opt.SCEN,
  calc: function calc(p) {
    return SP.opt.calc(p);
  },
  tone: function tone(p, r) {
    return (p.mode === 'pon' ? r.mar < 0 : r.o < r.req) ? 'r' : 'am';
  },
  controls: function controls(p, set, setP) {
    var O = SP.opt,
      sl = function sl(n) {
        return [n, n === 1 ? 'none' : '1:' + n + ' (' + O.splitIL(n).toFixed(1) + ' dB)'];
      };
    return React.createElement(React.Fragment, null, React.createElement(Box, {
      title: "What to study"
    }, React.createElement(Seg, {
      value: p.mode,
      options: [['pon', 'GPON access network'], ['dwdm', 'DWDM long haul']],
      onChange: set('mode')
    })), p.mode === 'pon' ? React.createElement(React.Fragment, null, React.createElement(Box, {
      title: "Optical distribution network"
    }, React.createElement("div", {
      className: "grid gap-3 grid-cols-[minmax(0,1fr)]"
    }, React.createElement(LSelect, {
      id: "sp-o-cls",
      label: "Optics class",
      value: p.cls,
      options: O.CLS.map(function (c) {
        return [c[0], c[1]];
      }),
      onChange: set('cls')
    }), React.createElement(LSelect, {
      id: "sp-o-s1",
      label: "First splitter",
      value: p.s1,
      options: [1, 2, 4, 8].map(sl),
      onChange: set('s1')
    }), React.createElement(LSelect, {
      id: "sp-o-s2",
      label: "Second splitter",
      value: p.s2,
      options: [1, 2, 4, 8, 16, 32, 64].map(sl),
      onChange: set('s2')
    }), React.createElement(LSlider, {
      id: "sp-o-km",
      label: "Feeder and drop fiber length",
      value: p.km,
      min: 0.1,
      max: 30,
      log: true,
      unit: "km",
      onChange: set('km')
    }), React.createElement(LSlider, {
      id: "sp-o-nc",
      label: "Connector pairs",
      value: p.nconn,
      min: 0,
      max: 20,
      step: 1,
      onChange: set('nconn'),
      hint: "0.5 dB each"
    }), React.createElement(LSlider, {
      id: "sp-o-ns",
      label: "Splices",
      value: p.nspl,
      min: 0,
      max: 30,
      step: 1,
      onChange: set('nspl'),
      hint: "0.1 dB each"
    }), React.createElement(LSlider, {
      id: "sp-o-au",
      label: "Attenuation at 1310 nm (upstream)",
      value: p.aUp,
      min: 0.2,
      max: 0.6,
      step: 0.01,
      unit: "dB/km",
      onChange: set('aUp')
    }), React.createElement(LSlider, {
      id: "sp-o-ad",
      label: "Attenuation at 1490 nm (downstream)",
      value: p.aDn,
      min: 0.15,
      max: 0.5,
      step: 0.01,
      unit: "dB/km",
      onChange: set('aDn')
    }), React.createElement(LSlider, {
      id: "sp-o-dm",
      label: "Design margin",
      value: p.dm,
      min: 0,
      max: 6,
      step: 0.5,
      unit: "dB",
      onChange: set('dm')
    })))) : React.createElement(Box, {
      title: "DWDM line system"
    }, React.createElement("div", {
      className: "grid gap-3 grid-cols-[minmax(0,1fr)]"
    }, React.createElement(LSelect, {
      id: "sp-o-f",
      label: "Transponder",
      value: p.fmt,
      options: O.FMT.map(function (f) {
        return [f[0], f[1] + ' (needs ' + f[2] + ' dB OSNR)'];
      }),
      onChange: set('fmt')
    }), React.createElement(LSlider, {
      id: "sp-o-ch",
      label: "Channels",
      value: p.ch,
      min: 1,
      max: 96,
      step: 1,
      onChange: set('ch')
    }), React.createElement(LSlider, {
      id: "sp-o-pt",
      label: "Total launch power",
      value: p.ptot,
      min: 10,
      max: 25,
      step: 0.5,
      unit: "dBm",
      onChange: set('ptot')
    }), React.createElement(LSlider, {
      id: "sp-o-sp",
      label: "Span length",
      value: p.span,
      min: 20,
      max: 150,
      step: 5,
      unit: "km",
      onChange: set('span')
    }), React.createElement(LSlider, {
      id: "sp-o-as",
      label: "Fiber attenuation",
      value: p.aSp,
      min: 0.15,
      max: 0.3,
      step: 0.01,
      unit: "dB/km",
      onChange: set('aSp')
    }), React.createElement(LSlider, {
      id: "sp-o-ls",
      label: "Extra loss per span (connectors, splices)",
      value: p.lSp,
      min: 0,
      max: 6,
      step: 0.5,
      unit: "dB",
      onChange: set('lSp')
    }), React.createElement(LSlider, {
      id: "sp-o-nf",
      label: "Amplifier noise figure",
      value: p.nf,
      min: 4,
      max: 8,
      step: 0.5,
      unit: "dB",
      onChange: set('nf')
    }), React.createElement(LSlider, {
      id: "sp-o-m",
      label: "Amplified spans",
      value: p.M,
      min: 1,
      max: 60,
      step: 1,
      onChange: set('M')
    }), React.createElement(LSlider, {
      id: "sp-o-dmo",
      label: "OSNR design margin",
      value: p.dmo,
      min: 0,
      max: 6,
      step: 0.5,
      unit: "dB",
      onChange: set('dmo')
    }))));
  },
  view: function view(p, r) {
    if (p.mode === 'pon') {
      var O = SP.opt,
        a = Math.max(p.aUp, p.aDn),
        lim = r.cl[3],
        _ok = r.mar >= 0;
      var _pts = [];
      for (var k = 0; k <= 25; k += 0.5) _pts.push([k, a * k + r.fixed]);
      return React.createElement(React.Fragment, null, React.createElement(Box, {
        title: "Optical distribution network (ODN)",
        right: React.createElement("span", {
          className: "mono text-[12px]",
          style: {
            color: _ok ? 'var(--green)' : 'var(--red)'
          }
        }, _ok ? 'BUDGET MET' : 'BUDGET SHORT')
      }, React.createElement(RoGrid, null, React.createElement(Readout, {
        label: "Worst-case ODN loss",
        value: f1(r.worst, 1),
        unit: "dB",
        color: _ok ? 'g' : 'r',
        big: true,
        hint: "Larger of the upstream and downstream losses"
      }), React.createElement(Readout, {
        label: "Margin to the ".concat(r.cl[0], " limit"),
        value: sgn(r.mar),
        unit: "dB",
        color: _ok ? 'g' : 'r',
        big: true,
        hint: "Limit minus loss minus design margin"
      }), React.createElement(Readout, {
        label: "Customers on this PON",
        value: '1:' + r.N,
        color: "c",
        big: true
      }), React.createElement(Readout, {
        label: "Average downstream share",
        value: f1(r.share, 1),
        unit: "Mb/s",
        color: "c",
        big: true,
        hint: "2.488 Gb/s divided by the customers, if all are busy"
      }), React.createElement(Readout, {
        label: "Upstream / downstream loss",
        value: f1(r.lUp, 1) + ' / ' + f1(r.lDn, 1),
        unit: "dB",
        color: "c"
      }), React.createElement(Readout, {
        label: "Splitter loss",
        value: f1(r.sp, 1),
        unit: "dB",
        color: "c"
      }), React.createElement(Readout, {
        label: "Longest feeder that fits",
        value: f1(r.maxKm, 1),
        unit: "km",
        color: "c"
      }), React.createElement(Readout, {
        label: "Largest split that fits",
        value: r.maxN ? '1:' + r.maxN : 'none',
        color: r.maxN ? 'c' : 'r'
      })), React.createElement("div", {
        className: "mt-3"
      }, React.createElement(Waterfall, {
        w: 560,
        h: 270,
        base: 0,
        ylab: "Accumulated loss (dB)",
        aria: "Accumulated optical loss against the class limits",
        steps: [{
          label: 'Fiber',
          kind: 'd',
          v: a * p.km,
          color: '#8c3b34'
        }, {
          label: 'Connectors',
          kind: 'd',
          v: p.nconn * 0.5,
          color: '#8c3b34'
        }, {
          label: 'Splices',
          kind: 'd',
          v: p.nspl * 0.1,
          color: '#8c3b34'
        }, {
          label: 'Splitters',
          kind: 'd',
          v: r.sp,
          color: '#8c3b34'
        }, {
          label: 'ODN loss',
          kind: 'tot',
          color: _ok ? '#1f7a4d' : '#8c3b34'
        }, {
          label: 'Margin',
          kind: 'd',
          v: p.dm,
          color: '#7a6a2a'
        }, {
          label: 'Needed',
          kind: 'tot',
          color: '#2f6f8a'
        }],
        lines: [{
          y: lim,
          label: "".concat(r.cl[0], " limit ").concat(lim, " dB"),
          color: 'var(--red)',
          right: true
        }, {
          y: r.cl[2],
          label: "class minimum ".concat(r.cl[2], " dB"),
          color: 'var(--amber)',
          dash: true
        }]
      })), React.createElement(Note, null, "The needed loss (ODN loss plus design margin) must stay below the red line. Below the amber line the ONU receiver could overload, so a short line may need an attenuator.")), React.createElement(Box, {
        title: "ODN loss against fiber length"
      }, React.createElement(XYChart, {
        series: [{
          pts: _pts,
          color: 'var(--green)',
          label: 'ODN loss for this splitter and component count (dB)'
        }],
        xmin: 0,
        xmax: 25,
        xlab: "Fiber length (km)",
        ylab: "Loss (dB)",
        hlines: [{
          y: lim,
          label: 'class limit',
          color: 'var(--red)'
        }, {
          y: lim - p.dm,
          label: 'limit minus design margin',
          color: 'var(--amber)'
        }],
        vlines: [{
          x: p.km,
          label: 'now'
        }],
        marks: [{
          x: p.km,
          y: r.worst
        }],
        aria: "ODN loss against fiber length"
      })));
    }
    var ok = r.o >= r.req,
      pts = r.curve;
    return React.createElement(React.Fragment, null, React.createElement(Box, {
      title: "DWDM line",
      right: React.createElement("span", {
        className: "mono text-[12px]",
        style: {
          color: ok ? 'var(--green)' : 'var(--red)'
        }
      }, ok ? 'OSNR SUFFICIENT' : 'OSNR TOO LOW')
    }, React.createElement(RoGrid, null, React.createElement(Readout, {
      label: "OSNR at the end of the line",
      value: f1(r.o, 1),
      unit: "dB",
      color: ok ? 'g' : 'r',
      big: true,
      hint: "In 0.1 nm"
    }), React.createElement(Readout, {
      label: "OSNR required (with margin)",
      value: f1(r.req, 1),
      unit: "dB",
      color: "c",
      big: true
    }), React.createElement(Readout, {
      label: "Margin",
      value: sgn(r.o - r.req),
      unit: "dB",
      color: ok ? 'g' : 'r',
      big: true
    }), React.createElement(Readout, {
      label: "Capacity of the fiber",
      value: f1(r.cap, 1),
      unit: "Tb/s",
      color: "c",
      big: true
    }), React.createElement(Readout, {
      label: "Power per channel",
      value: f1(r.Pch, 1),
      unit: "dBm",
      color: r.Pch > 4 ? 'a' : 'c'
    }), React.createElement(Readout, {
      label: "Loss of one span",
      value: f1(r.Lsp, 1),
      unit: "dB",
      color: "c"
    }), React.createElement(Readout, {
      label: "Spans the OSNR allows",
      value: String(r.maxM),
      color: p.M <= r.maxM ? 'g' : 'r'
    }), React.createElement(Readout, {
      label: "Reach: now / at most",
      value: thou(r.reach) + ' / ' + thou(r.maxReach),
      unit: "km",
      color: "c"
    }))), React.createElement(Box, {
      title: "OSNR against number of spans"
    }, React.createElement(XYChart, {
      series: [{
        pts: pts,
        color: 'var(--green)',
        label: 'OSNR (dB)'
      }],
      xmin: 1,
      xmax: 60,
      xlab: "Amplified spans in the line",
      ylab: "OSNR (dB)",
      hlines: [{
        y: r.req,
        label: 'required by the transponder',
        color: 'var(--red)'
      }],
      vlines: [{
        x: p.M,
        label: 'now'
      }, {
        x: Math.min(r.maxM, 60),
        label: 'limit',
        color: 'var(--amber)'
      }],
      marks: [{
        x: p.M,
        y: r.o
      }],
      aria: "OSNR against number of spans"
    }), React.createElement(Note, null, "Each amplifier adds noise, so the OSNR falls by 3 dB each time the number of spans doubles. Higher-order modulation needs a higher OSNR and therefore reaches fewer spans.")));
  }
};
export function HfPath(_ref203) {
  var p = _ref203.p,
    r = _ref203.r;
  var W = 760,
    Re = REKM,
    PSI = p.D / Re,
    Rd = Math.min(60000, 640 / (2 * Math.sin(Math.min(PSI, 3) / 2))),
    hd = 30 + 0.2 * p.h,
    cy0 = 34 + Rd + hd,
    sag = Rd * (1 - Math.cos(PSI / 2)),
    H = Math.ceil(34 + hd + sag + 100),
    ext = 36 / Rd;
  var pt = function pt(phi, rr) {
    return [W / 2 + rr * Math.sin(phi), cy0 - rr * Math.cos(phi)];
  };
  var ph = function ph(k) {
      return -PSI / 2 + k * PSI / r.n;
    },
    g = function g(k) {
      return pt(ph(k), Rd);
    },
    mid = function mid(k) {
      return pt(ph(k) + PSI / r.n / 2, Rd + hd);
    };
  var a0 = pt(-PSI / 2, Rd),
    a1 = pt(PSI / 2, Rd),
    l0 = pt(-PSI / 2 - ext, Rd + hd),
    l1 = pt(PSI / 2 + ext, Rd + hd);
  var col = r.ok ? 'var(--green)' : r.pen ? 'var(--red)' : 'var(--amber)';
  var rays = null;
  if (r.ok) {
    var path = [];
    for (var k = 0; k < r.n; k++) {
      var a = g(k),
        m = mid(k),
        b = g(k + 1);
      path.push(React.createElement("polyline", {
        key: k,
        points: "".concat(a[0], ",").concat(a[1], " ").concat(m[0], ",").concat(m[1], " ").concat(b[0], ",").concat(b[1]),
        fill: "none",
        stroke: col,
        strokeWidth: "2.2"
      }));
    }
    rays = path;
  } else {
    var _a2 = g(0),
      e = pt(ph(0) + PSI / r.n * 0.42, Rd + hd + 78);
    rays = React.createElement("line", {
      x1: _a2[0],
      y1: _a2[1],
      x2: e[0],
      y2: e[1],
      stroke: col,
      strokeWidth: "2.2",
      strokeDasharray: "7 5"
    });
  }
  var sk = Math.min(r.skip, p.D) / Re,
    s1 = pt(-PSI / 2 + sk, Rd);
  return React.createElement("svg", {
    viewBox: "0 0 ".concat(W, " ").concat(H),
    role: "img",
    "aria-label": "Sketch of a skywave path reflected by the ionosphere",
    style: SVGBOX
  }, React.createElement("path", {
    d: "M ".concat(l0[0], " ").concat(l0[1], " A ").concat(Rd + hd, " ").concat(Rd + hd, " 0 0 1 ").concat(l1[0], " ").concat(l1[1]),
    fill: "none",
    stroke: "#b48ead",
    strokeWidth: "9",
    opacity: ".28"
  }), React.createElement("path", {
    d: "M ".concat(l0[0], " ").concat(l0[1], " A ").concat(Rd + hd, " ").concat(Rd + hd, " 0 0 1 ").concat(l1[0], " ").concat(l1[1]),
    fill: "none",
    stroke: "#b48ead",
    strokeDasharray: "5 4"
  }), React.createElement("path", {
    d: "M ".concat(a0[0], " ").concat(a0[1], " A ").concat(Rd, " ").concat(Rd, " 0 0 1 ").concat(a1[0], " ").concat(a1[1]),
    fill: "none",
    stroke: "#6b7782",
    strokeWidth: "3"
  }), r.inSkip && r.skip > 0 && React.createElement("path", {
    d: "M ".concat(a0[0], " ").concat(a0[1], " A ").concat(Rd, " ").concat(Rd, " 0 0 1 ").concat(s1[0], " ").concat(s1[1]),
    fill: "none",
    stroke: "var(--red)",
    strokeWidth: "6",
    opacity: ".8"
  }), rays, React.createElement("circle", {
    cx: a0[0],
    cy: a0[1],
    r: "5",
    fill: "#fff",
    stroke: "#000"
  }), React.createElement("text", {
    x: a0[0],
    y: a0[1] + 20,
    fontSize: "11",
    textAnchor: "middle",
    fill: "var(--ink)",
    fontFamily: "var(--mono)"
  }, "TX"), React.createElement("circle", {
    cx: a1[0],
    cy: a1[1],
    r: "5",
    fill: "#fff",
    stroke: "#000"
  }), React.createElement("text", {
    x: a1[0],
    y: a1[1] + 20,
    fontSize: "11",
    textAnchor: "middle",
    fill: "var(--ink)",
    fontFamily: "var(--mono)"
  }, "RX"), React.createElement("text", {
    x: W / 2,
    y: 22,
    fontSize: "11",
    textAnchor: "middle",
    fill: "#b48ead",
    fontFamily: "var(--mono)"
  }, "ionospheric layer at ", p.h, " km, critical frequency ", p.fo, " MHz"), React.createElement("text", {
    x: W / 2,
    y: H - 30,
    fontSize: "11",
    textAnchor: "middle",
    fill: "var(--ink)",
    fontFamily: "var(--mono)"
  }, r.n, " hop", r.n > 1 ? 's' : '', " of ", thou(r.dh), " km \xB7 take-off angle ", f1(r.beta, 1), "\xB0 \xB7 incidence ", f1(r.theta, 1), "\xB0"), React.createElement("text", {
    x: W / 2,
    y: H - 10,
    fontSize: "10",
    textAnchor: "middle",
    fill: "var(--dim)",
    fontFamily: "var(--sans)"
  }, "Schematic: layer height and bending are exaggerated for clarity. ", r.inSkip ? 'Red shows the skip zone.' : ''));
}
SPEC_UI.hf = {
  def: SP.hf.DEF,
  scen: SP.hf.SCEN,
  calc: function calc(p) {
    return SP.hf.calc(p);
  },
  tone: function tone(p, r) {
    return r.ok ? 'am' : 'r';
  },
  controls: function controls(p, set, setP) {
    var H = SP.hf;
    return React.createElement(React.Fragment, null, React.createElement(Box, {
      title: "Ionosphere"
    }, React.createElement("div", {
      className: "grid gap-3 grid-cols-[minmax(0,1fr)]"
    }, React.createElement(LSelect, {
      id: "sp-h-ly",
      label: "Layer preset",
      value: p.layer,
      options: [].concat(_toConsumableArray(H.LAYER.map(function (l) {
        return [l[0], l[1]];
      })), [['CUS', 'Custom']]),
      onChange: function onChange(v) {
        var l = H.LAYER.find(function (x) {
          return x[0] === v;
        });
        setP(function (q) {
          return _objectSpread(_objectSpread({}, q), {}, {
            layer: v,
            h: l ? l[2] : q.h,
            fo: l ? l[3] : q.fo
          });
        });
      }
    }), React.createElement(LSlider, {
      id: "sp-h-h",
      label: "Layer height",
      value: p.h,
      min: 80,
      max: 450,
      step: 5,
      unit: "km",
      onChange: function onChange(v) {
        return setP(function (q) {
          return _objectSpread(_objectSpread({}, q), {}, {
            h: v,
            layer: 'CUS'
          });
        });
      }
    }), React.createElement(LSlider, {
      id: "sp-h-fo",
      label: "Critical frequency (foF2)",
      value: p.fo,
      min: 1,
      max: 15,
      step: 0.1,
      unit: "MHz",
      onChange: function onChange(v) {
        return setP(function (q) {
          return _objectSpread(_objectSpread({}, q), {}, {
            fo: v,
            layer: 'CUS'
          });
        });
      },
      hint: "About 3 MHz on a winter night, 10 MHz or more at noon near solar maximum"
    }))), React.createElement(Box, {
      title: "Path and frequency"
    }, React.createElement("div", {
      className: "grid gap-3 grid-cols-[minmax(0,1fr)]"
    }, React.createElement(LSlider, {
      id: "sp-h-d",
      label: "Ground distance",
      value: p.D,
      min: 100,
      max: 12000,
      log: true,
      unit: "km",
      onChange: set('D')
    }), React.createElement(LSlider, {
      id: "sp-h-f",
      label: "Operating frequency",
      value: p.f,
      min: 2,
      max: 30,
      step: 0.1,
      unit: "MHz",
      onChange: set('f')
    }))));
  },
  view: function view(p, r) {
    var st = r.ok ? ['PATH OPEN', 'var(--green)'] : r.pen ? ['ABOVE THE MUF AT ANY DISTANCE', 'var(--red)'] : ['INSIDE THE SKIP ZONE', 'var(--amber)'];
    return React.createElement(React.Fragment, null, React.createElement(Box, {
      title: "Skywave path",
      right: React.createElement("span", {
        className: "mono text-[12px]",
        style: {
          color: st[1]
        }
      }, st[0])
    }, React.createElement(Scroll, {
      min: 560
    }, React.createElement(HfPath, {
      p: p,
      r: r
    })), React.createElement("div", {
      className: "mt-2"
    }, React.createElement(RoGrid, null, React.createElement(Readout, {
      label: "MUF for this hop",
      value: f1(r.muf, 1),
      unit: "MHz",
      color: "c",
      big: true
    }), React.createElement(Readout, {
      label: "Optimum frequency (0.85 MUF)",
      value: f1(r.fot, 1),
      unit: "MHz",
      color: "g",
      big: true
    }), React.createElement(Readout, {
      label: "Operating frequency",
      value: f1(p.f, 1),
      unit: "MHz",
      color: r.ok ? 'g' : 'r',
      big: true
    }), React.createElement(Readout, {
      label: "Skip distance at this frequency",
      value: r.skip > 0 ? thou(r.skip) : 'none',
      unit: r.skip > 0 ? 'km' : '',
      color: r.inSkip ? 'r' : 'c',
      big: true
    }), React.createElement(Readout, {
      label: "Hops and hop length",
      value: r.n + ' × ' + thou(r.dh),
      unit: "km",
      color: "c"
    }), React.createElement(Readout, {
      label: "Longest single hop",
      value: thou(r.Dmax),
      unit: "km",
      color: "c"
    }), React.createElement(Readout, {
      label: "Take-off angle",
      value: f1(r.beta, 1),
      unit: "\xB0",
      color: "c"
    }), React.createElement(Readout, {
      label: "Angle of incidence",
      value: f1(r.theta, 1),
      unit: "\xB0",
      color: "c"
    })))), React.createElement(Box, {
      title: "Maximum usable frequency against hop length"
    }, React.createElement(XYChart, {
      series: [{
        pts: r.curve,
        color: 'var(--cyan)',
        label: 'MUF for one hop of this length (MHz)'
      }],
      xmin: 0,
      xmax: Math.ceil(r.Dmax / 500) * 500,
      ymin: 0,
      xlab: "Hop length (km)",
      ylab: "Frequency (MHz)",
      hlines: [{
        y: p.f,
        label: "operating frequency ".concat(p.f, " MHz"),
        color: 'var(--amber)'
      }, {
        y: p.fo,
        label: "critical frequency ".concat(p.fo, " MHz"),
        color: 'var(--dim)'
      }],
      vlines: [{
        x: r.dh,
        label: 'this hop'
      }].concat(_toConsumableArray(r.skip > 0 && r.skip <= r.Dmax ? [{
        x: r.skip,
        label: 'skip distance',
        color: 'var(--red)'
      }] : [])),
      marks: [{
        x: r.dh,
        y: r.muf
      }],
      aria: "Maximum usable frequency against hop length"
    }), React.createElement(Note, null, "A frequency is returned to earth at the hop lengths where the cyan curve is above it. The curve rises with distance (secant law), which is why a frequency can fail at 300 km and work at 2 000 km.")));
  }
};
SPEC_UI.vhf = {
  def: SP.vhf.DEF,
  scen: SP.vhf.SCEN,
  calc: function calc(p) {
    return SP.vhf.calc(p);
  },
  tone: function tone(p, r) {
    return r.mar < 0 ? 'r' : 'am';
  },
  controls: function controls(p, set, setP) {
    var V = SP.vhf;
    return React.createElement(React.Fragment, null, React.createElement(Box, {
      title: "Service preset"
    }, React.createElement(LSelect, {
      id: "sp-v-svc",
      label: "Load typical values for\u2026",
      value: "cus",
      options: [['cus', 'Choose a service']].concat(_toConsumableArray(V.SVC.map(function (s) {
        return [s[0], s[1]];
      }))),
      onChange: function onChange(v) {
        var s = V.SVC.find(function (x) {
          return x[0] === v;
        });
        if (s) setP(function (q) {
          return _objectSpread(_objectSpread({}, q), {}, {
            f: s[2],
            ptx: s[3],
            gt: s[4],
            h1: s[5],
            h2: s[6]
          });
        });
      },
      hint: "Sets frequency, power and the two antenna heights"
    })), React.createElement(Box, {
      title: "Radio equipment"
    }, React.createElement("div", {
      className: "grid gap-3 grid-cols-[minmax(0,1fr)]"
    }, React.createElement(LSlider, {
      id: "sp-v-f",
      label: "Frequency",
      value: p.f,
      min: 30,
      max: 1000,
      log: true,
      unit: "MHz",
      onChange: set('f')
    }), React.createElement(LSlider, {
      id: "sp-v-p",
      label: "Transmit power",
      value: p.ptx,
      min: 0.1,
      max: 100,
      log: true,
      unit: "W",
      onChange: set('ptx')
    }), React.createElement(LSlider, {
      id: "sp-v-gt",
      label: "Transmit antenna gain",
      value: p.gt,
      min: -3,
      max: 15,
      step: 0.5,
      unit: "dBi",
      onChange: set('gt')
    }), React.createElement(LSlider, {
      id: "sp-v-gr",
      label: "Receive antenna gain",
      value: p.gr,
      min: -3,
      max: 15,
      step: 0.5,
      unit: "dBi",
      onChange: set('gr')
    }), React.createElement(LSlider, {
      id: "sp-v-l",
      label: "Feeder and other losses",
      value: p.loss,
      min: 0,
      max: 6,
      step: 0.5,
      unit: "dB",
      onChange: set('loss')
    }), React.createElement(LSlider, {
      id: "sp-v-s",
      label: "Receiver sensitivity",
      value: p.sens,
      min: -125,
      max: -85,
      step: 1,
      unit: "dBm",
      onChange: set('sens')
    }), React.createElement(LSlider, {
      id: "sp-v-m",
      label: "Fade margin",
      value: p.margin,
      min: 0,
      max: 25,
      step: 1,
      unit: "dB",
      onChange: set('margin')
    }))), React.createElement(Box, {
      title: "Path"
    }, React.createElement("div", {
      className: "grid gap-3 grid-cols-[minmax(0,1fr)]"
    }, React.createElement(LSlider, {
      id: "sp-v-h1",
      label: "Transmit antenna height",
      value: p.h1,
      min: 0.5,
      max: 12000,
      log: true,
      unit: "m",
      onChange: set('h1')
    }), React.createElement(LSlider, {
      id: "sp-v-h2",
      label: "Receive antenna height",
      value: p.h2,
      min: 0.5,
      max: 12000,
      log: true,
      unit: "m",
      onChange: set('h2')
    }), React.createElement(LSelect, {
      id: "sp-v-k",
      label: "Atmosphere (earth-radius factor k)",
      value: p.k,
      options: [[1.333, 'Standard, k = 4/3'], [1, 'No bending, k = 1'], [0.667, 'Sub-refraction, k = 2/3']],
      onChange: set('k')
    }), React.createElement(LSlider, {
      id: "sp-v-c",
      label: "Clutter allowance (buildings, trees)",
      value: p.clutter,
      min: 0,
      max: 40,
      step: 1,
      unit: "dB",
      onChange: set('clutter')
    }), React.createElement(LSlider, {
      id: "sp-v-d",
      label: "Distance to test",
      value: p.d,
      min: 0.5,
      max: 500,
      log: true,
      unit: "km",
      onChange: set('d')
    }))));
  },
  view: function view(p, r) {
    var V = SP.vhf,
      xmax = clamp(Math.max(r.hz * 2, Math.min(r.rl * 1.5, 3000), p.d * 1.5, 5), 5, 5000),
      pts = [],
      fs = [];
    for (var i = 0; i <= 60; i++) {
      var d = 0.1 * Math.pow(xmax / 0.1, i / 60);
      pts.push([d, r.eirp + p.gr - V.pl(p, d)]);
      fs.push([d, r.eirp + p.gr - V.fsOnly(p, d)]);
    }
    var beyond = p.d > r.hz,
      ok = r.mar >= 0 && !beyond;
    return React.createElement(React.Fragment, null, React.createElement(Box, {
      title: "Coverage",
      right: React.createElement("span", {
        className: "mono text-[12px]",
        style: {
          color: ok ? 'var(--green)' : 'var(--red)'
        }
      }, beyond ? 'BEYOND THE HORIZON' : ok ? 'LINK UP AT ' + p.d + ' km' : 'LINK DOWN AT ' + p.d + ' km')
    }, React.createElement(RoGrid, null, React.createElement(Readout, {
      label: "Service range",
      value: f1(r.rng, 1),
      unit: "km",
      color: "g",
      big: true
    }), React.createElement(Readout, {
      label: "Limited by",
      value: r.lim.startsWith('the') ? 'radio horizon' : 'power / sensitivity',
      color: r.lim.startsWith('the') ? 'a' : 'c',
      big: true
    }), React.createElement(Readout, {
      label: "Radio horizon",
      value: f1(r.hz, 1),
      unit: "km",
      color: "c",
      big: true
    }), React.createElement(Readout, {
      label: "Range the link budget allows",
      value: f1(r.rl, 1),
      unit: "km",
      color: "c",
      big: true
    }), React.createElement(Readout, {
      label: "EIRP",
      value: f1(r.eirp, 1),
      unit: "dBm",
      color: "c"
    }), React.createElement(Readout, {
      label: "Largest path loss allowed",
      value: f1(r.lmax, 1),
      unit: "dB",
      color: "c"
    }), React.createElement(Readout, {
      label: "Signal at ".concat(p.d, " km"),
      value: f1(r.rssi, 1),
      unit: "dBm",
      color: ok ? 'g' : 'r'
    }), React.createElement(Readout, {
      label: "Margin at that distance",
      value: sgn(r.mar),
      unit: "dB",
      color: ok ? 'g' : 'r'
    }))), React.createElement(Box, {
      title: "Level diagram at the test distance"
    }, React.createElement(Waterfall, {
      w: 560,
      h: 270,
      ylab: "Level (dBm)",
      aria: "Signal level from transmitter to receiver",
      steps: [{
        label: 'Tx power',
        kind: 'abs',
        v: DB(p.ptx * 1000)
      }, {
        label: 'Tx antenna',
        kind: 'd',
        v: p.gt
      }, {
        label: 'Feeder',
        kind: 'd',
        v: -p.loss
      }, {
        label: 'Path loss',
        kind: 'd',
        v: -r.L
      }, {
        label: 'Rx antenna',
        kind: 'd',
        v: p.gr
      }, {
        label: 'Received',
        kind: 'tot',
        color: ok ? '#1f7a4d' : '#8c3b34'
      }],
      lines: [{
        y: p.sens,
        label: "sensitivity ".concat(p.sens, " dBm"),
        color: 'var(--red)',
        right: true
      }, {
        y: p.sens + p.margin,
        label: "+ ".concat(p.margin, " dB fade margin"),
        color: 'var(--amber)',
        dash: true,
        right: true
      }]
    })), React.createElement(Box, {
      title: "Signal against distance"
    }, React.createElement(XYChart, {
      series: [{
        pts: pts,
        color: 'var(--green)',
        label: 'Signal with the loss model (dBm)'
      }, {
        pts: fs,
        color: 'var(--dim)',
        dash: '5 4',
        w: 1.4,
        label: 'Free space only (plus clutter)'
      }],
      xlog: true,
      xmin: 0.1,
      xmax: xmax,
      xlab: "Distance (km, log scale)",
      ylab: "Signal (dBm)",
      hlines: [{
        y: p.sens,
        label: 'sensitivity',
        color: 'var(--red)'
      }, {
        y: p.sens + p.margin,
        label: 'with fade margin',
        color: 'var(--amber)'
      }],
      vlines: [{
        x: r.hz,
        label: 'radio horizon',
        color: 'var(--amber)'
      }, {
        x: r.rl,
        label: 'link range'
      }],
      marks: [{
        x: p.d,
        y: r.rssi,
        label: 'test point'
      }],
      aria: "Signal level against distance"
    }), React.createElement(Note, null, "Close to the transmitter the loss follows free space; farther out the ground reflection makes it fall as 40 log d. The model is not valid beyond the radio horizon. Direct and ground waves cross over at about ", f1(r.dx, 1), " km.")));
  }
};
export function PctBar(_ref204) {
  var pct = _ref204.pct;
  var col = pct >= 100 ? 'var(--red)' : pct >= 50 ? 'var(--amber)' : 'var(--green)',
    w = Math.min(pct, 200) / 200 * 100;
  return React.createElement("div", {
    role: "img",
    "aria-label": "".concat(pct.toFixed(0), " percent of the limit")
  }, React.createElement("div", {
    style: {
      position: 'relative',
      height: 18,
      background: '#12171c',
      border: '1px solid var(--line)'
    }
  }, React.createElement("div", {
    style: {
      width: w + '%',
      height: '100%',
      background: col,
      opacity: .85
    }
  }), React.createElement("div", {
    style: {
      position: 'absolute',
      left: '50%',
      top: -3,
      bottom: -3,
      width: 2,
      background: '#fff'
    }
  })), React.createElement("div", {
    className: "flex justify-between text-[10.5px] mono d mt-0.5"
  }, React.createElement("span", null, "0"), React.createElement("span", null, "100 % = the limit"), React.createElement("span", null, "200 %+")));
}
SPEC_UI.emc = {
  def: SP.emc.DEF,
  scen: SP.emc.SCEN,
  calc: function calc(p) {
    return SP.emc.calc(p);
  },
  tone: function tone(p, r) {
    return p.mode === 'exp' ? r.pct >= 100 ? 'r' : 'am' : r.IN > p.ic ? 'r' : 'am';
  },
  controls: function controls(p, set) {
    return React.createElement(React.Fragment, null, React.createElement(Box, {
      title: "What to study"
    }, React.createElement(Seg, {
      value: p.mode,
      options: [['exp', 'RF exposure of people'], ['co', 'Interference to a receiver']],
      onChange: set('mode')
    })), p.mode === 'exp' ? React.createElement(Box, {
      title: "Transmitting site"
    }, React.createElement("div", {
      className: "grid gap-3 grid-cols-[minmax(0,1fr)]"
    }, React.createElement(LSlider, {
      id: "sp-e-f",
      label: "Frequency",
      value: p.f,
      min: 10,
      max: 6000,
      log: true,
      unit: "MHz",
      onChange: set('f')
    }), React.createElement(LSlider, {
      id: "sp-e-p",
      label: "Power at each antenna",
      value: p.ptx,
      min: 0.1,
      max: 200,
      log: true,
      unit: "W",
      onChange: set('ptx')
    }), React.createElement(LSlider, {
      id: "sp-e-g",
      label: "Antenna gain",
      value: p.gain,
      min: 0,
      max: 30,
      step: 0.5,
      unit: "dBi",
      onChange: set('gain')
    }), React.createElement(LSlider, {
      id: "sp-e-l",
      label: "Feeder loss",
      value: p.loss,
      min: 0,
      max: 6,
      step: 0.5,
      unit: "dB",
      onChange: set('loss')
    }), React.createElement(LSlider, {
      id: "sp-e-n",
      label: "Co-boresighted carriers / antennas",
      value: p.nsec,
      min: 1,
      max: 12,
      step: 1,
      onChange: set('nsec'),
      hint: "In the same main beam only (do not sum separate 120\xB0 sectors)"
    }), React.createElement(LSlider, {
      id: "sp-e-d",
      label: "Antenna size (largest dimension)",
      value: p.D,
      min: 0.1,
      max: 6,
      step: 0.1,
      unit: "m",
      onChange: set('D')
    }), React.createElement(LSlider, {
      id: "sp-e-r",
      label: "Distance to evaluate",
      value: p.d,
      min: 0.5,
      max: 300,
      log: true,
      unit: "m",
      onChange: set('d')
    }), React.createElement(Seg, {
      label: "Exposed group",
      value: p.grp,
      options: [['gp', 'General public'], ['oc', 'Occupational']],
      onChange: set('grp')
    }), React.createElement(Check, {
      id: "sp-e-rf",
      label: "Include ground reflection (\xD7 2.56)",
      value: p.refl,
      onChange: set('refl'),
      hint: "A conservative factor used in many assessments"
    }))) : React.createElement(Box, {
      title: "Interferer and receiver"
    }, React.createElement("div", {
      className: "grid gap-3 grid-cols-[minmax(0,1fr)]"
    }, React.createElement(LSlider, {
      id: "sp-c-fi",
      label: "Frequency",
      value: p.fi,
      min: 30,
      max: 6000,
      log: true,
      unit: "MHz",
      onChange: set('fi')
    }), React.createElement(LSlider, {
      id: "sp-c-e",
      label: "Interferer EIRP",
      value: p.eirp,
      min: -10,
      max: 70,
      step: 1,
      unit: "dBm",
      onChange: set('eirp')
    }), React.createElement(LSlider, {
      id: "sp-c-gv",
      label: "Victim antenna gain toward the interferer",
      value: p.gv,
      min: -5,
      max: 20,
      step: 0.5,
      unit: "dBi",
      onChange: set('gv')
    }), React.createElement(LSlider, {
      id: "sp-c-fd",
      label: "Filtering and frequency offset (FDR)",
      value: p.fdr,
      min: 0,
      max: 80,
      step: 1,
      unit: "dB",
      onChange: set('fdr')
    }), React.createElement(LSlider, {
      id: "sp-c-x",
      label: "Other losses (walls, polarization)",
      value: p.extra,
      min: 0,
      max: 30,
      step: 1,
      unit: "dB",
      onChange: set('extra')
    }), React.createElement(LSlider, {
      id: "sp-c-bw",
      label: "Victim receiver bandwidth",
      value: p.bw,
      min: 0.01,
      max: 20000,
      log: true,
      unit: "kHz",
      onChange: set('bw')
    }), React.createElement(LSlider, {
      id: "sp-c-nf",
      label: "Victim noise figure",
      value: p.nf,
      min: 1,
      max: 15,
      step: 0.5,
      unit: "dB",
      onChange: set('nf')
    }), React.createElement(LSlider, {
      id: "sp-c-ic",
      label: "Protection criterion (I/N)",
      value: p.ic,
      min: -20,
      max: 0,
      step: 1,
      unit: "dB",
      onChange: set('ic')
    }), React.createElement(LSlider, {
      id: "sp-c-d",
      label: "Separation",
      value: p.dist,
      min: 1,
      max: 20000,
      log: true,
      unit: "m",
      onChange: set('dist')
    }))));
  },
  view: function view(p, r) {
    if (p.mode === 'exp') {
      var E = SP.emc,
        st = r.pct >= 100 ? ['ABOVE THE LIMIT', 'var(--red)'] : r.pct >= 50 ? ['WITHIN THE LIMIT, OVER HALF USED', 'var(--amber)'] : ['WITHIN THE LIMIT', 'var(--green)'];
      return React.createElement(React.Fragment, null, React.createElement(Box, {
        title: "Exposure at the chosen point",
        right: React.createElement("span", {
          className: "mono text-[12px]",
          style: {
            color: st[1]
          }
        }, st[0])
      }, React.createElement(PctBar, {
        pct: r.pct
      }), React.createElement("div", {
        className: "mt-3"
      }, React.createElement(RoGrid, null, React.createElement(Readout, {
        label: "Percent of the limit",
        value: f1(r.pct, r.pct < 10 ? 2 : 0),
        unit: "%",
        color: r.pct >= 100 ? 'r' : r.pct >= 50 ? 'a' : 'g',
        big: true
      }), React.createElement(Readout, {
        label: "Power density",
        value: r.S.toPrecision(3),
        unit: "W/m\xB2",
        color: "c",
        big: true
      }), React.createElement(Readout, {
        label: "ICNIRP 1998 limit",
        value: Number.isFinite(r.lim) ? +r.lim.toPrecision(3) + '' : 'n/a',
        unit: "W/m\xB2",
        color: "c",
        big: true,
        hint: "ICNIRP 1998 reference level (see Assumptions for 2020 changes)"
      }), React.createElement(Readout, {
        label: "Compliance distance",
        value: f1(r.dc, 1),
        unit: "m",
        color: "g",
        big: true,
        hint: "Beyond this distance the power density is below the limit"
      }), React.createElement(Readout, {
        label: "EIRP per antenna",
        value: f1(r.eirpW, 0) + ' W',
        unit: "(".concat(f1(r.eirpDb, 1), " dBm)"),
        color: "c"
      }), React.createElement(Readout, {
        label: "Electric field equivalent",
        value: f1(r.V, 1),
        unit: "V/m",
        color: "c"
      }), React.createElement(Readout, {
        label: "Far-field begins at",
        value: f1(r.ff, 1),
        unit: "m",
        color: p.d < r.ff ? 'a' : 'c'
      }), React.createElement(Readout, {
        label: "ICNIRP 1998: public / occ.",
        value: +E.limit(p.f, 'gp').toPrecision(3) + ' / ' + +E.limit(p.f, 'oc').toPrecision(3),
        unit: "W/m\xB2",
        color: "c"
      })))), React.createElement(Box, {
        title: "Power density against distance"
      }, React.createElement(XYChart, {
        series: [{
          pts: r.curve,
          color: 'var(--green)',
          label: 'Power density (W/m²)'
        }],
        xlog: true,
        ylog: true,
        xmin: 0.5,
        xmax: 500,
        xlab: "Distance from the antenna (m, log scale)",
        ylab: "Power density (W/m\xB2)",
        hlines: [{
          y: r.lim,
          label: p.grp === 'gp' ? 'general public limit' : 'occupational limit',
          color: 'var(--red)'
        }],
        vlines: [{
          x: r.dc,
          label: 'compliance distance',
          color: 'var(--amber)'
        }, {
          x: p.d,
          label: 'point evaluated'
        }],
        marks: [{
          x: p.d,
          y: r.S
        }],
        aria: "Power density against distance with the exposure limit"
      }), React.createElement(Note, null, "The power density falls with the square of distance: 6 dB for every doubling. The model is the far-field formula; closer than the far-field distance it is a conservative estimate, not an accurate one.")));
    }
    var bad = r.IN > p.ic;
    return React.createElement(React.Fragment, null, React.createElement(Box, {
      title: "Interference at the receiver",
      right: React.createElement("span", {
        className: "mono text-[12px]",
        style: {
          color: bad ? 'var(--red)' : 'var(--green)'
        }
      }, bad ? 'CRITERION EXCEEDED' : 'CRITERION MET')
    }, React.createElement(RoGrid, null, React.createElement(Readout, {
      label: "Interference-to-noise ratio",
      value: sgn(r.IN),
      unit: "dB",
      color: bad ? 'r' : 'g',
      big: true
    }), React.createElement(Readout, {
      label: "Criterion",
      value: String(p.ic),
      unit: "dB",
      color: "c",
      big: true
    }), React.createElement(Readout, {
      label: "Noise rise",
      value: f1(r.rise, 2),
      unit: "dB",
      color: r.rise > 1.5 ? 'a' : 'c',
      big: true,
      hint: "How much the noise floor is raised"
    }), React.createElement(Readout, {
      label: "Separation needed",
      value: r.dreq >= 1000 ? f1(r.dreq / 1000, 2) + ' km' : f1(r.dreq, 0) + ' m',
      color: "g",
      big: true
    }), React.createElement(Readout, {
      label: "Receiver noise floor",
      value: f1(r.N, 1),
      unit: "dBm",
      color: "c"
    }), React.createElement(Readout, {
      label: "Interference at the receiver",
      value: f1(r.I, 1),
      unit: "dBm",
      color: bad ? 'r' : 'c'
    }), React.createElement(Readout, {
      label: "Wavelength",
      value: f1(r.lam, 2),
      unit: "m",
      color: "c"
    }), React.createElement(Readout, {
      label: "Current separation",
      value: p.dist >= 1000 ? f1(p.dist / 1000, 2) + ' km' : f1(p.dist, 0) + ' m',
      color: "c"
    }))), React.createElement(Box, {
      title: "Interference-to-noise against separation"
    }, React.createElement(XYChart, {
      series: [{
        pts: r.curve,
        color: 'var(--green)',
        label: 'I / N (dB)'
      }],
      xlog: true,
      xmin: 1,
      xmax: 20000,
      xlab: "Separation (m, log scale)",
      ylab: "I / N (dB)",
      hlines: [{
        y: p.ic,
        label: "criterion ".concat(p.ic, " dB"),
        color: 'var(--red)'
      }, {
        y: 0,
        label: 'interference equals noise',
        color: 'var(--dim)'
      }],
      vlines: [{
        x: p.dist,
        label: 'now'
      }, {
        x: r.dreq,
        label: 'needed',
        color: 'var(--amber)'
      }],
      marks: [{
        x: p.dist,
        y: r.IN
      }],
      aria: "Interference to noise ratio against separation"
    }), React.createElement(Note, null, "The separation needed is for free-space loss, so it is an upper bound: terrain, buildings and the radio horizon usually allow shorter distances.")));
  }
};
export var SEC_RATES = [[1e3, '1 thousand per second (online login attempts)'], [1e6, '1 million per second (one CPU core)'], [1e9, '1 billion per second (laptop GPU)'], [1e10, '10 billion per second (gaming PC cluster)'], [1e12, '1 trillion per second (GPU farm)'], [1e15, '10^15 per second (national-scale)'], [1e18, '10^18 per second (exascale machine)']];
SPEC_UI.sec = {
  def: SP.sec.DEF,
  scen: SP.sec.SCEN,
  calc: function calc(p) {
    return SP.sec.calc(p);
  },
  tone: function tone(p, r) {
    return p.mode === 'key' ? r.logYears < 0 ? 'r' : 'am' : r.same ? 'am' : 'r';
  },
  controls: function controls(p, set, setP) {
    var S = SP.sec;
    return React.createElement(React.Fragment, null, React.createElement(Box, {
      title: "What to study"
    }, React.createElement(Seg, {
      value: p.mode,
      options: [['key', 'Key strength'], ['dh', 'Diffie-Hellman']],
      onChange: set('mode')
    })), p.mode === 'key' ? React.createElement(Box, {
      title: "Key and attacker"
    }, React.createElement("div", {
      className: "grid gap-3 grid-cols-[minmax(0,1fr)]"
    }, React.createElement(Seg, {
      label: "Where does the key come from?",
      value: p.src,
      options: [['alg', 'An algorithm'], ['pwd', 'A random password'], ['bits', 'A key length']],
      onChange: set('src')
    }), p.src === 'alg' && React.createElement(LSelect, {
      id: "sp-k-alg",
      label: "Algorithm",
      value: p.alg,
      options: S.ALG.map(function (a) {
        return [a[0], a[1]];
      }),
      onChange: set('alg')
    }), p.src === 'pwd' && React.createElement(React.Fragment, null, React.createElement(LSlider, {
      id: "sp-k-len",
      label: "Password length",
      value: p.len,
      min: 1,
      max: 40,
      step: 1,
      unit: "characters",
      onChange: set('len')
    }), React.createElement(LSelect, {
      id: "sp-k-cs",
      label: "Character set",
      value: p.cs,
      options: S.CHARS.map(function (c) {
        return [c[0], c[1]];
      }),
      onChange: set('cs')
    })), p.src === 'bits' && React.createElement(LSlider, {
      id: "sp-k-b",
      label: "Key length",
      value: p.bits,
      min: 8,
      max: 256,
      step: 1,
      unit: "bits",
      onChange: set('bits')
    }), React.createElement(LSelect, {
      id: "sp-k-rate",
      label: "Attacker's guess rate",
      value: p.rate,
      options: SEC_RATES.map(function (x) {
        return [x[0], x[1]];
      }),
      onChange: set('rate')
    }))) : React.createElement(Box, {
      title: "Public parameters and secrets"
    }, React.createElement("div", {
      className: "grid gap-3 grid-cols-[minmax(0,1fr)]"
    }, React.createElement(Seg, {
      label: "Pick a prime p",
      value: p.p,
      options: [11, 23, 53, 101, 251, 997, 7919, 104729, 999983].map(function (n) {
        return [n, String(n)];
      }),
      onChange: set('p')
    }), [['p', 'Prime p', 3, 999983], ['g', 'Generator g', 2, 999982], ['a', 'Alice\'s secret a', 1, 999982], ['b', 'Bob\'s secret b', 1, 999982]].map(function (_ref205) {
      var _ref206 = _slicedToArray(_ref205, 4),
        k = _ref206[0],
        l = _ref206[1],
        mn = _ref206[2],
        mx = _ref206[3];
      return React.createElement("div", {
        key: k,
        className: "flex items-baseline justify-between gap-2"
      }, React.createElement("label", {
        htmlFor: 'sp-k-' + k,
        className: "lab"
      }, l), React.createElement(LNum, {
        id: 'sp-k-' + k,
        label: l,
        value: p[k],
        min: mn,
        max: mx,
        dp: 0,
        w: 96,
        onChange: function onChange(v) {
          return set(k)(Math.round(v));
        }
      }));
    }), React.createElement("div", {
      className: "d text-[11.5px] leading-snug"
    }, "Type your own numbers. g, a and b must be smaller than p. Real systems use primes of 2 048 bits or more."))));
  },
  view: function view(p, r) {
    var S = SP.sec;
    if (p.mode === 'key') {
      var col = r.logYears < 0 ? 'r' : r.logYears < 2 ? 'a' : 'g',
        dur = SP.dur(r.secs);
      var ref = [{
        y: Math.log10(1 / 365.25),
        label: '1 day',
        color: 'var(--dim)'
      }, {
        y: 0,
        label: '1 year',
        color: 'var(--dim)'
      }, {
        y: 10.14,
        label: 'age of the universe',
        color: 'var(--amber)'
      }];
      return React.createElement(React.Fragment, null, React.createElement(Box, {
        title: "Brute-force search",
        right: React.createElement(Pill, {
          color: "var(--cyan)"
        }, "average case")
      }, React.createElement(RoGrid, null, React.createElement(Readout, {
        label: "Effective key strength",
        value: f1(r.bits, r.bits % 1 === 0 ? 0 : 1),
        unit: "bits",
        color: "c",
        big: true
      }), React.createElement(Readout, {
        label: "Average time to find the key",
        value: r.logYears > 1e3 ? '10^' + f1(r.logYears, 0) + ' years' : dur,
        color: col,
        big: true
      }), React.createElement(Readout, {
        label: "Number of keys",
        value: '2^' + f1(r.bits, r.bits % 1 === 0 ? 0 : 1),
        color: "c",
        big: true,
        hint: "An attacker needs half of them on average"
      }), React.createElement(Readout, {
        label: "Multiples of the age of the universe",
        value: r.logYears > 13.14 ? '10^' + f1(r.logYears - 10.14, 1) : nfmt(Math.pow(10, r.logYears - 10.14)),
        unit: "\xD7",
        color: col,
        big: true,
        hint: "The universe is about 13.8 billion years old"
      }), React.createElement(Readout, {
        label: "Comparable RSA or DH modulus",
        value: r.nist[1] + ' bits',
        color: "c",
        hint: "NIST SP 800-57 part 1"
      }), React.createElement(Readout, {
        label: "Comparable ECC key",
        value: r.nist[2] + ' bits',
        color: "c"
      }), React.createElement(Readout, {
        label: "If this were a hash: collisions after",
        value: '2^' + f1(r.birthday, 0),
        unit: "tries",
        color: "c",
        hint: "Birthday bound"
      }), React.createElement(Readout, {
        label: "Guess rate",
        value: '10^' + Math.round(Math.log10(p.rate)),
        unit: "per s",
        color: "c"
      }))), React.createElement(Box, {
        title: "Search time against key length"
      }, React.createElement(XYChart, {
        series: [{
          pts: r.curve,
          color: 'var(--green)',
          label: 'Average search time at this guess rate'
        }],
        xmin: 32,
        xmax: 256,
        xlab: "Key length (bits)",
        ylab: "Years (power of ten)",
        yfmt: function yfmt(v) {
          return '10^' + v;
        },
        hlines: ref,
        vlines: [{
          x: Math.min(256, r.bits),
          label: 'now'
        }],
        marks: [{
          x: Math.min(256, r.bits),
          y: r.logYears
        }],
        aria: "Brute-force search time against key length"
      }), React.createElement(Note, null, "Every extra bit doubles the work, so the line is straight on this log scale. The guess rate only moves the line up or down; it never changes its slope.")));
    }
    var pw = [];
    if (r.pr && r.ord > 0) {
      var m = Math.min(r.ord, 24);
      for (var i = 1; i <= m; i++) pw.push(S.powmod(p.g, i, p.p));
    }
    return React.createElement(React.Fragment, null, React.createElement(Box, {
      title: "Key exchange (toy sizes)",
      right: React.createElement("span", {
        className: "mono text-[12px]",
        style: {
          color: r.same ? 'var(--green)' : 'var(--red)'
        }
      }, r.same ? 'BOTH SIDES AGREE' : 'NO SHARED KEY')
    }, r.pr && p.g < p.p && p.a < p.p && p.b < p.p ? React.createElement(React.Fragment, null, React.createElement(MiniTable, {
      cols: ['', 'Alice', 'Bob'],
      minW: 440,
      rows: [['Private secret', String(p.a), String(p.b)], ['Public value sent', "A = ".concat(p.g, "^").concat(p.a, " mod ").concat(p.p, " = ").concat(r.A), "B = ".concat(p.g, "^").concat(p.b, " mod ").concat(p.p, " = ").concat(r.B)], ['Shared key', "B^a mod p = ".concat(r.B, "^").concat(p.a, " mod ").concat(p.p, " = ").concat(r.Ka), "A^b mod p = ".concat(r.A, "^").concat(p.b, " mod ").concat(p.p, " = ").concat(r.Kb)]]
    }), React.createElement("div", {
      className: "mt-3"
    }, React.createElement(RoGrid, null, React.createElement(Readout, {
      label: "Shared key",
      value: r.same ? String(r.Ka) : 'differs',
      color: r.same ? 'g' : 'r',
      big: true
    }), React.createElement(Readout, {
      label: "Values g generates",
      value: "".concat(r.ord, " of ").concat(p.p - 1),
      color: r.ord < p.p - 1 ? 'r' : 'g',
      big: true,
      hint: "A primitive root generates all p \u2212 1 values"
    }), React.createElement(Readout, {
      label: "Eve's tries to find a",
      value: String(r.eve),
      color: r.eve < 20 ? 'r' : 'a',
      big: true,
      hint: "She tries g^1, g^2, \u2026 until she meets A"
    }), React.createElement(Readout, {
      label: "Eve's worst case",
      value: String(r.ord),
      unit: "tries",
      color: "c",
      big: true
    }))), React.createElement("div", {
      className: "mt-3"
    }, React.createElement("div", {
      className: "lab mb-1"
    }, "g^i mod p for i = 1 \u2026 ", Math.min(r.ord, 24), r.ord > 24 ? ' …' : ''), React.createElement("div", {
      className: "flex flex-wrap gap-1"
    }, pw.map(function (v, i) {
      return React.createElement("span", {
        key: i,
        className: "mono text-[12px] px-1.5 py-0.5",
        style: {
          border: '1px solid ' + (v === r.A ? 'var(--amber)' : 'var(--line)'),
          color: v === r.A ? 'var(--amber)' : 'var(--ink)',
          background: '#0c0f12'
        }
      }, v);
    })), React.createElement(Note, null, "Eve sees p, g, A and B but not a or b. She can only try the powers of g until one equals A (highlighted). With tiny numbers that takes moments; with 2 048-bit numbers it is infeasible. A generator that produces only a few values makes her search much shorter."))) : React.createElement("div", {
      className: "d text-[13px]"
    }, "Enter a prime p and values g, a and b below p to run the exchange.")));
  }
};
export var SPEC_PACK = {
  sims: SPEC_SIMS,
  ind: SPEC_IND,
  paths: SPEC_PATHS,
  learn: SPEC_LEARN,
  princ: SPEC_PRINC,
  prac: SPEC_PRAC,
  key: 'comms-spec-v1',
  gens: SP.chal.gens,
  hero: {
    title: 'SPECIALTY FIELDS',
    motto: 'Eleven more fields. Same method: explore, simulate, understand, engineer.',
    intro: 'The fields the Engineering Lab does not cover: satellites, telephony, radar, short-range wireless, antenna arrays, IP routing, optical transport, HF radio, VHF/UHF services, RF exposure and network security. Each has an industry brief and a live simulator with randomised challenges. Models are simplified for learning, show their assumptions, and use only simulated data.',
    ph: 'Try: erlang, MUF, OSPF, OSNR, EIRP',
    tryMsg: 'Try a topic such as erlang, rain fade, MUF, OSPF, beamforming or Diffie-Hellman.',
    dirNote: 'Every field has a brief with equations and a worked challenge, and a live simulator. Some neighbouring topics (GNSS, BGP, MPLS, DOCSIS, TETRA, WPA3, TLS) are covered in the briefs only, not simulated.'
  },
  render: function render(sim, store, up) {
    return SPEC_UI[sim.id] ? React.createElement(GSim, {
      key: sim.id,
      sim: sim,
      spec: SPEC_UI[sim.id],
      store: store,
      up: up
    }) : null;
  }
};
