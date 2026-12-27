// Module 16: answer checker (second-route verification of every calculator)
// Recovered from CommsLab v34 (main script lines 49967-51558).
import * as React from 'react';
import { syDay, sySaveFile } from '../sync/offline-sync.js';
import { Box } from '../labs/lab-ui.js';
import { DEP } from '../practice/problem-data.js';
import { FORMS, F_INPUT } from '../reference/formula-data.js';
import { Icon } from '../ui/primitives.js';
import { EnginePanel } from './engine-regression-panel.js';
import { BerValidationPanel } from './ber-validation-panel.js';
import { useMemo, useState } from '../core/react-hooks.js';
import { _asyncToGenerator, _objectSpread, _regeneratorRuntime, _slicedToArray } from '../core/helpers.js';

export var CK = {};
CK.K_COURSE = {
  c: 3e8,
  k: 1.38e-23,
  q: 1.6e-19,
  ft: 3.281
};
CK.K_CODATA = {
  c: 299792458,
  k: 1.380649e-23,
  q: 1.602176634e-19,
  ft: 1 / 0.3048
};
CK.SPECIAL = {
  mi: 1609.344,
  ft: 0.3048
};
CK.PRE = {
  p: 1e-12,
  n: 1e-9,
  'µ': 1e-6,
  'μ': 1e-6,
  m: 1e-3,
  c: 1e-2,
  k: 1e3,
  M: 1e6,
  G: 1e9
};
CK.BASES = ['Hz', 'V', 'A', 'W', 'F', 'H', 'S', 'Ω', 's', 'm', 'K', 'b/s', 'Bd', 'W/m²', 'V/m', 'S/m', 'Ω/m', 'H/m', 'F/m', 'm/s', 'm²', 'J'];
CK.plainSeen = {};
CK.uf = function (u0) {
  var u = String(u0 == null ? '' : u0).replace(/\s*\(.*\)\s*$/, '').trim();
  if (u.indexOf(' / ') > 0) u = u.split(' / ')[0].trim();
  var sc = /^×\s*10\^\{(-?\d+)\}\s*(.*)$/.exec(u);
  if (sc) return Math.pow(10, +sc[1]) * CK.uf(sc[2]);
  if (CK.SPECIAL[u]) return CK.SPECIAL[u];
  if (CK.BASES.indexOf(u) >= 0) return 1;
  if (u.length > 1) {
    var p = CK.PRE[u[0]],
      rest = u.slice(1);
    if (p && CK.BASES.indexOf(rest) >= 0) return p;
  }
  CK.plainSeen[u0 == null ? '' : String(u0)] = 1;
  return 1;
};
CK.si = function (f, v) {
  var o = {};
  f.calc.i.forEach(function (a) {
    var x = v[a[0]];
    o[a[0]] = a[4] === 'text' || typeof x !== 'number' ? x : x * CK.uf(a[2]);
  });
  return o;
};
export var ck_c = {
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
  mod: function mod(a) {
    return Math.hypot(a[0], a[1]);
  },
  ang: function ang(a) {
    return Math.atan2(a[1], a[0]);
  },
  sqrt: function sqrt(a) {
    var r = Math.sqrt(Math.hypot(a[0], a[1])),
      t = Math.atan2(a[1], a[0]) / 2;
    return [r * Math.cos(t), r * Math.sin(t)];
  }
};
export var ck_log = function ck_log(x) {
  return Math.log(x) / Math.LN10;
};
export var ck_deg = function ck_deg(r) {
    return r * 180 / Math.PI;
  },
  ck_rad = function ck_rad(d) {
    return d * Math.PI / 180;
  };
