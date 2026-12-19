// Specialty physics: satellite, telephony, radar, Wi-Fi/IoT, arrays/MIMO, OSPF, PON/DWDM, HF, VHF, EMC, crypto
// Recovered from CommsLab v34 (main script lines 28286-31187).
import { DB, LAB, LU, UNDB, lgx } from '../labs/lab-models.js';
import { C_LIGHT, ETA0, FSPL_GHZ_KM, FSPL_MHZ_KM, K_T0_DBM_HZ } from '../core/units.js';
import { _createForOfIteratorHelper, _objectSpread, _slicedToArray, _toConsumableArray } from '../core/helpers.js';

export var SP = {};
export var CKM = 299792.458,
  REKM = 6371,
  MUE = 398600.4418,
  KBOLTZ = -228.6;
export var RAD = Math.PI / 180;
export var sfmt = function sfmt(x) {
  var d = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : 1;
  return Number.isFinite(x) ? (+x).toFixed(d) : 'n/a';
};
SP.dur = function (s) {
  if (!Number.isFinite(s)) return 'n/a';
  if (s < 1e-3) return (s * 1e6).toFixed(0) + ' µs';
  if (s < 1) return (s * 1e3).toFixed(0) + ' ms';
  if (s < 120) return s.toFixed(1) + ' s';
  if (s < 7200) return (s / 60).toFixed(1) + ' min';
  if (s < 172800) return (s / 3600).toFixed(1) + ' h';
  if (s < 86400 * 365 * 2) return (s / 86400).toFixed(1) + ' days';
  var y = s / (86400 * 365.25);
  if (y < 1e6) return y.toFixed(y < 100 ? 1 : 0) + ' years';
  return '10^' + Math.log10(y).toFixed(1) + ' years';
};
SP.sat = {
  ORB: [['GEO', 'Geostationary orbit, 35 786 km', 35786], ['MEO', 'Medium orbit (O3b type), 8 063 km', 8063], ['LEO1', 'Low orbit, 1 200 km', 1200], ['LEO2', 'Low orbit (Starlink type), 550 km', 550]],
  BAND: [['C', 'C band: 6 GHz up, 4 GHz down', 6, 4], ['Ku', 'Ku band: 14 GHz up, 12 GHz down', 14, 12], ['Ka', 'Ka band: 30 GHz up, 20 GHz down', 30, 20]],
  MOD: [['Q12', 'QPSK 1/2', 1.00, 1], ['Q34', 'QPSK 3/4', 4.03, 1.5], ['Q89', 'QPSK 8/9', 6.20, 16 / 9], ['P23', '8PSK 2/3', 6.62, 2], ['P34', '8PSK 3/4', 7.91, 2.25], ['A34', '16APSK 3/4', 10.21, 3], ['A89', '16APSK 8/9', 12.89, 32 / 9]],
  DEF: {
    orb: 'GEO',
    h: 35786,
    el: 30,
    band: 'Ku',
    fu: 14,
    fd: 12,
    ptx: 20,
    D: 1.8,
    eta: 0.65,
    feed: 1,
    gtSat: 6,
    eirpSat: 50,
    tsys: 120,
    bw: 36,
    roll: 0.2,
    mod: 'Q34',
    impl: 1,
    loss: 0.8,
    R001: 60,
    hR: 4,
    hs: 0.05,
    lat: 10,
    avail: 99.9,
    pol: 'C'
  },
  slant: function slant(h, el) {
    var e = el * RAD,
      r = REKM + h;
    return Math.sqrt(r * r - Math.pow(REKM * Math.cos(e), 2)) - REKM * Math.sin(e);
  },
  central: function central(h, el) {
    var e = el * RAD,
      r = REKM + h;
    return (Math.acos(REKM * Math.cos(e) / r) - e) / RAD;
  },
  period: function period(h) {
    var a = REKM + h;
    return 2 * Math.PI * Math.sqrt(a * a * a / MUE);
  },
  pass: function pass(h, elMin) {
    var lam = SP.sat.central(h, elMin) * RAD;
    return 2 * lam / (2 * Math.PI) * SP.sat.period(h);
  },
  dishGain: function dishGain(D, f, eta) {
    return DB(eta * Math.pow(Math.PI * D * f * 1e9 / C_LIGHT, 2));
  },
  gamma: function gamma(f, R, el, tau) {
    if (!(R > 0)) return 0;
    var M = LAB.mw,
      H = M.rainCoef(f, 'H'),
      V = M.rainCoef(f, 'V'),
      c2 = Math.pow(Math.cos(el * RAD), 2),
      c2t = Math.cos(2 * tau * RAD);
    var k = (H.k + V.k + (H.k - V.k) * c2 * c2t) / 2,
      a = (H.k * H.a + V.k * V.a + (H.k * H.a - V.k * V.a) * c2 * c2t) / (2 * k);
    return k * Math.pow(R, a);
  },
  rainA: function rainA(f, p, q) {
    if (!(q.R001 > 0)) return 0;
    var el = q.el,
      tau = q.pol === 'H' ? 0 : q.pol === 'V' ? 90 : 45,
      se = Math.sin(el * RAD),
      ce = Math.cos(el * RAD),
      dh = Math.max(q.hR - q.hs, 1e-6);
    var g = SP.sat.gamma(f, q.R001, el, tau);
    var Ls = el >= 5 ? dh / se : 2 * dh / (Math.sqrt(se * se + 2 * dh / 8500) + se),
      Lg = Math.abs(Ls * ce);
    var r = 1 / (1 + 0.78 * Math.sqrt(Lg * g / f) - 0.38 * (1 - Math.exp(-2 * Lg)));
    var zeta = Math.atan2(dh, Lg * r) / RAD,
      LR = zeta > el ? Lg * r / ce : dh / se,
      xi = Math.abs(q.lat) < 36 ? 36 - Math.abs(q.lat) : 0;
    var v = 1 / (1 + Math.sqrt(se) * (31 * (1 - Math.exp(-el / (1 + xi))) * Math.sqrt(LR * g) / (f * f) - 0.45));
    var A001 = g * LR * v;
    if (!(A001 > 0)) return 0;
    if (Math.abs(p - 0.01) < 1e-9) return A001;
    var la = Math.abs(q.lat),
      beta = p >= 1 ? 0 : la >= 36 ? 0 : el > 25 ? -0.005 * (la - 36) : -0.005 * (la - 36) + 1.8 - 4.25 * se;
    return A001 * Math.pow(p / 0.01, -(0.655 + 0.033 * Math.log(p) - 0.045 * Math.log(A001) - beta * (1 - p) * se));
  },
  budget: function budget(p) {
    var S = SP.sat,
      d = S.slant(p.h, p.el),
      w = [];
    var gU = S.dishGain(p.D, p.fu, p.eta),
      gD = S.dishGain(p.D, p.fd, p.eta);
    var eirpES = DB(p.ptx) + gU - p.feed;
    var fsU = FSPL_GHZ_KM + 20 * lgx(p.fu) + 20 * lgx(d),
      fsD = FSPL_GHZ_KM + 20 * lgx(p.fd) + 20 * lgx(d);
    var pr = Math.max(0.001, 100 - p.avail),
      AU = S.rainA(p.fu, pr, p),
      AD = S.rainA(p.fd, pr, p);
    var gtES = gD - DB(p.tsys),
      tRain = 275 * (1 - UNDB(-AD)),
      gtRain = gD - DB(p.tsys + tRain);
    var k = -KBOLTZ;
    var up0 = eirpES - fsU - p.loss + p.gtSat + k,
      dn0 = p.eirpSat - fsD - p.loss + gtES + k;
    var up1 = up0 - AU,
      dn1 = p.eirpSat - fsD - p.loss - AD + gtRain + k;
    var comb = function comb(a, b) {
      return -DB(UNDB(-a) + UNDB(-b));
    };
    var t0 = comb(up0, dn0),
      t1 = comb(up1, dn1);
    var m = S.MOD.find(function (x) {
        return x[0] === p.mod;
      }) || S.MOD[1],
      Rs = p.bw / (1 + p.roll),
      RsDb = DB(Rs * 1e6);
    var es0 = t0 - RsDb,
      es1 = t1 - RsDb,
      req = m[2] + p.impl;
    var info = Rs * m[3];
    var elDeg = p.el;
    if (elDeg < 10) w.push('Elevation below 10 degrees: the path is long, close to the ground and easy to block. Real terminals normally refuse to operate below 5 to 10 degrees.');
    if (es0 - req < 0) w.push('The link does not close even in clear sky: Es/N0 is ' + sfmt(es0) + ' dB and the chosen modulation needs ' + sfmt(req) + ' dB. Use a bigger dish, more power or a more robust mode.');else if (es1 - req < 0) w.push('The link closes in clear sky but fails under rain at ' + p.avail + ' % availability: add margin, power control or use a lower-order mode (adaptive coding).');
    if (p.orb !== 'GEO') w.push('For this non-geostationary orbit the satellite moves across the sky: the elevation shown applies to one instant of a pass of at most ' + SP.dur(S.pass(p.h, Math.max(p.el, 5))) + ' above that elevation, and the Doppler shift is not modelled.');
    if (p.fu >= 26 && !(p.R001 > 0)) w.push('At Ka band rain attenuation is large: set a rain rate for a realistic availability figure.');
    return {
      d: d,
      delay: 2 * d / CKM,
      gU: gU,
      gD: gD,
      eirpES: eirpES,
      fsU: fsU,
      fsD: fsD,
      AU: AU,
      AD: AD,
      gtES: gtES,
      gtRain: gtRain,
      tRain: tRain,
      up0: up0,
      dn0: dn0,
      up1: up1,
      dn1: dn1,
      t0: t0,
      t1: t1,
      Rs: Rs,
      RsDb: RsDb,
      es0: es0,
      es1: es1,
      req: req,
      m: m,
      info: info,
      mar0: es0 - req,
      mar1: es1 - req,
      lam: S.central(p.h, p.el),
      foot: REKM * S.central(p.h, 5) * RAD,
      T: S.period(p.h),
      warn: w
    };
  },
  sweep: function sweep(p) {
    var a = [];
    for (var e = 5; e <= 90; e += 2.5) {
      var b = SP.sat.budget(_objectSpread(_objectSpread({}, p), {}, {
        el: e
      }));
      a.push({
        e: e,
        m0: b.mar0,
        m1: b.mar1
      });
    }
    return a;
  }
};
SP.sat.SCEN = [{
  name: 'Ku-band VSAT on a GEO satellite (default)',
  p: {}
}, {
  name: 'C-band gateway, tropical rain',
  p: {
    band: 'C',
    fu: 6,
    fd: 4,
    D: 3.7,
    ptx: 100,
    gtSat: -1,
    eirpSat: 38,
    tsys: 80,
    R001: 100,
    hR: 5,
    mod: 'Q34',
    bw: 36,
    el: 40
  }
}, {
  name: 'Ka-band terminal, 99.5 % availability',
  p: {
    band: 'Ka',
    fu: 30,
    fd: 20,
    D: 1.8,
    ptx: 20,
    gtSat: 12,
    eirpSat: 56,
    tsys: 150,
    R001: 60,
    hR: 4.5,
    mod: 'Q12',
    bw: 36,
    el: 40,
    avail: 99.5
  }
}, {
  name: 'LEO broadband terminal (550 km)',
  p: {
    orb: 'LEO2',
    h: 550,
    el: 40,
    band: 'Ku',
    fu: 14,
    fd: 12,
    D: 0.5,
    ptx: 4,
    gtSat: 12,
    eirpSat: 40,
    tsys: 140,
    mod: 'Q12',
    bw: 36,
    R001: 60
  }
}, {
  name: 'Low elevation: link struggles',
  p: {
    el: 8,
    D: 1.2,
    ptx: 8
  }
}];
SP.tel = {
  erlB: function erlB(N, A) {
    if (!(A > 0)) return 0;
    var b = 1;
    for (var k = 1; k <= N; k++) b = A * b / (k + A * b);
    return b;
  },
  erlC: function erlC(N, A) {
    if (A >= N) return 1;
    var b = SP.tel.erlB(N, A);
    return N * b / (N - A * (1 - b));
  },
  needB: function needB(A, gos) {
    var N = Math.max(1, Math.ceil(A * 0.5));
    while (N > 1 && SP.tel.erlB(N - 1, A) <= gos) N--;
    while (SP.tel.erlB(N, A) > gos && N < 5000) N++;
    return N;
  },
  capB: function capB(N, gos) {
    var lo = 0,
      hi = N * 3 + 5;
    for (var i = 0; i < 60; i++) {
      var m = (lo + hi) / 2;
      SP.tel.erlB(N, m) > gos ? hi = m : lo = m;
    }
    return lo;
  },
  svc: function svc(N, A, h, t) {
    if (A >= N) return 0;
    return 1 - SP.tel.erlC(N, A) * Math.exp(-(N - A) * t / h);
  },
  needC: function needC(A, h, t, target) {
    var N = Math.floor(A) + 1;
    while (SP.tel.svc(N, A, h, t) < target && N < 5000) N++;
    return N;
  },
  DEF: {
    mode: 'B',
    lam: 600,
    hold: 120,
    N: 30,
    gos: 2,
    sl: 80,
    tw: 20
  },
  calc: function calc(p) {
    var T = SP.tel,
      A = p.lam * p.hold / 3600,
      w = [],
      o = {
        A: A
      };
    if (p.mode === 'B') {
      var B = T.erlB(p.N, A);
      o.B = B;
      o.carried = A * (1 - B);
      o.util = o.carried / p.N;
      o.lostCalls = p.lam * B;
      o.needN = T.needB(A, p.gos / 100);
      o.capA = T.capB(p.N, p.gos / 100);
      o.ok = B <= p.gos / 100;
      if (!o.ok) w.push('Blocking is ' + (B * 100).toFixed(2) + ' %, above the ' + p.gos + ' % grade-of-service target. This group needs at least ' + o.needN + ' circuits for this traffic.');
      if (p.N < A) w.push('Offered traffic (' + A.toFixed(1) + ' E) exceeds the number of circuits: more than ' + ((1 - p.N / A) * 100).toFixed(0) + ' % of the traffic must be blocked.');
    } else {
      o.unstable = A >= p.N;
      o.Pw = T.erlC(p.N, A);
      if (o.unstable) {
        w.push('Offered traffic is at or above the number of servers, so the queue grows without limit. Erlang C is only valid when A < N.');
        o.asa = Infinity;
        o.awd = Infinity;
        o.sl = 0;
        o.util = 1;
      } else {
        o.asa = o.Pw * p.hold / (p.N - A);
        o.awd = p.hold / (p.N - A);
        o.sl = T.svc(p.N, A, p.hold, p.tw);
        o.util = A / p.N;
      }
      o.needN = T.needC(A, p.hold, p.tw, p.sl / 100);
      o.ok = !o.unstable && o.sl >= p.sl / 100;
      if (!o.unstable && !o.ok) w.push('Only ' + (o.sl * 100).toFixed(1) + ' % of calls are answered within ' + p.tw + ' s, below the ' + p.sl + ' % target. At least ' + o.needN + ' agents or servers are needed.');
    }
    o.warn = w;
    return o;
  },
  curve: function curve(p) {
    var T = SP.tel,
      A = p.lam * p.hold / 3600,
      lo = Math.max(1, Math.floor(A * 0.6)),
      hi = Math.ceil(A * 1.5) + 8,
      a = [];
    for (var _N2 = lo; _N2 <= hi; _N2++) a.push([_N2, p.mode === 'B' ? T.erlB(_N2, A) : _N2 > A ? T.svc(_N2, A, p.hold, p.tw) : 0]);
    return {
      a: a,
      lo: lo,
      hi: hi
    };
  }
};
SP.tel.SCEN = [{
  name: '20 Erlangs on 30 circuits, 2 % target (default)',
  p: {}
}, {
  name: 'Office PBX: 6 Erlangs on 14 lines',
  p: {
    mode: 'B',
    lam: 180,
    hold: 120,
    N: 14,
    gos: 1
  }
}, {
  name: 'Trunk group: 100 Erlangs at 1 % blocking',
  p: {
    mode: 'B',
    lam: 3000,
    hold: 120,
    N: 117,
    gos: 1
  }
}, {
  name: 'Congested mobile cell: 12 channels',
  p: {
    mode: 'B',
    lam: 400,
    hold: 90,
    N: 12,
    gos: 2
  }
}, {
  name: 'Call centre, 80/20 service level (Erlang C)',
  p: {
    mode: 'C',
    lam: 360,
    hold: 180,
    N: 20,
    sl: 80,
    tw: 20
  }
}, {
  name: 'Overloaded group: queue grows without limit',
  p: {
    mode: 'C',
    lam: 600,
    hold: 180,
    N: 25,
    sl: 80,
    tw: 20
  }
}];
SP.rad = {
  TGT: [['drone', 'Small drone, 0.01 m2', -20], ['bird', 'Large bird, 0.01 m2', -20], ['person', 'Person, 1 m2', 0], ['gen', 'Small aircraft, 2 m2', 3], ['jet', 'Airliner (side view), 30 m2', 14.8], ['ship', 'Coastal ship, 1000 m2', 30]],
  PFA: [[1e-3, '1e-3'], [1e-4, '1e-4'], [1e-5, '1e-5'], [1e-6, '1e-6'], [1e-7, '1e-7']],
  DEF: {
    f: 3,
    ptk: 500,
    D: 4,
    eta: 0.6,
    tau: 1,
    prf: 1000,
    nf: 4,
    loss: 6,
    n: 10,
    pd: 0.9,
    pfa: 1e-6,
    R: 120,
    v: 20,
    rcs: 3,
    tgt: 'gen',
    ha: 30,
    alt: 3000
  },
  snrReq: function snrReq(pd, pfa, n) {
    var A = Math.log(0.62 / pfa),
      B = Math.log(pd / (1 - pd));
    return -5 * lgx(n) + (6.2 + 4.54 / Math.sqrt(n + 0.44)) * lgx(A + 0.12 * A * B + 1.7 * B);
  },
  pdAt: function pdAt(snr, pfa, n) {
    var lo = 0.001,
      hi = 0.999;
    for (var i = 0; i < 50; i++) {
      var m = (lo + hi) / 2;
      SP.rad.snrReq(m, pfa, n) < snr ? lo = m : hi = m;
    }
    return (lo + hi) / 2;
  },
  lam: function lam(f) {
    return 0.299792458 / f;
  },
  gain: function gain(p) {
    return DB(p.eta * Math.pow(Math.PI * p.D / SP.rad.lam(p.f), 2));
  },
  noise: function noise(p) {
    return KBOLTZ + DB(290) + DB(1e6 / p.tau) + p.nf;
  },
  snr: function snr(p, R) {
    var G = SP.rad.gain(p),
      l = SP.rad.lam(p.f);
    return DB(p.ptk * 1000) + 2 * G + 20 * lgx(l) + p.rcs - 30 * lgx(4 * Math.PI) - 40 * lgx(R * 1000) - p.loss - SP.rad.noise(p);
  },
  calc: function calc(p) {
    var R_ = SP.rad,
      w = [],
      G = R_.gain(p),
      l = R_.lam(p.f),
      req = R_.snrReq(p.pd, p.pfa, p.n);
    var Rmax = Math.pow(10, (DB(p.ptk * 1000) + 2 * G + 20 * lgx(l) + p.rcs - 30 * lgx(4 * Math.PI) - p.loss - R_.noise(p) - req) / 40) / 1000;
    var Ru = CKM / (2 * p.prf),
      bw = 70 * l / p.D;
    var dRm = 150 * p.tau,
      fd = 2 * p.v / l,
      fdKHz = fd * 1e-3;
    var snrT = R_.snr(p, p.R),
      mar = snrT - req,
      pdT = R_.pdAt(snrT, p.pfa, p.n);
    var fdAl = ((fd + p.prf / 2) % p.prf + p.prf) % p.prf - p.prf / 2,
      vAl = fdAl * l / 2,
      vU = l * p.prf / 4;
    var Rapp = p.R % Ru,
      fold = Math.floor(p.R / Ru);
    var duty = p.tau * 1e-6 * p.prf,
      hz = 4.122 * (Math.sqrt(p.ha) + Math.sqrt(p.alt));
    if (fold > 0) w.push('The target is beyond the unambiguous range (' + Ru.toFixed(1) + ' km): its echo returns after the next pulse and appears on the display at ' + Rapp.toFixed(1) + ' km (range fold ' + fold + '). Lower the PRF to remove the ambiguity.');
    if (Math.abs(p.v) > vU) w.push('The target speed exceeds the unambiguous Doppler limit (±' + vU.toFixed(0) + ' m/s at this PRF): the measured Doppler is aliased to ' + vAl.toFixed(0) + ' m/s. Raising the PRF fixes this but shortens the unambiguous range; real radars use staggered or several PRFs.');
    if (mar < 0) w.push('The target is not detected at the chosen Pd and Pfa: the signal is ' + (-mar).toFixed(1) + ' dB short. The maximum range for this target is ' + Rmax.toFixed(1) + ' km.');
    if (p.R > hz) w.push('The target at ' + p.R + ' km is below the radar horizon (' + hz.toFixed(0) + ' km for an antenna at ' + p.ha + ' m and a target at ' + p.alt + ' m): the earth hides it, whatever the signal strength.');
    if (duty > 0.1) w.push('Duty cycle is ' + (duty * 100).toFixed(0) + ' %: far beyond what most high-power transmitters support.');
    if (p.pd > 0.9 || p.pd < 0.1) w.push('Albersheim\'s approximation is stated for 0.1 to 0.9; this Pd is extrapolated.');
    return {
      hz: hz,
      G: G,
      l: l,
      req: req,
      Rmax: Rmax,
      Ru: Ru,
      dR: dRm,
      bw: bw,
      fd: fd,
      fdAl: fdAl,
      vAl: vAl,
      vU: vU,
      snrT: snrT,
      mar: mar,
      pdT: pdT,
      Rapp: Rapp,
      fold: fold,
      duty: duty,
      N: R_.noise(p),
      Pavg: p.ptk * duty,
      warn: w
    };
  }
};
SP.rad.SCEN = [{
  name: 'S-band air surveillance, small aircraft (default)',
  p: {}
}, {
  name: 'Air-traffic radar, airliner at 200 km',
  p: {
    f: 2.8,
    ptk: 1000,
    D: 5,
    tau: 1,
    prf: 600,
    n: 12,
    rcs: 14.8,
    tgt: 'jet',
    R: 200,
    v: 230,
    ha: 40,
    alt: 10000
  }
}, {
  name: 'Small drone: hard to see',
  p: {
    f: 9.4,
    ptk: 0.1,
    D: 0.5,
    tau: 0.5,
    prf: 3000,
    n: 16,
    rcs: -20,
    tgt: 'drone',
    R: 1.2,
    v: 20,
    nf: 5,
    loss: 5,
    ha: 20,
    alt: 100
  }
}, {
  name: 'Marine X-band radar, coastal ship',
  p: {
    f: 9.4,
    ptk: 25,
    D: 1.8,
    tau: 0.5,
    prf: 1500,
    n: 8,
    rcs: 30,
    tgt: 'ship',
    R: 35,
    v: 10,
    nf: 5,
    loss: 4,
    ha: 20,
    alt: 20
  }
}, {
  name: 'Range ambiguity: PRF too high for the target',
  p: {
    prf: 4000,
    R: 100,
    rcs: 3
  }
}];
SP.wl = {
  MCS: [['MCS0', -82, 6.5], ['MCS1', -79, 13], ['MCS2', -77, 19.5], ['MCS3', -74, 26], ['MCS4', -70, 39], ['MCS5', -66, 52], ['MCS6', -65, 58.5], ['MCS7', -64, 65]],
  TECH: [['w24', 'Wi-Fi 802.11n, 2.4 GHz, 20 MHz', 2437, 18, 3.0, 2], ['w5', 'Wi-Fi 802.11n, 5 GHz, 20 MHz', 5180, 18, 3.3, 3], ['ble', 'Bluetooth Low Energy (1M and Coded PHY)', 2440, 4, 3.0, 0], ['zig', 'Zigbee / IEEE 802.15.4', 2450, 5, 3.0, 0], ['lora', 'LoRa, 868 MHz (EU), 125 kHz', 868, 14, 3.0, 0]],
  SNRSF: {
    7: -7.5,
    8: -10,
    9: -12.5,
    10: -15,
    11: -17.5,
    12: -20
  },
  DEF: {
    tech: 'w24',
    f: 2437,
    tx: 18,
    gt: 2,
    gr: 2,
    loss: 1,
    n: 3,
    wall: 0,
    wallLoss: 5,
    shadow: 8,
    d: 25,
    m: 0,
    sf: 7,
    bw: 125,
    nf: 6,
    pl: 20,
    duty: 1,
    itx: 44,
    isl: 2,
    iovh: 10,
    batt: 2400,
    every: 10
  },
  modes: function modes(p) {
    var W = SP,
      t = p.tech;
    if (t === 'w24' || t === 'w5') return W.wl.MCS.map(function (x) {
      return {
        name: x[0],
        sens: x[1],
        rate: x[2]
      };
    });
    if (t === 'ble') return [{
      name: '1M PHY',
      sens: -95,
      rate: 1
    }, {
      name: 'Coded PHY S=8',
      sens: -103,
      rate: 0.125
    }];
    if (t === 'zig') return [{
      name: 'O-QPSK 250 kb/s',
      sens: -100,
      rate: 0.25
    }];
    var a = [];
    for (var sf = 7; sf <= 12; sf++) a.push({
      name: 'SF' + sf,
      sens: -174 + DB(p.bw * 1e3) + p.nf + W.wl.SNRSF[sf],
      rate: W.wl.lora(sf, p.bw, p.pl).rb / 1e6,
      sf: sf
    });
    return a;
  },
  lora: function lora(sf, bw, pl) {
    var Tsym = Math.pow(2, sf) / (bw * 1e3),
      de = Tsym > 0.016 ? 1 : 0,
      cr = 1;
    var np = 8 + Math.max(Math.ceil((8 * pl - 4 * sf + 28 + 16 - 0) / (4 * (sf - 2 * de))) * (cr + 4), 0);
    var toa = (12.25 + np) * Tsym,
      rb = sf * (4 / (4 + cr)) / Tsym;
    return {
      Tsym: Tsym,
      toa: toa,
      rb: rb,
      np: np,
      de: de
    };
  },
  pathLoss: function pathLoss(p, d) {
    return 20 * lgx(p.f) - 27.55 + 10 * p.n * lgx(Math.max(d, 1)) + p.wall * p.wallLoss;
  },
  rssi: function rssi(p, d) {
    return p.tx + p.gt + p.gr - p.loss - SP.wl.pathLoss(p, d);
  },
  range: function range(p, sens) {
    var b = p.tx + p.gt + p.gr - p.loss - p.shadow - sens - 20 * lgx(p.f) + 27.55 - p.wall * p.wallLoss;
    return Math.pow(10, b / (10 * p.n));
  },
  calc: function calc(p) {
    var W = SP.wl,
      ms = W.modes(p),
      w = [],
      i = Math.min(p.m, ms.length - 1),
      cur = ms[i];
    var rs = ms.map(function (x) {
      return _objectSpread(_objectSpread({}, x), {}, {
        range: W.range(p, x.sens)
      });
    });
    var r = W.rssi(p, p.d),
      eff = r - p.shadow;
    var best = -1;
    rs.forEach(function (x, j) {
      if (eff >= x.sens && (best < 0 || x.rate > rs[best].rate)) best = j;
    });
    var o = {
      ms: rs,
      cur: rs[i],
      i: i,
      rssi: r,
      eff: eff,
      pl: W.pathLoss(p, p.d),
      best: best,
      margin: eff - cur.sens,
      warn: w
    };
    o.ok = o.margin >= 0;
    if (p.tech === 'lora') {
      var L = W.lora(cur.sf, p.bw, p.pl);
      o.lora = L;
      var dc = p.duty / 100;
      o.minGap = L.toa / dc - L.toa;
      o.perDay = 86400 * dc / L.toa;
      var ev = p.every * 60,
        ia = p.itx / 1000 * L.toa / ev + (p.isl + p.iovh) * 1e-6;
      o.iavg = ia * 1000;
      o.life = p.batt / 1000 / ia / 24 / 365;
      o.every = ev;
      if (ev < o.minGap) w.push('Reporting every ' + p.every + ' min is faster than the duty-cycle limit allows: the minimum interval is ' + SP.dur(o.minGap + L.toa) + ' for this spreading factor.');
      if (o.life > 10) w.push('A computed life of ' + o.life.toFixed(0) + ' years is not realistic: cell self-discharge and the sensor and microcontroller loads (not modelled here) usually limit a primary battery to 10 to 15 years.');
      if (L.toa > 0.4) w.push('The packet takes ' + SP.dur(L.toa) + ' on air. Long airtime lowers capacity and collides with other devices more often.');
    }
    if (p.d < 1) w.push('The model starts at 1 m.');
    if (!o.ok) w.push('At ' + p.d + ' m the signal is ' + (-o.margin).toFixed(1) + ' dB below the sensitivity of ' + cur.name + ' once the ' + p.shadow + ' dB fade margin is allowed for.');
    if (p.tech === 'ble' || p.tech === 'zig') w.push('Sensitivities are typical datasheet values; the Bluetooth and Zigbee specifications allow weaker receivers.');
    return o;
  }
};
SP.wl.SCEN = [{
  name: 'Wi-Fi 2.4 GHz, one room (default)',
  p: {}
}, {
  name: 'Wi-Fi 5 GHz through two walls',
  p: {
    tech: 'w5',
    f: 5180,
    tx: 18,
    n: 3.3,
    wall: 2,
    wallLoss: 6,
    d: 8,
    m: 0
  }
}, {
  name: 'BLE sensor across a house',
  p: {
    tech: 'ble',
    f: 2440,
    tx: 4,
    n: 3,
    gt: 0,
    gr: 0,
    wall: 1,
    wallLoss: 5,
    d: 15,
    m: 0
  }
}, {
  name: 'LoRa SF7 sensor in a city',
  p: {
    tech: 'lora',
    f: 868,
    tx: 14,
    n: 3.5,
    gt: 2,
    gr: 3,
    shadow: 10,
    d: 600,
    m: 0,
    pl: 20
  }
}, {
  name: 'LoRa SF12: long range, slow',
  p: {
    tech: 'lora',
    f: 868,
    tx: 14,
    n: 3.5,
    gt: 2,
    gr: 3,
    shadow: 10,
    d: 1500,
    m: 5,
    pl: 20,
    every: 30
  }
}];
SP.mimo = {
  DEF: {
    mode: 'bf',
    N: 8,
    dl: 0.5,
    steer: 20,
    taper: 'uni',
    nt: 4,
    nr: 4,
    snr: 15,
    corr: 0,
    bwm: 20
  },
  weights: function weights(N, taper) {
    var w = [];
    for (var i = 0; i < N; i++) {
      var x = N > 1 ? i / (N - 1) : 0.5;
      w.push(taper === 'ham' ? 0.54 - 0.46 * Math.cos(2 * Math.PI * x) : taper === 'cos' ? Math.sin(Math.PI * (i + 0.5) / N) : 1);
    }
    return w;
  },
  af2: function af2(p, u, w) {
    var k = 2 * Math.PI * p.dl,
      u0 = Math.sin(p.steer * RAD);
    var re = 0,
      im = 0;
    for (var i = 0; i < p.N; i++) {
      var ph = k * i * (u - u0);
      re += w[i] * Math.cos(ph);
      im += w[i] * Math.sin(ph);
    }
    return re * re + im * im;
  },
  pattern: function pattern(p) {
    var M = SP.mimo,
      w = M.weights(p.N, p.taper),
      sw = w.reduce(function (a, b) {
        return a + b;
      }, 0),
      norm = sw * sw,
      th = [],
      db = [];
    for (var a = -90; a <= 90.0001; a += 0.25) {
      th.push(a);
      db.push(10 * lgx(Math.max(M.af2(p, Math.sin(a * RAD), w) / norm, 1e-6)));
    }
    return {
      th: th,
      db: db,
      w: w,
      norm: norm
    };
  },
  directivity: function directivity(p, w, norm) {
    var M = SP.mimo,
      n = 4000;
    var s = 0;
    for (var i = 0; i < n; i++) {
      var u = -1 + 2 * (i + 0.5) / n;
      s += M.af2(p, u, w);
    }
    s *= 2 / n;
    return 2 * norm / s;
  },
  calcBF: function calcBF(p) {
    var M = SP.mimo,
      pt = M.pattern(p),
      th = pt.th,
      db = pt.db,
      w = [];
    var ip = 0;
    for (var i = 0; i < th.length; i++) if (db[i] > db[ip]) ip = i;
    var a = ip,
      b = ip;
    while (a > 0 && db[a] > -3.0103) a--;
    while (b < th.length - 1 && db[b] > -3.0103) b++;
    var hpbw = db[a] > -3.0103 || db[b] > -3.0103 ? NaN : th[b] - th[a];
    var l = ip;
    while (l > 0 && db[l - 1] < db[l]) l--;
    var r = ip;
    while (r < th.length - 1 && db[r + 1] < db[r]) r++;
    var sll = -Infinity;
    for (var _i18 = 0; _i18 < th.length; _i18++) if ((_i18 < l || _i18 > r) && db[_i18] > sll) sll = db[_i18];
    var D = M.directivity(p, pt.w, pt.norm),
      grating = p.dl * (1 + Math.abs(Math.sin(p.steer * RAD))) > 1;
    if (grating) w.push('Grating lobes: the spacing ' + p.dl + ' wavelengths is too large for a beam steered to ' + p.steer + ' degrees. Extra full-strength beams appear in the visible region. Keep d/λ below ' + (1 / (1 + Math.abs(Math.sin(p.steer * RAD)))).toFixed(2) + '.');
    if (Math.abs(p.steer) >= 60) w.push('Beyond about 60 degrees the beam broadens (' + (1 / Math.cos(p.steer * RAD)).toFixed(1) + ' times) and real element patterns lower the gain, so scan loss is larger than shown.');
    if (p.dl < 0.3) w.push('Spacing under 0.3 wavelength causes strong mutual coupling in real arrays, which this model does not include.');
    return {
      th: th,
      db: db,
      hpbw: hpbw,
      sll: sll,
      D: 10 * lgx(D),
      Dlin: D,
      grating: grating,
      peakAt: th[ip],
      warn: w
    };
  },
  gauss: function gauss(rng) {
    var u = Math.max(rng(), 1e-12),
      v = rng();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  },
  chol: function chol(n, r) {
    var L = [];
    for (var i = 0; i < n; i++) {
      L.push(new Array(n).fill(0));
    }
    for (var _i19 = 0; _i19 < n; _i19++) for (var j = 0; j <= _i19; j++) {
      var s = Math.pow(r, Math.abs(_i19 - j));
      for (var k = 0; k < j; k++) s -= L[_i19][k] * L[j][k];
      L[_i19][j] = _i19 === j ? Math.sqrt(Math.max(s, 1e-12)) : s / L[j][j];
    }
    return L;
  },
  cdet: function cdet(re, im, n) {
    var dr = 1,
      di = 0;
    for (var c = 0; c < n; c++) {
      var pv = c,
        mx = re[c][c] * re[c][c] + im[c][c] * im[c][c];
      for (var r = c + 1; r < n; r++) {
        var m = re[r][c] * re[r][c] + im[r][c] * im[r][c];
        if (m > mx) {
          mx = m;
          pv = r;
        }
      }
      if (mx < 1e-300) return 0;
      if (pv !== c) {
        var _ref180 = [re[pv], re[c]];
        re[c] = _ref180[0];
        re[pv] = _ref180[1];
        var _ref181 = [im[pv], im[c]];
        im[c] = _ref181[0];
        im[pv] = _ref181[1];
        dr = -dr;
        di = -di;
      }
      var pr = re[c][c],
        pi = im[c][c];
      var ndr = dr * pr - di * pi,
        ndi = dr * pi + di * pr;
      dr = ndr;
      di = ndi;
      for (var _r = c + 1; _r < n; _r++) {
        var den = pr * pr + pi * pi,
          _fr = (re[_r][c] * pr + im[_r][c] * pi) / den,
          fi = (im[_r][c] * pr - re[_r][c] * pi) / den;
        for (var k = c; k < n; k++) {
          re[_r][k] -= _fr * re[c][k] - fi * im[c][k];
          im[_r][k] -= _fr * im[c][k] + fi * re[c][k];
        }
      }
    }
    return dr;
  },
  channels: function channels(nt, nr, corr, trials) {
    var M = SP.mimo,
      rng = LU.rng(20240601 + nt * 17 + nr * 131),
      Lt = M.chol(nt, corr),
      Lr = M.chol(nr, corr),
      out = [];
    for (var t = 0; t < trials; t++) {
      var gr = [],
        gi = [];
      for (var i = 0; i < nr; i++) {
        gr.push([]);
        gi.push([]);
        for (var j = 0; j < nt; j++) {
          gr[i].push(M.gauss(rng) / Math.SQRT2);
          gi[i].push(M.gauss(rng) / Math.SQRT2);
        }
      }
      var tr = [],
        ti = [];
      for (var _i20 = 0; _i20 < nr; _i20++) {
        tr.push([]);
        ti.push([]);
        for (var _j6 = 0; _j6 < nt; _j6++) {
          var a = 0,
            b = 0;
          for (var k = 0; k < nr; k++) {
            a += Lr[_i20][k] * gr[k][_j6];
            b += Lr[_i20][k] * gi[k][_j6];
          }
          tr[_i20].push(a);
          ti[_i20].push(b);
        }
      }
      var hr = [],
        hi = [];
      for (var _i21 = 0; _i21 < nr; _i21++) {
        hr.push([]);
        hi.push([]);
        for (var _j7 = 0; _j7 < nt; _j7++) {
          var _a = 0,
            _b = 0;
          for (var _k7 = 0; _k7 < nt; _k7++) {
            _a += tr[_i21][_k7] * Lt[_j7][_k7];
            _b += ti[_i21][_k7] * Lt[_j7][_k7];
          }
          hr[_i21].push(_a);
          hi[_i21].push(_b);
        }
      }
      out.push({
        hr: hr,
        hi: hi
      });
    }
    return out;
  },
  capacity: function capacity(nt, nr, snrDb, corr) {
    var trials = arguments.length > 4 && arguments[4] !== undefined ? arguments[4] : 200;
    var ch = arguments.length > 5 ? arguments[5] : undefined;
    var M = SP.mimo,
      H = ch || M.channels(nt, nr, corr, trials),
      rho = UNDB(snrDb) / nt,
      m = Math.min(nt, nr);
    var s = 0;
    var _iterator5 = _createForOfIteratorHelper(H),
      _step5;
    try {
      for (_iterator5.s(); !(_step5 = _iterator5.n()).done;) {
        var _step5$value = _step5.value,
          hr = _step5$value.hr,
          hi = _step5$value.hi;
        var re = [],
          im = [];
        for (var i = 0; i < m; i++) {
          re.push([]);
          im.push([]);
          for (var j = 0; j < m; j++) {
            var a = 0,
              b = 0;
            if (nr <= nt) {
              for (var k = 0; k < nt; k++) {
                a += hr[i][k] * hr[j][k] + hi[i][k] * hi[j][k];
                b += hi[i][k] * hr[j][k] - hr[i][k] * hi[j][k];
              }
            } else {
              for (var _k8 = 0; _k8 < nr; _k8++) {
                a += hr[_k8][i] * hr[_k8][j] + hi[_k8][i] * hi[_k8][j];
                b += hr[_k8][i] * hi[_k8][j] - hi[_k8][i] * hr[_k8][j];
              }
            }
            re[i].push((i === j ? 1 : 0) + rho * a);
            im[i].push(rho * b);
          }
        }
        var d = M.cdet(re, im, m);
        s += Math.log2(Math.max(d, 1e-300));
      }
    } catch (err) {
      _iterator5.e(err);
    } finally {
      _iterator5.f();
    }
    return s / H.length;
  },
  calcMIMO: function calcMIMO(p) {
    var M = SP.mimo,
      w = [],
      ch = M.channels(p.nt, p.nr, p.corr, 200),
      C = M.capacity(p.nt, p.nr, p.snr, p.corr, 200, ch),
      Cs = Math.log2(1 + UNDB(p.snr));
    var m = Math.min(p.nt, p.nr);
    var snrs = [];
    for (var s = 0; s <= 30; s += 2.5) snrs.push(s);
    var cfgs = [[1, 1], [2, 2], [4, 4]];
    if (!cfgs.some(function (c) {
      return c[0] === p.nt && c[1] === p.nr;
    })) cfgs.push([p.nt, p.nr]);
    var curves = cfgs.map(function (c) {
      var chn = M.channels(c[0], c[1], p.corr, 120);
      return {
        nt: c[0],
        nr: c[1],
        cur: c[0] === p.nt && c[1] === p.nr,
        pts: snrs.map(function (s) {
          return [s, M.capacity(c[0], c[1], s, p.corr, 120, chn)];
        })
      };
    });
    if (p.corr > 0.7) w.push('Strong antenna correlation (' + p.corr + '): the channel behaves like fewer independent paths, so the multiplexing gain shrinks.');
    if (m === 1 && (p.nt > 1 || p.nr > 1)) w.push('With a single antenna at one end the system has array gain and diversity but no spatial multiplexing: capacity grows only logarithmically.');
    return {
      C: C,
      Cs: Cs,
      gain: C / Cs,
      m: m,
      thr: C * p.bwm,
      thrS: Cs * p.bwm,
      curves: curves,
      snrs: snrs,
      warn: w
    };
  },
  calc: function calc(p) {
    return p.mode === 'bf' ? SP.mimo.calcBF(p) : SP.mimo.calcMIMO(p);
  }
};
SP.mimo.SCEN = [{
  name: '8-element array steered 20 degrees (default)',
  p: {}
}, {
  name: 'Grating lobes: spacing 1 wavelength',
  p: {
    mode: 'bf',
    N: 8,
    dl: 1.0,
    steer: 30,
    taper: 'uni'
  }
}, {
  name: 'Low sidelobes with a Hamming taper',
  p: {
    mode: 'bf',
    N: 16,
    dl: 0.5,
    steer: 0,
    taper: 'ham'
  }
}, {
  name: '4x4 MIMO in rich scattering',
  p: {
    mode: 'mimo',
    nt: 4,
    nr: 4,
    snr: 20,
    corr: 0
  }
}, {
  name: '4x4 MIMO with correlated antennas',
  p: {
    mode: 'mimo',
    nt: 4,
    nr: 4,
    snr: 20,
    corr: 0.9
  }
}];
SP.ip = {
  NODES: [['R1', 60, 155], ['R2', 200, 50], ['R3', 360, 50], ['R4', 520, 50], ['R5', 360, 155], ['R6', 360, 262], ['R7', 690, 155]],
  LINKS: [[0, 1, 10000], [1, 2, 10000], [2, 3, 10000], [3, 6, 10000], [0, 4, 1000], [4, 6, 1000], [0, 5, 100], [5, 6, 100], [2, 4, 1000], [4, 5, 1000]],
  REF: [[100, '100 Mb/s (classic default)'], [1000, '1 Gb/s'], [10000, '10 Gb/s'], [100000, '100 Gb/s']],
  DEF: {
    ref: 100,
    src: 0,
    dst: 6,
    down: []
  },
  cost: function cost(bw, ref) {
    return Math.max(1, Math.floor(ref / bw));
  },
  spf: function spf(p) {
    var I = SP.ip,
      n = I.NODES.length,
      adj = _toConsumableArray(Array(n)).map(function () {
        return [];
      });
    I.LINKS.forEach(function (l, i) {
      if (p.down.includes(i)) return;
      var c = I.cost(l[2], p.ref);
      adj[l[0]].push([l[1], c, i]);
      adj[l[1]].push([l[0], c, i]);
    });
    var dist = Array(n).fill(Infinity),
      pred = _toConsumableArray(Array(n)).map(function () {
        return [];
      }),
      done = Array(n).fill(false);
    dist[p.src] = 0;
    var _loop8 = function _loop8() {
      var u = -1;
      for (var i = 0; i < n; i++) if (!done[i] && (u < 0 || dist[i] < dist[u])) u = i;
      if (u < 0 || dist[u] === Infinity) return 1;
      done[u] = true;
      adj[u].forEach(function (_ref184) {
        var _ref185 = _slicedToArray(_ref184, 3),
          v = _ref185[0],
          c = _ref185[1],
          li = _ref185[2];
        var nd = dist[u] + c;
        if (nd < dist[v]) {
          dist[v] = nd;
          pred[v] = [[u, li]];
        } else if (nd === dist[v]) pred[v].push([u, li]);
      });
    };
    for (var it = 0; it < n; it++) {
      if (_loop8()) break;
    }
    var paths = function paths(t) {
      if (t === p.src) return [[]];
      var out = [];
      pred[t].forEach(function (_ref182) {
        var _ref183 = _slicedToArray(_ref182, 2),
          u = _ref183[0],
          li = _ref183[1];
        return paths(u).forEach(function (pp) {
          return out.push([].concat(_toConsumableArray(pp), [li]));
        });
      });
      return out;
    };
    return {
      dist: dist,
      pred: pred,
      paths: paths,
      n: n
    };
  },
  calc: function calc(p) {
    var I = SP.ip,
      w = [],
      S = I.spf(p);
    var nodes = function nodes(path, s) {
      var a = [s];
      path.forEach(function (li) {
        var l = I.LINKS[li];
        a.push(l[0] === a[a.length - 1] ? l[1] : l[0]);
      });
      return a;
    };
    var rows = [];
    for (var t = 0; t < S.n; t++) {
      if (t === p.src) continue;
      var ps = S.dist[t] === Infinity ? [] : S.paths(t);
      rows.push({
        t: t,
        cost: S.dist[t],
        ecmp: ps.length,
        path: ps.length ? nodes(ps[0], p.src) : null,
        links: ps.length ? ps[0] : [],
        all: ps
      });
    }
    var row = rows.find(function (r) {
      return r.t === p.dst;
    });
    var o = {
      S: S,
      rows: rows,
      row: row
    };
    if (p.src === p.dst) {
      w.push('Source and destination are the same router.');
      o.row = null;
      return _objectSpread(_objectSpread({}, o), {}, {
        warn: w
      });
    }
    if (!row || row.cost === Infinity) {
      w.push('No route: failed links have cut the network between these routers.');
      return _objectSpread(_objectSpread({}, o), {}, {
        row: null,
        warn: w
      });
    }
    o.bw = Math.min.apply(Math, _toConsumableArray(row.links.map(function (li) {
      return I.LINKS[li][2];
    })));
    var best = I.bestBw(p);
    o.bestBw = best;
    if (row.ecmp > 1) {
      w.push('Equal-cost multipath: ' + row.ecmp + ' paths tie at cost ' + row.cost + '. Traffic is shared across them, even if their speeds differ (' + row.all.map(function (pa) {
        return Math.min.apply(Math, _toConsumableArray(pa.map(function (li) {
          return I.LINKS[li][2];
        }))) + ' Mb/s';
      }).join(' and ') + ' bottleneck).');
    }
    if (o.bw < best.bw) w.push('The chosen route has a ' + o.bw + ' Mb/s bottleneck, but a path with a ' + best.bw + ' Mb/s bottleneck exists. A reference bandwidth that is too low makes every fast link cost 1, so OSPF counts hops instead of speed.');
    o.warn = w;
    return o;
  },
  bestBw: function bestBw(p) {
    var I = SP.ip,
      n = I.NODES.length,
      bw = Array(n).fill(0);
    bw[p.src] = Infinity;
    var adj = _toConsumableArray(Array(n)).map(function () {
      return [];
    });
    I.LINKS.forEach(function (l, i) {
      if (p.down.includes(i)) return;
      adj[l[0]].push([l[1], l[2]]);
      adj[l[1]].push([l[0], l[2]]);
    });
    for (var k = 0; k < n; k++) {
      var _loop9 = function _loop9(u) {
        adj[u].forEach(function (_ref186) {
          var _ref187 = _slicedToArray(_ref186, 2),
            v = _ref187[0],
            b = _ref187[1];
          var x = Math.min(bw[u], b);
          if (x > bw[v]) bw[v] = x;
        });
      };
      for (var u = 0; u < n; u++) {
        _loop9(u);
      }
    }
    return {
      bw: bw[p.dst]
    };
  }
};
SP.ip.SCEN = [{
  name: 'Reference 100 Mb/s: every fast link costs 1 (default)',
  p: {}
}, {
  name: 'Reference 1 Gb/s: 10G links still cost 1',
  p: {
    ref: 1000
  }
}, {
  name: 'Reference 10 Gb/s: cost follows speed',
  p: {
    ref: 10000
  }
}, {
  name: 'Fast path fails: traffic reroutes',
  p: {
    ref: 10000,
    down: [1]
  }
}, {
  name: 'Network partitioned: no route',
  p: {
    ref: 10000,
    down: [0, 4, 6]
  }
}];
SP.opt = {
  CLS: [['B+', 'Class B+ (13 to 28 dB)', 13, 28], ['C+', 'Class C+ (17 to 32 dB)', 17, 32]],
  FMT: [['10G', '10G NRZ, 10 Gb/s', 11, 10], ['100G', '100G DP-QPSK, 100 Gb/s', 12, 100], ['200G', '200G DP-16QAM, 200 Gb/s', 19, 200], ['400G', '400G DP-16QAM, 400 Gb/s', 23, 400]],
  DEF: {
    mode: 'pon',
    cls: 'B+',
    s1: 1,
    s2: 32,
    km: 10,
    nconn: 4,
    nspl: 4,
    aUp: 0.35,
    aDn: 0.25,
    dm: 2,
    ch: 40,
    ptot: 17,
    span: 80,
    aSp: 0.22,
    lSp: 2,
    nf: 5.5,
    M: 8,
    fmt: '100G',
    dmo: 3
  },
  splitIL: function splitIL(n) {
    return n <= 1 ? 0 : LAB.fo.splitIL(n);
  },
  calcPON: function calcPON(p) {
    var O = SP.opt,
      cl = O.CLS.find(function (c) {
        return c[0] === p.cls;
      }),
      w = [];
    var sp = O.splitIL(p.s1) + O.splitIL(p.s2),
      N = p.s1 * p.s2,
      fixed = sp + p.nconn * 0.5 + p.nspl * 0.1;
    var lUp = p.aUp * p.km + fixed,
      lDn = p.aDn * p.km + fixed,
      worst = Math.max(lUp, lDn),
      mar = cl[3] - worst - p.dm;
    var maxKm = Math.min(20, Math.max(0, (cl[3] - p.dm - fixed) / Math.max(p.aUp, p.aDn)));
    var maxN = 0;
    [2, 4, 8, 16, 32, 64, 128].forEach(function (n) {
      var f = O.splitIL(n) + p.nconn * 0.5 + p.nspl * 0.1;
      if (Math.max(p.aUp, p.aDn) * p.km + f + p.dm <= cl[3]) maxN = n;
    });
    if (mar < 0) w.push('ODN loss (' + worst.toFixed(1) + ' dB) plus the ' + p.dm + ' dB design margin exceeds the ' + cl[3] + ' dB class limit: the budget is short by ' + (-mar).toFixed(1) + ' dB. Use a lower split ratio, a shorter feeder or class C+ optics.');
    if (worst < cl[2]) w.push('ODN loss is below the class minimum (' + cl[2] + ' dB): the ONU receiver may overload. Add an optical attenuator of about ' + (cl[2] - worst).toFixed(1) + ' dB.');
    if (p.km > 20) w.push('GPON limits the logical reach to 20 km (and differential distance to 20 km); longer lines need other systems.');
    var parts = [['Fiber', p.aUp * p.km], ['Connectors', p.nconn * 0.5], ['Splices', p.nspl * 0.1], ['Splitter(s)', sp]];
    return {
      cl: cl,
      sp: sp,
      N: N,
      lUp: lUp,
      lDn: lDn,
      worst: worst,
      mar: mar,
      maxKm: maxKm,
      maxN: maxN,
      share: 2488 / N,
      parts: parts,
      warn: w,
      fixed: fixed
    };
  },
  calcDWDM: function calcDWDM(p) {
    var O = SP.opt,
      w = [],
      f = O.FMT.find(function (x) {
        return x[0] === p.fmt;
      }),
      Lsp = p.aSp * p.span + p.lSp,
      Pch = p.ptot - DB(p.ch);
    var osnr = function osnr(M) {
        return 58 + Pch - Lsp - p.nf - DB(M);
      },
      o = osnr(p.M),
      req = f[2] + p.dmo,
      maxM = Math.floor(UNDB(58 + Pch - Lsp - p.nf - req));
    if (o < req) w.push('OSNR ' + o.toFixed(1) + ' dB is below the ' + req.toFixed(1) + ' dB the ' + f[1].split(',')[0] + ' transponder needs (including the margin). Use fewer spans, shorter spans or lower-order modulation.');
    if (Pch > 4) w.push('Per-channel power of ' + Pch.toFixed(1) + ' dBm is high enough for fibre nonlinearity to degrade the signal; this model ignores it, so the OSNR is optimistic.');
    if (maxM > 40) w.push('The model allows ' + maxM + ' spans, but real long-haul systems are limited long before that by fibre nonlinearity, filter narrowing in ROADMs and polarization effects, none of which are modelled.');
    if (p.ch > 96) w.push('More than 96 channels does not fit the C band at 50 GHz spacing.');
    var curve = [];
    for (var m = 1; m <= 60; m++) curve.push([m, osnr(m)]);
    return {
      Lsp: Lsp,
      Pch: Pch,
      o: o,
      req: req,
      maxM: maxM,
      reach: p.M * p.span,
      maxReach: maxM * p.span,
      cap: p.ch * f[3] / 1000,
      f: f,
      curve: curve,
      warn: w
    };
  },
  calc: function calc(p) {
    return p.mode === 'pon' ? SP.opt.calcPON(p) : SP.opt.calcDWDM(p);
  }
};
SP.opt.SCEN = [{
  name: 'GPON 1:32 at 10 km, class B+ (default)',
  p: {}
}, {
  name: 'GPON 1:64 at 15 km: budget short',
  p: {
    mode: 'pon',
    s1: 2,
    s2: 32,
    km: 15,
    cls: 'B+'
  }
}, {
  name: 'Same line with class C+ optics',
  p: {
    mode: 'pon',
    s1: 2,
    s2: 32,
    km: 15,
    cls: 'C+'
  }
}, {
  name: 'Metro DWDM: 8 spans of 80 km',
  p: {
    mode: 'dwdm',
    fmt: '100G',
    M: 8
  }
}, {
  name: '400G transponders on a long haul: OSNR too low',
  p: {
    mode: 'dwdm',
    fmt: '400G',
    M: 15
  }
}];
SP.hf = {
  LAYER: [['F2', 'F2 layer (typical height 300 km)', 300, 9], ['F1', 'F1 layer (daytime only, 200 km)', 200, 5], ['E', 'E layer (110 km)', 110, 3]],
  DEF: {
    layer: 'F2',
    h: 300,
    fo: 9,
    D: 1500,
    f: 14
  },
  hop: function hop(h, d) {
    var psi = d / REKM,
      rr = REKM / (REKM + h),
      beta = Math.atan((Math.cos(psi / 2) - rr) / Math.sin(psi / 2));
    var th = Math.asin(rr * Math.cos(beta));
    return {
      beta: beta / RAD,
      theta: th / RAD
    };
  },
  maxHop: function maxHop(h) {
    return 2 * REKM * Math.acos(REKM / (REKM + h));
  },
  muf: function muf(fo, h, d) {
    if (d < 1) return fo;
    var g = SP.hf.hop(h, d);
    return fo / Math.cos(g.theta * RAD);
  },
  skip: function skip(fo, h, f) {
    if (f <= fo) return 0;
    var c = fo / f,
      th = Math.acos(c),
      s = Math.sin(th) * (REKM + h) / REKM;
    if (s >= 1) return SP.hf.maxHop(h);
    var beta = Math.acos(s),
      psi2 = Math.PI / 2 - beta - th;
    return Math.max(0, 2 * REKM * psi2);
  },
  calc: function calc(p) {
    var H = SP.hf,
      w = [],
      Dmax = H.maxHop(p.h),
      n = Math.max(1, Math.ceil(p.D / Dmax)),
      dh = p.D / n,
      g = H.hop(p.h, dh);
    var muf = H.muf(p.fo, p.h, dh),
      fot = 0.85 * muf,
      skip = H.skip(p.fo, p.h, p.f),
      mufMax = H.muf(p.fo, p.h, Dmax),
      ok = p.f <= muf,
      pen = p.f > mufMax,
      inSkip = !pen && !ok;
    if (n > 1) w.push('The path is longer than one hop can cover (' + Dmax.toFixed(0) + ' km), so it is calculated as ' + n + ' hops of ' + dh.toFixed(0) + ' km. Real multi-hop paths are limited by the weakest hop and by ground reflection loss.');
    if (pen) w.push('The operating frequency (' + p.f + ' MHz) is above the highest MUF this layer can give at any distance (' + mufMax.toFixed(1) + ' MHz): the wave passes through the layer and is lost to space. Use a lower frequency.');else if (inSkip) w.push('The receiver is inside the skip zone: at ' + p.f + ' MHz this layer reflects the wave only beyond ' + skip.toFixed(0) + ' km per hop, but the hop here is ' + dh.toFixed(0) + ' km (MUF ' + muf.toFixed(1) + ' MHz). Lower the frequency or move the receiver farther away.');
    if (p.f < 0.5 * muf && ok) w.push('The frequency is well below the MUF. The wave is reflected, but lower frequencies suffer more D-layer absorption by day, which is not modelled here.');
    var curve = [];
    for (var d = 50; d <= Dmax; d += Dmax / 60) curve.push([d, H.muf(p.fo, p.h, d)]);
    return {
      Dmax: Dmax,
      n: n,
      dh: dh,
      beta: g.beta,
      theta: g.theta,
      muf: muf,
      mufMax: mufMax,
      fot: fot,
      skip: skip,
      ok: ok,
      pen: pen,
      inSkip: inSkip,
      curve: curve,
      warn: w
    };
  }
};
SP.hf.SCEN = [{
  name: 'Daytime F2 at 1 500 km, 14 MHz (default)',
  p: {}
}, {
  name: 'Night: low foF2, 14 MHz is dead',
  p: {
    fo: 3.5,
    f: 14,
    D: 1500
  }
}, {
  name: 'Inside the skip zone',
  p: {
    fo: 6,
    f: 12,
    D: 300
  }
}, {
  name: 'Long path: three hops',
  p: {
    fo: 10,
    f: 18,
    D: 9000
  }
}, {
  name: 'E layer (short paths only)',
  p: {
    layer: 'E',
    h: 110,
    fo: 3,
    f: 5,
    D: 600
  }
}];
SP.vhf = {
  SVC: [['mar', 'Marine VHF (channel 16 area)', 156.8, 25, 0, 5, 10], ['air', 'Airband voice (ground station to aircraft)', 125, 10, 0, 5, 10000], ['lmr', 'Land mobile, UHF 450 MHz (handheld)', 450, 4, 0, 1.5, 30], ['tetra', 'TETRA 400 MHz (vehicle to base)', 390, 10, 0, 2, 45], ['ais', 'AIS, 162 MHz (ship to ship)', 162, 12.5, 0, 15, 15]],
  DEF: {
    f: 156.8,
    ptx: 25,
    gt: 3,
    gr: 3,
    loss: 2,
    sens: -107,
    margin: 10,
    h1: 30,
    h2: 5,
    k: 1.333,
    clutter: 0,
    d: 15
  },
  horizon: function horizon(h1, h2, k) {
    return 3.57 * (Math.sqrt(k * h1) + Math.sqrt(k * h2));
  },
  pl: function pl(p, dkm) {
    var fs = 20 * lgx(p.f) + 20 * lgx(dkm) + FSPL_MHZ_KM,
      tr = 40 * lgx(dkm * 1000) - 20 * lgx(p.h1) - 20 * lgx(p.h2);
    return Math.max(fs, tr) + p.clutter;
  },
  fsOnly: function fsOnly(p, dkm) {
    return 20 * lgx(p.f) + 20 * lgx(dkm) + FSPL_MHZ_KM + p.clutter;
  },
  calc: function calc(p) {
    var V = SP.vhf,
      w = [],
      pt = DB(p.ptx * 1000),
      eirp = pt + p.gt - p.loss,
      lmax = eirp + p.gr - p.sens - p.margin;
    var lo = 0.001,
      hi = 3000;
    for (var i = 0; i < 80; i++) {
      var m = (lo + hi) / 2;
      V.pl(p, m) > lmax ? hi = m : lo = m;
    }
    var rl = lo,
      hz = V.horizon(p.h1, p.h2, p.k),
      rng = Math.min(rl, hz),
      lim = rl < hz ? 'transmit power and receiver sensitivity' : 'the radio horizon (earth curvature)';
    var L = V.pl(p, p.d),
      rssi = eirp + p.gr - L,
      mar = rssi - p.sens,
      lam = 299.792458 / p.f,
      dx = 4 * Math.PI * p.h1 * p.h2 / lam / 1000;
    if (p.d > hz) w.push('The test distance (' + p.d + ' km) is beyond the radio horizon (' + hz.toFixed(1) + ' km). The path is obstructed by the earth: the signal there is diffracted and falls off much faster than this model shows.');else if (mar < 0) w.push('At ' + p.d + ' km the signal is ' + (-mar).toFixed(1) + ' dB below the sensitivity.');
    if (rl > hz * 1.05) w.push('The radio horizon, not the link budget, limits this system: more power would not extend the range. Raise an antenna to gain range.');
    return {
      eirp: eirp,
      lmax: lmax,
      rl: rl,
      hz: hz,
      rng: rng,
      lim: lim,
      L: L,
      rssi: rssi,
      mar: mar,
      dx: dx,
      lam: lam,
      warn: w
    };
  }
};
SP.vhf.SCEN = [{
  name: 'Marine VHF, coast station to ship (default)',
  p: {}
}, {
  name: 'Airband: tower to an aircraft at 10 000 m',
  p: {
    f: 125,
    ptx: 10,
    gt: 3,
    gr: 0,
    loss: 2,
    sens: -100,
    margin: 10,
    h1: 30,
    h2: 10000,
    d: 200
  }
}, {
  name: 'Handheld UHF radio in a city',
  p: {
    f: 450,
    ptx: 4,
    gt: 0,
    gr: 2,
    loss: 0,
    sens: -110,
    margin: 10,
    h1: 1.5,
    h2: 30,
    clutter: 20,
    d: 3
  }
}, {
  name: 'TETRA vehicle to base station',
  p: {
    f: 390,
    ptx: 10,
    gt: 3,
    gr: 9,
    loss: 2,
    sens: -112,
    margin: 10,
    h1: 2,
    h2: 45,
    clutter: 10,
    d: 15
  }
}, {
  name: 'Power-limited: weak radio over open sea',
  p: {
    f: 162,
    ptx: 1,
    gt: 0,
    gr: 0,
    loss: 2,
    sens: -100,
    margin: 10,
    h1: 15,
    h2: 15,
    d: 20
  }
}];
SP.emc = {
  limit: function limit(f, g) {
    if (f < 10) return NaN;
    if (f < 400) return g === 'gp' ? 2 : 10;
    if (f <= 2000) return g === 'gp' ? f / 200 : f / 40;
    return g === 'gp' ? 10 : 50;
  },
  DEF: {
    mode: 'exp',
    f: 1800,
    ptx: 40,
    gain: 17,
    loss: 2,
    nsec: 3,
    refl: true,
    grp: 'gp',
    D: 2.6,
    d: 10,
    eirp: 30,
    bw: 200,
    nf: 6,
    gv: 3,
    fdr: 30,
    extra: 10,
    ic: -6,
    dist: 100,
    fi: 900
  },
  calcExp: function calcExp(p) {
    var E = SP.emc,
      w = [],
      eirpW = p.ptx * UNDB(p.gain - p.loss),
      rf = p.refl ? 2.56 : 1,
      lim = E.limit(p.f, p.grp);
    var Sd = function Sd(d) {
        return eirpW * p.nsec * rf / (4 * Math.PI * d * d);
      },
      S = Sd(p.d),
      dc = Math.sqrt(eirpW * p.nsec * rf / (4 * Math.PI * lim)),
      lam = 299.792458 / p.f,
      ff = 2 * p.D * p.D / lam;
    var pct = S / lim * 100,
      V = Math.sqrt(S * ETA0);
    if (p.f < 10) w.push('The ICNIRP 1998 reference levels start at 10 MHz.');
    if (p.nsec > 1) w.push('Summing ' + p.nsec + ' identical transmitters assumes all ' + p.nsec + ' are co-boresighted in the same main beam (e.g. carriers sharing one sector). Do not set this to the number of 120° cellular sectors, which point in different directions.');
    if (p.d < ff) w.push('The evaluation point (' + p.d + ' m) is inside the antenna\'s near field (below 2D²/λ = ' + ff.toFixed(1) + ' m). There the true on-axis power density is usually lower than this far-field formula gives, so the result is conservative but not accurate; use measurement or a near-field method for a real assessment.');
    if (pct > 100) w.push('Power density is ' + pct.toFixed(0) + ' % of the limit at ' + p.d + ' m: keep people at least ' + dc.toFixed(1) + ' m away from the main beam.');
    if (p.f < 400) w.push('Below 400 MHz the limit is tied to the electric field in the near zone; the power-density approach is a conservative guide only.');
    var curve = [];
    for (var i = 0; i <= 40; i++) {
      var d = Math.pow(10, lgx(0.5) + i * (lgx(500) - lgx(0.5)) / 40);
      curve.push([d, Sd(d)]);
    }
    return {
      eirpW: eirpW,
      eirpDb: DB(eirpW * 1000),
      S: S,
      lim: lim,
      pct: pct,
      dc: dc,
      ff: ff,
      V: V,
      rf: rf,
      curve: curve,
      warn: w
    };
  },
  calcCo: function calcCo(p) {
    var E = SP.emc,
      w = [],
      lam = 299.792458 / p.fi,
      N = K_T0_DBM_HZ + DB(p.bw * 1e3) + p.nf,
      pl = function pl(d) {
        return 20 * lgx(p.fi) + 20 * lgx(d / 1000) + FSPL_MHZ_KM;
      };
    var I = p.eirp + p.gv - pl(p.dist) - p.fdr - p.extra,
      IN = I - N,
      rise = DB(1 + UNDB(IN));
    var Lreq = p.eirp + p.gv - p.fdr - p.extra - N - p.ic,
      dreq = Math.pow(10, (Lreq - 20 * lgx(p.fi) - FSPL_MHZ_KM) / 20) * 1000;
    if (IN > p.ic) w.push('Interference is ' + IN.toFixed(1) + ' dB relative to the receiver noise, above the ' + p.ic + ' dB criterion. The receiver loses about ' + rise.toFixed(1) + ' dB of sensitivity. Increase the separation to ' + dreq.toFixed(0) + ' m, add filtering or reduce the interferer power.');
    if (p.dist < lam) w.push('The separation is under one wavelength: free-space loss does not apply in the near field.');
    w.push('Free-space loss is assumed, so the required separation is an upper bound. Terrain, buildings and the radio horizon usually shorten it.');
    var curve = [];
    for (var i = 0; i <= 40; i++) {
      var d = Math.pow(10, lgx(1) + i * (lgx(20000) - lgx(1)) / 40);
      curve.push([d, p.eirp + p.gv - pl(d) - p.fdr - p.extra - N]);
    }
    return {
      N: N,
      I: I,
      IN: IN,
      rise: rise,
      dreq: dreq,
      curve: curve,
      lam: lam,
      warn: w
    };
  },
  calc: function calc(p) {
    return p.mode === 'exp' ? SP.emc.calcExp(p) : SP.emc.calcCo(p);
  }
};
SP.emc.SCEN = [{
  name: '3-sector 1800 MHz base station (default)',
  p: {}
}, {
  name: '900 MHz rooftop site, occupational limit',
  p: {
    f: 900,
    ptx: 40,
    gain: 15,
    loss: 2,
    nsec: 3,
    grp: 'oc',
    d: 4,
    D: 2.6
  }
}, {
  name: '5G mid-band small cell, 3.5 GHz',
  p: {
    f: 3500,
    ptx: 10,
    gain: 24,
    loss: 1,
    nsec: 1,
    grp: 'gp',
    D: 0.5,
    d: 8
  }
}, {
  name: 'Interference: wireless mic near a receiver',
  p: {
    mode: 'co',
    eirp: 30,
    gv: 3,
    fdr: 30,
    extra: 10,
    bw: 200,
    nf: 6,
    fi: 900,
    dist: 100,
    ic: -6
  }
}, {
  name: 'Co-channel interferer 1 km away',
  p: {
    mode: 'co',
    eirp: 43,
    gv: 10,
    fdr: 0,
    extra: 0,
    bw: 5000,
    nf: 5,
    fi: 2100,
    dist: 1000,
    ic: -6
  }
}];
SP.sec = {
  ALG: [['des', 'DES, 56-bit key', 56], ['3des', 'Triple DES (2-key or 3-key, about 112 bits)', 112], ['a128', 'AES-128', 128], ['a192', 'AES-192', 192], ['a256', 'AES-256', 256], ['rsa', 'RSA-2048 (about 112-bit strength)', 112], ['ecc', 'ECC P-256 (about 128-bit strength)', 128]],
  CHARS: [[10, 'Digits only (10)'], [26, 'Lower case letters (26)'], [52, 'Upper and lower case (52)'], [62, 'Letters and digits (62)'], [94, 'All printable ASCII (94)']],
  NIST: [[112, 2048, '224 to 255'], [128, 3072, '256 to 383'], [192, 7680, '384 to 511'], [256, 15360, '512 and up']],
  DEF: {
    mode: 'key',
    src: 'alg',
    alg: 'a128',
    bits: 128,
    len: 10,
    cs: 94,
    rate: 1e12,
    p: 23,
    g: 5,
    a: 6,
    b: 15
  },
  isPrime: function isPrime(n) {
    if (n < 2) return false;
    if (n % 2 === 0) return n === 2;
    for (var i = 3; i * i <= n; i += 2) if (n % i === 0) return false;
    return true;
  },
  powmod: function powmod(b, e, m) {
    var r = 1;
    b %= m;
    while (e > 0) {
      if (e & 1) r = r * b % m;
      b = b * b % m;
      e = Math.floor(e / 2);
    }
    return r;
  },
  order: function order(g, p) {
    var x = g % p,
      k = 1;
    while (x !== 1 && k <= p) {
      x = x * g % p;
      k++;
    }
    return k;
  },
  calcKey: function calcKey(p) {
    var S = SP.sec,
      w = [];
    var bits = p.bits;
    if (p.src === 'alg') bits = S.ALG.find(function (a) {
      return a[0] === p.alg;
    })[2];else if (p.src === 'pwd') bits = p.len * Math.log2(p.cs);
    var logSec = (bits - 1) * Math.log10(2) - Math.log10(p.rate),
      secs = Math.pow(10, Math.min(logSec, 300)),
      logYears = logSec - Math.log10(86400 * 365.25);
    var nist = S.NIST.find(function (n) {
      return bits <= n[0];
    }) || S.NIST[3];
    if (logYears < 0) w.push('A search at this rate finishes in ' + SP.dur(secs) + '. This key does not protect anything of value.');else if (logYears < 8) w.push('At ' + p.rate.toExponential(0) + ' guesses per second the average search takes ' + SP.dur(secs) + '. Rates grow with hardware, and the key must protect data for its whole lifetime.');
    if (p.src === 'alg' && ['rsa', 'ecc'].includes(p.alg)) w.push('RSA and elliptic-curve keys are not searched by brute force: they fall to factoring or discrete-log attacks, so their strength is the equivalent symmetric strength shown here.');
    if (p.src === 'pwd' && bits < 64) w.push('A password with ' + bits.toFixed(0) + ' bits of entropy is weak against offline guessing, even with a slow hash. Real passwords are far less random than this ideal figure.');
    var curve = [];
    for (var b = 32; b <= 256; b += 4) curve.push([b, (b - 1) * Math.log10(2) - Math.log10(p.rate) - Math.log10(86400 * 365.25)]);
    return {
      bits: bits,
      secs: secs,
      logYears: logYears,
      nist: nist,
      birthday: bits / 2,
      curve: curve,
      warn: w
    };
  },
  calcDH: function calcDH(p) {
    var S = SP.sec,
      w = [],
      pr = S.isPrime(p.p);
    var A = 0,
      B = 0,
      Ka = 0,
      Kb = 0,
      ord = 0,
      eve = 0;
    if (!pr) w.push(p.p + ' is not prime. Diffie-Hellman needs a prime modulus.');
    if (p.g >= p.p || p.a >= p.p || p.b >= p.p) w.push('g, a and b must be smaller than p.');
    if (pr && p.g < p.p && p.a < p.p && p.b < p.p) {
      A = S.powmod(p.g, p.a, p.p);
      B = S.powmod(p.g, p.b, p.p);
      Ka = S.powmod(B, p.a, p.p);
      Kb = S.powmod(A, p.b, p.p);
      ord = S.order(p.g, p.p);
      var x = 1;
      for (eve = 1; eve <= ord; eve++) {
        x = x * p.g % p.p;
        if (x === A) break;
      }
      if (ord < p.p - 1) w.push('g has order ' + ord + ', not ' + (p.p - 1) + ': it generates only ' + ord + ' of the ' + (p.p - 1) + ' possible values, so an eavesdropper has fewer keys to search. Choose a primitive root.');
      if (A === 1 || B === 1) w.push('A public value of 1 means the shared key is always 1: no secrecy at all.');
    }
    w.push('Toy sizes only. Real systems use primes of 2048 bits or more (or elliptic curves), where finding a private exponent from the public value is infeasible.');
    return {
      pr: pr,
      A: A,
      B: B,
      Ka: Ka,
      Kb: Kb,
      same: Ka === Kb && pr,
      ord: ord,
      eve: eve,
      warn: w
    };
  },
  calc: function calc(p) {
    return p.mode === 'key' ? SP.sec.calcKey(p) : SP.sec.calcDH(p);
  }
};
SP.sec.SCEN = [{
  name: 'AES-128 against a trillion guesses per second (default)',
  p: {}
}, {
  name: 'DES: broken by brute force',
  p: {
    src: 'alg',
    alg: 'des',
    rate: 1e12
  }
}, {
  name: 'A 10-character password, offline attack',
  p: {
    src: 'pwd',
    len: 10,
    cs: 94,
    rate: 1e10
  }
}, {
  name: 'Short numeric PIN, offline',
  p: {
    src: 'pwd',
    len: 6,
    cs: 10,
    rate: 1e9
  }
}, {
  name: 'Diffie-Hellman with p = 23 (textbook)',
  p: {
    mode: 'dh',
    p: 23,
    g: 5,
    a: 6,
    b: 15
  }
}, {
  name: 'Diffie-Hellman with a poor generator',
  p: {
    mode: 'dh',
    p: 101,
    g: 10,
    a: 7,
    b: 13
  }
}];
SP.chal = {
  sat: function sat(seed) {
    var r = LU.rng(seed * 5 + 2),
      pick = function pick(a) {
        return a[Math.floor(r() * a.length)];
      },
      S = SP.sat,
      f2 = function f2(x) {
        var d = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : 1;
        return x.toFixed(d);
      };
    var orb = pick([['geostationary', 35786], ['medium-orbit', 8063], ['low-orbit', 1200]]),
      el = pick([15, 25, 35, 45, 60]),
      bd = pick([['Ku', 12], ['C', 4], ['Ka', 20]]);
    var D = pick([0.9, 1.2, 1.8, 2.4]),
      eirp = pick([46, 48, 50, 52]),
      T = pick([100, 120, 150]),
      eta = 0.65,
      lo = 0.5;
    var h = orb[1],
      f = bd[1],
      d = S.slant(h, el),
      fs = 92.45 + 20 * lgx(f) + 20 * lgx(d),
      G = S.dishGain(D, f, eta),
      GT = G - DB(T),
      cn0 = eirp - fs - lo + GT + 228.6,
      delay = 2 * d / CKM * 1000;
    return {
      id: 'sat',
      title: 'Downlink budget from a ' + orb[0] + ' satellite',
      story: 'A ' + orb[0] + ' satellite (' + h.toLocaleString('en-US') + ' km altitude) transmits a ' + bd[0] + '-band downlink at ' + f + ' GHz. A ground terminal sees it at ' + el + ' degrees elevation. Find the slant range, the free-space loss, the terminal figure of merit G/T and the downlink C/N0 in clear sky. Also find the time a signal takes to go up and come back down.',
      given: [['Earth radius', '6371 km'], ['Satellite EIRP', eirp + ' dBW'], ['Dish diameter, efficiency', D + ' m, 65 %'], ['System noise temperature', T + ' K'], ['Other losses (gas, pointing)', lo + ' dB'], ['Boltzmann constant', '-228.6 dBW/K/Hz'], ['Slant range', 'd = sqrt((Re+h)^2 - (Re cos E)^2) - Re sin E']],
      parts: [{
        id: 'd',
        label: 'Slant range',
        unit: 'km',
        ans: d,
        tol: Math.max(5, d * 0.005),
        dp: 0
      }, {
        id: 'l',
        label: 'Free-space path loss',
        unit: 'dB',
        ans: fs,
        tol: 0.2
      }, {
        id: 'g',
        label: 'Terminal G/T',
        unit: 'dB/K',
        ans: GT,
        tol: 0.3
      }, {
        id: 'c',
        label: 'Downlink C/N0',
        unit: 'dB-Hz',
        ans: cn0,
        tol: 0.5
      }, {
        id: 't',
        label: 'Up-and-down propagation time (2d/c)',
        unit: 'ms',
        ans: delay,
        tol: Math.max(1, delay * 0.01),
        dp: 0
      }],
      steps: ['d = sqrt((' + 6371 + ' + ' + h + ')^2 - (6371 cos ' + el + ')^2) - 6371 sin ' + el + ' = ' + f2(d, 0) + ' km', 'FSPL = 92.45 + 20 log10(' + f + ') + 20 log10(' + f2(d, 0) + ') = ' + f2(fs, 2) + ' dB', 'Dish gain = 10 log10(0.65 (pi x ' + D + ' x ' + f + 'e9 / 299792458)^2) = ' + f2(G, 2) + ' dBi; G/T = ' + f2(G, 2) + ' - 10 log10(' + T + ') = ' + f2(GT, 2) + ' dB/K', 'C/N0 = EIRP - FSPL - losses + G/T - k = ' + eirp + ' - ' + f2(fs, 2) + ' - ' + lo + ' + ' + f2(GT, 2) + ' + 228.6 = ' + f2(cn0, 2) + ' dB-Hz', 'Time = 2 x ' + f2(d, 0) + ' km / 299 792 km/s = ' + f2(delay, 1) + ' ms'],
      hint: 'Work in dB. The distance in the path loss is the slant range, not the altitude. G/T uses the noise temperature in kelvin converted to dB.'
    };
  },
  tel: function tel(seed) {
    var r = LU.rng(seed * 3 + 9),
      pick = function pick(a) {
        return a[Math.floor(r() * a.length)];
      },
      T = SP.tel,
      f2 = function f2(x) {
        var d = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : 1;
        return x.toFixed(d);
      };
    var kind = pick(['hand', 'dim']);
    if (kind === 'hand') {
      var _N3 = pick([3, 4]),
        lam = pick([60, 90, 120, 150]),
        hold = pick([60, 90, 120, 180]),
        A = lam * hold / 3600;
      var terms = [];
      var sum = 0;
      for (var k = 0; k <= _N3; k++) {
        var t = Math.pow(A, k);
        for (var j = 2; j <= k; j++) t /= j;
        terms.push(t);
        sum += t;
      }
      var B = terms[_N3] / sum,
        carried = A * (1 - B),
        lost = lam * B;
      return {
        id: 'tel-hand',
        title: 'Blocking on a small trunk group',
        story: 'A group of ' + _N3 + ' circuits receives ' + lam + ' call attempts in the busy hour. The mean call lasts ' + hold + ' s. Calls that find all circuits busy are cleared (Erlang B). Find the offered traffic, the blocking probability, the traffic actually carried and the number of calls lost per hour.',
        given: [['Circuits', _N3], ['Call attempts', lam + ' per busy hour'], ['Mean holding time', hold + ' s'], ['Erlang B', 'B = (A^N / N!) / sum for k = 0..N of (A^k / k!)']],
        parts: [{
          id: 'a',
          label: 'Offered traffic A',
          unit: 'E',
          ans: A,
          tol: 0.02,
          dp: 3
        }, {
          id: 'b',
          label: 'Blocking probability',
          unit: '%',
          ans: B * 100,
          tol: 0.3
        }, {
          id: 'c',
          label: 'Carried traffic',
          unit: 'E',
          ans: carried,
          tol: 0.03,
          dp: 3
        }, {
          id: 'd',
          label: 'Calls lost per hour',
          unit: '',
          ans: lost,
          tol: 0.6
        }],
        steps: ['A = ' + lam + ' x ' + hold + ' / 3600 = ' + f2(A, 3) + ' E', 'Terms A^k/k! for k = 0..' + _N3 + ': ' + terms.map(function (t) {
          return f2(t, 4);
        }).join(', ') + '; sum = ' + f2(sum, 4), 'B = ' + f2(terms[_N3], 4) + ' / ' + f2(sum, 4) + ' = ' + f2(B * 100, 2) + ' %', 'Carried = A (1 - B) = ' + f2(carried, 3) + ' E; lost calls = ' + lam + ' x ' + f2(B, 4) + ' = ' + f2(lost, 1) + ' per hour'],
        hint: 'A = calls per hour x hold time in hours. Add the terms of the sum one by one; the last term is the numerator.'
      };
    }
    var A0 = pick([4, 6, 8, 10, 15, 20, 30]),
      gos = pick([1, 2, 5]);
    var N = T.needB(A0, gos / 100),
      Bn = T.erlB(N, A0),
      Bm = T.erlB(N - 1, A0);
    return {
      id: 'tel-dim',
      title: 'Size a trunk group for a grade of service',
      story: 'A switch must carry ' + A0 + ' Erlangs of offered traffic with a blocking probability of no more than ' + gos + ' %. Use the Erlang B mode of the simulator (or a table) to find the smallest number of circuits, then check the blocking with one circuit fewer.',
      given: [['Offered traffic', A0 + ' E'], ['Target blocking', gos + ' %'], ['Model', 'Erlang B, blocked calls cleared']],
      parts: [{
        id: 'n',
        label: 'Smallest number of circuits',
        unit: '',
        ans: N,
        tol: 0.01,
        dp: 0
      }, {
        id: 'b',
        label: 'Blocking with that many circuits',
        unit: '%',
        ans: Bn * 100,
        tol: 0.1
      }, {
        id: 'm',
        label: 'Blocking with one circuit fewer',
        unit: '%',
        ans: Bm * 100,
        tol: 0.1
      }],
      steps: ['Increase N until B(N, ' + A0 + ') is at or below ' + gos + ' %.', 'B(' + N + ', ' + A0 + ') = ' + f2(Bn * 100, 2) + ' %, which meets the target.', 'B(' + (N - 1) + ', ' + A0 + ') = ' + f2(Bm * 100, 2) + ' %, which is above ' + gos + ' %, so ' + N + ' circuits is the minimum.'],
      hint: 'Set the simulator to Erlang B, enter calls per hour and a hold time that give this traffic (A = calls x seconds / 3600), and step the circuit count.'
    };
  },
  rad: function rad(seed) {
    var r = LU.rng(seed * 7 + 4),
      pick = function pick(a) {
        return a[Math.floor(r() * a.length)];
      },
      R = SP.rad,
      f2 = function f2(x) {
        var d = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : 1;
        return x.toFixed(d);
      };
    var f = pick([1.3, 3, 5.6, 9.4]),
      pk = pick([100, 250, 500, 1000]),
      D = pick([2, 3, 4, 5]),
      sig = pick([1, 2, 5, 10]),
      tau = pick([0.5, 1, 2]),
      nf = pick([3, 4, 5]),
      L = pick([4, 6]),
      snr = 13,
      prf = pick([500, 800, 1000, 2000]);
    var l = R.lam(f),
      G = DB(0.6 * Math.pow(Math.PI * D / l, 2)),
      N = KBOLTZ + DB(290) + DB(1e6 / tau) + nf,
      sg = DB(sig);
    var Rm = Math.pow(10, (DB(pk * 1000) + 2 * G + 20 * lgx(l) + sg - 30 * lgx(4 * Math.PI) - L - N - snr) / 40) / 1000,
      Ru = CKM / (2 * prf),
      dR = 150 * tau;
    return {
      id: 'rad',
      title: 'Detection range of a pulsed radar',
      story: 'A pulsed radar at ' + f + ' GHz transmits ' + pk + ' kW peak power through a ' + D + ' m dish (60 % efficiency). It looks for a target of ' + sig + ' m2. The receiver bandwidth is 1/pulse width. A single-pulse SNR of ' + snr + ' dB is needed for detection. Find the wavelength, antenna gain, noise power, maximum range, unambiguous range and range resolution.',
      given: [['Frequency', f + ' GHz'], ['Peak power', pk + ' kW'], ['Dish diameter', D + ' m, efficiency 0.6'], ['Target cross-section', sig + ' m2 (' + f2(sg, 1) + ' dBsm)'], ['Pulse width', tau + ' us'], ['PRF', prf + ' Hz'], ['Receiver noise figure', nf + ' dB'], ['System losses', L + ' dB'], ['Required SNR', snr + ' dB'], ['Noise power', 'N = k T0 B F, with T0 = 290 K'], ['Range equation', 'Pr = Pt G^2 lambda^2 sigma / ((4 pi)^3 R^4 L)']],
      parts: [{
        id: 'l',
        label: 'Wavelength',
        unit: 'm',
        ans: l,
        tol: 0.0005,
        dp: 4
      }, {
        id: 'g',
        label: 'Antenna gain',
        unit: 'dBi',
        ans: G,
        tol: 0.25
      }, {
        id: 'n',
        label: 'Noise power',
        unit: 'dBW',
        ans: N,
        tol: 0.3
      }, {
        id: 'r',
        label: 'Maximum range',
        unit: 'km',
        ans: Rm,
        tol: Math.max(0.5, Rm * 0.02)
      }, {
        id: 'u',
        label: 'Unambiguous range',
        unit: 'km',
        ans: Ru,
        tol: Math.max(0.3, Ru * 0.01)
      }, {
        id: 'd',
        label: 'Range resolution',
        unit: 'm',
        ans: dR,
        tol: 1,
        dp: 0
      }],
      steps: ['lambda = 0.2998 / ' + f + ' = ' + f2(l, 4) + ' m', 'G = 10 log10(0.6 (pi x ' + D + ' / ' + f2(l, 4) + ')^2) = ' + f2(G, 2) + ' dBi', 'N = -228.6 + 10 log10(290) + 10 log10(1/' + tau + 'e-6) + ' + nf + ' = ' + f2(N, 2) + ' dBW', 'R^4 = Pt G^2 lambda^2 sigma / ((4 pi)^3 L N SNR): 10 log10(R^4) = ' + f2(DB(pk * 1000), 1) + ' + ' + f2(2 * G, 1) + ' + ' + f2(20 * lgx(l), 1) + ' + ' + f2(sg, 1) + ' - ' + f2(30 * lgx(4 * Math.PI), 1) + ' - ' + L + ' - (' + f2(N, 1) + ') - ' + snr + ' = ' + f2(40 * lgx(Rm * 1000), 1) + ' dB, so R = ' + f2(Rm, 1) + ' km', 'R_u = c / (2 PRF) = 299 792 / (2 x ' + prf + ') = ' + f2(Ru, 1) + ' km', 'dR = c tau / 2 = 150 m per microsecond x ' + tau + ' = ' + f2(dR, 0) + ' m'],
      hint: 'Do everything in dB. Put the range term on its own side: 40 log10(R in m) equals the sum of the other terms.'
    };
  },
  wl: function wl(seed) {
    var r = LU.rng(seed * 11 + 6),
      pick = function pick(a) {
        return a[Math.floor(r() * a.length)];
      },
      W = SP.wl,
      f2 = function f2(x) {
        var d = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : 1;
        return x.toFixed(d);
      };
    var sf = pick([7, 8, 9, 10, 11, 12]),
      bw = 125,
      nf = pick([5, 6, 7]),
      tx = pick([10, 14]),
      gt = pick([0, 2]),
      gr = pick([2, 3]),
      n = pick([2.7, 3, 3.5]),
      fade = pick([6, 8, 10]),
      f = 868;
    var snr = W.SNRSF[sf],
      sens = -174 + DB(bw * 1e3) + nf + snr,
      Ts = Math.pow(2, sf) / (bw * 1e3) * 1000,
      rb = sf * bw * 1e3 / Math.pow(2, sf) * 0.8 / 1000;
    var Lmax = tx + gt + gr - sens - fade,
      d0 = 20 * lgx(f) - 27.55,
      rng = Math.pow(10, (Lmax - d0) / (10 * n));
    return {
      id: 'wl',
      title: 'Range of a LoRa sensor',
      story: 'A LoRa node uses spreading factor ' + sf + ' in a ' + bw + ' kHz channel at ' + f + ' MHz. The gateway receiver has a ' + nf + ' dB noise figure. Find the receiver sensitivity, the symbol time, the raw bit rate (coding rate 4/5), the largest allowable path loss and the range with a log-distance model.',
      given: [['Transmit power', tx + ' dBm'], ['Antenna gains', gt + ' dBi (node), ' + gr + ' dBi (gateway)'], ['Required SNR at SF' + sf, snr + ' dB'], ['Path-loss model', 'PL = 20 log10(f in MHz) - 27.55 + 10 n log10(d in m)'], ['Path-loss exponent n', n], ['Fade margin', fade + ' dB'], ['Sensitivity', 'S = -174 + 10 log10(BW) + NF + SNR']],
      parts: [{
        id: 's',
        label: 'Receiver sensitivity',
        unit: 'dBm',
        ans: sens,
        tol: 0.3
      }, {
        id: 't',
        label: 'Symbol time 2^SF / BW',
        unit: 'ms',
        ans: Ts,
        tol: Math.max(0.02, Ts * 0.01),
        dp: 2
      }, {
        id: 'b',
        label: 'Bit rate SF x (BW / 2^SF) x 4/5',
        unit: 'kb/s',
        ans: rb,
        tol: Math.max(0.03, rb * 0.02),
        dp: 2
      }, {
        id: 'l',
        label: 'Largest path loss',
        unit: 'dB',
        ans: Lmax,
        tol: 0.4
      }, {
        id: 'r',
        label: 'Range',
        unit: 'm',
        ans: rng,
        tol: Math.max(5, rng * 0.04),
        dp: 0
      }],
      steps: ['S = -174 + 10 log10(' + bw + 'e3) + ' + nf + ' + (' + snr + ') = ' + f2(sens, 2) + ' dBm', 'Tsym = 2^' + sf + ' / ' + bw + ' kHz = ' + f2(Ts, 2) + ' ms', 'Rb = ' + sf + ' x ' + bw + '000 / ' + Math.pow(2, sf) + ' x 0.8 = ' + f2(rb * 1000, 0) + ' b/s', 'PL_max = ' + tx + ' + ' + gt + ' + ' + gr + ' - (' + f2(sens, 2) + ') - ' + fade + ' = ' + f2(Lmax, 2) + ' dB', 'PL at 1 m = 20 log10(' + f + ') - 27.55 = ' + f2(d0, 2) + ' dB, so d = 10^((' + f2(Lmax, 2) + ' - ' + f2(d0, 2) + ') / (10 x ' + n + ')) = ' + f2(rng, 0) + ' m'],
      hint: 'Sensitivity first, then the link budget in dB. Solve the path-loss equation for distance with the path loss at 1 m as the starting point.'
    };
  },
  mimo: function mimo(seed) {
    var r = LU.rng(seed * 13 + 8),
      pick = function pick(a) {
        return a[Math.floor(r() * a.length)];
      },
      f2 = function f2(x) {
        var d = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : 1;
        return x.toFixed(d);
      };
    if (r() < 0.5) {
      var _N4 = pick([4, 8, 16, 32]),
        th = pick([10, 20, 30, 40]),
        _B = pick([10, 20, 40]),
        _snr = pick([10, 15, 20, 25]);
      var G = DB(_N4),
        hp = 101.6 / _N4,
        psi = 180 * Math.sin(th * Math.PI / 180),
        nul = Math.asin(2 / _N4) * 180 / Math.PI;
      return {
        id: 'mimo-bf',
        title: 'A half-wavelength array',
        story: 'A base station uses a uniform linear array of ' + _N4 + ' isotropic elements spaced half a wavelength apart. Find the array gain at broadside, the half-power beamwidth, the phase step between neighbouring elements needed to steer the beam to ' + th + ' degrees, and the angle of the first null from broadside.',
        given: [['Elements', _N4], ['Spacing', 'd = lambda / 2'], ['Steering angle', th + ' degrees from broadside'], ['Rules of thumb', 'HPBW = 0.886 lambda / (N d) rad; first null at sin(theta) = lambda / (N d); step = 360 (d/lambda) sin(theta0)']],
        parts: [{
          id: 'g',
          label: 'Array gain over one element',
          unit: 'dB',
          ans: G,
          tol: 0.1
        }, {
          id: 'h',
          label: 'Half-power beamwidth (broadside)',
          unit: 'deg',
          ans: hp,
          tol: Math.max(0.3, hp * 0.03)
        }, {
          id: 'p',
          label: 'Phase step between elements',
          unit: 'deg',
          ans: psi,
          tol: 0.6
        }, {
          id: 'n',
          label: 'First null from broadside',
          unit: 'deg',
          ans: nul,
          tol: Math.max(0.3, nul * 0.03)
        }],
        steps: ['Gain = 10 log10(' + _N4 + ') = ' + f2(G, 2) + ' dB (equal power, half-wave spacing)', 'HPBW = 0.886 / (' + _N4 + ' x 0.5) rad = ' + f2(0.886 / (_N4 * 0.5), 4) + ' rad = ' + f2(hp, 1) + ' degrees', 'Phase step = 360 x 0.5 x sin(' + th + ') = ' + f2(psi, 1) + ' degrees', 'sin(theta) = 1 / (N x 0.5) = ' + f2(2 / _N4, 4) + ', so theta = ' + f2(nul, 1) + ' degrees'],
        hint: 'With half-wave spacing d/lambda is 0.5. Convert radians to degrees at the end.'
      };
    }
    var n = pick([2, 3, 4]),
      snr = pick([10, 15, 20, 25]),
      B = pick([10, 20, 40]),
      rho = Math.pow(10, snr / 10),
      Cs = Math.log2(1 + rho),
      Cm = n * Math.log2(1 + rho);
    return {
      id: 'mimo-cap',
      title: 'Capacity of an ideal MIMO channel',
      story: 'A ' + n + ' x ' + n + ' link has ' + n + ' independent, equal-strength spatial paths (an ideal orthogonal channel). The average receive SNR of each stream is ' + snr + ' dB and the channel is ' + B + ' MHz wide. Compare the Shannon capacity of one antenna pair with the ideal ' + n + ' x ' + n + ' link.',
      given: [['Bandwidth', B + ' MHz'], ['SNR per stream', snr + ' dB'], ['Shannon', 'C = B log2(1 + SNR) per stream'], ['Streams', n]],
      parts: [{
        id: 'a',
        label: 'SNR as a power ratio',
        unit: '',
        ans: rho,
        tol: Math.max(0.1, rho * 0.005)
      }, {
        id: 'b',
        label: 'Single-antenna spectral efficiency',
        unit: 'b/s/Hz',
        ans: Cs,
        tol: 0.05,
        dp: 2
      }, {
        id: 'c',
        label: 'Ideal MIMO spectral efficiency',
        unit: 'b/s/Hz',
        ans: Cm,
        tol: 0.1,
        dp: 2
      }, {
        id: 'd',
        label: 'Ideal MIMO throughput',
        unit: 'Mb/s',
        ans: Cm * B,
        tol: Math.max(0.6, Cm * B * 0.01)
      }],
      steps: ['SNR = 10^(' + snr + '/10) = ' + f2(rho, 1), 'C1 = log2(1 + ' + f2(rho, 1) + ') = ' + f2(Cs, 3) + ' b/s/Hz', 'C = ' + n + ' x ' + f2(Cs, 3) + ' = ' + f2(Cm, 3) + ' b/s/Hz (each stream adds its own capacity)', 'Throughput = ' + f2(Cm, 3) + ' x ' + B + ' = ' + f2(Cm * B, 1) + ' Mb/s. A real, correlated channel gives less; compare the simulator.'],
      hint: 'Convert the SNR to a ratio first. With independent equal streams the capacities add.'
    };
  },
  ip: function ip(seed) {
    var r = LU.rng(seed * 17 + 3),
      pick = function pick(a) {
        return a[Math.floor(r() * a.length)];
      },
      I = SP.ip,
      f2 = function f2(x) {
        var d = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : 1;
        return x.toFixed(d);
      };
    var ref,
      A,
      B,
      cA,
      cB,
      tries = 0;
    do {
      ref = pick([100, 1000, 10000, 100000]);
      A = [pick([100, 1000, 10000]), pick([100, 1000, 10000])];
      B = [pick([100, 1000, 10000]), pick([100, 1000, 10000]), pick([100, 1000, 10000])];
      cA = A.reduce(function (s, b) {
        return s + I.cost(b, ref);
      }, 0);
      cB = B.reduce(function (s, b) {
        return s + I.cost(b, ref);
      }, 0);
      tries++;
    } while (cA === cB && tries < 40);
    var win = cA < cB ? 1 : 2,
      W = win === 1 ? A : B,
      bn = Math.min.apply(Math, _toConsumableArray(W)),
      nm = function nm(b) {
        return b >= 1000 ? b / 1000 + ' Gb/s' : b + ' Mb/s';
      };
    return {
      id: 'ip',
      title: 'Which path does OSPF choose?',
      story: 'Router X reaches network Y over two routes. Path 1 crosses two links and Path 2 crosses three. OSPF cost of a link is the reference bandwidth divided by the link bandwidth, rounded down, with a minimum of 1. The reference bandwidth is ' + nm(ref) + '. Find the cost of each path, the path that OSPF installs, and the bottleneck bandwidth of that path.',
      given: [['Reference bandwidth', nm(ref)], ['Path 1 links', A.map(nm).join(', ')], ['Path 2 links', B.map(nm).join(', ')], ['Link cost', 'max(1, floor(reference / bandwidth))']],
      parts: [{
        id: 'a',
        label: 'Cost of Path 1',
        unit: '',
        ans: cA,
        tol: 0.01,
        dp: 0
      }, {
        id: 'b',
        label: 'Cost of Path 2',
        unit: '',
        ans: cB,
        tol: 0.01,
        dp: 0
      }, {
        id: 'w',
        label: 'Chosen path (1 or 2)',
        unit: '',
        ans: win,
        tol: 0.01,
        dp: 0
      }, {
        id: 'k',
        label: 'Bottleneck bandwidth of the chosen path',
        unit: 'Mb/s',
        ans: bn,
        tol: 0.5,
        dp: 0
      }],
      steps: ['Path 1 link costs: ' + A.map(function (b) {
        return 'max(1, floor(' + ref + '/' + b + ')) = ' + I.cost(b, ref);
      }).join('; ') + ', total ' + cA, 'Path 2 link costs: ' + B.map(function (b) {
        return 'max(1, floor(' + ref + '/' + b + ')) = ' + I.cost(b, ref);
      }).join('; ') + ', total ' + cB, 'The lower cost wins: Path ' + win + '. Its slowest link is ' + bn + ' Mb/s.', 'Notice that a low reference bandwidth makes all fast links cost 1, so OSPF then counts hops instead of speed.'],
      hint: 'Divide, round down, then replace any 0 by 1 before adding.'
    };
  },
  opt: function opt(seed) {
    var r = LU.rng(seed * 19 + 5),
      pick = function pick(a) {
        return a[Math.floor(r() * a.length)];
      },
      O = SP.opt,
      f2 = function f2(x) {
        var d = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : 1;
        return x.toFixed(d);
      };
    if (r() < 0.5) {
      var _N5 = pick([16, 32, 64]),
        km = pick([5, 8, 12, 15, 18]),
        nc = pick([3, 4, 6]),
        ns = pick([2, 4, 8]),
        cl = pick([['B+', 28], ['C+', 32]]),
        dm = 2;
      var sp = +O.splitIL(_N5).toFixed(1),
        loss = 0.35 * km + sp + nc * 0.5 + ns * 0.1,
        mar = cl[1] - loss - dm,
        reach = Math.max(0, (cl[1] - dm - sp - nc * 0.5 - ns * 0.1) / 0.35);
      return {
        id: 'opt-pon',
        title: 'GPON optical distribution network',
        story: 'A GPON line serves ' + _N5 + ' homes through a single 1:' + _N5 + ' splitter ' + km + ' km from the exchange. The upstream wavelength is 1310 nm, the worst case. The optics are class ' + cl[0] + ' (maximum ODN loss ' + cl[1] + ' dB). Find the ODN loss, the margin left after a ' + dm + ' dB design margin, and the longest feeder that still works.',
        given: [['Splitter 1:' + _N5, sp + ' dB'], ['Fiber at 1310 nm', '0.35 dB/km'], ['Connectors', nc + ' x 0.5 dB'], ['Splices', ns + ' x 0.1 dB'], ['Class ' + cl[0] + ' limit', cl[1] + ' dB'], ['Design margin', dm + ' dB']],
        parts: [{
          id: 'l',
          label: 'ODN loss',
          unit: 'dB',
          ans: loss,
          tol: 0.2
        }, {
          id: 'm',
          label: 'Margin after the design margin',
          unit: 'dB',
          ans: mar,
          tol: 0.25
        }, {
          id: 'r',
          label: 'Longest feeder (loss limited)',
          unit: 'km',
          ans: reach,
          tol: Math.max(0.3, reach * 0.02)
        }],
        steps: ['Fiber = 0.35 x ' + km + ' = ' + f2(0.35 * km, 2) + ' dB; connectors = ' + f2(nc * 0.5, 1) + ' dB; splices = ' + f2(ns * 0.1, 1) + ' dB; splitter = ' + sp + ' dB', 'ODN loss = ' + f2(loss, 2) + ' dB', 'Margin = ' + cl[1] + ' - ' + f2(loss, 2) + ' - ' + dm + ' = ' + f2(mar, 2) + ' dB' + (mar < 0 ? ' (the budget is short)' : ''), 'Longest feeder = (' + cl[1] + ' - ' + dm + ' - ' + sp + ' - ' + f2(nc * 0.5 + ns * 0.1, 1) + ') / 0.35 = ' + f2(reach, 1) + ' km (GPON also limits the logical reach to 20 km)'],
        hint: 'Add all the losses in dB. For the longest feeder, put everything that does not depend on length on the budget side.'
      };
    }
    var ch = pick([16, 32, 40, 64]),
      pt = pick([17, 20, 21]),
      span = pick([60, 80, 100]),
      nf = pick([5, 5.5, 6]),
      M = pick([4, 6, 10, 12]),
      Ls = 0.22 * span + 2;
    var Pch = pt - DB(ch),
      osnr = 58 + Pch - Ls - nf - DB(M),
      req = 15,
      maxM = Math.floor(UNDB(58 + Pch - Ls - nf - req));
    return {
      id: 'opt-dwdm',
      title: 'OSNR of an amplified DWDM line',
      story: 'A DWDM line carries ' + ch + ' channels with a total power of ' + pt + ' dBm at each amplifier output. It has ' + M + ' identical spans of ' + span + ' km, and every span loss is made up by an amplifier with a noise figure of ' + nf + ' dB. A 100G transponder needs an OSNR of ' + req + ' dB (0.1 nm reference bandwidth). Find the power per channel, the span loss, the OSNR at the end and the largest number of spans that still meets ' + req + ' dB.',
      given: [['Fiber', '0.22 dB/km plus 2 dB of connectors and splices per span'], ['OSNR rule', 'OSNR = 58 + Pch - Lspan - NF - 10 log10(M)'], ['Channels', ch], ['Spans', M + ' x ' + span + ' km']],
      parts: [{
        id: 'p',
        label: 'Power per channel',
        unit: 'dBm',
        ans: Pch,
        tol: 0.1
      }, {
        id: 's',
        label: 'Span loss',
        unit: 'dB',
        ans: Ls,
        tol: 0.1
      }, {
        id: 'o',
        label: 'OSNR after ' + M + ' spans',
        unit: 'dB',
        ans: osnr,
        tol: 0.25
      }, {
        id: 'm',
        label: 'Largest number of spans for ' + req + ' dB',
        unit: '',
        ans: maxM,
        tol: 0.01,
        dp: 0
      }],
      steps: ['Pch = ' + pt + ' - 10 log10(' + ch + ') = ' + f2(Pch, 2) + ' dBm', 'Lspan = 0.22 x ' + span + ' + 2 = ' + f2(Ls, 1) + ' dB', 'OSNR = 58 + ' + f2(Pch, 2) + ' - ' + f2(Ls, 1) + ' - ' + nf + ' - 10 log10(' + M + ') = ' + f2(osnr, 2) + ' dB', '10 log10(M) <= 58 + ' + f2(Pch, 2) + ' - ' + f2(Ls, 1) + ' - ' + nf + ' - ' + req + ' = ' + f2(58 + Pch - Ls - nf - req, 2) + ', so M <= ' + f2(UNDB(58 + Pch - Ls - nf - req), 1) + ', i.e. ' + maxM + ' spans'],
      hint: 'Noise from M identical amplifiers adds in power, which costs 10 log10(M) dB. The largest M is found by turning the dB limit back into a ratio and rounding down.'
    };
  },
  hf: function hf(seed) {
    var r = LU.rng(seed * 23 + 1),
      pick = function pick(a) {
        return a[Math.floor(r() * a.length)];
      },
      f2 = function f2(x) {
        var d = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : 1;
        return x.toFixed(d);
      };
    var fo = pick([4, 5, 6, 8, 10, 12]),
      h = pick([250, 300, 350]),
      D = pick([600, 1000, 1500, 2000, 2500]),
      fop = Math.round(fo * pick([1.4, 1.8, 2.2, 2.6]) * 2) / 2;
    var th = Math.atan(D / (2 * h)) * 180 / Math.PI,
      muf = fo / Math.cos(th * Math.PI / 180),
      fot = 0.85 * muf,
      skip = 2 * h * Math.sqrt(Math.pow(fop / fo, 2) - 1);
    return {
      id: 'hf',
      title: 'MUF and skip distance (flat-earth model)',
      story: 'An F2 layer at an effective height of ' + h + ' km has a critical frequency of ' + fo + ' MHz. Use the flat-earth reflection model of the textbooks. A single-hop path covers ' + D + ' km. Find the angle of incidence at the layer, the maximum usable frequency, the optimum working frequency (85 % of the MUF), and the skip distance at an operating frequency of ' + fop + ' MHz.',
      given: [['Critical frequency', fo + ' MHz'], ['Layer height', h + ' km'], ['Path length', D + ' km'], ['Operating frequency', fop + ' MHz'], ['Secant law', 'MUF = f_c / cos(theta), tan(theta) = D / (2 h)'], ['Skip distance', 'D_skip = 2 h sqrt((f / f_c)^2 - 1)']],
      parts: [{
        id: 'a',
        label: 'Angle of incidence',
        unit: 'deg',
        ans: th,
        tol: 0.3
      }, {
        id: 'm',
        label: 'MUF',
        unit: 'MHz',
        ans: muf,
        tol: Math.max(0.1, muf * 0.01)
      }, {
        id: 'f',
        label: 'Optimum working frequency',
        unit: 'MHz',
        ans: fot,
        tol: Math.max(0.1, fot * 0.01)
      }, {
        id: 's',
        label: 'Skip distance at ' + fop + ' MHz',
        unit: 'km',
        ans: skip,
        tol: Math.max(5, skip * 0.02),
        dp: 0
      }],
      steps: ['theta = atan(' + D + ' / (2 x ' + h + ')) = ' + f2(th, 2) + ' degrees', 'MUF = ' + fo + ' / cos(' + f2(th, 2) + ') = ' + f2(muf, 2) + ' MHz', 'FOT = 0.85 x ' + f2(muf, 2) + ' = ' + f2(fot, 2) + ' MHz', 'D_skip = 2 x ' + h + ' x sqrt((' + fop + ' / ' + fo + ')^2 - 1) = ' + f2(skip, 0) + ' km' + (D < skip ? '. The path (' + D + ' km) is shorter than the skip distance, so ' + fop + ' MHz would skip over the receiver.' : '. The path is longer than the skip distance, so the receiver is reached.'), 'The simulator uses a curved earth, which gives slightly different numbers for long hops.'],
      hint: 'Use the right-triangle geometry: the wave goes up to the layer and down, so the horizontal half-distance is D/2 and the height is h.'
    };
  },
  vhf: function vhf(seed) {
    var r = LU.rng(seed * 29 + 7),
      pick = function pick(a) {
        return a[Math.floor(r() * a.length)];
      },
      V = SP.vhf,
      f2 = function f2(x) {
        var d = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : 1;
        return x.toFixed(d);
      };
    var f = pick([118, 156.8, 162, 450]),
      pw = pick([5, 10, 25]),
      g1 = pick([0, 3, 6]),
      g2 = pick([0, 3]),
      ls = pick([1, 2, 3]),
      sens = pick([-100, -107, -110]),
      mg = 10,
      h1 = pick([20, 30, 45, 60]),
      h2 = pick([2, 5, 10, 100, 1000]);
    var eirp = DB(pw * 1000) + g1 - ls,
      lmax = eirp + g2 - sens - mg,
      dfs = Math.pow(10, (lmax - 20 * lgx(f) - 32.44) / 20),
      hz = V.horizon(h1, h2, 4 / 3);
    var lim = dfs < hz ? 1 : 2;
    return {
      id: 'vhf',
      title: 'Is the radio horizon or the power the limit?',
      story: 'A ' + f + ' MHz base station has its antenna at ' + h1 + ' m. It talks to a mobile whose antenna is at ' + h2 + ' m. Calculate the radio horizon (k = 4/3), the EIRP, the largest path loss the link can stand, the free-space range that loss allows, and decide which of the two limits the service range (enter 1 if the link budget limits, 2 if the horizon limits). Assume free-space loss.',
      given: [['Transmit power', pw + ' W'], ['Antenna gain, base station', g1 + ' dBi'], ['Feeder and filter loss', ls + ' dB'], ['Mobile antenna gain', g2 + ' dBi'], ['Receiver sensitivity', sens + ' dBm'], ['Fade margin', mg + ' dB'], ['Radio horizon', 'd = 4.12 (sqrt(h1) + sqrt(h2)) km, h in m'], ['Free-space loss', 'FSPL = 20 log10(f in MHz) + 20 log10(d in km) + 32.44']],
      parts: [{
        id: 'h',
        label: 'Radio horizon',
        unit: 'km',
        ans: hz,
        tol: Math.max(0.3, hz * 0.01)
      }, {
        id: 'e',
        label: 'EIRP',
        unit: 'dBm',
        ans: eirp,
        tol: 0.2
      }, {
        id: 'l',
        label: 'Largest path loss',
        unit: 'dB',
        ans: lmax,
        tol: 0.3
      }, {
        id: 'd',
        label: 'Free-space range of the link',
        unit: 'km',
        ans: dfs,
        tol: Math.max(0.5, dfs * 0.03)
      }, {
        id: 'w',
        label: 'Limit (1 = link budget, 2 = horizon)',
        unit: '',
        ans: lim,
        tol: 0.01,
        dp: 0
      }],
      steps: ['Horizon = 4.12 x (sqrt(' + h1 + ') + sqrt(' + h2 + ')) = ' + f2(hz, 1) + ' km', 'EIRP = 10 log10(' + pw + ' x 1000) + ' + g1 + ' - ' + ls + ' = ' + f2(eirp, 1) + ' dBm', 'L_max = ' + f2(eirp, 1) + ' + ' + g2 + ' - (' + sens + ') - ' + mg + ' = ' + f2(lmax, 1) + ' dB', 'd = 10^((' + f2(lmax, 1) + ' - 20 log10(' + f + ') - 32.44) / 20) = ' + f2(dfs, 1) + ' km', 'The link budget allows ' + f2(dfs, 1) + ' km and the horizon is ' + f2(hz, 1) + ' km, so ' + (lim === 1 ? 'the link budget (power and sensitivity) is the limit.' : 'the radio horizon is the limit: more power would not help, a higher antenna would.')],
      hint: 'Convert watts to dBm with 10 log10(W x 1000). The smaller of the two distances is the usable range.'
    };
  },
  emc: function emc(seed) {
    var r = LU.rng(seed * 31 + 2),
      pick = function pick(a) {
        return a[Math.floor(r() * a.length)];
      },
      E = SP.emc,
      f2 = function f2(x) {
        var d = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : 1;
        return x.toFixed(d);
      };
    if (r() < 0.5) {
      var f = pick([700, 900, 1800, 2100, 3500]),
        pw = pick([20, 40, 80]),
        _g3 = pick([14, 16, 18]),
        ls = pick([1, 2, 3]),
        grp = pick(['gp', 'oc']),
        _d5 = pick([5, 10, 20]);
      var _eirp = pw * UNDB(_g3 - ls),
        lim = E.limit(f, grp),
        _S = _eirp / (4 * Math.PI * _d5 * _d5),
        dc = Math.sqrt(_eirp / (4 * Math.PI * lim)),
        Ef = Math.sqrt(_S * 377);
      return {
        id: 'emc-exp',
        title: 'Exposure distance for a base-station antenna',
        story: 'A ' + f + ' MHz antenna is fed with ' + pw + ' W and has a gain of ' + _g3 + ' dBi with ' + ls + ' dB of feeder loss. The exposure limit is that for the ' + (grp === 'gp' ? 'general public' : 'occupational') + ' group. Ignore ground reflection and assume the far field. Find the EIRP, the limit, the power density ' + _d5 + ' m in front of the antenna, and the distance at which the power density equals the limit.',
        given: [['Frequency', f + ' MHz'], ['Power at the antenna', pw + ' W'], ['Gain / feeder loss', _g3 + ' dBi / ' + ls + ' dB'], ['ICNIRP level', '10-400 MHz: 2 (public) or 10; 400-2000 MHz: f/200 or f/40; 2-300 GHz: 10 or 50 (W/m2)'], ['Power density', 'S = EIRP / (4 pi d^2)']],
        parts: [{
          id: 'e',
          label: 'EIRP',
          unit: 'W',
          ans: _eirp,
          tol: Math.max(2, _eirp * 0.02),
          dp: 0
        }, {
          id: 'l',
          label: 'Limit',
          unit: 'W/m2',
          ans: lim,
          tol: Math.max(0.02, lim * 0.01)
        }, {
          id: 's',
          label: 'Power density at ' + _d5 + ' m',
          unit: 'W/m2',
          ans: _S,
          tol: Math.max(0.03, _S * 0.02),
          dp: 3
        }, {
          id: 'c',
          label: 'Compliance distance',
          unit: 'm',
          ans: dc,
          tol: Math.max(0.2, dc * 0.02)
        }],
        steps: ['EIRP = ' + pw + ' x 10^((' + _g3 + ' - ' + ls + ')/10) = ' + f2(_eirp, 0) + ' W', 'Limit at ' + f + ' MHz for ' + (grp === 'gp' ? 'the public' : 'workers') + ' = ' + f2(lim, 2) + ' W/m2', 'S = ' + f2(_eirp, 0) + ' / (4 pi x ' + _d5 + '^2) = ' + f2(_S, 3) + ' W/m2 (' + f2(Ef, 1) + ' V/m)', 'd = sqrt(EIRP / (4 pi x limit)) = sqrt(' + f2(_eirp, 0) + ' / (4 pi x ' + f2(lim, 2) + ')) = ' + f2(dc, 2) + ' m'],
        hint: 'Convert the net gain from dB to a ratio and multiply the transmit power by it. Then invert the power-density formula to get the distance.'
      };
    }
    var eirp = pick([20, 27, 30, 33]),
      gv = pick([0, 3, 6]),
      bw = pick([200, 1000, 5000, 10000]),
      nf = pick([5, 6, 8]),
      fi = pick([900, 1800, 2400]),
      d = pick([50, 100, 200, 500]),
      fdr = pick([0, 20, 30]);
    var N = -174 + DB(bw * 1e3) + nf,
      I = eirp + gv - (20 * lgx(fi) + 20 * lgx(d / 1000) + 32.44) - fdr,
      IN = I - N,
      dreq = Math.pow(10, (eirp + gv - fdr - N + 6 - 20 * lgx(fi) - 32.44) / 20) * 1000;
    return {
      id: 'emc-int',
      title: 'Interference into a receiver',
      story: 'An interfering transmitter with an EIRP of ' + eirp + ' dBm operates ' + d + ' m from a receiver that has a ' + bw + ' kHz bandwidth, a ' + nf + ' dB noise figure and ' + gv + ' dBi of gain toward the interferer. The interferer\'s signal is reduced by ' + fdr + ' dB because of frequency separation and filtering. Free-space loss at ' + fi + ' MHz applies. Find the receiver noise floor, the interference level, the interference-to-noise ratio, and the distance at which I/N falls to -6 dB.',
      given: [['Interferer EIRP', eirp + ' dBm'], ['Distance', d + ' m'], ['Frequency', fi + ' MHz'], ['Bandwidth / NF', bw + ' kHz / ' + nf + ' dB'], ['Victim antenna gain', gv + ' dBi'], ['Frequency-dependent rejection', fdr + ' dB'], ['Criterion', 'I/N = -6 dB']],
      parts: [{
        id: 'n',
        label: 'Noise floor',
        unit: 'dBm',
        ans: N,
        tol: 0.3
      }, {
        id: 'i',
        label: 'Interference level',
        unit: 'dBm',
        ans: I,
        tol: 0.4
      }, {
        id: 'r',
        label: 'I/N',
        unit: 'dB',
        ans: IN,
        tol: 0.5
      }, {
        id: 'd',
        label: 'Distance for I/N = -6 dB',
        unit: 'm',
        ans: dreq,
        tol: Math.max(5, dreq * 0.04),
        dp: 0
      }],
      steps: ['N = -174 + 10 log10(' + bw + 'e3) + ' + nf + ' = ' + f2(N, 2) + ' dBm', 'FSPL = 20 log10(' + fi + ') + 20 log10(' + f2(d / 1000, 3) + ') + 32.44 = ' + f2(20 * lgx(fi) + 20 * lgx(d / 1000) + 32.44, 2) + ' dB; I = ' + eirp + ' + ' + gv + ' - FSPL - ' + fdr + ' = ' + f2(I, 2) + ' dBm', 'I/N = ' + f2(I, 2) + ' - (' + f2(N, 2) + ') = ' + f2(IN, 2) + ' dB', 'Needed path loss = ' + eirp + ' + ' + gv + ' - ' + fdr + ' - (' + f2(N, 2) + ') + 6 = ' + f2(eirp + gv - fdr - N + 6, 2) + ' dB, so d = 10^((that - 20 log10(' + fi + ') - 32.44) / 20) km = ' + f2(dreq, 0) + ' m'],
      hint: 'Noise floor first, then the interference after path loss and rejection. The required distance comes from solving the free-space equation for d.'
    };
  },
  sec: function sec(seed) {
    var r = LU.rng(seed * 37 + 4),
      pick = function pick(a) {
        return a[Math.floor(r() * a.length)];
      },
      S = SP.sec,
      f2 = function f2(x) {
        var d = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : 1;
        return x.toFixed(d);
      };
    if (r() < 0.5) {
      var k = pick([40, 56, 64, 80, 96, 128]),
        _g4 = pick([1e6, 1e9, 1e12, 1e15]),
        yrs = pick([10, 100, 1000]);
      var logK = k * Math.log10(2),
        logT = (k - 1) * Math.log10(2) - Math.log10(_g4) - Math.log10(31557600),
        need = Math.ceil(1 + Math.log2(yrs * 31557600 * _g4));
      return {
        id: 'sec-key',
        title: 'How long does a brute-force search take?',
        story: 'An attacker tests ' + _g4.toExponential(0).replace('e+', 'x10^') + ' keys per second against a ' + k + '-bit key. On average the right key is found after searching half the key space. Find the size of the key space (as a power of ten), the average search time in years (as a power of ten), and the smallest key length that would make the average search take at least ' + yrs + ' years at this rate.',
        given: [['Key length', k + ' bits'], ['Guess rate', _g4.toExponential(0) + ' per second'], ['Average search', '2^(k-1) / rate'], ['One year', '31 557 600 s']],
        parts: [{
          id: 'a',
          label: 'log10 of the key space (2^k)',
          unit: '',
          ans: logK,
          tol: 0.06,
          dp: 2
        }, {
          id: 't',
          label: 'log10 of the average time in years',
          unit: '',
          ans: logT,
          tol: 0.1,
          dp: 2
        }, {
          id: 'b',
          label: 'Key length for ' + yrs + ' years',
          unit: 'bits',
          ans: need,
          tol: 0.6,
          dp: 0
        }],
        steps: ['log10(2^' + k + ') = ' + k + ' x 0.30103 = ' + f2(logK, 2), 'Average time = 2^' + (k - 1) + ' / ' + _g4.toExponential(0) + ' s; log10 of that in years = ' + f2((k - 1) * 0.30103, 2) + ' - ' + f2(Math.log10(_g4), 0) + ' - 7.50 = ' + f2(logT, 2), 'Need 2^(k-1) >= ' + yrs + ' x 31 557 600 x ' + _g4.toExponential(0) + ' = 10^' + f2(Math.log10(yrs * 31557600 * _g4), 2) + ', so k - 1 >= ' + f2(Math.log2(yrs * 31557600 * _g4), 1) + ' and k = ' + need + ' bits'],
        hint: 'Use powers of ten: log10(2) = 0.30103. Dividing by the guess rate subtracts its log10.'
      };
    }
    var pr = pick([[23, 5], [29, 2], [31, 3], [37, 2], [41, 6]]),
      p = pr[0],
      g = pr[1],
      a = 2 + Math.floor(r() * 8),
      b = 2 + Math.floor(r() * 8);
    var A = S.powmod(g, a, p),
      B = S.powmod(g, b, p),
      K = S.powmod(B, a, p);
    return {
      id: 'sec-dh',
      title: 'A Diffie-Hellman exchange (toy numbers)',
      story: 'Alice and Bob agree publicly on the prime p = ' + p + ' and the generator g = ' + g + '. Alice picks the secret a = ' + a + ' and Bob picks the secret b = ' + b + '. Find the two public values and the shared key. Eve sees only p, g and the two public values.',
      given: [['p', p], ['g', g], ['Alice secret a', a], ['Bob secret b', b], ['Rules', 'A = g^a mod p, B = g^b mod p, K = B^a mod p = A^b mod p']],
      parts: [{
        id: 'a',
        label: 'Alice sends A',
        unit: '',
        ans: A,
        tol: 0.01,
        dp: 0
      }, {
        id: 'b',
        label: 'Bob sends B',
        unit: '',
        ans: B,
        tol: 0.01,
        dp: 0
      }, {
        id: 'k',
        label: 'Shared key K',
        unit: '',
        ans: K,
        tol: 0.01,
        dp: 0
      }],
      steps: ['A = ' + g + '^' + a + ' mod ' + p + ' = ' + A, 'B = ' + g + '^' + b + ' mod ' + p + ' = ' + B, 'K = B^a mod p = ' + B + '^' + a + ' mod ' + p + ' = ' + K + ', and A^b mod p = ' + A + '^' + b + ' mod ' + p + ' = ' + S.powmod(A, b, p) + ' (the same)', 'Eve could find a by trying every exponent here because p is tiny. With a 2048-bit prime that search is impossible.'],
      hint: 'Reduce modulo p after every multiplication so the numbers stay small.'
    };
  }
};
SP.chal.gens = {
  sat: SP.chal.sat,
  tel: SP.chal.tel,
  rad: SP.chal.rad,
  wl: SP.chal.wl,
  mimo: SP.chal.mimo,
  ip: SP.chal.ip,
  opt: SP.chal.opt,
  hf: SP.chal.hf,
  vhf: SP.chal.vhf,
  emc: SP.chal.emc,
  sec: SP.chal.sec
};
