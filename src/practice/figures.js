// Antenna / waveguide / line figures and the "try these numbers" panel
// Recovered from CommsLab v34 (main script lines 13142-14309).
import * as React from 'react';
import { DEP } from './problem-data.js';
import { Icon } from '../ui/primitives.js';
import { _slicedToArray, _toConsumableArray } from '../core/helpers.js';

export var FIG = {};
FIG.kind = {
  F113: 'wgx',
  F114: 'wgl',
  F115: 'wgl',
  F116: 'wgl',
  F118: 'fray',
  F119: 'fcone',
  F120: 'flink',
  F109: 'helix',
  F110: 'dish',
  F111: 'horn',
  F68: 'twin',
  F69: 'coax'
};
FIG.lab = {
  F120: {
    pt: 'P_{t}',
    a: 'α',
    l: 'L',
    x: 'Connectors and splices'
  }
};
FIG.cl = function (x, lo, hi) {
  return Math.min(hi, Math.max(lo, x));
};
FIG.symOf = {
  F69: {
    1: 'Velocity factor'
  }
};
FIG.sym = function (p) {
  return FIG.symOf[p.fid] && FIG.symOf[p.fid][p.target.idx] || String(p.target.label).split(' = ')[0];
};
FIG.has = function (p) {
  return !!(p && p.fid && FIG.kind[p.fid] && p.v && p.target && Array.isArray(p.given));
};
FIG.t = function (p, k) {
  var g = p.given.find(function (x) {
    return x.k === k;
  });
  if (!g) return '';
  var lab = FIG.lab[p.fid] && FIG.lab[p.fid][k] || g.label;
  return lab + ' = ' + (g.txt ? String(g.val) : DEP.withUnit(g.val, g.unit));
};
FIG.geo = function (p) {
  var v = p.v,
    c = FIG.cl,
    k = FIG.kind[p.fid],
    n = function n(x) {
      return Number.isFinite(+x) ? +x : 1;
    };
  if (k === 'wgx') return {
    aspect: c(n(v.a) / n(v.b), 1.2, 3),
    m: c(Math.round(n(v.m)), 1, 4),
    n: c(Math.round(n(v.n)), 0, 3)
  };
  if (k === 'helix') return {
    turns: c(Math.round(n(v.n)), 2, 12),
    pitch: c(n(v.s) / n(v.d), .25, 1.5)
  };
  if (k === 'horn') return {
    aspect: c(n(v.dh) / n(v.de), .6, 2.2)
  };
  if (k === 'twin') return {
    ratio: c(n(v.d) / n(v.s), .06, .6)
  };
  if (k === 'coax') return {
    ratio: c(n(v.d) / n(v.D), .08, .8)
  };
  return {};
};
FIG.data = function (p) {
  if (!FIG.has(p)) return null;
  var t = {};
  p.given.forEach(function (g) {
    t[g.k] = FIG.t(p, g.k);
  });
  var q = FIG.sym(p) + ' = ?';
  var alt = 'Setup diagram for ' + p.name + '. Given: ' + p.given.map(function (g) {
    return FIG.t(p, g.k).replace(/[_^]\{([^}]*)\}/g, '$1');
  }).join(', ') + '. Find: ' + FIG.sym(p).replace(/[_^]\{([^}]*)\}/g, '$1') + '. The picture is schematic and not to scale.';
  return {
    kind: FIG.kind[p.fid],
    fid: p.fid,
    t: t,
    q: q,
    idx: p.target.idx,
    geo: FIG.geo(p),
    alt: alt
  };
};
FIG.strings = function (d) {
  return [].concat(_toConsumableArray(Object.values(d.t)), [d.q]);
};
export var FG_ST = '#8b96a2',
  FG_FILL = '#10151a',
  FG_GV = 'var(--cyan)',
  FG_UK = 'var(--amber)',
  FG_OK = 'var(--green)';
