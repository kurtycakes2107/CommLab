// Live-bench models: bands, superheterodyne, AM, FM, digital constellations, BER theory, link budget
// Recovered from CommsLab v34 (main script lines 114-338).
import { FSPL_MHZ_KM, KB, R50, T0, besselJ, fromDB, toDB } from './units.js';
import { _toConsumableArray } from './helpers.js';
import { cascade } from '../engine/noise.js';
import { butterworthAttenuationDb, ifFrequency, imageFrequency, imageRejection } from '../engine/analog.js';
import { berAwgn } from '../engine/digital.js';
import { freeSpace } from '../engine/propagation.js';
import { EngineeringError } from '../engine/quantity.js';

export var BANDS = {
  AM: {
    label: 'AM BC',
    min: 0.54,
    max: 1.7,
    IF: 0.455,
    ifBw: 0.010,
    step: 0.001,
    def: 1.010
  },
  FM: {
    label: 'FM BC',
    min: 88,
    max: 108,
    IF: 10.7,
    ifBw: 0.2,
    step: 0.1,
    def: 98.1
  },
  SW: {
    label: 'HF / SW',
    min: 3,
    max: 30,
    IF: 0.455,
    ifBw: 0.006,
    step: 0.01,
    def: 9.5
  }
};
export var loRange = function loRange(b) {
  var B = BANDS[b];
  return [Math.max(0.05, B.min - 2 * B.IF), B.max + 2 * B.IF];
};
// The arithmetic is src/engine/analog.js (IF, image frequency, single-circuit image rejection, 3rd-order Butterworth IF response); this function maps it to
// the Bench's fields. The IF filter response is a model (maximally flat, order 3), not a measured crystal filter. An input the engine rejects (a frequency
// that is not above zero, NaN) gives NaN fields and an `error`, as linkMath does, rather than numbers that look plausible and are wrong.
export function rxMath(s) {
  var B = BANDS[s.band];
  var high = s.fLO > s.fc;
  try {
    var fIF = ifFrequency(s.fc, s.fLO);
    var fImg = imageFrequency(s.fc, s.fLO);
    // an image at or below 0 Hz does not exist: nothing to reject (rho = 0, ratio 1, 0 dB), the same as before
    var ir = fImg > 0 ? imageRejection(s.fc, fImg, s.Q) : { rho: 0, ratio: 1, db: 0 };
    var dIF = fIF - B.IF;
    var ifAtt = butterworthAttenuationDb(dIF, B.ifBw, 3);
    return {
      fIF: fIF,
      fImg: fImg,
      rho: ir.rho,
      irr: ir.ratio,
      irrDb: ir.db,
      dIF: dIF,
      ifAtt: ifAtt,
      high: high,
      B: B,
      ifOk: ifAtt < 3
    };
  } catch (e) {
    if (!(e instanceof EngineeringError)) throw e;
    var nan = NaN;
    return { error: { code: e.code, message: e.message }, fIF: nan, fImg: nan, rho: nan, irr: nan, irrDb: nan, dIF: nan, ifAtt: nan, high: high, B: B, ifOk: false };
  }
}
export function amModel(Vc, Vm) {
  var N = 512,
    A = [];
  var a0 = 0,
    e2 = 0;
  for (var i = 0; i < N; i++) {
    var a = Math.max(0, Vc + Vm * Math.sin(2 * Math.PI * i / N));
    A.push(a);
    a0 += a;
    e2 += a * a;
  }
  a0 /= N;
  e2 /= N;
  var sb = [];
  for (var k = 1; k <= 8; k++) {
    var re = 0,
      im = 0;
    for (var _i = 0; _i < N; _i++) {
      var ph = 2 * Math.PI * k * _i / N;
      re += A[_i] * Math.cos(ph);
      im += A[_i] * Math.sin(ph);
    }
    sb.push(2 / N * Math.hypot(re, im) / 2);
  }
  var m = Vm / Vc,
    over = m > 1;
  var Pc = over ? a0 * a0 / (2 * R50) : Vc * Vc / (2 * R50);
  var Pt = over ? e2 / (2 * R50) : Pc * (1 + m * m / 2);
  var Psb = over ? sb[0] * sb[0] / (2 * R50) : m * m * Pc / 4;
  var Psplatter = over ? Math.max(0, Pt - Pc - 2 * Psb) : 0;
  var eff = over ? (Pt > 0 ? 2 * Psb / Pt : 0) : m * m / (2 + m * m);
  return {
    m: m,
    a0: a0,
    sb: sb,
    Pc: Pc,
    Pt: Pt,
    Psb: Psb,
    Psplatter: Psplatter,
    eff: eff,
    over: over
  };
}
export function fmModel(Vc, df, fm) {
  var m = df / fm,
    nmax = Math.min(Math.ceil(m + 4), 120),
    J = [];
  for (var n = 0; n <= nmax; n++) J.push(besselJ(n, m));
  var pairs = 0;
  for (var _n = 1; _n <= nmax; _n++) if (Math.abs(J[_n]) > 0.01) pairs = _n;
  return {
    m: m,
    J: J,
    nmax: nmax,
    pairs: pairs,
    carson: 2 * (df + fm),
    pct: df / 75 * 100,
    cls: m < 1 ? 'Narrowband (m<1)' : m > 10 ? 'Wideband (m>10)' : 'Intermediate'
  };
}
export var DIG = {
  BPSK: {
    M: 1,
    k: 1,
    pts: [[1, 0], [-1, 0]]
  },
  QPSK: {
    M: 4,
    k: 2,
    pts: [[1, 1], [-1, 1], [-1, -1], [1, -1]].map(function (p) {
      return [p[0] / Math.SQRT2, p[1] / Math.SQRT2];
    })
  },
  '8PSK': {
    M: 8,
    k: 3,
    pts: _toConsumableArray(Array(8)).map(function (_, i) {
      return [Math.cos(Math.PI / 8 + i * Math.PI / 4), Math.sin(Math.PI / 8 + i * Math.PI / 4)];
    })
  },
  '16QAM': {
    M: 16,
    k: 4,
    pts: qam(4)
  },
  '64QAM': {
    M: 64,
    k: 6,
    pts: qam(8)
  }
};
DIG.BPSK.M = 2;
export function qam(L) {
  var lv = _toConsumableArray(Array(L)).map(function (_, i) {
    return 2 * i - (L - 1);
  });
  var p = [];
  lv.forEach(function (a) {
    return lv.forEach(function (b) {
      return p.push([a, b]);
    });
  });
  var e = p.reduce(function (s, q) {
    return s + q[0] * q[0] + q[1] * q[1];
  }, 0) / p.length;
  return p.map(function (q) {
    return [q[0] / Math.sqrt(e), q[1] / Math.sqrt(e)];
  });
}
// Bit error probability from Es/N0 in dB. The formulas are src/engine/digital.js (berAwgn): BPSK and QPSK exact, 8-PSK and 16/64-QAM the high-SNR
// nearest-neighbour approximations with Gray mapping, which overestimate at low SNR and are not clamped here (as before). NaN in, NaN out.
var BER_KIND = { BPSK: ['bpsk'], QPSK: ['qpsk'], '8PSK': ['mpsk', 8], '16QAM': ['mqam', 16], '64QAM': ['mqam', 64] };
export function berTheory(sch, esn0Db) {
  var d = DIG[sch],
    eb = fromDB(esn0Db) / d.k,
    kind = BER_KIND[sch];
  try {
    return berAwgn(kind[0], eb, { M: kind[1] });
  } catch (e) {
    if (!(e instanceof EngineeringError)) throw e;
    return NaN;
  }
}
export function randn() {
  var u = 0,
    v = 0;
  while (!u) u = Math.random();
  while (!v) v = Math.random();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}