export var ck_bits = function ck_bits(x) {
  var n = 0;
  while (x > 0n) {
    n++;
    x >>= 1n;
  }
  return n;
};
export var ck_pow = function ck_pow(b, e, m) {
  var r = 1n;
  b %= m;
  while (e > 0n) {
    if (e & 1n) r = r * b % m;
    b = b * b % m;
    e >>= 1n;
  }
  return r;
};
export var ck_inv = function ck_inv(a, m) {
  var r0 = a,
    r1 = m,
    s0 = 1n,
    s1 = 0n;
  while (r1 !== 0n) {
    var q = r0 / r1;
    var _ref276 = [r1, r0 - q * r1];
    r0 = _ref276[0];
    r1 = _ref276[1];
    var _ref277 = [s1, s0 - q * s1];
    s0 = _ref277[0];
    s1 = _ref277[1];
  }
  return r0 === 1n ? (s0 % m + m) % m : null;
};
export var ck_nbits = function ck_nbits(x) {
  var n = 0;
  while (Math.pow(2, n) - 1 < x && n < 1100) n++;
  return n;
};
export var ck_pos = function ck_pos(t) {
  var a = Math.atan(t);
  if (a < 0) a += Math.PI;
  return a;
};
CK.make = function (K) {
  var T = {};
  T.F1 = function (v) {
    return [2 * v.fm, Math.floor(1.07e6 / (2 * v.fm) + 1e-9)];
  };
  T.F4 = function (v) {
    var m = (v.vmax - v.vmin) / (v.vmax + v.vmin);
    return [m, m * 100, (v.vmax + v.vmin) / 2, (v.vmax - v.vmin) / 2, m > 1 ? 'Overmodulated' : 'OK'];
  };
  T.F5 = function (v) {
    var t = Math.sqrt(v.m1 * v.m1 + v.m2 * v.m2 + v.m3 * v.m3);
    return [t, t * 100];
  };
  T.F6 = function (v) {
    return [v.ec * v.ec / (2 * v.r)];
  };
  T.F8 = function (v) {
    var sb = v.m * v.m * v.pc / 4,
      pt = v.pc + 2 * sb;
    return [sb, pt, 2 * sb / pt * 100, (pt - sb) / pt * 100];
  };
  T.F9 = function (v) {
    var f = Math.sqrt(1 + v.m * v.m / 2);
    return [v.ic * f, f];
  };
  T.F12 = function (v) {
    return [v.pc * v.m * v.m / 2, v.pc * v.m * v.m / 4];
  };
  T.F14 = function (v) {
    return [v.pc * v.m * v.m / 4, v.m / 2];
  };
  T.F15 = function (v) {
    var f = 1 / (2 * Math.PI * Math.sqrt(v.l * v.c)),
      xl = 2 * Math.PI * f * v.l,
      q = xl / v.r;
    return [f, xl, q, f / q];
  };
  T.F16 = function (v) {
    return [v.b60 / v.b30];
  };
  T.F17 = function (v) {
    return [v.rf + 2 * v["if"], v.rf - 2 * v["if"], v.rf + v["if"]];
  };
  T.F18 = function (v) {
    var fi = v.rf + 2 * v["if"],
      rho = fi / v.rf - v.rf / fi,
      i = Math.sqrt(1 + v.q * v.q * rho * rho);
    return [fi, rho, i, 20 * ck_log(i)];
  };
  T.F20 = function (v) {
    var m = v.d / v.fm;
    return [m, m < 1 ? /^Narrow/ : /^Wide/, 2 * (v.d + v.fm)];
  };
  T.F21 = function (v) {
    return [v.da / v.dm * 100];
  };
  T.F22 = function (v) {
    return [2 * (v.d + v.fm), v.d / v.fm, 2 * v.n * v.fm, 2 * v.fm];
  };
  T.F23 = function (v) {
    var p = v.kp * v.vm;
    return [p, ck_deg(p)];
  };
  T.F25 = function (v) {
    var dr = v.pmax - v.pmin;
    return [dr, Math.pow(10, dr / 10), Math.pow(10, dr / 20)];
  };
  T.F26 = function (v) {
    var p = K.k * v.t * v.b;
    return [p, 10 * ck_log(p / 1e-3)];
  };
  T.F27 = function (v) {
    return [Math.sqrt(4 * K.k * v.t * v.b * v.r)];
  };
  T.F28 = function (v) {
    return [Math.sqrt(v.a * v.a + v.b * v.b + v.c * v.c)];
  };
  T.F29 = function (v) {
    return [Math.sqrt(2 * K.q * v.b * v.i)];
  };
  T.F30 = function (v) {
    var r = v.ps / v.pn;
    return [r, 10 * ck_log(r)];
  };
  T.F31 = function (v) {
    var d2 = Math.abs(v.a2) / Math.abs(v.a1),
      d3 = Math.abs(v.a3) / Math.abs(v.a1),
      d4 = Math.abs(v.a4) / Math.abs(v.a1),
      t = Math.sqrt(d2 * d2 + d3 * d3 + d4 * d4);
    return [d2, d3, t * 100, 1 + t * t];
  };
  T.F32 = function (v) {
    var nf = v.sin - v.sout;
    return [nf, Math.pow(10, nf / 10)];
  };
  T.F33 = function (v) {
    var f = Math.pow(10, v.nf / 10);
    return [f, v.ta * (f - 1)];
  };
  T.F34 = function (v) {
    var r = v.snd / v.nd;
    return [r, 10 * ck_log(r)];
  };
  T.F35 = function (v) {
    var s = v.a + v.b + v.c;
    return [s, Math.pow(10, s / 10)];
  };
  T.F36 = function (v) {
    var f = v.f1,
      g = v.g1;
    f += (v.f2 - 1) / g;
    g *= v.g2;
    f += (v.f3 - 1) / g;
    return [f, 10 * ck_log(f), 290 * (f - 1)];
  };
  T.F37 = function (v) {
    return [v.t1 + v.t2 / v.g1 + v.t3 / (v.g1 * v.g2)];
  };
  T.F38 = function (v) {
    return [v.r1 + v.r2 / (v.g1 * v.g1) + v.r3 / (v.g1 * v.g1 * v.g2 * v.g2)];
  };
  T.F41 = function (v) {
    var r = Math.pow(10, v.snr / 10);
    return [v.b * Math.log2(1 + r), r];
  };
  T.F42 = function (v) {
    if (v.m < 1) return null;
    var n = Math.log2(v.m);
    return [n, 2 * v.b * n];
  };
  T.F43 = function (v) {
    return [v.fb / v.n];
  };
  T.F45 = function (v) {
    var d = Math.abs(v.fm - v.fs) / 2;
    return [d, (v.fm + v.fs) / 2, 2 * (d + v.fb), v.fb];
  };
  T.F48 = function (v) {
    return [Math.pow(2, v.n), v.fb / v.n];
  };
  T.F49 = function (v) {
    return [2 * v.fa, 2 * v.fa * v.n];
  };
  T.F50 = function (v) {
    var dr = v.vmax / v.res;
    return [dr, 20 * ck_log(dr), ck_nbits(dr)];
  };
  T.F51 = function (v) {
    var dr = Math.pow(10, v.dr / 20),
      n = ck_nbits(dr);
    return [dr, n, n + 1, (n + 1) / v.act * 100];
  };
  T.F53 = function (v) {
    var b = String(v.bits);
    if (!/^[01]+$/.test(b)) return null;
    var ones = b.split('').filter(function (c) {
        return c === '1';
      }).length,
      e = ones % 2,
      o = 1 - e;
    return [ones, e, b + e, o, b + o];
  };
  T.F55 = function (v) {
    var d = String(v.d),
      g = String(v.g);
    if (!/^[01]+$/.test(d) || !/^1[01]*$/.test(g) || g.length < 2) return null;
    var gl = g.length - 1;
    var D = BigInt('0b' + d) << BigInt(gl);
    var G = BigInt('0b' + g);
    while (ck_bits(D) >= ck_bits(G) && D > 0n) {
      D ^= G << BigInt(ck_bits(D) - ck_bits(G));
    }
    var r = D.toString(2).padStart(gl, '0');
    return [r, d + r];
  };
  T.F56 = function (v) {
    var n = 1;
    while (Math.pow(2, n) < v.m + n + 1) n++;
    return [n, v.m + n];
  };
  T.F57 = function (v) {
    return [(112 - 4 * v.n) * 1e3];
  };
  T.F58 = function (v) {
    var fr = v.ch * v.bits + 1;
    return [v.fs * v.bits, fr, fr * v.fs];
  };
  T.F59 = function (v) {
    var tb = 1 / v.r;
    return [tb, v.n * tb, 2 * v.n * v.n * tb];
  };
  T.F60 = function (v) {
    return [v.n * v.n / (2 * (Math.pow(2, v.k) - 1))];
  };
  T.F61 = function (v) {
    return [2 * v.b + v.d];
  };
  T.F62 = function (v) {
    return [23 * v.b + v.d, 30 * v.b + v.d, 23 * v.b + v.d + 8e3, 30 * v.b + v.d + 64e3];
  };
  T.F63 = function (v) {
    return [v.n * (v.n - 1) / 2];
  };
  T.F64 = function (v) {
    var p = v.p;
    if (!(p >= 1 && p <= 30) || p !== Math.floor(p)) return null;
    var h = 32 - p;
    var bits = '1'.repeat(p) + '0'.repeat(h),
      mask = [0, 8, 16, 24].map(function (i) {
        return parseInt(bits.slice(i, i + 8), 2);
      }).join('.');
    return [h, Math.pow(2, h) - 2, mask];
  };
  T.F65 = function (v) {
    var p = BigInt(Math.round(v.p)),
      q = BigInt(Math.round(v.q)),
      e = BigInt(Math.round(v.e)),
      m = BigInt(Math.round(v.m));
    var n = p * q,
      ph = (p - 1n) * (q - 1n),
      d = ck_inv(e, ph);
    if (d === null || m >= n) return null;
    var c = ck_pow(m, e, n);
    return [Number(n), Number(ph), Number(d), Number(c), Number(ck_pow(c, d, n))];
  };
  T.F67 = function (v) {
    return [v.hdr + v.pay, v.hdr / (v.hdr + v.pay) * 100];
  };
  T.F68 = function (v) {
    return [276 / Math.sqrt(v.er) * ck_log(2 * v.s / v.d)];
  };
  T.F69 = function (v) {
    return [138 / Math.sqrt(v.er) * ck_log(v.D / v.d), 1 / Math.sqrt(v.er)];
  };
  T.F70 = function (v) {
    var w = 2 * Math.PI * v.f,
      zs = [v.r, w * v.l],
      ys = [v.g, w * v.c],
      z0 = ck_c.sqrt(ck_c.div(zs, ys)),
      ga = ck_c.sqrt(ck_c.mul(zs, ys));
    return [ck_c.mod(z0), ck_deg(ck_c.ang(z0)), ga[0], ga[1], Math.sqrt(v.l / v.c)];
  };
  T.F71 = function (v) {
    return [2 * Math.PI / v.lam, 360 / v.lam];
  };
  T.F72 = function (v) {
    var f = 1 / Math.sqrt(v.er);
    return [f, K.c * f];
  };
  T.F73 = function (v) {
    var zl = [v.rl, v.xl],
      g = ck_c.div(ck_c.sub(zl, [v.z0, 0]), ck_c.add(zl, [v.z0, 0])),
      m = ck_c.mod(g);
    return [m, ck_deg(ck_c.ang(g)), m >= 1 ? Infinity : (1 + m) / (1 - m), m === 0 ? Infinity : -20 * ck_log(m), m >= 1 ? Infinity : -10 * ck_log(1 - m * m), m * m * 100];
  };
  T.F74 = function (v) {
    var s = v.vmax / v.vmin,
      m = (s - 1) / (s + 1);
    return [s, m, m * m * 100, s * s];
  };
  T.F75 = function (v) {
    var m = (v.swr - 1) / (v.swr + 1);
    return [m, -20 * ck_log(m), -10 * ck_log(1 - m * m)];
  };
  T.F78 = function (v) {
    var zl = [v.rl, v.xl],
      g = ck_c.div(ck_c.sub(zl, [v.z0, 0]), ck_c.add(zl, [v.z0, 0])),
      th = 4 * Math.PI * v.s,
      gi = ck_c.mul(g, [Math.cos(th), -Math.sin(th)]),
      zi = ck_c.div(ck_c.add([1, 0], gi), ck_c.sub([1, 0], gi)),
      z = [zi[0] * v.z0, zi[1] * v.z0];
    return [z[0], z[1], ck_c.mod(z), ck_deg(ck_c.ang(z))];
  };
  T.F80 = function (v) {
    return [Math.sqrt(v.z0 * v.rl)];
  };
  T.F81 = function (v) {
    var t = ck_rad(v.th);
    return [v.z0 / v.swr, v.z0 * v.swr, (t + Math.PI) / 2, t / 2, (t + Math.PI) / (4 * Math.PI), t / (4 * Math.PI)];
  };
  T.F82 = function (v) {
    var b = ck_pos(-v.xl / v.zos);
    return [b, ck_deg(b), b / (2 * Math.PI)];
  };
  T.F83 = function (v) {
    var b = ck_pos(v.zos / v.xl);
    return [b, ck_deg(b), b / (2 * Math.PI)];
  };
  T.F84 = function (v) {
    var b = ck_pos(v.yos / v.b);
    return [b, ck_deg(b), b / (2 * Math.PI)];
  };
  T.F85 = function (v) {
    var b = ck_pos(-v.b / v.yos);
    return [b, ck_deg(b), b / (2 * Math.PI)];
  };
  T.F86 = function (v) {
    return [87 / Math.sqrt(v.er + 1.41) * Math.log(5.98 * v.h / (0.8 * v.w + v.t))];
  };
  T.F87 = function (v) {
    return [60 / Math.sqrt(v.er) * Math.log(4 * v.d / (0.67 * Math.PI * (0.8 * v.w + v.t)))];
  };
  T.F89 = function (v) {
    return [377 / Math.sqrt(v.er)];
  };
  T.F90 = function (v) {
    var pd = v.p / (4 * Math.PI * v.r * v.r);
    return [pd, Math.sqrt(377 * pd)];
  };
  T.F91 = function (v) {
    return [Math.sqrt(30 * v.p) / v.r];
  };
  T.F92 = function (v) {
    var lam = K.c / v.f,
      r = Math.pow(4 * Math.PI * v.d / lam, 2);
    return [lam, r, 10 * ck_log(r), 92.4 + 20 * ck_log(v.f / 1e9) + 20 * ck_log(v.d / 1e3)];
  };
  T.F93 = function (v) {
    return [30 * ck_log(v.d / 1e3) + 10 * ck_log(6 * v.a * v.b * v.f / 1e9) - 10 * ck_log(1 - v.r) - 70];
  };
  T.F94 = function (v) {
    return [9 * Math.sqrt(v.n)];
  };
  T.F95 = function (v) {
    var m = v.fc / Math.cos(ck_rad(v.th));
    return [m, 0.85 * m];
  };
  T.F96 = function (v) {
    return [v.d / (2 * Math.tan(ck_rad(v.th)))];
  };
  T.F97 = function (v) {
    var ft = function ft(x) {
      return x * K.ft;
    };
    return [(Math.sqrt(17 * v.ht) + Math.sqrt(17 * v.hr)) * 1e3, (Math.sqrt(2 * ft(v.ht)) + Math.sqrt(2 * ft(v.hr))) * 1609.344];
  };
  T.F98 = function (v) {
    return [v.d1 / 1e3 * (v.d2 / 1e3) / (12.75 * v.k)];
  };
  T.F99 = function (v) {
    var r = 17.3 * Math.sqrt(v.n * (v.d1 / 1e3) * (v.d2 / 1e3) / (v.f / 1e9 * ((v.d1 + v.d2) / 1e3)));
    return [r, 0.6 * r];
  };
  T.F100 = function (v) {
    var re = 6370 / (1 - 0.04665 * Math.exp(0.005577 * v.ns));
    return [re * 1e3, re / 6370];
  };
  T.F101 = function (v) {
    var rr = v.p / (v.i * v.i);
    return [rr, v.re + rr, rr / (rr + v.re) * 100];
  };
  T.F102 = function (v) {
    return [v.pr / v.pin * 100, v.pin - v.pr];
  };
  T.F104 = function (v) {
    var e = v.p * Math.pow(10, v.g / 10);
    return [e, 10 * ck_log(e), 10 * ck_log(e) + 30];
  };
  T.F105 = function (v) {
    var lam = K.c / v.f,
      ac = Math.pow(10, v.g / 10) * lam * lam / (4 * Math.PI);
    return [ac, v.pd * ac];
  };
  T.F109 = function (v) {
    var lam = K.c / v.f,
      ns = v.n * v.s;
    return [10 * ck_log(15 * Math.PI * Math.PI * v.d * v.d * ns / Math.pow(lam, 3)), 52 * Math.pow(lam, 1.5) / (Math.PI * v.d * Math.sqrt(ns))];
  };
  T.F110 = function (v) {
    var lam = K.c / v.f,
      g = v.e * Math.pow(Math.PI * v.d / lam, 2);
    return [g, 10 * ck_log(g), 70 * lam / v.d];
  };
  T.F111 = function (v) {
    var lam = K.c / v.f,
      g = 7.5 * v.de * v.dh / (lam * lam);
    return [g, 10 * ck_log(g), 70 * lam / v.dh, 56 * lam / v.de];
  };
  T.F113 = function (v) {
    var lc = 2 / Math.sqrt(Math.pow(v.m / v.a, 2) + Math.pow(v.n / v.b, 2));
    if (!isFinite(lc)) return null;
    return [lc, K.c / lc];
  };
  T.F114 = function (v) {
    var lam = K.c / v.f,
      x = 1 - Math.pow(lam / v.lc, 2);
    if (!(x > 0)) return null;
    return [lam, lam / Math.sqrt(x)];
  };
  T.F115 = function (v) {
    var lam = K.c / v.f,
      x = 1 - Math.pow(lam / v.lc, 2);
    if (!(x > 0)) return null;
    return [K.c * Math.sqrt(x), K.c / Math.sqrt(x), 1];
  };
  T.F116 = function (v) {
    var lam = K.c / v.f,
      x = 1 - Math.pow(lam / v.lc, 2);
    if (!(x > 0)) return null;
    return [377 / Math.sqrt(x), 377 * Math.sqrt(x)];
  };
  T.F117 = function (v) {
    return [v.c0 / Math.sqrt(1 + 2 * Math.abs(v.v))];
  };
  T.F118 = function (v) {
    if (!(v.ncl <= v.nco)) return null;
    return [ck_deg(Math.asin(v.ncl / v.nco))];
  };
  T.F119 = function (v) {
    var x = v.nco * v.nco - v.ncl * v.ncl;
    if (!(x >= 0 && x <= 1)) return null;
    var a = ck_deg(Math.asin(Math.sqrt(x)));
    return [Math.sqrt(x), a, 2 * a];
  };
  T.F120 = function (v) {
    var loss = v.a * (v.l / 1e3) + v.x;
    return [loss, v.pt - loss];
  };
  return T;
};
CK.num = function (x) {
  if (typeof x === 'number') return x;
  if (typeof x === 'string') {
    var m = /^\s*(-?\d+(?:\.\d+)?(?:e[-+]?\d+)?)(?:\s*×\s*10\^\{(-?\d+)\})?\s*$/i.exec(x.replace(/−/g, '-'));
    if (m) return +m[1] * (m[2] ? Math.pow(10, +m[2]) : 1);
  }
  return NaN;
};
CK.same = function (a, e, tol, atol) {
  if (a === e) return true;
  if (!isFinite(a) || !isFinite(e)) return a === Infinity && e === Infinity || a === -Infinity && e === -Infinity;
  return Math.abs(a - e) <= tol * Math.max(Math.abs(a), Math.abs(e)) + (atol || 0) + 1e-300;
};
CK.compare = function (f, v, o, T, tol) {
  var res = {
    n: 0,
    bad: [],
    skip: false
  };
  var fn = T[f.id];
  if (!fn) {
    res.skip = true;
    return res;
  }
  var sv = CK.si(f, v);
  var ex;
  try {
    ex = fn(sv);
  } catch (e) {
    res.skip = true;
    return res;
  }
  if (!ex || ex.some(function (x) {
    return typeof x === 'number' && isNaN(x);
  })) {
    res.skip = true;
    return res;
  }
  if (!o || o.length !== ex.length) {
    res.bad.push({
      j: -1,
      label: 'number of outputs',
      app: o ? o.length : 'none',
      exp: ex.length
    });
    return res;
  }
  for (var j = 0; j < ex.length; j++) {
    var _e2 = ex[j],
      r = o[j],
      a = r[1],
      lab = r[0];
    if (_e2 instanceof RegExp) {
      res.n++;
      if (!_e2.test(String(a))) res.bad.push({
        j: j,
        label: lab,
        app: String(a),
        exp: String(_e2)
      });
      continue;
    }
    if (typeof _e2 === 'string') {
      res.n++;
      if (String(a) !== _e2) res.bad.push({
        j: j,
        label: lab,
        app: String(a),
        exp: _e2
      });
      continue;
    }
    var an = CK.num(a);
    res.n++;
    if (isNaN(an)) {
      res.bad.push({
        j: j,
        label: lab,
        app: String(a),
        exp: _e2
      });
      continue;
    }
    var f2 = CK.uf(r[2]),
      asi = an * f2;
    {
      var isdB = /^dB/.test(String(r[2] || ''));
      if (isFinite(asi) && isFinite(_e2)) {
        if (isdB) res.maxDb = Math.max(res.maxDb || 0, Math.abs(asi - _e2));else res.maxRel = Math.max(res.maxRel || 0, Math.abs(asi - _e2) / Math.max(Math.abs(_e2), 1e-300));
      }
    }
    if (!CK.same(asi, _e2, tol, tol > 1e-6 && /^dB/.test(String(r[2] || '')) ? 0.01 : 0)) res.bad.push({
      j: j,
      label: lab,
      unit: r[2] || '',
      app: an,
      exp: _e2 / f2,
      rel: Math.abs(asi - _e2) / Math.max(Math.abs(_e2), 1e-300)
    });
  }
  return res;
};
CK.stress = function (f, R, spec) {
  var sc = [0.3, 0.5, 0.8, 1, 1.3, 2, 3.7, 10],
    v = {};
  var nz = f.calc.i.filter(function (a) {
    return typeof a[3] === 'number' && a[3] !== 0;
  }).map(function (a) {
    return Math.abs(a[3]);
  });
  var avg = nz.length ? nz.reduce(function (s, x) {
    return s + x;
  }, 0) / nz.length : 1;
  f.calc.i.forEach(function (a) {
    var d = a[3];
    if (a[4] === 'text' || typeof d !== 'number') {
      v[a[0]] = d;
      return;
    }
    var x;
    if (d === 0) x = R() < 0.5 ? 0 : +(avg * R()).toPrecision(2);else x = +(d * sc[Math.floor(R() * sc.length)]).toPrecision(3);
    if (Number.isInteger(d) && Math.abs(d) >= 2) x = Math.max(1, Math.round(x));
    v[a[0]] = x;
  });
  if (spec && spec.g && R() < 0.7) {
    try {
      return spec.g(R, function (a) {
        return a[Math.floor(R() * a.length)];
      });
    } catch (e) {}
  }
  return v;
};
CK.run = function (FORMS, DEP, opt) {
  opt = opt || {};
  var K = opt.codata ? CK.K_CODATA : CK.K_COURSE,
    tol = opt.tol || (opt.codata ? 0.01 : 1e-9),
    T = CK.make(K);
  var nP = opt.problems || 300,
    nS = opt.stress || 200;
  var rows = [];
  var tot = {
    samples: 0,
    compared: 0,
    bad: 0,
    skipped: 0,
    formulas: 0,
    noSecond: []
  };
  FORMS.filter(function (f) {
    return f.calc;
  }).forEach(function (f) {
    var row = {
      id: f.id,
      name: f.name,
      topic: f.topic || '',
      s: f.s,
      samples: 0,
      compared: 0,
      bad: [],
      skipped: 0,
      second: !!T[f.id],
      pr: 0
    };
    if (!T[f.id]) {
      tot.noSecond.push(f.id);
      rows.push(row);
      return;
    }
    var spec = DEP && DEP.S ? DEP.S[f.id] : null;
    var _loop12 = function _loop12(seed) {
        var p = DEP && DEP.make ? DEP.make(f.id, seed) : null;
        if (!p) {
          row.skipped++;
          return 0;
        }
        var c = CK.compare(f, p.v, p.o, T, tol);
        if (c.skip) {
          row.skipped++;
          return 0;
        }
        row.samples++;
        row.pr++;
        row.compared += c.n;
        row.maxRel = Math.max(row.maxRel || 0, c.maxRel || 0);
        row.maxDb = Math.max(row.maxDb || 0, c.maxDb || 0);
        c.bad.forEach(function (b) {
          if (row.bad.length < 6) row.bad.push(_objectSpread(_objectSpread({}, b), {}, {
            v: _objectSpread({}, p.v),
            src: 'practice problem, seed ' + seed
          }));
        });
        if (c.bad.length) row.nbad = (row.nbad || 0) + 1;
        var t = p.target;
        if (t.kind === 'num' && p.o[t.idx] && !CK.same(Number(t.ans), CK.num(p.o[t.idx][1]), 1e-12)) {
          row.bad.push({
            j: t.idx,
            label: 'target answer vs output ' + t.idx,
            app: t.ans,
            exp: p.o[t.idx][1],
            v: _objectSpread({}, p.v),
            src: 'practice problem, seed ' + seed
          });
          row.nbad = (row.nbad || 0) + 1;
        }
      },
      _ret5;
    for (var seed = 1; seed <= nP; seed++) {
      _ret5 = _loop12(seed);
      if (_ret5 === 0) continue;
    }
    var R = DEP && DEP.rng ? DEP.rng(parseInt(f.id.slice(1), 10) * 104729 + 7) : function () {
      return Math.random();
    };
    var _loop13 = function _loop13() {
        var v = CK.stress(f, R, spec);
        var o;
        try {
          o = f.calc.o(v);
        } catch (e) {
          row.skipped++;
          return 0;
        }
        var c = CK.compare(f, v, o, T, tol);
        if (c.skip) {
          row.skipped++;
          return 0;
        }
        row.samples++;
        row.compared += c.n;
        row.maxRel = Math.max(row.maxRel || 0, c.maxRel || 0);
        row.maxDb = Math.max(row.maxDb || 0, c.maxDb || 0);
        c.bad.forEach(function (b) {
          if (row.bad.length < 6) row.bad.push(_objectSpread(_objectSpread({}, b), {}, {
            v: _objectSpread({}, v),
            src: 'random inputs around the defaults'
          }));
        });
        if (c.bad.length) row.nbad = (row.nbad || 0) + 1;
      },
      _ret6;
    for (var i = 0; i < nS; i++) {
      _ret6 = _loop13();
      if (_ret6 === 0) continue;
    }
    rows.push(row);
  });
  rows.forEach(function (r) {
    tot.samples += r.samples;
    tot.compared += r.compared;
    tot.bad += r.nbad || 0;
    tot.skipped += r.skipped;
    tot.maxRel = Math.max(tot.maxRel || 0, r.maxRel || 0);
    tot.maxDb = Math.max(tot.maxDb || 0, r.maxDb || 0);
    if (r.second) tot.formulas++;
  });
  tot.tol = tol;
  tot.codata = !!opt.codata;
  return {
    rows: rows,
    tot: tot
  };
};
CK.nums = function (x) {
  if (typeof x === 'number') return [x];
  var m = String(x).replace(/−/g, '-').match(/-?\d+(?:\.\d+)?(?:e[-+]?\d+)?/gi);
  return m ? m.map(Number) : [];
};
CK.makeD = function (K) {
  var D = {},
    n = CK.nums,
    L = ck_log;
  D.DS1 = function (G) {
    var _G$map = G.map(function (g) {
        return g[1];
      }),
      _G$map2 = _slicedToArray(_G$map, 4),
      pc = _G$map2[0],
      m = _G$map2[1],
      fm = _G$map2[2],
      R = _G$map2[3],
      sb = m * m * pc / 4,
      pt = pc * (1 + m * m / 2),
      ic = Math.sqrt(pc / R);
    return [[2 * fm, 'kHz'], [sb, 'W'], [pt, 'W'], [ic, 'A'], [ic * Math.sqrt(1 + m * m / 2), 'A'], [(pt - sb) / pt * 100, '%']];
  };
  D.DS2 = function (G) {
    var _G$map3 = G.map(function (g) {
        return g[1];
      }),
      _G$map4 = _slicedToArray(_G$map3, 4),
      rf = _G$map4[0],
      IF = _G$map4[1],
      Q = _G$map4[2],
      t = _G$map4[3],
      lo = rf + IF,
      im = rf + 2 * IF,
      rho = im / rf - rf / im,
      I = Math.pow(10, t / 20),
      qn = Math.sqrt(I * I - 1) / rho;
    return [[lo, 'kHz'], [im, 'kHz'], [rho, ''], [10 * L(1 + Q * Q * rho * rho), 'dB'], [qn, ''], [rf / qn, 'kHz']];
  };
  D.DS3 = function (G) {
    var a = n(G[0][1]),
      b = n(G[1][1]),
      c = n(G[2][1]),
      ta = n(G[3][1])[0],
      bw = n(G[4][1])[0] * 1e3,
      snr = n(G[5][1])[0];
    var f1 = Math.pow(10, a[0] / 10),
      g1 = Math.pow(10, a[1] / 10),
      f2 = Math.pow(10, b[0] / 10),
      g2 = Math.pow(10, b[1] / 10),
      f3 = Math.pow(10, c[0] / 10);
    var ft = f1 + (f2 - 1) / g1 + (f3 - 1) / (g1 * g2),
      teq = 290 * (ft - 1),
      tsys = ta + teq,
      nd = 10 * L(K.k * tsys * bw / 1e-3);
    return [[ft, ''], [10 * L(ft), 'dB'], [teq, 'K'], [tsys, 'K'], [nd, 'dBm'], [nd + snr, 'dBm']];
  };
  D.DS4 = function (G) {
    var _G$map5 = G.map(function (g) {
        return g[1];
      }),
      _G$map6 = _slicedToArray(_G$map5, 3),
      fa = _G$map6[0],
      nb = _G$map6[1],
      N = _G$map6[2],
      fs = 2 * fa,
      fb = fs * nb;
    return [[fs, 'kHz'], [fb, 'kb/s'], [20 * L(Math.pow(2, nb - 1) - 1), 'dB'], [fb / N, 'kHz'], [10 * L(Math.pow(2, N) - 1), 'dB']];
  };
  D.DS5 = function (G) {
    var p = n(G[0][1])[0],
      H = n(G[1][1])[0],
      N = n(G[2][1])[0];
    var h = 1;
    while (Math.pow(2, h) - 2 < H) h++;
    var q = 32 - h,
      fit = Math.pow(2, q - p),
      bits = '1'.repeat(q) + '0'.repeat(32 - q),
      mask = [0, 8, 16, 24].map(function (i) {
        return parseInt(bits.slice(i, i + 8), 2);
      }).join('.');
    return [[h, 'bits'], [q, ''], [Math.pow(2, h) - 2, ''], [fit, ''], [fit - N, ''], [mask, '']];
  };
  D.DS6 = function (G) {
    var er = G[0][1],
      dd = n(G[1][1]),
      RL = G[2][1],
      Pi = G[3][1],
      z0 = 138 / Math.sqrt(er) * L(dd[0] / dd[1]),
      g = Math.abs(RL - z0) / (RL + z0),
      pr = g * g * Pi;
    return [[z0, 'Ω'], [g, ''], [(1 + g) / (1 - g), ''], [-20 * L(g), 'dB'], [pr, 'W'], [Pi - pr, 'W'], [Math.sqrt(z0 * RL), 'Ω']];
  };
  D.DS7 = function (G) {
    var _G$map7 = G.map(function (g) {
        return g[1];
      }),
      _G$map8 = _slicedToArray(_G$map7, 8),
      Dk = _G$map8[0],
      f = _G$map8[1],
      dia = _G$map8[2],
      eta = _G$map8[3],
      Pt = _G$map8[4],
      lo = _G$map8[5],
      thr = _G$map8[6],
      rel = _G$map8[7],
      lam = K.c / (f * 1e9),
      fspl = 20 * L(4 * Math.PI * Dk * 1e3 / lam),
      gi = 10 * L(eta * Math.pow(Math.PI * dia / lam, 2)),
      pr = Pt - lo + 2 * gi - fspl,
      av = pr - thr,
      req = 30 * L(Dk) + 10 * L(6 * 1 * 0.25 * f) - 10 * L(1 - rel / 100) - 70,
      d1 = Dk / 2,
      bulge = d1 * d1 / (12.75 * (4 / 3)),
      r1 = 17.3 * Math.sqrt(d1 * d1 / (f * Dk));
    return [[fspl, 'dB'], [gi, 'dBi'], [pr, 'dBm'], [av, 'dB'], [req, 'dB'], [av - req, 'dB'], [bulge + 0.6 * r1, 'm']];
  };
  D.DS8 = function (G) {
    var tx = n(G[0][1])[0],
      al = n(G[1][1])[0],
      Lk = n(G[2][1])[0],
      c = n(G[3][0] + ' ' + G[3][1]),
      sens = n(G[4][1])[0],
      ix = n(G[5][1]),
      fib = al * Lk,
      fixed = c[0] * c[1] + c[2] * c[3],
      tot = fib + fixed,
      pr = tx - tot,
      x = ix[0] * ix[0] - ix[1] * ix[1];
    return [[fib, 'dB'], [tot, 'dB'], [pr, 'dBm'], [pr - sens, 'dB'], [(tx - fixed - sens - 3) / al, 'km'], [ck_deg(Math.asin(Math.sqrt(x))), '°']];
  };
  D.DS9 = function (G) {
    var _G$map9 = G.map(function (g) {
        return g[1];
      }),
      _G$map10 = _slicedToArray(_G$map9, 5),
      N = _G$map10[0],
      d = _G$map10[1],
      hv = _G$map10[2],
      ht = _G$map10[3],
      hr = _G$map10[4],
      fc = 9 * Math.sqrt(N) / 1e6,
      th = ck_deg(Math.atan(d / (2 * hv))),
      muf = fc / Math.cos(ck_rad(th));
    return [[fc, 'MHz'], [th, '°'], [muf, 'MHz'], [0.85 * muf, 'MHz'], [Math.sqrt(17 * ht) + Math.sqrt(17 * hr), 'km']];
  };
  D.DS10 = function (G) {
    var ab = n(G[0][1]),
      f = G[2][1],
      Lm = G[3][1],
      lc = 2 * ab[0],
      fc = K.c / (lc * 1e-3) / 1e9,
      lam = K.c / (f * 1e9) * 1e3,
      x = Math.sqrt(1 - Math.pow(lam / lc, 2)),
      vg = K.c * x;
    return [[lc, 'mm'], [fc, 'GHz'], [lam / x, 'mm'], [vg / 1e8, '× 10^{8} m/s'], [Lm / vg * 1e9, 'ns'], [377 / x, 'Ω']];
  };
  D.DS11 = function (G) {
    var N = G[0][1],
      t = n(G[1][1]),
      f = n(G[2][1]),
      rate = t[0] * t[1] + 8,
      lines = Math.ceil(N / t[0]),
      grp = Math.ceil(N / f[0]);
    return [[lines, ''], [rate, 'kb/s'], [lines * rate / 1000, 'Mb/s'], [8 / rate * 100, '%'], [grp, ''], [grp * f[1], 'kHz']];
  };
  D.DS12 = function (G) {
    var N = G[0][1],
      b = n(G[1][1]),
      p = n(G[2][1]),
      B = b[1],
      Dd = b[2],
      pb = p[1],
      lines = Math.ceil(N / p[0]);
    return [[Math.ceil(N / b[0]), ''], [b[0] * B + Dd, 'kb/s'], [lines, ''], [p[0] * pb + pb + 8, 'kb/s'], [lines * p[0] - N, '']];
  };
  return D;
};
CK.runDesigns = function (DEP, opt) {
  opt = opt || {};
  var K = opt.codata ? CK.K_CODATA : CK.K_COURSE,
    tol = opt.tol || (opt.codata ? 0.01 : 1e-9),
    D = CK.makeD(K),
    N = opt.n || 200,
    rows = [];
  var tot = {
    samples: 0,
    compared: 0,
    bad: 0
  };
  Object.keys(D).forEach(function (id) {
    var d = DEP.design.find(function (x) {
        return x.id === id;
      }),
      row = {
        id: id,
        name: d ? d.title : id,
        samples: 0,
        compared: 0,
        bad: [],
        nbad: 0
      };
    var _loop14 = function _loop14(seed) {
        var p;
        try {
          p = DEP.makeDesign(id, seed);
        } catch (e) {
          row.bad.push({
            label: 'problem could not be made',
            app: String(e.message),
            exp: '',
            src: 'seed ' + seed
          });
          row.nbad++;
          return 0;
        }
        var ex;
        try {
          ex = D[id](p.given);
        } catch (e) {
          return 0;
        }
        row.samples++;
        var bad = 0;
        if (ex.length !== p.steps.length) {
          row.bad.push({
            label: 'number of steps',
            app: p.steps.length,
            exp: ex.length,
            src: 'seed ' + seed
          });
          row.nbad++;
          return 0;
        }
        p.steps.forEach(function (s, i) {
          var _ex$i = _slicedToArray(ex[i], 2),
            e = _ex$i[0],
            u = _ex$i[1];
          row.compared++;
          if (typeof e === 'string') {
            if (String(s.a).replace(/\s+/g, '') !== e) {
              bad++;
              if (row.bad.length < 6) row.bad.push({
                label: s.q,
                app: String(s.a),
                exp: e,
                src: 'seed ' + seed
              });
            }
            return;
          }
          var a = Number(s.a);
          if (!CK.same(a, e, tol, tol > 1e-6 && u === 'dB' ? 0.01 : 0) || s.u !== u) {
            bad++;
            if (row.bad.length < 6) row.bad.push({
              label: s.q,
              unit: s.u,
              app: s.a,
              exp: e,
              expUnit: u,
              src: 'seed ' + seed,
              given: p.given.map(function (g) {
                return g[0] + ' = ' + g[1];
              }).join('; ')
            });
          }
        });
        if (bad) row.nbad++;
      },
      _ret7;
    for (var seed = 1; seed <= N; seed++) {
      _ret7 = _loop14(seed);
      if (_ret7 === 0) continue;
    }
    rows.push(row);
    tot.samples += row.samples;
    tot.compared += row.compared;
    tot.bad += row.nbad;
  });
  tot.tol = tol;
  return {
    rows: rows,
    tot: tot
  };
};
CK.demo = function (f, kind, DEP, n) {
  n = n || 120;
  var T = CK.make(CK.K_COURSE),
    R = DEP.rng(777 + parseInt(f.id.slice(1), 10)),
    spec = DEP.S ? DEP.S[f.id] : null;
  var out = {
    n: 0,
    caught: 0,
    applicable: true,
    first: null,
    what: ''
  };
  var brk = function brk(o) {
    o = o.map(function (r) {
      return r.slice();
    });
    if (kind === 'value') {
      var _k9 = o.findIndex(function (r) {
        return typeof r[1] === 'number' && isFinite(r[1]) && r[1] !== 0;
      });
      if (_k9 >= 0) {
        o[_k9][1] *= 1.001;
        out.what = 'the first number (' + o[_k9][0] + ') made 0.1 % too large';
        return o;
      }
      var q = o.findIndex(function (r) {
        return typeof r[1] === 'string' && /^\d/.test(r[1]);
      });
      if (q >= 0) {
        o[q][1] += '1';
        out.what = 'the first text answer (' + o[q][0] + ') given an extra digit';
        return o;
      }
      return null;
    }
    var k = o.findIndex(function (r) {
      return CK.uf(r[2]) !== 1 && /^[pnµmkMG]/.test(String(r[2]));
    });
    if (k < 0) return null;
    var u = String(o[k][2]),
      np = u[0] === 'k' ? 'M' : 'k';
    o[k][2] = np + u.slice(1);
    out.what = 'the unit of ' + o[k][0] + ' changed from ' + u + ' to ' + o[k][2] + ' while the number was left alone';
    return o;
  };
  for (var i = 0; i < n; i++) {
    var v = null;
    if (i % 2 === 0) {
      var p = DEP.make(f.id, i + 1);
      if (p) v = p.v;
    }
    if (!v) v = CK.stress(f, R, spec);
    var o = void 0;
    try {
      o = f.calc.o(v);
    } catch (e) {
      continue;
    }
    var b = brk(o);
    if (!b) continue;
    var c = CK.compare(f, v, b, T, 1e-9);
    if (c.skip) continue;
    out.n++;
    if (c.bad.length) {
      out.caught++;
      if (!out.first) out.first = _objectSpread(_objectSpread({}, c.bad[0]), {}, {
        v: _objectSpread({}, v)
      });
    }
  }
  out.applicable = out.n > 0;
  return out;
};
export var ckPlain = function ckPlain(s) {
  return String(s == null ? '' : s).replace(/_\{([^}]*)\}/g, '$1').replace(/\^\{([^}]*)\}/g, '^$1').replace(/\s+/g, ' ');
};
export var ckN = function ckN(n) {
  return Number(n).toLocaleString('en-US');
};
export function ckV(x) {
  if (typeof x !== 'number') return String(x);
  if (!isFinite(x)) return x > 0 ? '∞' : x < 0 ? '−∞' : 'not a number';
  if (x === 0) return '0';
  var a = Math.abs(x);
  return a >= 1e6 || a < 1e-3 ? x.toExponential(4).replace('e+', 'e') : String(+x.toPrecision(6));
}
export function ckLine(r) {
  var inp = r.v ? Object.keys(r.v).map(function (k) {
    return k + ' = ' + r.v[k];
  }).join(', ') : r.given || '';
  return ckPlain(r.label) + (r.unit ? ' [' + r.unit + ']' : '') + ': the app shows ' + ckV(r.app) + ', the second route gives ' + ckV(r.exp) + (r.expUnit !== undefined && r.expUnit !== r.unit ? ' [' + r.expUnit + ']' : '') + (inp ? ' (inputs: ' + ckPlain(inp) + ')' : '');
}
export function ckReport(res) {
  var a = res.a.tot,
    b = res.b.tot,
    d = res.d.tot,
    L = [];
  L.push('Answer checker report (' + new Date(res.at).toLocaleString('en-US') + ')');
  L.push('Calculators: ' + a.formulas + ' checked on ' + ckN(a.samples) + ' sets of inputs, ' + ckN(a.compared) + ' outputs compared, ' + a.bad + ' sets with a disagreement (tolerance ' + a.tol + ').');
  L.push('Design problems: ' + res.d.rows.length + ' checked on ' + ckN(d.samples) + ' draws, ' + ckN(d.compared) + ' answers compared, ' + d.bad + ' draws with a disagreement.');
  L.push('With exact CODATA constants: calculators ' + b.bad + ' and design problems ' + res.e.tot.bad + ' sets differ by more than 1 % (largest relative difference ' + (b.maxRel * 100).toPrecision(2) + ' %, largest dB difference ' + b.maxDb.toPrecision(2) + ' dB).');
  var rows = res.a.rows.concat(res.d.rows).filter(function (r) {
    return r.nbad;
  });
  if (rows.length) {
    L.push('');
    L.push('Disagreements:');
    rows.forEach(function (r) {
      L.push('* ' + r.id + ' ' + ckPlain(r.name) + ' (' + r.nbad + ' sets)');
      r.bad.slice(0, 3).forEach(function (x) {
        return L.push('    ' + ckLine(x));
      });
    });
  } else {
    L.push('');
    L.push('The two routes agree on every answer.');
  }
  L.push('');
  L.push('Per calculator: id, name, input sets, outputs compared, disagreements');
  res.a.rows.forEach(function (r) {
    return L.push(r.id + '\t' + ckPlain(r.name) + '\t' + r.samples + '\t' + r.compared + '\t' + (r.nbad || 0));
  });
  L.push('');
  L.push('Per design problem: id, title, draws, answers compared, disagreements');
  res.d.rows.forEach(function (r) {
    return L.push(r.id + '\t' + ckPlain(r.name) + '\t' + r.samples + '\t' + r.compared + '\t' + (r.nbad || 0));
  });
  return L.join('\n');
}
export function CheckerRun() {
  var _useState399 = useState(null),
    _useState400 = _slicedToArray(_useState399, 2),
    res = _useState400[0],
    setRes = _useState400[1],
    _useState401 = useState(false),
    _useState402 = _slicedToArray(_useState401, 2),
    busy = _useState402[0],
    setBusy = _useState402[1],
    _useState403 = useState(''),
    _useState404 = _slicedToArray(_useState403, 2),
    err = _useState404[0],
    setErr = _useState404[1],
    _useState405 = useState(''),
    _useState406 = _slicedToArray(_useState405, 2),
    msg = _useState406[0],
    setMsg = _useState406[1];
  var run = function run() {
    setBusy(true);
    setRes(null);
    setErr('');
    setMsg('');
    setTimeout(function () {
      try {
        var t0 = performance.now();
        var a = CK.run(FORMS, DEP, {}),
          b = CK.run(FORMS, DEP, {
            codata: true
          }),
          d = CK.runDesigns(DEP, {}),
          _e3 = CK.runDesigns(DEP, {
            codata: true
          });
        setRes({
          a: a,
          b: b,
          d: d,
          e: _e3,
          ms: Math.round(performance.now() - t0),
          at: Date.now()
        });
      } catch (x) {
        setErr('The check could not finish: ' + (x && x.message || x));
      }
      setBusy(false);
    }, 40);
  };
  var save = function () {
    var _ref278 = _asyncToGenerator(_regeneratorRuntime().mark(function _callee7() {
      var r;
      return _regeneratorRuntime().wrap(function _callee7$(_context7) {
        while (1) switch (_context7.prev = _context7.next) {
          case 0:
            _context7.next = 2;
            return sySaveFile('answer-checker-report-' + syDay() + '.txt', ckReport(res), 'text/plain');
          case 2:
            r = _context7.sent;
            setMsg(r.ok ? 'Offered the report as a text file.' : r.declined ? 'Not saved.' : 'This view could not save the file. Open the page in a normal browser tab and try again.');
          case 4:
          case "end":
            return _context7.stop();
        }
      }, _callee7);
    }));
    return function save() {
      return _ref278.apply(this, arguments);
    };
  }();
  var bad = res ? res.a.tot.bad + res.d.tot.bad : 0;
  var th = 'lab text-right px-2 py-1',
    td = 'mono px-2 py-1 text-right';
  var dis = res ? res.a.rows.concat(res.d.rows).filter(function (r) {
    return r.nbad;
  }) : [];
  return React.createElement(Box, {
    title: "Run the check",
    right: res && React.createElement("span", {
      className: "d text-[12px]"
    }, "took ", (res.ms / 1000).toFixed(1), " s")
  }, React.createElement("div", {
    className: "grid gap-2 text-[13px] leading-relaxed max-w-3xl"
  }, React.createElement("p", {
    className: "m-0"
  }, "Every practice problem in Sections 5 to 8, every worked example and every calculator card gets its numbers from the same 95 calculators. A slip in one calculator would therefore show up in the practice answers ", React.createElement("i", null, "and"), " on the card, and the two would still agree with each other. This section checks them against a ", React.createElement("b", null, "second route"), "."), React.createElement("p", {
    className: "m-0"
  }, "The second route is a separate set of solvers written from the printed formulas, in SI units and with its own table of unit prefixes; it is not a copy of the calculator code. For each calculator both routes get the same inputs: 300 practice problems the app would really set, plus 200 random sets of inputs around the defaults. The check compares every output number, every unit label, and the number a practice problem asks for. The 12 multi-step design problems of Section 7 are checked the same way, step by step, on 200 draws each."), React.createElement("p", {
    className: "m-0"
  }, "It runs here in the page when you press the button, takes a moment, and changes nothing.")), React.createElement("div", {
    className: "flex flex-wrap items-center gap-2 mt-3"
  }, React.createElement("button", {
    className: "btn on cy",
    onClick: run,
    disabled: busy
  }, React.createElement("span", {
    className: "inline-flex items-center gap-1"
  }, React.createElement(Icon, {
    name: "ShieldCheck",
    size: 14
  }), busy ? 'Checking…' : res ? 'Run it again' : 'Run the check')), res && React.createElement("button", {
    className: "btn",
    onClick: save
  }, React.createElement("span", {
    className: "inline-flex items-center gap-1"
  }, React.createElement(Icon, {
    name: "Download",
    size: 14
  }), "Save the report"))), React.createElement("div", {
    role: "status",
    "aria-live": "polite",
    className: "mt-2 text-[13px]"
  }, busy && React.createElement("span", {
    className: "d"
  }, "Comparing the two routes\u2026"), err && React.createElement("span", {
    className: "r"
  }, err), res && !busy && (bad === 0 ? React.createElement("span", {
    className: "g"
  }, React.createElement("b", null, "The two routes agree on every answer."), " ", ckN(res.a.tot.compared), " calculator outputs and ", ckN(res.d.tot.compared), " design-problem answers were compared.") : React.createElement("span", {
    className: "r"
  }, React.createElement("b", null, bad, " ", bad === 1 ? 'set of inputs shows' : 'sets of inputs show', " a disagreement."), " Listed below; none of them has been changed.")), msg && React.createElement("div", {
    className: "d text-[12.5px]"
  }, msg)), res && React.createElement("div", {
    className: "grid gap-3 mt-3 grid-cols-[minmax(0,1fr)]"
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
  }, "What was compared"), React.createElement("thead", null, React.createElement("tr", null, React.createElement("th", {
    scope: "col",
    className: "lab text-left px-2 py-1"
  }, "Checked"), React.createElement("th", {
    scope: "col",
    className: th
  }, "Items"), React.createElement("th", {
    scope: "col",
    className: th
  }, "Input sets"), React.createElement("th", {
    scope: "col",
    className: th
  }, "Answers compared"), React.createElement("th", {
    scope: "col",
    className: th + ' r'
  }, "Disagreements"))), React.createElement("tbody", null, React.createElement("tr", {
    style: {
      borderTop: '1px solid var(--line)'
    }
  }, React.createElement("th", {
    scope: "row",
    className: "text-left px-2 py-1 font-normal"
  }, "Calculators"), React.createElement("td", {
    className: td
  }, res.a.tot.formulas), React.createElement("td", {
    className: td
  }, ckN(res.a.tot.samples)), React.createElement("td", {
    className: td
  }, ckN(res.a.tot.compared)), React.createElement("td", {
    className: td + (res.a.tot.bad ? ' r' : ' g')
  }, res.a.tot.bad)), React.createElement("tr", {
    style: {
      borderTop: '1px solid var(--line)'
    }
  }, React.createElement("th", {
    scope: "row",
    className: "text-left px-2 py-1 font-normal"
  }, "Design problems"), React.createElement("td", {
    className: td
  }, res.d.rows.length), React.createElement("td", {
    className: td
  }, ckN(res.d.tot.samples)), React.createElement("td", {
    className: td
  }, ckN(res.d.tot.compared)), React.createElement("td", {
    className: td + (res.d.tot.bad ? ' r' : ' g')
  }, res.d.tot.bad))))), React.createElement("p", {
    className: "m-0 text-[12.5px] leading-relaxed d max-w-3xl"
  }, React.createElement("b", null, "How much the rounded constants matter."), " The calculators use rounded constants (c = 3 \xD7 10\u2078 m/s, k = 1.38 \xD7 10\u207B\xB2\xB3 J/K, q = 1.6 \xD7 10\u207B\xB9\u2079 C, 3.281 ft per metre), as textbook and handbook formulas do. The second route was run again with exact CODATA values: ", res.b.tot.bad + res.e.tot.bad === 0 ? React.createElement("span", null, "no answer moved by more than 1 %") : React.createElement("span", {
    className: "a"
  }, res.b.tot.bad + res.e.tot.bad, " input sets moved by more than 1 %"), "; the largest relative difference was ", (res.b.tot.maxRel * 100).toPrecision(2), " % and the largest decibel difference ", res.b.tot.maxDb.toPrecision(2), " dB. Practice answers are marked correct within 1 % (0.15 dB for decibel answers)."), dis.length > 0 && React.createElement("div", {
    role: "region",
    "aria-label": "Disagreements",
    className: "text-[12.5px]"
  }, React.createElement("div", {
    className: "lab mb-1 r"
  }, "Disagreements"), React.createElement("ul", {
    className: "m-0 pl-4 grid gap-2 leading-snug"
  }, dis.map(function (r) {
    return React.createElement("li", {
      key: r.id
    }, React.createElement("b", null, r.id, " \xB7 ", ckPlain(r.name)), " (", r.nbad, " of ", r.samples, " input sets)", React.createElement("ul", {
      className: "m-0 pl-4 mt-1 grid gap-1 mono"
    }, r.bad.slice(0, 3).map(function (x, i) {
      return React.createElement("li", {
        key: i
      }, ckLine(x), x.src ? ' — ' + x.src : '');
    })));
  }))), React.createElement("details", null, React.createElement("summary", {
    className: "cursor-pointer text-[13px]"
  }, "Show every calculator and design problem (", res.a.rows.length + res.d.rows.length, ")"), React.createElement("div", {
    className: "overflow-x-auto mt-2"
  }, React.createElement("table", {
    className: "text-[12.5px] w-full",
    style: {
      borderCollapse: 'collapse',
      minWidth: 'max-content'
    }
  }, React.createElement("caption", {
    className: "sr-only"
  }, "Result for each calculator and each design problem"), React.createElement("thead", null, React.createElement("tr", null, React.createElement("th", {
    scope: "col",
    className: "lab text-left px-2 py-1"
  }, "Id"), React.createElement("th", {
    scope: "col",
    className: "lab text-left px-2 py-1"
  }, "Name"), React.createElement("th", {
    scope: "col",
    className: th
  }, "Input sets"), React.createElement("th", {
    scope: "col",
    className: th
  }, "Answers"), React.createElement("th", {
    scope: "col",
    className: th
  }, "Disagree"))), React.createElement("tbody", null, res.a.rows.concat(res.d.rows).map(function (r) {
    return React.createElement("tr", {
      key: r.id,
      style: {
        borderTop: '1px solid var(--line)'
      }
    }, React.createElement("td", {
      className: "mono px-2 py-1"
    }, r.id), React.createElement("td", {
      className: "px-2 py-1"
    }, ckPlain(r.name)), React.createElement("td", {
      className: td
    }, r.samples), React.createElement("td", {
      className: td
    }, r.compared), React.createElement("td", {
      className: td + (r.nbad ? ' r' : '')
    }, r.nbad || 0));
  })))))));
}
export function CheckerProof() {
  var fl = useMemo(function () {
    return FORMS.filter(function (f) {
      return f.calc;
    });
  }, []);
  var _useState407 = useState('F36'),
    _useState408 = _slicedToArray(_useState407, 2),
    id = _useState408[0],
    setId = _useState408[1],
    _useState409 = useState(null),
    _useState410 = _slicedToArray(_useState409, 2),
    out = _useState410[0],
    setOut = _useState410[1];
  var go = function go(kind) {
    var f = fl.find(function (x) {
      return x.id === id;
    });
    if (!f) return;
    var r = CK.demo(f, kind, DEP, 120);
    setOut({
      kind: kind,
      f: f,
      r: r
    });
  };
  var r = out && out.r;
  return React.createElement(Box, {
    title: "Can the check actually fail?"
  }, React.createElement("p", {
    className: "m-0 text-[13px] leading-relaxed max-w-3xl"
  }, "A check that never complains proves little. Pick a calculator and break a ", React.createElement("b", null, "copy"), " of it on purpose; the real calculator is not touched. The second route should notice every time."), React.createElement("div", {
    className: "flex flex-wrap items-end gap-2 mt-3"
  }, React.createElement("div", {
    className: "grid gap-1 min-w-0"
  }, React.createElement("label", {
    htmlFor: "ck-f",
    className: "lab"
  }, "Calculator"), React.createElement("select", {
    id: "ck-f",
    className: "mono",
    value: id,
    onChange: function onChange(e) {
      setId(e.target.value);
      setOut(null);
    },
    style: _objectSpread(_objectSpread({}, F_INPUT), {}, {
      width: 'auto',
      maxWidth: '100%'
    })
  }, fl.map(function (f) {
    return React.createElement("option", {
      key: f.id,
      value: f.id
    }, f.id, " \xB7 ", ckPlain(f.name));
  }))), React.createElement("button", {
    className: "btn",
    onClick: function onClick() {
      return go('value');
    }
  }, "Make a number 0.1 % too large"), React.createElement("button", {
    className: "btn",
    onClick: function onClick() {
      return go('unit');
    }
  }, "Change a unit prefix")), React.createElement("div", {
    role: "status",
    "aria-live": "polite",
    className: "mt-2 text-[13px]"
  }, r && !r.applicable && React.createElement("span", {
    className: "d"
  }, out.kind === 'unit' ? out.f.id + ' has no output with a scaled unit (kilo, mega, micro and so on), so there is no prefix to change. Try the other button.' : 'No usable set of inputs was found for ' + out.f.id + '.'), r && r.applicable && React.createElement("div", {
    className: "grid gap-1"
  }, React.createElement("span", {
    className: r.caught === r.n && r.n > 0 ? 'g' : 'r'
  }, React.createElement("b", null, "Broke ", ckPlain(r.what), " in a copy of ", out.f.id, ". The second route flagged ", r.caught, " of ", r.n, " input sets.")), r.first && React.createElement("span", {
    className: "mono text-[12.5px] d"
  }, "e.g. ", ckLine(r.first)))));
}
export function CheckerLimits() {
  var yes = ['The 95 calculators on the formula cards, with every practice and worded problem that takes its answer from them (Sections 5 to 8).', 'The 12 multi-step design problems of Section 7, each step.'];
  var no = ['The 4 design problems and 30 practice problems of Sections 1 to 4: their answers are re-computed from the bench models in the author’s test suite, not on this screen.', 'The derivation trainer (Section 18): the order grading, the correct-order counts and the practice answers are tested in the author’s suite against separate routes (every ordering tried by brute force, waveform integration, Bessel-function power, a scan of the standing wave), not on this screen.', 'The digital communications lab (Section 17): its closed forms and practice answers are tested in the author’s suite against separate routes (numerical integration, simulation, brute-force decoders), not on this screen.', 'The Smith chart: it has two routes of its own (rotation and the line equation) and a textbook closed form, tested outside this screen.', 'True-or-false statements, lesson text, glossary definitions and quiz keys. Section 13 records their sources and sign-offs; it does not redo arithmetic.', 'Labs in Sections 9 and 10, whose answers come from their own simulators.'];
  var lim = ['Both routes were written by the same author from the same printed formulas. The check catches slips in code, units, rounding and constants. It cannot catch a formula that is wrong in both routes, or one copied wrongly from the source; that is what Section 13 and a lecturer’s sign-off are for.', 'For units that are not scaled quantities (dB, dBm, degrees, radians, percent, ratios and counts) the label is not compared against a prefix table; the number itself is still compared.', 'Inputs outside the physically meaningful range (for example a cutoff above the operating frequency) are skipped rather than compared.'];
  return React.createElement(Box, {
    title: "What is and is not covered"
  }, React.createElement("div", {
    className: "grid gap-3 md:grid-cols-3 grid-cols-[minmax(0,1fr)]"
  }, React.createElement("div", null, React.createElement("div", {
    className: "lab mb-1 g"
  }, "Checked on this screen"), React.createElement("ul", {
    className: "m-0 pl-4 grid gap-1 text-[12.5px] leading-snug d"
  }, yes.map(function (a, i) {
    return React.createElement("li", {
      key: i
    }, a);
  }))), React.createElement("div", null, React.createElement("div", {
    className: "lab mb-1 a"
  }, "Not checked on this screen"), React.createElement("ul", {
    className: "m-0 pl-4 grid gap-1 text-[12.5px] leading-snug d"
  }, no.map(function (a, i) {
    return React.createElement("li", {
      key: i
    }, a);
  }))), React.createElement("div", null, React.createElement("div", {
    className: "lab mb-1"
  }, "Limits of the method"), React.createElement("ul", {
    className: "m-0 pl-4 grid gap-1 text-[12.5px] leading-snug d"
  }, lim.map(function (a, i) {
    return React.createElement("li", {
      key: i
    }, a);
  })))));
}
export function CheckerLab() {
  return React.createElement("div", {
    className: "p-3 md:p-4 min-w-0 grid gap-4 grid-cols-[minmax(0,1fr)]"
  }, React.createElement(CheckerRun, null), React.createElement(CheckerProof, null), React.createElement(CheckerLimits, null), React.createElement(EnginePanel, null), React.createElement(BerValidationPanel, null));
}
