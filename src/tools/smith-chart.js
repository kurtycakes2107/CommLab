// Module 15: Smith chart lab
// Recovered from CommsLab v34 (main script lines 48540-49966).
import * as React from 'react';
import { NrFm, NrTf } from '../derivation/derivation-lab.js';
import { rvLog } from '../review/review-store.js';
import { Assump, Box, Check, Seg } from '../labs/lab-ui.js';
import { ScreenModels } from '../ui/model-info.js';
import { F_INPUT } from '../reference/formula-data.js';
import { Readout, Slider } from '../ui/primitives.js';
import { clamp } from '../core/units.js';
import { EngineeringError } from '../engine/quantity.js';
import { cx, firstVoltageMaxWavelengths, gammaAlongLine, gammaFromZ, magFromVswr, mismatchLossDb, quarterWave, returnLossDb, vswrFromMag, zFromGamma } from '../engine/rf.js';
import { useEffect, useMemo, useRef, useState } from '../core/react-hooks.js';
import { _defineProperty, _objectSpread, _slicedToArray } from '../core/helpers.js';

export var SM = {};
SM.TAU = 2 * Math.PI;
SM.c = {
  add: function add(a, b) {
    return [a[0] + b[0], a[1] + b[1]];
  },
  sub: function sub(a, b) {
    return [a[0] - b[0], a[1] - b[1]];
  },
  mul: function mul(a, b) {
    return [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
  },
  div: function div(a, b) {
    var d = b[0] * b[0] + b[1] * b[1];
    return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d];
  },
  abs: function abs(a) {
    return Math.hypot(a[0], a[1]);
  },
  arg: function arg(a) {
    return Math.atan2(a[1], a[0]);
  },
  pol: function pol(m, t) {
    return [m * Math.cos(t), m * Math.sin(t)];
  }
};
// Smith-chart arithmetic. Impedances are normalised (Z0 = 1) [re, im] pairs. The formulas are src/engine/rf.js (reflection coefficient, impedance, VSWR,
// return and mismatch loss, rotation along a line, quarter-wave transformer, first voltage maximum); what stays here is this chart's policy at the limits:
// a non-finite z, or |z + 1| < 1e-12, reads as an open circuit (Gamma = 1); |Gamma| within 1e-12 of 1 is an infinite VSWR; within 1e-12 of 0 it is matched.
// Where the engine rejects an input (NaN, a |Gamma| above 1) the chart gets NaN: a render must never throw.
var eng = function eng(f, bad) {
  try {
    return f();
  } catch (e) {
    if (e instanceof EngineeringError) return bad;
    throw e;
  }
};
var gmag = function gmag(g) {
  return typeof g === 'number' ? g : SM.c.abs(g);
};
SM.zToG = function (z) {
  if (!isFinite(z[0]) || !isFinite(z[1])) return [1, 0];
  if (SM.c.abs(SM.c.add(z, [1, 0])) < 1e-12) return [1, 0];
  var g = gammaFromZ(cx(z[0], z[1]), 1, {
    allowActive: true
  });
  return [g.re, g.im];
};
SM.gToZ = function (g) {
  var z = zFromGamma(cx(g[0], g[1]), 1);
  return [z.re, z.im];
};
SM.yOf = function (z) {
  if (!isFinite(z[0]) || !isFinite(z[1])) return [0, 0];
  if (SM.c.abs(z) < 1e-12) return [Infinity, 0];
  return SM.c.div([1, 0], z);
};
SM.vswr = function (g) {
  var m = gmag(g);
  return m >= 1 - 1e-12 ? Infinity : eng(function () {
    return vswrFromMag(m);
  }, NaN);
};
SM.gammaFromSwr = function (s) {
  return eng(function () {
    return magFromVswr(s);
  }, NaN);
};
SM.rl = function (g) {
  var m = gmag(g);
  return m <= 1e-12 ? Infinity : eng(function () {
    return returnLossDb(m);
  }, NaN);
};
SM.ml = function (g) {
  var m = gmag(g);
  return m >= 1 - 1e-12 ? Infinity : eng(function () {
    return mismatchLossDb(m);
  }, NaN);
};
SM.alongG = function (g, d) {
  var r = eng(function () {
    return gammaAlongLine(cx(g[0], g[1]), d);
  }, null);
  return r ? [r.re, r.im] : [NaN, NaN];
};
SM.zin = function (zl, d) {
  return SM.gToZ(SM.alongG(SM.zToG(zl), d));
};
// the same input impedance as SM.zin (this tan form had no caller); kept so the name still resolves
SM.zinLine = SM.zin;
SM.wrap = function (d) {
  var x = d % 0.5;
  if (x < 0) x += 0.5;
  return x;
};
SM.ang = function (g) {
  var a = SM.c.arg(g);
  if (a < 0) a += SM.TAU;
  return a;
};
SM.stub = function (zl, type) {
  var yl = SM.yOf(zl),
    G = yl[0],
    B = yl[1];
  if (!isFinite(G) || !isFinite(B) || G <= 0) return [];
  if (Math.abs(G - 1) < 1e-12 && Math.abs(B) < 1e-12) return [{
    d: 0,
    yin: [1, 0],
    bs: 0,
    len: 0,
    type: type,
    matched: true
  }];
  var disc = G * ((1 - G) * (1 - G) + B * B),
    a = G - G * G - B * B;
  if (disc < 0) return [];
  var ts = [];
  if (Math.abs(a) < 1e-12) {
    if (Math.abs(B) > 1e-12) ts.push((1 - G) / (2 * B));
    ts.push(Infinity);
  } else {
    var r = Math.sqrt(disc);
    ts.push((-B + r) / a, (-B - r) / a);
  }
  var out = ts.map(function (t) {
    var d = Math.atan(t) / SM.TAU;
    if (d < 0) d += 0.5;
    var yin = isFinite(t) ? SM.c.div(SM.c.add(yl, [0, t]), SM.c.add([1, 0], SM.c.mul([0, t], yl))) : SM.c.div([1, 0], yl),
      b = yin[1];
    var len;
    if (type === 'open') {
      var th = Math.atan(-b);
      if (th < 0) th += Math.PI;
      len = th / SM.TAU;
    } else {
      len = Math.atan2(1, b) / SM.TAU;
    }
    return {
      d: d,
      yin: yin,
      bs: -b,
      len: len,
      type: type === 'open' ? 'open' : 'short',
      matched: false
    };
  });
  out.sort(function (a, b) {
    return a.d - b.d;
  });
  return out;
};
SM.stubY = function (len, type) {
  var th = SM.TAU * len;
  return type === 'open' ? [0, Math.tan(th)] : [0, -1 / Math.tan(th)];
};
SM.qw = function (zl) {
  var g = SM.zToG(zl),
    m = SM.c.abs(g);
  if (m < 1e-9) return {
    matched: true,
    s: 1
  };
  var s = SM.vswr(m),
    th = SM.ang(g);
  var dMax = firstVoltageMaxWavelengths(cx(g[0], g[1])),
    dMin = SM.wrap(dMax + 0.25);
  // transformer impedance sqrt(Z0 R) at a voltage maximum (R = s Z0) and at a minimum (R = Z0 / s); an infinite VSWR needs an infinite one and a zero
  var zt = s === Infinity ? Infinity : eng(function () {
    return quarterWave(1, s);
  }, NaN);
  return {
    matched: false,
    s: s,
    theta: th,
    max: {
      d: dMax,
      z: s,
      zt: zt
    },
    min: {
      d: dMin,
      z: 1 / s,
      zt: 1 / zt
    }
  };
};
SM.loadFromMin = function (s, dmin) {
  var m = SM.gammaFromSwr(s);
  return SM.gToZ(SM.c.mul([-m, 0], SM.c.pol(1, 2 * SM.TAU * dmin)));
};
SM.firstMin = function (zl) {
  var g = SM.zToG(zl);
  if (SM.c.abs(g) < 1e-9) return null;
  return SM.wrap(firstVoltageMaxWavelengths(cx(g[0], g[1])) + 0.25);
};
SM.rCircle = function (r) {
  return {
    cx: r / (1 + r),
    cy: 0,
    r: 1 / (1 + r)
  };
};
SM.xCircle = function (x) {
  return {
    cx: 1,
    cy: 1 / x,
    r: 1 / Math.abs(x)
  };
};
SM.flip = function (g) {
  return [-g[0], -g[1]];
};
SM.fmtZ = function (z, dp) {
  dp = dp == null ? 2 : dp;
  if (!isFinite(z[0])) return '∞';
  var r = +z[0].toFixed(dp),
    x = +z[1].toFixed(dp);
  return r + (x < 0 ? ' − j' : ' + j') + Math.abs(x);
};
export var SM_GRID = [0.2, 0.5, 1, 2, 5];
export var SM_VB = 1.46;
export var smXY = function smXY(g) {
  return [g[0], -g[1]];
};
export var smF = function smF(v, dp) {
  if (v === Infinity) return '∞';
  if (!isFinite(v)) return '—';
  var s = +v.toFixed(dp == null ? 3 : dp);
  return String(Object.is(s, -0) ? 0 : s);
};
export var smZ = function smZ(z, dp) {
  if (!isFinite(z[0]) || !isFinite(z[1])) return '∞';
  dp = dp == null ? 2 : dp;
  var xr = +z[1].toFixed(dp);
  return smF(z[0], dp) + (xr < 0 ? ' − j' : ' + j') + smF(Math.abs(xr), dp);
};
export function smSub(str) {
  var out = [],
    re = /([A-Za-zΓ])_([A-Za-z]{1,5})/g;
  var last = 0,
    m,
    i = 0;
  while (m = re.exec(str)) {
    if (m.index > last) out.push(str.slice(last, m.index));
    out.push(m[1], React.createElement("sub", {
      key: i++
    }, m[2]));
    last = m.index + m[0].length;
  }
  if (last < str.length) out.push(str.slice(last));
  return out.length ? out.map(function (x, k) {
    return typeof x === 'string' ? React.createElement(React.Fragment, {
      key: 's' + k
    }, x) : x;
  }) : str;
}
export var smM = function smM(t) {
  return String(t).replace(/-/g, '−');
};
export var smDeg = function smDeg(r) {
  var a = r * 180 / Math.PI;
  a = (a % 360 + 360) % 360;
  return a > 180 ? a - 360 : a;
};
export function smPath(g0, d0, d1, n) {
  n = n || Math.max(8, Math.ceil(Math.abs(d1 - d0) * 160));
  var pts = [];
  for (var i = 0; i <= n; i++) pts.push(SM.alongG(g0, d0 + (d1 - d0) * i / n));
  return pts;
}
export var smD = function smD(pts) {
  return pts.map(function (g, i) {
    var p = smXY(g);
    return (i ? 'L' : 'M') + p[0].toFixed(4) + ' ' + p[1].toFixed(4);
  }).join(' ');
};
export function smHead(pts, s) {
  if (pts.length < 2) return null;
  var a = smXY(pts[Math.max(0, pts.length - 2)]),
    b = smXY(pts[pts.length - 1]),
    dx = b[0] - a[0],
    dy = b[1] - a[1],
    L = Math.hypot(dx, dy) || 1,
    ux = dx / L,
    uy = dy / L;
  var p1 = [b[0] - s * ux + s * 0.5 * uy, b[1] - s * uy - s * 0.5 * ux],
    p2 = [b[0] - s * ux - s * 0.5 * uy, b[1] - s * uy + s * 0.5 * ux];
  return b[0].toFixed(4) + ',' + b[1].toFixed(4) + ' ' + p1[0].toFixed(4) + ',' + p1[1].toFixed(4) + ' ' + p2[0].toFixed(4) + ',' + p2[1].toFixed(4);
}
export var smK = function smK() {
  return typeof window !== 'undefined' && window.innerWidth < 520 ? 1.5 : 1;
};
export function SmTx(_ref271) {
  var x = _ref271.x,
    y = _ref271.y,
    cls = _ref271.cls,
    anchor = _ref271.anchor,
    style = _ref271.style,
    size = _ref271.size,
    children = _ref271.children;
  return React.createElement("text", {
    transform: "translate(".concat((+x).toFixed(4), " ").concat((+y).toFixed(4), ") scale(0.001)"),
    fontSize: (size || 44) * smK(),
    className: cls || 'sm-tx',
    textAnchor: anchor || 'start',
    style: style
  }, children);
}
export var smClipN = 0;
export function SmChart(_ref272) {
  var kind = _ref272.kind,
    overlay = _ref272.overlay,
    circles = _ref272.circles,
    points = _ref272.points,
    paths = _ref272.paths,
    handle = _ref272.handle,
    onTap = _ref272.onTap,
    label = _ref272.label;
  var ref = useRef(null),
    drag = useRef(false),
    cid = useRef('smclip' + ++smClipN);
  var toG = function toG(cx, cy) {
    var r = ref.current.getBoundingClientRect(),
      x = (cx - r.left) / r.width * 2 * SM_VB - SM_VB,
      y = (cy - r.top) / r.height * 2 * SM_VB - SM_VB;
    return [x, -y];
  };
  var clip = function clip(g) {
    var m = SM.c.abs(g);
    return m > 0.97 ? [g[0] * 0.97 / m, g[1] * 0.97 / m] : g;
  };
  var grid = function grid(flip, cls) {
    var out = [],
      s = flip ? -1 : 1;
    SM_GRID.forEach(function (r) {
      var c = SM.rCircle(r);
      out.push(React.createElement("circle", {
        key: (flip ? 'fr' : 'r') + r,
        className: cls,
        cx: s * c.cx,
        cy: 0,
        r: c.r
      }));
    });
    SM_GRID.forEach(function (x) {
      [1, -1].forEach(function (sg) {
        var c = SM.xCircle(sg * x);
        out.push(React.createElement("circle", {
          key: (flip ? 'fx' : 'x') + sg * x,
          className: cls,
          cx: s * c.cx,
          cy: -s * c.cy,
          r: c.r
        }));
      });
    });
    return out;
  };
  var ticks = [];
  for (var k = 0; k < 50; k++) {
    var a = Math.PI - SM.TAU * 2 * (k / 100),
      big = k % 5 === 0,
      r0 = 1.08,
      r1 = r0 + (big ? 0.06 : 0.03);
    ticks.push(React.createElement("line", {
      key: k,
      x1: r0 * Math.cos(a),
      y1: -r0 * Math.sin(a),
      x2: r1 * Math.cos(a),
      y2: -r1 * Math.sin(a),
      className: big ? 'sm-tk b' : 'sm-tk'
    }));
    if (big && (smK() === 1 || k % 10 === 0)) {
      var rl = 1.2;
      ticks.push(React.createElement(SmTx, {
        key: 't' + k,
        x: rl * Math.cos(a),
        y: -rl * Math.sin(a) + 0.014,
        anchor: "middle"
      }, (k / 100).toFixed(2)));
    }
  }
  var rLab = SM_GRID.map(function (r) {
    var x = (r - 1) / (r + 1);
    return React.createElement(SmTx, {
      key: 'rl' + r,
      x: x + 0.012,
      y: 0.055
    }, kind === 'y' ? 'g' : 'r', "=", r);
  });
  var xLab = [];
  SM_GRID.forEach(function (x) {
    [1, -1].forEach(function (sg) {
      var g = SM.zToG([0, sg * x]),
        p = smXY(g);
      xLab.push(React.createElement(SmTx, {
        key: 'xl' + sg * x,
        x: p[0] * 1.065,
        y: p[1] * 1.065 + 0.014,
        anchor: "middle"
      }, (sg < 0 ? '−' : '') + x));
    });
  });
  return React.createElement("div", {
    className: "inset p-1 min-w-0"
  }, React.createElement("svg", {
    ref: ref,
    role: "img",
    "aria-label": label,
    viewBox: "".concat(-SM_VB, " ").concat(-SM_VB, " ").concat(2 * SM_VB, " ").concat(2 * SM_VB),
    className: "w-full h-auto block",
    style: {
      maxWidth: 640,
      margin: '0 auto'
    },
    onClick: function onClick(e) {
      if (onTap && !drag.current) onTap(clip(toG(e.clientX, e.clientY)));
    }
  }, React.createElement("defs", null, React.createElement("clipPath", {
    id: cid.current
  }, React.createElement("circle", {
    cx: "0",
    cy: "0",
    r: "1"
  }))), React.createElement("g", {
    clipPath: "url(#".concat(cid.current, ")")
  }, overlay && grid(true, 'sm-g2'), grid(false, 'sm-g')), React.createElement("circle", {
    cx: "0",
    cy: "0",
    r: "1",
    className: "sm-edge"
  }), React.createElement("line", {
    x1: "-1",
    y1: "0",
    x2: "1",
    y2: "0",
    className: "sm-g"
  }), ticks, React.createElement(SmTx, {
    x: 0,
    y: -1.36,
    anchor: "middle"
  }, "wavelengths toward the generator (clockwise)"), rLab, xLab, (circles || []).map(function (c, i) {
    return React.createElement("circle", {
      key: 'c' + i,
      cx: "0",
      cy: "0",
      r: c.r,
      className: "sm-vs",
      style: {
        stroke: c.color || 'var(--cyan)'
      }
    });
  }), (paths || []).map(function (p, i) {
    return React.createElement("g", {
      key: 'p' + i
    }, React.createElement("path", {
      d: smD(p.pts),
      fill: "none",
      strokeWidth: p.w || 0.014,
      strokeDasharray: p.dash || undefined,
      style: {
        stroke: p.color || 'var(--amber)'
      },
      strokeLinecap: "round"
    }), p.arrow && React.createElement("polygon", {
      points: smHead(p.pts, 0.05),
      style: {
        fill: p.color || 'var(--amber)'
      }
    }));
  }), (points || []).map(function (p, i) {
    var q = smXY(p.g);
    return React.createElement("g", {
      key: 'q' + i
    }, React.createElement("circle", {
      cx: q[0],
      cy: q[1],
      r: "0.026",
      style: {
        fill: p.color || 'var(--green)',
        stroke: 'var(--bg)'
      },
      strokeWidth: "0.008"
    }, React.createElement("title", null, p.title || p.text)), React.createElement(SmTx, {
      x: q[0] + (p.dx == null ? 0.04 : p.dx),
      y: q[1] + (p.dy == null ? -0.04 : p.dy),
      cls: "sm-pt",
      size: 52,
      style: {
        fill: p.color || 'var(--green)'
      }
    }, p.text));
  }), handle && function () {
    var q = smXY(handle.g);
    return React.createElement("g", {
      tabIndex: 0,
      role: "group",
      "aria-label": handle.label,
      style: {
        touchAction: 'none',
        cursor: 'grab',
        outline: 'none'
      },
      className: "sm-h",
      onPointerDown: function onPointerDown(e) {
        drag.current = true;
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch (_) {}
      },
      onPointerMove: function onPointerMove(e) {
        if (drag.current) handle.onMove(clip(toG(e.clientX, e.clientY)));
      },
      onPointerUp: function onPointerUp(e) {
        try {
          e.currentTarget.releasePointerCapture(e.pointerId);
        } catch (_) {}
        setTimeout(function () {
          drag.current = false;
        }, 0);
      },
      onPointerCancel: function onPointerCancel() {
        drag.current = false;
      },
      onKeyDown: function onKeyDown(e) {
        var st = e.shiftKey ? 0.1 : 0.02,
          k = e.key,
          d = k === 'ArrowRight' ? [st, 0] : k === 'ArrowLeft' ? [-st, 0] : k === 'ArrowUp' ? [0, st] : k === 'ArrowDown' ? [0, -st] : null;
        if (d) {
          e.preventDefault();
          handle.onMove(clip([handle.g[0] + d[0], handle.g[1] + d[1]]));
        }
      }
    }, React.createElement("circle", {
      cx: q[0],
      cy: q[1],
      r: "0.085",
      fill: "transparent"
    }), React.createElement("circle", {
      cx: q[0],
      cy: q[1],
      r: "0.042",
      className: "sm-hd"
    }), React.createElement("circle", {
      cx: q[0],
      cy: q[1],
      r: "0.018",
      style: {
        fill: 'var(--green)'
      }
    }));
  }()));
}
export function SmNum(_ref273) {
  var id = _ref273.id,
    label = _ref273.label,
    value = _ref273.value,
    _onChange6 = _ref273.onChange,
    unit = _ref273.unit,
    min = _ref273.min,
    max = _ref273.max,
    step = _ref273.step,
    hint = _ref273.hint;
  var _useState363 = useState(String(value)),
    _useState364 = _slicedToArray(_useState363, 2),
    raw = _useState364[0],
    setRaw = _useState364[1],
    foc = useRef(false);
  useEffect(function () {
    if (!foc.current) setRaw(String(+(+value).toFixed(4)));
  }, [value]);
  return React.createElement("div", {
    className: "min-w-0"
  }, React.createElement("label", {
    htmlFor: id,
    className: "lab block mb-0.5"
  }, label, unit ? ' (' + unit + ')' : ''), React.createElement("input", {
    id: id,
    className: "mono",
    type: "text",
    inputMode: "decimal",
    autoComplete: "off",
    spellCheck: "false",
    value: raw,
    "aria-describedby": hint ? id + '-h' : undefined,
    style: _objectSpread({}, F_INPUT),
    onFocus: function onFocus() {
      foc.current = true;
    },
    onBlur: function onBlur() {
      foc.current = false;
      setRaw(String(+(+value).toFixed(4)));
    },
    onChange: function onChange(e) {
      var t = e.target.value;
      setRaw(t);
      var v = parseFloat(t.replace(',', '.'));
      if (isFinite(v) && /^\s*[-+]?\d*[.,]?\d*\s*$/.test(t)) {
        _onChange6(clamp(v, min, max));
      }
    }
  }), hint && React.createElement("div", {
    id: id + '-h',
    className: "d text-[11px] mt-0.5"
  }, hint));
}
export function smScene(o) {
  var zl = o.zl,
    gl = SM.zToG(zl),
    m = SM.c.abs(gl),
    yl = SM.yOf(zl);
  var sc = {
    kind: 'z',
    circles: m > 1e-6 ? [{
      r: m
    }] : [],
    points: [],
    paths: [],
    overlay: !!o.overlay
  };
  if (o.mode === 'explore' || o.mode === 'load') {
    var d = o.mode === 'load' ? 0 : o.d,
      pin = SM.alongG(gl, d);
    sc.points.push({
      g: gl,
      text: 'z_L',
      color: 'var(--green)',
      title: 'load'
    });
    if (d > 0.0005) {
      sc.paths.push({
        pts: smPath(gl, 0, d),
        color: 'var(--amber)',
        arrow: true
      });
      sc.points.push({
        g: pin,
        text: 'z_in',
        color: 'var(--amber)',
        title: 'input at d'
      });
    }
    if (o.showY && isFinite(yl[0])) sc.points.push({
      g: SM.zToG(yl),
      text: 'y_L',
      color: 'var(--cyan)',
      dx: -0.15,
      title: 'load admittance'
    });
  } else if (o.mode === 'stub') {
    sc.kind = 'y';
    var sols = SM.stub(zl, o.stype),
      s = sols[Math.min(o.sol, sols.length - 1)];
    sc.points.push({
      g: SM.zToG(yl),
      text: 'y_L',
      color: 'var(--green)',
      title: 'load admittance'
    });
    if (s && !s.matched) {
      var gin = SM.zToG(s.yin);
      sc.paths.push({
        pts: smPath(SM.zToG(yl), 0, s.d),
        color: 'var(--amber)',
        arrow: true
      });
      sc.points.push({
        g: gin,
        text: smM('1 + j' + smF(s.yin[1], 2)),
        color: 'var(--amber)',
        dx: 0.04,
        dy: -0.05,
        title: 'where the stub goes'
      });
      var stubEnd = SM.zToG([0, s.bs]),
        stubStart = o.stype === 'open' ? [-1, 0] : [1, 0];
      sc.paths.push({
        pts: smPath(stubStart, 0, s.len, Math.max(8, Math.ceil(s.len * 160))),
        color: 'var(--red)',
        dash: '0.03 0.02',
        w: 0.018,
        arrow: true
      });
      sc.points.push({
        g: stubEnd,
        text: smM('stub j' + smF(s.bs, 2)),
        color: 'var(--red)',
        dx: -0.02,
        dy: o.stype === 'open' ? -0.07 : 0.1,
        title: 'susceptance the stub adds'
      });
      var cancel = [];
      for (var i = 0; i <= 40; i++) cancel.push(SM.zToG([1, s.yin[1] * (1 - i / 40)]));
      sc.paths.push({
        pts: cancel,
        color: 'var(--green)',
        w: 0.014,
        arrow: true
      });
    }
    sc.points.push({
      g: [0, 0],
      text: 'match',
      color: 'var(--green)',
      dx: 0.04,
      dy: 0.07,
      title: 'matched'
    });
  } else if (o.mode === 'qw') {
    var q = SM.qw(zl);
    sc.points.push({
      g: gl,
      text: 'z_L',
      color: 'var(--green)',
      title: 'load'
    });
    if (!q.matched) {
      var pick = o.qsel === 'min' ? q.min : q.max,
        gp = SM.zToG([pick.z, 0]);
      sc.paths.push({
        pts: smPath(gl, 0, pick.d, Math.max(8, Math.ceil(pick.d * 160))),
        color: 'var(--amber)',
        arrow: pick.d > 0.0005
      });
      sc.points.push({
        g: SM.zToG([q.s, 0]),
        text: 'max ' + smF(q.s, 2),
        color: 'var(--amber)',
        dx: -0.3,
        dy: -0.07,
        title: 'voltage maximum'
      });
      sc.points.push({
        g: SM.zToG([1 / q.s, 0]),
        text: 'min ' + smF(1 / q.s, 2),
        color: 'var(--cyan)',
        dx: -0.02,
        dy: -0.07,
        title: 'voltage minimum'
      });
      sc.points.push({
        g: gp,
        text: '',
        color: '#fff',
        title: 'transformer position'
      });
    }
  }
  return sc;
}
export var SM_MODES = [['explore', 'Explore a load'], ['stub', 'Single-stub match'], ['qw', 'Quarter-wave match'], ['find', 'Find the load'], ['practice', 'Practice']];
export function SmithLab() {
  var _useState365 = useState('explore'),
    _useState366 = _slicedToArray(_useState365, 2),
    mode = _useState366[0],
    setMode = _useState366[1];
  var _useState367 = useState(50),
    _useState368 = _slicedToArray(_useState367, 2),
    z0 = _useState368[0],
    setZ0 = _useState368[1],
    _useState369 = useState(100),
    _useState370 = _slicedToArray(_useState369, 2),
    rl = _useState370[0],
    setRl = _useState370[1],
    _useState371 = useState(50),
    _useState372 = _slicedToArray(_useState371, 2),
    xl = _useState372[0],
    setXl = _useState372[1],
    _useState373 = useState(0.125),
    _useState374 = _slicedToArray(_useState373, 2),
    d = _useState374[0],
    setD = _useState374[1];
  var _useState375 = useState('short'),
    _useState376 = _slicedToArray(_useState375, 2),
    stype = _useState376[0],
    setStype = _useState376[1],
    _useState377 = useState(0),
    _useState378 = _slicedToArray(_useState377, 2),
    sol = _useState378[0],
    setSol = _useState378[1],
    _useState379 = useState('max'),
    _useState380 = _slicedToArray(_useState379, 2),
    qsel = _useState380[0],
    setQsel = _useState380[1],
    _useState381 = useState(false),
    _useState382 = _slicedToArray(_useState381, 2),
    ov = _useState382[0],
    setOv = _useState382[1];
  var _useState383 = useState(3),
    _useState384 = _slicedToArray(_useState383, 2),
    vs = _useState384[0],
    setVs = _useState384[1],
    _useState385 = useState(0.1),
    _useState386 = _slicedToArray(_useState385, 2),
    dm = _useState386[0],
    setDm = _useState386[1];
  var zl = useMemo(function () {
    return mode === 'find' ? SM.loadFromMin(vs, dm) : [rl / z0, xl / z0];
  }, [mode, rl, xl, z0, vs, dm]);
  var gl = SM.zToG(zl),
    m = SM.c.abs(gl);
  var scene = useMemo(function () {
    return smScene({
      mode: mode === 'find' ? 'load' : mode,
      zl: zl,
      d: d,
      stype: stype,
      sol: sol,
      qsel: qsel,
      showY: ov,
      overlay: ov && mode === 'explore'
    });
  }, [mode, zl, d, stype, sol, qsel, ov]);
  var move = function move(g) {
    var v = SM.gToZ(g),
      z = scene.kind === 'y' ? SM.yOf(v) : v;
    if (!isFinite(z[0])) return;
    setRl(+Math.max(0, z[0] * z0).toFixed(1));
    setXl(+(z[1] * z0).toFixed(1));
  };
  var handleG = SM.zToG(scene.kind === 'y' ? SM.yOf(zl) : zl);
  var sols = useMemo(function () {
    return SM.stub(zl, stype);
  }, [zl, stype]);
  var s = sols[Math.min(sol, Math.max(0, sols.length - 1))];
  var q = useMemo(function () {
    return SM.qw(zl);
  }, [zl]);
  var zin = SM.zin(zl, d);
  var yl = SM.yOf(zl);
  var dMax = m > 1e-9 ? SM.ang(gl) / (2 * SM.TAU) : 0,
    dMin = m > 1e-9 ? SM.firstMin(zl) : 0;
  var controls = React.createElement("div", {
    className: "grid gap-3 grid-cols-[minmax(0,1fr)]"
  }, mode !== 'find' && React.createElement("div", {
    className: "grid gap-3 grid-cols-3"
  }, React.createElement(SmNum, {
    id: "sm-z0",
    label: "Z\u2080",
    unit: "\u03A9",
    value: z0,
    min: 10,
    max: 600,
    onChange: setZ0
  }), React.createElement(SmNum, {
    id: "sm-rl",
    label: "R_L",
    unit: "\u03A9",
    value: rl,
    min: 0,
    max: 5000,
    onChange: setRl
  }), React.createElement(SmNum, {
    id: "sm-xl",
    label: "X_L",
    unit: "\u03A9",
    value: xl,
    min: -5000,
    max: 5000,
    onChange: setXl
  })), mode === 'find' && React.createElement("div", {
    className: "grid gap-3"
  }, React.createElement(Slider, {
    id: "sm-vs",
    label: "Measured VSWR",
    value: vs,
    min: 1.05,
    max: 20,
    step: 0.05,
    onChange: setVs,
    fmt: function fmt(v) {
      return v.toFixed(2);
    }
  }), React.createElement(Slider, {
    id: "sm-dm",
    label: "Distance from the load to the first voltage minimum",
    value: dm,
    min: 0,
    max: 0.5,
    step: 0.005,
    onChange: setDm,
    unit: "\u03BB",
    fmt: function fmt(v) {
      return v.toFixed(3);
    }
  })), mode === 'explore' && React.createElement(Slider, {
    id: "sm-d",
    label: "Line length d, load to generator",
    value: d,
    min: 0,
    max: 0.5,
    step: 0.001,
    onChange: setD,
    unit: "\u03BB",
    fmt: function fmt(v) {
      return v.toFixed(3) + ' (' + (v * 360).toFixed(1) + '°)';
    }
  }), mode === 'stub' && React.createElement("div", {
    className: "grid gap-3"
  }, React.createElement(Seg, {
    label: "Stub end",
    value: stype,
    options: [['short', 'Short-circuited'], ['open', 'Open-circuited']],
    onChange: function onChange(v) {
      setStype(v);
    },
    tone: "cy"
  }), React.createElement(Seg, {
    label: "Solution",
    value: Math.min(sol, Math.max(0, sols.length - 1)),
    options: sols.map(function (x, i) {
      return [i, 'Position ' + (i + 1) + ', ' + smF(x.d, 3) + ' wavelength'];
    }),
    onChange: setSol,
    tone: "am"
  })), mode === 'qw' && React.createElement(Seg, {
    label: "Place the transformer at the (maximum: z = VSWR, minimum: z = 1/VSWR)",
    value: qsel,
    options: [['max', 'Voltage maximum'], ['min', 'Voltage minimum']],
    onChange: setQsel,
    tone: "cy"
  }), mode === 'explore' && React.createElement(Check, {
    id: "sm-ov",
    label: "Also show the admittance grid (dashed) and y_L",
    value: ov,
    onChange: setOv,
    hint: "The admittance chart is this chart turned half a revolution. y_L sits opposite z_L."
  }));
  var read = [];
  if (mode === 'explore' || mode === 'find') {
    read.push(['z_L = Z_L / Z₀', smZ(zl), '', 'g'], ['Z_L', smZ([zl[0] * z0, zl[1] * z0], 1), 'Ω', 'g'], ['|Γ|', smF(m, 4), '', 'c'], ['∠Γ', smF(smDeg(SM.c.arg(gl)), 2), '°', 'c'], ['VSWR', smF(SM.vswr(m), 3), '', 'a'], ['Return loss', m < 1e-9 ? '∞' : smF(SM.rl(m), 2), 'dB', 'a'], ['Mismatch loss', smF(SM.ml(m), 3), 'dB', 'a'], ['y_L = 1 / z_L', smZ(yl, 3), '', 'c']);
    if (mode === 'explore') read.push(['z_in = Z_in / Z₀', smZ(zin), '', 'a'], ['Z_in', smZ([zin[0] * z0, zin[1] * z0], 1), 'Ω', 'a'], ['First voltage max', m > 1e-9 ? smF(dMax, 3) : '—', 'λ from the load', 'g'], ['First voltage min', m > 1e-9 ? smF(dMin, 3) : '—', 'λ from the load', 'g']);
  }
  var stubInfo = mode === 'stub' ? sols.length === 0 ? React.createElement("p", {
    className: "a text-[13px] m-0"
  }, "This load has no real part, so no shunt stub can match it.") : s && s.matched ? React.createElement("p", {
    className: "g text-[13px] m-0"
  }, "This load is already matched (z = 1), so no stub is needed.") : s ? React.createElement("div", {
    className: "grid gap-2 grid-cols-2 sm:grid-cols-3"
  }, React.createElement(Readout, {
    label: "Stub position from the load",
    value: smF(s.d, 4),
    unit: "\u03BB",
    color: "a",
    hint: "distance from the load toward the generator"
  }), React.createElement(Readout, {
    label: "Line admittance there",
    value: smZ(s.yin, 3),
    color: "c"
  }), React.createElement(Readout, {
    label: (stype === 'open' ? 'Open' : 'Short') + '-stub length',
    value: smF(s.len, 4),
    unit: "\u03BB",
    color: "r"
  }), React.createElement(Readout, {
    label: "Stub position, electrical",
    value: smF(s.d * 360, 1),
    unit: "\xB0",
    color: "a"
  }), React.createElement(Readout, {
    label: "Stub susceptance",
    value: 'j' + smF(s.bs, 3),
    color: "r"
  }), React.createElement(Readout, {
    label: "Check: line + stub",
    value: smZ(SM.c.add(s.yin, SM.stubY(s.len, stype)), 3),
    color: "g",
    hint: "should be 1 + j0"
  })) : null : null;
  var qwInfo = mode === 'qw' ? q.matched ? React.createElement("p", {
    className: "g text-[13px] m-0"
  }, "This load is already matched, so no transformer is needed.") : function () {
    var p = qsel === 'min' ? q.min : q.max;
    return React.createElement("div", {
      className: "grid gap-2 grid-cols-2 sm:grid-cols-3"
    }, React.createElement(Readout, {
      label: "Transformer position",
      value: smF(p.d, 4),
      unit: "\u03BB from the load",
      color: "a"
    }), React.createElement(Readout, {
      label: "Line impedance there",
      value: smF(p.z * z0, 2),
      unit: "\u03A9 (real)",
      color: "c"
    }), React.createElement(Readout, {
      label: "Transformer impedance",
      value: smF(p.zt * z0, 2),
      unit: "\u03A9",
      color: "r"
    }), React.createElement(Readout, {
      label: "Transformer length",
      value: "0.25",
      unit: "\u03BB",
      color: "r"
    }), React.createElement(Readout, {
      label: smSub("Check: Z_T² / R"),
      value: smF(p.zt * p.zt * z0 * z0 / (p.z * z0), 2),
      unit: "\u03A9, equals Z\u2080",
      color: "g"
    }), React.createElement(Readout, {
      label: "VSWR",
      value: smF(q.s, 3),
      color: "a"
    }));
  }() : null;
  var steps = {
    explore: ['Normalise: z_L = Z_L / Z₀ and mark it where its r circle and x circle cross (upper half = inductive, lower half = capacitive).', 'Draw the circle about the centre through z_L. Its radius is |Γ|, and its crossing on the right of the centre is the VSWR.', 'To move toward the generator, turn clockwise along that circle by the line length. A full turn is half a wavelength, so d = 0.125 λ is a quarter turn.', 'Read z_in at the new point, and multiply by Z₀ for ohms.', 'To find y_L, go straight across the centre to the opposite point on the same circle.'],
    stub: ['Normalise z_L and go straight across the centre to y_L (the same circle, half a turn away). From here on the chart reads admittance: r circles become g circles, x arcs become b arcs.', 'Move clockwise (toward the generator) along the VSWR circle until it meets the g = 1 circle. There are two crossings. The distance turned is the stub position d.', 'At the crossing, read the line susceptance b. The stub must supply −b.', 'Start at the end of the chart that matches the stub: the right-hand end (y = ∞) for a short circuit, the left-hand end (y = 0) for an open circuit. Turn clockwise along the outer circle to the point whose susceptance is −b. The distance turned is the stub length.', 'Adding the stub moves the point along the g = 1 circle to the centre: y = 1 + j0, a match.'],
    qw: ['Mark z_L and draw the VSWR circle.', 'Turn clockwise to the right-hand end of the real axis. There the line impedance is real and equal to VSWR (a voltage maximum). The turn is the distance to the maximum. Continue a quarter wave (half a turn) to the left-hand end for the minimum, where the impedance is 1/VSWR.', 'Put a quarter-wave line of impedance Z_T = √(Z₀·R) at that point, with R the real impedance there. It transforms R to Z₀.'],
    find: ['Mark the VSWR circle. The first voltage minimum is on the left-hand end of the real axis (z = 1/VSWR).', 'From the minimum, move toward the load, anticlockwise, by the measured distance.', 'Read z_L where you stop.']
  }[mode];
  var tabs = React.createElement(Seg, {
    label: "Smith chart tools",
    value: mode,
    options: SM_MODES,
    onChange: setMode,
    tone: "cy"
  });
  if (mode === 'practice') return React.createElement("div", {
    className: "p-3 md:p-4 min-w-0 grid gap-4 grid-cols-[minmax(0,1fr)]"
  }, tabs, React.createElement(SmPractice, null));
  return React.createElement("div", {
    className: "p-3 md:p-4 min-w-0 grid gap-4 grid-cols-[minmax(0,1fr)]"
  }, tabs, React.createElement("div", {
    className: "grid gap-4 grid-cols-[minmax(0,1fr)] min-[1180px]:grid-cols-[minmax(0,600px)_minmax(0,1fr)]"
  }, React.createElement("div", {
    className: "min-w-0 grid gap-2"
  }, React.createElement(SmChart, {
    kind: scene.kind,
    overlay: scene.overlay,
    circles: scene.circles,
    points: scene.points,
    paths: scene.paths,
    label: 'Smith chart. Load ' + smZ(zl) + ' (normalised), reflection coefficient magnitude ' + smF(m, 3) + ', VSWR ' + smF(SM.vswr(m), 2) + '.',
    handle: mode === 'find' ? null : {
      g: handleG,
      onMove: move,
      label: 'Load point. Drag it, or use the arrow keys. Normalised ' + (scene.kind === 'y' ? 'admittance ' : 'impedance ') + smZ(scene.kind === 'y' ? yl : zl, 2)
    },
    onTap: mode === 'find' ? null : move
  }), React.createElement("p", {
    className: "m-0 d text-[11.5px] leading-snug"
  }, mode === 'find' ? 'Drawn for the load that this measurement gives.' : 'Drag the green handle, tap the chart, or use the arrow keys on the handle (Shift for bigger steps). ', "Chart reads as ", scene.kind === 'y' ? 'admittance: g circles and b arcs' : 'impedance: r circles and x arcs', ". Outer scale: wavelengths toward the generator.")), React.createElement("div", {
    className: "min-w-0 grid gap-3 content-start"
  }, controls, (mode === 'explore' || mode === 'find') && React.createElement("div", {
    className: "grid gap-2 grid-cols-2 sm:grid-cols-3"
  }, read.map(function (_ref274) {
    var _ref275 = _slicedToArray(_ref274, 4),
      l = _ref275[0],
      v = _ref275[1],
      u = _ref275[2],
      c = _ref275[3];
    return React.createElement(Readout, {
      key: l,
      label: smSub(l),
      value: v,
      unit: u,
      color: c
    });
  })), stubInfo, qwInfo, React.createElement("div", {
    "aria-live": "polite",
    className: "sr-only"
  }, 'Load ' + smZ(zl) + ', VSWR ' + smF(SM.vswr(m), 2)), React.createElement("div", {
    className: "inset p-3"
  }, React.createElement("div", {
    className: "lab mb-1"
  }, "By hand on a paper chart"), React.createElement("ol", {
    className: "m-0 pl-5 grid gap-1 text-[12.5px] leading-snug list-decimal"
  }, steps.map(function (t, i) {
    return React.createElement("li", {
      key: i
    }, smSub(t));
  }))))), React.createElement(Assump, {
    items: ['A lossless line of one characteristic impedance Z₀, so |Γ| stays constant along it and moving along the line only turns Γ.', 'Distances are in wavelengths (λ) on the line, so no frequency or velocity factor is needed. A full turn of the chart is half a wavelength.', 'The load is passive (R_L ≥ 0). The stub is a shunt stub of the same Z₀, short- or open-circuited, joined at a point.', 'Chart readings: values are computed exactly. On paper, expect about ±0.02 in z and ±0.005 λ from reading the scales.'],
    limits: ['Line loss, dispersion and frequency dependence of the load.', 'Junction effects at a stub (fringing, the stub’s own discontinuity) and the open-end fringe capacitance of a real open stub.', 'Double-stub or three-stub tuners, lumped L-section matching, and the noise or stability circles used in amplifier design.', 'Its figures are not a measurement. They come from closed-form formulas, checked against an independent scan of the line in the test suite.']
  }), React.createElement(ScreenModels, {
    screen: "m15"
  }));
}
export var SM_R = [0.2, 0.5, 1, 2, 3, 5],
  SM_X = [-3, -2, -1, -0.5, 0, 0.5, 1, 2, 3];
