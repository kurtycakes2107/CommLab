// Engineering Lab: fibre-optic link budget
// Recovered from CommsLab v34 (main script lines 22967-23814).
import * as React from 'react';
import { mwAxis } from './microwave.js';
import { Assump, Box, HALO, LSelect, LSlider, Pill, SimShell, Warn } from './lab-ui.js';
import { LAB_LEARN, LAB_SIMS } from './lab-content.js';
import { LAB } from './lab-models.js';
import { simTake } from '../practice/figures.js';
import { Readout } from '../ui/primitives.js';
import { clamp } from '../core/units.js';
import { useMemo, useState } from '../core/react-hooks.js';
import { _defineProperty, _objectSpread, _slicedToArray, _toConsumableArray } from '../core/helpers.js';

export var FO_SHORT = function FO_SHORT(l) {
  return l.startsWith('Fiber') ? 'Fiber' : l.startsWith('Connectors') ? 'Connectors' : l.startsWith('Splices') ? 'Splices' : l.startsWith('Passive') ? 'Splitter' : l.startsWith('Other') ? 'Other' : l;
};
export function FoPath(_ref166) {
  var p = _ref166.p,
    b = _ref166.b;
  var W = 760,
    H = 150,
    y = 62,
    x0 = 84,
    x1 = W - 84,
    sp = function sp(n) {
      return Math.min(n, 24);
    };
  var marks = [];
  for (var i = 0; i < p.nconn; i++) {
    var f = p.nconn <= 1 ? 0.5 : 0.04 + 0.92 * i / (p.nconn - 1);
    marks.push({
      k: 'c',
      f: f
    });
  }
  for (var _i17 = 0; _i17 < sp(p.nspl); _i17++) marks.push({
    k: 's',
    f: 0.08 + 0.84 * (_i17 + 0.5) / sp(p.nspl)
  });
  var sx = p.splitN > 1 ? x0 + (x1 - x0) * 0.72 : null;
  return React.createElement("svg", {
    viewBox: "0 0 ".concat(W, " ").concat(H),
    role: "img",
    "aria-label": "Optical path from transmitter through connectors, splices and fiber to the receiver",
    style: {
      width: '100%',
      display: 'block',
      background: '#0a0d10',
      border: '1px solid var(--line)'
    }
  }, React.createElement("rect", {
    x: "8",
    y: y - 26,
    width: "70",
    height: "52",
    fill: "#12261b",
    stroke: "var(--green)"
  }), React.createElement("text", {
    x: "43",
    y: y - 3,
    fontSize: "12",
    textAnchor: "middle",
    fill: "var(--green)",
    fontFamily: "var(--sans)"
  }, "TX"), React.createElement("text", {
    x: "43",
    y: y + 14,
    fontSize: "10.5",
    textAnchor: "middle",
    fill: "var(--ink)",
    fontFamily: "var(--mono)"
  }, p.tx, " dBm"), React.createElement("rect", {
    x: W - 78,
    y: y - 26,
    width: "70",
    height: "52",
    fill: "#0f2429",
    stroke: "var(--cyan)"
  }), React.createElement("text", {
    x: W - 43,
    y: y - 3,
    fontSize: "12",
    textAnchor: "middle",
    fill: "var(--cyan)",
    fontFamily: "var(--sans)"
  }, "RX"), React.createElement("text", {
    x: W - 43,
    y: y + 14,
    fontSize: "10.5",
    textAnchor: "middle",
    fill: "var(--ink)",
    fontFamily: "var(--mono)"
  }, b.prx.toFixed(1), " dBm"), React.createElement("line", {
    x1: "78",
    y1: y,
    x2: x0,
    y2: y,
    stroke: "#cfd8e3",
    strokeWidth: "1"
  }), React.createElement("line", {
    x1: x1,
    y1: y,
    x2: W - 78,
    y2: y,
    stroke: "#cfd8e3",
    strokeWidth: "1"
  }), React.createElement("line", {
    x1: x0,
    y1: y,
    x2: x1,
    y2: y,
    stroke: "#e6b450",
    strokeWidth: "3"
  }), marks.map(function (m, i) {
    return m.k === 'c' ? React.createElement("rect", {
      key: 'c' + i,
      x: x0 + (x1 - x0) * m.f - 3,
      y: y - 12,
      width: "6",
      height: "24",
      fill: "#4fd1e8",
      stroke: "#000",
      strokeWidth: ".5"
    }) : React.createElement("line", {
      key: 's' + i,
      x1: x0 + (x1 - x0) * m.f,
      x2: x0 + (x1 - x0) * m.f,
      y1: y - 7,
      y2: y + 7,
      stroke: "#ff9f6b",
      strokeWidth: "2"
    });
  }), sx && React.createElement("g", null, React.createElement("rect", {
    x: sx - 22,
    y: y - 18,
    width: "44",
    height: "36",
    fill: "#201a2b",
    stroke: "#b48ead"
  }), React.createElement("text", {
    x: sx,
    y: y + 4,
    fontSize: "11",
    textAnchor: "middle",
    fill: "#b48ead",
    fontFamily: "var(--mono)"
  }, "1:", p.splitN)), React.createElement("g", {
    fontSize: "11",
    fontFamily: "var(--mono)"
  }, React.createElement("text", {
    x: (x0 + x1) / 2,
    y: y - 34,
    textAnchor: "middle",
    fill: "#e6b450"
  }, p.km, " km \xD7 ", b.a, " dB/km = ", (p.km * b.a).toFixed(2), " dB"), React.createElement("rect", {
    x: x0 + 4,
    y: y + 40,
    width: "9",
    height: "9",
    fill: "#4fd1e8"
  }), React.createElement("text", {
    x: x0 + 18,
    y: y + 48,
    fill: "var(--ink)"
  }, p.nconn, " connectors: ", (p.nconn * p.connLoss).toFixed(2), " dB"), React.createElement("line", {
    x1: x0 + 230,
    x2: x0 + 230,
    y1: y + 40,
    y2: y + 49,
    stroke: "#ff9f6b",
    strokeWidth: "2"
  }), React.createElement("text", {
    x: x0 + 238,
    y: y + 48,
    fill: "var(--ink)"
  }, p.nspl, " splices: ", (p.nspl * p.splLoss).toFixed(2), " dB"), p.splitN > 1 && React.createElement("text", {
    x: x0 + 430,
    y: y + 48,
    fill: "#b48ead"
  }, "splitter: ", LAB.fo.splitIL(p.splitN).toFixed(1), " dB"), React.createElement("text", {
    x: (x0 + x1) / 2,
    y: H - 8,
    textAnchor: "middle",
    fill: "var(--dim)"
  }, "total loss ", b.loss.toFixed(2), " dB")));
}
export function FoLevels(_ref167) {
  var p = _ref167.p,
    b = _ref167.b;
  var W = 760,
    H = 270,
    L = 48,
    R = 14,
    T = 14,
    B = 44,
    wf = b.wf,
    n = wf.length + 1;
  var all = [].concat(_toConsumableArray(wf.map(function (s) {
    return s.P;
  })), [p.sens, p.over, p.txMax - b.loss]);
  var ymin = Math.floor((Math.min.apply(Math, _toConsumableArray(all)) - 4) / 5) * 5,
    ymax = Math.ceil((Math.max.apply(Math, _toConsumableArray(all).concat([p.txMax])) + 4) / 5) * 5,
    cw = (W - L - R) / n,
    Y = function Y(v) {
      return T + (1 - (v - ymin) / (ymax - ymin)) * (H - T - B);
    };
  var yt = mwAxis(ymin, ymax, 6),
    fx = L + (n - 1) * cw + cw * 0.2;
  return React.createElement("svg", {
    viewBox: "0 0 ".concat(W, " ").concat(H),
    role: "img",
    "aria-label": "Power level diagram: launch ".concat(p.tx, " dBm, received ").concat(b.prx.toFixed(1), " dBm, sensitivity ").concat(p.sens, " dBm"),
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
  }, "Optical power (dBm)"), React.createElement("rect", {
    x: L,
    y: Y(p.sens),
    width: W - L - R,
    height: Math.max(0, Y(ymin) - Y(p.sens)),
    fill: "rgba(255,107,107,.08)"
  }), React.createElement("rect", {
    x: L,
    y: T,
    width: W - L - R,
    height: Math.max(0, Y(p.over) - T),
    fill: "rgba(230,180,80,.08)"
  }), wf.map(function (s, i) {
    var prev = i === 0 ? ymin : wf[i - 1].P,
      x = L + i * cw + cw * 0.2;
    return React.createElement("g", {
      key: i
    }, React.createElement("rect", {
      x: x,
      y: Y(Math.max(prev, s.P)),
      width: cw * 0.6,
      height: Math.max(1.5, Math.abs(Y(prev) - Y(s.P))),
      fill: i === 0 ? '#2f6f8a' : '#8c3b34',
      opacity: ".92"
    }), React.createElement("text", {
      x: x + cw * 0.3,
      y: H - B + 13,
      fontSize: "10",
      textAnchor: "middle",
      fill: "var(--dim)",
      fontFamily: "var(--sans)"
    }, i === 0 ? 'Transmitter' : FO_SHORT(s.label)), React.createElement("text", {
      x: x + cw * 0.3,
      y: H - B + 26,
      fontSize: "10",
      textAnchor: "middle",
      fill: "var(--ink)",
      fontFamily: "var(--mono)"
    }, i === 0 ? s.P.toFixed(1) : '−' + s.loss.toFixed(2)), React.createElement("text", {
      x: x + cw * 0.3,
      y: Y(Math.max(prev, s.P)) - 3,
      fontSize: "10",
      textAnchor: "middle",
      fill: "var(--ink)",
      fontFamily: "var(--mono)",
      style: HALO
    }, i === 0 ? '' : s.P.toFixed(1)));
  }), React.createElement("rect", {
    x: fx,
    y: Y(b.prx),
    width: cw * 0.6,
    height: Math.max(1.5, Y(ymin) - Y(b.prx)),
    fill: b.margin < 0 ? '#8c3b34' : '#1f7a4d',
    opacity: ".92"
  }), React.createElement("text", {
    x: fx + cw * 0.3,
    y: H - B + 13,
    fontSize: "10",
    textAnchor: "middle",
    fill: "var(--dim)",
    fontFamily: "var(--sans)"
  }, "Receiver"), React.createElement("text", {
    x: fx + cw * 0.3,
    y: H - B + 26,
    fontSize: "10",
    textAnchor: "middle",
    fill: "var(--ink)",
    fontFamily: "var(--mono)"
  }, b.prx.toFixed(1)), React.createElement("line", {
    x1: L,
    x2: W - R,
    y1: Y(p.sens),
    y2: Y(p.sens),
    stroke: "var(--red)",
    strokeWidth: "1.6"
  }), React.createElement("text", {
    x: L + 6,
    y: Y(p.sens) + 12,
    fontSize: "10.5",
    fill: "var(--red)",
    fontFamily: "var(--mono)",
    style: HALO
  }, "receiver sensitivity ", p.sens, " dBm"), React.createElement("line", {
    x1: L,
    x2: W - R,
    y1: Y(p.sens + p.margin),
    y2: Y(p.sens + p.margin),
    stroke: "var(--amber)",
    strokeDasharray: "6 4"
  }), React.createElement("text", {
    x: W - R - 4,
    y: Y(p.sens + p.margin) - 4,
    fontSize: "10.5",
    textAnchor: "end",
    fill: "var(--amber)",
    fontFamily: "var(--mono)",
    style: HALO
  }, "sensitivity + ", p.margin, " dB design margin"), React.createElement("line", {
    x1: L,
    x2: W - R,
    y1: Y(p.over),
    y2: Y(p.over),
    stroke: "var(--amber)",
    strokeWidth: "1.2"
  }), React.createElement("text", {
    x: L + 6,
    y: Y(p.over) - 4,
    fontSize: "10.5",
    fill: "var(--amber)",
    fontFamily: "var(--mono)",
    style: HALO
  }, "receiver overload ", p.over, " dBm"), React.createElement("g", null, React.createElement("line", {
    x1: fx + cw * 0.3,
    x2: fx + cw * 0.3,
    y1: Y(b.prx),
    y2: Y(p.sens),
    stroke: "var(--cyan)",
    strokeWidth: "1.8"
  }), React.createElement("text", {
    x: fx - 4,
    y: (Y(b.prx) + Y(p.sens)) / 2 + 3,
    fontSize: "10.5",
    textAnchor: "end",
    fill: "var(--cyan)",
    fontFamily: "var(--mono)",
    style: HALO
  }, "margin ", b.margin.toFixed(1), " dB")));
}
export function FoSweep(_ref168) {
  var p = _ref168.p,
    b = _ref168.b;
  var F = LAB.fo,
    xmax = Math.max(1, Math.ceil(Math.max(p.km, b.maxKm) * 1.6 * 10) / 10),
    N = 60;
  var data = useMemo(function () {
    var a = [];
    for (var i = 0; i <= N; i++) {
      var x = xmax * i / N,
        q = F.budget(_objectSpread(_objectSpread({}, p), {}, {
          km: x
        }));
      a.push({
        x: x,
        m: q.margin
      });
    }
    return a;
  }, [p, xmax]);
  var W = 380,
    H = 220,
    L = 44,
    R = 12,
    T = 12,
    B = 34,
    lo = Math.floor(Math.min.apply(Math, [0].concat(_toConsumableArray(data.map(function (q) {
      return q.m;
    })))) / 5) * 5 - 5,
    hi = Math.ceil(Math.max.apply(Math, _toConsumableArray(data.map(function (q) {
      return q.m;
    })).concat([p.margin])) / 5) * 5 + 3;
  var X = function X(x) {
      return L + x / xmax * (W - L - R);
    },
    Y = function Y(y) {
      return T + (1 - (clamp(y, lo, hi) - lo) / (hi - lo)) * (H - T - B);
    },
    yt = mwAxis(lo, hi, 6),
    xt = mwAxis(0, xmax, 5);
  return React.createElement("svg", {
    viewBox: "0 0 ".concat(W, " ").concat(H),
    role: "img",
    "aria-label": "Power margin against fiber length",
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
  }, "Fiber length (km)"), React.createElement("text", {
    x: "11",
    y: (H - B + T) / 2,
    fontSize: "10.5",
    fill: "var(--dim)",
    fontFamily: "var(--sans)",
    transform: "rotate(-90 11 ".concat((H - B + T) / 2, ")"),
    textAnchor: "middle"
  }, "Margin (dB)"), React.createElement("line", {
    x1: L,
    x2: W - R,
    y1: Y(p.margin),
    y2: Y(p.margin),
    stroke: "var(--amber)",
    strokeDasharray: "5 4"
  }), React.createElement("text", {
    x: W - R - 4,
    y: Y(p.margin) - 4,
    fontSize: "10.5",
    textAnchor: "end",
    fill: "var(--amber)",
    fontFamily: "var(--mono)"
  }, "design margin ", p.margin, " dB"), React.createElement("path", {
    d: data.map(function (q, i) {
      return (i ? 'L' : 'M') + X(q.x).toFixed(1) + ' ' + Y(q.m).toFixed(1);
    }).join(' '),
    fill: "none",
    stroke: "var(--green)",
    strokeWidth: "2"
  }), b.maxKm > 0 && b.maxKm <= xmax && React.createElement("g", null, React.createElement("line", {
    x1: X(b.maxKm),
    x2: X(b.maxKm),
    y1: T,
    y2: H - B,
    stroke: "var(--cyan)",
    strokeDasharray: "3 3"
  }), React.createElement("text", {
    x: X(b.maxKm) - 4,
    y: T + 12,
    fontSize: "10.5",
    textAnchor: "end",
    fill: "var(--cyan)",
    fontFamily: "var(--mono)"
  }, "max ", b.maxKm.toFixed(1), " km")), React.createElement("circle", {
    cx: X(Math.min(p.km, xmax)),
    cy: Y(b.margin),
    r: "4.5",
    fill: "#fff",
    stroke: "#000"
  }));
}
export function FoSim(_ref169) {
  var store = _ref169.store,
    up = _ref169.up;
  var sim = LAB_SIMS[7],
    F = LAB.fo;
  var _useState205 = useState(function () {
      return _objectSpread(_objectSpread({}, F.DEF), simTake('fo'));
    }),
    _useState206 = _slicedToArray(_useState205, 2),
    p = _useState206[0],
    setP = _useState206[1];
  var set = function set(k) {
    return function (v) {
      return setP(function (o) {
        return _objectSpread(_objectSpread({}, o), {}, _defineProperty({}, k, v));
      });
    };
  };
  var b = useMemo(function () {
    return F.budget(p);
  }, [p]);
  var pickOpt = function pickOpt(id) {
    var o = F.OPT.find(function (x) {
        return x[0] === id;
      }),
      fb = F.FIBER.find(function (x) {
        return x[0] === o[5];
      });
    setP(function (q) {
      return _objectSpread(_objectSpread({}, q), {}, {
        opt: id,
        tx: o[2],
        sens: o[3],
        over: o[4],
        txMax: o[6],
        fiber: o[5],
        aKm: fb[3]
      });
    });
  };
  var pickFiber = function pickFiber(id) {
    var fb = F.FIBER.find(function (x) {
      return x[0] === id;
    });
    setP(function (q) {
      return _objectSpread(_objectSpread({}, q), {}, {
        fiber: id,
        aKm: fb[3]
      });
    });
  };
  var status = b.margin < 0 ? ['LINK DOES NOT CLOSE', 'var(--red)'] : b.prxMax > p.over ? ['RECEIVER OVERLOAD', 'var(--amber)'] : b.avail < 0 ? ['BELOW DESIGN MARGIN', 'var(--amber)'] : ['LINK CLOSES WITH MARGIN', 'var(--green)'];
  var custom = p.opt === 'CUS';
  return React.createElement(SimShell, {
    sim: sim,
    params: p,
    setParams: setP,
    def: F.DEF,
    scen: F.SCEN,
    store: store,
    up: up
  }, React.createElement("div", {
    className: "grid gap-4 grid-cols-[minmax(0,1fr)] lg:grid-cols-[320px_minmax(0,1fr)] items-start"
  }, React.createElement("div", {
    className: "grid gap-3 grid-cols-[minmax(0,1fr)]"
  }, React.createElement(Box, {
    title: "Transceiver"
  }, React.createElement("div", {
    className: "grid gap-3 grid-cols-[minmax(0,1fr)]"
  }, React.createElement(LSelect, {
    id: "f-opt",
    label: "Optics preset",
    value: p.opt,
    options: F.OPT.map(function (o) {
      return [o[0], o[1]];
    }),
    onChange: pickOpt,
    hint: "Typical standard values. Check your module's datasheet."
  }), React.createElement(LSlider, {
    id: "f-tx",
    label: "Launch power, minimum",
    value: p.tx,
    min: -20,
    max: 10,
    step: 0.1,
    unit: "dBm",
    onChange: function onChange(v) {
      return setP(function (o) {
        return _objectSpread(_objectSpread({}, o), {}, {
          tx: v,
          txMax: Math.max(o.txMax, v),
          opt: 'CUS'
        });
      });
    }
  }), React.createElement(LSlider, {
    id: "f-txm",
    label: "Launch power, maximum",
    value: p.txMax,
    min: -20,
    max: 10,
    step: 0.1,
    unit: "dBm",
    onChange: function onChange(v) {
      return setP(function (o) {
        return _objectSpread(_objectSpread({}, o), {}, {
          txMax: Math.max(v, o.tx),
          opt: 'CUS'
        });
      });
    },
    hint: "Used for the overload check"
  }), React.createElement(LSlider, {
    id: "f-sn",
    label: "Receiver sensitivity",
    value: p.sens,
    min: -35,
    max: 0,
    step: 0.1,
    unit: "dBm",
    onChange: function onChange(v) {
      return setP(function (o) {
        return _objectSpread(_objectSpread({}, o), {}, {
          sens: v,
          opt: 'CUS'
        });
      });
    }
  }), React.createElement(LSlider, {
    id: "f-ov",
    label: "Receiver overload",
    value: p.over,
    min: -15,
    max: 5,
    step: 0.5,
    unit: "dBm",
    onChange: function onChange(v) {
      return setP(function (o) {
        return _objectSpread(_objectSpread({}, o), {}, {
          over: v,
          opt: 'CUS'
        });
      });
    }
  }))), React.createElement(Box, {
    title: "Fiber and components"
  }, React.createElement("div", {
    className: "grid gap-3 grid-cols-[minmax(0,1fr)]"
  }, React.createElement(LSelect, {
    id: "f-fib",
    label: "Fiber type and window",
    value: p.fiber,
    options: F.FIBER.map(function (f) {
      return [f[0], f[1]];
    }),
    onChange: pickFiber
  }), React.createElement(LSlider, {
    id: "f-a",
    label: "Fiber attenuation",
    value: b.a,
    min: 0.1,
    max: 4,
    step: 0.01,
    unit: "dB/km",
    onChange: set('aKm'),
    hint: "Typical value for the chosen fiber; type another to override"
  }), React.createElement(LSlider, {
    id: "f-km",
    label: "Fiber length",
    value: p.km,
    min: 0.05,
    max: 120,
    log: true,
    unit: "km",
    onChange: set('km')
  }), React.createElement(LSlider, {
    id: "f-nc",
    label: "Connectors (mated pairs)",
    value: p.nconn,
    min: 0,
    max: 20,
    step: 1,
    onChange: set('nconn')
  }), React.createElement(LSlider, {
    id: "f-cl",
    label: "Loss per connector",
    value: p.connLoss,
    min: 0.05,
    max: 1,
    step: 0.05,
    unit: "dB",
    onChange: set('connLoss')
  }), React.createElement(LSlider, {
    id: "f-ns",
    label: "Splices",
    value: p.nspl,
    min: 0,
    max: 60,
    step: 1,
    onChange: set('nspl')
  }), React.createElement(LSlider, {
    id: "f-sl",
    label: "Loss per splice",
    value: p.splLoss,
    min: 0.02,
    max: 0.5,
    step: 0.01,
    unit: "dB",
    onChange: set('splLoss')
  }), React.createElement(LSelect, {
    id: "f-sp",
    label: "Passive splitter",
    value: p.splitN,
    options: [1, 2, 4, 8, 16, 32, 64].map(function (n) {
      return [n, n === 1 ? 'None' : '1:' + n + ' (' + F.splitIL(n).toFixed(1) + ' dB)'];
    }),
    onChange: set('splitN')
  }), React.createElement(LSlider, {
    id: "f-ex",
    label: "Other losses",
    value: p.extra,
    min: 0,
    max: 5,
    step: 0.1,
    unit: "dB",
    onChange: set('extra'),
    hint: "Patch panels, bends, attenuators"
  }), React.createElement(LSlider, {
    id: "f-m",
    label: "Design margin",
    value: p.margin,
    min: 0,
    max: 10,
    step: 0.5,
    unit: "dB",
    onChange: set('margin'),
    hint: "Kept for ageing, repair splices and temperature"
  })))), React.createElement("div", {
    className: "grid gap-4 grid-cols-[minmax(0,1fr)] min-w-0"
  }, React.createElement(Warn, {
    list: b.warn,
    tone: b.margin < 0 ? 'r' : 'am'
  }), React.createElement(Box, {
    title: "Optical transmission path",
    right: React.createElement("span", {
      className: "mono text-[12px]",
      style: {
        color: status[1]
      }
    }, status[0])
  }, React.createElement(FoPath, {
    p: p,
    b: b
  }), React.createElement("div", {
    className: "grid grid-cols-2 md:grid-cols-4 gap-2 mt-2"
  }, React.createElement(Readout, {
    label: "Total link loss",
    value: b.loss.toFixed(2),
    unit: "dB",
    color: "a",
    big: true
  }), React.createElement(Readout, {
    label: "Received power (min launch)",
    value: b.prx.toFixed(1),
    unit: "dBm",
    color: b.margin < 0 ? 'r' : 'g',
    big: true
  }), React.createElement(Readout, {
    label: "Power margin",
    value: b.margin.toFixed(1),
    unit: "dB",
    color: b.margin < 0 ? 'r' : b.avail < 0 ? 'a' : 'g',
    big: true
  }), React.createElement(Readout, {
    label: "After design margin",
    value: b.avail.toFixed(1),
    unit: "dB",
    color: b.avail < 0 ? 'a' : 'g',
    hint: "Margin minus the design margin; zero or more is required"
  }), React.createElement(Readout, {
    label: "Link budget (Tx min \u2212 sensitivity)",
    value: b.budget.toFixed(1),
    unit: "dB",
    color: "c"
  }), React.createElement(Readout, {
    label: "Received power (max launch)",
    value: b.prxMax.toFixed(1),
    unit: "dBm",
    color: b.prxMax > p.over ? 'a' : 'c',
    hint: "Compare with the overload level"
  }), React.createElement(Readout, {
    label: "Fixed losses (not length)",
    value: (b.loss - b.a * p.km).toFixed(2),
    unit: "dB",
    color: "c"
  }), React.createElement(Readout, {
    label: "Longest span at this design margin",
    value: b.maxKm.toFixed(1),
    unit: "km",
    color: "c"
  }))), React.createElement(Box, {
    title: "Power level along the link",
    right: React.createElement(Pill, {
      color: "var(--cyan)"
    }, "dBm")
  }, React.createElement(FoLevels, {
    p: p,
    b: b
  }), React.createElement("div", {
    className: "d text-[12px] mt-2"
  }, "Each bar drops by the loss of one element. The final level must stay above the red line (sensitivity) and below the amber line (overload).")), React.createElement("div", {
    className: "grid gap-4 grid-cols-[minmax(0,1fr)] xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]"
  }, React.createElement(Box, {
    title: "Loss budget table"
  }, React.createElement("div", {
    className: "inset"
  }, b.parts.map(function (x, i) {
    return React.createElement("div", {
      key: i,
      className: "grid gap-2 px-2 py-1 text-[12.5px] grid-cols-[minmax(0,1fr)]",
      style: {
        gridTemplateColumns: 'minmax(0,1fr) 64px',
        borderBottom: '1px solid #1b2128'
      }
    }, React.createElement("span", {
      className: "min-w-0"
    }, x[0]), React.createElement("span", {
      className: "mono text-right a"
    }, x[1].toFixed(2), " dB"));
  }), React.createElement("div", {
    className: "grid gap-2 px-2 py-1 text-[12.5px] font-semibold grid-cols-[minmax(0,1fr)]",
    style: {
      gridTemplateColumns: 'minmax(0,1fr) 64px'
    }
  }, React.createElement("span", null, "Total"), React.createElement("span", {
    className: "mono text-right c"
  }, b.loss.toFixed(2), " dB"))), React.createElement("div", {
    className: "mono d text-[12px] mt-2"
  }, "P_rx = ", p.tx, " \u2212 ", b.loss.toFixed(2), " = ", b.prx.toFixed(2), " dBm", React.createElement("br", null), "Margin = ", b.prx.toFixed(2), " \u2212 (", p.sens, ") = ", b.margin.toFixed(2), " dB")), React.createElement(Box, {
    title: "How the margin shrinks with length"
  }, React.createElement(FoSweep, {
    p: p,
    b: b
  }))))), React.createElement(Assump, {
    items: LAB_LEARN.fo.assump,
    limits: LAB_LEARN.fo.limits
  }));
}
