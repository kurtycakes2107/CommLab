// Engineering Lab physics: DAS, microwave link, drive test, fibre, challenge checks
// Recovered from CommsLab v34 (main script lines 16670-18364).
import { C_LIGHT, FSPL_GHZ_KM, FSPL_MHZ_KM } from '../core/units.js';
import { useEffect, useState } from '../core/react-hooks.js';
import { _slicedToArray, _toConsumableArray } from '../core/helpers.js';

export function useWide() {
  var q = '(min-width:1024px)';
  var _useState167 = useState(function () {
      return window.matchMedia ? window.matchMedia(q).matches : true;
    }),
    _useState168 = _slicedToArray(_useState167, 2),
    w = _useState168[0],
    setW = _useState168[1];
  useEffect(function () {
    if (!window.matchMedia) return;
    var m = window.matchMedia(q),
      f = function f() {
        return setW(m.matches);
      };
    f();
    m.addEventListener ? m.addEventListener('change', f) : m.addListener(f);
    return function () {
      m.removeEventListener ? m.removeEventListener('change', f) : m.removeListener(f);
    };
  }, []);
  return w;
}
export var LAB = {};
export var lgx = Math.log10,
  DB = function DB(x) {
    return 10 * Math.log10(x);
  },
  UNDB = function UNDB(x) {
    return Math.pow(10, x / 10);
  };