export var smPick = function smPick(a) {
  return a[Math.floor(Math.random() * a.length)];
};
export var smTypes = [['g', 'Read Γ, VSWR'], ['l', 'Move along the line'], ['y', 'z to y'], ['s', 'Stub match'], ['q', 'Quarter-wave'], ['m', 'Slotted line']];
export function smMake(type) {
  var z0 = smPick([50, 75, 100]);
  var r = smPick(SM_R),
    x = smPick(SM_X);
  if (r === 1 && x === 0) x = 1;
  var z = [r, x],
    Z = [+(r * z0).toFixed(1), +(x * z0).toFixed(1)],
    ZS = smZ(Z, 1) + ' Ω',
    g = SM.zToG(z),
    m = SM.c.abs(g),
    s = SM.vswr(m);
  var P = {
    type: type,
    z0: z0,
    z: z,
    sc: null,
    fields: [],
    steps: []
  };
  if (type === 'g') {
    P.text = 'A lossless line with Z₀ = ' + z0 + ' Ω ends in a load Z_L = ' + ZS + '. Normalise, locate the load on the chart, and read the reflection coefficient and VSWR.';
    P.fields = [{
      id: 'm',
      label: '|Γ|',
      ans: m,
      abs: 0.02
    }, {
      id: 'a',
      label: '∠Γ',
      unit: '°',
      ans: smDeg(SM.c.arg(g)),
      abs: 3,
      ang: true
    }, {
      id: 's',
      label: 'VSWR',
      ans: s,
      rel: 0.04,
      abs: 0.05
    }];
    P.steps = ['z_L = ' + ZS + ' / ' + z0 + ' Ω = ' + smZ(z, 3), 'Γ = (z − 1)/(z + 1) = ' + smZ(g, 4) + ', so |Γ| = ' + smF(m, 4) + ' and ∠Γ = ' + smF(smDeg(SM.c.arg(g)), 2) + '°', 'VSWR = (1 + |Γ|)/(1 − |Γ|) = ' + smF(s, 3)];
    P.scene = {
      mode: 'explore',
      zl: z,
      d: 0
    };
  } else if (type === 'l') {
    var d = smPick([0.05, 0.1, 0.125, 0.15, 0.2, 0.25, 0.3, 0.35, 0.4, 0.45]),
      zi = SM.zin(z, d);
    P.text = 'A lossless line with Z₀ = ' + z0 + ' Ω is ' + d + ' λ long and ends in Z_L = ' + ZS + '. Find the normalised input impedance z_in = r + jx, looking into the line.';
    P.fields = [{
      id: 'r',
      label: 'r (real part of z_in)',
      ans: zi[0],
      rel: 0.05,
      abs: 0.06
    }, {
      id: 'x',
      label: 'x (imaginary part of z_in)',
      ans: zi[1],
      rel: 0.05,
      abs: 0.06
    }];
    P.steps = ['z_L = ' + smZ(z, 3) + ', |Γ| = ' + smF(m, 4), 'Move clockwise (toward the generator) by ' + d + ' λ = ' + smF(d * 720, 1) + '° of the chart: Γ_in = Γ_L·e^(−j4πd) = ' + smZ(SM.alongG(g, d), 4), 'z_in = (1 + Γ_in)/(1 − Γ_in) = ' + smZ(zi, 3) + ', so Z_in = ' + smZ([zi[0] * z0, zi[1] * z0], 1) + ' Ω'];
    P.scene = {
      mode: 'explore',
      zl: z,
      d: d
    };
  } else if (type === 'y') {
    var y = SM.yOf(z);
    P.text = 'On a line with Z₀ = ' + z0 + ' Ω, a load is Z_L = ' + ZS + '. Find the normalised admittance y_L = g + jb.';
    P.fields = [{
      id: 'g',
      label: 'g (real part of y_L)',
      ans: y[0],
      rel: 0.05,
      abs: 0.04
    }, {
      id: 'b',
      label: 'b (imaginary part of y_L)',
      ans: y[1],
      rel: 0.05,
      abs: 0.04
    }];
    P.steps = ['z_L = ' + smZ(z, 3), 'Half a turn about the centre of the chart (a quarter wavelength of line) gives y = 1/z', 'y_L = 1/(' + smZ(z, 3) + ') = ' + smZ(y, 3)];
    P.scene = {
      mode: 'explore',
      zl: z,
      d: 0,
      showY: true,
      overlay: true
    };
  } else if (type === 's') {
    var zz = z;
    var type2 = smPick(['short', 'open']),
      ss = SM.stub(zz, type2),
      first = ss[0];
    P.z = zz;
    P.stype = type2;
    var ZZ = [+(zz[0] * z0).toFixed(1), +(zz[1] * z0).toFixed(1)];
    P.text = 'A lossless line with Z₀ = ' + z0 + ' Ω ends in Z_L = ' + smZ(ZZ, 1) + ' Ω. A shunt stub (same Z₀, ' + (type2 === 'open' ? 'open' : 'short') + '-circuited) will match it. For the first solution, the one nearer the load, find the stub position d (from the load) and the stub length, both in wavelengths.';
    P.fields = [{
      id: 'd',
      label: 'Stub position d',
      unit: 'λ',
      ans: first.d,
      abs: 0.008
    }, {
      id: 'l',
      label: 'Stub length',
      unit: 'λ',
      ans: first.len,
      abs: 0.008
    }];
    var yl = SM.yOf(zz);
    P.steps = ['z_L = ' + smZ(zz, 3) + ', so y_L = 1/z_L = ' + smZ(yl, 3), 'Turn clockwise along the VSWR circle to the g = 1 circle: d = ' + smF(first.d, 4) + ' λ. (The other crossing is at ' + smF(ss[1].d, 4) + ' λ.)', 'The line admittance there is 1 + j' + smF(first.yin[1], 3) + ', so the stub must supply j' + smF(first.bs, 3), 'Stub length: ' + smF(first.len, 4) + ' λ (' + (type2 === 'open' ? 'open' : 'short') + ' circuit end)'];
    P.scene = {
      mode: 'stub',
      zl: zz,
      stype: type2,
      sol: 0
    };
  } else if (type === 'q') {
    var q = SM.qw(z);
    if (q.matched) {
      return smMake(type);
    }
    P.text = 'A lossless line with Z₀ = ' + z0 + ' Ω ends in Z_L = ' + ZS + '. A quarter-wave transformer will be placed at the first voltage maximum. Find that distance from the load (in λ) and the transformer’s characteristic impedance.';
    P.fields = [{
      id: 'd',
      label: 'Distance to the first voltage maximum',
      unit: 'λ',
      ans: q.max.d,
      abs: 0.008
    }, {
      id: 'z',
      label: 'Transformer Z_T',
      unit: 'Ω',
      ans: q.max.zt * z0,
      rel: 0.03,
      abs: 0.5
    }];
    P.steps = ['z_L = ' + smZ(z, 3) + ', Γ = ' + smZ(g, 4) + ', VSWR = ' + smF(q.s, 3), 'Turn clockwise to the right-hand end of the real axis: d = ∠Γ/(4π) = ' + smF(q.max.d, 4) + ' λ', 'There the line impedance is real: R = VSWR·Z₀ = ' + smF(q.s * z0, 2) + ' Ω', 'Z_T = √(Z₀·R) = ' + smF(q.max.zt * z0, 2) + ' Ω'];
    P.scene = {
      mode: 'qw',
      zl: z,
      qsel: 'max'
    };
  } else {
    var sv = smPick([1.5, 2, 2.5, 3, 4, 5]),
      dmn = smPick([0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.35, 0.4, 0.45]),
      _zz = SM.loadFromMin(sv, dmn);
    P.z = _zz;
    P.text = 'On a lossless line with Z₀ = ' + z0 + ' Ω, a slotted-line measurement gives VSWR = ' + sv + ' and the first voltage minimum at ' + dmn + ' λ from the load. Find the normalised load impedance z_L = r + jx.';
    P.fields = [{
      id: 'r',
      label: 'r (real part of z_L)',
      ans: _zz[0],
      rel: 0.05,
      abs: 0.06
    }, {
      id: 'x',
      label: 'x (imaginary part of z_L)',
      ans: _zz[1],
      rel: 0.05,
      abs: 0.06
    }];
    P.steps = ['At the minimum z = 1/VSWR = ' + smF(1 / sv, 3) + ' (left-hand end of the real axis)', 'Move toward the load (anticlockwise) by ' + dmn + ' λ = ' + smF(dmn * 720, 1) + '° of the chart: Γ_L = −|Γ|·e^(+j4πd) = ' + smZ(SM.zToG(_zz), 4), 'z_L = (1 + Γ_L)/(1 − Γ_L) = ' + smZ(_zz, 3) + ', so Z_L = ' + smZ([_zz[0] * z0, _zz[1] * z0], 1) + ' Ω'];
    P.scene = {
      mode: 'load',
      zl: _zz
    };
  }
  return P;
}
export function smOK(f, v) {
  if (!(typeof v === 'number' && isFinite(v))) return null;
  var e = f.ang ? Math.abs(smDeg((v - f.ans) * Math.PI / 180)) : Math.abs(v - f.ans);
  var tol = Math.max(f.abs || 0, (f.rel || 0) * Math.abs(f.ans));
  return e <= tol;
}
export function SmPractice() {
  var counted = useRef(-1);
  var _useState387 = useState('g'),
    _useState388 = _slicedToArray(_useState387, 2),
    type = _useState388[0],
    setType = _useState388[1],
    _useState389 = useState(0),
    _useState390 = _slicedToArray(_useState389, 2),
    n = _useState390[0],
    setN = _useState390[1],
    _useState391 = useState({}),
    _useState392 = _slicedToArray(_useState391, 2),
    vals = _useState392[0],
    setVals = _useState392[1],
    _useState393 = useState(null),
    _useState394 = _slicedToArray(_useState393, 2),
    res = _useState394[0],
    setRes = _useState394[1],
    _useState395 = useState(false),
    _useState396 = _slicedToArray(_useState395, 2),
    show = _useState396[0],
    setShow = _useState396[1],
    _useState397 = useState({
      s: 0,
      t: 0
    }),
    _useState398 = _slicedToArray(_useState397, 2),
    score = _useState398[0],
    setScore = _useState398[1];
  var P = useMemo(function () {
    return smMake(type);
  }, [type, n]);
  var sc = useMemo(function () {
    return smScene(_objectSpread(_objectSpread({}, P.scene), {}, {
      zl: P.scene.zl
    }));
  }, [P]);
  var next = function next() {
    setN(function (k) {
      return k + 1;
    });
    setVals({});
    setRes(null);
    setShow(false);
  };
  var check = function check() {
    var r = {};
    var allOk = true,
      any = true;
    P.fields.forEach(function (f) {
      var raw = (vals[f.id] || '').trim().replace(',', '.'),
        v = raw === '' ? NaN : Number(raw),
        o = smOK(f, v);
      r[f.id] = o;
      if (o !== true) allOk = false;
      if (o === null) any = false;
    });
    setRes(r);
    if (any && counted.current !== n) {
      counted.current = n;
      rvLog('N:sm:' + type, allOk);
      setScore(function (s) {
        return {
          s: s.s + (allOk ? 1 : 0),
          t: s.t + 1
        };
      });
    }
  };
  return React.createElement("div", {
    className: "grid gap-4 grid-cols-[minmax(0,1fr)]"
  }, React.createElement(Box, {
    title: "Practice problem",
    right: React.createElement("span", {
      className: "d text-[12px]"
    }, "Solved first try: ", score.s, " of ", score.t, " this visit")
  }, React.createElement("div", {
    className: "grid gap-3 grid-cols-[minmax(0,1fr)]"
  }, React.createElement(Seg, {
    label: "Kind of problem",
    value: type,
    options: smTypes,
    onChange: function onChange(t) {
      setType(t);
      setN(function (k) {
        return k + 1;
      });
      setVals({});
      setRes(null);
      setShow(false);
    },
    tone: "cy"
  }), React.createElement("p", {
    className: "m-0 text-[13.5px] leading-relaxed max-w-3xl"
  }, smSub(P.text)), React.createElement("div", {
    className: "grid gap-3 sm:grid-cols-2 grid-cols-[minmax(0,1fr)] max-w-3xl"
  }, P.fields.map(function (f) {
    var id = 'sm-p-' + f.id,
      st = res ? res[f.id] : undefined;
    return React.createElement("div", {
      key: f.id,
      className: "min-w-0"
    }, React.createElement("label", {
      htmlFor: id,
      className: "lab block mb-0.5"
    }, f.label, f.unit ? ' (' + f.unit + ')' : ''), React.createElement("input", {
      id: id,
      className: "mono",
      type: "text",
      inputMode: "decimal",
      autoComplete: "off",
      spellCheck: "false",
      value: vals[f.id] || '',
      "aria-invalid": st === false || st === null,
      style: _objectSpread(_objectSpread({}, F_INPUT), {}, {
        borderColor: st === true ? 'var(--green)' : st === false ? 'var(--red)' : st === null ? 'var(--amber)' : 'var(--line)'
      }),
      onChange: function onChange(e) {
        setVals(function (v) {
          return _objectSpread(_objectSpread({}, v), {}, _defineProperty({}, f.id, e.target.value));
        });
        setRes(null);
      }
    }), React.createElement("div", {
      className: "text-[11.5px] mt-0.5",
      role: "status"
    }, st === true ? React.createElement("span", {
      className: "g"
    }, "Within tolerance.") : st === false ? React.createElement("span", {
      className: "r"
    }, "Not within tolerance", show ? '' : ' yet', ".") : st === null ? React.createElement("span", {
      className: "a"
    }, "Enter a number.") : React.createElement("span", {
      className: "d"
    }, "Tolerance \xB1", f.ang ? f.abs + '°' : f.rel ? Math.round(f.rel * 100) + ' %' : f.abs)));
  })), React.createElement("div", {
    className: "flex flex-wrap gap-2"
  }, React.createElement("button", {
    className: "btn on",
    onClick: check
  }, "Check"), React.createElement("button", {
    className: "btn",
    onClick: function onClick() {
      return setShow(function (s) {
        return !s;
      });
    },
    "aria-expanded": show
  }, show ? 'Hide' : 'Show', " solution"), React.createElement("button", {
    className: "btn",
    onClick: next
  }, "New problem")), show && React.createElement("div", {
    className: "grid gap-3 grid-cols-[minmax(0,1fr)] lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)]"
  }, React.createElement(SmChart, {
    kind: sc.kind,
    overlay: sc.overlay,
    circles: sc.circles,
    points: sc.points,
    paths: sc.paths,
    label: "Chart for the worked solution"
  }), React.createElement("div", {
    className: "inset p-3 min-w-0"
  }, React.createElement("div", {
    className: "lab mb-1"
  }, "Worked solution"), React.createElement("ol", {
    className: "m-0 pl-5 grid gap-1.5 text-[13px] leading-snug list-decimal"
  }, P.steps.map(function (t, i) {
    return React.createElement("li", {
      key: i
    }, smSub(t));
  })), React.createElement("div", {
    className: "mt-2 mono text-[12.5px] g"
  }, P.fields.map(function (f) {
    return f.label.split(' (')[0] + ' = ' + smF(f.ans, 4) + (f.unit ? ' ' + f.unit : '');
  }).join('   ')))))), React.createElement("p", {
    className: "m-0 d text-[12px] max-w-3xl"
  }, "Simulated problems with random values. Answers come from the same exact formulas as the chart, so allow the tolerance shown: it is about what you can read off a paper chart. Your first check on each problem is written into the Weak-spots review (Section 11), as one skill per kind of problem."), React.createElement(NrTf, {
    sec: "sm"
  }), React.createElement(NrFm, {
    sec: "sm"
  }));
}
