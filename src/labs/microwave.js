// Engineering Lab: microwave link designer
// Recovered from CommsLab v34 (main script lines 20751-21919).
import * as React from 'react';
import { Assump, Box, Check, HALO, LSelect, LSlider, Pill, Seg, SimShell, Warn } from './lab-ui.js';
import { LAB_LEARN, LAB_SIMS } from './lab-content.js';
import { LAB } from './lab-models.js';
import { Readout } from '../ui/primitives.js';
import { clamp } from '../core/units.js';
import { useMemo, useState } from '../core/react-hooks.js';
import { _defineProperty, _objectSpread, _slicedToArray, _toConsumableArray } from '../core/helpers.js';

export var mwAxis = function mwAxis(lo, hi, n) {
  var span = hi - lo,
    raw = span / n,
    mag = Math.pow(10, Math.floor(Math.log10(raw))),
    f = raw / mag,
    st = (f < 1.5 ? 1 : f < 3 ? 2 : f < 7 ? 5 : 10) * mag,
    t = [];
  for (var v = Math.ceil(lo / st) * st; v <= hi + 1e-9; v += st) t.push(+v.toPrecision(10));
  return t;
};
export function MwProfile(_ref153) {
  var p = _ref153.p,
    b = _ref153.b;
  var W = 760,
    H = 300,
    L = 48,
    R = 14,
    T = 14,
    B = 34,
    cl = b.cl,
    pts = cl.pts;
  var ymin0 = Math.min.apply(Math, _toConsumableArray(pts.map(function (q) {
      return q.eff;
    })).concat(_toConsumableArray(pts.slice(1, -1).map(function (q) {
      return q.los - q.F1;
    })))) - 8,
    ymax0 = Math.max.apply(Math, [cl.g1, cl.g2].concat(_toConsumableArray(pts.map(function (q) {
      return q.eff;
    })), _toConsumableArray(pts.slice(1, -1).map(function (q) {
      return q.los + q.F1;
    })))) + 10;
  var ymin = Math.floor(ymin0 / 10) * 10,
    ymax = Math.ceil(ymax0 / 10) * 10;
  var X = function X(x) {
      return L + x / p.d * (W - L - R);
    },
    Y = function Y(y) {
      return T + (1 - (y - ymin) / (ymax - ymin)) * (H - T - B);
    };
  var path = function path(a) {
    return a.map(function (q, i) {
      return (i ? 'L' : 'M') + X(q[0]).toFixed(1) + ' ' + Y(q[1]).toFixed(1);
    }).join(' ');
  };
  var inner = pts.slice(1, -1);
  var up = [[0, cl.g1]].concat(_toConsumableArray(inner.map(function (q) {
      return [q.x, q.los + q.F1];
    })), [[p.d, cl.g2]]),
    lo = [[p.d, cl.g2]].concat(_toConsumableArray(inner.slice().reverse().map(function (q) {
      return [q.x, q.los - q.F1];
    })), [[0, cl.g1]]);
  var lo6 = [[0, cl.g1]].concat(_toConsumableArray(inner.map(function (q) {
    return [q.x, q.los - 0.6 * q.F1];
  })), [[p.d, cl.g2]]);
  var terr = pts.map(function (q) {
      return [q.x, q.eff];
    }),
    raw = pts.map(function (q) {
      return [q.x, q.e];
    });
  var w = b.worst,
    wx = X(w.x),
    col = w.ratio < 0 ? 'var(--red)' : w.ratio < 0.6 ? 'var(--amber)' : 'var(--green)';
  var yt = mwAxis(ymin, ymax, 5),
    xt = mwAxis(0, p.d, 6);
  return React.createElement("svg", {
    viewBox: "0 0 ".concat(W, " ").concat(H),
    role: "img",
    "aria-label": "Path profile of a ".concat(p.d, " km hop. Worst clearance ").concat(w.ratio.toFixed(2), " times the first Fresnel radius."),
    style: {
      width: '100%',
      display: 'block',
      background: '#0a0d10',
      border: '1px solid var(--line)'
    }
  }, yt.map(function (v) {
    return React.createElement("g", {
      key: v
    }, React.createElement("line", {
      x1: L,
      x2: W - R,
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
    }, v));
  }), xt.map(function (v) {
    return React.createElement("g", {
      key: v
    }, React.createElement("line", {
      x1: X(v),
      x2: X(v),
      y1: T,
      y2: H - B,
      stroke: "#14191f"
    }), React.createElement("text", {
      x: X(v),
      y: H - B + 14,
      fontSize: "10",
      textAnchor: "middle",
      fill: "var(--dim)",
      fontFamily: "var(--mono)"
    }, v));
  }), React.createElement("text", {
    x: (W + L) / 2,
    y: H - 4,
    fontSize: "10.5",
    textAnchor: "middle",
    fill: "var(--dim)",
    fontFamily: "var(--sans)"
  }, "Distance along path (km)"), React.createElement("text", {
    x: "12",
    y: (H - B + T) / 2,
    fontSize: "10.5",
    fill: "var(--dim)",
    fontFamily: "var(--sans)",
    transform: "rotate(-90 12 ".concat((H - B + T) / 2, ")"),
    textAnchor: "middle"
  }, "Height (m above datum)"), React.createElement("path", {
    d: path(up) + ' ' + path(lo).replace('M', 'L') + ' Z',
    fill: "rgba(79,209,232,.10)",
    stroke: "rgba(79,209,232,.55)",
    strokeWidth: "1"
  }), React.createElement("path", {
    d: path(lo6),
    fill: "none",
    stroke: "rgba(79,209,232,.8)",
    strokeDasharray: "5 4",
    strokeWidth: "1"
  }), React.createElement("path", {
    d: path(terr) + " L".concat(X(p.d), " ").concat(Y(ymin), " L").concat(X(0), " ").concat(Y(ymin), " Z"),
    fill: "#2a2116",
    stroke: "var(--amber)",
    strokeWidth: "1.5"
  }), React.createElement("path", {
    d: path(raw),
    fill: "none",
    stroke: "#7a6a50",
    strokeWidth: "1",
    strokeDasharray: "2 3"
  }), React.createElement("line", {
    x1: X(0),
    y1: Y(cl.g1),
    x2: X(p.d),
    y2: Y(cl.g2),
    stroke: "var(--green)",
    strokeWidth: "2"
  }), [[0, pts[0].e, cl.g1, 'A'], [p.d, pts[pts.length - 1].e, cl.g2, 'B']].map(function (_ref154) {
    var _ref155 = _slicedToArray(_ref154, 4),
      x = _ref155[0],
      e = _ref155[1],
      g = _ref155[2],
      l = _ref155[3];
    return React.createElement("g", {
      key: l
    }, React.createElement("line", {
      x1: X(x),
      y1: Y(e),
      x2: X(x),
      y2: Y(g),
      stroke: "#e1e6ec",
      strokeWidth: "3"
    }), React.createElement("circle", {
      cx: X(x),
      cy: Y(g),
      r: "4.5",
      fill: "#e1e6ec"
    }), React.createElement("text", {
      x: X(x) + (x === 0 ? 8 : -8),
      y: Y(g) - 8,
      fontSize: "11",
      textAnchor: x === 0 ? 'start' : 'end',
      fill: "#e1e6ec",
      fontFamily: "var(--mono)"
    }, "Site ", l, ", ", l === 'A' ? p.h1 : p.h2, " m mast"));
  }), React.createElement("circle", {
    cx: wx,
    cy: Y(w.eff),
    r: "5",
    fill: "none",
    stroke: col,
    strokeWidth: "2"
  }), React.createElement("line", {
    x1: wx,
    y1: Y(w.eff),
    x2: wx,
    y2: Y(w.los),
    stroke: col,
    strokeWidth: "1.5"
  }), React.createElement("text", {
    x: Math.min(Math.max(wx, 150), W - 150),
    y: Math.max(T + 12, Y(w.los) - w.F1 / (ymax - ymin) * (H - T - B) - 6),
    fontSize: "11",
    textAnchor: "middle",
    fill: col,
    fontFamily: "var(--mono)"
  }, w.ratio < 0 ? 'BLOCKED' : 'clearance ' + w.c.toFixed(1) + ' m = ' + w.ratio.toFixed(2) + ' F1'), React.createElement("g", {
    transform: "translate(".concat(L + 8, ",").concat(T + 6, ")"),
    fontSize: "10",
    fontFamily: "var(--sans)",
    fill: "var(--dim)"
  }, React.createElement("line", {
    x1: "0",
    x2: "18",
    y1: "4",
    y2: "4",
    stroke: "var(--green)",
    strokeWidth: "2"
  }), React.createElement("text", {
    x: "22",
    y: "7"
  }, "line of sight"), React.createElement("rect", {
    x: "100",
    y: "0",
    width: "14",
    height: "8",
    fill: "rgba(79,209,232,.15)",
    stroke: "rgba(79,209,232,.6)"
  }), React.createElement("text", {
    x: "118",
    y: "7"
  }, "first Fresnel zone"), React.createElement("line", {
    x1: "215",
    x2: "233",
    y1: "4",
    y2: "4",
    stroke: "rgba(79,209,232,.8)",
    strokeDasharray: "4 3"
  }), React.createElement("text", {
    x: "237",
    y: "7"
  }, "0.6 F1"), React.createElement("rect", {
    x: "285",
    y: "0",
    width: "14",
    height: "8",
    fill: "#2a2116",
    stroke: "var(--amber)"
  }), React.createElement("text", {
    x: "303",
    y: "7"
  }, "terrain + earth bulge (k = ", p.k.toFixed(2), ")")));
}
export function MwLevels(_ref156) {
  var b = _ref156.b,
    p = _ref156.p;
  var W = 760,
    H = 250,
    L = 48,
    R = 14,
    T = 14,
    B = 48,
    names = ['Tx power', 'Tx feeder', 'Tx dish', 'Path loss', 'Gas', 'Diffraction', 'Rx dish', 'Rx feeder', 'RSL'];
  var run = 0;
  var lvls = b.lines.map(function (l, i) {
    run = i === 0 ? l[1] : run + l[1];
    return run;
  });
  var ymin = Math.floor((Math.min.apply(Math, _toConsumableArray(lvls).concat([b.rsl, b.sens])) - 8) / 10) * 10,
    ymax = Math.ceil((Math.max.apply(Math, _toConsumableArray(lvls).concat([b.rsl, b.sens])) + 8) / 10) * 10;
  var n = names.length,
    cw = (W - L - R) / n,
    Y = function Y(y) {
      return T + (1 - (y - ymin) / (ymax - ymin)) * (H - T - B);
    };
  var bars = lvls.map(function (v, i) {
    return {
      i: i,
      from: i === 0 ? ymin : lvls[i - 1],
      to: v
    };
  });
  var yt = mwAxis(ymin, ymax, 5);
  return React.createElement("svg", {
    viewBox: "0 0 ".concat(W, " ").concat(H),
    role: "img",
    "aria-label": "Link level diagram: received signal ".concat(b.rsl.toFixed(1), " dBm, threshold ").concat(b.sens.toFixed(1), " dBm, fade margin ").concat(b.fm.toFixed(1), " dB"),
    style: {
      width: '100%',
      display: 'block',
      background: '#0a0d10',
      border: '1px solid var(--line)'
    }
  }, yt.map(function (v) {
    return React.createElement("g", {
      key: v
    }, React.createElement("line", {
      x1: L,
      x2: W - R,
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
    }, v));
  }), React.createElement("text", {
    x: "12",
    y: (H - B + T) / 2,
    fontSize: "10.5",
    fill: "var(--dim)",
    fontFamily: "var(--sans)",
    transform: "rotate(-90 12 ".concat((H - B + T) / 2, ")"),
    textAnchor: "middle"
  }, "Level (dBm)"), bars.map(function (q) {
    var up = q.to >= q.from,
      x = L + q.i * cw + cw * 0.18,
      y1 = Y(Math.max(q.from, q.to)),
      y2 = Y(Math.min(q.from, q.to)),
      v = b.lines[q.i][1];
    return React.createElement("g", {
      key: q.i
    }, React.createElement("rect", {
      x: x,
      y: y1,
      width: cw * 0.64,
      height: Math.max(1.5, y2 - y1),
      fill: q.i === 0 ? '#2f6f8a' : up ? '#1f7a4d' : '#8c3b34',
      opacity: ".9"
    }), React.createElement("text", {
      x: x + cw * 0.32,
      y: H - B + 13,
      fontSize: "10",
      textAnchor: "middle",
      fill: "var(--dim)",
      fontFamily: "var(--sans)"
    }, names[q.i]), React.createElement("text", {
      x: x + cw * 0.32,
      y: H - B + 25,
      fontSize: "10",
      textAnchor: "middle",
      fill: "var(--ink)",
      fontFamily: "var(--mono)"
    }, v > 0 && q.i > 0 ? '+' : '', v.toFixed(1)));
  }), React.createElement("rect", {
    x: L + 8 * cw + cw * 0.18,
    y: Y(b.rsl),
    width: cw * 0.64,
    height: Math.max(1.5, Y(ymin) - Y(b.rsl)),
    fill: b.closes ? '#1f7a4d' : '#8c3b34',
    opacity: ".9"
  }), React.createElement("text", {
    x: L + 8 * cw + cw * 0.5,
    y: H - B + 13,
    fontSize: "10",
    textAnchor: "middle",
    fill: "var(--dim)",
    fontFamily: "var(--sans)"
  }, "RSL"), React.createElement("text", {
    x: L + 8 * cw + cw * 0.5,
    y: H - B + 25,
    fontSize: "10",
    textAnchor: "middle",
    fill: "var(--ink)",
    fontFamily: "var(--mono)"
  }, b.rsl.toFixed(1)), React.createElement("line", {
    x1: L,
    x2: W - R,
    y1: Y(b.sens),
    y2: Y(b.sens),
    stroke: "var(--red)",
    strokeDasharray: "6 4",
    strokeWidth: "1.5"
  }), React.createElement("text", {
    x: L + 6,
    y: Y(b.sens) - 4,
    fontSize: "10.5",
    fill: "var(--red)",
    fontFamily: "var(--mono)",
    style: HALO
  }, "threshold ", b.sens.toFixed(1), " dBm"), React.createElement("g", null, React.createElement("line", {
    x1: W - R - 6,
    x2: W - R - 6,
    y1: Y(b.rsl),
    y2: Y(b.sens),
    stroke: "var(--cyan)",
    strokeWidth: "1.5"
  }), React.createElement("text", {
    x: W - R - 12,
    y: (Y(b.rsl) + Y(b.sens)) / 2 + 3,
    fontSize: "10.5",
    textAnchor: "end",
    fill: "var(--cyan)",
    fontFamily: "var(--mono)",
    style: HALO
  }, "fade margin ", b.fm.toFixed(1), " dB")));
}
export function MwRain(_ref157) {
  var p = _ref157.p,
    b = _ref157.b;
  var W = 380,
    H = 220,
    L = 44,
    R = 12,
    T = 12,
    B = 34,
    rn = b.rn;
  if (rn.A001 <= 0) return React.createElement("div", {
    className: "d text-[13px]"
  }, "No rain loss: the rain rate is zero.");
  var xs = [];
  for (var i = 0; i <= 60; i++) xs.push(Math.pow(10, -3 + 3 * i / 60));
  var ymax = Math.max(10, Math.ceil(Math.max(rn.Ap(0.001), b.fm) * 1.1 / 10) * 10),
    X = function X(pc) {
      return L + (Math.log10(pc) + 3) / 3 * (W - L - R);
    },
    Y = function Y(v) {
      return T + (1 - v / ymax) * (H - T - B);
    };
  var d = xs.map(function (x, i) {
    return (i ? 'L' : 'M') + X(x).toFixed(1) + ' ' + Y(Math.min(ymax, rn.Ap(x))).toFixed(1);
  }).join(' ');
  var yt = mwAxis(0, ymax, 5),
    pOut = b.rainP.p;
  return React.createElement("svg", {
    viewBox: "0 0 ".concat(W, " ").concat(H),
    role: "img",
    "aria-label": "Rain fade against percentage of time. The curve crosses the fade margin at the rain outage percentage.",
    style: {
      width: '100%',
      display: 'block',
      background: '#0a0d10',
      border: '1px solid var(--line)'
    }
  }, yt.map(function (v) {
    return React.createElement("g", {
      key: v
    }, React.createElement("line", {
      x1: L,
      x2: W - R,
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
    }, v));
  }), [0.001, 0.01, 0.1, 1].map(function (v) {
    return React.createElement("g", {
      key: v
    }, React.createElement("line", {
      x1: X(v),
      x2: X(v),
      y1: T,
      y2: H - B,
      stroke: "#14191f"
    }), React.createElement("text", {
      x: X(v),
      y: H - B + 13,
      fontSize: "10",
      textAnchor: "middle",
      fill: "var(--dim)",
      fontFamily: "var(--mono)"
    }, v));
  }), React.createElement("text", {
    x: (W + L) / 2,
    y: H - 4,
    fontSize: "10.5",
    textAnchor: "middle",
    fill: "var(--dim)",
    fontFamily: "var(--sans)"
  }, "Percentage of the year exceeded (%)"), React.createElement("text", {
    x: "11",
    y: (H - B + T) / 2,
    fontSize: "10.5",
    fill: "var(--dim)",
    fontFamily: "var(--sans)",
    transform: "rotate(-90 11 ".concat((H - B + T) / 2, ")"),
    textAnchor: "middle"
  }, "Rain fade (dB)"), React.createElement("path", {
    d: d,
    fill: "none",
    stroke: "var(--amber)",
    strokeWidth: "2"
  }), React.createElement("line", {
    x1: L,
    x2: W - R,
    y1: Y(Math.min(ymax, Math.max(0, b.fm))),
    y2: Y(Math.min(ymax, Math.max(0, b.fm))),
    stroke: "var(--green)",
    strokeDasharray: "5 4"
  }), React.createElement("text", {
    x: W - R - 4,
    y: Y(Math.min(ymax, Math.max(0, b.fm))) - 4,
    fontSize: "10.5",
    textAnchor: "end",
    fill: "var(--green)",
    fontFamily: "var(--mono)"
  }, "fade margin ", b.fm.toFixed(1), " dB"), React.createElement("circle", {
    cx: X(0.01),
    cy: Y(Math.min(ymax, rn.A001)),
    r: "4",
    fill: "var(--amber)"
  }), React.createElement("text", {
    x: X(0.01) + 6,
    y: Y(Math.min(ymax, rn.A001)) - 6,
    fontSize: "10.5",
    fill: "var(--amber)",
    fontFamily: "var(--mono)"
  }, "A0.01 = ", rn.A001.toFixed(1), " dB"), b.rainP.bound === 'ok' && React.createElement("g", null, React.createElement("line", {
    x1: X(pOut),
    x2: X(pOut),
    y1: T,
    y2: H - B,
    stroke: "var(--cyan)",
    strokeDasharray: "3 3"
  }), React.createElement("text", {
    x: X(pOut) + 4,
    y: T + 12,
    fontSize: "10.5",
    fill: "var(--cyan)",
    fontFamily: "var(--mono)"
  }, pOut < 0.1 ? pOut.toFixed(4) : pOut.toFixed(3), " %")));
}
export function MwSweep(_ref158) {
  var p = _ref158.p;
  var _useState193 = useState('d'),
    _useState194 = _slicedToArray(_useState193, 2),
    v = _useState194[0],
    setV = _useState194[1],
    M = LAB.mw;
  var cfg = {
    d: {
      lo: 1,
      hi: 60,
      n: 59,
      label: 'Distance (km)',
      cur: p.d,
      set: function set(q, x) {
        return _objectSpread(_objectSpread({}, q), {}, {
          d: x
        });
      }
    },
    f: {
      lo: 4,
      hi: 40,
      n: 36,
      label: 'Frequency (GHz)',
      cur: p.f,
      set: function set(q, x) {
        return _objectSpread(_objectSpread({}, q), {}, {
          f: x
        });
      }
    },
    h: {
      lo: 10,
      hi: 100,
      n: 36,
      label: 'Antenna height, both masts (m)',
      cur: p.h1,
      set: function set(q, x) {
        return _objectSpread(_objectSpread({}, q), {}, {
          h1: x,
          h2: x
        });
      }
    }
  }[v];
  var data = useMemo(function () {
    var a = [];
    for (var i = 0; i <= cfg.n; i++) {
      var x = cfg.lo + (cfg.hi - cfg.lo) * i / cfg.n,
        b = M.budget(cfg.set(p, x));
      a.push({
        x: x,
        fm: b.fm,
        rain: b.rn.A001,
        ratio: b.worst.ratio,
        diff: b.diff
      });
    }
    return a;
  }, [p, v]);
  var W = 380,
    H = 220,
    L = 44,
    R = 12,
    T = 12,
    B = 34,
    ymin = -20,
    ymax = Math.max(60, Math.min(100, Math.ceil(Math.max.apply(Math, _toConsumableArray(data.map(function (q) {
      return Math.max(q.fm, q.rain);
    }))) / 10) * 10));
  var X = function X(x) {
      return L + (x - cfg.lo) / (cfg.hi - cfg.lo) * (W - L - R);
    },
    Y = function Y(y) {
      return T + (1 - (clamp(y, ymin, ymax) - ymin) / (ymax - ymin)) * (H - T - B);
    };
  var pa = function pa(k) {
    return data.map(function (q, i) {
      return (i ? 'L' : 'M') + X(q.x).toFixed(1) + ' ' + Y(q[k]).toFixed(1);
    }).join(' ');
  };
  var yt = mwAxis(ymin, ymax, 6),
    xt = mwAxis(cfg.lo, cfg.hi, 5),
    cb = M.budget(p);
  return React.createElement("div", null, React.createElement("div", {
    className: "flex flex-wrap items-end gap-2 mb-2"
  }, React.createElement(Seg, {
    label: "Sweep",
    value: v,
    options: [['d', 'Distance'], ['f', 'Frequency'], ['h', 'Antenna height']],
    onChange: setV
  })), React.createElement("svg", {
    viewBox: "0 0 ".concat(W, " ").concat(H),
    role: "img",
    "aria-label": "Fade margin and 0.01 percent rain fade swept against ".concat(cfg.label),
    style: {
      width: '100%',
      display: 'block',
      background: '#0a0d10',
      border: '1px solid var(--line)'
    }
  }, yt.map(function (t) {
    return React.createElement("g", {
      key: t
    }, React.createElement("line", {
      x1: L,
      x2: W - R,
      y1: Y(t),
      y2: Y(t),
      stroke: t === 0 ? '#3a434d' : '#1b2128'
    }), React.createElement("text", {
      x: L - 5,
      y: Y(t) + 3,
      fontSize: "10",
      textAnchor: "end",
      fill: "var(--dim)",
      fontFamily: "var(--mono)"
    }, t));
  }), xt.map(function (t) {
    return React.createElement("g", {
      key: t
    }, React.createElement("line", {
      x1: X(t),
      x2: X(t),
      y1: T,
      y2: H - B,
      stroke: "#14191f"
    }), React.createElement("text", {
      x: X(t),
      y: H - B + 13,
      fontSize: "10",
      textAnchor: "middle",
      fill: "var(--dim)",
      fontFamily: "var(--mono)"
    }, t));
  }), React.createElement("text", {
    x: (W + L) / 2,
    y: H - 4,
    fontSize: "10.5",
    textAnchor: "middle",
    fill: "var(--dim)",
    fontFamily: "var(--sans)"
  }, cfg.label), React.createElement("text", {
    x: "11",
    y: (H - B + T) / 2,
    fontSize: "10.5",
    fill: "var(--dim)",
    fontFamily: "var(--sans)",
    transform: "rotate(-90 11 ".concat((H - B + T) / 2, ")"),
    textAnchor: "middle"
  }, "dB"), React.createElement("path", {
    d: pa('rain'),
    fill: "none",
    stroke: "var(--amber)",
    strokeWidth: "1.8"
  }), React.createElement("path", {
    d: pa('fm'),
    fill: "none",
    stroke: "var(--green)",
    strokeWidth: "2"
  }), React.createElement("line", {
    x1: X(cfg.cur),
    x2: X(cfg.cur),
    y1: T,
    y2: H - B,
    stroke: "var(--cyan)",
    strokeDasharray: "3 3"
  }), React.createElement("circle", {
    cx: X(cfg.cur),
    cy: Y(cb.fm),
    r: "4",
    fill: "var(--green)"
  }), React.createElement("g", {
    fontSize: "10.5",
    fontFamily: "var(--sans)"
  }, React.createElement("line", {
    x1: L + 6,
    x2: L + 22,
    y1: T + 8,
    y2: T + 8,
    stroke: "var(--green)",
    strokeWidth: "2"
  }), React.createElement("text", {
    x: L + 26,
    y: T + 11,
    fill: "var(--dim)"
  }, "fade margin"), React.createElement("line", {
    x1: L + 96,
    x2: L + 112,
    y1: T + 8,
    y2: T + 8,
    stroke: "var(--amber)",
    strokeWidth: "2"
  }), React.createElement("text", {
    x: L + 116,
    y: T + 11,
    fill: "var(--dim)"
  }, "rain fade A0.01"))), React.createElement("div", {
    className: "d text-[11.5px] mt-1"
  }, "Where the green line is below the amber line, a 0.01 % rain fade is deeper than the margin. Everything else is held at the settings on the left."));
}
export var fmtAvail = function fmtAvail(a) {
  return a >= 99.9999 ? a.toFixed(6) : a >= 99.99 ? a.toFixed(4) : a.toFixed(3);
};
export var fmtDown = function fmtDown(m) {
  return m < 1 ? (m * 60).toFixed(0) + ' s' : m < 120 ? m.toFixed(1) + ' min' : (m / 60).toFixed(1) + ' h';
};
export function MwSim(_ref159) {
  var store = _ref159.store,
    up = _ref159.up;
  var sim = LAB_SIMS[1],
    M = LAB.mw;
  var _useState195 = useState(_objectSpread({}, M.DEF)),
    _useState196 = _slicedToArray(_useState195, 2),
    p = _useState196[0],
    setP = _useState196[1];
  var set = function set(k) {
    return function (v) {
      return setP(function (o) {
        return _objectSpread(_objectSpread({}, o), {}, _defineProperty({}, k, v));
      });
    };
  };
  var b = useMemo(function () {
    return M.budget(p);
  }, [p]);
  var dishes = [[0.3, '0.3 m'], [0.6, '0.6 m'], [0.9, '0.9 m'], [1.2, '1.2 m'], [1.8, '1.8 m'], [2.4, '2.4 m'], [3.0, '3.0 m']];
  var ok = b.closes && b.avail >= p.target;
  var state = !b.closes ? ['LINK DOES NOT CLOSE', 'var(--red)'] : b.avail >= p.target ? ['MEETS ' + p.target + ' % TARGET', 'var(--green)'] : ['BELOW ' + p.target + ' % TARGET', 'var(--amber)'];
  return React.createElement(SimShell, {
    sim: sim,
    params: p,
    setParams: setP,
    def: M.DEF,
    scen: M.SCEN,
    store: store,
    up: up
  }, React.createElement("div", {
    className: "grid gap-4 grid-cols-[minmax(0,1fr)] lg:grid-cols-[320px_minmax(0,1fr)] items-start"
  }, React.createElement("div", {
    className: "grid gap-3 grid-cols-[minmax(0,1fr)]"
  }, React.createElement(Box, {
    title: "Radio"
  }, React.createElement("div", {
    className: "grid gap-3 grid-cols-[minmax(0,1fr)]"
  }, React.createElement(LSlider, {
    id: "m-f",
    label: "Frequency",
    value: p.f,
    min: 4,
    max: 40,
    step: 0.5,
    unit: "GHz",
    onChange: set('f')
  }), React.createElement("div", {
    className: "flex flex-wrap gap-1"
  }, [6, 7, 8, 11, 13, 15, 18, 23, 26, 28, 32, 38].map(function (f) {
    return React.createElement("button", {
      key: f,
      className: "btn ".concat(p.f === f ? 'on cy' : ''),
      style: {
        padding: '3px 7px'
      },
      onClick: function onClick() {
        return set('f')(f);
      }
    }, f);
  })), React.createElement(LSlider, {
    id: "m-d",
    label: "Link distance",
    value: p.d,
    min: 1,
    max: 60,
    step: 0.5,
    unit: "km",
    onChange: set('d')
  }), React.createElement(LSlider, {
    id: "m-p",
    label: "Transmit power",
    value: p.ptx,
    min: 0,
    max: 35,
    step: 1,
    unit: "dBm",
    onChange: set('ptx')
  }), React.createElement("div", {
    className: "grid grid-cols-2 gap-2"
  }, React.createElement(LSelect, {
    id: "m-d1",
    label: "Dish, site A",
    value: p.D1,
    options: dishes,
    onChange: set('D1')
  }), React.createElement(LSelect, {
    id: "m-d2",
    label: "Dish, site B",
    value: p.D2,
    options: dishes,
    onChange: set('D2')
  })), React.createElement(LSlider, {
    id: "m-fd",
    label: "Feeder and branching loss, each end",
    value: p.feed,
    min: 0,
    max: 6,
    step: 0.5,
    unit: "dB",
    onChange: set('feed')
  }), React.createElement(LSelect, {
    id: "m-mod",
    label: "Modulation",
    value: p.mod,
    options: M.MODS.map(function (m) {
      return [m[0], m[0] + ' (SNR ' + m[2] + ' dB)'];
    }),
    onChange: set('mod')
  }), React.createElement(LSelect, {
    id: "m-bw",
    label: "Channel bandwidth",
    value: p.bw,
    options: [7, 14, 28, 40, 56, 80].map(function (x) {
      return [x, x + ' MHz'];
    }),
    onChange: set('bw')
  }), React.createElement(LSlider, {
    id: "m-nf",
    label: "Receiver noise figure",
    value: p.nf,
    min: 2,
    max: 9,
    step: 0.5,
    unit: "dB",
    onChange: set('nf')
  }))), React.createElement(Box, {
    title: "Towers and terrain"
  }, React.createElement("div", {
    className: "grid gap-3 grid-cols-[minmax(0,1fr)]"
  }, React.createElement(LSlider, {
    id: "m-h1",
    label: "Mast height, site A",
    value: p.h1,
    min: 5,
    max: 120,
    step: 1,
    unit: "m",
    onChange: set('h1')
  }), React.createElement(LSlider, {
    id: "m-h2",
    label: "Mast height, site B",
    value: p.h2,
    min: 5,
    max: 120,
    step: 1,
    unit: "m",
    onChange: set('h2')
  }), React.createElement(LSelect, {
    id: "m-t",
    label: "Terrain",
    value: p.terr,
    options: M.TERR,
    onChange: set('terr')
  }), p.terr !== 'flat' && React.createElement(LSlider, {
    id: "m-oh",
    label: p.terr === 'ridge' ? 'Ridge height' : 'Hill amplitude',
    value: p.obsH,
    min: 0,
    max: 120,
    step: 1,
    unit: "m",
    onChange: set('obsH')
  }), p.terr === 'ridge' && React.createElement(LSlider, {
    id: "m-op",
    label: "Ridge position from site A",
    value: p.obsPos,
    min: 10,
    max: 90,
    step: 1,
    unit: "%",
    onChange: set('obsPos')
  }), React.createElement(LSelect, {
    id: "m-k",
    label: "Earth radius factor k",
    value: p.k,
    options: [[1.333, '4/3 (standard atmosphere)'], [1, '1 (no refraction)'], [0.667, '2/3 (sub-refraction)']],
    onChange: set('k')
  }))), React.createElement(Box, {
    title: "Weather and reliability"
  }, React.createElement("div", {
    className: "grid gap-3 grid-cols-[minmax(0,1fr)]"
  }, React.createElement(LSlider, {
    id: "m-r",
    label: "Rain rate exceeded 0.01 % of the year",
    value: p.R001,
    min: 0,
    max: 150,
    step: 1,
    unit: "mm/h",
    onChange: set('R001')
  }), React.createElement("div", {
    className: "flex flex-wrap gap-1"
  }, [[0, 'none'], [30, 'temperate 30'], [60, 'sub-tropical 60'], [100, 'tropical 100'], [145, 'heavy 145']].map(function (_ref160) {
    var _ref161 = _slicedToArray(_ref160, 2),
      v = _ref161[0],
      l = _ref161[1];
    return React.createElement("button", {
      key: v,
      className: "btn ".concat(p.R001 === v ? 'on am' : ''),
      style: {
        padding: '3px 7px'
      },
      onClick: function onClick() {
        return set('R001')(v);
      }
    }, l);
  })), React.createElement("div", {
    className: "d text-[11px] leading-snug"
  }, "Example intensities, not site data. Use ITU-R P.837 for a real site."), React.createElement(Seg, {
    label: "Polarization",
    value: p.pol,
    options: [['V', 'Vertical'], ['H', 'Horizontal']],
    onChange: set('pol')
  }), React.createElement(Check, {
    id: "m-ga",
    label: "Estimate gaseous absorption",
    value: p.gasAuto,
    onChange: set('gasAuto'),
    hint: p.gasAuto ? 'Coarse table: ' + b.gasA.toFixed(3) + ' dB/km' : 'Enter a value below'
  }), !p.gasAuto && React.createElement(LSlider, {
    id: "m-g",
    label: "Gaseous absorption",
    value: p.gas,
    min: 0,
    max: 0.5,
    step: 0.01,
    unit: "dB/km",
    onChange: set('gas')
  }), React.createElement(LSelect, {
    id: "m-A",
    label: "Terrain roughness (multipath)",
    value: p.A,
    options: M.AREA.map(function (a) {
      return [a[1], a[0]];
    }),
    onChange: set('A')
  }), React.createElement(LSelect, {
    id: "m-B",
    label: "Climate (multipath)",
    value: p.B,
    options: M.CLIM.map(function (a) {
      return [a[1], a[0]];
    }),
    onChange: set('B')
  }), React.createElement(LSelect, {
    id: "m-ta",
    label: "Availability target",
    value: p.target,
    options: [[99.9, '99.9 %'], [99.99, '99.99 %'], [99.999, '99.999 %']],
    onChange: set('target')
  })))), React.createElement("div", {
    className: "grid gap-4 grid-cols-[minmax(0,1fr)] min-w-0"
  }, React.createElement(Warn, {
    list: b.warn,
    tone: b.closes ? 'am' : 'r'
  }), React.createElement(Box, {
    title: "Path profile",
    right: React.createElement("span", {
      className: "mono text-[12px]",
      style: {
        color: state[1]
      }
    }, state[0])
  }, React.createElement(MwProfile, {
    p: p,
    b: b
  }), React.createElement("div", {
    className: "grid grid-cols-2 md:grid-cols-4 gap-2 mt-2"
  }, React.createElement(Readout, {
    label: "First Fresnel radius, mid-path",
    value: b.F1mid.toFixed(1),
    unit: "m",
    color: "c"
  }), React.createElement(Readout, {
    label: "Worst clearance",
    value: b.worst.c.toFixed(1),
    unit: "m",
    color: b.worst.ratio < 0 ? 'r' : b.worst.ratio < 0.6 ? 'a' : 'g',
    hint: 'At ' + b.worst.x.toFixed(1) + ' km from site A'
  }), React.createElement(Readout, {
    label: "Clearance / F1",
    value: b.worst.ratio.toFixed(2),
    color: b.worst.ratio < 0 ? 'r' : b.worst.ratio < 0.6 ? 'a' : 'g',
    hint: "At least 0.6 is the usual criterion at k = 4/3"
  }), React.createElement(Readout, {
    label: "Diffraction loss",
    value: b.diff.toFixed(1),
    unit: "dB",
    color: b.diff > 0 ? 'a' : 'g'
  }))), React.createElement(Box, {
    title: "Link budget",
    right: React.createElement(Pill, {
      color: "var(--cyan)"
    }, "dB / dBm")
  }, React.createElement(MwLevels, {
    b: b,
    p: p
  }), React.createElement("div", {
    className: "grid grid-cols-2 md:grid-cols-4 gap-2 mt-2"
  }, React.createElement(Readout, {
    label: "Free-space path loss",
    value: b.fspl.toFixed(1),
    unit: "dB",
    color: "c"
  }), React.createElement(Readout, {
    label: "Dish gain A / B",
    value: b.g1.toFixed(1) + ' / ' + b.g2.toFixed(1),
    unit: "dBi",
    color: "c"
  }), React.createElement(Readout, {
    label: "EIRP",
    value: b.eirp.toFixed(1),
    unit: "dBm",
    color: "c"
  }), React.createElement(Readout, {
    label: "Gaseous loss",
    value: b.gas.toFixed(2),
    unit: "dB",
    color: "c"
  }), React.createElement(Readout, {
    label: "Received level (RSL)",
    value: b.rsl.toFixed(1),
    unit: "dBm",
    color: "g",
    big: true
  }), React.createElement(Readout, {
    label: "Receiver threshold",
    value: b.sens.toFixed(1),
    unit: "dBm",
    color: "c",
    hint: "\u2212174 + ".concat((10 * Math.log10(p.bw * 1e6)).toFixed(1), " + ").concat(p.nf, " + ").concat(b.snrReq, " (SNR)")
  }), React.createElement(Readout, {
    label: "Fade margin",
    value: b.fm.toFixed(1),
    unit: "dB",
    color: b.fm < 0 ? 'r' : b.fm < 20 ? 'a' : 'g',
    big: true
  }), React.createElement(Readout, {
    label: "Approx. capacity",
    value: b.rate.toFixed(0),
    unit: "Mb/s",
    color: "c",
    hint: "".concat(b.Rs.toFixed(1), " Msym/s x ").concat(LAB.mw.MODS.find(function (m) {
      return m[0] === p.mod;
    })[1], " bit/sym x 0.9")
  })), React.createElement("div", {
    className: "mono text-[12px] d mt-2"
  }, "Threshold = \u2212174 dBm/Hz + 10 log10(", p.bw, " MHz) + NF ", p.nf, " dB + required SNR ", b.snrReq, " dB = ", b.sens.toFixed(1), " dBm")), React.createElement("div", {
    className: "grid gap-4 grid-cols-[minmax(0,1fr)] xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]"
  }, React.createElement(Box, {
    title: "Rain fade (ITU-R P.838-3, P.530-18)"
  }, React.createElement(MwRain, {
    p: p,
    b: b
  }), React.createElement("div", {
    className: "grid grid-cols-2 gap-2 mt-2"
  }, React.createElement(Readout, {
    label: "Specific attenuation",
    value: b.rn.gamma.toFixed(2),
    unit: "dB/km",
    color: "a",
    hint: "k = ".concat(b.rn.k.toPrecision(4), ", alpha = ").concat(b.rn.alpha.toFixed(3))
  }), React.createElement(Readout, {
    label: "Path factor r",
    value: b.rn.r.toFixed(3),
    color: "c",
    hint: 'Effective path ' + b.rn.deff.toFixed(2) + ' km'
  }), React.createElement(Readout, {
    label: "Rain fade, 0.01 %",
    value: b.rn.A001.toFixed(1),
    unit: "dB",
    color: "a"
  }), React.createElement(Readout, {
    label: "Time rain beats margin",
    value: b.rainP.bound === 'none' ? '0' : (b.rainP.bound === 'below' ? '< ' : b.rainP.bound === 'above' ? '> ' : '') + (b.rainP.p < 0.1 ? b.rainP.p.toFixed(4) : b.rainP.p.toFixed(3)),
    unit: "% / yr",
    color: "c"
  }))), React.createElement(Box, {
    title: "Observe the effect of one parameter"
  }, React.createElement(MwSweep, {
    p: p
  }))), React.createElement(Box, {
    title: "Availability",
    right: React.createElement("span", {
      className: "mono text-[12px]",
      style: {
        color: state[1]
      }
    }, state[0])
  }, React.createElement("div", {
    className: "grid grid-cols-2 md:grid-cols-4 gap-2"
  }, React.createElement(Readout, {
    label: "Availability",
    value: b.closes ? fmtAvail(b.avail) : '0',
    unit: "%",
    color: ok ? 'g' : 'a',
    big: true
  }), React.createElement(Readout, {
    label: "Expected outage",
    value: b.closes ? fmtDown(b.downMin) : 'always',
    unit: b.closes ? 'per year' : '',
    color: ok ? 'g' : 'a'
  }), React.createElement(Readout, {
    label: "Rain unavailability",
    value: b.closes ? (b.Urain * 100).toFixed(4) : '-',
    unit: "%",
    color: "c"
  }), React.createElement(Readout, {
    label: "Multipath unavailability",
    value: b.closes ? (b.Umw * 100).toFixed(5) : '-',
    unit: "%",
    color: "c",
    hint: "Vigants form, annual, no diversity"
  })), React.createElement("div", {
    className: "grid grid-cols-2 gap-2 mt-2"
  }, React.createElement(Readout, {
    label: "Margin needed for ".concat(p.target, " %: rain only"),
    value: b.fmReqRain.toFixed(1),
    unit: "dB",
    color: b.fm >= b.fmReqRain ? 'g' : 'a'
  }), React.createElement(Readout, {
    label: "Margin needed for ".concat(p.target, " %: multipath only"),
    value: b.fmReqMw.toFixed(1),
    unit: "dB",
    color: b.fm >= b.fmReqMw ? 'g' : 'a'
  })), React.createElement("p", {
    className: "d text-[12px] mt-2 mb-0"
  }, "Availability = 100 \xD7 (1 \u2212 U", React.createElement("sub", null, "rain"), " \u2212 U", React.createElement("sub", null, "multipath"), "). Adding them is conservative because deep rain fades and multipath rarely occur together. Multipath uses a simple annual form valid for roughly 2-11 GHz; above that the rain term governs.")))), React.createElement(Assump, {
    items: LAB_LEARN.mw.assump,
    limits: LAB_LEARN.mw.limits
  }));
}