export function linkMath(s, fcMHz) {
  var fspl = FSPL_MHZ_KM + 20 * Math.log10(Math.max(s.dist, 1e-3)) + 20 * Math.log10(fcMHz);
  var Sant = s.Ps + s.Gt + s.Gr - fspl;
  var Sw = fromDB(Sant) * 1e-3;
  // The feeder is a passive stage at physical temperature feedT (default T0 = 290 K, which gives the textbook F = loss). The
  // cascade itself (Friis, SNR, degradation) is src/engine/noise.js; this function only maps its result to the bench's fields.
  var feedT = s.feedT === undefined ? T0 : s.feedT;
  var path = freeSpace({ fHz: fcMHz * 1e6, dM: Math.max(s.dist, 1e-3) * 1e3 });
  var cs;
  try {
    cs = cascade([{ name: 'Feed', kind: 'passive', lossDb: s.feed, tPhysK: feedT }, { name: 'LNA/RF', gainDb: s.lnaG, nfDb: s.lnaNF }, { name: 'Mixer', gainDb: s.mixG, nfDb: s.mixNF }, { name: 'IF amp', gainDb: s.ifG, nfDb: s.ifNF }], { Tsource: s.T, B: s.B, Psig: Sw, k: KB, T0: T0 });
  } catch (e) {
    if (!(e instanceof EngineeringError)) throw e;
    // Invalid input (for instance a non-positive bandwidth in a damaged saved state): say so, and give no numbers rather than wrong ones.
    var nan = NaN;
    return { error: { code: e.code, message: e.message }, fspl: fspl, Sant: Sant, Gchain: nan, NFdB: nan, Te: nan, Nin: nan, Nsys: nan, snrIn: nan, snrOut: nan, C: nan, att: nan, gain: nan, Pout: nan, Nout: nan, stages: [], Sw: Sw, path: path, feedT: feedT };
  }
  var stages = cs.stages.map(function (r) { return { n: r.name, G: r.gainDb, NF: r.nfDb }; });
  var Gchain = cs.gainDb, NFdB = cs.nfDb, Te = cs.Te, Nin = cs.Nin, Nsys = cs.Nsys;
  var snrIn = cs.snrInDb, snrOut = cs.snrOutDb;
  var C = s.B * Math.log2(1 + Sw / Nsys);
  return {
    fspl: fspl,
    Sant: Sant,
    Gchain: Gchain,
    NFdB: NFdB,
    Te: Te,
    Nin: Nin,
    Nsys: Nsys,
    snrIn: snrIn,
    snrOut: snrOut,
    C: C,
    att: fspl + s.feed,
    gain: s.Gt + s.Gr + Gchain - fspl,
    Pout: Sant + Gchain,
    Nout: toDB(Nsys / 1e-3) + Gchain,
    stages: stages,
    Sw: Sw,
    // added in 35.2.0 (nothing above changed): the pieces the shortcut "SNR_out = SNR_in - NF" leaves out, and the path model's own warnings
    Tsys: cs.Tsys,
    degradationDb: cs.degradationDb,
    nfShortcutErrorDb: cs.nfShortcutErrorDb,
    feedT: feedT,
    path: path
  };
}
