// Engineering Lab: drive-test visualiser
// Recovered from CommsLab v34 (main script lines 21920-22966).
import * as React from 'react';
import { mwAxis } from './microwave.js';
import { Assump, Box, LSelect, LSlider, Pill, Seg, SimShell, SimTag, pwrColor, useCanvasDraw } from './lab-ui.js';
import { LAB_LEARN, LAB_SIMS } from './lab-content.js';
import { LAB } from './lab-models.js';
import { Icon, Readout } from '../ui/primitives.js';
import { clamp } from '../core/units.js';
import { useCallback, useEffect, useMemo, useRef, useState } from '../core/react-hooks.js';
import { _defineProperty, _objectSpread, _slicedToArray, _toConsumableArray } from '../core/helpers.js';

export var DT_COL = ['#4fd1e8', '#e6b450', '#b48ead', '#d98880'];
export var DtMap = React.memo(function DtMap(_ref162) {
  var p = _ref162.p,
    run = _ref162.run,
    heat = _ref162.heat,
    idx = _ref162.idx,
    onPick = _ref162.onPick;
  var ext = LAB.dt.extent(p),
    cells = run.cells,
    S = run.smp,
    cur = S[idx];
  var bg = useMemo(function () {
    var c = document.createElement('canvas');
    c.width = heat.cols;
    c.height = heat.rows;
    var g = c.getContext('2d');
    for (var r = 0; r < heat.rows; r++) for (var q = 0; q < heat.cols; q++) {
      g.fillStyle = pwrColor(heat.g[r * heat.cols + q], -120, -70);
      g.fillRect(q, heat.rows - 1 - r, 1, 1);
    }
    return c;
  }, [heat]);
  var cv = useCanvasDraw(function (g, w, h) {
    var sx = w / ext.W,
      sy = h / ext.H,
      X = function X(x) {
        return x * sx;
      },
      Y = function Y(y) {
        return h - y * sy;
      };
    g.fillStyle = '#0a0d10';
    g.fillRect(0, 0, w, h);
    g.imageSmoothingEnabled = true;
    g.globalAlpha = 0.62;
    g.drawImage(bg, 0, 0, w, h);
    g.globalAlpha = 1;
    var hz = LAB.dt.holeZone(p);
    if (p.hole > 0) {
      g.strokeStyle = 'rgba(255,255,255,.55)';
      g.setLineDash([5, 4]);
      g.lineWidth = 1.2;
      g.beginPath();
      g.arc(X(hz.x), Y(hz.y), hz.r * sx, 0, 6.283);
      g.stroke();
      g.setLineDash([]);
      g.fillStyle = 'rgba(255,255,255,.75)';
      g.font = '10px sans-serif';
      g.textAlign = 'center';
      g.fillText('shadow zone', X(hz.x), Y(hz.y) + hz.r * sx + 12);
    }
    g.lineCap = 'round';
    g.lineJoin = 'round';
    g.strokeStyle = 'rgba(225,230,236,.35)';
    g.lineWidth = 2;
    g.beginPath();
    S.forEach(function (s, i) {
      i ? g.lineTo(X(s.x), Y(s.y)) : g.moveTo(X(s.x), Y(s.y));
    });
    g.stroke();
    g.lineWidth = 5;
    for (var i = 1; i <= idx; i++) {
      g.strokeStyle = pwrColor(S[i].rsrp, -120, -70);
      g.beginPath();
      g.moveTo(X(S[i - 1].x), Y(S[i - 1].y));
      g.lineTo(X(S[i].x), Y(S[i].y));
      g.stroke();
    }
    run.events.forEach(function (e) {
      if (e.kind === 'HO' && e.k <= idx) {
        var s = S[e.k];
        g.fillStyle = '#e6b450';
        g.strokeStyle = '#000';
        g.lineWidth = 1;
        g.beginPath();
        g.arc(X(s.x), Y(s.y), 4.5, 0, 6.283);
        g.fill();
        g.stroke();
      }
      if (e.kind === 'RLF' && e.k <= idx) {
        var _s = S[e.k];
        g.strokeStyle = '#ff6b6b';
        g.lineWidth = 2;
        g.beginPath();
        g.moveTo(X(_s.x) - 5, Y(_s.y) - 5);
        g.lineTo(X(_s.x) + 5, Y(_s.y) + 5);
        g.moveTo(X(_s.x) + 5, Y(_s.y) - 5);
        g.lineTo(X(_s.x) - 5, Y(_s.y) + 5);
        g.stroke();
      }
    });
    cells.forEach(function (c, i) {
      if (i === cur.srv) return;
      g.strokeStyle = 'rgba(225,230,236,.28)';
      g.setLineDash([3, 4]);
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(X(cur.x), Y(cur.y));
      g.lineTo(X(c.x), Y(c.y));
      g.stroke();
      g.setLineDash([]);
    });
    var sc = cells[cur.srv];
    g.strokeStyle = DT_COL[cur.srv];
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(X(cur.x), Y(cur.y));
    g.lineTo(X(sc.x), Y(sc.y));
    g.stroke();
    cells.forEach(function (c, i) {
      var x = X(c.x),
        y = Y(c.y);
      g.fillStyle = '#0b0e11';
      g.strokeStyle = DT_COL[i];
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(x, y - 11);
      g.lineTo(x + 8, y + 7);
      g.lineTo(x - 8, y + 7);
      g.closePath();
      g.fill();
      g.stroke();
      g.fillStyle = DT_COL[i];
      g.font = '600 12px sans-serif';
      g.textAlign = 'center';
      g.fillText(c.id, x, y - 15);
      g.font = '10px sans-serif';
      g.fillStyle = 'rgba(225,230,236,.8)';
      g.fillText('PCI ' + c.pci, x, y + 19);
    });
    g.fillStyle = '#fff';
    g.strokeStyle = '#000';
    g.lineWidth = 2;
    g.beginPath();
    g.arc(X(cur.x), Y(cur.y), 7, 0, 6.283);
    g.fill();
    g.stroke();
    g.fillStyle = '#000';
    g.beginPath();
    g.arc(X(cur.x), Y(cur.y), 2.5, 0, 6.283);
    g.fill();
    g.fillStyle = 'rgba(255,255,255,.85)';
    g.font = '600 10px monospace';
    g.textAlign = 'left';
    g.fillText('SIMULATED', 8, 14);
  });
  var click = function click(e) {
    var b = e.currentTarget.getBoundingClientRect(),
      x = (e.clientX - b.left) / b.width * ext.W,
      y = (1 - (e.clientY - b.top) / b.height) * ext.H;
    var best = 0,
      bd = 1e18;
    S.forEach(function (s, i) {
      var d = Math.pow(s.x - x, 2) + Math.pow(s.y - y, 2);
      if (d < bd) {
        bd = d;
        best = i;
      }
    });
    onPick(S[best].s);
  };
  return React.createElement("canvas", {
    ref: cv,
    role: "img",
    "aria-label": "Map of the synthetic drive test route. Vehicle at ".concat(cur.s.toFixed(0), " m, served by cell ").concat(cells[cur.srv].id, ", RSRP ").concat(cur.rsrp.toFixed(1), " dBm. Click the map to move the vehicle."),
    onClick: click,
    style: {
      width: '100%',
      aspectRatio: ext.W + '/' + ext.H,
      display: 'block',
      border: '1px solid var(--line)',
      cursor: 'pointer',
      touchAction: 'pan-y'
    }
  });
});
export var DtCharts = React.memo(function DtCharts(_ref163) {
  var p = _ref163.p,
    run = _ref163.run,
    idx = _ref163.idx,
    rep = _ref163.rep;
  var S = run.smp,
    tot = run.total,
    W = 760,
    L = 48,
    R = 12,
    step = Math.max(1, Math.floor(S.length / 300)),
    pts = S.filter(function (_, i) {
      return i % step === 0 || i === S.length - 1;
    });
  var X = function X(s) {
      return L + s / tot * (W - L - R);
    },
    holes = rep.holes,
    hos = run.events.filter(function (e) {
      return e.kind === 'HO';
    }),
    rl = run.events.filter(function (e) {
      return e.kind === 'RLF';
    });
  var mk = function mk(H, T, B, ymin, ymax) {
    var Y = function Y(v) {
      return T + (1 - (clamp(v, ymin, ymax) - ymin) / (ymax - ymin)) * (H - T - B);
    };
    return Y;
  };
  var H1 = 230,
    T1 = 12,
    B1 = 26,
    Y1 = mk(H1, T1, B1, -130, -55),
    H2 = 150,
    T2 = 10,
    B2 = 28,
    Y2 = mk(H2, T2, B2, -12, 36);
  var xt = mwAxis(0, tot, 6),
    line = function line(f, Y) {
      return pts.map(function (s, i) {
        return (i ? 'L' : 'M') + X(s.s).toFixed(1) + ' ' + Y(f(s)).toFixed(1);
      }).join(' ');
    };
  var ov = function ov(H, T, B, Y, thr) {
    return React.createElement("g", null, holes.map(function (h, i) {
      return React.createElement("rect", {
        key: i,
        x: X(h.from),
        y: T,
        width: Math.max(2, X(h.to) - X(h.from)),
        height: H - T - B,
        fill: "rgba(255,107,107,.16)"
      });
    }), hos.map(function (e, i) {
      return React.createElement("line", {
        key: i,
        x1: X(e.s),
        x2: X(e.s),
        y1: T,
        y2: H - B,
        stroke: "var(--amber)",
        strokeDasharray: "2 3"
      });
    }), rl.map(function (e, i) {
      return React.createElement("line", {
        key: i,
        x1: X(e.s),
        x2: X(e.s),
        y1: T,
        y2: H - B,
        stroke: "var(--red)",
        strokeWidth: "1.5"
      });
    }), React.createElement("line", {
      x1: L,
      x2: W - R,
      y1: Y(thr),
      y2: Y(thr),
      stroke: "var(--red)",
      strokeDasharray: "5 4",
      opacity: ".8"
    }), React.createElement("line", {
      x1: X(S[idx].s),
      x2: X(S[idx].s),
      y1: T,
      y2: H - B,
      stroke: "#fff",
      strokeWidth: "1.5"
    }));
  };
  return React.createElement("div", {
    className: "grid gap-3 grid-cols-[minmax(0,1fr)]"
  }, React.createElement("svg", {
    viewBox: "0 0 ".concat(W, " ").concat(H1),
    role: "img",
    "aria-label": "RSRP of every cell along the route. The serving cell is drawn thick.",
    style: {
      width: '100%',
      display: 'block',
      background: '#0a0d10',
      border: '1px solid var(--line)'
    }
  }, mwAxis(-130, -55, 5).map(function (v) {
    return React.createElement("g", {
      key: v
    }, React.createElement("line", {
      x1: L,
      x2: W - R,
      y1: Y1(v),
      y2: Y1(v),
      stroke: "#1b2128"
    }), React.createElement("text", {
      x: L - 5,
      y: Y1(v) + 3,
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
      y1: T1,
      y2: H1 - B1,
      stroke: "#14191f"
    }), React.createElement("text", {
      x: X(v),
      y: H1 - B1 + 13,
      fontSize: "10",
      textAnchor: "middle",
      fill: "var(--dim)",
      fontFamily: "var(--mono)"
    }, v));
  }), React.createElement("text", {
    x: (W + L) / 2,
    y: H1 - 3,
    fontSize: "10.5",
    textAnchor: "middle",
    fill: "var(--dim)",
    fontFamily: "var(--sans)"
  }, "Distance along route (m)"), React.createElement("text", {
    x: "11",
    y: (H1 - B1 + T1) / 2,
    fontSize: "10.5",
    fill: "var(--dim)",
    fontFamily: "var(--sans)",
    transform: "rotate(-90 11 ".concat((H1 - B1 + T1) / 2, ")"),
    textAnchor: "middle"
  }, "RSRP (dBm)"), ov(H1, T1, B1, Y1, p.thrRsrp), run.cells.map(function (c, i) {
    return React.createElement("path", {
      key: i,
      d: line(function (s) {
        return s.r[i];
      }, Y1),
      fill: "none",
      stroke: DT_COL[i],
      strokeWidth: "1",
      opacity: ".55"
    });
  }), React.createElement("path", {
    d: line(function (s) {
      return s.rsrp;
    }, Y1),
    fill: "none",
    stroke: "#fff",
    strokeWidth: "2.2"
  }), React.createElement("g", {
    fontSize: "10.5",
    fontFamily: "var(--sans)",
    fill: "var(--dim)"
  }, run.cells.map(function (c, i) {
    return React.createElement("g", {
      key: i
    }, React.createElement("line", {
      x1: L + 8 + i * 46,
      x2: L + 22 + i * 46,
      y1: T1 + 8,
      y2: T1 + 8,
      stroke: DT_COL[i],
      strokeWidth: "2"
    }), React.createElement("text", {
      x: L + 26 + i * 46,
      y: T1 + 11
    }, c.id));
  }), React.createElement("line", {
    x1: L + 200,
    x2: L + 214,
    y1: T1 + 8,
    y2: T1 + 8,
    stroke: "#fff",
    strokeWidth: "2.2"
  }), React.createElement("text", {
    x: L + 218,
    y: T1 + 11
  }, "serving"))), React.createElement("svg", {
    viewBox: "0 0 ".concat(W, " ").concat(H2),
    role: "img",
    "aria-label": "SINR of the serving cell along the route",
    style: {
      width: '100%',
      display: 'block',
      background: '#0a0d10',
      border: '1px solid var(--line)'
    }
  }, mwAxis(-10, 35, 4).map(function (v) {
    return React.createElement("g", {
      key: v
    }, React.createElement("line", {
      x1: L,
      x2: W - R,
      y1: Y2(v),
      y2: Y2(v),
      stroke: v === 0 ? '#3a434d' : '#1b2128'
    }), React.createElement("text", {
      x: L - 5,
      y: Y2(v) + 3,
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
      y1: T2,
      y2: H2 - B2,
      stroke: "#14191f"
    }), React.createElement("text", {
      x: X(v),
      y: H2 - B2 + 13,
      fontSize: "10",
      textAnchor: "middle",
      fill: "var(--dim)",
      fontFamily: "var(--mono)"
    }, v));
  }), React.createElement("text", {
    x: "11",
    y: (H2 - B2 + T2) / 2,
    fontSize: "10.5",
    fill: "var(--dim)",
    fontFamily: "var(--sans)",
    transform: "rotate(-90 11 ".concat((H2 - B2 + T2) / 2, ")"),
    textAnchor: "middle"
  }, "SINR (dB)"), ov(H2, T2, B2, Y2, p.thrSinr), React.createElement("path", {
    d: line(function (s) {
      return s.sinr;
    }, Y2),
    fill: "none",
    stroke: "var(--cyan)",
    strokeWidth: "1.8"
  }), React.createElement("text", {
    x: W - R - 4,
    y: H2 - 6,
    fontSize: "10.5",
    textAnchor: "end",
    fill: "var(--dim)",
    fontFamily: "var(--sans)"
  }, "Amber dashes: handovers. Red line: radio link failure. Red band: problem segment. White line: vehicle.")));
});
export var DtReport = React.memo(function DtReport(_ref164) {
  var p = _ref164.p,
    run = _ref164.run,
    rep = _ref164.rep;
  var names = run.cells.map(function (c) {
      return c.id;
    }),
    F = [];
  rep.holes.forEach(function (h) {
    F.push("Segment ".concat(h.from.toFixed(0), " to ").concat((h.from + h.len).toFixed(0), " m (").concat(h.len.toFixed(0), " m long) is ").concat(h.kind, ": lowest RSRP ").concat(h.minRsrp.toFixed(1), " dBm, lowest SINR ").concat(h.minSinr.toFixed(1), " dB, served by cell ").concat(h.srv, "; the strongest other cell is ").concat(h.dom, " at ").concat(h.domRsrp.toFixed(1), " dBm. ") + (h.kind === 'coverage-limited' ? 'The wanted signal is too weak. Options: raise power or lift the antenna where it does not cause overshoot, change tilt or azimuth toward the road, or add a small cell.' : "Signal is adequate but cell ".concat(h.dom, " is competing. Options: reduce overshoot of cell ").concat(h.dom, " (down-tilt, lower power), or review neighbour relations and PCI planning.")));
  });
  if (rep.pp > 0) F.push("".concat(rep.pp, " ping-pong handover").concat(rep.pp > 1 ? 's' : '', " (back to the previous cell within 5 s). Increase the A3 offset or time-to-trigger, or reduce the overlap between the two cells."));
  if (rep.rlf > 0) F.push("".concat(rep.rlf, " radio link failure").concat(rep.rlf > 1 ? 's' : '', " (SINR below ").concat(p.rlf, " dB for 1 s). Typical causes: a coverage hole, or handover that happens too late for the vehicle speed (").concat(p.speed, " km/h)."));
  if (!F.length) F.push('No segment broke the thresholds and no radio link failure occurred in this simulated run.');
  return React.createElement("div", {
    className: "grid gap-3 grid-cols-[minmax(0,1fr)]"
  }, React.createElement("div", {
    className: "grid grid-cols-2 md:grid-cols-4 gap-2"
  }, React.createElement(Readout, {
    label: "Route length",
    value: rep.dist.toFixed(0),
    unit: "m",
    color: "c"
  }), React.createElement(Readout, {
    label: "Duration",
    value: rep.dur.toFixed(0),
    unit: "s",
    color: "c"
  }), React.createElement(Readout, {
    label: "Samples",
    value: rep.n,
    color: "c",
    hint: "One sample every 5 m"
  }), React.createElement(Readout, {
    label: "Handovers",
    value: rep.ho,
    color: rep.pp ? 'a' : 'c'
  }), React.createElement(Readout, {
    label: "RSRP \u2265 ".concat(p.thrRsrp, " dBm"),
    value: rep.pctR.toFixed(1),
    unit: "%",
    color: rep.pctR >= 95 ? 'g' : 'a'
  }), React.createElement(Readout, {
    label: "SINR \u2265 ".concat(p.thrSinr, " dB"),
    value: rep.pctS.toFixed(1),
    unit: "%",
    color: rep.pctS >= 95 ? 'g' : 'a'
  }), React.createElement(Readout, {
    label: "RSRP mean / min",
    value: rep.rsrp.mean.toFixed(1) + ' / ' + rep.rsrp.min.toFixed(1),
    unit: "dBm",
    color: "c"
  }), React.createElement(Readout, {
    label: "SINR mean / min",
    value: rep.sinr.mean.toFixed(1) + ' / ' + rep.sinr.min.toFixed(1),
    unit: "dB",
    color: "c"
  }), React.createElement(Readout, {
    label: "RSRQ mean / min",
    value: rep.rsrq.mean.toFixed(1) + ' / ' + rep.rsrq.min.toFixed(1),
    unit: "dB",
    color: "c"
  }), React.createElement(Readout, {
    label: "Est. throughput mean",
    value: rep.tput.mean.toFixed(1),
    unit: "Mb/s",
    color: "c",
    hint: "Shannon-bounded estimate"
  }), React.createElement(Readout, {
    label: "Ping-pong",
    value: rep.pp,
    color: rep.pp ? 'a' : 'g'
  }), React.createElement(Readout, {
    label: "Radio link failures",
    value: rep.rlf,
    color: rep.rlf ? 'r' : 'g'
  })), React.createElement("div", {
    className: "overflow-x-auto"
  }, React.createElement("table", {
    className: "mono text-[12px] w-full",
    style: {
      borderCollapse: 'collapse',
      minWidth: 520
    }
  }, React.createElement("thead", null, React.createElement("tr", null, ['#', 'From (m)', 'To (m)', 'Type', 'Min RSRP', 'Min SINR', 'Serving', 'Strongest other'].map(function (c, i) {
    return React.createElement("th", {
      key: i,
      className: "lab text-left px-2 py-1",
      style: {
        borderBottom: '1px solid var(--line)'
      }
    }, c);
  }))), React.createElement("tbody", null, rep.holes.length ? rep.holes.map(function (h, i) {
    return React.createElement("tr", {
      key: i
    }, React.createElement("td", {
      className: "px-2"
    }, i + 1), React.createElement("td", {
      className: "px-2"
    }, h.from.toFixed(0)), React.createElement("td", {
      className: "px-2"
    }, (h.from + h.len).toFixed(0)), React.createElement("td", {
      className: "px-2",
      style: {
        color: h.kind === 'coverage-limited' ? 'var(--red)' : 'var(--amber)'
      }
    }, h.kind), React.createElement("td", {
      className: "px-2"
    }, h.minRsrp.toFixed(1)), React.createElement("td", {
      className: "px-2"
    }, h.minSinr.toFixed(1)), React.createElement("td", {
      className: "px-2"
    }, h.srv), React.createElement("td", {
      className: "px-2"
    }, h.dom, " (", h.domRsrp.toFixed(1), ")"));
  }) : React.createElement("tr", null, React.createElement("td", {
    className: "px-2 py-1 d",
    colSpan: 8
  }, "No problem segments of 3 samples (15 m) or more."))))), React.createElement("div", null, React.createElement("div", {
    className: "lab mb-1"
  }, "Findings"), React.createElement("ul", {
    className: "m-0 pl-5 grid gap-1.5 text-[13px] leading-snug"
  }, F.map(function (f, i) {
    return React.createElement("li", {
      key: i
    }, f);
  }))), React.createElement("div", {
    className: "d text-[11.5px]"
  }, "Simulated report. The cells, route and numbers are synthetic and do not describe any real network."));
});
export function DtSim(_ref165) {
  var store = _ref165.store,
    up = _ref165.up;
  var sim = LAB_SIMS[2],
    DT = LAB.dt;
  var _useState197 = useState(_objectSpread({}, DT.DEF)),
    _useState198 = _slicedToArray(_useState197, 2),
    p = _useState198[0],
    setP = _useState198[1],
    _useState199 = useState(0),
    _useState200 = _slicedToArray(_useState199, 2),
    pos = _useState200[0],
    setPos = _useState200[1],
    _useState201 = useState(false),
    _useState202 = _slicedToArray(_useState201, 2),
    playing = _useState202[0],
    setPlaying = _useState202[1],
    _useState203 = useState(5),
    _useState204 = _slicedToArray(_useState203, 2),
    mult = _useState204[0],
    setMult = _useState204[1];
  var area = useRef(null);
  var set = function set(k) {
    return function (v) {
      return setP(function (o) {
        return _objectSpread(_objectSpread({}, o), {}, _defineProperty({}, k, v));
      });
    };
  };
  var hk = [p.fMHz, p.ptx, p.gant, p.loss, p.hb, p.isd, p.sigma, p.hole, p.rb, p.seed];
  var heat = useMemo(function () {
    return DT.heat(p);
  }, hk);
  var run = useMemo(function () {
    return DT.run(p);
  }, [p]);
  var rep = useMemo(function () {
    return DT.report(p, run);
  }, [run, p.thrRsrp, p.thrSinr]);
  var idx = clamp(Math.round(pos / run.ds), 0, run.smp.length - 1),
    cur = run.smp[idx],
    cells = run.cells;
  useEffect(function () {
    if (pos > run.total) setPos(run.total);
  }, [run.total]);
  useEffect(function () {
    if (!playing) return;
    var raf,
      last = performance.now();
    var tick = function tick(t) {
      // leaving the module pauses the drive test (it would otherwise keep re-rendering a page nobody can see)
      if (area.current && !area.current.getClientRects().length) {
        setPlaying(false);
        return;
      }
      var dt = Math.min(0.1, (t - last) / 1000);
      last = t;
      setPos(function (x) {
        var nx = x + p.speed / 3.6 * dt * mult;
        if (nx >= run.total) {
          setPlaying(false);
          return run.total;
        }
        return nx;
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return function () {
      return cancelAnimationFrame(raf);
    };
  }, [playing, mult, p.speed, run.total]);
  var evs = run.events.filter(function (e) {
      return e.k <= idx;
    }),
    pick = useCallback(function (s) {
      setPlaying(false);
      setPos(s);
    }, []);
  var weak = cur.rsrp < p.thrRsrp,
    intf = !weak && cur.sinr < p.thrSinr;
  var order = cells.map(function (c, i) {
    return {
      c: c,
      i: i,
      v: cur.r[i]
    };
  }).sort(function (a, b) {
    return b.v - a.v;
  });
  var gps = [cur.y / 111320, cur.x / 111320];
  var lockOpts = [[-1, 'Automatic (handover on)']].concat(_toConsumableArray(cells.map(function (c, i) {
    return [i, 'Locked to cell ' + c.id];
  })));
  var bands = DT.BANDS;
  return React.createElement(SimShell, {
    sim: sim,
    params: p,
    setParams: function setParams(q) {
      setP(q);
      setPos(0);
      setPlaying(false);
    },
    def: DT.DEF,
    scen: DT.SCEN,
    store: store,
    up: up
  }, React.createElement("div", {
    className: "inset px-3 py-2 mb-3 text-[12.5px] leading-snug",
    style: {
      borderColor: '#6b5522'
    }
  }, React.createElement("b", {
    className: "a"
  }, "All measurements are simulated."), " The four cells, the road and every number come from a propagation model with pseudo-random shadowing. Nothing here is real network data."), React.createElement("div", {
    ref: area,
    className: "grid gap-4 grid-cols-[minmax(0,1fr)] lg:grid-cols-[320px_minmax(0,1fr)] items-start"
  }, React.createElement("div", {
    className: "grid gap-3 grid-cols-[minmax(0,1fr)]"
  }, React.createElement(Box, {
    title: "Vehicle"
  }, React.createElement("div", {
    className: "grid gap-3 grid-cols-[minmax(0,1fr)]"
  }, React.createElement("div", {
    className: "flex flex-wrap gap-2"
  }, React.createElement("button", {
    className: "btn ".concat(playing ? 'on am' : 'on'),
    onClick: function onClick() {
      if (pos >= run.total - 0.01) setPos(0);
      setPlaying(function (v) {
        return !v;
      });
    }
  }, React.createElement("span", {
    className: "inline-flex items-center gap-1"
  }, React.createElement(Icon, {
    name: playing ? 'Pause' : 'Play',
    size: 13
  }), playing ? 'Pause' : 'Drive')), React.createElement("button", {
    className: "btn",
    onClick: function onClick() {
      setPlaying(false);
      setPos(0);
    }
  }, React.createElement("span", {
    className: "inline-flex items-center gap-1"
  }, React.createElement(Icon, {
    name: "SkipBack",
    size: 13
  }), "Start"))), React.createElement(LSlider, {
    id: "t-pos",
    label: "Vehicle position along route",
    value: Math.round(cur.s),
    min: 0,
    max: Math.floor(run.total / 5) * 5,
    step: 5,
    unit: "m",
    onChange: function onChange(v) {
      setPlaying(false);
      setPos(v);
    }
  }), React.createElement(LSlider, {
    id: "t-sp",
    label: "Vehicle speed",
    value: p.speed,
    min: 10,
    max: 120,
    step: 5,
    unit: "km/h",
    onChange: set('speed'),
    hint: "Changes how long each location lasts, so it changes handover timing"
  }), React.createElement(Seg, {
    label: "Playback rate",
    value: mult,
    options: [[1, '1×'], [5, '5×'], [20, '20×']],
    onChange: setMult
  }), React.createElement(LSelect, {
    id: "t-lock",
    label: "Serving cell",
    value: p.lock,
    options: lockOpts,
    onChange: set('lock'),
    hint: "Lock the phone to one cell to see what happens without handover"
  }))), React.createElement(Box, {
    title: "Network and signal conditions"
  }, React.createElement("div", {
    className: "grid gap-3 grid-cols-[minmax(0,1fr)]"
  }, React.createElement(LSelect, {
    id: "t-band",
    label: "Carrier frequency",
    value: p.fMHz,
    options: bands,
    onChange: set('fMHz')
  }), React.createElement(LSlider, {
    id: "t-ptx",
    label: "Cell transmit power",
    value: p.ptx,
    min: 30,
    max: 49,
    step: 1,
    unit: "dBm",
    onChange: set('ptx')
  }), React.createElement(LSlider, {
    id: "t-isd",
    label: "Site spacing scale",
    value: p.isd,
    min: 500,
    max: 2000,
    step: 50,
    unit: "m",
    onChange: set('isd'),
    hint: "Moves the sites apart; the route grows with it"
  }), React.createElement(LSlider, {
    id: "t-hb",
    label: "Antenna height above rooftops",
    value: p.hb,
    min: 5,
    max: 40,
    step: 1,
    unit: "m",
    onChange: set('hb')
  }), React.createElement(LSlider, {
    id: "t-sg",
    label: "Shadow fading (standard deviation)",
    value: p.sigma,
    min: 0,
    max: 10,
    step: 0.5,
    unit: "dB",
    onChange: set('sigma')
  }), React.createElement(LSlider, {
    id: "t-ho",
    label: "Shadow-zone depth",
    value: p.hole,
    min: 0,
    max: 35,
    step: 1,
    unit: "dB",
    onChange: set('hole')
  }))), React.createElement(Box, {
    title: "Interference"
  }, React.createElement("div", {
    className: "grid gap-3 grid-cols-[minmax(0,1fr)]"
  }, React.createElement(LSlider, {
    id: "t-ld",
    label: "Neighbour-cell load",
    value: p.load,
    min: 0,
    max: 100,
    step: 5,
    unit: "%",
    onChange: set('load')
  }), React.createElement(LSlider, {
    id: "t-ol",
    label: "Serving-cell load",
    value: p.own,
    min: 0,
    max: 100,
    step: 5,
    unit: "%",
    onChange: set('own'),
    hint: "Changes RSRQ, not SINR"
  }), React.createElement(LSlider, {
    id: "t-ri",
    label: "External noise rise",
    value: p.rise,
    min: 0,
    max: 20,
    step: 1,
    unit: "dB",
    onChange: set('rise')
  }))), React.createElement(Box, {
    title: "Handover and thresholds"
  }, React.createElement("div", {
    className: "grid gap-3 grid-cols-[minmax(0,1fr)]"
  }, React.createElement(LSlider, {
    id: "t-a3",
    label: "A3 offset",
    value: p.a3,
    min: 0,
    max: 10,
    step: 0.5,
    unit: "dB",
    onChange: set('a3')
  }), React.createElement(LSelect, {
    id: "t-ttt",
    label: "Time-to-trigger",
    value: p.ttt,
    options: DT.TTT.map(function (x) {
      return [x, x + ' ms'];
    }),
    onChange: set('ttt')
  }), React.createElement(LSlider, {
    id: "t-tr",
    label: "RSRP threshold",
    value: p.thrRsrp,
    min: -120,
    max: -85,
    step: 1,
    unit: "dBm",
    onChange: set('thrRsrp')
  }), React.createElement(LSlider, {
    id: "t-ts",
    label: "SINR threshold",
    value: p.thrSinr,
    min: -5,
    max: 15,
    step: 1,
    unit: "dB",
    onChange: set('thrSinr')
  })))), React.createElement("div", {
    className: "grid gap-4 grid-cols-[minmax(0,1fr)] min-w-0"
  }, React.createElement(Box, {
    title: "Route map",
    right: React.createElement(React.Fragment, null, React.createElement(Pill, {
      color: "var(--cyan)"
    }, "CLICK MAP TO MOVE"), React.createElement(SimTag, {
      text: "SIMULATED DATA"
    }))
  }, React.createElement(DtMap, {
    p: p,
    run: run,
    heat: heat,
    idx: idx,
    onPick: pick
  }), React.createElement("div", {
    className: "flex flex-wrap items-center gap-3 mt-2 text-[12px] d"
  }, React.createElement("span", null, "Background: best-server RSRP"), React.createElement("span", {
    className: "mono"
  }, "\u2212120"), React.createElement("span", {
    style: {
      width: 110,
      height: 10,
      background: 'linear-gradient(90deg,' + [0, .25, .5, .75, 1].map(function (t) {
        return pwrColor(-120 + t * 50, -120, -70);
      }).join(',') + ')'
    }
  }), React.createElement("span", {
    className: "mono"
  }, "\u221270 dBm"), React.createElement("span", null, "Triangles: cells. Coloured trail: logged RSRP. Amber dot: handover. Red cross: radio link failure."))), React.createElement(Box, {
    title: "Test phone display",
    right: React.createElement(SimTag, {
      text: "SIMULATED DATA"
    })
  }, React.createElement("div", {
    className: "flex flex-wrap gap-2 mb-2"
  }, weak && React.createElement(Pill, {
    color: "var(--red)"
  }, "COVERAGE HOLE"), intf && React.createElement(Pill, {
    color: "var(--amber)"
  }, "INTERFERENCE"), !weak && !intf && React.createElement(Pill, {
    color: "var(--green)"
  }, "SERVICE OK"), evs.length > 0 && cur.t - evs[evs.length - 1].t < 2 && React.createElement(Pill, {
    color: "var(--cyan)"
  }, evs[evs.length - 1].kind === 'HO' ? 'HANDOVER' : evs[evs.length - 1].kind)), React.createElement("div", {
    className: "grid grid-cols-2 md:grid-cols-4 gap-2"
  }, React.createElement(Readout, {
    label: "Serving cell",
    value: cells[cur.srv].id + ' · PCI ' + cells[cur.srv].pci,
    color: "g"
  }), React.createElement(Readout, {
    label: "RSRP",
    value: cur.rsrp.toFixed(1),
    unit: "dBm",
    color: weak ? 'r' : 'g',
    big: true
  }), React.createElement(Readout, {
    label: "SINR",
    value: cur.sinr.toFixed(1),
    unit: "dB",
    color: cur.sinr < p.thrSinr ? 'r' : 'g',
    big: true
  }), React.createElement(Readout, {
    label: "RSRQ",
    value: cur.rsrq.toFixed(1),
    unit: "dB",
    color: "c",
    big: true
  }), React.createElement(Readout, {
    label: "Distance to serving site",
    value: cur.dist.toFixed(0),
    unit: "m",
    color: "c"
  }), React.createElement(Readout, {
    label: "Est. throughput",
    value: cur.tput.toFixed(1),
    unit: "Mb/s",
    color: "c",
    hint: "Shannon-bounded estimate"
  }), React.createElement(Readout, {
    label: "Local position",
    value: cur.x.toFixed(0) + ', ' + cur.y.toFixed(0),
    unit: "m",
    color: "c"
  }), React.createElement(Readout, {
    label: "Sim time",
    value: cur.t.toFixed(1),
    unit: "s",
    color: "c"
  })), React.createElement("div", {
    className: "mono text-[12px] d mt-2"
  }, "SIM-GPS ", gps[0].toFixed(5), "\xB0N, ", gps[1].toFixed(5), "\xB0E (arbitrary origin; not a real location)"), React.createElement("div", {
    className: "overflow-x-auto mt-3"
  }, React.createElement("table", {
    className: "mono text-[12px] w-full",
    style: {
      borderCollapse: 'collapse',
      minWidth: 420
    }
  }, React.createElement("thead", null, React.createElement("tr", null, ['Cell', 'PCI', 'RSRP (dBm)', 'vs serving (dB)', 'Distance (m)', 'Role'].map(function (c, i) {
    return React.createElement("th", {
      key: i,
      className: "lab text-left px-2 py-1",
      style: {
        borderBottom: '1px solid var(--line)'
      }
    }, c);
  }))), React.createElement("tbody", null, order.map(function (o) {
    var isS = o.i === cur.srv,
      dl = o.v - cur.rsrp,
      a3 = !isS && dl > p.a3 && p.lock < 0;
    return React.createElement("tr", {
      key: o.i
    }, React.createElement("td", {
      className: "px-2",
      style: {
        color: DT_COL[o.i]
      }
    }, o.c.id), React.createElement("td", {
      className: "px-2"
    }, o.c.pci), React.createElement("td", {
      className: "px-2"
    }, o.v.toFixed(1)), React.createElement("td", {
      className: "px-2"
    }, isS ? '—' : (dl > 0 ? '+' : '') + dl.toFixed(1)), React.createElement("td", {
      className: "px-2"
    }, Math.hypot(cur.x - o.c.x, cur.y - o.c.y).toFixed(0)), React.createElement("td", {
      className: "px-2",
      style: {
        color: isS ? 'var(--green)' : a3 ? 'var(--amber)' : 'var(--dim)'
      }
    }, isS ? 'serving' : a3 ? 'A3 condition true' : 'neighbour'));
  }))))), React.createElement(Box, {
    title: "Measurements along the route"
  }, React.createElement(DtCharts, {
    p: p,
    run: run,
    idx: idx,
    rep: rep
  })), React.createElement("div", {
    className: "grid gap-4 grid-cols-[minmax(0,1fr)]"
  }, React.createElement(Box, {
    title: "Simulated drive-test report",
    right: React.createElement(SimTag, {
      text: "SIMULATED DATA"
    })
  }, React.createElement(DtReport, {
    p: p,
    run: run,
    rep: rep
  })), React.createElement(Box, {
    title: "Event log (up to the vehicle)"
  }, React.createElement("div", {
    className: "grid gap-1 grid-cols-[minmax(0,1fr)] text-[12px] mono max-h-[260px] overflow-y-auto md:grid-cols-2"
  }, evs.length ? evs.map(function (e, i) {
    return React.createElement("div", {
      key: i,
      className: "inset px-2 py-1"
    }, React.createElement("span", {
      className: "d"
    }, e.t.toFixed(1), " s \xB7 ", e.s.toFixed(0), " m"), React.createElement("br", null), React.createElement("span", {
      style: {
        color: e.kind === 'HO' ? 'var(--amber)' : e.kind === 'RLF' ? 'var(--red)' : 'var(--cyan)'
      }
    }, e.kind === 'HO' ? 'Handover' : e.kind === 'RLF' ? 'Radio link failure' : 'Re-establishment'), e.kind !== 'RLF' && React.createElement("span", null, " ", cells[e.from].id, " \u2192 ", cells[e.to].id), e.kind === 'RLF' && React.createElement("span", null, " on ", cells[e.from].id));
  }) : React.createElement("div", {
    className: "d"
  }, "No events yet. Press Drive.")))))), React.createElement(Assump, {
    items: LAB_LEARN.dt.assump,
    limits: LAB_LEARN.dt.limits
  }));
}