LAB.util = {
  rng: function rng(seed) {
    var a = seed >>> 0 || 1;
    return function () {
      a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  },
  hash2: function hash2(ix, iy, seed) {
    var h = Math.imul(ix, 374761393) + Math.imul(iy, 668265263) + Math.imul(seed | 0, 1442695041) | 0;
    h = Math.imul(h ^ h >>> 13, 1274126177);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  },
  vnoise: function vnoise(x, y, seed) {
    var ix = Math.floor(x),
      iy = Math.floor(y),
      fx = x - ix,
      fy = y - iy,
      s = function s(t) {
        return t * t * (3 - 2 * t);
      },
      h = LAB.util.hash2,
      a = h(ix, iy, seed),
      b = h(ix + 1, iy, seed),
      c = h(ix, iy + 1, seed),
      d = h(ix + 1, iy + 1, seed),
      u = s(fx),
      v = s(fy);
    var n = a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
    return (n - 0.5) / 0.216;
  },
  clamp: function clamp(x, a, b) {
    return Math.min(b, Math.max(a, x));
  },
  cross: function cross(ax, ay, bx, by, cx, cy, dx, dy) {
    var o = function o(px, py, qx, qy, rx, ry) {
      return (qx - px) * (ry - py) - (qy - py) * (rx - px);
    };
    var d1 = o(ax, ay, bx, by, cx, cy),
      d2 = o(ax, ay, bx, by, dx, dy),
      d3 = o(cx, cy, dx, dy, ax, ay),
      d4 = o(cx, cy, dx, dy, bx, by);
    return d1 > 0 !== d2 > 0 && d3 > 0 !== d4 > 0 && d1 !== 0 && d2 !== 0 && d3 !== 0 && d4 !== 0;
  },
  interp: function interp(xs, ys, x) {
    if (x <= xs[0]) return ys[0];
    var n = xs.length;
    if (x >= xs[n - 1]) return ys[n - 1];
    var i = 1;
    while (xs[i] < x) i++;
    var t = (x - xs[i - 1]) / (xs[i] - xs[i - 1]);
    return ys[i - 1] + t * (ys[i] - ys[i - 1]);
  }
};
export var LU = LAB.util;
LAB.das = {
  CABLES: [['1/2" foam coax', 7.2], ['7/8" foam coax', 4.0], ['1-1/4" foam coax', 2.9], ['1-5/8" foam coax', 2.2]],
  BANDS: [[700, '700 MHz'], [850, '850 MHz'], [1800, '1800 MHz'], [2100, '2100 MHz'], [2600, '2600 MHz'], [3500, '3500 MHz']],
  MODES: [['passive', 'Passive'], ['hybrid', 'Hybrid'], ['active', 'Active']],
  DEF: {
    mode: 'passive',
    fMHz: 1800,
    psrc: 30,
    head: 3,
    a900: 4.0,
    nf: 4,
    apf: 4,
    hf: 3.5,
    riser0: 15,
    hz0: 10,
    route: 1.25,
    conn: 0.15,
    nconn: 8,
    gant: 3,
    balance: false,
    W: 60,
    D: 24,
    roomW: 6,
    corr: 3,
    wall: 5,
    nexp: 3.0,
    target: -95,
    floor: 1,
    rb: 50,
    ru: 21,
    jump: 5,
    fibKm: 0.35,
    optBudget: 10,
    optConn: 4,
    optConnLoss: 0.5
  },
  cableLoss100: function cableLoss100(a900, fMHz) {
    return a900 * Math.sqrt(fMHz / 900);
  },
  splitLoss: function splitLoss(n) {
    return n <= 1 ? 0 : DB(n) + 0.5;
  },
  fspl1m: function fspl1m(fMHz) {
    return 20 * lgx(fMHz) - 27.55;
  },
  validate: function validate(p) {
    var w = [];
    if (p.apf * p.nf > 96) w.push('More than 96 antennas: reduce floors or antennas per floor.');
    if (p.mode !== 'active' && p.psrc > 46) w.push('Source power above 46 dBm per carrier is outside the usual range for a DAS source.');
    return w;
  },
  branches: function branches(p) {
    var D = LAB.das,
      a = D.cableLoss100(p.a900, p.fMHz) / 100,
      rows = [],
      act = p.mode === 'active',
      hyb = p.mode === 'hybrid';
    var sNF = p.mode === 'passive' ? D.splitLoss(p.nf) : 0,
      sA = D.splitLoss(p.apf);
    for (var i = 1; i <= p.nf; i++) {
      var Lr = p.riser0 + i * p.hf;
      for (var j = 0; j < p.apf; j++) {
        var x = p.W * (j + 0.5) / p.apf,
          Lh = p.hz0 + p.route * x;
        var P = void 0,
          items = void 0;
        if (act) {
          var jl = a * p.jump;
          P = p.ru - jl - 2 * p.conn;
          items = [['Remote unit output (per carrier)', null, p.ru], ['Jumper to antenna (' + p.jump + ' m)', -jl], ['Connectors (2 pairs)', -2 * p.conn]];
          var fiberKm = (Lr + Lh) / 1000,
            optLoss = p.fibKm * fiberKm + p.optConn * p.optConnLoss;
          rows.push({
            floor: i,
            ant: j + 1,
            x: x,
            Lr: Lr,
            Lh: Lh,
            fiberKm: fiberKm,
            optLoss: optLoss,
            optMargin: p.optBudget - optLoss,
            P: P,
            items: items
          });
          continue;
        }
        var lr = hyb ? 0 : a * Lr,
          lh = a * Lh,
          cl = p.nconn * p.conn;
        if (hyb) {
          P = p.ru - sA - lh - cl;
          items = [['Floor remote unit output (per carrier)', null, p.ru], ['1:' + p.apf + ' splitter', -sA], ['Horizontal cable (' + Lh.toFixed(1) + ' m)', -lh], ['Connectors (' + p.nconn + ' pairs)', -cl]];
          var _fiberKm = Lr / 1000,
            _optLoss = p.fibKm * _fiberKm + p.optConn * p.optConnLoss;
          rows.push({
            floor: i,
            ant: j + 1,
            x: x,
            Lr: Lr,
            Lh: Lh,
            fiberKm: _fiberKm,
            optLoss: _optLoss,
            optMargin: p.optBudget - _optLoss,
            P: P,
            items: items
          });
          continue;
        }
        P = p.psrc - p.head - lr - sNF - sA - lh - cl;
        items = [['Source output (per carrier)', null, p.psrc], ['Head-end combiner / jumpers', -p.head], ['Riser cable (' + Lr.toFixed(1) + ' m)', -lr], ['1:' + p.nf + ' floor splitter', -sNF], ['1:' + p.apf + ' antenna splitter', -sA], ['Horizontal cable (' + Lh.toFixed(1) + ' m)', -lh], ['Connectors (' + p.nconn + ' pairs)', -cl]];
        rows.push({
          floor: i,
          ant: j + 1,
          x: x,
          Lr: Lr,
          Lh: Lh,
          P: P,
          items: items
        });
      }
    }
    var pmin = Math.min.apply(Math, _toConsumableArray(rows.map(function (r) {
        return r.P;
      }))),
      pmax = Math.max.apply(Math, _toConsumableArray(rows.map(function (r) {
        return r.P;
      })));
    rows.forEach(function (r) {
      r.pad = p.balance ? r.P - pmin : 0;
      r.Pout = r.P - r.pad;
      r.eirp = r.Pout + p.gant;
    });
    var worst = rows.reduce(function (a, b) {
        return b.P < a.P ? b : a;
      }),
      best = rows.reduce(function (a, b) {
        return b.P > a.P ? b : a;
      });
    var mean = rows.reduce(function (s, r) {
      return s + r.Pout;
    }, 0) / rows.length;
    var optBad = rows.filter(function (r) {
      return r.optMargin !== undefined && r.optMargin < 0;
    }).length;
    return {
      rows: rows,
      worst: worst,
      best: best,
      pmin: pmin,
      pmax: pmax,
      spread: pmax - pmin,
      mean: mean,
      optBad: optBad,
      n: rows.length,
      sNF: sNF,
      sA: sA,
      alpha100: D.cableLoss100(p.a900, p.fMHz)
    };
  },
  walls: function walls(p) {
    var W = p.W,
      D = p.D,
      roomW = p.roomW,
      corr = p.corr,
      y1 = D / 2 - corr / 2,
      y2 = D / 2 + corr / 2,
      s = [];
    s.push([0, y1, W, y1], [0, y2, W, y2]);
    for (var x = roomW; x < W - 0.01; x += roomW) {
      s.push([x, 0, x, y1]);
      s.push([x, y2, x, D]);
    }
    return s;
  },
  antPos: function antPos(p) {
    var a = [];
    for (var j = 0; j < p.apf; j++) a.push([p.W * (j + 0.5) / p.apf, p.D / 2]);
    return a;
  },
  coverage: function coverage(p, br, floor) {
    var res = arguments.length > 3 && arguments[3] !== undefined ? arguments[3] : 1;
    var D = LAB.das,
      ants = D.antPos(p),
      walls = D.walls(p),
      f1 = D.fspl1m(p.fMHz);
    var eirp = ants.map(function (_, j) {
      var r = br.rows.find(function (q) {
        return q.floor === floor && q.ant === j + 1;
      });
      return r ? r.eirp : -99;
    });
    var reDb = DB(12 * p.rb);
    var cols = Math.max(1, Math.round(p.W / res)),
      rows = Math.max(1, Math.round(p.D / res)),
      g = new Float32Array(cols * rows);
    var ok = 0,
      sum = 0,
      mn = 1e9,
      mx = -1e9,
      wx = 0,
      wy = 0;
    for (var r = 0; r < rows; r++) for (var c = 0; c < cols; c++) {
      var x = (c + 0.5) * p.W / cols,
        y = (r + 0.5) * p.D / rows;
      var best = -1e9;
      for (var a = 0; a < ants.length; a++) {
        var dx = x - ants[a][0],
          dy = y - ants[a][1],
          d = Math.max(1, Math.hypot(dx, dy));
        var nw = 0;
        for (var w = 0; w < walls.length; w++) {
          var s = walls[w];
          if (LU.cross(ants[a][0], ants[a][1], x, y, s[0], s[1], s[2], s[3])) nw++;
        }
        var prx = eirp[a] - reDb - (f1 + 10 * p.nexp * lgx(d) + nw * p.wall);
        if (prx > best) best = prx;
      }
      g[r * cols + c] = best;
      sum += best;
      if (best >= p.target) ok++;
      if (best < mn) {
        mn = best;
        wx = x;
        wy = y;
      }
      if (best > mx) mx = best;
    }
    return {
      g: g,
      cols: cols,
      rows: rows,
      ants: ants,
      walls: walls,
      eirp: eirp,
      reDb: reDb,
      pct: 100 * ok / (cols * rows),
      mean: sum / (cols * rows),
      min: mn,
      max: mx,
      worstAt: [wx, wy],
      holeCells: cols * rows - ok
    };
  },
  reach: function reach(eirp, p) {
    return Math.pow(10, (eirp - DB(12 * p.rb) - p.target - LAB.das.fspl1m(p.fMHz)) / (10 * p.nexp));
  }
};
LAB.das.SCEN = [{
  name: 'Office tower, passive (default)',
  p: {}
}, {
  name: 'Too few antennas: coverage holes',
  p: {
    apf: 2,
    nconn: 10
  }
}, {
  name: 'Dense rooms, 8 dB walls',
  p: {
    wall: 8,
    roomW: 4,
    apf: 6
  }
}, {
  name: 'Long riser, unbalanced floors',
  p: {
    nf: 8,
    hf: 4,
    riser0: 30,
    a900: 7.2
  }
}, {
  name: 'Active DAS, remote units',
  p: {
    mode: 'active',
    nf: 6,
    apf: 4
  }
}, {
  name: 'Hybrid: one unit per floor',
  p: {
    mode: 'hybrid',
    nf: 6,
    apf: 6
  }
}];
LAB.mw = {
  // Published ITU-R P.838-3 values at 22 frequencies. rainCoef no longer uses them; tests/physics.test.js checks the formula against them.
  T: [[4, 0.0001071, 0.0002461, 1.6009, 1.2476], [5, 0.0002162, 0.0002428, 1.6969, 1.5317], [6, 0.0007056, 0.0004878, 1.5900, 1.5728], [7, 0.001915, 0.001425, 1.4810, 1.4745], [8, 0.004115, 0.003450, 1.3905, 1.3797], [9, 0.007535, 0.006691, 1.3155, 1.2895], [10, 0.01217, 0.01129, 1.2571, 1.2156], [11, 0.01772, 0.01731, 1.2140, 1.1617], [12, 0.02386, 0.02455, 1.1825, 1.1216], [13, 0.03041, 0.03266, 1.1586, 1.0901], [15, 0.04481, 0.05008, 1.1233, 1.0440], [18, 0.07078, 0.07708, 1.0818, 1.0025], [20, 0.09164, 0.09611, 1.0568, 0.9847], [23, 0.1286, 0.1284, 1.0214, 0.9630], [25, 0.1571, 0.1533, 0.9991, 0.9491], [26, 0.1724, 0.1669, 0.9884, 0.9421], [28, 0.2051, 0.1964, 0.9679, 0.9277], [30, 0.2403, 0.2291, 0.9485, 0.9129], [32, 0.2778, 0.2646, 0.9302, 0.8981], [35, 0.3374, 0.3224, 0.9047, 0.8761], [38, 0.4001, 0.3844, 0.8816, 0.8552], [40, 0.4431, 0.4274, 0.8673, 0.8421]],
  MODS: [['QPSK', 2, 9], ['16QAM', 4, 16], ['64QAM', 6, 22], ['256QAM', 8, 29], ['1024QAM', 10, 35]],
  TERR: [['flat', 'Flat ground'], ['ridge', 'Ridge between sites'], ['rolling', 'Rolling hills']],
  AREA: [['Smooth terrain / over water (A=4)', 4], ['Average terrain (A=1)', 1], ['Mountainous (A=0.25)', 0.25]],
  CLIM: [['Hot, humid coastal (B=0.5)', 0.5], ['Average inland (B=0.25)', 0.25], ['Dry or mountainous (B=0.125)', 0.125]],
  DEF: {
    f: 18,
    d: 12,
    ptx: 25,
    D1: 0.6,
    D2: 0.6,
    eff: 0.6,
    feed: 1.5,
    h1: 35,
    h2: 35,
    terr: 'ridge',
    obsH: 25,
    obsPos: 50,
    k: 1.333,
    R001: 60,
    pol: 'V',
    gasAuto: true,
    gas: 0.07,
    mod: '64QAM',
    bw: 28,
    nf: 5,
    A: 1,
    B: 0.25,
    target: 99.99
  },
  P838: {
    kH: { t: [[-5.33980, -0.10008, 1.13098], [-0.35351, 1.26970, 0.45400], [-0.23789, 0.86036, 0.15354], [-0.94158, 0.64552, 0.16817]], m: -0.18961, c: 0.71147 },
    kV: { t: [[-3.80595, 0.56934, 0.81061], [-3.44965, -0.22911, 0.51059], [-0.39902, 0.73042, 0.11899], [0.50167, 1.07319, 0.27195]], m: -0.16398, c: 0.63297 },
    aH: { t: [[-0.14318, 1.82442, -0.55187], [0.29591, 0.77564, 0.19822], [0.32177, 0.63773, 0.13164], [-5.37610, -0.96230, 1.47828], [16.1721, -3.29980, 3.43990]], m: 0.67849, c: -1.95537 },
    aV: { t: [[-0.07771, 2.33840, -0.76284], [0.56727, 0.95545, 0.54039], [-0.20238, 1.14520, 0.26809], [-48.2991, 0.791669, 0.116226], [48.5833, 0.791459, 0.116479]], m: -0.053739, c: 0.83433 }
  },
  rainCoef: function rainCoef(f, pol) {
    var P = LAB.mw.P838,
      lf = lgx(LU.clamp(f, 1, 1000)),
      kc = pol === 'H' ? P.kH : P.kV,
      ac = pol === 'H' ? P.aH : P.aV;
    var lk = kc.m * lf + kc.c,
      al = ac.m * lf + ac.c;
    for (var i = 0; i < kc.t.length; i++) {
      var u = (lf - kc.t[i][1]) / kc.t[i][2];
      lk += kc.t[i][0] * Math.exp(-u * u);
    }
    for (var j = 0; j < ac.t.length; j++) {
      var v = (lf - ac.t[j][1]) / ac.t[j][2];
      al += ac.t[j][0] * Math.exp(-v * v);
    }
    return {
      k: Math.pow(10, lk),
      a: al
    };
  },
  gammaR: function gammaR(f, R, pol) {
    if (R <= 0) return 0;
    var c = LAB.mw.rainCoef(f, pol);
    return c.k * Math.pow(R, c.a);
  },
  rFactor: function rFactor(d, f, R001, alpha) {
    var den = 0.477 * Math.pow(d, 0.633) * Math.pow(R001, 0.073 * alpha) * Math.pow(f, 0.123) - 10.579 * (1 - Math.exp(-0.024 * d));
    return 1 / Math.max(0.4, den);
  },
  scaleP: function scaleP(f, p) {
    var C0 = f >= 10 ? 0.12 + 0.4 * Math.pow(lgx(f / 10), 0.8) : 0.12,
      C1 = Math.pow(0.07, C0) * Math.pow(0.12, 1 - C0),
      C2 = 0.855 * C0 + 0.546 * (1 - C0),
      C3 = 0.139 * C0 + 0.043 * (1 - C0);
    return C1 * Math.pow(p, -(C2 + C3 * lgx(p)));
  },
  rain: function rain(f, d, R001, pol) {
    var M = LAB.mw,
      c = M.rainCoef(f, pol),
      g = R001 > 0 ? M.gammaR(f, R001, pol) : 0,
      r = R001 > 0 ? M.rFactor(d, f, Math.min(R001, 100), c.a) : 1,
      A001 = g * d * r;
    return {
      k: c.k,
      alpha: c.a,
      gamma: g,
      r: r,
      deff: d * r,
      A001: A001,
      Ap: function Ap(p) {
        return A001 * M.scaleP(f, LU.clamp(p, 0.001, 1));
      }
    };
  },
  rainOutagePct: function rainOutagePct(rn, FM) {
    if (rn.A001 <= 0) return {
      p: 0,
      bound: 'none'
    };
    if (FM >= rn.Ap(0.001)) return {
      p: 0.001,
      bound: 'below'
    };
    if (FM <= rn.Ap(1)) return {
      p: 1,
      bound: 'above'
    };
    var lo = -3,
      hi = 0;
    for (var i = 0; i < 50; i++) {
      var m = (lo + hi) / 2;
      if (rn.Ap(Math.pow(10, m)) > FM) lo = m;else hi = m;
    }
    return {
      p: Math.pow(10, (lo + hi) / 2),
      bound: 'ok'
    };
  },
  fspl: function fspl(fGHz, dKm) {
    return FSPL_GHZ_KM + 20 * lgx(fGHz) + 20 * lgx(dKm);
  },
  dishGain: function dishGain(Dm, fGHz, eff) {
    return DB(eff * Math.pow(Math.PI * Dm * fGHz * 1e9 / C_LIGHT, 2));
  },
  gasDefault: function gasDefault(f) {
    var F = [4, 10, 15, 18, 20, 23, 26, 30, 35, 40],
      G = [0.008, 0.012, 0.035, 0.07, 0.10, 0.19, 0.14, 0.14, 0.16, 0.15];
    return LU.interp(F.map(Math.log), G, Math.log(LU.clamp(f, 4, 40)));
  },
  fresnel1: function fresnel1(fGHz, d1, d2) {
    return 17.314 * Math.sqrt(d1 * d2 / (fGHz * (d1 + d2)));
  },
  bulge: function bulge(d1, d2, k) {
    return d1 * d2 / (12.742 * k);
  },
  knifeEdge: function knifeEdge(nu) {
    return nu > -0.78 ? 6.9 + 20 * lgx(Math.sqrt((nu - 0.1) * (nu - 0.1) + 1) + nu - 0.1) : 0;
  },
  terrain: function terrain(p) {
    var n = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : 120;
    var out = [],
      rnd = LAB.util.rng(7),
      ph = [rnd() * 6.28, rnd() * 6.28, rnd() * 6.28];
    for (var i = 0; i <= n; i++) {
      var u = i / n,
        x = u * p.d;
      var e = 40;
      if (p.terr === 'ridge') {
        var w = 0.07;
        e += p.obsH * Math.exp(-Math.pow((u - p.obsPos / 100) / w, 2));
      } else if (p.terr === 'rolling') {
        e += p.obsH * (0.5 + 0.28 * Math.sin(2 * Math.PI * u * 2.3 + ph[0]) + 0.17 * Math.sin(2 * Math.PI * u * 5.1 + ph[1]) + 0.08 * Math.sin(2 * Math.PI * u * 11 + ph[2])) * 0.9;
      }
      out.push({
        x: x,
        e: e
      });
    }
    return out;
  },
  clearance: function clearance(p, k) {
    var M = LAB.mw,
      t = M.terrain(p),
      n = t.length - 1,
      g1 = t[0].e + p.h1,
      g2 = t[n].e + p.h2,
      pts = [];
    var worst = {
      ratio: 1e9
    };
    for (var i = 0; i <= n; i++) {
      var x = t[i].x,
        d1 = x,
        d2 = p.d - x,
        los = g1 + (g2 - g1) * x / p.d,
        bl = M.bulge(d1, d2, k),
        eff = t[i].e + bl;
      var F1 = i === 0 || i === n ? 0 : M.fresnel1(p.f, d1, d2),
        c = los - eff,
        ratio = F1 > 0 ? c / F1 : 99;
      pts.push({
        x: x,
        e: t[i].e,
        eff: eff,
        los: los,
        F1: F1,
        c: c,
        ratio: ratio
      });
      if (F1 > 0 && ratio < worst.ratio) worst = {
        ratio: ratio,
        i: i,
        x: x,
        c: c,
        F1: F1,
        los: los,
        eff: eff
      };
    }
    return {
      pts: pts,
      worst: worst,
      g1: g1,
      g2: g2
    };
  },
  budget: function budget(p) {
    var M = LAB.mw,
      w = [];
    if (p.d > 60) w.push('Path longer than 60 km: outside the validity range of the ITU-R P.530 rain method.');
    if (p.f < 4 || p.f > 40) w.push('Frequency outside 4-40 GHz: the P.838-3 coefficients are defined from 1 to 1000 GHz, but the ITU-R P.530 rain method is only stated up to about 40 GHz, and this lab is checked for 4-40 GHz.');
    var fspl = M.fspl(p.f, p.d),
      g1 = M.dishGain(p.D1, p.f, p.eff),
      g2 = M.dishGain(p.D2, p.f, p.eff),
      eirp = p.ptx - p.feed + g1;
    var gasA = p.gasAuto ? M.gasDefault(p.f) : p.gas,
      gas = gasA * p.d;
    var cl = M.clearance(p, p.k),
      cl23 = M.clearance(p, 2 / 3),
      wk = cl.worst,
      nu = -Math.SQRT2 * wk.c / wk.F1,
      diff = M.knifeEdge(nu);
    var rsl = p.ptx - p.feed + g1 - fspl - gas - diff + g2 - p.feed;
    var mod = M.MODS.find(function (m) {
        return m[0] === p.mod;
      }) || M.MODS[2],
      snrReq = mod[2];
    var noise = -174 + DB(p.bw * 1e6) + p.nf,
      sens = noise + snrReq,
      fm = rsl - sens;
    var rn = M.rain(p.f, p.d, p.R001, p.pol),
      ro = M.rainOutagePct(rn, fm);
    var Umw = Math.min(1, 6e-7 * p.A * p.B * p.f * Math.pow(p.d, 3) * UNDB(-fm)),
      Urain = ro.p / 100,
      U = fm < 0 ? 1 : Math.min(1, Umw + Urain);
    var Ut = (100 - p.target) / 100,
      fmReqMw = DB(6e-7 * p.A * p.B * p.f * Math.pow(p.d, 3) / Ut),
      fmReqRain = rn.A001 > 0 ? rn.Ap(100 * Ut) : 0;
    var Rs = p.bw / 1.25,
      rate = Rs * mod[1] * 0.9;
    if (wk.ratio < 0) w.push('Obstruction: the terrain (with earth bulge) blocks the line of sight. Raise the antennas or move the path.');else if (wk.ratio < 0.6) w.push('Clearance is below 0.6 of the first Fresnel radius: diffraction loss of ' + diff.toFixed(1) + ' dB is included.');
    if (cl23.worst.ratio < 0 && wk.ratio >= 0.6) w.push('At k = 2/3 (sub-refraction) the path becomes obstructed: check the clearance margin.');
    if (fm < 0) w.push('Received level is below receiver threshold: the link does not close.');else if (fm < 15) w.push('Fade margin under 15 dB leaves little protection against fading.');
    if (p.f > 11 && p.R001 <= 0) w.push('Rain rate is zero: choose a rain intensity for the site.');
    return {
      fspl: fspl,
      g1: g1,
      g2: g2,
      eirp: eirp,
      gasA: gasA,
      gas: gas,
      diff: diff,
      nu: nu,
      rsl: rsl,
      sens: sens,
      noise: noise,
      snrReq: snrReq,
      fm: fm,
      rn: rn,
      rainP: ro,
      Umw: Umw,
      Urain: Urain,
      U: U,
      avail: 100 * (1 - U),
      downMin: U * 525960,
      fmReqMw: fmReqMw,
      fmReqRain: fmReqRain,
      Rs: Rs,
      rate: rate,
      cl: cl,
      cl23: cl23,
      worst: wk,
      F1mid: M.fresnel1(p.f, p.d / 2, p.d / 2),
      warn: w,
      closes: fm >= 0,
      lines: [['Transmit power', p.ptx, 'dBm'], ['Feeder / branching loss, Tx', -p.feed, 'dB'], ['Tx antenna gain', g1, 'dBi'], ['Free-space path loss', -fspl, 'dB'], ['Gaseous absorption', -gas, 'dB'], ['Diffraction (knife edge)', -diff, 'dB'], ['Rx antenna gain', g2, 'dBi'], ['Feeder / branching loss, Rx', -p.feed, 'dB']]
    };
  }
};
LAB.mw.SCEN = [{
  name: '18 GHz, 12 km, ridge (default)',
  p: {}
}, {
  name: '6 GHz long hop, 45 km, flat',
  p: {
    f: 6,
    d: 45,
    D1: 1.8,
    D2: 1.8,
    h1: 80,
    h2: 80,
    terr: 'flat',
    R001: 60,
    mod: '16QAM',
    bw: 28,
    ptx: 27,
    A: 4,
    B: 0.5
  }
}, {
  name: '38 GHz short hop in heavy rain',
  p: {
    f: 38,
    d: 3,
    D1: 0.3,
    D2: 0.3,
    h1: 25,
    h2: 25,
    terr: 'flat',
    R001: 100,
    ptx: 17,
    mod: '256QAM',
    bw: 56
  }
}, {
  name: 'Blocked path (tall ridge)',
  p: {
    obsH: 70,
    h1: 25,
    h2: 25
  }
}, {
  name: 'Tropical rain, 23 GHz',
  p: {
    f: 23,
    d: 9,
    R001: 145,
    D1: 0.6,
    D2: 0.6,
    terr: 'flat',
    h1: 30,
    h2: 30,
    mod: '64QAM'
  }
}];
LAB.dt = {
  BANDS: [[700, '700 MHz'], [850, '850 MHz'], [1800, '1800 MHz'], [2100, '2100 MHz'], [2600, '2600 MHz']],
  RB: [[6, 1.4], [15, 3], [25, 5], [50, 10], [75, 15], [100, 20]],
  TTT: [0, 160, 320, 640, 1280],
  DEF: {
    fMHz: 1800,
    ptx: 43,
    gant: 15,
    loss: 2,
    hb: 15,
    isd: 1000,
    sigma: 6,
    load: 50,
    rise: 0,
    hole: 22,
    speed: 50,
    rb: 50,
    nfUE: 7,
    a3: 3,
    ttt: 320,
    thrRsrp: -105,
    thrSinr: 0,
    lock: -1,
    seed: 3,
    rlf: -6,
    own: 50
  },
  pathLoss: function pathLoss(dM, fMHz, hb) {
    var R = Math.max(dM, 35) / 1000;
    return 40 * (1 - 4e-3 * hb) * lgx(R) - 18 * lgx(hb) + 21 * lgx(fMHz) + 80;
  },
  cells: function cells(p) {
    var s = p.isd;
    return [{
      id: 'A',
      pci: 101,
      x: 0.45 * s,
      y: 0.55 * s
    }, {
      id: 'B',
      pci: 102,
      x: 1.45 * s,
      y: 0.35 * s
    }, {
      id: 'C',
      pci: 103,
      x: 2.35 * s,
      y: 0.75 * s
    }, {
      id: 'D',
      pci: 104,
      x: 1.50 * s,
      y: 1.25 * s
    }];
  },
  extent: function extent(p) {
    return {
      W: 2.9 * p.isd,
      H: 1.6 * p.isd
    };
  },
  routeNodes: function routeNodes(p) {
    var s = p.isd;
    return [[0, 0.45], [0.45, 0.40], [0.95, 0.50], [1.45, 0.55], [1.95, 0.50], [2.35, 0.55], [2.85, 0.70]].map(function (a) {
      return [a[0] * s, a[1] * s];
    });
  },
  holeZone: function holeZone(p) {
    return {
      x: 1.95 * p.isd,
      y: 0.50 * p.isd,
      r: 0.16 * p.isd
    };
  },
  pre: function pre(p) {
    return p.ptx - DB(12 * p.rb);
  },
  noiseRE: function noiseRE(p) {
    return -174 + DB(15000) + p.nfUE + p.rise;
  },
  shadow: function shadow(p, ci, x, y) {
    var g = LU.vnoise(x / 50, y / 50, p.seed * 131 + ci * 17);
    return p.sigma * LU.clamp(g, -2.5, 2.5);
  },
  holeLoss: function holeLoss(p, x, y) {
    var h = LAB.dt.holeZone(p),
      u = 1 - Math.hypot(x - h.x, y - h.y) / h.r;
    if (u <= 0) return 0;
    return p.hole * u * u * (3 - 2 * u);
  },
  rsrpAt: function rsrpAt(p, cells, x, y) {
    var D = LAB.dt,
      pre = D.pre(p),
      hl = D.holeLoss(p, x, y);
    return cells.map(function (c, i) {
      var d = Math.hypot(x - c.x, y - c.y);
      return pre + p.gant - p.loss - D.pathLoss(d, p.fMHz, p.hb) - D.shadow(p, i, x, y) - hl;
    });
  },
  quality: function quality(p, r, s) {
    var D = LAB.dt,
      N = UNDB(D.noiseRE(p)),
      L = p.load / 100,
      Ls = p.own / 100;
    var intf = 0,
      rssi = 0;
    r.forEach(function (v, i) {
      var w = UNDB(v);
      if (i === s) rssi += w * (2 + 10 * Ls);else {
        intf += w * L;
        rssi += w * (2 + 10 * L);
      }
    });
    rssi += 12 * N;
    var sinr = DB(UNDB(r[s]) / (intf + N)),
      rsrq = DB(UNDB(r[s]) / rssi);
    return {
      sinr: sinr,
      rsrq: rsrq,
      rssiRE: DB(rssi / 12)
    };
  },
  bestIdx: function bestIdx(r) {
    var b = 0;
    for (var i = 1; i < r.length; i++) if (r[i] > r[b]) b = i;
    return b;
  },
  tput: function tput(p, sinr) {
    var bw = LAB.dt.RB.find(function (a) {
      return a[0] === p.rb;
    })[1];
    return bw * 0.75 * Math.min(5.55, Math.log2(1 + UNDB(sinr)));
  },
  run: function run(p) {
    var D = LAB.dt,
      cells = D.cells(p),
      nodes = D.routeNodes(p),
      ds = 5,
      v = Math.max(1, p.speed) / 3.6,
      dt = ds / v;
    var pos = [],
      segs = [];
    var acc = 0;
    for (var i = 0; i < nodes.length - 1; i++) {
      var _nodes$i = _slicedToArray(nodes[i], 2),
        x0 = _nodes$i[0],
        y0 = _nodes$i[1],
        _nodes = _slicedToArray(nodes[i + 1], 2),
        x1 = _nodes[0],
        y1 = _nodes[1],
        L = Math.hypot(x1 - x0, y1 - y0);
      segs.push({
        x0: x0,
        y0: y0,
        x1: x1,
        y1: y1,
        L: L,
        s0: acc
      });
      acc += L;
    }
    var total = acc,
      n = Math.floor(total / ds) + 1;
    var si = 0;
    for (var k = 0; k < n; k++) {
      var s = Math.min(total, k * ds);
      while (si < segs.length - 1 && s > segs[si].s0 + segs[si].L) si++;
      var _g2 = segs[si],
        u = _g2.L > 0 ? (s - _g2.s0) / _g2.L : 0;
      pos.push({
        s: s,
        x: _g2.x0 + (_g2.x1 - _g2.x0) * u,
        y: _g2.y0 + (_g2.y1 - _g2.y0) * u
      });
    }
    var smp = [],
      events = [];
    var srv = p.lock >= 0 ? p.lock : -1,
      tim = cells.map(function () {
        return 0;
      }),
      oos = 0,
      inRlf = false;
    for (var _k3 = 0; _k3 < n; _k3++) {
      var q = pos[_k3],
        r = D.rsrpAt(p, cells, q.x, q.y),
        t = _k3 * dt;
      if (srv < 0) srv = D.bestIdx(r);
      if (p.lock < 0) {
        var trig = -1;
        for (var c = 0; c < cells.length; c++) {
          if (c === srv) continue;
          if (r[c] > r[srv] + p.a3) {
            tim[c] += dt;
            if (tim[c] >= p.ttt / 1000 - 1e-9 && (trig < 0 || r[c] > r[trig])) trig = c;
          } else tim[c] = 0;
        }
        if (trig >= 0) {
          events.push({
            k: _k3,
            s: q.s,
            t: t,
            kind: 'HO',
            from: srv,
            to: trig,
            rf: r[srv],
            rt: r[trig]
          });
          srv = trig;
          tim = cells.map(function () {
            return 0;
          });
          oos = 0;
        }
      }
      var qm = D.quality(p, r, srv);
      if (qm.sinr < p.rlf) {
        oos += dt;
        if (oos >= 1 - 1e-9 && !inRlf) {
          inRlf = true;
          events.push({
            k: _k3,
            s: q.s,
            t: t,
            kind: 'RLF',
            from: srv,
            to: srv,
            rf: r[srv],
            rt: r[srv]
          });
          if (p.lock < 0) {
            var b = D.bestIdx(r);
            if (b !== srv) {
              events.push({
                k: _k3,
                s: q.s,
                t: t,
                kind: 'REEST',
                from: srv,
                to: b,
                rf: r[srv],
                rt: r[b]
              });
              srv = b;
              tim = cells.map(function () {
                return 0;
              });
            }
          }
        }
      } else {
        oos = 0;
        if (qm.sinr >= p.rlf + 3) inRlf = false;
      }
      qm = D.quality(p, r, srv);
      var dS = Math.hypot(q.x - cells[srv].x, q.y - cells[srv].y);
      smp.push({
        k: _k3,
        s: q.s,
        t: t,
        x: q.x,
        y: q.y,
        r: r,
        srv: srv,
        rsrp: r[srv],
        sinr: qm.sinr,
        rsrq: qm.rsrq,
        rssi: qm.rssiRE,
        dist: dS,
        tput: D.tput(p, qm.sinr)
      });
    }
    return {
      cells: cells,
      smp: smp,
      events: events,
      total: total,
      dt: dt,
      ds: ds,
      duration: (n - 1) * dt
    };
  },
  heat: function heat(p) {
    var res = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : 25;
    var D = LAB.dt,
      cells = D.cells(p),
      e = D.extent(p),
      cols = Math.ceil(e.W / res),
      rows = Math.ceil(e.H / res),
      g = new Float32Array(cols * rows);
    for (var r = 0; r < rows; r++) for (var c = 0; c < cols; c++) {
      var x = (c + 0.5) * res,
        y = (r + 0.5) * res,
        v = D.rsrpAt(p, cells, x, y);
      g[r * cols + c] = Math.max.apply(Math, _toConsumableArray(v));
    }
    return {
      g: g,
      cols: cols,
      rows: rows,
      res: res
    };
  },
  report: function report(p, run) {
    var D = LAB.dt,
      S = run.smp,
      n = S.length,
      names = run.cells.map(function (c) {
        return c.id;
      });
    var mean = function mean(a) {
      return a.reduce(function (x, y) {
        return x + y;
      }, 0) / a.length;
    };
    var rs = S.map(function (s) {
        return s.rsrp;
      }),
      sn = S.map(function (s) {
        return s.sinr;
      }),
      rq = S.map(function (s) {
        return s.rsrq;
      }),
      tp = S.map(function (s) {
        return s.tput;
      });
    var okR = S.filter(function (s) {
        return s.rsrp >= p.thrRsrp;
      }).length,
      okS = S.filter(function (s) {
        return s.sinr >= p.thrSinr;
      }).length;
    var hos = run.events.filter(function (e) {
        return e.kind === 'HO';
      }),
      rlf = run.events.filter(function (e) {
        return e.kind === 'RLF';
      });
    var pp = 0;
    for (var i = 1; i < hos.length; i++) if (hos[i].to === hos[i - 1].from && hos[i].from === hos[i - 1].to && hos[i].t - hos[i - 1].t < 5) pp++;
    var bad = S.map(function (s) {
        return s.rsrp < p.thrRsrp || s.sinr < p.thrSinr;
      }),
      holes = [];
    var _loop5 = function _loop5(_i13) {
      if (!bad[_i13]) {
        _i13++;
        _i12 = _i13;
        return 1;
      }
      var j = _i13;
      while (j + 1 < n && bad[j + 1]) j++;
      if (j - _i13 + 1 >= 3) {
        var seg = S.slice(_i13, j + 1),
          w = seg.reduce(function (a, b) {
            return b.rsrp < a.rsrp ? b : a;
          }),
          cov = seg.some(function (s) {
            return s.rsrp < p.thrRsrp;
          });
        var dom = -1,
          dv = -1e9;
        w.r.forEach(function (v, c) {
          if (c !== w.srv && v > dv) {
            dv = v;
            dom = c;
          }
        });
        holes.push({
          from: S[_i13].s,
          to: S[j].s,
          len: S[j].s - S[_i13].s + run.ds,
          minRsrp: Math.min.apply(Math, _toConsumableArray(seg.map(function (s) {
            return s.rsrp;
          }))),
          minSinr: Math.min.apply(Math, _toConsumableArray(seg.map(function (s) {
            return s.sinr;
          }))),
          kind: cov ? 'coverage-limited' : 'interference-limited',
          srv: names[w.srv],
          dom: dom >= 0 ? names[dom] : '-',
          domRsrp: dv,
          at: [w.x, w.y]
        });
      }
      _i13 = j + 1;
      _i12 = _i13;
    };
    for (var _i12 = 0; _i12 < n;) {
      if (_loop5(_i12)) continue;
    }
    return {
      n: n,
      dist: run.total,
      dur: run.duration,
      rsrp: {
        mean: mean(rs),
        min: Math.min.apply(Math, _toConsumableArray(rs)),
        max: Math.max.apply(Math, _toConsumableArray(rs))
      },
      sinr: {
        mean: mean(sn),
        min: Math.min.apply(Math, _toConsumableArray(sn)),
        max: Math.max.apply(Math, _toConsumableArray(sn))
      },
      rsrq: {
        mean: mean(rq),
        min: Math.min.apply(Math, _toConsumableArray(rq))
      },
      tput: {
        mean: mean(tp),
        min: Math.min.apply(Math, _toConsumableArray(tp))
      },
      pctR: 100 * okR / n,
      pctS: 100 * okS / n,
      ho: hos.length,
      pp: pp,
      rlf: rlf.length,
      holes: holes,
      badPct: 100 * bad.filter(Boolean).length / n
    };
  }
};
LAB.dt.SCEN = [{
  name: 'Three-site route with a shadow zone (default)',
  p: {}
}, {
  name: 'Clean coverage, no shadow zone',
  p: {
    hole: 0,
    sigma: 3,
    load: 30
  }
}, {
  name: 'Heavy neighbour load: interference-limited',
  p: {
    load: 100,
    own: 100,
    ptx: 46,
    hole: 10
  }
}, {
  name: 'Fast drive, tight handover',
  p: {
    speed: 120,
    ttt: 640,
    a3: 5
  }
}, {
  name: 'Weak cells, wide spacing',
  p: {
    isd: 1600,
    ptx: 40,
    hole: 15
  }
}, {
  name: 'Lock to cell A (no handover)',
  p: {
    lock: 0
  }
}];
LAB.fo = {
  FIBER: [['smf1310', 'Single-mode, 1310 nm', 1310, 0.35], ['smf1550', 'Single-mode, 1550 nm', 1550, 0.22], ['mmf850', 'Multimode OM3/OM4, 850 nm', 850, 3.0], ['mmf1300', 'Multimode OM3/OM4, 1300 nm', 1300, 1.0]],
  OPT: [['LR', '10GBASE-LR (SFP+, 1310 nm SMF)', -8.2, -14.4, 0.5, 'smf1310', 0.5], ['ER', '10GBASE-ER (SFP+, 1550 nm SMF)', -4.7, -15.8, -1.0, 'smf1550', 4.0], ['SR', '10GBASE-SR (SFP+, 850 nm MMF)', -7.3, -9.9, -1.0, 'mmf850', -1.0], ['CUS', 'Custom transceiver', 0, -24, 3, 'smf1310', 3]],
  DEF: {
    opt: 'LR',
    fiber: 'smf1310',
    aKm: 0.35,
    km: 4,
    nconn: 4,
    connLoss: 0.3,
    nspl: 2,
    splLoss: 0.1,
    splitN: 1,
    tx: -8.2,
    txMax: 0.5,
    sens: -14.4,
    over: 0.5,
    margin: 3,
    extra: 0
  },
  splitIL: function splitIL(n) {
    return n <= 1 ? 0 : DB(n) + 0.35 * Math.log2(n) + 0.2;
  },
  budget: function budget(p) {
    var F = LAB.fo,
      fb = F.FIBER.find(function (f) {
        return f[0] === p.fiber;
      }) || F.FIBER[0],
      a = Number.isFinite(p.aKm) ? p.aKm : fb[3],
      w = [];
    var parts = [['Fiber attenuation (' + a + ' dB/km x ' + p.km + ' km)', a * p.km], ['Connectors (' + p.nconn + ' x ' + p.connLoss + ' dB)', p.nconn * p.connLoss], ['Splices (' + p.nspl + ' x ' + p.splLoss + ' dB)', p.nspl * p.splLoss]];
    if (p.splitN > 1) parts.push(['Passive splitter 1:' + p.splitN, F.splitIL(p.splitN)]);
    if (p.extra > 0) parts.push(['Other losses (patch panels, bends)', p.extra]);
    var loss = parts.reduce(function (s, x) {
        return s + x[1];
      }, 0),
      prx = p.tx - loss,
      prxMax = p.txMax - loss,
      budget = p.tx - p.sens,
      margin = prx - p.sens,
      avail = margin - p.margin;
    var fixed = loss - a * p.km,
      maxKm = a > 0 ? Math.max(0, (budget - fixed - p.margin) / a) : 0;
    if (p.nconn < 2) w.push('A link needs at least two connectors (one at each end).');
    if (prxMax > p.over) w.push('With the maximum launch power the receiver sees ' + prxMax.toFixed(1) + ' dBm, above its overload level (' + p.over + ' dBm): add an optical attenuator of at least ' + (prxMax - p.over).toFixed(1) + ' dB.');
    if (margin < 0) w.push('The link does not close: received power is below receiver sensitivity.');else if (avail < 0) w.push('Power margin is under the ' + p.margin + ' dB design margin kept for ageing, repairs and temperature.');
    if (fb[0] === 'mmf850' && p.km > 0.55) w.push('Multimode at 850 nm is usually limited by modal bandwidth to a few hundred metres at 10 Gb/s (dispersion is not modelled here).');
    var wf = [];
    var pw = p.tx;
    wf.push({
      label: 'Transmitter output',
      loss: 0,
      P: pw
    });
    parts.forEach(function (x) {
      pw -= x[1];
      wf.push({
        label: x[0],
        loss: x[1],
        P: pw
      });
    });
    return {
      a: a,
      fb: fb,
      parts: parts,
      loss: loss,
      prx: prx,
      prxMax: prxMax,
      budget: budget,
      margin: margin,
      avail: avail,
      maxKm: maxKm,
      wf: wf,
      warn: w,
      closes: margin >= 0 && avail >= 0 && prxMax <= p.over
    };
  }
};
LAB.fo.SCEN = [{
  name: '10G-LR campus link, 4 km (default)',
  p: {}
}, {
  name: '10G-ER metro link, 25 km',
  p: {
    opt: 'ER',
    fiber: 'smf1550',
    aKm: 0.22,
    km: 25,
    nconn: 4,
    nspl: 10,
    tx: -4.7,
    txMax: 4,
    sens: -15.8,
    over: -1
  }
}, {
  name: '10G-SR data-hall run, 100 m',
  p: {
    opt: 'SR',
    fiber: 'mmf850',
    aKm: 3.0,
    km: 0.1,
    nconn: 2,
    nspl: 0,
    tx: -7.3,
    txMax: -1,
    sens: -9.9,
    over: -1,
    margin: 1
  }
}, {
  name: 'Too long: the link fails',
  p: {
    km: 25,
    nspl: 8
  }
}, {
  name: 'Short link: receiver overload',
  p: {
    opt: 'ER',
    fiber: 'smf1550',
    aKm: 0.22,
    km: 2,
    nconn: 2,
    nspl: 0,
    tx: -4.7,
    txMax: 4,
    sens: -15.8,
    over: -1
  }
}];
LAB.chal = {
  fmt: function fmt(x) {
    var d = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : 1;
    return (+x).toFixed(d);
  },
  das: function das(seed) {
    var r = LU.rng(seed),
      pick = function pick(a) {
        return a[Math.floor(r() * a.length)];
      },
      D = LAB.das,
      f2 = function f2(x) {
        var d = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : 1;
        return x.toFixed(d);
      };
    var cab = pick(D.CABLES),
      f = pick([850, 1800, 2100, 2600]),
      psrc = pick([30, 33, 36, 40, 43]),
      head = pick([2, 3, 4]),
      Lr = pick([20, 30, 40, 50, 60, 80]),
      nf = pick([2, 3, 4, 6, 8]),
      na = pick([2, 3, 4, 6]),
      Lh = pick([15, 25, 35, 45, 60]),
      nc = pick([4, 6, 8]),
      g = pick([2, 3, 5, 7]),
      d = pick([5, 8, 10, 15, 20]);
    var a100 = D.cableLoss100(cab[1], f),
      lr = a100 / 100 * Lr,
      lh = a100 / 100 * Lh,
      s1 = D.splitLoss(nf),
      s2 = D.splitLoss(na),
      cl = nc * 0.15;
    var pant = psrc - head - lr - s1 - s2 - lh - cl,
      eirp = pant + g,
      fspl = 20 * lgx(f) + 20 * lgx(d / 1000) + FSPL_MHZ_KM,
      prx = eirp - fspl;
    return {
      id: 'das',
      title: 'Power at a DAS antenna branch',
      story: 'A passive DAS in an office building uses a home-run riser to one floor and a 1:' + na + ' splitter on that floor. Calculate the power delivered to the antenna on the longest branch, its EIRP, and the free-space level a handset sees ' + d + ' m from the antenna.',
      given: [['Source power per carrier', psrc + ' dBm'], ['Head-end combiner and jumpers', head + ' dB'], ['Frequency', f + ' MHz'], ['Cable', cab[0] + ', ' + cab[1] + ' dB/100 m at 900 MHz (scales with the square root of frequency)'], ['Riser cable to the floor', Lr + ' m'], ['Floor splitter', nf + '-way, equal split'], ['Antenna splitter', na + '-way, equal split'], ['Horizontal cable to the antenna', Lh + ' m'], ['Connectors', nc + ' pairs at 0.15 dB each'], ['Splitter loss rule', '10 log10(N) + 0.5 dB'], ['Antenna gain', g + ' dBi']],
      parts: [{
        id: 'p',
        label: 'Power at the antenna port',
        unit: 'dBm',
        ans: pant,
        tol: 0.3
      }, {
        id: 'e',
        label: 'EIRP',
        unit: 'dBm',
        ans: eirp,
        tol: 0.3
      }, {
        id: 'r',
        label: 'Free-space received power at ' + d + ' m',
        unit: 'dBm',
        ans: prx,
        tol: 0.6
      }],
      steps: ['Cable loss per 100 m at ' + f + ' MHz = ' + cab[1] + ' x sqrt(' + f + '/900) = ' + f2(a100, 2) + ' dB', 'Riser loss = ' + f2(a100 / 100, 4) + ' x ' + Lr + ' = ' + f2(lr, 2) + ' dB; horizontal loss = ' + f2(a100 / 100, 4) + ' x ' + Lh + ' = ' + f2(lh, 2) + ' dB', 'Floor splitter = 10 log10(' + nf + ') + 0.5 = ' + f2(s1, 2) + ' dB; antenna splitter = 10 log10(' + na + ') + 0.5 = ' + f2(s2, 2) + ' dB', 'Connectors = ' + nc + ' x 0.15 = ' + f2(cl, 2) + ' dB', 'P_ant = ' + psrc + ' - ' + head + ' - ' + f2(lr, 2) + ' - ' + f2(s1, 2) + ' - ' + f2(s2, 2) + ' - ' + f2(lh, 2) + ' - ' + f2(cl, 2) + ' = ' + f2(pant, 2) + ' dBm', 'EIRP = ' + f2(pant, 2) + ' + ' + g + ' = ' + f2(eirp, 2) + ' dBm', 'FSPL at ' + d + ' m = 20 log10(' + f + ') + 20 log10(' + f2(d / 1000, 3) + ') + 32.45 = ' + f2(fspl, 2) + ' dB, so P_rx = ' + f2(eirp, 2) + ' - ' + f2(fspl, 2) + ' = ' + f2(prx, 2) + ' dBm'],
      hint: 'Work from the source toward the antenna, subtracting one loss at a time. Cable loss depends on frequency.'
    };
  },
  mw: function mw(seed) {
    var r = LU.rng(seed * 7 + 3),
      pick = function pick(a) {
        return a[Math.floor(r() * a.length)];
      },
      M = LAB.mw,
      f2 = function f2(x) {
        var d = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : 1;
        return x.toFixed(d);
      };
    if (r() < 0.5) {
      var _f = pick([6, 7, 11, 13, 15, 18, 23, 26, 38]),
        _d4 = pick(_f <= 13 ? [15, 20, 30, 40] : [3, 5, 8, 12]),
        D = pick([0.6, 0.9, 1.2, 1.8]),
        ptx = pick([20, 23, 26, 29]),
        fd = pick([1, 1.5, 2]),
        th = pick([-85, -80, -75]);
      var fspl = M.fspl(_f, _d4),
        G = M.dishGain(D, _f, 0.6),
        rsl = ptx - fd + G - fspl + G - fd,
        fm = rsl - th;
      return {
        id: 'mw-budget',
        title: 'Design a microwave hop between two cell sites',
        story: 'Two cell sites ' + _d4 + ' km apart are to be joined by a ' + _f + ' GHz radio with a ' + D + ' m dish at each end. Check whether the link closes in clear air.',
        given: [['Frequency', _f + ' GHz'], ['Distance', _d4 + ' km'], ['Transmit power', ptx + ' dBm'], ['Dish diameter (both ends)', D + ' m, efficiency 60 %'], ['Feeder and branching loss', fd + ' dB at each end'], ['Receiver threshold', th + ' dBm'], ['Gas and rain', 'ignore (clear-air budget)']],
        parts: [{
          id: 'l',
          label: 'Free-space path loss',
          unit: 'dB',
          ans: fspl,
          tol: 0.15
        }, {
          id: 'g',
          label: 'Gain of one dish',
          unit: 'dBi',
          ans: G,
          tol: 0.3
        }, {
          id: 'r',
          label: 'Received signal level',
          unit: 'dBm',
          ans: rsl,
          tol: 0.6
        }, {
          id: 'f',
          label: 'Fade margin',
          unit: 'dB',
          ans: fm,
          tol: 0.6
        }],
        steps: ['FSPL = 92.45 + 20 log10(' + _f + ') + 20 log10(' + _d4 + ') = ' + f2(fspl, 2) + ' dB', 'Dish gain = 10 log10(0.6 x (pi D f / c)^2) with D = ' + D + ' m, f = ' + _f + ' GHz gives ' + f2(G, 2) + ' dBi', 'RSL = ' + ptx + ' - ' + fd + ' + ' + f2(G, 2) + ' - ' + f2(fspl, 2) + ' + ' + f2(G, 2) + ' - ' + fd + ' = ' + f2(rsl, 2) + ' dBm', 'Fade margin = RSL - threshold = ' + f2(rsl, 2) + ' - (' + th + ') = ' + f2(fm, 2) + ' dB' + (fm < 0 ? '. The margin is negative, so the link does not close with these dishes.' : fm < 20 ? '. A margin this small is thin for a link that must meet 99.99 % availability.' : '.')],
        hint: 'Dish gain G = 10 log10(eta (pi D f / c)^2) with f in Hz and c = 3 x 10^8 m/s.'
      };
    }
    var f = pick([6, 11, 18, 23]),
      d = pick([10, 16, 20, 30]),
      d1 = Math.round(d * (0.3 + 0.4 * r()) * 2) / 2,
      d2 = d - d1,
      Ho = pick([15, 20, 30, 40]);
    var F1 = M.fresnel1(f, d1, d2),
      bu = M.bulge(d1, d2, 4 / 3),
      h = Ho + bu + 0.6 * F1;
    return {
      id: 'mw-fresnel',
      title: 'Antenna height for Fresnel clearance',
      story: 'A ' + f + ' GHz hop of ' + d + ' km crosses flat ground with a ridge ' + Ho + ' m high, ' + d1 + ' km from site A. Both antennas will be at the same height. Find the minimum height that gives 0.6 of the first Fresnel radius over the ridge with the standard earth radius factor k = 4/3.',
      given: [['Frequency', f + ' GHz'], ['Path length', d + ' km'], ['Ridge position', d1 + ' km from site A (' + f2(d2, 1) + ' km from site B)'], ['Ridge height', Ho + ' m above the ground at both sites'], ['Earth radius factor', 'k = 4/3'], ['Required clearance', '0.6 x F1']],
      parts: [{
        id: 'f',
        label: 'First Fresnel radius at the ridge',
        unit: 'm',
        ans: F1,
        tol: 0.2
      }, {
        id: 'b',
        label: 'Earth bulge at the ridge',
        unit: 'm',
        ans: bu,
        tol: 0.2
      }, {
        id: 'h',
        label: 'Minimum antenna height (each end)',
        unit: 'm',
        ans: h,
        tol: 0.6
      }],
      steps: ['F1 = 17.314 x sqrt(d1 d2 / (f (d1 + d2))) = 17.314 x sqrt(' + d1 + ' x ' + f2(d2, 1) + ' / (' + f + ' x ' + d + ')) = ' + f2(F1, 2) + ' m', 'Earth bulge = d1 d2 / (12.742 k) = ' + d1 + ' x ' + f2(d2, 1) + ' / (12.742 x 1.333) = ' + f2(bu, 2) + ' m', 'The line of sight is level, so it must clear the ridge by the bulge plus 0.6 F1: h = ' + Ho + ' + ' + f2(bu, 2) + ' + 0.6 x ' + f2(F1, 2) + ' = ' + f2(h, 2) + ' m'],
      hint: 'Distances in km give F1 in metres with the constant 17.314. Earth bulge raises the effective obstacle.'
    };
  },
  dt: function dt(seed) {
    var r = LU.rng(seed * 13 + 5),
      pick = function pick(a) {
        return a[Math.floor(r() * a.length)];
      },
      f2 = function f2(x) {
        var d = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : 1;
        return x.toFixed(d);
      },
      kind = pick(['sinr', 'hole', 'a3']);
    if (kind === 'sinr') {
      var ptx = pick([40, 43, 46]),
        ds = pick([300, 400, 500, 600, 700]),
        di = pick([800, 900, 1000, 1200, 1500]),
        _N = -125.2;
      var pre = ptx - 10 * lgx(600),
        pl = function pl(x) {
          return 128.1 + 37.6 * lgx(x / 1000);
        },
        rs = pre + 15 - 2 - pl(ds),
        ri = pre + 15 - 2 - pl(di),
        sinr = rs - 10 * lgx(Math.pow(10, ri / 10) + Math.pow(10, _N / 10));
      return {
        id: 'dt-sinr',
        title: 'RSRP and SINR at a drive-test point',
        story: 'A test phone measures a serving cell ' + ds + ' m away and one strong neighbour ' + di + ' m away. Both cells are fully loaded on the same 10 MHz carrier. Estimate what the phone reports.',
        given: [['Cell transmit power', ptx + ' dBm total, 50 resource blocks (600 subcarriers)'], ['Antenna gain / cable loss', '15 dBi / 2 dB'], ['Path loss', 'L = 128.1 + 37.6 log10(R in km)'], ['Noise per subcarrier', _N + ' dBm'], ['Neighbour load', '100 %, so its full power counts as interference']],
        parts: [{
          id: 'e',
          label: 'Power per resource element',
          unit: 'dBm',
          ans: pre,
          tol: 0.15
        }, {
          id: 's',
          label: 'Serving-cell RSRP',
          unit: 'dBm',
          ans: rs,
          tol: 0.4
        }, {
          id: 'i',
          label: 'Neighbour RSRP',
          unit: 'dBm',
          ans: ri,
          tol: 0.4
        }, {
          id: 'n',
          label: 'SINR',
          unit: 'dB',
          ans: sinr,
          tol: 0.6
        }],
        steps: ['Per-RE power = ' + ptx + ' - 10 log10(600) = ' + f2(pre, 2) + ' dBm', 'Serving path loss = 128.1 + 37.6 log10(' + f2(ds / 1000, 2) + ') = ' + f2(pl(ds), 2) + ' dB, so RSRP = ' + f2(pre, 2) + ' + 15 - 2 - ' + f2(pl(ds), 2) + ' = ' + f2(rs, 2) + ' dBm', 'Neighbour path loss = ' + f2(pl(di), 2) + ' dB, so its RSRP = ' + f2(ri, 2) + ' dBm', 'SINR = RSRP_s - 10 log10(10^(RSRP_n/10) + 10^(N/10)) = ' + f2(rs, 2) + ' - (' + f2(10 * lgx(Math.pow(10, ri / 10) + Math.pow(10, _N / 10)), 2) + ') = ' + f2(sinr, 2) + ' dB'],
        hint: 'RSRP is power per resource element, not the whole carrier. Add the interference and noise in linear units before taking the log.'
      };
    }
    if (kind === 'hole') {
      var type = pick(['cov', 'int']),
        _n4 = 10,
        s0 = pick([2, 3, 4, 5]),
        len = pick([3, 4]),
        _rows = [];
      for (var i = 0; i < _n4; i++) {
        var inH = i >= s0 && i < s0 + len;
        var _rs = void 0,
          sn = void 0;
        if (!inH) {
          _rs = -76 - Math.round(r() * 18);
          sn = 6 + Math.round(r() * 14);
        } else if (type === 'cov') {
          _rs = -108 - Math.round(r() * 9);
          sn = -3 + Math.round(r() * 4);
        } else {
          _rs = -90 - Math.round(r() * 8);
          sn = -5 + Math.round(r() * 3);
        }
        _rows.push([i + 1, (i * 0.1).toFixed(1), _rs, sn]);
      }
      var bad = _rows.filter(function (x) {
        return x[2] < -105 || x[3] < 0;
      });
      return {
        id: 'dt-hole',
        title: 'Find the problem segment in a drive-test log',
        story: 'A drive-test log of ten samples (100 m apart) is shown below. A sample is bad when RSRP is below -105 dBm or SINR is below 0 dB. Locate the problem segment and decide what is wrong with it.',
        given: [['Bad-sample rule', 'RSRP < -105 dBm or SINR < 0 dB']],
        table: {
          cols: ['Sample', 'Distance (km)', 'RSRP (dBm)', 'SINR (dB)'],
          rows: _rows
        },
        parts: [{
          id: 'a',
          label: 'Number of the first bad sample',
          unit: '',
          ans: bad[0][0],
          tol: 0.01,
          dp: 0
        }, {
          id: 'b',
          label: 'Number of bad samples',
          unit: '',
          ans: bad.length,
          tol: 0.01,
          dp: 0
        }, {
          id: 'c',
          label: 'Cause: enter 1 for weak coverage, 2 for interference',
          unit: '',
          ans: type === 'cov' ? 1 : 2,
          tol: 0.01,
          dp: 0
        }],
        steps: ['Scan the RSRP and SINR columns against the rule. The first sample that breaks it is number ' + bad[0][0] + '.', 'Samples ' + bad.map(function (x) {
          return x[0];
        }).join(', ') + ' are bad: ' + bad.length + ' in a row.', type === 'cov' ? 'RSRP in the segment is below -105 dBm (as low as ' + Math.min.apply(Math, _toConsumableArray(bad.map(function (x) {
          return x[2];
        }))) + ' dBm), so the wanted signal itself is too weak: a coverage hole. SINR is low only because the signal is weak.' : 'RSRP in the segment is still strong (above -105 dBm) but SINR is below 0 dB, so another cell is overpowering the serving signal: interference, not lack of coverage. Fixes target the dominant interferer (tilt, power, neighbour planning).'],
        hint: 'Compare each column to its own threshold. If RSRP is fine but SINR is poor, the signal is strong but something else is stronger.'
      };
    }
    var dtp = 0.2,
      m = pick([2, 3]),
      ttt = m * dtp,
      off = 3,
      n = 16,
      k0 = pick([6, 7, 8]),
      S = [],
      N = [];
    var diff = [];
    for (var _i14 = 0; _i14 < n; _i14++) {
      var v = -4 + r() * 3;
      if (_i14 === 2 || _i14 === 3) v = 3.6 + r() * 1.5;
      if (_i14 >= k0) v = 3.6 + r() * 3;
      diff.push(v);
    }
    for (var _i15 = 0; _i15 < n; _i15++) {
      var s = -88 - _i15 * 0.8 - r() * 0.6;
      S.push(+s.toFixed(1));
      N.push(+(s + diff[_i15]).toFixed(1));
    }
    var dd = S.map(function (s, i) {
      return +(N[i] - s).toFixed(1);
    });
    var ans = null,
      run = -1;
    for (var _i16 = 0; _i16 < n; _i16++) {
      if (dd[_i16] > off) {
        if (run < 0) run = _i16;
        if ((_i16 - run) * dtp >= ttt - 1e-9) {
          ans = run * dtp + ttt;
          break;
        }
      } else run = -1;
    }
    var rows = S.map(function (s, i) {
      return [(i * dtp).toFixed(1), s, N[i]];
    });
    return {
      id: 'dt-a3',
      title: 'When does the handover happen?',
      story: 'The serving cell and the strongest neighbour are logged every 0.2 s. Event A3 fires when the neighbour is stronger than the serving cell by more than the offset, and the handover is executed once that condition has held for the whole time-to-trigger.',
      given: [['A3 offset', off + ' dB (neighbour > serving + offset)'], ['Time-to-trigger', ttt.toFixed(1) + ' s'], ['Sample interval', '0.2 s'], ['Timer rule', 'The timer starts at the first true sample and resets whenever the condition fails']],
      table: {
        cols: ['Time (s)', 'Serving RSRP (dBm)', 'Neighbour RSRP (dBm)'],
        rows: rows
      },
      parts: [{
        id: 't',
        label: 'Time at which the handover is executed',
        unit: 's',
        ans: ans,
        tol: 0.05,
        dp: 1
      }],
      steps: ['Neighbour minus serving: ' + dd.map(function (v, i) {
        return (i * dtp).toFixed(1) + ' s: ' + v.toFixed(1);
      }).join('; '), 'The condition (> ' + off + ' dB) is first true around 0.4 s but fails again before ' + ttt.toFixed(1) + ' s have elapsed, so the timer resets: a false alarm that time-to-trigger is meant to filter out.', 'The next run of true samples starts at ' + (run * dtp).toFixed(1) + ' s and is still true ' + ttt.toFixed(1) + ' s later, so the handover is executed at ' + (run * dtp).toFixed(1) + ' + ' + ttt.toFixed(1) + ' = ' + (ans === null ? '-' : ans.toFixed(1)) + ' s'],
      hint: 'Compute neighbour minus serving for each row first, then look for the first unbroken run lasting at least the time-to-trigger.'
    };
  },
  fo: function fo(seed) {
    var r = LU.rng(seed * 11 + 1),
      pick = function pick(a) {
        return a[Math.floor(r() * a.length)];
      },
      F = LAB.fo,
      f2 = function f2(x) {
        var d = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : 1;
        return x.toFixed(d);
      };
    var fb = pick([['single-mode 1310 nm', 0.35, [8, 12, 16, 20]], ['single-mode 1550 nm', 0.22, [20, 30, 40, 60]], ['multimode 850 nm', 3.0, [0.1, 0.2, 0.3, 0.4]]]);
    var km = pick(fb[2]),
      nc = pick([2, 4, 6]),
      cl = pick([0.3, 0.5]),
      ns = pick([0, 2, 4, 8]),
      sN = pick([1, 1, 8, 16]),
      sIL = +F.splitIL(sN).toFixed(1);
    var smf = fb[0].startsWith('single'),
      tx = smf ? pick([-5, -3, 0]) : -5,
      sens = smf ? pick([-20, -24, -28]) : -12;
    var a = fb[1],
      loss = a * km + nc * cl + ns * 0.1 + sIL,
      prx = tx - loss,
      margin = prx - sens,
      fixed = nc * cl + ns * 0.1 + sIL,
      reach = Math.max(0, (tx - sens - 3 - fixed) / a);
    return {
      id: 'fo',
      title: 'Design an optical link between two facilities',
      story: 'Two network facilities ' + km + ' km apart are joined by ' + fb[0] + ' fiber' + (sN > 1 ? ' through a 1:' + sN + ' passive splitter' : '') + '. Find the loss, the received power and the margin, then the longest span that still keeps a 3 dB design margin.',
      given: [['Fiber attenuation', a + ' dB/km'], ['Length', km + ' km'], ['Connectors', nc + ' x ' + cl + ' dB'], ['Splices', ns + ' x 0.1 dB'], ['Splitter insertion loss', sN > 1 ? sIL + ' dB (1:' + sN + ')' : 'none'], ['Transmitter power', tx + ' dBm'], ['Receiver sensitivity', sens + ' dBm'], ['Design margin', '3 dB']],
      parts: [{
        id: 'l',
        label: 'Total link loss',
        unit: 'dB',
        ans: loss,
        tol: 0.2
      }, {
        id: 'p',
        label: 'Received power',
        unit: 'dBm',
        ans: prx,
        tol: 0.2
      }, {
        id: 'm',
        label: 'Power margin',
        unit: 'dB',
        ans: margin,
        tol: 0.2
      }, {
        id: 'x',
        label: 'Longest span with a 3 dB design margin',
        unit: 'km',
        ans: reach,
        tol: Math.max(0.25, reach * 0.02)
      }],
      steps: ['Fiber = ' + a + ' x ' + km + ' = ' + f2(a * km, 2) + ' dB; connectors = ' + nc + ' x ' + cl + ' = ' + f2(nc * cl, 2) + ' dB; splices = ' + ns + ' x 0.1 = ' + f2(ns * 0.1, 2) + ' dB; splitter = ' + sIL + ' dB', 'Total loss = ' + f2(loss, 2) + ' dB', 'P_rx = ' + tx + ' - ' + f2(loss, 2) + ' = ' + f2(prx, 2) + ' dBm; margin = ' + f2(prx, 2) + ' - (' + sens + ') = ' + f2(margin, 2) + ' dB' + (margin < 0 ? '. The link does not close.' : ''), 'Longest span: L = (P_tx - sensitivity - design margin - fixed losses) / attenuation = (' + tx + ' + ' + Math.abs(sens) + ' - 3 - ' + f2(fixed, 2) + ') / ' + a + ' = ' + f2((tx - sens - 3 - fixed) / a, 2) + ' km' + (tx - sens - 3 - fixed < 0 ? ', which is negative: the fixed losses alone use up the margin, so no length works and the answer is 0 km' : '')],
      hint: 'Convert everything to dB and add the losses. Fixed losses do not depend on length; only the fiber term does.'
    };
  },
  check: function check(ch, vals) {
    return ch.parts.map(function (p) {
      var v = parseFloat(vals[p.id]);
      return Number.isFinite(v) && p.ans !== null && Math.abs(v - p.ans) <= p.tol;
    });
  }
};