export function FgT(_ref106) {
  var x = _ref106.x,
    y = _ref106.y,
    t = _ref106.t,
    _ref106$fill = _ref106.fill,
    fill = _ref106$fill === void 0 ? 'var(--ink)' : _ref106$fill,
    _ref106$anchor = _ref106.anchor,
    anchor = _ref106$anchor === void 0 ? 'start' : _ref106$anchor,
    _ref106$size = _ref106.size,
    size = _ref106$size === void 0 ? 12 : _ref106$size,
    bold = _ref106.bold,
    rot = _ref106.rot;
  var parts = String(t).split(/(_\{[^}]*\}|\^\{[^}]*\})/g).filter(function (s) {
    return s !== '';
  });
  var pend = 0;
  var out = [];
  parts.forEach(function (s, i) {
    if (s.startsWith('_{') || s.startsWith('^{')) {
      var dn = s[0] === '_' ? size * .28 : -size * .38;
      out.push(React.createElement("tspan", {
        key: i,
        dy: dn - pend,
        fontSize: size * .72
      }, s.slice(2, -1)));
      pend = dn;
    } else {
      out.push(React.createElement("tspan", {
        key: i,
        dy: -pend,
        fontSize: size
      }, s));
      pend = 0;
    }
  });
  return React.createElement("text", {
    x: x,
    y: y,
    textAnchor: anchor,
    fill: fill,
    fontSize: size,
    fontFamily: "var(--sans)",
    fontWeight: bold ? 600 : 400,
    transform: rot ? "rotate(".concat(rot, " ").concat(x, " ").concat(y, ")") : undefined
  }, out);
}
export function FgDH(_ref107) {
  var x1 = _ref107.x1,
    x2 = _ref107.x2,
    y = _ref107.y,
    t = _ref107.t,
    _ref107$dy = _ref107.dy,
    dy = _ref107$dy === void 0 ? 13 : _ref107$dy,
    _ref107$col = _ref107.col,
    col = _ref107$col === void 0 ? FG_GV : _ref107$col;
  return React.createElement("g", null, React.createElement("line", {
    x1: x1,
    x2: x2,
    y1: y,
    y2: y,
    stroke: col,
    strokeWidth: "1"
  }), React.createElement("line", {
    x1: x1,
    x2: x1,
    y1: y - 4,
    y2: y + 4,
    stroke: col
  }), React.createElement("line", {
    x1: x2,
    x2: x2,
    y1: y - 4,
    y2: y + 4,
    stroke: col
  }), t && React.createElement(FgT, {
    x: (x1 + x2) / 2,
    y: y + dy,
    t: t,
    anchor: "middle",
    fill: col,
    size: 11.5
  }));
}
export function FgDV(_ref108) {
  var x = _ref108.x,
    y1 = _ref108.y1,
    y2 = _ref108.y2,
    _ref108$col = _ref108.col,
    col = _ref108$col === void 0 ? FG_GV : _ref108$col;
  return React.createElement("g", null, React.createElement("line", {
    x1: x,
    x2: x,
    y1: y1,
    y2: y2,
    stroke: col,
    strokeWidth: "1"
  }), React.createElement("line", {
    x1: x - 4,
    x2: x + 4,
    y1: y1,
    y2: y1,
    stroke: col
  }), React.createElement("line", {
    x1: x - 4,
    x2: x + 4,
    y1: y2,
    y2: y2,
    stroke: col
  }));
}
export var FgCap = function FgCap(_ref109) {
  var t = _ref109.t,
    t2 = _ref109.t2;
  return React.createElement("g", null, React.createElement(FgT, {
    x: 10,
    y: t2 ? 132 : 141,
    t: t,
    fill: "var(--dim)",
    size: 10.5
  }), t2 && React.createElement(FgT, {
    x: 10,
    y: 144,
    t: t2,
    fill: "var(--dim)",
    size: 10.5
  }));
};
export var FgQ = function FgQ(_ref110) {
  var x = _ref110.x,
    y = _ref110.y,
    d = _ref110.d,
    _ref110$anchor = _ref110.anchor,
    anchor = _ref110$anchor === void 0 ? 'start' : _ref110$anchor,
    _ref110$size = _ref110.size,
    size = _ref110$size === void 0 ? 13 : _ref110$size;
  return React.createElement(FgT, {
    x: x,
    y: y,
    t: d.q,
    fill: FG_UK,
    bold: true,
    anchor: anchor,
    size: size
  });
};
export function FgWgx(_ref111) {
  var d = _ref111.d;
  var g = d.geo,
    x0 = 20,
    y0 = 14,
    w = 130,
    h = Math.min(70, Math.max(36, w / g.aspect)),
    cols = g.m,
    rows = Math.max(g.n, 1),
    cw = w / cols,
    rh = h / rows;
  var cells = [];
  for (var i = 0; i < cols; i++) for (var j = 0; j < rows; j++) cells.push([i, j]);
  return React.createElement("g", null, React.createElement("rect", {
    x: x0,
    y: y0,
    width: w,
    height: h,
    fill: FG_FILL,
    stroke: FG_ST,
    strokeWidth: "2"
  }), Array.from({
    length: cols - 1
  }, function (_, i) {
    return React.createElement("line", {
      key: 'v' + i,
      x1: x0 + cw * (i + 1),
      x2: x0 + cw * (i + 1),
      y1: y0,
      y2: y0 + h,
      stroke: FG_ST,
      strokeDasharray: "3 3"
    });
  }), Array.from({
    length: rows - 1
  }, function (_, j) {
    return React.createElement("line", {
      key: 'h' + j,
      x1: x0,
      x2: x0 + w,
      y1: y0 + rh * (j + 1),
      y2: y0 + rh * (j + 1),
      stroke: FG_ST,
      strokeDasharray: "3 3"
    });
  }), cells.map(function (_ref112) {
    var _ref113 = _slicedToArray(_ref112, 2),
      i = _ref113[0],
      j = _ref113[1];
    return React.createElement("text", {
      key: i + '-' + j,
      x: x0 + cw * (i + .5),
      y: y0 + rh * (j + .5) + 4,
      textAnchor: "middle",
      fontSize: "12",
      fill: FG_OK,
      fontFamily: "var(--sans)"
    }, (i + j) % 2 ? '−' : '+');
  }), React.createElement(FgDH, {
    x1: x0,
    x2: x0 + w,
    y: y0 + h + 10,
    t: d.t.a
  }), React.createElement(FgDV, {
    x: x0 + w + 12,
    y1: y0,
    y2: y0 + h
  }), React.createElement(FgT, {
    x: x0 + w + 20,
    y: y0 + h / 2 + 4,
    t: d.t.b,
    fill: FG_GV,
    size: 11.5
  }), React.createElement(FgQ, {
    x: 172,
    y: 84,
    d: d
  }), React.createElement(FgT, {
    x: 172,
    y: 102,
    t: d.t.m,
    fill: FG_GV,
    size: 11.5
  }), React.createElement(FgT, {
    x: 172,
    y: 116,
    t: d.t.n,
    fill: FG_GV,
    size: 11.5
  }), React.createElement(FgCap, {
    t: "Cross-section. + and \u2212 mark the half-wave pattern:",
    t2: "m half-waves across a, n across b."
  }));
}
export function FgWgl(_ref114) {
  var d = _ref114.d;
  var zz = 'M30,96 L90,40 L150,96 L210,40 L270,96';
  return React.createElement("g", null, React.createElement("line", {
    x1: "14",
    x2: "306",
    y1: "40",
    y2: "40",
    stroke: FG_ST,
    strokeWidth: "2.5"
  }), React.createElement("line", {
    x1: "14",
    x2: "306",
    y1: "96",
    y2: "96",
    stroke: FG_ST,
    strokeWidth: "2.5"
  }), React.createElement("path", {
    d: zz,
    fill: "none",
    stroke: FG_OK,
    strokeWidth: "1.4",
    strokeDasharray: "4 3"
  }), React.createElement("polygon", {
    points: "270,96 262,88 258,97",
    fill: FG_OK
  }), React.createElement("line", {
    x1: "44",
    x2: "286",
    y1: "68",
    y2: "68",
    stroke: "var(--dim)",
    strokeDasharray: "2 4"
  }), React.createElement("polygon", {
    points: "296,68 286,64 286,72",
    fill: "var(--dim)"
  }), React.createElement(FgT, {
    x: 14,
    y: 14,
    t: d.t.f,
    fill: FG_GV,
    size: 11.5
  }), React.createElement(FgT, {
    x: 14,
    y: 28,
    t: d.t.lc,
    fill: FG_GV,
    size: 11.5
  }), d.fid === 'F114' ? React.createElement("g", null, React.createElement(FgDH, {
    x1: 90,
    x2: 210,
    y: 106,
    col: FG_UK
  }), React.createElement(FgT, {
    x: 150,
    y: 119,
    t: d.q,
    anchor: "middle",
    fill: FG_UK,
    bold: true,
    size: 13
  })) : React.createElement(FgQ, {
    x: 306,
    y: 60,
    d: d,
    anchor: "end"
  }), React.createElement(FgCap, {
    t: "Side view. Guided wave as plane waves between the walls."
  }));
}
export function FgFray(_ref115) {
  var d = _ref115.d;
  return React.createElement("g", null, React.createElement("rect", {
    x: "8",
    y: "20",
    width: "304",
    height: "32",
    fill: "#12181e"
  }), React.createElement("rect", {
    x: "8",
    y: "52",
    width: "304",
    height: "40",
    fill: "#17222b"
  }), React.createElement("rect", {
    x: "8",
    y: "92",
    width: "304",
    height: "32",
    fill: "#12181e"
  }), React.createElement("line", {
    x1: "8",
    x2: "312",
    y1: "52",
    y2: "52",
    stroke: FG_ST
  }), React.createElement("line", {
    x1: "8",
    x2: "312",
    y1: "92",
    y2: "92",
    stroke: FG_ST
  }), React.createElement(FgT, {
    x: 14,
    y: 40,
    t: d.t.ncl,
    fill: FG_GV,
    size: 11.5
  }), React.createElement(FgT, {
    x: 14,
    y: 76,
    t: d.t.nco,
    fill: FG_GV,
    size: 11.5
  }), React.createElement(FgT, {
    x: 14,
    y: 112,
    t: d.t.ncl,
    fill: FG_GV,
    size: 11.5
  }), React.createElement("line", {
    x1: "190",
    x2: "190",
    y1: "30",
    y2: "92",
    stroke: FG_ST,
    strokeDasharray: "3 3"
  }), React.createElement("line", {
    x1: "110",
    y1: "92",
    x2: "190",
    y2: "52",
    stroke: FG_OK,
    strokeWidth: "1.6"
  }), React.createElement("polygon", {
    points: "190,52 182.9,60.1 179.3,52.9",
    fill: FG_OK
  }), React.createElement("line", {
    x1: "190",
    y1: "52",
    x2: "296",
    y2: "52",
    stroke: FG_UK,
    strokeWidth: "1.4",
    strokeDasharray: "4 3"
  }), React.createElement(FgT, {
    x: 246,
    y: 44,
    t: "refracted ray",
    fill: "var(--dim)",
    size: 10.5,
    anchor: "middle"
  }), React.createElement("path", {
    d: "M190,74 A22,22 0 0 0 170.3,61.8",
    fill: "none",
    stroke: FG_UK
  }), React.createElement(FgT, {
    x: 198,
    y: 78,
    t: d.q,
    fill: FG_UK,
    bold: true,
    size: 13
  }), React.createElement(FgCap, {
    t: "Core and cladding, side view. Angle is schematic."
  }));
}
export function FgFcone(_ref116) {
  var d = _ref116.d;
  return React.createElement("g", null, React.createElement("rect", {
    x: "170",
    y: "30",
    width: "142",
    height: "20",
    fill: "#12181e"
  }), React.createElement("rect", {
    x: "170",
    y: "50",
    width: "142",
    height: "40",
    fill: "#17222b"
  }), React.createElement("rect", {
    x: "170",
    y: "90",
    width: "142",
    height: "20",
    fill: "#12181e"
  }), React.createElement("line", {
    x1: "170",
    x2: "312",
    y1: "50",
    y2: "50",
    stroke: FG_ST
  }), React.createElement("line", {
    x1: "170",
    x2: "312",
    y1: "90",
    y2: "90",
    stroke: FG_ST
  }), React.createElement("line", {
    x1: "170",
    x2: "170",
    y1: "30",
    y2: "110",
    stroke: FG_ST,
    strokeWidth: "2"
  }), React.createElement(FgT, {
    x: 178,
    y: 43,
    t: d.t.ncl,
    fill: FG_GV,
    size: 11
  }), React.createElement(FgT, {
    x: 178,
    y: 74,
    t: d.t.nco,
    fill: FG_GV,
    size: 11.5
  }), React.createElement(FgT, {
    x: 178,
    y: 103,
    t: d.t.ncl,
    fill: FG_GV,
    size: 11
  }), React.createElement("polygon", {
    points: "170,70 70,26 70,114",
    fill: FG_UK,
    opacity: ".13"
  }), React.createElement("line", {
    x1: "170",
    y1: "70",
    x2: "70",
    y2: "26",
    stroke: FG_UK,
    strokeDasharray: "4 3"
  }), React.createElement("line", {
    x1: "170",
    y1: "70",
    x2: "70",
    y2: "114",
    stroke: FG_UK,
    strokeDasharray: "4 3"
  }), React.createElement("line", {
    x1: "70",
    x2: "170",
    y1: "70",
    y2: "70",
    stroke: FG_ST,
    strokeDasharray: "2 4"
  }), React.createElement("path", {
    d: "M134,70 A36,36 0 0 1 136.6,56.6",
    fill: "none",
    stroke: FG_UK
  }), React.createElement(FgT, {
    x: 78,
    y: 64,
    t: d.q,
    fill: FG_UK,
    bold: true,
    size: 13
  }), React.createElement(FgT, {
    x: 12,
    y: 18,
    t: "air, n = 1",
    fill: "var(--dim)",
    size: 11
  }), React.createElement(FgCap, {
    t: "Light enters from air. Cone angle is schematic."
  }));
}
export function FgFlink(_ref117) {
  var d = _ref117.d;
  return React.createElement("g", null, React.createElement("rect", {
    x: "8",
    y: "48",
    width: "62",
    height: "44",
    fill: "#12261b",
    stroke: FG_OK
  }), React.createElement(FgT, {
    x: 39,
    y: 66,
    t: "TX",
    fill: FG_OK,
    bold: true,
    anchor: "middle"
  }), React.createElement(FgT, {
    x: 39,
    y: 83,
    t: d.t.pt,
    fill: FG_GV,
    size: 10.5,
    anchor: "middle"
  }), React.createElement("rect", {
    x: "250",
    y: "48",
    width: "62",
    height: "44",
    fill: "#0f2429",
    stroke: "var(--cyan)"
  }), React.createElement(FgT, {
    x: 281,
    y: 66,
    t: "RX",
    fill: "var(--cyan)",
    bold: true,
    anchor: "middle"
  }), d.idx === 1 && React.createElement(FgT, {
    x: 281,
    y: 83,
    t: d.q,
    fill: FG_UK,
    bold: true,
    size: 12,
    anchor: "middle"
  }), React.createElement("line", {
    x1: "70",
    x2: "250",
    y1: "70",
    y2: "70",
    stroke: "#e6b450",
    strokeWidth: "3"
  }), React.createElement("rect", {
    x: "157",
    y: "59",
    width: "6",
    height: "22",
    fill: "#4fd1e8",
    stroke: "#000",
    strokeWidth: ".5"
  }), React.createElement(FgT, {
    x: 108,
    y: 56,
    t: d.t.l,
    fill: FG_GV,
    size: 11.5,
    anchor: "middle"
  }), React.createElement(FgT, {
    x: 201,
    y: 56,
    t: d.t.a,
    fill: FG_GV,
    size: 11.5,
    anchor: "middle"
  }), React.createElement(FgT, {
    x: 160,
    y: 104,
    t: d.t.x,
    fill: FG_GV,
    size: 11,
    anchor: "middle"
  }), d.idx === 0 && React.createElement("g", null, React.createElement(FgDH, {
    x1: 70,
    x2: 250,
    y: 30,
    col: FG_UK
  }), React.createElement(FgT, {
    x: 160,
    y: 20,
    t: d.q,
    fill: FG_UK,
    bold: true,
    size: 13,
    anchor: "middle"
  })), React.createElement(FgCap, {
    t: "Transmitter, fiber, connectors, splices, receiver."
  }));
}
export function FgHelix(_ref118) {
  var d = _ref118.d;
  var g = d.geo,
    r = 26,
    yc = 68,
    sp = Math.min(Math.max(g.pitch * r * 1.5, 7), 150 / g.turns),
    x0 = 34,
    rx = Math.min(6, sp * .42),
    xe = x0 + (g.turns - 1) * sp;
  return React.createElement("g", null, React.createElement("rect", {
    x: "14",
    y: "20",
    width: "6",
    height: "96",
    fill: FG_ST
  }), Array.from({
    length: g.turns
  }, function (_, i) {
    return React.createElement("ellipse", {
      key: i,
      cx: x0 + i * sp,
      cy: yc,
      rx: rx,
      ry: r,
      fill: "none",
      stroke: FG_OK,
      strokeWidth: "1.5"
    });
  }), React.createElement("line", {
    x1: "20",
    x2: x0,
    y1: yc,
    y2: yc,
    stroke: FG_ST
  }), React.createElement(FgDV, {
    x: xe + rx + 14,
    y1: yc - r,
    y2: yc + r
  }), React.createElement(FgT, {
    x: xe + rx + 22,
    y: yc + 4,
    t: d.t.d,
    fill: FG_GV,
    size: 11.5
  }), React.createElement(FgDH, {
    x1: x0,
    x2: x0 + sp,
    y: yc + r + 9,
    col: FG_GV
  }), React.createElement(FgT, {
    x: x0,
    y: yc + r + 29,
    t: d.t.s,
    fill: FG_GV,
    size: 11.5
  }), React.createElement(FgT, {
    x: 34,
    y: 14,
    t: d.t.n,
    fill: FG_GV,
    size: 11.5
  }), React.createElement(FgT, {
    x: 140,
    y: 14,
    t: d.t.f,
    fill: FG_GV,
    size: 11.5
  }), React.createElement(FgQ, {
    x: xe + rx + 22,
    y: yc + r + 10,
    d: d
  }), React.createElement(FgCap, {
    t: "Helix over a ground plane. Turns drawn to scale."
  }));
}
export function FgDish(_ref119) {
  var d = _ref119.d;
  return React.createElement("g", null, React.createElement("path", {
    d: "M92,14 Q38,68 92,122",
    fill: "none",
    stroke: FG_ST,
    strokeWidth: "2.5"
  }), React.createElement("polygon", {
    points: "128,61 128,75 114,68",
    fill: FG_ST
  }), React.createElement("line", {
    x1: "128",
    y1: "68",
    x2: "150",
    y2: "68",
    stroke: FG_ST
  }), React.createElement("line", {
    x1: "92",
    y1: "14",
    x2: "114",
    y2: "68",
    stroke: FG_ST,
    strokeDasharray: "3 3",
    opacity: ".6"
  }), React.createElement("line", {
    x1: "92",
    y1: "122",
    x2: "114",
    y2: "68",
    stroke: FG_ST,
    strokeDasharray: "3 3",
    opacity: ".6"
  }), React.createElement(FgDV, {
    x: 150,
    y1: 14,
    y2: 122
  }), React.createElement(FgT, {
    x: 160,
    y: 44,
    t: d.t.d,
    fill: FG_GV,
    size: 11.5
  }), React.createElement(FgT, {
    x: 160,
    y: 62,
    t: d.t.f,
    fill: FG_GV,
    size: 11.5
  }), React.createElement(FgT, {
    x: 160,
    y: 80,
    t: d.t.e,
    fill: FG_GV,
    size: 11.5
  }), React.createElement(FgQ, {
    x: 160,
    y: 106,
    d: d
  }), React.createElement(FgCap, {
    t: "Parabolic dish with its feed at the focus. Schematic."
  }));
}
export function FgHorn(_ref120) {
  var d = _ref120.d;
  var g = d.geo,
    w = Math.min(64, Math.max(36, 60 * g.aspect)),
    x0 = 148,
    y0 = 38,
    h = 60;
  return React.createElement("g", null, React.createElement("polygon", {
    points: "14,62 40,62 110,35 110,101 40,74 14,74",
    fill: FG_FILL,
    stroke: FG_ST,
    strokeWidth: "1.6"
  }), React.createElement(FgT, {
    x: 62,
    y: 124,
    t: "side view",
    fill: "var(--dim)",
    size: 10.5,
    anchor: "middle"
  }), React.createElement("rect", {
    x: x0,
    y: y0,
    width: w,
    height: h,
    fill: FG_FILL,
    stroke: FG_ST,
    strokeWidth: "1.6"
  }), React.createElement(FgDH, {
    x1: x0,
    x2: x0 + w,
    y: y0 + h + 10,
    t: d.t.dh
  }), React.createElement(FgDV, {
    x: x0 + w + 10,
    y1: y0,
    y2: y0 + h
  }), React.createElement(FgT, {
    x: x0 + w + 16,
    y: y0 + h / 2 + 4,
    t: d.t.de,
    fill: FG_GV,
    size: 11.5
  }), React.createElement(FgT, {
    x: 14,
    y: 16,
    t: d.t.f,
    fill: FG_GV,
    size: 11.5
  }), React.createElement(FgQ, {
    x: 148,
    y: 20,
    d: d
  }), React.createElement(FgCap, {
    t: "Horn: side view, and the aperture seen from the front."
  }));
}
export function FgTwin(_ref121) {
  var d = _ref121.d;
  var g = d.geo,
    S = 90,
    r = Math.max(2.5, S * g.ratio / 2),
    cx1 = 56,
    cx2 = cx1 + S,
    cy = 64;
  return React.createElement("g", null, React.createElement("rect", {
    x: "22",
    y: "22",
    width: S + 68,
    height: "84",
    rx: "10",
    fill: "#12181e",
    stroke: FG_ST,
    strokeDasharray: "3 3"
  }), React.createElement("circle", {
    cx: cx1,
    cy: cy,
    r: r,
    fill: FG_ST
  }), React.createElement("circle", {
    cx: cx2,
    cy: cy,
    r: r,
    fill: FG_ST
  }), React.createElement("line", {
    x1: cx1,
    x2: cx1,
    y1: cy + r + 2,
    y2: "106",
    stroke: FG_GV,
    strokeDasharray: "2 3"
  }), React.createElement("line", {
    x1: cx2,
    x2: cx2,
    y1: cy + r + 2,
    y2: "106",
    stroke: FG_GV,
    strokeDasharray: "2 3"
  }), React.createElement(FgDH, {
    x1: cx1,
    x2: cx2,
    y: 110,
    t: d.t.s,
    dy: 14
  }), React.createElement(FgT, {
    x: cx1,
    y: 44,
    t: d.t.d,
    fill: FG_GV,
    size: 11.5,
    anchor: "middle"
  }), React.createElement("line", {
    x1: cx1,
    x2: cx1,
    y1: 47,
    y2: cy - r - 1,
    stroke: FG_GV,
    strokeWidth: ".8"
  }), React.createElement(FgT, {
    x: 206,
    y: 50,
    t: d.t.er,
    fill: FG_GV,
    size: 11.5
  }), React.createElement(FgQ, {
    x: 206,
    y: 80,
    d: d
  }), React.createElement(FgT, {
    x: 206,
    y: 104,
    t: "insulation between",
    fill: "var(--dim)",
    size: 10.5
  }), React.createElement(FgT, {
    x: 206,
    y: 116,
    t: "the conductors",
    fill: "var(--dim)",
    size: 10.5
  }), React.createElement(FgCap, {
    t: "Two-wire line, end view. Sizes drawn in proportion."
  }));
}
export function FgCoax(_ref122) {
  var d = _ref122.d;
  var g = d.geo,
    R = 44,
    cx = 104,
    cy = 64,
    r = Math.max(3, R * g.ratio);
  return React.createElement("g", null, React.createElement("circle", {
    cx: cx,
    cy: cy,
    r: R,
    fill: "#17222b",
    stroke: FG_ST,
    strokeWidth: "3"
  }), React.createElement("circle", {
    cx: cx,
    cy: cy,
    r: r,
    fill: FG_ST
  }), React.createElement(FgDV, {
    x: 46,
    y1: cy - R,
    y2: cy + R
  }), React.createElement(FgT, {
    x: 40,
    y: cy,
    t: d.t.D,
    fill: FG_GV,
    size: 11,
    anchor: "middle",
    rot: -90
  }), React.createElement(FgDV, {
    x: cx + R + 12,
    y1: cy - r,
    y2: cy + r
  }), React.createElement(FgT, {
    x: cx + R + 20,
    y: cy + 4,
    t: d.t.d,
    fill: FG_GV,
    size: 11.5
  }), React.createElement(FgT, {
    x: cx + R + 20,
    y: 30,
    t: d.t.er,
    fill: FG_GV,
    size: 11.5
  }), React.createElement(FgQ, {
    x: cx + R + 20,
    y: 106,
    d: d
  }), React.createElement(FgCap, {
    t: "Coaxial line, end view. D is the inside diameter of the",
    t2: "outer conductor, d the inner conductor. In proportion."
  }));
}
export var FG_DRAW = {
  wgx: FgWgx,
  wgl: FgWgl,
  fray: FgFray,
  fcone: FgFcone,
  flink: FgFlink,
  helix: FgHelix,
  dish: FgDish,
  horn: FgHorn,
  twin: FgTwin,
  coax: FgCoax
};
export function SetupFigure(_ref123) {
  var p = _ref123.p;
  var d = FIG.data(p);
  if (!d) return null;
  var Draw = FG_DRAW[d.kind];
  return React.createElement("figure", {
    "data-fig": d.fid,
    className: "m-0 figbleed",
    style: {
      maxWidth: 440
    }
  }, React.createElement("svg", {
    viewBox: "0 0 320 150",
    role: "img",
    "aria-label": d.alt,
    style: {
      width: '100%',
      display: 'block',
      background: '#0a0d10',
      border: '1px solid var(--line)'
    }
  }, React.createElement(Draw, {
    d: d
  })));
}
export var SIMNAV = {
  calc: null,
  sim: null
};
export var SIMPRE = {};
export var simPut = function simPut(k, vals) {
  SIMPRE[k] = {
    t: Date.now(),
    vals: vals
  };
};
export var simTake = function simTake(k) {
  var r = SIMPRE[k];
  delete SIMPRE[k];
  return r && Date.now() - r.t < 4000 ? r.vals : {};
};
export var SIMX = {
  calcVals: function calcVals(p) {
    return Object.fromEntries(p.given.map(function (g) {
      return [g.k, String(g.val)];
    }));
  },
  sim: {
    F120: {
      id: 'fo',
      name: 'fiber link budget',
      pre: function pre(p) {
        return {
          opt: 'CUS',
          fiber: 'smf1310',
          aKm: +p.v.a,
          km: +p.v.l,
          nconn: 2,
          connLoss: +p.v.x / 2,
          nspl: 0,
          splLoss: 0,
          splitN: 1,
          extra: 0,
          tx: +p.v.pt,
          txMax: +p.v.pt,
          sens: -24,
          over: 3
        };
      }
    }
  }
};
export function TryNumbers(_ref124) {
  var p = _ref124.p;
  var s = SIMX.sim[p.fid];
  return React.createElement("div", {
    className: "inset p-2 grid grid-cols-[minmax(0,1fr)] gap-1.5",
    "data-trynum": "1",
    style: {
      borderColor: 'var(--cyan)'
    }
  }, React.createElement("div", {
    className: "lab c"
  }, "Explore these numbers"), React.createElement("div", {
    className: "text-[12.5px] d leading-snug"
  }, "Your values are copied across. Change one and watch the result move."), React.createElement("div", {
    className: "flex flex-wrap gap-2"
  }, React.createElement("button", {
    type: "button",
    className: "btn",
    disabled: !SIMNAV.calc,
    onClick: function onClick() {
      return SIMNAV.calc && SIMNAV.calc(p);
    }
  }, React.createElement("span", {
    className: "inline-flex items-center gap-1"
  }, React.createElement(Icon, {
    name: "Calculator",
    size: 13
  }), "Open in the calculator")), s && React.createElement("button", {
    type: "button",
    className: "btn",
    disabled: !SIMNAV.sim,
    onClick: function onClick() {
      return SIMNAV.sim && SIMNAV.sim(p);
    }
  }, React.createElement("span", {
    className: "inline-flex items-center gap-1"
  }, React.createElement(Icon, {
    name: "FlaskConical",
    size: 13
  }), "Open in the ", s.name, " simulator"))));
}
