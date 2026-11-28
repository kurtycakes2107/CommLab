// Module 3: oscilloscope, spectrum analyser, constellation
// Recovered from CommsLab v34 (main script lines 1818-2217).
import * as React from 'react';
import { useCanvasLoop } from '../ui/primitives.js';
import { DIG, randn } from '../core/bench-model.js';
import { clamp, dec, fromDB, toDB, vToDbm } from '../core/units.js';
import { useRef } from '../core/react-hooks.js';
import { _slicedToArray, _toConsumableArray } from '../core/helpers.js';

export var SEQ = function () {
  var x = 12345;
  return _toConsumableArray(Array(256)).map(function () {
    x = x * 1103515245 + 12345 & 0x7fffffff;
    return x >> 8;
  });
}();
export function grid(g, w, h) {
  var cx = arguments.length > 3 && arguments[3] !== undefined ? arguments[3] : 10;
  var cy = arguments.length > 4 && arguments[4] !== undefined ? arguments[4] : 8;
  g.strokeStyle = '#1d252c';
  g.lineWidth = 1;
  g.beginPath();
  for (var i = 0; i <= cx; i++) {
    g.moveTo(i * w / cx, 0);
    g.lineTo(i * w / cx, h);
  }
  for (var j = 0; j <= cy; j++) {
    g.moveTo(0, j * h / cy);
    g.lineTo(w, j * h / cy);
  }
  g.stroke();
  g.strokeStyle = '#2c363f';
  g.beginPath();
  g.moveTo(0, h / 2);
  g.lineTo(w, h / 2);
  g.moveTo(w / 2, 0);
  g.lineTo(w / 2, h);
  g.stroke();
}
export function glow(g, col) {
  var w = arguments.length > 2 && arguments[2] !== undefined ? arguments[2] : 1.6;
  g.strokeStyle = col;
  g.lineWidth = w;
  g.shadowColor = col;
  g.shadowBlur = 6;
}
export function noGlow(g) {
  g.shadowBlur = 0;
}
export function Scope(_ref18) {
  var s = _ref18.s,
    mod = _ref18.mod,
    esn0 = _ref18.esn0;
  var cv = useCanvasLoop(function (g, w, h, t) {
    g.fillStyle = '#070a0c';
    g.fillRect(0, 0, w, h);
    grid(g, w, h);
    var ph = t / 1000 * (s.run ? 0.35 : 0) % 1,
      mid = h / 2,
      pts = Math.round(w * 1.5);
    g.font = '11px JetBrains Mono, monospace';
    if (s.mode === 'AM') {
      var Vc = s.Vc,
        Vm = s.Vm,
        Nc = 18,
        top = Math.max(Vc + Vm, Vc * 1.2) * 1.12,
        Y = function Y(v) {
          return mid - v / top * (h / 2 - 4);
        },
        vm = function vm(u) {
          return Vm * Math.sin(2 * Math.PI * (u + ph));
        };
      g.fillStyle = 'rgba(255,93,93,.16)';
      for (var i = 0; i < pts; i++) {
        var u = i / pts * 2;
        if (Vc + vm(u) < 0) g.fillRect(i * w / pts, 0, w / pts + 1, h);
      }
      glow(g, '#ffb020', 1);
      g.setLineDash([5, 4]);
      g.beginPath();
      for (var _i3 = 0; _i3 <= pts; _i3++) {
        var _u = _i3 / pts * 2,
          A = Math.max(0, Vc + vm(_u));
        _i3 ? g.lineTo(_i3 * w / pts, Y(A)) : g.moveTo(0, Y(A));
      }
      g.stroke();
      g.beginPath();
      for (var _i4 = 0; _i4 <= pts; _i4++) {
        var _u2 = _i4 / pts * 2,
          _A = Math.max(0, Vc + vm(_u2));
        _i4 ? g.lineTo(_i4 * w / pts, Y(-_A)) : g.moveTo(0, Y(-_A));
      }
      g.stroke();
      g.setLineDash([]);
      glow(g, '#38d0e8', 1);
      g.beginPath();
      for (var _i5 = 0; _i5 <= pts; _i5++) {
        var _u3 = _i5 / pts * 2;
        _i5 ? g.lineTo(_i5 * w / pts, Y(vm(_u3))) : g.moveTo(0, Y(vm(_u3)));
      }
      g.stroke();
      glow(g, '#3ddc84', 1.4);
      g.beginPath();
      var n = pts * 6;
      for (var _i6 = 0; _i6 <= n; _i6++) {
        var _u4 = _i6 / n * 2,
          _A2 = Math.max(0, Vc + vm(_u4)),
          v = _A2 * Math.sin(2 * Math.PI * Nc * _u4);
        _i6 ? g.lineTo(_i6 * w / n, Y(v)) : g.moveTo(0, Y(v));
      }
      g.stroke();
      noGlow(g);
      g.fillStyle = '#8b96a2';
      g.fillText("CH1 modulated  CH2 v_m  dashed: envelope   ".concat(dec(top / 4, 2), " V/div"), 8, 14);
      if (Vm > Vc) {
        g.fillStyle = '#ff5d5d';
        g.fillText('OVERMODULATION: carrier cutoff, envelope clipped', 8, h - 8);
      }
    } else if (s.mode === 'FM') {
      var m = Math.min(mod.fm.m, 20),
        _Nc = Math.max(10, Math.ceil(m * 1.3) + 4),
        _top = s.Vc * 1.25,
        _Y = function _Y(v) {
          return mid - v / _top * (h / 2 - 4);
        };
      glow(g, '#38d0e8', 1);
      g.beginPath();
      for (var _i7 = 0; _i7 <= pts; _i7++) {
        var _u5 = _i7 / pts * 2;
        var y = _Y(0.55 * s.Vc * Math.sin(2 * Math.PI * (_u5 + ph)));
        _i7 ? g.lineTo(_i7 * w / pts, y) : g.moveTo(0, y);
      }
      g.stroke();
      glow(g, '#3ddc84', 1.4);
      g.beginPath();
      var _n2 = Math.min(6000, Math.round(w * _Nc / 2.2) + 400);
      for (var _i8 = 0; _i8 <= _n2; _i8++) {
        var _u6 = _i8 / _n2 * 2,
          _v = s.Vc * Math.sin(2 * Math.PI * _Nc * _u6 + m * Math.sin(2 * Math.PI * (_u6 + ph)) - m * Math.sin(2 * Math.PI * ph));
        _i8 ? g.lineTo(_i8 * w / _n2, _Y(_v)) : g.moveTo(0, _Y(_v));
      }
      g.stroke();
      noGlow(g);
      g.fillStyle = '#8b96a2';
      g.fillText("CH1 FM carrier  CH2 v_m   constant envelope ".concat(dec(_top / 4, 2), " V/div") + (mod.fm.m > 20 ? '  (trace compressed, m>20)' : ''), 8, 14);
    } else {
      var d = DIG[s.dig],
        Ns = 8,
        sp = w / Ns,
        _Nc2 = 3,
        off = Math.floor(t / 700) % 200,
        sig = Math.sqrt(1 / (2 * fromDB(esn0))) * 0.7;
      glow(g, '#3ddc84', 1.3);
      g.beginPath();
      var _n3 = Math.round(w * 1.2);
      for (var _i9 = 0; _i9 <= _n3; _i9++) {
        var _u7 = _i9 / _n3 * Ns,
          k = Math.min(Ns - 1, Math.floor(_u7)),
          p = d.pts[SEQ[(k + off) % 256] % d.pts.length],
          tt = _u7 - k;
        var _v2 = (p[0] * Math.cos(2 * Math.PI * _Nc2 * tt) - p[1] * Math.sin(2 * Math.PI * _Nc2 * tt)) * 0.62 + sig * (Math.random() * 2 - 1) * 1.2;
        _i9 ? g.lineTo(_i9 * w / _n3, mid - _v2 * (h / 2 - 6)) : g.moveTo(0, mid - _v2 * (h / 2 - 6));
      }
      g.stroke();
      noGlow(g);
      g.strokeStyle = 'rgba(56,208,232,.35)';
      g.setLineDash([3, 5]);
      for (var _k2 = 1; _k2 < Ns; _k2++) {
        g.beginPath();
        g.moveTo(_k2 * sp, 0);
        g.lineTo(_k2 * sp, h);
        g.stroke();
      }
      g.setLineDash([]);
      g.fillStyle = '#8b96a2';
      g.fillText("".concat(s.dig, " carrier, symbol boundaries dashed, ").concat(_Nc2, " cycles/symbol"), 8, 14);
    }
  }, 30);
  return React.createElement("canvas", {
    ref: cv,
    style: {
      height: 250
    },
    className: "inset",
    "aria-label": "Oscilloscope time-domain display"
  });
}
export function Spectrum(_ref19) {
  var s = _ref19.s,
    mod = _ref19.mod,
    esn0 = _ref19.esn0;
  var cv = useCanvasLoop(function (g, w, h) {
    g.fillStyle = '#070a0c';
    g.fillRect(0, 0, w, h);
    var W = w - 62,
      X0 = 40,
      Hh = h - 26;
    var lines = [],
      span,
      cont = null,
      top;
    if (s.mode === 'AM') {
      span = Math.max(10 * s.amFm, 12);
      lines.push([0, mod.am.a0]);
      mod.am.sb.forEach(function (v, i) {
        if (v > 1e-6) {
          lines.push([(i + 1) * s.amFm, v]);
          lines.push([-(i + 1) * s.amFm, v]);
        }
      });
    } else if (s.mode === 'FM') {
      var fm = s.fmFm;
      span = Math.max(mod.fm.carson * 1.7, 6 * fm);
      mod.fm.J.forEach(function (j, n) {
        var v = s.Vc * Math.abs(j);
        if (n === 0) lines.push([0, v]);else {
          lines.push([n * fm, v]);
          lines.push([-n * fm, v]);
        }
      });
    } else {
      var Rs = s.fb / DIG[s.dig].k;
      span = Rs * 6;
      cont = function cont(f) {
        var x = Math.PI * f / Rs,
          sn = Math.abs(x) < 1e-9 ? 1 : Math.sin(x) / x;
        return sn * sn;
      };
    }
    var pkdbm = s.mode === 'D' ? 0 : Math.max.apply(Math, _toConsumableArray(lines.map(function (l) {
      return vToDbm(l[1]);
    })).concat([-200]));
    top = s.mode === 'AM' || s.mode === 'FM' ? Math.ceil((pkdbm + 4) / 10) * 10 : 0;
    var bot = top - 90;
    var Xf = function Xf(o) {
        return X0 + (o / span + 0.5) * W;
      },
      Yd = function Yd(d) {
        return 6 + (top - d) / (top - bot) * (Hh - 6);
      };
    g.font = '10px JetBrains Mono, monospace';
    g.strokeStyle = '#1d252c';
    g.fillStyle = '#8b96a2';
    g.textAlign = 'right';
    for (var d = top; d >= bot; d -= 10) {
      g.beginPath();
      g.moveTo(X0, Yd(d));
      g.lineTo(w - 6, Yd(d));
      g.stroke();
      g.fillText(d, X0 - 4, Yd(d) + 3);
    }
    g.textAlign = 'center';
    for (var i = 0; i <= 10; i++) {
      var o = (i / 10 - 0.5) * span;
      g.beginPath();
      g.moveTo(Xf(o), 6);
      g.lineTo(Xf(o), Hh);
      g.stroke();
      if (i % 2 === 0) g.fillText(i === 5 ? 'f_c' : (o > 0 ? '+' : '') + dec(o, span < 30 ? 1 : 0) + 'k', Xf(o), h - 10);
    }
    var rbw = span / 160,
      floor = -84 + toDB(1),
      tr = [];
    var _loop2 = function _loop2() {
      var o = (px / W - 0.5) * span;
      var p = fromDB(floor) * (0.7 + 0.6 * Math.random());
      if (cont) p += fromDB(-10) * cont(o) * 0 + fromDB(-8) * cont(o);else lines.forEach(function (_ref20) {
        var _ref21 = _slicedToArray(_ref20, 2),
          f = _ref21[0],
          v = _ref21[1];
        var dd = (o - f) / rbw;
        p += fromDB(vToDbm(v)) / (1 + Math.pow(dd, 4));
      });
      tr.push(toDB(p));
    };
    for (var px = 0; px <= W; px += 1) {
      _loop2();
    }
    g.fillStyle = 'rgba(61,220,132,.12)';
    g.beginPath();
    g.moveTo(X0, Hh);
    tr.forEach(function (d, i) {
      return g.lineTo(X0 + i, Yd(Math.max(bot, d)));
    });
    g.lineTo(X0 + W, Hh);
    g.fill();
    glow(g, '#3ddc84', 1.3);
    g.beginPath();
    tr.forEach(function (d, i) {
      var y = Yd(clamp(d, bot, top));
      i ? g.lineTo(X0 + i, y) : g.moveTo(X0, y);
    });
    g.stroke();
    noGlow(g);
    if (cont) {
      g.strokeStyle = '#ffb020';
      g.setLineDash([4, 4]);
      [-1, 1].forEach(function (k) {
        var x = Xf(k * s.fb / DIG[s.dig].k);
        g.beginPath();
        g.moveTo(x, 6);
        g.lineTo(x, Hh);
        g.stroke();
      });
      g.setLineDash([]);
      g.fillStyle = '#ffb020';
      g.textAlign = 'left';
      g.fillText('null-to-null = 2 × baud', X0 + 6, Hh - 6);
    }
    g.fillStyle = '#38d0e8';
    g.textAlign = 'left';
    g.fillText(cont ? 'dB re peak (sin x / x)²' : 'dBm into 50 Ω   RBW ' + dec(rbw, 2) + ' kHz', X0 + 6, 16);
    if (s.mode === 'AM' && mod.am.over) {
      g.fillStyle = '#ff5d5d';
      g.fillText('splatter: extra sidebands at f_c ± k f_m', X0 + 6, 30);
    }
  }, 20);
  return React.createElement("canvas", {
    ref: cv,
    style: {
      height: 250
    },
    className: "inset",
    "aria-label": "Spectrum analyzer frequency-domain display"
  });
}
export function Constellation(_ref22) {
  var s = _ref22.s,
    esn0 = _ref22.esn0;
  var pts = useRef([]),
    stat = useRef({
      ser: 0
    }),
    last = useRef(0);
  var cv = useCanvasLoop(function (g, w, h, t) {
    var d = DIG[s.dig];
    if (t - last.current > 120) {
      last.current = t;
      var sg = Math.sqrt(1 / (2 * fromDB(esn0)));
      var err = 0;
      pts.current = _toConsumableArray(Array(420)).map(function () {
        var k = Math.floor(Math.random() * d.pts.length),
          p = d.pts[k],
          r = [p[0] + sg * randn(), p[1] + sg * randn()];
        var b = 0,
          bd = 1e9;
        d.pts.forEach(function (q, i) {
          var e = Math.pow(q[0] - r[0], 2) + Math.pow(q[1] - r[1], 2);
          if (e < bd) {
            bd = e;
            b = i;
          }
        });
        if (b !== k) err++;
        return r;
      });
      stat.current.ser = err / 420;
    }
    g.fillStyle = '#070a0c';
    g.fillRect(0, 0, w, h);
    var sz = Math.min(w, h),
      cx = w / 2,
      cy = h / 2,
      sc = sz / 2 * 0.74;
    g.strokeStyle = '#1d252c';
    g.beginPath();
    for (var i = -2; i <= 2; i++) {
      g.moveTo(cx + i * sc / 1.4 * 0.7, 0);
      g.lineTo(cx + i * sc / 1.4 * 0.7, h);
      g.moveTo(0, cy + i * sc / 1.4 * 0.7);
      g.lineTo(w, cy + i * sc / 1.4 * 0.7);
    }
    g.stroke();
    g.strokeStyle = '#2c363f';
    g.beginPath();
    g.moveTo(0, cy);
    g.lineTo(w, cy);
    g.moveTo(cx, 0);
    g.lineTo(cx, h);
    g.stroke();
    g.fillStyle = 'rgba(61,220,132,.55)';
    pts.current.forEach(function (p) {
      g.beginPath();
      g.arc(cx + p[0] * sc, cy - p[1] * sc, 2, 0, 7);
      g.fill();
    });
    g.strokeStyle = '#38d0e8';
    g.lineWidth = 1.5;
    d.pts.forEach(function (p) {
      g.beginPath();
      g.arc(cx + p[0] * sc, cy - p[1] * sc, 5, 0, 7);
      g.stroke();
    });
    g.fillStyle = '#8b96a2';
    g.font = '10px JetBrains Mono, monospace';
    g.fillText('I', w - 12, cy - 4);
    g.fillText('Q', cx + 6, 12);
    g.fillStyle = '#ffb020';
    g.fillText("measured SER ".concat((stat.current.ser * 100).toFixed(1), "%"), 8, h - 8);
  }, 15);
  return React.createElement("canvas", {
    ref: cv,
    style: {
      height: 250
    },
    className: "inset",
    "aria-label": "Constellation diagram"
  });
}
