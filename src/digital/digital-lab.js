// Module 17: digital communications lab
// Recovered from CommsLab v34 (main script lines 51559-54898).
import * as React from 'react';
import { NrFm, NrTf } from '../derivation/derivation-lab.js';
import { rvLog } from '../review/review-store.js';
import { Assump, Box, LTabs, Seg } from '../labs/lab-ui.js';
import { ScreenModels } from '../ui/model-info.js';
import { F_INPUT } from '../reference/formula-data.js';
import { Readout, Slider } from '../ui/primitives.js';
import { useEffect, useMemo, useRef, useState } from '../core/react-hooks.js';
import { _createForOfIteratorHelper, _defineProperty, _objectSpread, _slicedToArray, _toConsumableArray } from '../core/helpers.js';
import { erfc as engineErfc, qfunc, qinv, berAwgn } from '../engine/digital.js';
import { EngineeringError } from '../engine/quantity.js';
import { makeRng, gaussian, simulateBpskBer, bitsForErrors } from '../engine/statistics.js';

export var DG = {};
DG.TAU = 2 * Math.PI;
// The seeded generator, the Gaussian draw, the Monte Carlo BER and the bits-for-100-errors rule live in the engine (src/engine/statistics.js);
// these three keep the Digital Lab's own names and its habit of treating a missing or non-numeric seed as 1.
DG.rng = function (seed) {
  var s = +seed;
  return makeRng(Number.isFinite(s) ? s : 1);
};
DG.gauss = gaussian;
DG.bitsRand = function (n, R) {
  var b = [];
  for (var i = 0; i < n; i++) b.push(R() < 0.5 ? 0 : 1);
  return b;
};
DG.bitsOf = function (s) {
  return String(s).replace(/[^01]/g, '').split('').map(Number);
};
DG.str = function (b) {
  return b.join('');
};
// erfc, Q, its inverse and the bit error probabilities are src/engine/digital.js. The engine throws on input it cannot answer (NaN, a probability outside
// (0, 1), a negative Eb/N0); this lab shows NaN for those, as it always has, so each wrapper turns that into NaN.
var dgSafe = function dgSafe(f) {
  try {
    return f();
  } catch (e) {
    if (e instanceof EngineeringError) return NaN;
    throw e;
  }
};
DG.erfc = function (x) {
  return dgSafe(function () {
    return engineErfc(x);
  });
};
DG.Q = function (x) {
  return dgSafe(function () {
    return qfunc(x);
  });
};
DG.Qinv = function (p) {
  return dgSafe(function () {
    return qinv(p);
  });
};
DG.db = function (x) {
  return 10 * Math.log10(x);
};
DG.fromDb = function (x) {
  return Math.pow(10, x / 10);
};
DG.sinc = function (x) {
  return x === 0 ? 1 : Math.sin(Math.PI * x) / (Math.PI * x);
};
DG.rc = function (t, a) {
  if (a === 0) return DG.sinc(t);
  var d = 1 - 4 * a * a * t * t;
  if (Math.abs(d) < 1e-9) return Math.PI / 4 * DG.sinc(1 / (2 * a));
  return DG.sinc(t) * Math.cos(Math.PI * a * t) / d;
};
DG.rcSpec = function (f, a) {
  var x = Math.abs(f),
    f1 = (1 - a) / 2,
    f2 = (1 + a) / 2;
  if (x <= f1) return 1;
  if (x >= f2) return 0;
  return 0.5 * (1 + Math.cos(Math.PI / a * (x - f1)));
};
DG.rcBw = function (rs, a) {
  return (1 + a) * rs / 2;
};
DG.eyeOpen = function (tau, a, N) {
  N = N || 80;
  var s = 0;
  for (var k = -N; k <= N; k++) {
    if (k !== 0) s += Math.abs(DG.rc(tau - k, a));
  }
  return DG.rc(tau, a) - s;
};
DG.isiTaps = function (tau, a, N) {
  var o = [];
  for (var k = -N; k <= N; k++) if (k !== 0) o.push({
    k: k,
    h: DG.rc(tau - k, a)
  });
  o.sort(function (p, q) {
    return Math.abs(q.h) - Math.abs(p.h);
  });
  return o;
};
DG.eyeTraces = function (a, R, nTr, osr, span) {
  span = span || 12;
  var out = [];
  for (var n = 0; n < nTr; n++) {
    var sym = [];
    for (var k = -span; k <= span + 2; k++) sym.push(R() < 0.5 ? -1 : 1);
    var tr = [];
    for (var i = 0; i <= 2 * osr; i++) {
      var t = -1 + i / osr;
      var y = 0;
      for (var _k10 = -span; _k10 <= span + 2; _k10++) y += sym[_k10 + span] * DG.rc(t - _k10, a);
      tr.push(y);
    }
    out.push(tr);
  }
  return out;
};
DG.berIsi = function (gamma, tau, a, m) {
  m = m || 5;
  var taps = [];
  for (var k = -m; k <= m; k++) if (k !== 0) taps.push(DG.rc(tau - k, a));
  var h0 = DG.rc(tau, a),
    n = taps.length;
  var acc = 0;
  for (var mask = 0; mask < 1 << n; mask++) {
    var y = h0;
    for (var i = 0; i < n; i++) y += (mask >> i & 1 ? 1 : -1) * taps[i];
    acc += DG.Q(Math.sqrt(2 * gamma) * y);
  }
  return acc / (1 << n);
};
DG.LINE_KINDS = ['nrz', 'pnrz', 'nrzi', 'urz', 'prz', 'ami', 'manchester', 'hdb3', 'b8zs'];
DG.amiPulses = function (bits, sub) {
  var out = [];
  var last = -1,
    marks = 0,
    zeros = 0;
  for (var i = 0; i < bits.length; i++) {
    if (bits[i] === 1) {
      var p = -last;
      out.push(p);
      last = p;
      marks++;
      zeros = 0;
      continue;
    }
    out.push(0);
    zeros++;
    if (sub === 'hdb3' && zeros === 4) {
      var n = out.length;
      if (marks % 2 === 0) {
        var B = -last;
        out[n - 4] = B;
        out[n - 1] = B;
        last = B;
      } else {
        out[n - 1] = last;
      }
      marks = 0;
      zeros = 0;
    } else if (sub === 'b8zs' && zeros === 8) {
      var _n5 = out.length,
        V = last;
      out[_n5 - 5] = V;
      out[_n5 - 4] = -V;
      out[_n5 - 2] = -V;
      out[_n5 - 1] = V;
      last = V;
      marks = 0;
      zeros = 0;
    }
  }
  return out;
};
DG.line = function (bits, kind, opt) {
  opt = opt || {};
  var lv = [];
  if (kind === 'ami' || kind === 'hdb3' || kind === 'b8zs') {
    DG.amiPulses(bits, kind === 'ami' ? null : kind).forEach(function (p) {
      return lv.push(p, 0);
    });
    return lv;
  }
  var level = -1;
  var _iterator12 = _createForOfIteratorHelper(bits),
    _step12;
  try {
    for (_iterator12.s(); !(_step12 = _iterator12.n()).done;) {
      var b = _step12.value;
      if (kind === 'nrz') lv.push(b, b);else if (kind === 'pnrz') {
        var v = b ? 1 : -1;
        lv.push(v, v);
      } else if (kind === 'nrzi') {
        if (b) level = -level;
        lv.push(level, level);
      } else if (kind === 'urz') lv.push(b, 0);else if (kind === 'prz') lv.push(b ? 1 : -1, 0);else if (kind === 'manchester') {
        var rising = opt.conv === 'ieee' ? b === 1 : b === 0;
        if (rising) lv.push(-1, 1);else lv.push(1, -1);
      }
    }
  } catch (err) {
    _iterator12.e(err);
  } finally {
    _iterator12.f();
  }
  return lv;
};
DG.unline = function (lv, kind, opt) {
  opt = opt || {};
  var n = lv.length / 2,
    b = [];
  if (kind === 'ami' || kind === 'hdb3' || kind === 'b8zs') {
    var r = [];
    for (var i = 0; i < n; i++) r.push(lv[2 * i]);
    var out = r.slice();
    var last = -1;
    for (var _i27 = 0; _i27 < n; _i27++) {
      if (r[_i27] === 0) continue;
      if (kind === 'hdb3' && last !== 0 && r[_i27] === last) {
        for (var j = Math.max(0, _i27 - 3); j <= _i27; j++) out[j] = 0;
      } else if (kind === 'b8zs' && last !== 0 && r[_i27] === last) {
        for (var _j8 = Math.max(0, _i27 - 3); _j8 <= Math.min(n - 1, _i27 + 4); _j8++) out[_j8] = 0;
        _i27 = Math.min(n - 1, _i27 + 4);
        last = r[_i27];
        continue;
      }
      last = r[_i27];
    }
    return out.map(function (x) {
      return x !== 0 ? 1 : 0;
    });
  }
  var level = -1;
  for (var _i28 = 0; _i28 < n; _i28++) {
    var a = lv[2 * _i28],
      c = lv[2 * _i28 + 1];
    if (kind === 'nrz') b.push(a > 0 ? 1 : 0);else if (kind === 'pnrz') b.push(a > 0 ? 1 : 0);else if (kind === 'nrzi') {
      b.push(a !== level ? 1 : 0);
      level = a;
    } else if (kind === 'urz' || kind === 'prz') b.push(a > 0 ? 1 : 0);else if (kind === 'manchester') {
      var rising = c > a;
      b.push(opt.conv === 'ieee' ? rising ? 1 : 0 : rising ? 0 : 1);
    }
  }
  return b;
};
DG.dcSum = function (lv) {
  var s = 0,
    mx = 0,
    mn = 0;
  var _iterator13 = _createForOfIteratorHelper(lv),
    _step13;
  try {
    for (_iterator13.s(); !(_step13 = _iterator13.n()).done;) {
      var v = _step13.value;
      s += v / 2;
      if (s > mx) mx = s;
      if (s < mn) mn = s;
    }
  } catch (err) {
    _iterator13.e(err);
  } finally {
    _iterator13.f();
  }
  return {
    end: s,
    max: mx,
    min: mn
  };
};
DG.maxZeroRun = function (bits) {
  var m = 0,
    c = 0;
  var _iterator14 = _createForOfIteratorHelper(bits),
    _step14;
  try {
    for (_iterator14.s(); !(_step14 = _iterator14.n()).done;) {
      var x = _step14.value;
      if (x === 0) {
        c++;
        if (c > m) m = c;
      } else c = 0;
    }
  } catch (err) {
    _iterator14.e(err);
  } finally {
    _iterator14.f();
  }
  return m;
};
DG.psdTheory = function (kind, f) {
  var s = function s(x) {
      return DG.sinc(x);
    },
    pi = Math.PI;
  if (kind === 'pnrz' || kind === 'nrzi') return s(f) * s(f);
  if (kind === 'prz') return 0.25 * s(f / 2) * s(f / 2);
  if (kind === 'manchester') return s(f / 2) * s(f / 2) * Math.pow(Math.sin(pi * f / 2), 2);
  if (kind === 'ami' || kind === 'hdb3' || kind === 'b8zs') return 0.25 * s(f / 2) * s(f / 2) * Math.pow(Math.sin(pi * f), 2);
  return NaN;
};
DG.firstNull = function (kind) {
  var prev = DG.psdTheory(kind, 0.001);
  for (var f = 0.002; f < 4; f += 0.0005) {
    var v = DG.psdTheory(kind, f);
    if (v < 1e-6 && prev >= v && f > 0.01) {
      var _g5 = function _g5(x) {
        return Math.pow(DG.psdTheory(kind, x), 0.25);
      };
      var lo = f - 0.12,
        hi = f + 0.12;
      for (var i = 0; i < 80; i++) {
        var m1 = lo + (hi - lo) / 3,
          m2 = hi - (hi - lo) / 3;
        if (_g5(m1) < _g5(m2)) hi = m2;else lo = m1;
      }
      return Math.round((lo + hi) / 2 * 1000) / 1000;
    }
    prev = v;
  }
  return NaN;
};
DG.fft = function (re, im) {
  var n = re.length;
  for (var i = 1, j = 0; i < n; i++) {
    var bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) {
      var t = re[i];
      re[i] = re[j];
      re[j] = t;
      t = im[i];
      im[i] = im[j];
      im[j] = t;
    }
  }
  for (var len = 2; len <= n; len <<= 1) {
    var ang = -DG.TAU / len,
      wr = Math.cos(ang),
      wi = Math.sin(ang);
    for (var _i29 = 0; _i29 < n; _i29 += len) {
      var cr = 1,
        ci = 0;
      for (var k = 0; k < len / 2; k++) {
        var a = _i29 + k,
          b = _i29 + k + len / 2,
          tr = re[b] * cr - im[b] * ci,
          ti = re[b] * ci + im[b] * cr;
        re[b] = re[a] - tr;
        im[b] = im[a] - ti;
        re[a] += tr;
        im[a] += ti;
        var _t = cr * wr - ci * wi;
        ci = cr * wi + ci * wr;
        cr = _t;
      }
    }
  }
};
DG.psdEstimate = function (kind, opt) {
  opt = opt || {};
  var osr = opt.osr || 8,
    seg = opt.seg || 256,
    nseg = opt.nseg || 300,
    R = DG.rng(opt.seed || 7),
    opts = {
      conv: opt.conv
    };
  var nfft = seg * osr,
    w = [];
  var w2 = 0;
  for (var i = 0; i < nfft; i++) {
    var x = 0.5 * (1 - Math.cos(DG.TAU * i / (nfft - 1)));
    w.push(x);
    w2 += x * x;
  }
  var S = new Array(nfft / 2).fill(0),
    dt = 1 / osr;
  for (var s = 0; s < nseg; s++) {
    var bits = DG.bitsRand(seg + 8, R),
      lv = DG.line(bits, kind, opts),
      _x18 = new Array(nfft);
    for (var _i30 = 0; _i30 < nfft; _i30++) {
      var h = Math.floor(_i30 / (osr / 2));
      _x18[_i30] = lv[h + 8] * w[_i30];
    }
    var re = _x18,
      im = new Array(nfft).fill(0);
    DG.fft(re, im);
    for (var k = 0; k < nfft / 2; k++) S[k] += (re[k] * re[k] + im[k] * im[k]) * dt / w2;
  }
  return {
    f: S.map(function (_, k) {
      return k / (nfft * dt);
    }),
    S: S.map(function (v) {
      return v / nseg;
    })
  };
};
DG.quant = function (x, n, vmax) {
  var L = Math.pow(2, n),
    d = 2 * vmax / L;
  var i = Math.floor((x + vmax) / d);
  if (i < 0) i = 0;
  if (i > L - 1) i = L - 1;
  return {
    idx: i,
    val: -vmax + (i + 0.5) * d
  };
};
DG.mu = function (x, mu) {
  var s = x < 0 ? -1 : 1;
  return s * Math.log(1 + mu * Math.abs(x)) / Math.log(1 + mu);
};
DG.muInv = function (y, mu) {
  var s = y < 0 ? -1 : 1;
  return s * (Math.pow(1 + mu, Math.abs(y)) - 1) / mu;
};
DG.sqnrSine = function (n, ampFrac, opt) {
  opt = opt || {};
  var N = opt.N || 40000,
    mu = opt.mu || 0,
    fr = opt.fr || (3 - Math.sqrt(5)) / 2;
  var ps = 0,
    pe = 0;
  for (var i = 0; i < N; i++) {
    var x = ampFrac * Math.sin(DG.TAU * fr * i + 0.3);
    var y = void 0;
    if (mu > 0) y = DG.muInv(DG.quant(DG.mu(x, mu), n, 1).val, mu);else y = DG.quant(x, n, 1).val;
    ps += x * x;
    pe += (x - y) * (x - y);
  }
  return DG.db(ps / pe);
};
DG.sqnrTheory = function (n, ampFrac) {
  return 6.02 * n + 1.76 + 20 * Math.log10(ampFrac);
};
DG.tdm = function (channels, bits, framing, fs) {
  var frame = channels * bits + framing;
  return {
    frame: frame,
    rate: frame * fs,
    period: 1 / fs
  };
};
DG.ham74 = {
  enc: function enc(d) {
    var c = [0, 0, 0, 0, 0, 0, 0];
    c[2] = d[0];
    c[4] = d[1];
    c[5] = d[2];
    c[6] = d[3];
    for (var _i31 = 0, _arr = [1, 2, 4]; _i31 < _arr.length; _i31++) {
      var p = _arr[_i31];
      var s = 0;
      for (var pos = 1; pos <= 7; pos++) if (pos & p && pos !== p) s ^= c[pos - 1];
      c[p - 1] = s;
    }
    return c;
  },
  syn: function syn(r) {
    var s = 0;
    for (var _i32 = 0, _arr2 = [1, 2, 4]; _i32 < _arr2.length; _i32++) {
      var p = _arr2[_i32];
      var x = 0;
      for (var pos = 1; pos <= 7; pos++) if (pos & p) x ^= r[pos - 1];
      if (x) s |= p;
    }
    return s;
  },
  dec: function dec(r) {
    var c = r.slice(),
      s = DG.ham74.syn(r);
    if (s) c[s - 1] ^= 1;
    return {
      word: c,
      data: [c[2], c[4], c[5], c[6]],
      syndrome: s
    };
  }
};
DG.ham84 = {
  enc: function enc(d) {
    var c = DG.ham74.enc(d);
    c.push(c.reduce(function (a, b) {
      return a ^ b;
    }, 0));
    return c;
  },
  dec: function dec(r) {
    var r7 = r.slice(0, 7),
      s = DG.ham74.syn(r7),
      par = r.reduce(function (a, b) {
        return a ^ b;
      }, 0);
    if (s === 0 && par === 0) return {
      status: 'ok',
      data: [r[2], r[4], r[5], r[6]],
      syndrome: 0
    };
    if (par === 1) {
      var c = r7.slice();
      if (s) c[s - 1] ^= 1;
      return {
        status: 'corrected',
        data: [c[2], c[4], c[5], c[6]],
        syndrome: s,
        pos: s || 8
      };
    }
    return {
      status: 'double error detected',
      data: null,
      syndrome: s
    };
  }
};
DG.ham74Ber = function (p) {
  var eb = 0,
    pw = 0;
  for (var m = 0; m < 128; m++) {
    var _e4 = [];
    var w = 0;
    for (var i = 0; i < 7; i++) {
      var x = m >> i & 1;
      _e4.push(x);
      w += x;
    }
    var pr = Math.pow(p, w) * Math.pow(1 - p, 7 - w),
      d = DG.ham74.dec(_e4).data;
    var bad = d[0] + d[1] + d[2] + d[3];
    eb += pr * bad;
    if (bad) pw += pr;
  }
  return {
    ber: eb / 4,
    blockErr: pw
  };
};
DG.hamCodedBer = function (gamma) {
  return DG.ham74Ber(DG.Q(Math.sqrt(2 * (4 / 7) * gamma))).ber;
};
DG.uncodedBer = function (gamma) {
  return DG.Q(Math.sqrt(2 * gamma));
};
DG.MODS = [['bpsk', 'BPSK or QPSK, coherent'], ['bfsk', 'Binary FSK, coherent'], ['dpsk', 'DPSK'], ['nfsk', 'Binary FSK, non-coherent'], ['psk8', '8-PSK (approximate)'], ['qam16', '16-QAM (approximate)']];
// Eb/N0 g is a linear ratio. 8-PSK and 16-QAM are the high-SNR nearest-neighbour approximations (engine berAwgn 'mpsk', 'mqam'), shown here capped at 1/2 since an error
// probability cannot exceed it for two equiprobable outcomes; the engine returns them uncapped.
DG.BER_ENGINE = {
  bpsk: ['bpsk'],
  bfsk: ['bfsk-coherent'],
  dpsk: ['dpsk'],
  nfsk: ['bfsk-noncoherent'],
  psk8: ['mpsk', 8],
  qam16: ['mqam', 16]
};
DG.berTheory = function (kind, g) {
  var e = DG.BER_ENGINE[kind];
  if (!e) return NaN;
  var p = dgSafe(function () {
    return berAwgn(e[0], g, {
      M: e[1]
    });
  });
  return kind === 'psk8' || kind === 'qam16' ? Math.min(0.5, p) : p;
};
DG.gammaFor = function (kind, pb) {
  var lo = -10,
    hi = 40;
  if (!(pb > 0 && pb < 0.5)) return NaN;
  if (DG.berTheory(kind, DG.fromDb(hi)) > pb) return NaN;
  for (var i = 0; i < 200; i++) {
    var m = (lo + hi) / 2;
    if (DG.berTheory(kind, DG.fromDb(m)) > pb) lo = m;else hi = m;
  }
  return DG.fromDb((lo + hi) / 2);
};
DG.ebn0FromCn = function (cnDb, bwHz, bitRate) {
  return cnDb + 10 * Math.log10(bwHz / bitRate);
};
DG.cnFromEbn0 = function (ebDb, bwHz, bitRate) {
  return ebDb - 10 * Math.log10(bwHz / bitRate);
};
DG.mcBpsk = function (gamma, n, seed) {
  var r = simulateBpskBer({
    gamma: gamma,
    bits: n,
    seed: seed || 1
  });
  return {
    errors: r.errors,
    n: r.bits,
    ber: r.ber,
    lo: r.wilson.lower,
    hi: r.wilson.upper,
    exactLo: r.exact.lower,
    exactHi: r.exact.upper,
    seed: r.seed
  };
};
DG.bitsFor = function (ber) {
  return ber > 0 && ber <= 1 ? bitsForErrors(ber) : Math.ceil(100 / ber);
};
export var DGP = {};
DGP.TYPES = [['ber', 'Bit-error probability'], ['req', 'Eb/N0 needed'], ['link', 'C/N and Eb/N0'], ['nyq', 'Nyquist bandwidth'], ['pcm', 'PCM'], ['line', 'Line codes'], ['ham', 'Hamming code'], ['cmp', 'Compression ratio'], ['bf', 'Brute-force key search'], ['frag', 'IP fragmentation']];
DGP.pick = function (R, a) {
  return a[Math.floor(R() * a.length)];
};
export var dgpSup = function dgpSup(s) {
  return String(s).replace(/-/g, '⁻').replace(/\d/g, function (d) {
    return '⁰¹²³⁴⁵⁶⁷⁸⁹'[d];
  });
};
DGP.sci = function (x) {
  var p = x.toExponential(2).split('e');
  return p[0] + ' × 10' + dgpSup(+p[1]);
};
DGP.fix = function (x, d) {
  var s = (+x.toFixed(d)).toString();
  return s === '-0' ? '0' : s.replace('-', '−');
};
DGP.pulseStr = function (p) {
  return p.map(function (x) {
    return x > 0 ? '+' : x < 0 ? '-' : '0';
  }).join('');
};
DGP.manStr = function (bits) {
  return DG.line(bits, 'manchester', {
    conv: 'ieee'
  }).map(function (x) {
    return x > 0 ? 'H' : 'L';
  }).join('');
};
export var dgpBits = function dgpBits(s) {
  return s.split('').map(Number);
};
DGP.MODNAME = {
  bpsk: 'coherent BPSK',
  dpsk: 'DPSK',
  bfsk: 'coherent binary FSK',
  nfsk: 'non-coherent binary FSK'
};
DGP.make = function (type, R) {
  R = R || Math.random;
  var pick = function pick(a) {
      return DGP.pick(R, a);
    },
    F = DGP.fix,
    S = DGP.sci;
  var P = {
    type: type,
    text: '',
    fields: [],
    steps: []
  };
  if (type === 'ber') {
    var m = pick(['bpsk', 'dpsk', 'bfsk', 'nfsk']);
    var gDb, pb;
    do {
      gDb = pick([3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
      pb = DG.berTheory(m, DG.fromDb(gDb));
    } while (!(pb > 1e-8 && pb < 0.2));
    var _g6 = DG.fromDb(gDb);
    P.meta = {
      m: m,
      gDb: gDb
    };
    P.text = 'A ' + DGP.MODNAME[m] + ' receiver works in additive white Gaussian noise with ideal timing and carrier recovery. The energy per bit to noise density ratio is Eb/N0 = ' + gDb + ' dB. Find the bit-error probability P_b (type it as 1.2e-4 or 1.2 x 10^-4; the answer is checked to within about 12 %).';
    P.fields = [{
      id: 'p',
      label: 'P_b',
      ans: pb,
      kind: 'num',
      log: true,
      abs: 0.05
    }];
    P.steps = ['γ = Eb/N0 = 10^(' + gDb + '/10) = ' + F(_g6, 3)];
    if (m === 'bpsk') P.steps.push('P_b = Q(√(2γ)) = Q(' + F(Math.sqrt(2 * _g6), 3) + ') = ' + S(pb));
    if (m === 'bfsk') P.steps.push('P_b = Q(√γ) = Q(' + F(Math.sqrt(_g6), 3) + ') = ' + S(pb));
    if (m === 'dpsk') P.steps.push('P_b = ½·e^(−γ) = ½·e^(−' + F(_g6, 3) + ') = ' + S(pb));
    if (m === 'nfsk') P.steps.push('P_b = ½·e^(−γ/2) = ½·e^(−' + F(_g6 / 2, 3) + ') = ' + S(pb));
  } else if (type === 'req') {
    var _m7 = pick(['bpsk', 'dpsk', 'bfsk', 'nfsk']),
      _e5 = pick([3, 4, 5, 6, 7]),
      _pb = Math.pow(10, -_e5),
      gd = DG.db(DG.gammaFor(_m7, _pb));
    P.meta = {
      m: _m7,
      e: _e5
    };
    P.text = 'What Eb/N0, in dB, does ' + DGP.MODNAME[_m7] + ' need in white Gaussian noise to reach P_b = 10' + dgpSup(-_e5) + '? (Ideal receiver; answer to about 0.15 dB.)';
    P.fields = [{
      id: 'g',
      label: 'Eb/N0',
      unit: 'dB',
      ans: gd,
      kind: 'num',
      abs: 0.15
    }];
    var x = DG.Qinv(_pb);
    if (_m7 === 'bpsk') P.steps = ['P_b = Q(√(2γ)) = 10' + dgpSup(-_e5) + ', so √(2γ) = Q⁻¹ = ' + F(x, 3), 'γ = ' + F(x, 3) + '²/2 = ' + F(x * x / 2, 3), 'Eb/N0 = 10·log₁₀(' + F(x * x / 2, 3) + ') = ' + F(gd, 2) + ' dB'];
    if (_m7 === 'bfsk') P.steps = ['P_b = Q(√γ) = 10' + dgpSup(-_e5) + ', so √γ = Q⁻¹ = ' + F(x, 3), 'γ = ' + F(x * x, 3), 'Eb/N0 = 10·log₁₀(' + F(x * x, 3) + ') = ' + F(gd, 2) + ' dB'];
    if (_m7 === 'dpsk') P.steps = ['P_b = ½·e^(−γ) = 10' + dgpSup(-_e5) + ', so γ = −ln(2×10' + dgpSup(-_e5) + ') = ' + F(-Math.log(2 * _pb), 3), 'Eb/N0 = ' + F(gd, 2) + ' dB'];
    if (_m7 === 'nfsk') P.steps = ['P_b = ½·e^(−γ/2) = 10' + dgpSup(-_e5) + ', so γ = −2·ln(2×10' + dgpSup(-_e5) + ') = ' + F(-2 * Math.log(2 * _pb), 3), 'Eb/N0 = ' + F(gd, 2) + ' dB'];
  } else if (type === 'link') {
    var fb = pick([9.6, 19.2, 64, 128, 256, 1024, 2048]),
      B = pick([8, 16, 30, 100, 200, 500, 1000, 2000, 4000]),
      v = pick(['cn', 'eb']);
    var eb = pick([6, 7, 8, 9, 10, 11, 12]),
      cn = pick([2, 4, 6, 8, 10, 12, 14]);
    P.meta = {
      v: v,
      fb: fb,
      B: B,
      eb: eb,
      cn: cn
    };
    if (v === 'cn') {
      var a = DG.cnFromEbn0(eb, B * 1e3, fb * 1e3);
      P.text = 'A digital link carries fb = ' + fb + ' kbit/s in a noise bandwidth B = ' + B + ' kHz. The receiver needs Eb/N0 = ' + eb + ' dB. What carrier-to-noise ratio C/N, in dB, is needed in that bandwidth?';
      P.fields = [{
        id: 'c',
        label: 'C/N',
        unit: 'dB',
        ans: a,
        kind: 'num',
        abs: 0.1
      }];
      P.steps = ['Eb/N0 = (C/N)·(B/fb), so C/N = Eb/N0 − 10·log₁₀(B/fb)', '10·log₁₀(' + B + '/' + fb + ') = ' + F(10 * Math.log10(B / fb), 2) + ' dB', 'C/N = ' + eb + ' − (' + F(10 * Math.log10(B / fb), 2) + ') = ' + F(a, 2) + ' dB'];
    } else {
      var _a3 = DG.ebn0FromCn(cn, B * 1e3, fb * 1e3);
      P.text = 'A digital link carries fb = ' + fb + ' kbit/s in a noise bandwidth B = ' + B + ' kHz. The carrier-to-noise ratio in that bandwidth is C/N = ' + cn + ' dB. What is Eb/N0, in dB?';
      P.fields = [{
        id: 'e',
        label: 'Eb/N0',
        unit: 'dB',
        ans: _a3,
        kind: 'num',
        abs: 0.1
      }];
      P.steps = ['Eb/N0 = (C/N)·(B/fb), so in dB: Eb/N0 = C/N + 10·log₁₀(B/fb)', '10·log₁₀(' + B + '/' + fb + ') = ' + F(10 * Math.log10(B / fb), 2) + ' dB', 'Eb/N0 = ' + cn + ' + (' + F(10 * Math.log10(B / fb), 2) + ') = ' + F(_a3, 2) + ' dB'];
    }
  } else if (type === 'nyq') {
    var _v4 = pick(['B', 'Rs', 'M']),
      al = pick([0, 0.15, 0.25, 0.35, 0.5, 1]);
    P.meta = {
      v: _v4,
      al: al
    };
    if (_v4 === 'B') {
      var rs = pick([1200, 2400, 4800, 9600, 19200, 56000, 64000, 1000000]),
        b = (1 + al) * rs / 2;
      P.meta.rs = rs;
      P.text = 'Baseband symbols are sent at Rs = ' + rs + ' symbols/s through a raised-cosine filter with roll-off α = ' + al + '. What is the bandwidth B, in Hz, that the signal occupies?';
      P.fields = [{
        id: 'b',
        label: 'B',
        unit: 'Hz',
        ans: b,
        kind: 'num',
        rel: 0.01
      }];
      P.steps = ['B = (1 + α)·Rs/2 = (1 + ' + al + ')·' + rs + '/2 = ' + F(b, 1) + ' Hz'];
    } else if (_v4 === 'Rs') {
      var bw = pick([3000, 3400, 4000, 6000, 10000, 20000, 100000]),
        _rs2 = 2 * bw / (1 + al);
      P.meta.bw = bw;
      P.text = 'A baseband channel passes frequencies up to B = ' + bw + ' Hz. With a raised-cosine filter of roll-off α = ' + al + ', what is the highest symbol rate Rs, in symbols/s, that can be sent with no intersymbol interference?';
      P.fields = [{
        id: 'r',
        label: 'Rs',
        unit: 'symbols/s',
        ans: _rs2,
        kind: 'num',
        rel: 0.01
      }];
      P.steps = ['B = (1 + α)·Rs/2, so Rs = 2B/(1 + α) = 2×' + bw + '/(1 + ' + al + ') = ' + F(_rs2, 1) + ' symbols/s'];
    } else {
      var _M = pick([2, 4, 8, 16]),
        _fb = pick([9600, 19200, 64000, 128000, 1544000]),
        n = Math.log2(_M),
        _rs3 = _fb / n,
        _b2 = (1 + al) * _rs3 / 2;
      P.meta.M = _M;
      P.meta.fb = _fb;
      P.text = 'A baseband signal carries fb = ' + _fb + ' bit/s using ' + _M + ' amplitude levels (each symbol carries log₂' + _M + ' = ' + n + ' bits) and a raised-cosine filter with roll-off α = ' + al + '. What bandwidth B, in Hz, does it occupy?';
      P.fields = [{
        id: 'b',
        label: 'B',
        unit: 'Hz',
        ans: _b2,
        kind: 'num',
        rel: 0.01
      }];
      P.steps = ['Rs = fb/log₂M = ' + _fb + '/' + n + ' = ' + F(_rs3, 1) + ' symbols/s', 'B = (1 + α)·Rs/2 = (1 + ' + al + ')×' + F(_rs3, 1) + '/2 = ' + F(_b2, 1) + ' Hz'];
    }
  } else if (type === 'pcm') {
    var _v5 = pick(['sqnr', 'bits', 'rate']);
    P.meta = {
      v: _v5
    };
    if (_v5 === 'sqnr') {
      var _n6 = pick([6, 7, 8, 10, 12, 14, 16]),
        dbfs = pick([0, 3, 6, 10, 20, 30]),
        _a4 = 6.02 * _n6 + 1.76 - dbfs;
      P.meta.n = _n6;
      P.meta.dbfs = dbfs;
      P.text = 'A uniform (linear) PCM quantiser has n = ' + _n6 + ' bits per sample. A sine-wave input has a peak amplitude ' + (dbfs === 0 ? 'equal to the full-scale limit of the quantiser' : dbfs + ' dB below the full-scale limit') + '. Find the signal-to-quantisation-noise ratio, in dB, using SQNR = 6.02n + 1.76 + 20·log₁₀(A/Vmax).';
      P.fields = [{
        id: 's',
        label: 'SQNR',
        unit: 'dB',
        ans: _a4,
        kind: 'num',
        abs: 0.15
      }];
      P.steps = ['20·log₁₀(A/Vmax) = ' + (dbfs === 0 ? '0' : '−' + dbfs) + ' dB', 'SQNR = 6.02×' + _n6 + ' + 1.76 − ' + dbfs + ' = ' + F(_a4, 2) + ' dB'];
    } else if (_v5 === 'bits') {
      var t = pick([40, 48, 50, 56, 60, 66, 72, 78, 84, 90]),
        _n7 = Math.ceil((t - 1.76) / 6.02 - 1e-9);
      P.meta.t = t;
      P.text = 'A full-scale sine wave must be digitised by a uniform PCM quantiser with an SQNR of at least ' + t + ' dB. What is the smallest whole number of bits per sample n? (Use SQNR = 6.02n + 1.76 dB.)';
      P.fields = [{
        id: 'n',
        label: 'n',
        unit: 'bits',
        ans: _n7,
        kind: 'num',
        abs: 0.5
      }];
      P.steps = ['6.02n + 1.76 ≥ ' + t + ' gives n ≥ (' + t + ' − 1.76)/6.02 = ' + F((t - 1.76) / 6.02, 3), 'The smallest whole number is n = ' + _n7 + ' bits (SQNR = ' + F(6.02 * _n7 + 1.76, 2) + ' dB)'];
    } else {
      var ch = pick([4, 12, 24, 30, 32, 48]),
        _n8 = pick([7, 8, 8, 8, 10]),
        fs = pick([8000, 8000, 8000, 16000]),
        _fr2 = pick([0, 1, 1]),
        rate = (ch * _n8 + _fr2) * fs;
      Object.assign(P.meta, {
        ch: ch,
        n: _n8,
        fs: fs,
        fr: _fr2
      });
      P.text = 'A time-division multiplexer sends ' + ch + ' PCM channels, each sampled at fs = ' + fs + ' samples/s with ' + _n8 + ' bits per sample' + (_fr2 ? ', and adds ' + _fr2 + ' framing bit to each frame' : ', with no framing bits') + '. What is the line bit rate, in bit/s?';
      P.fields = [{
        id: 'r',
        label: 'Line rate',
        unit: 'bit/s',
        ans: rate,
        kind: 'num',
        rel: 0.001
      }];
      P.steps = ['One frame holds one sample from every channel: ' + ch + ' × ' + _n8 + (_fr2 ? ' + ' + _fr2 : '') + ' = ' + (ch * _n8 + _fr2) + ' bits', 'Frames repeat at the sampling rate: ' + (ch * _n8 + _fr2) + ' × ' + fs + ' = ' + rate + ' bit/s'];
    }
  } else if (type === 'line') {
    var code = pick(['ami', 'hdb3', 'b8zs', 'man']);
    var bits;
    if (code === 'ami' || code === 'man') {
      do {
        bits = DG.bitsRand(10, R);
      } while (bits.reduce(function (a, b) {
        return a + b;
      }, 0) < 4 || bits.reduce(function (a, b) {
        return a + b;
      }, 0) > 7);
    } else if (code === 'hdb3') {
      var _a5 = DG.bitsRand(pick([1, 2, 3]), R),
        _b3 = DG.bitsRand(pick([1, 2, 3]), R);
      bits = [1].concat(_a5, [0, 0, 0, 0], [1], _b3, [0, 0, 0, 0], [1, 1, 0, 1]);
    } else {
      var _a6 = DG.bitsRand(pick([2, 3, 4]), R);
      bits = [1].concat(_a6, Array(8).fill(0), [1], DG.bitsRand(pick([2, 3]), R));
    }
    var bs = DG.str(bits);
    P.meta = {
      code: code,
      bits: bits
    };
    if (code === 'man') {
      var ans = DGP.manStr(bits);
      P.text = 'Encode the bits ' + bs + ' in Manchester code, IEEE 802.3 convention (a 1 is a low-to-high transition in the middle of the bit, a 0 is high-to-low). Write the level of each half-bit as H or L, two letters per bit, so the answer has ' + 2 * bits.length + ' letters.';
      P.fields = [{
        id: 's',
        label: 'Half-bit levels',
        ans: ans,
        kind: 'str'
      }];
      P.steps = bits.map(function (x) {
        return x + ' → ' + (x ? 'LH' : 'HL');
      }).concat(['Answer: ' + ans]);
    } else {
      var p = DG.amiPulses(bits, code === 'ami' ? null : code),
        _ans = DGP.pulseStr(p),
        plain = DGP.pulseStr(DG.amiPulses(bits, null));
      var nm = {
        ami: 'alternate mark inversion (AMI)',
        hdb3: 'HDB3',
        b8zs: 'B8ZS'
      }[code];
      P.text = 'Encode the bits ' + bs + ' in ' + nm + '. Write one symbol per bit: + for a positive pulse, − for a negative pulse, 0 for no pulse. ' + (code === 'ami' ? 'Take the previous pulse as negative, so the first 1 is a positive pulse.' : 'Take the previous pulse as negative and assume an even number of marks since the last violation.');
      P.fields = [{
        id: 's',
        label: 'Pulses',
        ans: _ans,
        kind: 'str'
      }];
      P.steps = ['Plain AMI: every 1 alternates in polarity, starting positive: ' + plain];
      if (code === 'hdb3') P.steps.push('Each group of four 0s becomes B00V or 000V. V repeats the polarity of the last pulse (a violation). With an even number of marks since the last violation the group is B00V, with B opposite the last pulse so that V and B have the same polarity; with an odd number it is 000V.');
      if (code === 'b8zs') P.steps.push('Each group of eight 0s becomes 000VB0VB, where V repeats the polarity of the last pulse and B is the opposite polarity.');
      P.steps.push('Answer: ' + _ans);
    }
  } else if (type === 'cmp') {
    var _v6 = pick(['ratio', 'size', 'rate']);
    P.meta = {
      v: _v6
    };
    if (_v6 === 'ratio') {
      var c = pick([14, 25, 40, 64, 120, 250]),
        r = pick([2, 3, 4, 5, 8, 10, 12]),
        o = r * c;
      Object.assign(P.meta, {
        o: o,
        c: c,
        r: r
      });
      P.text = 'A file of ' + o + ' KB is compressed to ' + c + ' KB. The compression ratio is the number of bits in the original divided by the number of bits in the compressed file. What is the compression ratio? (Give one number: 10 means 10 : 1.)';
      P.fields = [{
        id: 'r',
        label: 'Compression ratio',
        ans: r,
        kind: 'num',
        rel: 0.01,
        abs: 0.01
      }];
      P.steps = ['Compression ratio = bits(original) / bits(compressed)', '= ' + o + ' / ' + c + ' = ' + F(r, 2)];
    } else if (_v6 === 'size') {
      var _c = pick([14, 25, 40, 64, 120, 250]),
        _r2 = pick([2, 3, 4, 5, 8, 10, 12]),
        _o = _r2 * _c;
      Object.assign(P.meta, {
        o: _o,
        c: _c,
        r: _r2
      });
      P.text = 'An image file of ' + _o + ' KB is compressed with a compression ratio of ' + _r2 + ' (original bits divided by compressed bits). How large is the compressed file, in KB?';
      P.fields = [{
        id: 'c',
        label: 'Compressed size',
        unit: 'KB',
        ans: _c,
        kind: 'num',
        rel: 0.01,
        abs: 0.01
      }];
      P.steps = ['Compression ratio = bits(original) / bits(compressed), so bits(compressed) = bits(original) / ratio', '= ' + _o + ' / ' + _r2 + ' = ' + F(_c, 2) + ' KB'];
    } else {
      var _c2 = pick([8, 16, 24, 32, 48, 64]),
        _r3 = pick([2, 4, 5, 8, 10, 12]),
        _o2 = _r3 * _c2;
      Object.assign(P.meta, {
        o: _o2,
        c: _c2,
        r: _r3
      });
      P.text = 'An audio signal at ' + _o2 + ' kbit/s is compressed with a compression ratio of ' + _r3 + ' (original bits divided by compressed bits). What is the bit rate of the compressed signal, in kbit/s?';
      P.fields = [{
        id: 'c',
        label: 'Compressed bit rate',
        unit: 'kbit/s',
        ans: _c2,
        kind: 'num',
        rel: 0.01,
        abs: 0.01
      }];
      P.steps = ['The same duration holds ' + _r3 + ' times fewer bits, so the rate divides by the ratio', '= ' + _o2 + ' / ' + _r3 + ' = ' + F(_c2, 2) + ' kbit/s'];
    }
  } else if (type === 'bf') {
    var _v7 = pick(['tries', 'time']);
    P.meta = {
      v: _v7
    };
    if (_v7 === 'tries') {
      var _n9 = pick([20, 24, 28, 32, 36, 40]),
        _a7 = Math.pow(2, _n9 - 1);
      Object.assign(P.meta, {
        n: _n9
      });
      P.text = 'A cipher uses a key of ' + _n9 + ' bits. An attacker tries every possible key in turn until readable plain text appears (a brute-force attack). On average, half of all the possible keys must be tried. How many keys is that on average? (Type it as 1.2e8 or 1.2 x 10^8; the answer is checked to within about 12 %.)';
      P.fields = [{
        id: 'k',
        label: 'Average keys tried',
        ans: _a7,
        kind: 'num',
        log: true,
        abs: 0.05
      }];
      P.steps = ['Number of keys = 2^' + _n9 + ' = ' + S(Math.pow(2, _n9)), 'Average tried = half of them = 2^' + (_n9 - 1) + ' = ' + S(_a7)];
    } else {
      var _n10 = pick([32, 36, 40, 44, 48]),
        _rate = pick([1e6, 1e7, 1e8, 1e9]),
        _a8 = Math.pow(2, _n10 - 1) / _rate;
      Object.assign(P.meta, {
        n: _n10,
        rate: _rate
      });
      P.text = 'A cipher uses a key of ' + _n10 + ' bits. An attacker tests ' + S(_rate) + ' keys per second and tries keys one after another until the right one is found. On average half of all possible keys must be tried. What is the average time to find the key, in seconds? (Type it as 1.2e8 or 1.2 x 10^8; the answer is checked to within about 12 %.)';
      P.fields = [{
        id: 't',
        label: 'Average time',
        unit: 's',
        ans: _a8,
        kind: 'num',
        log: true,
        abs: 0.05
      }];
      P.steps = ['Average keys tried = 2^' + (_n10 - 1) + ' = ' + S(Math.pow(2, _n10 - 1)), 'Time = keys / rate = ' + S(Math.pow(2, _n10 - 1)) + ' / ' + S(_rate) + ' = ' + S(_a8) + ' s'];
    }
  } else if (type === 'frag') {
    var _v8 = pick(['off', 'n', 'last']),
      L = pick([200, 400, 512, 576, 800, 1000]);
    var d, cnt;
    do {
      d = pick([1000, 1480, 2000, 3000, 4000, 4500]);
      cnt = Math.ceil(d / L);
    } while (d % L === 0 || cnt < 3 || cnt > 12);
    var last = d - (cnt - 1) * L;
    P.meta = {
      v: _v8,
      d: d,
      L: L,
      cnt: cnt,
      last: last
    };
    var base = 'An IPv4 datagram carries ' + d + ' bytes of data. It is split into fragments that each carry ' + L + ' bytes of data, except the last one, which carries what is left. The fragment offset field counts in units of 8 bytes and is 0 for the first fragment. ';
    if (_v8 === 'off') {
      var k = 2 + Math.floor(R() * (cnt - 1)),
        _a9 = (k - 1) * L / 8;
      P.meta.k = k;
      P.text = base + 'What is the value of the fragment offset field of fragment number ' + k + '?';
      P.fields = [{
        id: 'o',
        label: 'Fragment offset',
        ans: _a9,
        kind: 'num',
        abs: 0.5
      }];
      P.steps = ['Bytes of data before fragment ' + k + ' = ' + (k - 1) + ' × ' + L + ' = ' + (k - 1) * L, 'Offset = bytes before / 8 = ' + (k - 1) * L + ' / 8 = ' + _a9];
    } else if (_v8 === 'n') {
      P.text = base + 'How many fragments are needed?';
      P.fields = [{
        id: 'n',
        label: 'Number of fragments',
        ans: cnt,
        kind: 'num',
        abs: 0.5
      }];
      P.steps = [d + ' / ' + L + ' = ' + F(d / L, 3), 'Round up to a whole fragment: ' + cnt];
    } else {
      P.text = base + 'How many bytes of data does the last fragment carry?';
      P.fields = [{
        id: 'l',
        label: 'Data in the last fragment',
        unit: 'bytes',
        ans: last,
        kind: 'num',
        abs: 0.5
      }];
      P.steps = ['Full fragments: ' + (cnt - 1) + ' × ' + L + ' = ' + (cnt - 1) * L + ' bytes', 'Last fragment = ' + d + ' − ' + (cnt - 1) * L + ' = ' + last + ' bytes'];
    }
  } else {
    var _d7 = DG.bitsRand(4, R),
      _c3 = DG.ham74.enc(_d7),
      err = R() < 0.8 ? 1 + Math.floor(R() * 7) : 0,
      _r4 = _c3.slice();
    if (err) _r4[err - 1] ^= 1;
    P.meta = {
      d: _d7,
      err: err,
      r: _r4
    };
    var s1 = _r4[0] ^ _r4[2] ^ _r4[4] ^ _r4[6],
      s2 = _r4[1] ^ _r4[2] ^ _r4[5] ^ _r4[6],
      s4 = _r4[3] ^ _r4[4] ^ _r4[5] ^ _r4[6];
    var cor = _r4.slice();
    if (err) cor[err - 1] ^= 1;
    var data = [cor[2], cor[4], cor[5], cor[6]];
    P.text = 'A Hamming (7,4) code has parity bits in positions 1, 2 and 4 and data bits d₁ d₂ d₃ d₄ in positions 3, 5, 6 and 7. Positions are numbered 1 to 7 from the left, and each parity bit makes an even number of 1s over the positions it covers. The received word is ' + DG.str(_r4) + ', with at most one bit in error. What is the position of the error (0 if there is none), and what are the four data bits after correction?';
    P.fields = [{
      id: 'p',
      label: 'Error position (0 = none)',
      ans: err,
      kind: 'num',
      abs: 0.5
    }, {
      id: 'd',
      label: 'Data bits d₁d₂d₃d₄',
      ans: DG.str(data),
      kind: 'str'
    }];
    P.steps = ['Check 1 covers positions 1, 3, 5, 7: ' + [_r4[0], _r4[2], _r4[4], _r4[6]].join(' ⊕ ') + ' = ' + s1, 'Check 2 covers positions 2, 3, 6, 7: ' + [_r4[1], _r4[2], _r4[5], _r4[6]].join(' ⊕ ') + ' = ' + s2, 'Check 4 covers positions 4, 5, 6, 7: ' + [_r4[3], _r4[4], _r4[5], _r4[6]].join(' ⊕ ') + ' = ' + s4, 'Syndrome = 4×' + s4 + ' + 2×' + s2 + ' + ' + s1 + ' = ' + err + (err ? ' (the error is in position ' + err + ')' : ' (no error)'), (err ? 'Flip position ' + err + ' to get ' + DG.str(cor) + '. ' : '') + 'Data bits from positions 3, 5, 6, 7: ' + DG.str(data)];
  }
  return P;
};
DGP.parseNum = function (raw) {
  var s = String(raw == null ? '' : raw).trim().replace(/−|–/g, '-').replace(',', '.').replace(/\s+/g, ' ');
  if (s === '') return NaN;
  var m = s.match(/^([+-]?(?:\d+\.?\d*|\.\d+))\s*(?:[x×*]|×)\s*10\s*\^?\s*\(?\s*([+-]?\d+)\s*\)?$/i);
  if (m) return Number(m[1]) * Math.pow(10, Number(m[2]));
  if (!/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(s)) return NaN;
  return Number(s);
};
DGP.normStr = function (raw) {
  return String(raw == null ? '' : raw).replace(/[−–—]/g, '-').replace(/[\s,;|]+/g, '').toUpperCase();
};
DGP.check = function (f, raw) {
  if (f.kind === 'str') {
    var a = DGP.normStr(raw);
    if (a === '') return null;
    return a === DGP.normStr(f.ans);
  }
  var v = DGP.parseNum(raw);
  if (!isFinite(v)) return null;
  if (f.log) {
    if (!(v > 0)) return false;
    return Math.abs(Math.log10(v) - Math.log10(f.ans)) <= f.abs;
  }
  return Math.abs(v - f.ans) <= Math.max(f.abs || 0, (f.rel || 0) * Math.abs(f.ans));
};
DGP.show = function (f) {
  return f.kind === 'str' ? f.ans.replace(/-/g, '−') : f.log ? DGP.sci(f.ans) : String(+f.ans.toPrecision(5));
};
export var dgNarrowNow = function dgNarrowNow() {
  return typeof window !== 'undefined' && window.innerWidth < 560;
};
export function useDgNarrow() {
  var _useState411 = useState(dgNarrowNow()),
    _useState412 = _slicedToArray(_useState411, 2),
    n = _useState412[0],
    setN = _useState412[1];
  useEffect(function () {
    var f = function f() {
      return setN(dgNarrowNow());
    };
    window.addEventListener('resize', f);
    return function () {
      return window.removeEventListener('resize', f);
    };
  }, []);
  return n;
}
export var dgSup = function dgSup(s) {
  return String(s).replace(/-/g, '⁻').replace(/\d/g, function (d) {
    return '⁰¹²³⁴⁵⁶⁷⁸⁹'[d];
  });
};
export var dgN = function dgN(x, dp) {
  if (typeof x !== 'number' || !isFinite(x)) return '—';
  if (x === 0) return '0';
  var a = Math.abs(x);
  if (a < 1e-3 || a >= 1e6) {
    var p = x.toExponential(dp == null ? 2 : dp).split('e');
    return p[0].replace('-', '−') + ' × 10' + dgSup(+p[1]);
  }
  var s = +x.toFixed(dp == null ? 3 : dp);
  return String(Object.is(s, -0) ? 0 : s).replace('-', '−');
};
export var dgP = function dgP(x, dp) {
  if (typeof x !== 'number' || !isFinite(x)) return '—';
  if (x === 0) return '0';
  if (x >= 0.1) return String(+x.toFixed(3));
  var p = x.toExponential(dp == null ? 2 : dp).split('e');
  return p[0] + ' × 10' + dgSup(+p[1]);
};
export var dgDb = function dgDb(x, dp) {
  return dgN(x, dp == null ? 2 : dp) + ' dB';
};
export var dgNice = function dgNice(lo, hi, n) {
  var span = hi - lo,
    raw = span / n,
    p = Math.pow(10, Math.floor(Math.log10(raw))),
    f = raw / p,
    st = (f < 1.5 ? 1 : f < 3 ? 2 : f < 7 ? 5 : 10) * p,
    o = [];
  for (var v = Math.ceil(lo / st - 1e-9) * st; v <= hi + 1e-9; v += st) o.push(+v.toPrecision(10));
  return o;
};
export var DG_COL = {
  bpsk: '#3ddc84',
  bfsk: '#38d0e8',
  dpsk: '#ffb020',
  nfsk: '#ff5d5d',
  psk8: '#b48cff',
  qam16: '#ff8ad8'
};
export var dgPlotN = 0;
export function DgPlot(_ref279) {
  var series = _ref279.series,
    xr = _ref279.xr,
    yr = _ref279.yr,
    logy = _ref279.logy,
    xticks = _ref279.xticks,
    yticks = _ref279.yticks,
    xlabel = _ref279.xlabel,
    ylabel = _ref279.ylabel,
    vlines = _ref279.vlines,
    hlines = _ref279.hlines,
    marks = _ref279.marks,
    label = _ref279.label,
    h = _ref279.h,
    fmtx = _ref279.fmtx,
    fmty = _ref279.fmty;
  var wide = useDgNarrow(),
    id = useRef('dgp' + ++dgPlotN).current,
    box = useRef(null),
    _useState413 = useState(0),
    _useState414 = _slicedToArray(_useState413, 2),
    cw = _useState414[0],
    setCw = _useState414[1];
  useEffect(function () {
    var el = box.current;
    if (!el) return;
    var f = function f() {
      return setCw(Math.round(el.getBoundingClientRect().width));
    };
    f();
    if (typeof ResizeObserver !== 'undefined') {
      var ro = new ResizeObserver(f);
      ro.observe(el);
      return function () {
        return ro.disconnect();
      };
    }
    window.addEventListener('resize', f);
    return function () {
      return window.removeEventListener('resize', f);
    };
  }, []);
  var W = cw >= 200 ? cw : wide ? 340 : 680,
    nar = W < 430,
    H = h || (nar ? 250 : 300),
    L = nar ? 48 : 56,
    Rt = 12,
    T = 10,
    Bt = nar ? 42 : 44,
    fs = nar ? 11 : 12;
  var ly = function ly(v) {
    return Math.log10(Math.max(v, 1e-300));
  };
  var y0 = logy ? ly(yr[0]) : yr[0],
    y1 = logy ? ly(yr[1]) : yr[1];
  var sx = function sx(x) {
    return L + (x - xr[0]) / (xr[1] - xr[0]) * (W - L - Rt);
  };
  var sy = function sy(y) {
    var v = logy ? ly(y) : y;
    return T + (1 - (v - y0) / (y1 - y0)) * (H - T - Bt);
  };
  var xt = xticks || dgNice(xr[0], xr[1], nar ? 4 : 7);
  var yt = yticks || (logy ? function () {
    var o = [];
    for (var _e6 = Math.ceil(y0 - 1e-9); _e6 <= y1 + 1e-9; _e6++) o.push(Math.pow(10, _e6));
    return o;
  }() : dgNice(y0, y1, nar ? 4 : 5));
  var fy = fmty || function (v) {
    return logy ? '10' + dgSup(Math.round(ly(v))) : String(+v.toPrecision(4)).replace('-', '−');
  };
  var fx = fmtx || function (v) {
    return String(+v.toPrecision(4)).replace('-', '−');
  };
  var path = function path(pts) {
    var d = '',
      pen = false;
    var _iterator15 = _createForOfIteratorHelper(pts),
      _step15;
    try {
      for (_iterator15.s(); !(_step15 = _iterator15.n()).done;) {
        var p = _step15.value;
        var ok = isFinite(p[0]) && isFinite(p[1]) && (!logy || p[1] > 0);
        if (!ok) {
          pen = false;
          continue;
        }
        d += (pen ? 'L' : 'M') + sx(p[0]).toFixed(1) + ' ' + sy(p[1]).toFixed(1);
        pen = true;
      }
    } catch (err) {
      _iterator15.e(err);
    } finally {
      _iterator15.f();
    }
    return d;
  };
  var mono = 'var(--mono)';
  return React.createElement("div", {
    ref: box,
    style: {
      width: '100%',
      minWidth: 0
    }
  }, React.createElement("svg", {
    viewBox: "0 0 ".concat(W, " ").concat(H),
    width: W,
    height: H,
    role: "img",
    "aria-label": label,
    style: {
      width: '100%',
      height: 'auto',
      display: 'block',
      background: '#0c0f12',
      border: '1px solid var(--line)',
      borderRadius: 3
    }
  }, React.createElement("defs", null, React.createElement("clipPath", {
    id: id
  }, React.createElement("rect", {
    x: L,
    y: T,
    width: W - L - Rt,
    height: H - T - Bt
  }))), yt.filter(function (v) {
    return sy(v) >= T - 1 && sy(v) <= H - Bt + 1;
  }).map(function (v) {
    return React.createElement("g", {
      key: 'y' + v
    }, React.createElement("line", {
      x1: L,
      x2: W - Rt,
      y1: sy(v),
      y2: sy(v),
      stroke: "#2b323a",
      strokeWidth: "1"
    }), React.createElement("text", {
      x: L - 5,
      y: sy(v) + 4,
      textAnchor: "end",
      fontSize: fs,
      fill: "#8b96a2",
      fontFamily: mono
    }, fy(v)));
  }), xt.map(function (v) {
    return React.createElement("g", {
      key: 'x' + v
    }, React.createElement("line", {
      x1: sx(v),
      x2: sx(v),
      y1: T,
      y2: H - Bt,
      stroke: "#2b323a",
      strokeWidth: "1"
    }), React.createElement("text", {
      x: sx(v),
      y: H - Bt + 15,
      textAnchor: "middle",
      fontSize: fs,
      fill: "#8b96a2",
      fontFamily: mono
    }, fx(v)));
  }), React.createElement("rect", {
    x: L,
    y: T,
    width: W - L - Rt,
    height: H - T - Bt,
    fill: "none",
    stroke: "#7d8995",
    strokeWidth: "1"
  }), React.createElement("g", {
    clipPath: "url(#".concat(id, ")")
  }, (hlines || []).map(function (l, i) {
    return React.createElement("line", {
      key: 'h' + i,
      x1: L,
      x2: W - Rt,
      y1: sy(l.y),
      y2: sy(l.y),
      stroke: l.color || '#8a6d2c',
      strokeWidth: "1",
      strokeDasharray: l.dash === false ? null : '5 4'
    });
  }), (vlines || []).map(function (l, i) {
    return React.createElement("line", {
      key: 'v' + i,
      x1: sx(l.x),
      x2: sx(l.x),
      y1: T,
      y2: H - Bt,
      stroke: l.color || '#8a6d2c',
      strokeWidth: "1.2",
      strokeDasharray: l.dash === false ? null : '5 4'
    });
  }), series.map(function (s, i) {
    return React.createElement("path", {
      key: i,
      d: path(s.pts),
      fill: "none",
      stroke: s.color || '#3ddc84',
      strokeWidth: s.w || 1.8,
      strokeDasharray: s.dash || null,
      strokeOpacity: s.op == null ? 1 : s.op,
      strokeLinejoin: "round"
    });
  })), (vlines || []).filter(function (l) {
    return l.label;
  }).map(function (l, i) {
    return React.createElement("text", {
      key: 'vl' + i,
      x: Math.min(W - Rt - 2, sx(l.x) + 4),
      y: T + 13,
      fontSize: fs,
      fill: l.color || '#c9a24c',
      fontFamily: mono,
      textAnchor: sx(l.x) > W - 110 ? 'end' : 'start',
      dx: sx(l.x) > W - 110 ? -8 : 0
    }, l.label);
  }), (marks || []).map(function (m, i) {
    return React.createElement("g", {
      key: 'm' + i
    }, React.createElement("circle", {
      cx: sx(m.x),
      cy: sy(m.y),
      r: m.r || 3.6,
      fill: m.color || '#fff',
      stroke: "#0c0f12",
      strokeWidth: "1"
    }), m.label && React.createElement("text", {
      x: sx(m.x) + 6,
      y: sy(m.y) - 6,
      fontSize: fs,
      fill: m.color || '#fff',
      fontFamily: mono
    }, m.label));
  }), xlabel && React.createElement("text", {
    x: (L + W - Rt) / 2,
    y: H - 6,
    textAnchor: "middle",
    fontSize: fs,
    fill: "#8b96a2",
    fontFamily: mono
  }, xlabel), ylabel && React.createElement("text", {
    transform: "translate(12 ".concat((T + H - Bt) / 2, ") rotate(-90)"),
    textAnchor: "middle",
    fontSize: fs,
    fill: "#8b96a2",
    fontFamily: mono
  }, ylabel)));
}
export function DgLegend(_ref280) {
  var items = _ref280.items;
  return React.createElement("div", {
    className: "flex flex-wrap gap-x-4 gap-y-1 mt-1 text-[12px]"
  }, items.map(function (_ref281, i) {
    var _ref282 = _slicedToArray(_ref281, 3),
      c = _ref282[0],
      n = _ref282[1],
      d = _ref282[2];
    return React.createElement("span", {
      key: i,
      className: "inline-flex items-center gap-1.5 d"
    }, React.createElement("svg", {
      width: "22",
      height: "8",
      "aria-hidden": "true"
    }, React.createElement("line", {
      x1: "0",
      x2: "22",
      y1: "4",
      y2: "4",
      stroke: c,
      strokeWidth: "2.4",
      strokeDasharray: d || null
    })), n);
  }));
}
export function DgNum(_ref283) {
  var id = _ref283.id,
    label = _ref283.label,
    value = _ref283.value,
    _onChange7 = _ref283.onChange,
    unit = _ref283.unit,
    min = _ref283.min,
    max = _ref283.max,
    step = _ref283.step,
    hint = _ref283.hint;
  return React.createElement("div", {
    className: "min-w-0"
  }, React.createElement("label", {
    htmlFor: id,
    className: "lab block mb-0.5"
  }, label, unit ? ' (' + unit + ')' : ''), React.createElement("input", {
    id: id,
    className: "mono",
    type: "number",
    inputMode: "decimal",
    value: value,
    min: min,
    max: max,
    step: step || 'any',
    "aria-describedby": hint ? id + '-h' : undefined,
    onChange: function onChange(e) {
      var v = parseFloat(e.target.value);
      if (isFinite(v)) _onChange7(Math.min(max, Math.max(min, v)));
    },
    style: F_INPUT
  }), hint && React.createElement("div", {
    id: id + '-h',
    className: "d text-[11px] mt-0.5"
  }, hint));
}
export var DG_NOTE = 'All figures here are SIMULATED in your browser: closed formulas for ideal links, or a seeded random run where it says so. They are a teaching model, not a measurement of any real link.';
export var DG_MOD_NOTE = {
  bpsk: 'P_b = Q(√(2γ)). QPSK has the same bit-error probability per bit with Gray coding.',
  bfsk: 'P_b = Q(√γ): 3 dB worse than BPSK.',
  dpsk: 'P_b = ½·e^(−γ).',
  nfsk: 'P_b = ½·e^(−γ/2).',
  psk8: 'Gray-coded 8-PSK, P_b ≈ (2/3)·Q(√(6γ)·sin(π/8)) (nearest-neighbour approximation).',
  qam16: 'Gray-coded square 16-QAM, P_b ≈ (3/4)·Q(√(0.8γ)) (nearest-neighbour approximation).'
};
export function DgBer() {
  var _useState415 = useState(7),
    _useState416 = _slicedToArray(_useState415, 2),
    gdb = _useState416[0],
    setGdb = _useState416[1],
    _useState417 = useState({
      bpsk: true,
      dpsk: true,
      bfsk: false,
      nfsk: false,
      psk8: false,
      qam16: false
    }),
    _useState418 = _slicedToArray(_useState417, 2),
    sel = _useState418[0],
    setSel = _useState418[1];
  var _useState419 = useState(5),
    _useState420 = _slicedToArray(_useState419, 2),
    tgt = _useState420[0],
    setTgt = _useState420[1],
    _useState421 = useState(64),
    _useState422 = _slicedToArray(_useState421, 2),
    fb = _useState422[0],
    setFb = _useState422[1],
    _useState423 = useState(100),
    _useState424 = _slicedToArray(_useState423, 2),
    bw = _useState424[0],
    setBw = _useState424[1];
  var _useState425 = useState(100000),
    _useState426 = _slicedToArray(_useState425, 2),
    nb = _useState426[0],
    setNb = _useState426[1],
    _useState427 = useState(null),
    _useState428 = _slicedToArray(_useState427, 2),
    sim = _useState428[0],
    setSim = _useState428[1],
    _useState429 = useState(false),
    _useState430 = _slicedToArray(_useState429, 2),
    busy = _useState430[0],
    setBusy = _useState430[1],
    seed = useRef(1);
  var _useState431 = useState('3'),
    _useState432 = _slicedToArray(_useState431, 2),
    qx = _useState432[0],
    setQx = _useState432[1],
    _useState433 = useState('1e-6'),
    _useState434 = _slicedToArray(_useState433, 2),
    qp = _useState434[0],
    setQp = _useState434[1];
  var on = DG.MODS.filter(function (m) {
    return sel[m[0]];
  });
  var toggle = function toggle(k) {
    return setSel(function (s) {
      var n = _objectSpread(_objectSpread({}, s), {}, _defineProperty({}, k, !s[k]));
      return DG.MODS.some(function (m) {
        return n[m[0]];
      }) ? n : s;
    });
  };
  var g = DG.fromDb(gdb);
  var rows = on.map(function (_ref284) {
    var _ref285 = _slicedToArray(_ref284, 2),
      k = _ref285[0],
      name = _ref285[1];
    var pb = DG.berTheory(k, g),
      need = DG.db(DG.gammaFor(k, Math.pow(10, -tgt)));
    return {
      k: k,
      name: name,
      pb: pb,
      need: need,
      cn: DG.cnFromEbn0(need, bw * 1e3, fb * 1e3)
    };
  });
  var curves = useMemo(function () {
    return on.map(function (_ref286) {
      var _ref287 = _slicedToArray(_ref286, 1),
        k = _ref287[0];
      var pts = [];
      for (var d = 0; d <= 16.001; d += 0.25) pts.push([d, DG.berTheory(k, DG.fromDb(d))]);
      return {
        k: k,
        pts: pts,
        color: DG_COL[k]
      };
    });
  }, [sel]);
  var run = function run() {
    setBusy(true);
    setTimeout(function () {
      var r = DG.mcBpsk(g, nb, seed.current++);
      setSim(_objectSpread(_objectSpread({}, r), {}, {
        gdb: gdb,
        th: DG.berTheory('bpsk', g)
      }));
      setBusy(false);
    }, 30);
  };
  var th = DG.berTheory('bpsk', g),
    exp = th * nb;
  var qxv = parseFloat(qx.replace(',', '.')),
    qpv = DGP.parseNum(qp);
  return React.createElement("div", {
    className: "grid gap-4 grid-cols-[minmax(0,1fr)]"
  }, React.createElement("p", {
    className: "m-0 d text-[12px] max-w-3xl"
  }, DG_NOTE), React.createElement("div", {
    className: "grid gap-4 grid-cols-[minmax(0,1fr)] lg:grid-cols-[minmax(0,1fr)_minmax(0,340px)]"
  }, React.createElement(Box, {
    title: "Bit-error probability against Eb/N0"
  }, React.createElement(DgPlot, {
    series: curves.map(function (c) {
      return {
        pts: c.pts,
        color: c.color
      };
    }),
    xr: [0, 16],
    yr: [1e-8, 1],
    logy: true,
    xlabel: "Eb/N0 (dB)",
    ylabel: "bit-error probability",
    vlines: [{
      x: gdb,
      color: '#38d0e8',
      dash: false
    }],
    marks: rows.filter(function (r) {
      return r.pb > 1e-8;
    }).map(function (r) {
      return {
        x: gdb,
        y: r.pb,
        color: DG_COL[r.k]
      };
    }),
    label: 'Bit-error probability against Eb/N0 for ' + on.map(function (m) {
      return m[1];
    }).join(', ') + '. At ' + gdb + ' dB: ' + rows.map(function (r) {
      return r.name + ' ' + dgP(r.pb);
    }).join('; ') + '.'
  }), React.createElement(DgLegend, {
    items: on.map(function (_ref288) {
      var _ref289 = _slicedToArray(_ref288, 2),
        k = _ref289[0],
        n = _ref289[1];
      return [DG_COL[k], n];
    })
  })), React.createElement("div", {
    className: "grid gap-3 content-start min-w-0"
  }, React.createElement(Slider, {
    id: "dg-g",
    label: "Eb/N0",
    value: gdb,
    min: 0,
    max: 16,
    step: 0.1,
    onChange: setGdb,
    unit: "dB",
    fmt: function fmt(v) {
      return v.toFixed(1);
    }
  }), React.createElement("div", {
    className: "inset p-3"
  }, React.createElement("div", {
    className: "lab mb-1"
  }, "Schemes drawn"), React.createElement("div", {
    className: "grid gap-1"
  }, DG.MODS.map(function (_ref290) {
    var _ref291 = _slicedToArray(_ref290, 2),
      k = _ref291[0],
      n = _ref291[1];
    return React.createElement("label", {
      key: k,
      htmlFor: 'dg-m-' + k,
      className: "flex items-center gap-2 text-[13px] cursor-pointer"
    }, React.createElement("input", {
      id: 'dg-m-' + k,
      type: "checkbox",
      checked: !!sel[k],
      onChange: function onChange() {
        return toggle(k);
      }
    }), React.createElement("span", {
      className: "inline-block w-3 h-3 rounded-sm",
      style: {
        background: DG_COL[k]
      }
    }), n);
  }))), React.createElement("div", {
    className: "inset p-3 text-[12px] leading-snug d"
  }, React.createElement("div", {
    className: "lab mb-1"
  }, "Formulas"), React.createElement("ul", {
    className: "m-0 pl-4 grid gap-1"
  }, on.map(function (_ref292) {
    var _ref293 = _slicedToArray(_ref292, 1),
      k = _ref293[0];
    return React.createElement("li", {
      key: k
    }, DG_MOD_NOTE[k]);
  })), React.createElement("div", {
    className: "mt-1"
  }, "\u03B3 = Eb/N0 as a ratio. Q(x) is the area of the standard normal curve beyond x.")))), React.createElement(Box, {
    title: "Read the curves at this Eb/N0, and what each scheme needs for a target"
  }, React.createElement("div", {
    className: "grid gap-3 sm:grid-cols-3 grid-cols-[minmax(0,1fr)] max-w-3xl mb-3"
  }, React.createElement("div", {
    className: "min-w-0"
  }, React.createElement("label", {
    htmlFor: "dg-t",
    className: "lab block mb-0.5"
  }, "Target P_b"), React.createElement("select", {
    id: "dg-t",
    className: "mono",
    value: tgt,
    onChange: function onChange(e) {
      return setTgt(+e.target.value);
    },
    style: F_INPUT
  }, [2, 3, 4, 5, 6, 7, 8].map(function (e) {
    return React.createElement("option", {
      key: e,
      value: e
    }, "10", dgSup(-e));
  }))), React.createElement(DgNum, {
    id: "dg-fb",
    label: "Bit rate fb",
    unit: "kbit/s",
    value: fb,
    min: 0.1,
    max: 1e6,
    onChange: setFb
  }), React.createElement(DgNum, {
    id: "dg-bw",
    label: "Noise bandwidth B",
    unit: "kHz",
    value: bw,
    min: 0.1,
    max: 1e6,
    onChange: setBw
  })), React.createElement("div", {
    className: "overflow-x-auto"
  }, React.createElement("table", {
    className: "text-[12.5px] w-full",
    style: {
      borderCollapse: 'collapse',
      minWidth: 'max-content'
    }
  }, React.createElement("caption", {
    className: "sr-only"
  }, "Bit-error probability at the chosen Eb/N0 and the Eb/N0 and C/N each scheme needs for the target"), React.createElement("thead", null, React.createElement("tr", null, React.createElement("th", {
    scope: "col",
    className: "lab text-left px-2 py-1"
  }, "Scheme"), React.createElement("th", {
    scope: "col",
    className: "lab text-right px-2 py-1"
  }, "P_b at ", gdb.toFixed(1), " dB"), React.createElement("th", {
    scope: "col",
    className: "lab text-right px-2 py-1"
  }, "Eb/N0 for 10", dgSup(-tgt)), React.createElement("th", {
    scope: "col",
    className: "lab text-right px-2 py-1"
  }, "C/N in ", bw, " kHz at ", fb, " kbit/s"))), React.createElement("tbody", null, rows.map(function (r) {
    return React.createElement("tr", {
      key: r.k,
      style: {
        borderTop: '1px solid var(--line)'
      }
    }, React.createElement("th", {
      scope: "row",
      className: "text-left px-2 py-1 font-normal"
    }, React.createElement("span", {
      className: "inline-block w-2.5 h-2.5 rounded-sm mr-2",
      style: {
        background: DG_COL[r.k]
      }
    }), r.name), React.createElement("td", {
      className: "mono px-2 py-1 text-right"
    }, dgP(r.pb)), React.createElement("td", {
      className: "mono px-2 py-1 text-right"
    }, isFinite(r.need) ? dgDb(r.need) : '—'), React.createElement("td", {
      className: "mono px-2 py-1 text-right"
    }, isFinite(r.cn) ? dgDb(r.cn) : '—'));
  })))), React.createElement("p", {
    className: "m-0 mt-2 d text-[12px] leading-snug max-w-3xl"
  }, "C/N = Eb/N0 \u2212 10\xB7log\u2081\u2080(B/fb): the same energy per bit needs more carrier power when the bit rate is high compared with the noise bandwidth. Pick B and fb for your link; the numbers are for ideal receivers.")), React.createElement("div", {
    className: "grid gap-4 grid-cols-[minmax(0,1fr)] lg:grid-cols-2"
  }, React.createElement(Box, {
    title: "Check the BPSK curve by simulation"
  }, React.createElement("p", {
    className: "m-0 text-[13px] leading-relaxed"
  }, "Send random \xB11 bits, add Gaussian noise whose size matches Eb/N0 = ", gdb.toFixed(1), " dB, decide by the sign, and count the mistakes. A seeded run; each press uses a new seed."), React.createElement("div", {
    className: "flex flex-wrap items-end gap-2 mt-2"
  }, React.createElement("div", {
    className: "min-w-0"
  }, React.createElement("label", {
    htmlFor: "dg-nb",
    className: "lab block mb-0.5"
  }, "Bits to send"), React.createElement("select", {
    id: "dg-nb",
    className: "mono",
    value: nb,
    onChange: function onChange(e) {
      return setNb(+e.target.value);
    },
    style: _objectSpread(_objectSpread({}, F_INPUT), {}, {
      width: 'auto'
    })
  }, [1e3, 1e4, 1e5, 1e6].map(function (n) {
    return React.createElement("option", {
      key: n,
      value: n
    }, n.toLocaleString('en-US'));
  }))), React.createElement("button", {
    className: "btn on cy",
    onClick: run,
    disabled: busy
  }, busy ? 'Running…' : 'Run the simulation')), React.createElement("div", {
    className: "d text-[12px] mt-2"
  }, "At this Eb/N0 the formula gives P_b = ", dgP(th), ", so about ", dgN(exp, 1), " errors are expected in ", nb.toLocaleString('en-US'), " bits.", exp < 20 && React.createElement("span", {
    className: "a"
  }, " That is too few errors for a reliable estimate; send more bits or raise Eb/N0. About ", DG.bitsFor(th).toLocaleString('en-US'), " bits give roughly 100 errors.")), React.createElement("div", {
    role: "status",
    "aria-live": "polite",
    className: "mt-2 text-[13px]"
  }, sim && React.createElement("div", {
    className: "grid gap-1"
  }, React.createElement("span", {
    className: "mono"
  }, sim.errors.toLocaleString('en-US'), " errors in ", sim.n.toLocaleString('en-US'), " bits \u2192 P_b = ", dgP(sim.ber)), React.createElement("span", {
    className: "mono d text-[12.5px]"
  }, "95 % interval (Wilson): ", dgP(sim.lo), " to ", dgP(sim.hi)), React.createElement("span", {
    className: "mono d text-[12.5px]",
    "data-added": "mc-exact-interval"
  }, "95 % interval (exact, Clopper\u2013Pearson): ", dgP(sim.exactLo), " to ", dgP(sim.exactHi), ". Seed ", sim.seed, ": the same seed and number of bits give the same result."), React.createElement("span", {
    className: sim.th >= sim.lo && sim.th <= sim.hi ? 'g' : 'a'
  }, sim.th >= sim.lo && sim.th <= sim.hi ? 'The formula value (' + dgP(sim.th) + ') lies inside the interval.' : 'The formula value (' + dgP(sim.th) + ') lies outside the interval. A correct formula does that about once in 20 runs; run it again.', sim.gdb !== gdb && React.createElement("span", {
    className: "d"
  }, " (Run at ", sim.gdb.toFixed(1), " dB; the slider has moved since.)"))))), React.createElement(Box, {
    title: "Q-function calculator"
  }, React.createElement("div", {
    className: "grid gap-3 sm:grid-cols-2 grid-cols-[minmax(0,1fr)]"
  }, React.createElement("div", {
    className: "min-w-0"
  }, React.createElement("label", {
    htmlFor: "dg-qx",
    className: "lab block mb-0.5"
  }, "x"), React.createElement("input", {
    id: "dg-qx",
    className: "mono",
    type: "text",
    inputMode: "decimal",
    autoComplete: "off",
    value: qx,
    onChange: function onChange(e) {
      return setQx(e.target.value);
    },
    style: F_INPUT
  }), React.createElement("div", {
    className: "mono text-[13px] mt-1",
    role: "status"
  }, isFinite(qxv) && Math.abs(qxv) <= 38 ? React.createElement("span", null, "Q(", dgN(qxv, 4), ") = ", React.createElement("span", {
    className: "g"
  }, dgP(DG.Q(qxv), 3))) : React.createElement("span", {
    className: "a"
  }, "Enter a number between \u221238 and 38."))), React.createElement("div", {
    className: "min-w-0"
  }, React.createElement("label", {
    htmlFor: "dg-qp",
    className: "lab block mb-0.5"
  }, "probability p"), React.createElement("input", {
    id: "dg-qp",
    className: "mono",
    type: "text",
    inputMode: "decimal",
    autoComplete: "off",
    value: qp,
    onChange: function onChange(e) {
      return setQp(e.target.value);
    },
    style: F_INPUT
  }), React.createElement("div", {
    className: "mono text-[13px] mt-1",
    role: "status"
  }, isFinite(qpv) && qpv > 0 && qpv < 1 ? React.createElement("span", null, "Q\u207B\xB9(", dgP(qpv, 3), ") = ", React.createElement("span", {
    className: "g"
  }, dgN(DG.Qinv(qpv), 4))) : React.createElement("span", {
    className: "a"
  }, "Enter a probability between 0 and 1, such as 1e-6.")))), React.createElement("p", {
    className: "m-0 mt-2 d text-[12px] leading-snug"
  }, "Handy points: Q(1) = 0.1587, Q(2) = 0.02275, Q(3) = 0.00135, Q(4) = 3.17 \xD7 10\u207B\u2075, Q(5) = 2.87 \xD7 10\u207B\u2077. Q(x) = \xBD\xB7erfc(x/\u221A2)."))), React.createElement(Assump, {
    items: ['White Gaussian noise, one path, no fading, no interference.', 'Ideal receivers: perfect carrier and timing recovery, a matched filter, and no intersymbol interference.', 'Equally likely bits; Gray coding for 8-PSK and 16-QAM, with the usual nearest-neighbour approximation for those two.', 'Eb is the received energy per information bit and N0 the one-sided noise power density.'],
    limits: ['Fading, multipath, phase noise, nonlinear amplifiers, and filtering loss: a real receiver needs more Eb/N0 than the curves show, by an amount that depends on the design.', 'Coded systems and soft decisions (see the Error coding tab for the one code modelled here).', 'The 8-PSK and 16-QAM curves are approximations; they are slightly high at low Eb/N0 and tight above about 8 dB.', 'The simulation covers BPSK only; the other schemes are checked against their own separate simulations in the author’s tests, not on this screen.']
  }));
}
export function DgNyq() {
  var _useState435 = useState(0.35),
    _useState436 = _slicedToArray(_useState435, 2),
    al = _useState436[0],
    setAl = _useState436[1],
    _useState437 = useState(0),
    _useState438 = _slicedToArray(_useState437, 2),
    tau = _useState438[0],
    setTau = _useState438[1],
    _useState439 = useState(9),
    _useState440 = _slicedToArray(_useState439, 2),
    gdb = _useState440[0],
    setGdb = _useState440[1],
    _useState441 = useState(9600),
    _useState442 = _slicedToArray(_useState441, 2),
    rs = _useState442[0],
    setRs = _useState442[1];
  var pulse = useMemo(function () {
    var o = [];
    for (var t = -4; t <= 4.0001; t += 0.05) o.push([t, DG.rc(t, al)]);
    return o;
  }, [al]);
  var spec = useMemo(function () {
    var o = [];
    for (var f = -1.1; f <= 1.1001; f += 0.01) o.push([f, DG.rcSpec(f, al)]);
    return o;
  }, [al]);
  var traces = useMemo(function () {
    return DG.eyeTraces(al, DG.rng(11), 70, 16, 12);
  }, [al]);
  var open = DG.eyeOpen(tau, al, 80),
    taps = useMemo(function () {
      return DG.isiTaps(tau, al, 80).slice(0, 5);
    }, [tau, al]);
  var g = DG.fromDb(gdb),
    pIdeal = DG.Q(Math.sqrt(2 * g)),
    pIsi = DG.berIsi(g, tau, al, 5);
  var bw = DG.rcBw(rs, al),
    dots = [];
  for (var k = -4; k <= 4; k++) {
    var t = k + tau;
    if (t >= -4 && t <= 4) dots.push({
      x: t,
      y: DG.rc(t, al),
      color: k === 0 ? '#3ddc84' : '#ffb020'
    });
  }
  var flat = al < 0.02 && Math.abs(tau) > 1e-9;
  return React.createElement("div", {
    className: "grid gap-4 grid-cols-[minmax(0,1fr)]"
  }, React.createElement("p", {
    className: "m-0 d text-[12px] max-w-3xl"
  }, DG_NOTE, " Time is in symbol periods T, frequency in units of 1/T. The pulse is the overall (transmit \xD7 receive) raised-cosine response."), React.createElement("div", {
    className: "grid gap-4 grid-cols-[minmax(0,1fr)] lg:grid-cols-[minmax(0,1fr)_minmax(0,340px)]"
  }, React.createElement("div", {
    className: "grid gap-4 grid-cols-[minmax(0,1fr)] min-w-0 content-start"
  }, React.createElement(Box, {
    title: "One pulse, and where the receiver samples it"
  }, React.createElement(DgPlot, {
    series: [{
      pts: pulse,
      color: '#38d0e8'
    }],
    xr: [-4, 4],
    yr: [-0.4, 1.1],
    xticks: [-4, -3, -2, -1, 0, 1, 2, 3, 4],
    marks: dots,
    hlines: [{
      y: 0,
      color: '#4a5560',
      dash: false
    }],
    xlabel: "t / T",
    ylabel: "h(t)",
    h: 230,
    label: 'Raised-cosine pulse with roll-off ' + al + '. It is 1 at t = 0 and zero at every other whole symbol period. Green dot: the wanted sample; amber dots: neighbouring symbols at a timing offset of ' + tau + ' T.'
  }), React.createElement("p", {
    className: "m-0 mt-1 d text-[12px]"
  }, "Dots: the sampling instants of the symbols before and after (amber) and of the wanted one (green), at the timing offset you set. At zero offset every amber dot sits on zero, which is Nyquist\u2019s first criterion.")), React.createElement("div", {
    className: "grid gap-4 grid-cols-[minmax(0,1fr)] md:grid-cols-2"
  }, React.createElement(Box, {
    title: "Spectrum of the pulse"
  }, React.createElement(DgPlot, {
    series: [{
      pts: spec,
      color: '#3ddc84'
    }],
    xr: [-1.1, 1.1],
    yr: [0, 1.1],
    xticks: [-1, -0.5, 0, 0.5, 1],
    vlines: [{
      x: (1 + al) / 2,
      color: '#ffb020',
      label: '(1+α)/2'
    }, {
      x: -(1 + al) / 2,
      color: '#ffb020'
    }],
    xlabel: "f \xB7 T",
    ylabel: "H(f)",
    h: 210,
    label: 'Spectrum of the raised-cosine pulse: flat, then a cosine roll-off, zero beyond (1 + ' + al + ')/2 of the symbol rate.'
  })), React.createElement(Box, {
    title: "Eye diagram (random \xB11 symbols)"
  }, React.createElement(DgPlot, {
    series: traces.map(function (tr) {
      return {
        pts: tr.map(function (y, i) {
          return [-1 + i / 16, y];
        }),
        color: '#3ddc84',
        w: 1,
        op: 0.28
      };
    }),
    xr: [-1, 1],
    yr: [-2.2, 2.2],
    xticks: [-1, -0.5, 0, 0.5, 1],
    vlines: [{
      x: tau,
      color: '#ffb020',
      dash: false,
      label: 'sample'
    }],
    hlines: [{
      y: 1,
      color: '#4a5560'
    }, {
      y: -1,
      color: '#4a5560'
    }, {
      y: 0,
      color: '#4a5560',
      dash: false
    }],
    xlabel: "t / T",
    ylabel: "signal",
    h: 210,
    label: 'Eye diagram for roll-off ' + al + ' with the sampling instant at ' + tau + ' T. Eye opening at that instant: ' + dgN(open, 3) + ' of the clean value.'
  })))), React.createElement("div", {
    className: "grid gap-3 content-start min-w-0"
  }, React.createElement(Slider, {
    id: "dg-al",
    label: "Roll-off factor (alpha)",
    value: al,
    min: 0,
    max: 1,
    step: 0.01,
    onChange: setAl,
    fmt: function fmt(v) {
      return v.toFixed(2);
    }
  }), React.createElement(Slider, {
    id: "dg-tau",
    label: "Timing error of the sampler",
    value: tau,
    min: -0.5,
    max: 0.5,
    step: 0.01,
    onChange: setTau,
    unit: "T",
    fmt: function fmt(v) {
      return (v > 0 ? '+' : '') + v.toFixed(2);
    }
  }), React.createElement(Slider, {
    id: "dg-ge",
    label: "Eb/N0 for the error rate",
    value: gdb,
    min: 4,
    max: 14,
    step: 0.1,
    onChange: setGdb,
    unit: "dB",
    fmt: function fmt(v) {
      return v.toFixed(1);
    }
  }), React.createElement(DgNum, {
    id: "dg-rs",
    label: "Symbol rate Rs",
    unit: "symbols/s",
    value: rs,
    min: 1,
    max: 1e9,
    onChange: setRs
  }), React.createElement("div", {
    className: "grid gap-2 grid-cols-2"
  }, React.createElement(Readout, {
    label: "Bandwidth B",
    value: dgN(bw, 1),
    unit: "Hz",
    color: "c",
    hint: "B = (1 + \u03B1)\xB7Rs/2"
  }), React.createElement(Readout, {
    label: "Symbols per Hz",
    value: dgN(2 / (1 + al), 3),
    color: "c",
    hint: "Rs/B = 2/(1+\u03B1)"
  }), React.createElement(Readout, {
    label: "Eye opening",
    value: open > 0 ? dgN(open, 3) : 'closed',
    color: open > 0.5 ? 'g' : open > 0 ? 'a' : 'r',
    hint: "Peak-distortion eye opening h(\u03C4) \u2212 \u03A3|h(\u03C4\u2212k)|; 1 is a clean eye"
  }), React.createElement(Readout, {
    label: "Eye penalty",
    value: open > 0 ? dgDb(+(20 * Math.log10(open)).toFixed(2), 1) : '—',
    color: open > 0.5 ? 'g' : 'a'
  }), React.createElement(Readout, {
    label: "P_b, no ISI",
    value: dgP(pIdeal),
    color: "g"
  }), React.createElement(Readout, {
    label: "P_b, with ISI",
    value: dgP(pIsi),
    color: pIsi > pIdeal * 1.05 ? 'a' : 'g'
  })), React.createElement("div", {
    className: "inset p-3"
  }, React.createElement("div", {
    className: "lab mb-1"
  }, "Largest interfering samples"), Math.abs(taps[0].h) < 1e-9 ? React.createElement("p", {
    className: "m-0 text-[12.5px] d"
  }, "None: every neighbour\u2019s sample is zero at this timing.") : React.createElement("table", {
    className: "text-[12.5px] w-full mono",
    style: {
      borderCollapse: 'collapse'
    }
  }, React.createElement("caption", {
    className: "sr-only"
  }, "The five neighbouring symbols that add most to the sample"), React.createElement("tbody", null, taps.map(function (t) {
    return React.createElement("tr", {
      key: t.k
    }, React.createElement("th", {
      scope: "row",
      className: "text-left font-normal d"
    }, "symbol ", t.k > 0 ? '+' : '−', Math.abs(t.k), " away"), React.createElement("td", {
      className: "text-right"
    }, dgN(t.h, 4)));
  })))), React.createElement("div", {
    role: "status",
    "aria-live": "polite",
    className: "text-[12.5px] leading-snug"
  }, Math.abs(tau) < 1e-9 ? React.createElement("span", {
    className: "g"
  }, "Sampling exactly on time: every neighbour contributes zero (Nyquist\u2019s first criterion), so the eye is as open as the pulse allows.") : open > 0 ? React.createElement("span", {
    className: "a"
  }, "A timing error of ", Math.abs(tau).toFixed(2), " T leaves the neighbours\u2019 tails in the sample. The worst case adds up to ", dgN(1 - open, 3), " of the wanted value.") : React.createElement("span", {
    className: "r"
  }, "The worst-case sum of the neighbours\u2019 tails now exceeds the wanted sample: the eye is closed for some data patterns."), flat && React.createElement("span", {
    className: "d"
  }, " With \u03B1 near 0 the tails fall off only as 1/t, so the worst-case sum does not settle; this figure covers \xB180 symbols.")))), React.createElement(Assump, {
    items: ['The overall pulse is a raised cosine, h(t) = sinc(t)·cos(παt)/(1 − 4α²t²). It is split equally between transmitter and receiver (root-raised-cosine each), so the receive filter is matched and the noise samples are uncorrelated.', 'Binary antipodal symbols (±1), equally likely and independent. The peak-distortion eye opening counts the worst pattern of neighbours.', 'The error rate with ISI averages over every pattern of the 5 symbols on each side of the wanted one (1,024 patterns); symbols further away are ignored.', 'Bandwidth (1+α)Rs/2 is the baseband bandwidth. A modulated (bandpass) signal of the same symbol rate occupies (1+α)Rs.'],
    limits: ['Real channels add their own distortion (multipath, filter ripple), and a real pulse is truncated in time.', 'For roll-offs below about 0.1 the tails reach further than 5 symbols, so the error rate with ISI is slightly optimistic when the timing is off.', 'The eye is drawn for noise-free symbols; noise would blur the traces.', 'Clock jitter is a fixed offset here, not a random variation.']
  }));
}
export var DG_LINE_NAME = {
  nrz: 'Unipolar NRZ',
  pnrz: 'Polar NRZ-L',
  nrzi: 'NRZ-I (change on 1)',
  urz: 'Unipolar RZ',
  prz: 'Polar RZ',
  ami: 'Bipolar AMI (50 % RZ)',
  manchester: 'Manchester',
  hdb3: 'HDB3',
  b8zs: 'B8ZS'
};
export var DG_PSD_KINDS = ['pnrz', 'nrzi', 'prz', 'manchester', 'ami', 'hdb3', 'b8zs'];
export function dgFlat(lv) {
  var n = lv.length / 2;
  var best = 0,
    run = 0;
  for (var b = 0; b < n; b++) {
    var ch = b > 0 && lv[2 * b] !== lv[2 * b - 1] || lv[2 * b + 1] !== lv[2 * b];
    if (ch) run = 0;else {
      run++;
      if (run > best) best = run;
    }
  }
  return best;
}
export var dgLv = function dgLv(x) {
  return x > 0 ? '+' : x < 0 ? '−' : '0';
};
export function DgWave(_ref294) {
  var lv = _ref294.lv,
    bits = _ref294.bits,
    sub = _ref294.sub;
  var nb = lv.length / 2,
    X = 24,
    Y = function Y(l) {
      return l > 0 ? 8 : l < 0 ? 32 : 20;
    };
  var d = '';
  lv.forEach(function (l, i) {
    var x0 = i * (X / 2),
      x1 = x0 + X / 2;
    d += (i === 0 ? 'M' + x0 + ' ' + Y(l) : l !== lv[i - 1] ? 'V' + Y(l) : '') + 'H' + x1;
  });
  var hi = [];
  if (sub) {
    var a = DG.amiPulses(bits, null),
      b = DG.amiPulses(bits, sub);
    for (var i = 0; i < nb; i++) if (a[i] !== b[i]) hi.push(i);
  }
  return React.createElement("svg", {
    viewBox: "0 0 ".concat(nb * X, " 40"),
    role: "img",
    "aria-label": 'Waveform: ' + lv.map(dgLv).join(''),
    style: {
      width: '100%',
      minWidth: nb * 14,
      height: 'auto',
      display: 'block',
      background: '#0c0f12',
      border: '1px solid var(--line)',
      borderRadius: 3
    }
  }, hi.map(function (i) {
    return React.createElement("rect", {
      key: 'h' + i,
      x: i * X,
      y: "0",
      width: X,
      height: "40",
      fill: "rgba(255,176,32,.16)"
    });
  }), Array.from({
    length: nb + 1
  }, function (_, i) {
    return React.createElement("line", {
      key: 'g' + i,
      x1: i * X,
      x2: i * X,
      y1: "0",
      y2: "40",
      stroke: "#2b323a",
      strokeWidth: "1",
      strokeDasharray: "2 3"
    });
  }), React.createElement("line", {
    x1: "0",
    x2: nb * X,
    y1: "20",
    y2: "20",
    stroke: "#2b323a",
    strokeWidth: "1"
  }), React.createElement("path", {
    d: d,
    fill: "none",
    stroke: "#3ddc84",
    strokeWidth: "2",
    strokeLinejoin: "miter"
  }));
}
export function DgLine() {
  var _useState443 = useState('1011000000001100'),
    _useState444 = _slicedToArray(_useState443, 2),
    txt = _useState444[0],
    setTxt = _useState444[1],
    _useState445 = useState('ieee'),
    _useState446 = _slicedToArray(_useState445, 2),
    conv = _useState446[0],
    setConv = _useState446[1],
    _useState447 = useState('manchester'),
    _useState448 = _slicedToArray(_useState447, 2),
    psd = _useState448[0],
    setPsd = _useState448[1],
    _useState449 = useState(null),
    _useState450 = _slicedToArray(_useState449, 2),
    est = _useState450[0],
    setEst = _useState450[1],
    _useState451 = useState(false),
    _useState452 = _slicedToArray(_useState451, 2),
    busy = _useState452[0],
    setBusy = _useState452[1],
    seed = useRef(5);
  var bits = useMemo(function () {
    return DG.bitsOf(txt).slice(0, 40);
  }, [txt]);
  var rows = useMemo(function () {
    return bits.length ? DG.LINE_KINDS.map(function (k) {
      var lv = DG.line(bits, k, {
          conv: conv
        }),
        dc = DG.dcSum(lv),
        sub = k === 'hdb3' || k === 'b8zs' ? k : null;
      return {
        k: k,
        lv: lv,
        sub: sub,
        dc: dc,
        flat: dgFlat(lv),
        null_: DG.firstNull(k),
        name: DG_LINE_NAME[k] + (k === 'manchester' ? conv === 'ieee' ? ' (IEEE 802.3)' : ' (G. E. Thomas)' : '')
      };
    }) : [];
  }, [bits, conv]);
  var theory = useMemo(function () {
    var o = [];
    for (var f = 0.005; f <= 3.0001; f += 0.01) o.push([f, DG.psdTheory(psd, f)]);
    return o;
  }, [psd]);
  var pk = Math.max.apply(Math, _toConsumableArray(theory.map(function (p) {
    return p[1];
  })).concat([0.3]));
  var run = function run() {
    setBusy(true);
    setTimeout(function () {
      var r = DG.psdEstimate(psd, {
        nseg: 300,
        seed: seed.current++,
        conv: conv
      });
      var pts = [];
      for (var i = 0; i < r.f.length; i++) {
        if (r.f[i] > 3) break;
        pts.push([r.f[i], r.S[i]]);
      }
      setEst({
        kind: psd,
        pts: pts
      });
      setBusy(false);
    }, 30);
  };
  var nul = DG.firstNull(psd);
  return React.createElement("div", {
    className: "grid gap-4 grid-cols-[minmax(0,1fr)]"
  }, React.createElement("p", {
    className: "m-0 d text-[12px] max-w-3xl"
  }, DG_NOTE, " Each bit is drawn as two half-bit levels, so return-to-zero and mid-bit transitions show. The pulses of HDB3 and B8ZS that replace zeros are shaded amber."), React.createElement(Box, {
    title: "Choose the bits"
  }, React.createElement("div", {
    className: "grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] grid-cols-[minmax(0,1fr)] items-end max-w-3xl"
  }, React.createElement("div", {
    className: "min-w-0"
  }, React.createElement("label", {
    htmlFor: "dg-bits",
    className: "lab block mb-0.5"
  }, "Bit string (0s and 1s, up to 40)"), React.createElement("input", {
    id: "dg-bits",
    className: "mono",
    type: "text",
    inputMode: "numeric",
    autoComplete: "off",
    spellCheck: "false",
    value: txt,
    onChange: function onChange(e) {
      return setTxt(e.target.value.replace(/[^01 ]/g, '').slice(0, 60));
    },
    style: F_INPUT
  })), React.createElement(Seg, {
    label: "Manchester convention",
    value: conv,
    options: [['ieee', 'IEEE 802.3'], ['thomas', 'Thomas']],
    onChange: setConv,
    tone: "cy"
  })), React.createElement("div", {
    className: "flex flex-wrap gap-2 mt-2"
  }, [['1011000000001100', 'Zero runs'], ['11111111', 'All ones'], ['10101010', 'Alternating'], ['1100001000010001', 'HDB3 case']].map(function (_ref295) {
    var _ref296 = _slicedToArray(_ref295, 2),
      s = _ref296[0],
      l = _ref296[1];
    return React.createElement("button", {
      key: s,
      className: "btn",
      onClick: function onClick() {
        return setTxt(s);
      }
    }, l);
  })), !bits.length && React.createElement("p", {
    className: "m-0 mt-2 a text-[13px]",
    role: "status"
  }, "Type at least one bit.")), bits.length > 0 && React.createElement(Box, {
    title: "Waveforms"
  }, React.createElement("div", {
    className: "overflow-x-auto",
    tabIndex: 0,
    "aria-label": "Waveforms of the nine line codes; scroll sideways if the bit string is long"
  }, React.createElement("div", {
    style: {
      minWidth: bits.length * 14,
      width: '100%'
    },
    className: "grid gap-3"
  }, React.createElement("div", {
    className: "grid gap-1"
  }, rows.length > 0 && React.createElement("svg", {
    viewBox: "0 0 ".concat(bits.length * 24, " 22"),
    "aria-hidden": "true",
    style: {
      width: '100%',
      minWidth: bits.length * 14,
      height: 'auto',
      display: 'block'
    }
  }, bits.map(function (b, i) {
    return React.createElement("text", {
      key: i,
      x: i * 24 + 12,
      y: "18",
      textAnchor: "middle",
      fontSize: "20",
      fill: "#d9dfe5",
      fontFamily: "var(--mono)"
    }, b);
  }))), rows.map(function (r) {
    return React.createElement("div", {
      key: r.k
    }, React.createElement("div", {
      className: "flex flex-wrap items-baseline gap-x-3 gap-y-0.5 mb-0.5"
    }, React.createElement("span", {
      className: "text-[13px] font-semibold"
    }, r.name), React.createElement("span", {
      className: "mono d text-[11.5px]"
    }, "longest run with no level change: ", r.flat, " bit", r.flat === 1 ? '' : 's', " \xB7 running sum ", r.dc.min < 0 ? '−' + Math.abs(r.dc.min) : '0', " to ", '+' + r.dc.max, ", ends ", r.dc.end > 0 ? '+' : r.dc.end < 0 ? '−' : '', Math.abs(r.dc.end), isFinite(r.null_) ? ' · first null at ' + r.null_ + '/T' : '')), React.createElement(DgWave, {
      lv: r.lv,
      bits: bits,
      sub: r.sub
    }));
  }))), React.createElement("details", {
    className: "mt-3"
  }, React.createElement("summary", {
    className: "cursor-pointer text-[13px]"
  }, "Show the levels as text"), React.createElement("div", {
    className: "mono text-[12px] mt-2 grid gap-1 overflow-x-auto"
  }, rows.map(function (r) {
    return React.createElement("div", {
      key: r.k,
      style: {
        whiteSpace: 'nowrap'
      }
    }, React.createElement("span", {
      className: "d"
    }, r.name, ": "), r.lv.reduce(function (a, l, i) {
      return a + dgLv(l) + (i % 2 ? ' ' : '');
    }, ''));
  })), React.createElement("p", {
    className: "m-0 mt-1 d text-[12px]"
  }, "Two symbols per bit (first half, second half): + high, \u2212 low (or negative pulse), 0 zero."))), React.createElement(Box, {
    title: "Power spectrum of a random bit stream",
    right: React.createElement("span", {
      className: "d text-[12px]"
    }, "f in units of the bit rate")
  }, React.createElement("div", {
    className: "grid gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,300px)] grid-cols-[minmax(0,1fr)]"
  }, React.createElement("div", {
    className: "min-w-0"
  }, React.createElement(DgPlot, {
    series: [{
      pts: theory,
      color: '#38d0e8',
      w: 2
    }].concat(_toConsumableArray(est && est.kind === psd ? [{
      pts: est.pts,
      color: '#ffb020',
      w: 1.2,
      op: 0.9
    }] : [])),
    xr: [0, 3],
    yr: [0, Math.ceil(pk * 10) / 10],
    xticks: [0, 0.5, 1, 1.5, 2, 2.5, 3],
    xlabel: "f \xB7 T",
    ylabel: "power density",
    h: 240,
    vlines: isFinite(nul) ? [{
      x: nul,
      color: '#ff5d5d',
      label: 'null ' + nul
    }] : [],
    label: 'Power spectral density of ' + DG_LINE_NAME[psd] + '. The first null is at ' + nul + ' times the bit rate.'
  }), React.createElement(DgLegend, {
    items: [['#38d0e8', 'closed form']].concat(_toConsumableArray(est && est.kind === psd ? [['#ffb020', 'simulated estimate (300 random segments)']] : []))
  })), React.createElement("div", {
    className: "grid gap-2 content-start min-w-0"
  }, React.createElement(Seg, {
    label: "Code",
    value: psd,
    options: DG_PSD_KINDS.map(function (k) {
      return [k, DG_LINE_NAME[k].replace(' (50 % RZ)', '').replace(' (change on 1)', '')];
    }),
    onChange: function onChange(k) {
      setPsd(k);
      setEst(null);
    },
    tone: "cy"
  }), React.createElement("button", {
    className: "btn on cy",
    onClick: run,
    disabled: busy
  }, busy ? 'Estimating…' : 'Run a simulated estimate'), React.createElement("div", {
    className: "inset p-3 text-[12.5px] leading-snug"
  }, React.createElement("div", {
    className: "lab mb-1"
  }, "Reading it"), React.createElement("ul", {
    className: "m-0 pl-4 grid gap-1"
  }, React.createElement("li", null, "First null at ", React.createElement("b", {
    className: "mono"
  }, isFinite(nul) ? nul + '/T' : '—'), ": the bandwidth a receiver needs for the main lobe."), psd === 'pnrz' || psd === 'nrzi' ? React.createElement("li", null, "Most power sits near DC, so these codes do not pass through a transformer or AC-coupled link.") : null, psd === 'manchester' ? React.createElement("li", null, "No power at DC, but the main lobe is twice as wide as polar NRZ.") : null, psd === 'ami' || psd === 'hdb3' || psd === 'b8zs' ? React.createElement("li", null, "A null at DC (no DC component), so transformers and AC coupling are fine. The closed form is the AMI result; for HDB3 and B8ZS it is an approximation because the substitution pulses add a little power (about 10 % for HDB3, a few % for B8ZS in the author\u2019s simulation).") : null, psd === 'prz' ? React.createElement("li", null, "Return-to-zero doubles the bandwidth of polar NRZ because the pulses are half as wide.") : null, React.createElement("li", null, "The orange trace is a Hann-windowed average of ", 300, " random segments, sampled 8 times per symbol; it carries the aliases of that sampling and some random scatter.")))))), React.createElement(Assump, {
    items: ['Random, independent, equally likely bits. The closed-form spectra are those of such a stream with rectangular pulses (full width, or half width for RZ and AMI).', 'Start state: the pulse before the first bit is taken as negative and the count of marks since the last violation as even. Textbooks differ on this; the encoded string can differ in its first substitution only.', 'AMI is drawn as 50 % RZ, as in T-carrier practice. HDB3 follows the ITU-T G.703 rule (B00V or 000V, violations alternate); B8ZS replaces eight zeros with 000VB0VB.', 'Unipolar codes carry a DC term and spectral lines, so no closed-form curve is drawn for them.'],
    limits: ['No filtering: real transmitters shape the pulses, and the line adds loss and noise.', 'The running sum and “no level change” numbers are for the string typed here, not worst cases over all data.', 'Line-coded systems also add framing, scrambling or error control, which are not modelled.']
  }));
}
export function DgPcm() {
  var _useState453 = useState(8),
    _useState454 = _slicedToArray(_useState453, 2),
    n = _useState454[0],
    setN = _useState454[1],
    _useState455 = useState(-6),
    _useState456 = _slicedToArray(_useState455, 2),
    lvl = _useState456[0],
    setLvl = _useState456[1],
    _useState457 = useState(false),
    _useState458 = _slicedToArray(_useState457, 2),
    comp = _useState458[0],
    setComp = _useState458[1];
  var _useState459 = useState(24),
    _useState460 = _slicedToArray(_useState459, 2),
    ch = _useState460[0],
    setCh = _useState460[1],
    _useState461 = useState(1),
    _useState462 = _slicedToArray(_useState461, 2),
    fr = _useState462[0],
    setFr = _useState462[1],
    _useState463 = useState(8000),
    _useState464 = _slicedToArray(_useState463, 2),
    fs = _useState464[0],
    setFs = _useState464[1];
  var A = Math.pow(10, lvl / 20),
    L = Math.pow(2, n),
    step = 2 / L;
  var th = DG.sqnrTheory(n, A),
    simU = useMemo(function () {
      return DG.sqnrSine(n, A, {
        N: 30000
      });
    }, [n, A]),
    simM = useMemo(function () {
      return DG.sqnrSine(n, A, {
        N: 30000,
        mu: 255
      });
    }, [n, A]);
  var wave = useMemo(function () {
    var x = [],
      q = [],
      e = [];
    for (var i = 0; i <= 240; i++) {
      var t = i / 120,
        v = A * Math.sin(DG.TAU * t);
      x.push([t, v]);
    }
    for (var _i33 = 0; _i33 < 48; _i33++) {
      var _t2 = _i33 / 24,
        _v9 = A * Math.sin(DG.TAU * _t2),
        y = comp ? DG.muInv(DG.quant(DG.mu(_v9, 255), n, 1).val, 255) : DG.quant(_v9, n, 1).val;
      q.push([_t2, y]);
      e.push([_t2, _v9 - y]);
    }
    return {
      x: x,
      q: q,
      e: e
    };
  }, [n, A, comp]);
  var stair = useMemo(function () {
    var o = [];
    wave.q.forEach(function (p, i) {
      o.push([p[0], p[1]]);
      if (i < wave.q.length - 1) o.push([wave.q[i + 1][0], p[1]]);
    });
    return o;
  }, [wave]);
  var sweep = useMemo(function () {
    var lv = [];
    for (var d = 0; d >= -60; d -= 3) lv.push(d);
    return {
      u: lv.map(function (d) {
        return [d, DG.sqnrSine(n, Math.pow(10, d / 20), {
          N: 6000
        })];
      }),
      m: lv.map(function (d) {
        return [d, DG.sqnrSine(n, Math.pow(10, d / 20), {
          N: 6000,
          mu: 255
        })];
      }),
      t: lv.map(function (d) {
        return [d, DG.sqnrTheory(n, Math.pow(10, d / 20))];
      })
    };
  }, [n]);
  var tdm = DG.tdm(ch, n, fr, fs);
  var hiSteps = A * L;
  return React.createElement("div", {
    className: "grid gap-4 grid-cols-[minmax(0,1fr)]"
  }, React.createElement("p", {
    className: "m-0 d text-[12px] max-w-3xl"
  }, DG_NOTE, " The signal is a sine wave with a peak of A \xD7 full scale; the quantiser has 2\u207F equal steps over \xB1full scale (mid-rise)."), React.createElement("div", {
    className: "grid gap-4 grid-cols-[minmax(0,1fr)] lg:grid-cols-[minmax(0,1fr)_minmax(0,340px)]"
  }, React.createElement("div", {
    className: "grid gap-4 grid-cols-[minmax(0,1fr)] min-w-0"
  }, React.createElement(Box, {
    title: "One cycle of the input, sampled 24 times, and the quantised samples"
  }, React.createElement(DgPlot, {
    series: [{
      pts: wave.x,
      color: '#38d0e8',
      w: 1.4
    }, {
      pts: stair,
      color: '#3ddc84',
      w: 1.8
    }],
    xr: [0, 1],
    yr: [-1.05, 1.05],
    xticks: [0, 0.25, 0.5, 0.75, 1],
    hlines: [{
      y: 0,
      color: '#4a5560',
      dash: false
    }],
    xlabel: "time (one cycle)",
    ylabel: "\xD7 full scale",
    h: 230,
    label: 'A sine wave at ' + lvl + ' dB below full scale, quantised with ' + n + ' bits' + (comp ? ' after μ-law companding' : '') + '. SQNR ' + dgN(comp ? simM : simU, 1) + ' dB.'
  }), React.createElement(DgLegend, {
    items: [['#38d0e8', 'input'], ['#3ddc84', comp ? 'quantised, μ-law companded' : 'quantised (held between samples)']]
  })), React.createElement(Box, {
    title: "SQNR against input level"
  }, React.createElement(DgPlot, {
    series: [{
      pts: sweep.t,
      color: '#8b96a2',
      dash: '5 4',
      w: 1.4
    }, {
      pts: sweep.u,
      color: '#3ddc84',
      w: 2
    }, {
      pts: sweep.m,
      color: '#ffb020',
      w: 2
    }],
    xr: [-60, 0],
    yr: [0, Math.max(60, Math.ceil((6.02 * n + 4) / 10) * 10)],
    xticks: [-60, -50, -40, -30, -20, -10, 0],
    vlines: [{
      x: lvl,
      color: '#38d0e8',
      dash: false
    }],
    xlabel: "input level (dB below full scale)",
    ylabel: "SQNR (dB)",
    h: 240,
    label: 'Signal-to-quantisation-noise ratio against input level for ' + n + ' bits, uniform and μ-law companded.'
  }), React.createElement(DgLegend, {
    items: [['#3ddc84', 'uniform, simulated'], ['#ffb020', 'μ-law (μ = 255), simulated'], ['#8b96a2', '6.02n + 1.76 + 20·log₁₀A', '5 4']]
  }), React.createElement("p", {
    className: "m-0 mt-1 d text-[12px]"
  }, "A uniform quantiser loses 1 dB of SQNR for every dB the signal drops. Companding spends the steps where small signals live, so the SQNR stays nearly flat over a wide range, at some cost for full-scale signals."))), React.createElement("div", {
    className: "grid gap-3 content-start min-w-0"
  }, React.createElement(Slider, {
    id: "dg-n",
    label: "Bits per sample n",
    value: n,
    min: 2,
    max: 16,
    step: 1,
    onChange: setN,
    fmt: function fmt(v) {
      return String(v);
    }
  }), React.createElement(Slider, {
    id: "dg-lv",
    label: "Input level below full scale",
    value: lvl,
    min: -60,
    max: 0,
    step: 1,
    onChange: setLvl,
    unit: "dB",
    fmt: function fmt(v) {
      return String(v).replace('-', '−');
    }
  }), React.createElement("label", {
    htmlFor: "dg-comp",
    className: "flex items-center gap-2 text-[13px] cursor-pointer"
  }, React.createElement("input", {
    id: "dg-comp",
    type: "checkbox",
    checked: comp,
    onChange: function onChange(e) {
      return setComp(e.target.checked);
    }
  }), "Show the \u03BC-law companded quantiser in the first plot"), React.createElement("div", {
    className: "grid gap-2 grid-cols-2"
  }, React.createElement(Readout, {
    label: "Levels 2\u207F",
    value: L.toLocaleString('en-US'),
    color: "c"
  }), React.createElement(Readout, {
    label: "Step \u0394",
    value: dgN(step, 4),
    unit: "\xD7 Vmax",
    color: "c",
    hint: "\u0394 = 2\xB7Vmax/2\u207F; the error is uniform in \xB1\u0394/2 with power \u0394\xB2/12"
  }), React.createElement(Readout, {
    label: "SQNR, formula",
    value: dgN(th, 2),
    unit: "dB",
    color: "g",
    hint: "6.02n + 1.76 + 20\xB7log\u2081\u2080(A/Vmax)"
  }), React.createElement(Readout, {
    label: "SQNR, uniform, simulated",
    value: dgN(simU, 2),
    unit: "dB",
    color: hiSteps >= 100 ? 'g' : 'a'
  }), React.createElement(Readout, {
    label: "SQNR, \u03BC-law, simulated",
    value: dgN(simM, 2),
    unit: "dB",
    color: "a"
  }), React.createElement(Readout, {
    label: "Dynamic range",
    value: dgN(6.02 * n, 1),
    unit: "dB",
    color: "c",
    hint: "About 6.02n dB between full scale and one step"
  })), React.createElement("div", {
    role: "status",
    "aria-live": "polite",
    className: "text-[12.5px] leading-snug d"
  }, hiSteps < 100 ? React.createElement("span", {
    className: "a"
  }, "At this level the signal spans only about ", dgN(hiSteps, 0), " steps, too few for the quantisation error to be uniform, so the simulated SQNR can differ from the formula by a fraction of a dB or more.") : React.createElement("span", null, "The signal spans about ", dgN(hiSteps, 0), " steps, so the formula and the simulation should agree to a few tenths of a dB.")))), React.createElement(Box, {
    title: "Time-division multiplexing of PCM channels"
  }, React.createElement("div", {
    className: "flex flex-wrap gap-2 mb-3"
  }, React.createElement("button", {
    className: "btn",
    onClick: function onClick() {
      setCh(24);
      setFr(1);
      setFs(8000);
      setN(8);
    }
  }, "T1 (24 \xD7 8 bits + 1)"), React.createElement("button", {
    className: "btn",
    onClick: function onClick() {
      setCh(32);
      setFr(0);
      setFs(8000);
      setN(8);
    }
  }, "E1 (32 time slots \xD7 8 bits)")), React.createElement("div", {
    className: "grid gap-3 grid-cols-2 sm:grid-cols-3 max-w-2xl"
  }, React.createElement(DgNum, {
    id: "dg-ch",
    label: "Channels (time slots)",
    value: ch,
    min: 1,
    max: 512,
    step: 1,
    onChange: function onChange(v) {
      return setCh(Math.round(v));
    }
  }), React.createElement(DgNum, {
    id: "dg-fr",
    label: "Framing bits per frame",
    value: fr,
    min: 0,
    max: 64,
    step: 1,
    onChange: function onChange(v) {
      return setFr(Math.round(v));
    }
  }), React.createElement(DgNum, {
    id: "dg-fs",
    label: "Sampling rate",
    unit: "Hz",
    value: fs,
    min: 1,
    max: 1e6,
    onChange: setFs
  })), React.createElement("div", {
    className: "grid gap-2 grid-cols-2 sm:grid-cols-3 mt-3 max-w-2xl"
  }, React.createElement(Readout, {
    label: "Bits per frame",
    value: tdm.frame,
    color: "c",
    hint: "channels \xD7 bits per sample + framing bits"
  }), React.createElement(Readout, {
    label: "Frame period",
    value: dgN(tdm.period * 1e6, 1),
    unit: "\xB5s",
    color: "c"
  }), React.createElement(Readout, {
    label: "Line bit rate",
    value: dgN(tdm.rate / 1e6, 4),
    unit: "Mbit/s",
    color: "g"
  })), React.createElement("p", {
    className: "m-0 mt-2 d text-[12px] leading-snug max-w-3xl"
  }, "The bits per sample come from the slider above (n = ", n, "). The two presets set n = 8: the North American T1 frame has 24 voice channels of 8 bits and one framing bit, 193 bits every 125 \xB5s, 1.544 Mbit/s; the European E1 frame has 32 time slots of 8 bits (30 voice, one framing, one signalling), 256 bits every 125 \xB5s, 2.048 Mbit/s (ITU-T G.704).")), React.createElement(Assump, {
    items: ['A pure sine wave of constant amplitude, sampled much faster than needed to see the waveform, and a uniform mid-rise quantiser over ±full scale.', 'The simulated SQNR uses 30,000 samples at a tone frequency chosen so the sample phases spread evenly; it is the measured power of the signal over the power of the error.', 'μ-law uses μ = 255 as a smooth compressor followed by a uniform quantiser, then the exact inverse.', 'Bit rate of the PCM stream is n × fs per channel; multiplexed rates add the framing bits.'],
    limits: ['Telephone systems use a segmented, piecewise-linear approximation of the μ-law (and A-law) curve (ITU-T G.711), not the smooth one drawn here; its SQNR differs a little.', 'Anti-aliasing and reconstruction filters, sampling jitter, and channel errors are not modelled.', 'Speech and music are not sine waves: their SQNR depends on the signal’s peak-to-average ratio, which is lower than for a full-scale sine.', 'Only the timing of an ideal frame is shown; real frames also carry signalling and alarm bits.']
  }));
}
export var DG_HAM_LAB = ['P1', 'P2', 'D1', 'P4', 'D2', 'D3', 'D4'];
export function dgCodedNeed(pb) {
  var lo = -5,
    hi = 30;
  if (DG.hamCodedBer(DG.fromDb(hi)) > pb) return NaN;
  for (var i = 0; i < 80; i++) {
    var m = (lo + hi) / 2;
    if (DG.hamCodedBer(DG.fromDb(m)) > pb) lo = m;else hi = m;
  }
  return (lo + hi) / 2;
}
export function DgCod() {
  var _useState465 = useState(false),
    _useState466 = _slicedToArray(_useState465, 2),
    ext = _useState466[0],
    setExt = _useState466[1],
    _useState467 = useState([1, 0, 1, 1]),
    _useState468 = _slicedToArray(_useState467, 2),
    data = _useState468[0],
    setData = _useState468[1],
    _useState469 = useState([]),
    _useState470 = _slicedToArray(_useState469, 2),
    flips = _useState470[0],
    setFlips = _useState470[1];
  var _useState471 = useState(8),
    _useState472 = _slicedToArray(_useState471, 2),
    gdb = _useState472[0],
    setGdb = _useState472[1],
    _useState473 = useState(5),
    _useState474 = _slicedToArray(_useState473, 2),
    tgt = _useState474[0],
    setTgt = _useState474[1];
  var n = ext ? 8 : 7;
  var sent = ext ? DG.ham84.enc(data) : DG.ham74.enc(data);
  var flipSet = flips.filter(function (i) {
    return i < n;
  });
  var rcv = sent.map(function (b, i) {
    return flipSet.includes(i) ? b ^ 1 : b;
  });
  var dec = ext ? DG.ham84.dec(rcv) : DG.ham74.dec(rcv);
  var out = ext ? dec.data || null : dec.data;
  var same = out && out.join('') === data.join('');
  var status = ext ? dec.status : dec.syndrome ? 'corrected' : 'ok';
  var toggleData = function toggleData(i) {
    return setData(function (d) {
      return d.map(function (b, k) {
        return k === i ? b ^ 1 : b;
      });
    });
  };
  var toggleFlip = function toggleFlip(i) {
    return setFlips(function (f) {
      return f.includes(i) ? f.filter(function (x) {
        return x !== i;
      }) : f.concat(i);
    });
  };
  var g = DG.fromDb(gdb),
    pU = DG.uncodedBer(g),
    pC = DG.hamCodedBer(g),
    pCh = DG.Q(Math.sqrt(2 * (4 / 7) * g));
  var curves = useMemo(function () {
    var u = [],
      c = [];
    for (var d = 0; d <= 14.001; d += 0.2) {
      var gg = DG.fromDb(d);
      u.push([d, DG.uncodedBer(gg)]);
      c.push([d, DG.hamCodedBer(gg)]);
    }
    return {
      u: u,
      c: c
    };
  }, []);
  var cross = useMemo(function () {
    for (var d = 2; d < 14; d += 0.01) {
      if (DG.hamCodedBer(DG.fromDb(d)) < DG.uncodedBer(DG.fromDb(d))) return +d.toFixed(2);
    }
    return NaN;
  }, []);
  var needU = DG.db(DG.gammaFor('bpsk', Math.pow(10, -tgt))),
    needC = dgCodedNeed(Math.pow(10, -tgt));
  var posOf = function posOf(i) {
    return i + 1;
  };
  var bitBox = function bitBox(b, i, lab, onClick, lbl, kind) {
    return React.createElement("button", {
      key: i,
      onClick: onClick,
      "aria-pressed": kind === 'flip' ? flipSet.includes(i) : undefined,
      "aria-label": lbl,
      className: "mono",
      style: {
        minWidth: 42,
        padding: '6px 4px',
        border: '1px solid ' + (kind === 'flip' && flipSet.includes(i) ? 'var(--red)' : 'var(--line)'),
        background: b ? '#12261b' : '#0c0f12',
        color: b ? 'var(--green)' : 'var(--dim)',
        borderRadius: 3,
        fontSize: 16,
        cursor: 'pointer'
      }
    }, b);
  };
  return React.createElement("div", {
    className: "grid gap-4 grid-cols-[minmax(0,1fr)]"
  }, React.createElement("p", {
    className: "m-0 d text-[12px] max-w-3xl"
  }, DG_NOTE, " The curves use hard decisions on the received bits and Hamming (7,4); the words and syndromes are exact."), React.createElement(Box, {
    title: "Encode, corrupt, decode",
    right: React.createElement(Seg, {
      label: "",
      value: ext ? '84' : '74',
      options: [['74', 'Hamming (7,4)'], ['84', 'Extended (8,4)']],
      onChange: function onChange(v) {
        setExt(v === '84');
        setFlips(function (f) {
          return f.filter(function (i) {
            return i < (v === '84' ? 8 : 7);
          });
        });
      },
      tone: "cy"
    })
  }, React.createElement("div", {
    className: "grid gap-4 grid-cols-[minmax(0,1fr)] lg:grid-cols-2"
  }, React.createElement("div", {
    className: "min-w-0 grid gap-3"
  }, React.createElement("div", null, React.createElement("div", {
    className: "lab mb-1"
  }, "1 \xB7 Data bits (press to change)"), React.createElement("div", {
    className: "flex gap-2"
  }, data.map(function (b, i) {
    return bitBox(b, i, 'D' + (i + 1), function () {
      return toggleData(i);
    }, 'Data bit ' + (i + 1) + ' is ' + b + '. Press to change.');
  }))), React.createElement("div", null, React.createElement("div", {
    className: "lab mb-1"
  }, "2 \xB7 Codeword sent"), React.createElement("div", {
    className: "overflow-x-auto"
  }, React.createElement("table", {
    className: "text-[12.5px] mono",
    style: {
      borderCollapse: 'collapse'
    }
  }, React.createElement("caption", {
    className: "sr-only"
  }, "Code positions, their roles, and the bit sent in each"), React.createElement("thead", null, React.createElement("tr", null, sent.map(function (_, i) {
    return React.createElement("th", {
      key: i,
      scope: "col",
      className: "d font-normal px-1.5 text-center"
    }, i < 7 ? posOf(i) : 'P');
  })), React.createElement("tr", null, sent.map(function (_, i) {
    return React.createElement("th", {
      key: i,
      scope: "col",
      className: "font-normal px-1.5 text-center",
      style: {
        color: i < 7 && [0, 1, 3].includes(i) ? 'var(--amber)' : i === 7 ? 'var(--amber)' : 'var(--cyan)'
      }
    }, i < 7 ? DG_HAM_LAB[i] : 'P0');
  }))), React.createElement("tbody", null, React.createElement("tr", null, sent.map(function (b, i) {
    return React.createElement("td", {
      key: i,
      className: "text-center px-1.5 py-1",
      style: {
        fontSize: 16
      }
    }, b);
  }))))), React.createElement("p", {
    className: "m-0 d text-[11.5px] leading-snug"
  }, "Positions 1, 2 and 4 hold parity bits (amber); 3, 5, 6, 7 hold the data. Each parity bit makes an even number of 1s over the positions whose number has its bit set (P1: 1,3,5,7 \xB7 P2: 2,3,6,7 \xB7 P4: 4,5,6,7).", ext ? ' P0 makes the whole word of 8 even.' : '')), React.createElement("div", null, React.createElement("div", {
    className: "lab mb-1"
  }, "3 \xB7 Corrupt the channel (press a bit to flip it)"), React.createElement("div", {
    className: "flex flex-wrap gap-2"
  }, sent.map(function (b, i) {
    return React.createElement("div", {
      key: i,
      className: "grid justify-items-center gap-0.5"
    }, bitBox(rcv[i], i, '', function () {
      return toggleFlip(i);
    }, 'Received bit at position ' + (i < 7 ? posOf(i) : 'parity P0') + ' is ' + rcv[i] + (flipSet.includes(i) ? ', flipped by the channel' : '') + '. Press to flip it.', 'flip'), React.createElement("span", {
      className: "mono d text-[11px]",
      "aria-hidden": "true"
    }, i < 7 ? posOf(i) : 'P0'));
  })), React.createElement("div", {
    className: "d text-[11.5px] mt-1"
  }, flipSet.length === 0 ? 'No errors injected.' : flipSet.length + ' bit' + (flipSet.length === 1 ? '' : 's') + ' flipped (red outline): position' + (flipSet.length === 1 ? ' ' : 's ') + flipSet.map(function (i) {
    return i < 7 ? i + 1 : 'P0';
  }).join(', ') + '.'))), React.createElement("div", {
    className: "min-w-0 grid gap-3 content-start"
  }, React.createElement("div", {
    className: "inset p-3 text-[13px] leading-relaxed",
    role: "status",
    "aria-live": "polite"
  }, React.createElement("div", {
    className: "lab mb-1"
  }, "4 \xB7 Decoder"), !ext && React.createElement("div", null, "Syndrome (s4 s2 s1) = ", React.createElement("b", {
    className: "mono"
  }, dec.syndrome >> 2 & 1, dec.syndrome >> 1 & 1, dec.syndrome & 1), " = position ", React.createElement("b", {
    className: "mono"
  }, dec.syndrome), ". ", dec.syndrome ? 'The decoder flips position ' + dec.syndrome + '.' : 'No parity check fails, so it changes nothing.'), ext && React.createElement("div", null, "Syndrome = ", React.createElement("b", {
    className: "mono"
  }, dec.syndrome >> 2 & 1, dec.syndrome >> 1 & 1, dec.syndrome & 1), ", overall parity ", rcv.reduce(function (a, b) {
    return a ^ b;
  }, 0) ? 'odd' : 'even', ". Status: ", React.createElement("b", null, dec.status), "."), React.createElement("div", {
    className: "mt-2"
  }, "Data out: ", React.createElement("b", {
    className: "mono"
  }, out ? out.join('') : 'none'), " \xB7 data sent: ", React.createElement("b", {
    className: "mono"
  }, data.join(''))), React.createElement("div", {
    className: "mt-1"
  }, out === null ? React.createElement("span", {
    className: "a"
  }, "Two errors were detected but cannot be corrected: the receiver would ask for a retransmission.") : same ? flipSet.length ? React.createElement("span", {
    className: "g"
  }, "Decoded correctly despite ", flipSet.length, " error", flipSet.length === 1 ? '' : 's', ".") : React.createElement("span", {
    className: "g"
  }, "Decoded correctly (no errors).") : React.createElement("span", {
    className: "r"
  }, "Decoded wrongly: with ", flipSet.length, " errors the code is beaten and the decoder ", status === 'corrected' ? '“corrects” the wrong bit' : 'sees no problem', "."))), React.createElement("div", {
    className: "d text-[12px] leading-snug"
  }, "The (7,4) code has minimum distance 3: it corrects any one error. It cannot tell two errors from one, so it miscorrects. Adding an overall parity bit (8,4) gives distance 4: one error is corrected and two are detected.")))), React.createElement("div", {
    className: "grid gap-4 grid-cols-[minmax(0,1fr)] lg:grid-cols-[minmax(0,1fr)_minmax(0,340px)]"
  }, React.createElement(Box, {
    title: "Does the code help? Hamming (7,4) against nothing, same energy per data bit"
  }, React.createElement(DgPlot, {
    series: [{
      pts: curves.u,
      color: '#38d0e8'
    }, {
      pts: curves.c,
      color: '#3ddc84'
    }],
    xr: [0, 14],
    yr: [1e-8, 1],
    logy: true,
    xlabel: "Eb/N0 (dB)",
    ylabel: "bit-error probability",
    vlines: [{
      x: gdb,
      color: '#ffb020',
      dash: false
    }].concat(isFinite(cross) ? [{
      x: cross,
      color: '#ff5d5d',
      label: 'cross ' + cross.toFixed(2) + ' dB'
    }] : []),
    label: 'Uncoded BPSK against Hamming (7,4) with hard decisions. The curves cross at about ' + cross + ' dB; below that the code makes things worse.'
  }), React.createElement(DgLegend, {
    items: [['#38d0e8', 'uncoded BPSK'], ['#3ddc84', 'Hamming (7,4), hard decision']]
  })), React.createElement("div", {
    className: "grid gap-3 content-start min-w-0"
  }, React.createElement(Slider, {
    id: "dg-cg",
    label: "Eb/N0",
    value: gdb,
    min: 0,
    max: 14,
    step: 0.1,
    onChange: setGdb,
    unit: "dB",
    fmt: function fmt(v) {
      return v.toFixed(1);
    }
  }), React.createElement("div", {
    className: "grid gap-2 grid-cols-2"
  }, React.createElement(Readout, {
    label: "Uncoded P_b",
    value: dgP(pU),
    color: "c"
  }), React.createElement(Readout, {
    label: "Coded P_b",
    value: dgP(pC),
    color: pC < pU ? 'g' : 'a'
  }), React.createElement(Readout, {
    label: "Channel bit errors p",
    value: dgP(pCh),
    color: "c",
    hint: "Each coded bit gets only 4/7 of the energy per data bit"
  }), React.createElement(Readout, {
    label: "Block errors",
    value: dgP(DG.ham74Ber(pCh).blockErr),
    color: "c",
    hint: "A (7,4) word with two or more channel errors"
  })), React.createElement("div", {
    className: "min-w-0"
  }, React.createElement("label", {
    htmlFor: "dg-ct",
    className: "lab block mb-0.5"
  }, "Target P_b"), React.createElement("select", {
    id: "dg-ct",
    className: "mono",
    value: tgt,
    onChange: function onChange(e) {
      return setTgt(+e.target.value);
    },
    style: F_INPUT
  }, [3, 4, 5, 6, 7].map(function (e) {
    return React.createElement("option", {
      key: e,
      value: e
    }, "10", dgSup(-e));
  }))), React.createElement("div", {
    role: "status",
    "aria-live": "polite",
    className: "text-[12.5px] leading-snug"
  }, "For P_b = 10", dgSup(-tgt), ": uncoded needs ", React.createElement("b", {
    className: "mono"
  }, dgDb(needU)), ", coded needs ", React.createElement("b", {
    className: "mono"
  }, isFinite(needC) ? dgDb(needC) : '—'), ": a coding gain of ", React.createElement("b", {
    className: 'mono ' + (needU - needC > 0 ? 'g' : 'a')
  }, isFinite(needC) ? dgDb(needU - needC) : '—'), "."))), React.createElement(Assump, {
    items: ['Hamming (7,4): positions 1 to 7, parity at 1, 2 and 4, even parity; the syndrome is the position of a single error. The (8,4) code adds one overall parity bit.', 'Coded BPSK over a white Gaussian channel with hard decisions. The code rate is 4/7, so each coded bit carries 4/7 of the energy per data bit, which is why the code loses at low Eb/N0.', 'The residual error rate comes from enumerating all 128 error patterns of a 7-bit word; a decoded word with 2 or more channel errors is wrongly “corrected”.'],
    limits: ['Soft-decision decoding of the same code does better than the hard-decision curve shown; it is not modelled.', 'Only Hamming codes appear here. Convolutional, Reed–Solomon and LDPC codes, interleaving, and burst errors are outside this screen.', 'The (8,4) code is shown only as a word-level demonstrator, not as an error-rate curve.']
  }));
}
export function DgPractice() {
  var counted = useRef(-1);
  var _useState475 = useState('ber'),
    _useState476 = _slicedToArray(_useState475, 2),
    type = _useState476[0],
    setType = _useState476[1],
    _useState477 = useState(0),
    _useState478 = _slicedToArray(_useState477, 2),
    n = _useState478[0],
    setN = _useState478[1],
    _useState479 = useState({}),
    _useState480 = _slicedToArray(_useState479, 2),
    vals = _useState480[0],
    setVals = _useState480[1],
    _useState481 = useState(null),
    _useState482 = _slicedToArray(_useState481, 2),
    res = _useState482[0],
    setRes = _useState482[1],
    _useState483 = useState(false),
    _useState484 = _slicedToArray(_useState483, 2),
    show = _useState484[0],
    setShow = _useState484[1],
    _useState485 = useState({
      s: 0,
      t: 0
    }),
    _useState486 = _slicedToArray(_useState485, 2),
    score = _useState486[0],
    setScore = _useState486[1];
  var P = useMemo(function () {
    return DGP.make(type, DG.rng(Math.floor(Math.random() * 2147483647) + 1));
  }, [type, n]);
  var reset = function reset() {
    setVals({});
    setRes(null);
    setShow(false);
  };
  var next = function next() {
    setN(function (k) {
      return k + 1;
    });
    reset();
  };
  var check = function check() {
    var r = {};
    var allOk = true,
      any = true;
    P.fields.forEach(function (f) {
      var o = DGP.check(f, vals[f.id] || '');
      r[f.id] = o;
      if (o !== true) allOk = false;
      if (o === null) any = false;
    });
    setRes(r);
    if (any && counted.current !== n) {
      counted.current = n;
      rvLog('N:dg:' + type, allOk);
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
    options: DGP.TYPES,
    onChange: function onChange(t) {
      setType(t);
      setN(function (k) {
        return k + 1;
      });
      reset();
    },
    tone: "cy"
  }), React.createElement("p", {
    className: "m-0 text-[13.5px] leading-relaxed max-w-3xl"
  }, P.text), React.createElement("div", {
    className: "grid gap-3 sm:grid-cols-2 grid-cols-[minmax(0,1fr)] max-w-3xl"
  }, P.fields.map(function (f) {
    var id = 'dg-p-' + f.id,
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
      inputMode: f.kind === 'str' ? 'text' : 'decimal',
      autoComplete: "off",
      autoCapitalize: "characters",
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
        if (res) setRes(null);
      },
      onKeyDown: function onKeyDown(e) {
        if (e.key === 'Enter') check();
      }
    }), React.createElement("div", {
      className: "text-[11.5px] mt-0.5",
      role: "status"
    }, st === true ? React.createElement("span", {
      className: "g"
    }, "Correct.") : st === false ? React.createElement("span", {
      className: "r"
    }, "Not correct", show ? '' : ' yet', ".") : st === null ? React.createElement("span", {
      className: "a"
    }, f.kind === 'str' ? 'Type your answer.' : 'Enter a number.') : React.createElement("span", {
      className: "d"
    }, f.kind === 'str' ? f.ans.indexOf('L') >= 0 || f.ans.indexOf('H') >= 0 ? 'H and L, no spaces needed.' : f.id === 'd' ? 'Four bits, such as 1011.' : 'Use +, − (or a hyphen) and 0; spaces are ignored.' : f.log ? 'Within about 12 %.' : f.unit === 'dB' ? 'Within about 0.15 dB.' : 'Within the tolerance.')));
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
    className: "inset p-3 min-w-0"
  }, React.createElement("div", {
    className: "lab mb-1"
  }, "Worked solution"), React.createElement("ol", {
    className: "m-0 pl-5 grid gap-1.5 text-[13px] leading-snug list-decimal"
  }, P.steps.map(function (t, i) {
    return React.createElement("li", {
      key: i,
      style: {
        overflowWrap: 'anywhere'
      }
    }, t.replace(/-(?=\d)/g, '−'));
  })), React.createElement("div", {
    className: "mt-2 mono text-[12.5px] g flex flex-wrap gap-x-5 gap-y-1",
    "data-answers": true,
    style: {
      overflowWrap: 'anywhere'
    }
  }, P.fields.map(function (f) {
    return React.createElement("span", {
      key: f.id
    }, f.label.split(' (')[0] + ' = ' + DGP.show(f) + (f.unit ? ' ' + f.unit : ''));
  }))))), React.createElement("p", {
    className: "m-0 d text-[12px] max-w-3xl"
  }, "Simulated problems with random values. Every answer is computed from the formulas shown in its worked solution (the same ones as the other tabs where they overlap) and was checked against a separately written route in the author\u2019s tests. Your first check on each problem is written into the Weak-spots review (Section 11), as one skill per kind of problem."), React.createElement(NrTf, {
    sec: "dg"
  }), React.createElement(NrFm, {
    sec: "dg"
  }));
}
export function DigitalLab() {
  var _useState487 = useState('ber'),
    _useState488 = _slicedToArray(_useState487, 2),
    tab = _useState488[0],
    setTab = _useState488[1];
  var tabs = [['ber', 'Bit errors'], ['nyq', 'Pulse shaping & eye'], ['line', 'Line codes'], ['pcm', 'PCM & TDM'], ['cod', 'Error coding'], ['prac', 'Practice']];
  return React.createElement("div", {
    className: "p-3 md:p-4 min-w-0 grid gap-4 grid-cols-[minmax(0,1fr)]"
  }, React.createElement(LTabs, {
    tabs: tabs,
    cur: tab,
    onChange: setTab,
    idp: "dg"
  }), React.createElement("div", {
    role: "tabpanel",
    id: "dg-p",
    "aria-labelledby": 'dg-t-' + tab,
    className: "min-w-0"
  }, tab === 'ber' && React.createElement(DgBer, null), tab === 'nyq' && React.createElement(DgNyq, null), tab === 'line' && React.createElement(DgLine, null), tab === 'pcm' && React.createElement(DgPcm, null), tab === 'cod' && React.createElement(DgCod, null), tab === 'prac' && React.createElement(DgPractice, null), React.createElement(ScreenModels, {
    screen: 'm17:' + tab
  })), React.createElement("p", {
    className: "m-0 d text-[11.5px] max-w-3xl"
  }, "Textbook basis: Tomasi, ", React.createElement("i", null, "Electronic Communications Systems"), " (digital transmission, line codes, PCM); Proakis and Salehi, ", React.createElement("i", null, "Digital Communications"), " (error probability, the raised-cosine pulse). Frame formats and companding: ITU-T G.704 and G.711."));
}
