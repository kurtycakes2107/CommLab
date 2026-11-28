// Practice-problem generators, worked solutions and design problems
// Recovered from CommsLab v34 (main script lines 8209-11751).
import { FORMS } from '../reference/formula-data.js';
import { GL } from '../learn/glossary-data.js';
import { _createForOfIteratorHelper, _objectSpread, _toConsumableArray } from '../core/helpers.js';

export var DEP = {};
DEP.rng = function (seed) {
  var a = seed >>> 0 || 1;
  return function () {
    a = a + 0x6D2B79F5 | 0;
    var t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
};
DEP.byId = function (id) {
  return FORMS.find(function (f) {
    return f.id === id;
  });
};
DEP.run = function (id, v) {
  return DEP.byId(id).calc.o(v);
};
DEP.sig = function (n) {
  var d = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : 4;
  if (typeof n === 'string') return n;
  if (n === null || n === undefined || !isFinite(n)) return '—';
  if (n === 0) return '0';
  var a = Math.abs(n);
  var s;
  if (a >= 1e6 || a < 1e-3) {
    var e = Math.floor(Math.log10(a)),
      m = Number((n / Math.pow(10, e)).toPrecision(d));
    if (Math.abs(m) >= 10) {
      m /= 10;
      e++;
    }
    s = m + ' × 10^{' + e + '}';
  } else s = String(Number(n.toPrecision(d)));
  return s.replace(/^-/, '−');
};
DEP.cx = function (r, x) {
  return DEP.sig(r) + (x < 0 ? ' − j' : ' + j') + DEP.sig(Math.abs(x));
};
DEP.unit = function (u) {
  return !u || u === 'ratio' ? '' : u;
};
DEP.withUnit = function (n, u) {
  var s = DEP.sig(n),
    uu = DEP.unit(u);
  if (!uu) return s;
  return s + (uu === '°' ? '' : ' ') + uu;
};
DEP.scale = function (d, R) {
  if (d === 0) return 0;
  var f = [.5, .6, .8, 1.25, 1.5, 2, 2.5, 3];
  return Number((d * f[Math.floor(R() * f.length)]).toPrecision(2));
};
DEP.crc = function (d, g) {
  var gl = g.length,
    a = (d + '0'.repeat(gl - 1)).split('').map(Number),
    gg = g.split('').map(Number),
    lines = [];
  for (var i = 0; i < d.length; i++) {
    if (a[i]) {
      var win = a.slice(i, i + gl).join('');
      for (var j = 0; j < gl; j++) a[i + j] ^= gg[j];
      lines.push(win + ' ⊕ ' + g + ' = ' + a.slice(i, i + gl).join(''));
    }
  }
  return {
    lines: lines,
    rem: a.slice(d.length).join('')
  };
};
export var _gcd = function _gcd(a, b) {
  return b ? _gcd(b, a % b) : a;
};
export var DS = DEP.S = {};
DS.F1 = {
  r: {
    fm: [2.5, 3, 4, 4.5, 5, 7.5, 10]
  },
  t: [0, 1],
  x: [1],
  w: ['B_{AM} = 2f_{max} = 2 × [[fm]] = [[o0]]', 'AM channels that fit in 535–1605 kHz: 1070 kHz ÷ [[o0#]] kHz = [[o1#]] (rounded down)']
};
DS.F4 = {
  r: {
    vmax: [8, 10, 12, 15, 16, 20, 24],
    vmin: [2, 3, 4, 5, 6, 8, 9]
  },
  ok: function ok(v) {
    return v.vmax > v.vmin;
  },
  t: [0, 1],
  w: ['m = (V_{max} − V_{min})/(V_{max} + V_{min}) = ([[vmax#]] − [[vmin#]])/([[vmax#]] + [[vmin#]]) = [[o0#]]', 'Percent modulation = m × 100 % = [[o1]]', 'Check: E_{c} = (V_{max} + V_{min})/2 = [[o2]] and E_{m} = (V_{max} − V_{min})/2 = [[o3]], so E_{m}/E_{c} = [[o0#]]']
};
DS.F5 = {
  r: {
    m1: [.2, .3, .4, .5],
    m2: [.2, .3, .4, .5],
    m3: [0, .1, .2, .3]
  },
  ok: function ok(v, o) {
    return o[0][1] <= 1;
  },
  t: [0, 1],
  w: ['m_{T} = √(m_{1}² + m_{2}² + m_{3}²) = √([[m1#]]² + [[m2#]]² + [[m3#]]²) = [[o0#]]', '%m_{T} = [[o0#]] × 100 % = [[o1]]']
};
DS.F6 = {
  r: {
    ec: [50, 80, 100, 120, 150, 200],
    r: [50, 75, 100, 600]
  },
  w: ['P_{c} = E_{c}²/(2R) = [[ec#]]² / (2 × [[r#]]) = [[o0]]']
};
DS.F8 = {
  r: {
    pc: [50, 100, 200, 500, 1000],
    m: [.3, .5, .6, .8, 1]
  },
  t: [0, 1, 2, 3],
  w: ['P_{LSB} = P_{USB} = (m²/4)P_{c} = ([[m#]]²/4) × [[pc#]] = [[o0]]', 'P_{t} = P_{c}(1 + m²/2) = [[pc#]] × (1 + [[m#]]²/2) = [[o1]]', 'Sidebands share = 2P_{LSB}/P_{t} × 100 % = [[o2]]', 'Sending one sideband only (SSBSC) saves (P_{t} − P_{LSB})/P_{t} × 100 % = [[o3]]']
};
DS.F9 = {
  r: {
    ic: [5, 8, 10, 12, 15],
    m: [.3, .5, .7, .8, .9, 1]
  },
  t: [0, 1],
  w: ['I_{t} = I_{c}√(1 + m²/2) = [[ic#]] × √(1 + [[m#]]²/2) = [[ic#]] × [[o1#]] = [[o0]]']
};
DS.F12 = {
  r: {
    pc: [50, 100, 200, 500, 1000],
    m: [.5, .6, .8, 1]
  },
  t: [0, 1],
  w: ['P_{T} = P_{C}(m²/2) = [[pc#]] × [[m#]]²/2 = [[o0]]', 'Each sideband carries half of that: P_{SB} = [[o1]]']
};
DS.F14 = {
  r: {
    pc: [50, 100, 200, 500, 1000],
    m: [.5, .6, .8, 1]
  },
  t: [0, 1],
  w: ['P_{T} = P_{C}(m²/4) = [[pc#]] × [[m#]]²/4 = [[o0]]', 'V_{T}/V_{C} = m/2 = [[o1#]]']
};
DS.F15 = {
  r: {
    l: [50, 100, 150, 200, 300],
    c: [100, 150, 200, 253, 300, 470],
    r: [5, 8, 10, 15, 20]
  },
  t: [0, 2, 3],
  w: ['f_{R} = 1/(2π√(LC)) = 1/(2π√([[l#]] µH × [[c#]] pF)) = [[o0]]', 'X_{L} = 2πf_{R}L = [[o1]]', 'Q = X_{L}/R = [[o1#]]/[[r#]] = [[o2#]]', 'B = f_{R}/Q = [[o0#]] MHz / [[o2#]] = [[o3]]']
};
DS.F16 = {
  r: {
    b60: [15, 18, 20, 24, 30, 36],
    b30: [8, 10, 12, 14]
  },
  ok: function ok(v) {
    return v.b60 > v.b30;
  },
  w: ['SF = B_{−60dB}/B_{−30dB} = [[b60#]]/[[b30#]] = [[o0#]]  (the closer to 1, the steeper the filter skirts)']
};
DS.F17 = {
  r: {
    rf: [950, 1000, 1100, 1200, 1400, 1500, 1600],
    "if": [455]
  },
  t: [0, 2],
  w: ['High-side LO: f_{LO} = f_{RF} + IF = [[rf#]] + [[if#]] = [[o2]]', 'f_{image} = f_{RF} + 2IF = [[rf#]] + 2 × [[if#]] = [[o0]]', 'For comparison, a low-side LO would put the image at f_{RF} − 2IF = [[o1]]']
};
DS.F18 = {
  r: {
    rf: [3, 5, 10, 15, 20, 30, 50],
    "if": [.455, 1.6],
    q: [50, 100, 150, 200]
  },
  t: [0, 3, 2],
  w: ['f_{image} = f_{RF} + 2IF = [[rf#]] + 2 × [[if#]] = [[o0]]', 'ρ = f_{image}/f_{RF} − f_{RF}/f_{image} = [[o0#]]/[[rf#]] − [[rf#]]/[[o0#]] = [[o1#]]', 'IFRR = √(1 + Q²ρ²) = √(1 + [[q#]]² × [[o1#]]²) = [[o2#]]', 'IFRR in dB = 20 log(IFRR) = [[o3]]']
};
DS.F20 = {
  r: {
    d: [5, 25, 50, 75],
    fm: [1, 2.5, 5, 10, 15]
  },
  t: [0, 2],
  w: ['m_{f} = δ/f_{m} = [[d#]]/[[fm#]] = [[o0#]]', 'Classification: [[o1#]]', 'Carson BW = 2(δ + f_{m}) = 2([[d#]] + [[fm#]]) = [[o2]]']
};
DS.F21 = {
  r: {
    da: [20, 30, 45, 50, 60, 75],
    dm: [50, 75, 100]
  },
  ok: function ok(v) {
    return v.da <= v.dm;
  },
  w: ['%m = (δ_{actual}/δ_{max}) × 100 % = ([[da#]]/[[dm#]]) × 100 % = [[o0]]']
};
DS.F22 = {
  r: {
    d: [10, 25, 50, 75],
    fm: [3, 5, 10, 15],
    n: [2, 3, 4, 5]
  },
  t: [0, 2],
  w: ['m_{f} = δ/f_{m} = [[d#]]/[[fm#]] = [[o1#]]', 'Carson: BW = 2(δ + f_{m}) = 2([[d#]] + [[fm#]]) = [[o0]]', 'Practical: BW = 2Nf_{m} = 2 × [[n#]] × [[fm#]] = [[o2]]', 'The narrowband shortcut 2f_{m} = [[o3]] only applies when m_{f} < 1']
};
DS.F23 = {
  r: {
    kp: [.5, 1, 1.5, 2, 2.5, 3],
    vm: [.5, 1, 1.5, 2, 2.5]
  },
  t: [0, 1],
  w: ['φ = k_{p}V_{m} = [[kp#]] × [[vm#]] = [[o0]]', 'In degrees: [[o0#]] × 180/π = [[o1]]']
};
DS.F25 = {
  r: {
    pmax: [-30, -20, -10, 0, 10],
    pmin: [-120, -110, -100, -90]
  },
  w: ['DR = P_{max} − P_{min} (both in dBm) = [[pmax#]] − ([[pmin#]]) = [[o0]]', 'As ratios: power [[o1#]]×, voltage [[o2#]]×']
};
DS.F26 = {
  r: {
    t: [250, 290, 300, 350, 400],
    b: [10, 100, 200, 1000, 5000, 20000]
  },
  t: [1, 1, 0],
  w: ['P_{N} = k_{B}TB = 1.38 × 10^{−23} × [[t#]] × ([[b#]] × 10^{3}) = [[o0]]', 'In dBm: 10 log(P_{N} / 1 mW) = [[o1]]']
};
DS.F27 = {
  r: {
    t: [250, 290, 300, 350],
    b: [10, 100, 1000, 5000],
    r: [50, 75, 300, 600, 1000]
  },
  w: ['V_{N} = √(4k_{B}TBR_{N}) = √(4 × 1.38 × 10^{−23} × [[t#]] × [[b#]] × 10^{3} × [[r#]]) = [[o0]]']
};
DS.F28 = {
  r: {
    a: [2, 3, 5, 6],
    b: [4, 5, 8, 12],
    c: [0, 1, 2, 3]
  },
  w: ['Independent noise voltages add in power, not in voltage: V_{NT} = √(V_{N1}² + V_{N2}² + V_{N3}²)', 'V_{NT} = √([[a#]]² + [[b#]]² + [[c#]]²) = [[o0]]']
};
DS.F29 = {
  r: {
    b: [100, 500, 1000, 5000],
    i: [.1, .5, 1, 2, 5]
  },
  w: ['I_{N} = √(2qBI) = √(2 × 1.6 × 10^{−19} × [[b#]] × 10^{3} × [[i#]] × 10^{−3}) = [[o0]]']
};
DS.F30 = {
  r: {
    ps: [.5, 1, 2, 5, 10],
    pn: [1, 2, 5, 10, 20, 50]
  },
  t: [1, 0],
  w: ['S/N = P_{s}/P_{N} = ([[ps#]] × 10^{−3})/([[pn#]] × 10^{−6}) = [[o0#]]', 'In dB: 10 log([[o0#]]) = [[o1]]']
};
DS.F31 = {
  r: {
    a1: [1, 2, 5],
    a2: [.05, .1, .2, .3],
    a3: [.03, .06, .1, .2],
    a4: [0, .02, .05, .1]
  },
  t: [2, 0, 1],
  ex: function ex(v) {
    return {
      xd4: v.a4 / v.a1
    };
  },
  w: ['D_{n} = A_{n}/A_{1}:  D_{2} = [[a2#]]/[[a1#]] = [[o0#]],  D_{3} = [[a3#]]/[[a1#]] = [[o1#]],  D_{4} = [[xd4]]', 'THD = √(D_{2}² + D_{3}² + D_{4}²) = [[o2]]', 'Power with distortion: P/P_{0} = 1 + THD² = [[o3#]]']
};
DS.F32 = {
  g: function g(R, P) {
    var sin = P([20, 24, 30, 36, 40]),
      nf = P([1, 1.5, 2, 3, 4, 5, 6, 8]);
    return {
      sin: sin,
      sout: sin - nf
    };
  },
  t: [0, 1],
  w: ['NF = (S/N)_{in} − (S/N)_{out} (both in dB) = [[sin#]] − [[sout#]] = [[o0]]', 'F = 10^{NF/10} = 10^{[[o0#]]/10} = [[o1#]]']
};
DS.F33 = {
  r: {
    nf: [.5, 1, 1.5, 2, 3, 4, 6],
    ta: [290]
  },
  t: [1, 0],
  w: ['F = 10^{NF/10} = 10^{[[nf#]]/10} = [[o0#]]', 'T_{eq} = T_{a}(F − 1) = [[ta#]] × ([[o0#]] − 1) = [[o1]]']
};
DS.F34 = {
  r: {
    snd: [1, 2, 5, 10],
    nd: [.01, .05, .1, .2, .5]
  },
  ok: function ok(v) {
    return v.snd > v.nd;
  },
  t: [1],
  w: ['SINAD = (S + N + D)/(N + D) = [[snd#]]/[[nd#]] = [[o0#]]', 'In dB: 10 log([[o0#]]) = [[o1]]']
};
DS.F35 = {
  r: {
    a: [10, 15, 20, 25, 30],
    b: [-10, -6, -3, -1.5, -.5],
    c: [10, 20, 30, 40]
  },
  t: [0],
  w: ['Gains in dB add: G_{T} = G_{1} + G_{2} + G_{3} = [[a#]] + ([[b#]]) + [[c#]] = [[o0]]', 'As a power ratio: 10^{[[o0#]]/10} = [[o1#]]']
};
DS.F36 = {
  r: {
    f1: [1.2, 1.4, 1.6, 2, 2.5],
    g1: [5, 7, 10, 20, 50],
    f2: [2, 3, 4, 6],
    g2: [5, 10, 12, 20],
    f3: [4, 6, 8.5, 10]
  },
  t: [0, 1, 2],
  w: ['F_{T} = F_{1} + (F_{2} − 1)/G_{1} + (F_{3} − 1)/(G_{1}G_{2})', '= [[f1#]] + ([[f2#]] − 1)/[[g1#]] + ([[f3#]] − 1)/([[g1#]] × [[g2#]]) = [[o0#]]', 'NF_{T} = 10 log F_{T} = [[o1]]', 'T_{eqT} = 290(F_{T} − 1) = [[o2]]']
};
DS.F37 = {
  r: {
    t1: [25, 50, 100, 150],
    g1: [5, 10, 20],
    t2: [200, 300, 500, 800],
    g2: [5, 10, 15],
    t3: [500, 1000, 1500]
  },
  w: ['T_{eqT} = T_{eq1} + T_{eq2}/G_{1} + T_{eq3}/(G_{1}G_{2})', '= [[t1#]] + [[t2#]]/[[g1#]] + [[t3#]]/([[g1#]] × [[g2#]]) = [[o0]]']
};
DS.F38 = {
  r: {
    r1: [20, 50, 75, 100],
    g1: [3, 5, 10],
    r2: [100, 200, 300],
    g2: [3, 5, 10],
    r3: [300, 500, 1000]
  },
  w: ['R_{eq} = R_{1} + R_{2}/G_{1}² + R_{3}/(G_{1}²G_{2}²)', '= [[r1#]] + [[r2#]]/[[g1#]]² + [[r3#]]/([[g1#]]² × [[g2#]]²) = [[o0]]']
};
DS.F41 = {
  r: {
    b: [300, 1000, 3100, 5000, 10000, 20000],
    snr: [3, 10, 15, 20, 30, 40]
  },
  t: [0],
  w: ['S/N as a ratio: 10^{[[snr#]]/10} = [[o1#]]', 'C = B log_{2}(1 + S/N) = [[b#]] kHz × log_{2}(1 + [[o1#]]) = [[o0]]']
};
DS.F42 = {
  r: {
    b: [1, 2, 3, 4, 6, 20],
    m: [2, 4, 8, 16, 32, 64]
  },
  t: [1, 0],
  x: [0],
  w: ['N = log_{2}M = log_{2}[[m#]] = [[o0#]] bits per symbol', 'C = 2BN = 2 × [[b#]] kHz × [[o0#]] = [[o1]]']
};
DS.F43 = {
  r: {
    fb: [9.6, 19.2, 56, 64, 128, 256],
    n: [1, 2, 3, 4, 6]
  },
  w: ['Baud = f_{b}/N = [[fb#]] kb/s ÷ [[n#]] bits per symbol = [[o0]]']
};
DS.F45 = {
  g: function g(R, P) {
    return _objectSpread({}, P([{
      fm: 1270,
      fs: 1070,
      fb: 300
    }, {
      fm: 2225,
      fs: 2025,
      fb: 300
    }, {
      fm: 2200,
      fs: 1200,
      fb: 1200
    }, {
      fm: 1700,
      fs: 1500,
      fb: 100
    }, {
      fm: 3000,
      fs: 2000,
      fb: 600
    }]));
  },
  t: [2, 0, 1],
  w: ['Δf = |f_{m} − f_{s}|/2 = |[[fm#]] − [[fs#]]|/2 = [[o0]]', 'f_{c} = (f_{m} + f_{s})/2 = ([[fm#]] + [[fs#]])/2 = [[o1]]', 'B = 2(Δf + f_{b}) = 2([[o0#]] + [[fb#]]) = [[o2]]', 'Baud = f_{b} = [[o3]]']
};
DS.F48 = {
  r: {
    fb: [8, 12, 24, 36, 48, 64],
    n: [1, 2, 3, 4, 6, 8]
  },
  t: [1, 0],
  x: [0],
  w: ['M = 2^{N} = 2^{[[n#]]} = [[o0#]] symbols', 'B = baud = f_{b}/N = [[fb#]]/[[n#]] = [[o1]]']
};
DS.F49 = {
  r: {
    fa: [3, 3.4, 4, 5, 10, 15, 20],
    n: [7, 8, 12, 16]
  },
  t: [0, 1],
  w: ['f_{s} = 2f_{a} = 2 × [[fa#]] = [[o0]]', 'PCM line rate = f_{s} × bits per sample = [[o0#]] kHz × [[n#]] = [[o1]]']
};
DS.F50 = {
  r: {
    vmax: [1, 2, 3.1, 5, 10],
    res: [.005, .01, .02, .05, .1]
  },
  ok: function ok(v, o) {
    return o[0][1] >= 20 && o[0][1] <= 2000;
  },
  t: [1, 2],
  x: [2],
  w: ['DR = V_{max}/resolution = [[vmax#]]/[[res#]] = [[o0#]]', 'DR in dB = 20 log([[o0#]]) = [[o1]]', 'Smallest n with 2^{n} − 1 ≥ DR is n = [[o2#]] magnitude bits']
};
DS.F51 = {
  r: {
    dr: [30, 36, 40, 46, 50, 60, 66, 72],
    act: [8, 10, 12, 14, 16]
  },
  ok: function ok(v, o) {
    return o[2][1] <= v.act;
  },
  t: [1, 2, 3],
  x: [1, 2],
  w: ['DR as a ratio = 10^{DR/20} = 10^{[[dr#]]/20} = [[o0#]]', 'Smallest n with 2^{n} − 1 ≥ DR: n = [[o1#]] bits (no sign bit)', 'Add the sign bit: [[o1#]] + 1 = [[o2#]] bits', 'Coding efficiency = minimum bits / actual bits × 100 % = [[o2#]]/[[act#]] × 100 % = [[o3]]']
};
DS.F53 = {
  s: [2, 4],
  g: function g(R) {
    var b = '';
    for (var i = 0; i < 7; i++) b += R() < .5 ? '0' : '1';
    if (!b.includes('1')) b = '1010110';
    return {
      bits: b
    };
  },
  t: [1, 3, 2, 4],
  x: [0, 1, 3],
  w: ['Count the 1s in [[bits#]]: there are [[o0#]].', 'Even parity: choose the parity bit so the total number of 1s is even → parity bit [[o1#]], codeword [[o2#]]', 'Odd parity: choose it so the total is odd → parity bit [[o3#]], codeword [[o4#]]']
};
DS.F55 = {
  s: [0, 1],
  g: function g(R, P) {
    var gen = P(['1011', '1101', '10011', '11001', '110101']),
      n = P([8, 9, 10, 11, 12]);
    var d = '1';
    for (var i = 1; i < n; i++) d += R() < .5 ? '0' : '1';
    return {
      d: d,
      g: gen
    };
  },
  t: [0, 1],
  w: [function (v) {
    return 'Append ' + (v.g.length - 1) + ' zeros to the message (the generator has ' + v.g.length + ' bits): ' + v.d + '0'.repeat(v.g.length - 1);
  }, 'Divide modulo 2 (XOR) by the generator [[g#]]. Each step XORs the 1 at the left of the working bits:', function (v) {
    return DEP.crc(v.d, v.g.replace(/^0+/, '')).lines;
  }, 'What is left in the last bits after the final XOR is the CRC: [[o0#]]', 'Transmitted frame = message + CRC = [[o1#]]']
};
DS.F56 = {
  r: {
    m: [4, 7, 8, 11, 16, 26, 32, 57, 64, 120]
  },
  t: [0, 1],
  x: [0, 1],
  w: ['Find the smallest n with 2^{n} ≥ m + n + 1, where m = [[m#]]:', function (v) {
    var L = [];
    var n = 0;
    do {
      n++;
      L.push('n = ' + n + ':  2^{' + n + '} = ' + Math.pow(2, n) + '  versus  m + n + 1 = ' + (v.m + n + 1) + (Math.pow(2, n) >= v.m + n + 1 ? '  → satisfied' : '  → too small'));
    } while (Math.pow(2, n) < v.m + n + 1);
    return L;
  }, 'So n = [[o0#]] check bits and the code word is m + n = [[o1#]] bits long']
};
DS.F57 = {
  r: {
    n: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]
  },
  x: [0],
  w: ['f_{cg} = 112 − 4n = 112 − 4 × [[n#]] = [[o0]]']
};
DS.F58 = {
  r: {
    ch: [12, 24, 48, 96],
    bits: [7, 8],
    fs: [8]
  },
  t: [1, 2],
  x: [1],
  w: ['DS-0 rate = bits × f_{s} = [[bits#]] × [[fs#]] kHz = [[o0]]', 'Frame = channels × bits + 1 framing bit = [[ch#]] × [[bits#]] + 1 = [[o1]]', 'Line rate = frame bits × f_{s} = [[o1#]] × [[fs#]] kHz = [[o2]]']
};
DS.F59 = {
  r: {
    n: [32, 64, 100, 128, 193, 256, 512],
    r: [.5, 1.544, 2.048, 10]
  },
  t: [2, 0, 1],
  w: ['t_{b} = 1/bit rate = 1/([[r#]] Mb/s) = [[o0]]', 'T = Nt_{b} = [[n#]] × [[o0#]] µs = [[o1]]', 'Synchronization time = 2N²t_{b} = 2 × [[n#]]² × [[o0#]] µs = [[o2]]']
};
DS.F60 = {
  r: {
    n: [64, 128, 256, 512, 1024],
    k: [4, 6, 8, 10]
  },
  w: ['Average bits = N²/[2(2^{K} − 1)] = [[n#]]²/[2(2^{[[k#]]} − 1)] = [[o0]]']
};
DS.F61 = {
  r: {
    b: [64, 56],
    d: [16]
  },
  x: [0],
  w: ['BRI payload = 2B + D = 2 × [[b#]] + [[d#]] = [[o0]]']
};
DS.F62 = {
  r: {
    b: [64],
    d: [64]
  },
  t: [0, 1, 2, 3],
  x: [0, 1, 2, 3],
  w: ['23B + D = 23 × [[b#]] + [[d#]] = [[o0]]', '30B + D = 30 × [[b#]] + [[d#]] = [[o1]]', 'Add framing: American line rate = [[o0#]] + 8 = [[o2]];  European line rate = [[o1#]] + 64 = [[o3]]']
};
DS.F63 = {
  r: {
    n: [4, 5, 6, 8, 10, 12, 20, 50]
  },
  x: [0],
  w: ['Links = n(n − 1)/2 = [[n#]] × ([[n#]] − 1)/2 = [[o0#]]']
};
DS.F64 = {
  r: {
    p: [8, 16, 20, 22, 24, 26, 27, 28, 29, 30]
  },
  t: [1, 2, 0],
  x: [0, 1],
  w: ['Host bits h = 32 − p = 32 − [[p#]] = [[o0#]]', 'Usable hosts = 2^{h} − 2 = 2^{[[o0#]]} − 2 = [[o1#]]', 'Mask: [[p#]] ones followed by [[o0#]] zeros → [[o2#]]']
};
DS.F65 = {
  g: function g(R, P) {
    var pr = [5, 7, 11, 13, 17, 19, 23];
    var p = P(pr);
    var q = P(pr);
    while (q === p) q = P(pr);
    var ph = (p - 1) * (q - 1);
    var e = P([3, 5, 7, 11, 13]);
    while (_gcd(e, ph) !== 1 || e >= ph) e = P([3, 5, 7, 11, 13, 17, 19]);
    var n = p * q;
    return {
      p: p,
      q: q,
      e: e,
      m: 2 + Math.floor(R() * Math.min(n - 3, 40))
    };
  },
  t: [3, 2, 0],
  x: [0, 1, 2, 3],
  w: ['n = pq = [[p#]] × [[q#]] = [[o0#]] and (p − 1)(q − 1) = [[o1#]]', 'd is the number that satisfies e·d ≡ 1 (mod [[o1#]]); the smallest is d = [[o2#]]', 'Encrypt: C = M^{e} mod n = [[m#]]^{[[e#]]} mod [[o0#]] = [[o3#]]  (use repeated squaring)', 'Check: C^{d} mod n = [[o4#]], which returns the original M']
};
DS.F67 = {
  r: {
    hdr: [3, 5, 8],
    pay: [32, 48, 64]
  },
  t: [1, 0],
  x: [0],
  w: ['Cell size = header + payload = [[hdr#]] + [[pay#]] = [[o0]]', 'Header overhead = header/cell × 100 % = [[hdr#]]/[[o0#]] × 100 % = [[o1]]']
};
DS.F68 = {
  r: {
    er: [1, 1.5, 2.3],
    s: [10, 12.7, 20, 25],
    d: [1.5, 2.05, 3, 4]
  },
  ok: function ok(v, o) {
    return v.s > v.d * 2 && o[0][1] > 100 && o[0][1] < 700;
  },
  w: ['Z_{0} = (276/√ε_{r}) log(2S/d) = (276/√[[er#]]) × log(2 × [[s#]]/[[d#]]) = [[o0]]']
};
DS.F69 = {
  r: {
    er: [1, 2.1, 2.25, 2.3],
    D: [4, 5, 7.24, 10],
    d: [1, 1.5, 2.17, 3]
  },
  ok: function ok(v) {
    return v.D >= v.d * 1.5;
  },
  t: [0, 1],
  w: ['Z_{0} = (138/√ε_{r}) log(D/d) = (138/√[[er#]]) × log([[D#]]/[[d#]]) = [[o0]]', 'Velocity factor = 1/√ε_{r} = 1/√[[er#]] = [[o1#]]']
};
DS.F70 = {
  r: {
    r: [.02, .05, .1, .2],
    l: [200, 250, 300, 400],
    g: [0],
    c: [50, 80, 100, 150],
    f: [10, 50, 100, 500]
  },
  t: [0, 3],
  ex: function ex(v) {
    var w = 2 * Math.PI * v.f * 1e6;
    return {
      xw: w,
      xwl: w * v.l * 1e-9,
      xwc: w * v.c * 1e-12 * 1e3
    };
  },
  w: ['ω = 2πf = 2π × [[f#]] MHz = [[xw]] rad/s', 'Series impedance per metre: Z = R + jωL = [[r#]] + j[[xwl]] Ω/m', 'Shunt admittance per metre: Y = G + jωC = [[g#]] + j[[xwc]] mS/m  (G is zero here)', '|Z_{0}| = |√(Z/Y)| = [[o0]],  ∠Z_{0} = [[o1]]', 'γ = √(ZY) = α + jβ, so β = [[o3]] and α = [[o2]]; the lossless estimate √(L/C) = [[o4]]']
};
DS.F71 = {
  r: {
    lam: [.1, .3, 1, 3, 10, 30]
  },
  t: [0, 1],
  w: ['β = 2π/λ = 2π/[[lam#]] = [[o0]]', 'In degrees: β = 360/λ = 360/[[lam#]] = [[o1]]']
};
DS.F72 = {
  r: {
    er: [1, 1.5, 2.1, 2.25, 2.3, 3, 4.5]
  },
  t: [0, 1],
  w: ['v_{f} = 1/√ε_{r} = 1/√[[er#]] = [[o0#]]', 'v_{p} = v_{f} × c = [[o0#]] × 3 × 10^{8} = [[o1]]']
};
DS.F73 = {
  r: {
    rl: [10, 25, 30, 75, 100, 150, 200],
    xl: [0, 0, 25, -25, 50, -50],
    z0: [50, 75]
  },
  ok: function ok(v, o) {
    return o[0][1] > .1 && o[0][1] < .9;
  },
  t: [0, 2, 3, 4, 5],
  ex: function ex(v) {
    return {
      xzl: DEP.cx(v.rl, v.xl),
      xnum: DEP.cx(v.rl - v.z0, v.xl),
      xden: DEP.cx(v.rl + v.z0, v.xl)
    };
  },
  w: ['Z_{L} = [[xzl]] Ω and Z_{0} = [[z0#]] Ω', 'Γ = (Z_{L} − Z_{0})/(Z_{L} + Z_{0}) = ([[xnum]])/([[xden]])', '|Γ| = [[o0#]] and ∠Γ = [[o1]]', 'SWR = (1 + |Γ|)/(1 − |Γ|) = (1 + [[o0#]])/(1 − [[o0#]]) = [[o2#]]', 'Return loss = −20 log|Γ| = [[o3]]', 'Mismatch loss = −10 log(1 − |Γ|²) = [[o4]]', 'Reflected power = |Γ|² × 100 % = [[o5]]']
};
DS.F74 = {
  r: {
    vmax: [6, 8, 10, 12, 15],
    vmin: [2, 3, 4, 5]
  },
  ok: function ok(v) {
    return v.vmax > v.vmin * 1.1;
  },
  t: [0, 1, 2],
  w: ['VSWR = V_{max}/V_{min} = [[vmax#]]/[[vmin#]] = [[o0#]]', '|Γ| = (VSWR − 1)/(VSWR + 1) = ([[o0#]] − 1)/([[o0#]] + 1) = [[o1#]]', 'Reflected power = |Γ|² × 100 % = [[o2]]', 'PSWR = VSWR² = [[o3#]]']
};
DS.F75 = {
  r: {
    swr: [1.2, 1.5, 2, 2.5, 3, 4, 5, 10]
  },
  t: [1, 2, 0],
  w: ['|Γ| = (SWR − 1)/(SWR + 1) = ([[swr#]] − 1)/([[swr#]] + 1) = [[o0#]]', 'Return loss = −20 log|Γ| = [[o1]]', 'Mismatch loss = −10 log(1 − |Γ|²) = [[o2]]']
};
DS.F78 = {
  r: {
    rl: [50, 75, 100, 150],
    xl: [0, 25, -25, 50],
    z0: [50, 75],
    s: [.05, .125, .2, .3, .375, .4]
  },
  t: [0, 1, 2],
  ex: function ex(v) {
    return {
      xbs: 360 * v.s,
      xt: Math.tan(2 * Math.PI * v.s),
      xzl: DEP.cx(v.rl, v.xl)
    };
  },
  w: ['βs = 360° × [[s#]] = [[xbs]]°  and  tan βs = [[xt]]', 'Z_{in} = Z_{0}(Z_{L} + jZ_{0} tan βs)/(Z_{0} + jZ_{L} tan βs), with Z_{L} = [[xzl]] Ω and Z_{0} = [[z0#]] Ω', 'Working the complex division gives R_{in} = [[o0]] and X_{in} = [[o1]]', '|Z_{in}| = √(R_{in}² + X_{in}²) = [[o2]] and ∠Z_{in} = [[o3]]']
};
DS.F80 = {
  r: {
    z0: [50, 75, 300],
    rl: [10, 25, 100, 200, 300, 600]
  },
  w: ['Z_{OT} = √(Z_{0}R_{L}) = √([[z0#]] × [[rl#]]) = [[o0]]']
};
DS.F81 = {
  r: {
    z0: [50, 75],
    swr: [1.5, 2, 3, 5],
    th: [30, 45, 60, 90, 120, 150]
  },
  t: [0, 1, 4, 5],
  ex: function ex(v) {
    return {
      xthr: v.th * Math.PI / 180
    };
  },
  w: ['R_{MIN} = Z_{0}/SWR = [[z0#]]/[[swr#]] = [[o0]]', 'R_{MAX} = Z_{0} × SWR = [[z0#]] × [[swr#]] = [[o1]]', 'θ = [[th#]]° = [[xthr]] rad', 's_{MIN} = (θ + π)/(2β) = (θ + π)/(4π) λ = [[o4]]', 's_{MAX} = θ/(2β) = θ/(4π) λ = [[o5]]']
};
DS.F82 = {
  r: {
    xl: [25, 50, 100, -50, -100, 75],
    zos: [50, 75, 100]
  },
  t: [2, 1],
  ex: function ex(v) {
    return {
      xtv: -v.xl / v.zos
    };
  },
  w: ['tan βs = −X_{L}/Z_{os} = −([[xl#]])/[[zos#]] = [[xtv]]', 'βs = tan^{−1}([[xtv]]) = [[o1]]  (180° is added when the arctangent is negative)', 'Stub length s = βs/(2π) = [[o2]]']
};
DS.F83 = {
  r: {
    xl: [25, 50, 100, -50, -100],
    zos: [50, 75, 100]
  },
  t: [2, 1],
  ex: function ex(v) {
    return {
      xtv: v.zos / v.xl
    };
  },
  w: ['tan βs = Z_{os}/X_{L} = [[zos#]]/([[xl#]]) = [[xtv]]', 'βs = tan^{−1}([[xtv]]) = [[o1]]  (180° is added when the arctangent is negative)', 'Stub length s = βs/(2π) = [[o2]]']
};
DS.F84 = {
  r: {
    b: [5, 10, 20, -10, -20],
    yos: [10, 20, 25]
  },
  t: [2, 1],
  ex: function ex(v) {
    return {
      xtv: v.yos / v.b
    };
  },
  w: ['tan βs = Y_{os}/B = [[yos#]]/([[b#]]) = [[xtv]]', 'βs = tan^{−1}([[xtv]]) = [[o1]]  (180° is added when the arctangent is negative)', 'Stub length s = βs/(2π) = [[o2]]']
};
DS.F85 = {
  r: {
    b: [5, 10, 20, -10, -20],
    yos: [10, 20, 25]
  },
  t: [2, 1],
  ex: function ex(v) {
    return {
      xtv: -v.b / v.yos
    };
  },
  w: ['tan βs = −B/Y_{os} = −([[b#]])/[[yos#]] = [[xtv]]', 'βs = tan^{−1}([[xtv]]) = [[o1]]  (180° is added when the arctangent is negative)', 'Stub length s = βs/(2π) = [[o2]]']
};
DS.F86 = {
  r: {
    er: [2.2, 3.4, 4.5, 10.2],
    h: [.5, .8, 1.6, 3.2],
    w: [.5, 1, 2.9, 3, 5],
    t: [.017, .035]
  },
  ok: function ok(v, o) {
    return o[0][1] > 20 && o[0][1] < 150 && 5.98 * v.h / (.8 * v.w + v.t) > 1.5;
  },
  w: ['Z_{0} = [87/√(ε_{r} + 1.41)] ln[5.98h/(0.8w + t)]', '= [87/√([[er#]] + 1.41)] × ln[5.98 × [[h#]]/(0.8 × [[w#]] + [[t#]])] = [[o0]]']
};
DS.F87 = {
  r: {
    er: [2.2, 2.5, 4, 4.5],
    d: [1.6, 3.2, 5],
    w: [.3, .5, 1],
    t: [.017, .035]
  },
  ok: function ok(v, o) {
    return o[0][1] > 20 && o[0][1] < 150;
  },
  w: ['Z_{0} = (60/√ε_{r}) ln[4d/(0.67π(0.8w + t))]', '= (60/√[[er#]]) × ln[4 × [[d#]]/(0.67π × (0.8 × [[w#]] + [[t#]]))] = [[o0]]']
};
DS.F89 = {
  r: {
    er: [1.0006, 1, 2.25, 4]
  },
  w: ['Z_{0} = 377/√ε_{r} = 377/√[[er#]] = [[o0]]']
};
DS.F90 = {
  r: {
    p: [10, 50, 100, 1000, 10000],
    r: [100, 500, 1000, 5000, 10000]
  },
  t: [0, 1],
  w: ['P_{D} = P_{rad}/(4πR²) = [[p#]]/(4π × [[r#]]²) = [[o0]]', 'E = √(377P_{D}) = √(377 × [[o0#]] × 10^{−6}) = [[o1]]']
};
DS.F91 = {
  r: {
    p: [10, 50, 100, 1000, 10000],
    r: [100, 500, 1000, 5000, 10000]
  },
  w: ['E = √(30P_{rad})/R = √(30 × [[p#]])/[[r#]] = [[o0]]']
};
DS.F92 = {
  r: {
    d: [1, 5, 10, 20, 40, 100],
    f: [.9, 2.4, 6, 8, 12, 18]
  },
  t: [2],
  w: ['λ = c/f = [[o0]], so FSL = (4πD/λ)² = [[o1#]] as a ratio', 'In dB: 10 log FSL = [[o2]]', 'Shortcut (92.4 is the rounded constant): 92.4 + 20 log f_{GHz} + 20 log D_{km} = 92.4 + 20 log([[f#]]) + 20 log([[d#]]) = [[o3]]']
};
DS.F93 = {
  r: {
    d: [10, 20, 30, 40, 50, 60],
    f: [2, 4, 6, 8, 11, 18],
    a: [.25, 1, 4],
    b: [.125, .25, .5, 1],
    r: [.99, .999, .9999]
  },
  ok: function ok(v, o) {
    return o[0][1] > 0;
  },
  ex: function ex(v) {
    return {
      xa: 30 * Math.log10(v.d),
      xb: 10 * Math.log10(6 * v.a * v.b * v.f),
      xc: -10 * Math.log10(1 - v.r)
    };
  },
  w: ['30 log D = 30 log([[d#]]) = [[xa]] dB', '10 log(6ABf) = 10 log(6 × [[a#]] × [[b#]] × [[f#]]) = [[xb]] dB', '−10 log(1 − R) = −10 log(1 − [[r#]]) = [[xc]] dB', 'Add the three terms and subtract 70 dB: FM = [[o0]]']
};
DS.F94 = {
  r: {
    n: [1e11, 5e11, 1e12, 2e12, 5e12]
  },
  w: ['f_{c} = 9√N_{max} = 9 × √([[n#]]) Hz = [[o0]]']
};
DS.F95 = {
  r: {
    fc: [3, 5, 7, 9, 12],
    th: [50, 60, 65, 70, 75, 80]
  },
  t: [0, 1],
  w: ['MUF = f_{c} sec θ_{i} = [[fc#]]/cos([[th#]]°) = [[o0]]', 'OWF = 0.85 × MUF = 0.85 × [[o0#]] = [[o1]]']
};
DS.F96 = {
  r: {
    d: [500, 800, 1000, 1500, 2000],
    th: [60, 65, 70, 75, 80]
  },
  w: ['h_{v} = d/(2 tan θ_{i}) = [[d#]]/(2 tan [[th#]]°) = [[o0]]']
};
DS.F97 = {
  r: {
    ht: [20, 50, 100, 150, 300],
    hr: [2, 10, 50, 100]
  },
  t: [0],
  w: ['D = √(17h_{t}) + √(17h_{r}) = √(17 × [[ht#]]) + √(17 × [[hr#]]) = [[o0]]']
};
DS.F98 = {
  r: {
    d1: [5, 10, 15, 20, 25],
    d2: [5, 10, 20, 25, 30],
    k: [1, 1.3333, 2]
  },
  w: ['h = d_{1}d_{2}/(12.75K) = [[d1#]] × [[d2#]]/(12.75 × [[k#]]) = [[o0]]']
};
DS.F99 = {
  r: {
    n: [1],
    d1: [5, 10, 20, 30],
    d2: [5, 10, 20, 30],
    f: [2, 4, 6, 8, 11, 18]
  },
  t: [0, 1],
  w: ['R_{1} = 17.3 √(n d_{1}d_{2}/(f(d_{1} + d_{2}))) = 17.3 √([[n#]] × [[d1#]] × [[d2#]]/([[f#]] × ([[d1#]] + [[d2#]]))) = [[o0]]', 'Clearance needed = 0.6 R_{1} = [[o1]]']
};
DS.F100 = {
  r: {
    ns: [250, 280, 301, 320, 350]
  },
  t: [1],
  w: ['r_{e} = r_{0}/[1 − 0.04665 e^{0.005577N_{s}}] = 6370/[1 − 0.04665 e^{0.005577 × [[ns#]]}] = [[o0]]', 'k = r_{e}/r_{0} = [[o0#]]/6370 = [[o1]]']
};
DS.F101 = {
  r: {
    p: [10, 25, 50, 100],
    i: [.5, 1, 2],
    re: [.5, 1, 2, 5]
  },
  t: [0, 1, 2],
  w: ['R_{r} = P_{rad}/I² = [[p#]]/[[i#]]² = [[o0]]', 'R_{a} = R_{e} + R_{r} = [[re#]] + [[o0#]] = [[o1]]', 'η = R_{r}/(R_{r} + R_{e}) = [[o0#]]/([[o0#]] + [[re#]]) = [[o2]]']
};
DS.F102 = {
  r: {
    pr: [60, 75, 80, 90, 95],
    pin: [100, 120, 150, 200]
  },
  ok: function ok(v) {
    return v.pr < v.pin;
  },
  t: [0, 1],
  w: ['η = P_{rad}/P_{in} × 100 % = [[pr#]]/[[pin#]] × 100 % = [[o0]]', 'Power dissipated as heat: P_{d} = P_{in} − P_{rad} = [[pin#]] − [[pr#]] = [[o1]]']
};
DS.F104 = {
  r: {
    p: [1, 5, 10, 20, 50, 100],
    g: [3, 6, 9, 12, 15, 20, 30]
  },
  t: [1, 2, 0],
  ex: function ex(v) {
    return {
      xgr: Math.pow(10, v.g / 10)
    };
  },
  w: ['Antenna gain as a ratio: 10^{[[g#]]/10} = [[xgr]]', 'EIRP = P_{IN} × gain = [[p#]] × [[xgr]] = [[o0]]', 'In dBW: 10 log(EIRP) = [[o1]];  in dBm: [[o2]]']
};
DS.F105 = {
  r: {
    g: [10, 15, 20, 25, 30],
    f: [1, 2.4, 6, 12],
    pd: [.1, 1, 10]
  },
  t: [0, 1],
  ex: function ex(v) {
    return {
      xlam: 3e8 / (v.f * 1e9),
      xgr: Math.pow(10, v.g / 10)
    };
  },
  w: ['λ = c/f = 3 × 10^{8}/([[f#]] × 10^{9}) = [[xlam]] m and G_{r} = 10^{[[g#]]/10} = [[xgr]]', 'A_{c} = G_{r}λ²/(4π) = [[o0]]', 'P_{cap} = P_{D}A_{c} = [[pd#]] µW/m² × [[o0#]] m² = [[o1]]']
};
DS.F109 = {
  g: function g(R, P) {
    var f = P([.5, .8, 1, 1.5, 2, 2.4]),
      lam = .3 / f;
    return {
      f: f,
      d: Number((lam / Math.PI).toPrecision(2)),
      s: Number((lam / 4).toPrecision(2)),
      n: P([6, 8, 10, 12, 15, 20])
    };
  },
  t: [0, 1],
  ex: function ex(v) {
    return {
      xlam: 3e8 / (v.f * 1e9)
    };
  },
  w: ['λ = c/f = [[xlam]] m (the helix is sized with D ≈ λ/π and S ≈ λ/4)', 'G = 10 log[15π²D²NS/λ³] = 10 log[15π² × [[d#]]² × [[n#]] × [[s#]]/[[xlam]]³] = [[o0]]', 'θ = 52λ^{3/2}/(πD√(NS)) = [[o1]]']
};
DS.F110 = {
  r: {
    d: [.6, 1.2, 1.8, 2.4, 3, 4.5],
    f: [4, 6, 11, 12, 14],
    e: [.5, .55, .6, .65]
  },
  t: [1, 2],
  ex: function ex(v) {
    return {
      xlam: 3e8 / (v.f * 1e9)
    };
  },
  w: ['λ = c/f = [[xlam]] m', 'G = η(πD/λ)² = [[e#]] × (π × [[d#]]/[[xlam]])² = [[o0#]]', 'In dBi: 10 log G = [[o1]]', 'Beamwidth θ = 70λ/D = 70 × [[xlam]]/[[d#]] = [[o2]]']
};
DS.F111 = {
  r: {
    de: [5, 8, 10, 15, 20],
    dh: [8, 10, 15, 20, 30],
    f: [6, 8, 10, 12]
  },
  ok: function ok(v) {
    return v.dh >= v.de;
  },
  t: [1, 2, 3],
  ex: function ex(v) {
    return {
      xlam: 3e8 / (v.f * 1e9)
    };
  },
  w: ['λ = c/f = [[xlam]] m', 'G = 7.5 d_{E}d_{H}/λ² = 7.5 × ([[de#]] cm × [[dh#]] cm)/λ² = [[o0#]]', 'In dBi: 10 log G = [[o1]]', 'θ_{H} = 70λ/d_{H} = [[o2]] and θ_{E} = 56λ/d_{E} = [[o3]]']
};
DS.F113 = {
  g: function g(R, P) {
    return _objectSpread(_objectSpread({}, P([{
      a: 22.86,
      b: 10.16
    }, {
      a: 19.05,
      b: 9.525
    }, {
      a: 15.8,
      b: 7.9
    }, {
      a: 28.5,
      b: 12.62
    }, {
      a: 34.85,
      b: 15.8
    }])), P([{
      m: 1,
      n: 0
    }, {
      m: 2,
      n: 0
    }, {
      m: 0,
      n: 1
    }, {
      m: 1,
      n: 1
    }]));
  },
  t: [0, 1],
  w: ['λ_{c} = 2/√[(m/a)² + (n/b)²] = 2/√[([[m#]]/[[a#]])² + ([[n#]]/[[b#]])²] mm = [[o0]]', 'f_{c} = c/λ_{c} = 3 × 10^{8}/[[o0#]] mm = [[o1]]']
};
export var _wgG = function _wgG(R, P) {
  var lc = P([45.72, 38.1, 57.15, 30, 35]),
    fc = 300 / lc;
  return {
    lc: lc,
    f: Number((fc * P([1.15, 1.3, 1.5, 1.8])).toPrecision(3))
  };
};
DS.F114 = {
  g: _wgG,
  t: [1],
  w: ['λ = c/f = 300/[[f#]] mm = [[o0]]', 'λ_{g} = λ/√(1 − (λ/λ_{c})²) = [[o0#]]/√(1 − ([[o0#]]/[[lc#]])²) = [[o1]]']
};
DS.F115 = {
  g: _wgG,
  t: [0, 1],
  ex: function ex(v) {
    var lam = 300 / v.f;
    return {
      xlam: lam,
      xk: Math.sqrt(1 - Math.pow(lam / v.lc, 2))
    };
  },
  w: ['λ = c/f = 300/[[f#]] mm = [[xlam]] mm', 'k = √(1 − (λ/λ_{c})²) = √(1 − ([[xlam]]/[[lc#]])²) = [[xk]]', 'v_{g} = c k = 3 × 10^{8} × [[xk]] = [[o0]]', 'v_{p} = c/k = [[o1]]  (check: v_{g}v_{p} = c², ratio [[o2#]])']
};
DS.F116 = {
  g: _wgG,
  t: [0, 1],
  ex: function ex(v) {
    var lam = 300 / v.f;
    return {
      xlam: lam,
      xk: Math.sqrt(1 - Math.pow(lam / v.lc, 2))
    };
  },
  w: ['λ = c/f = 300/[[f#]] mm = [[xlam]] mm', 'k = √(1 − (λ/λ_{c})²) = √(1 − ([[xlam]]/[[lc#]])²) = [[xk]]', 'Z_{TE} = 377/k = [[o0]]', 'Z_{TM} = 377 × k = [[o1]]']
};
DS.F117 = {
  r: {
    c0: [10, 20, 50, 100],
    v: [1, 2, 4, 6, 9, 12]
  },
  w: ['C = C_{0}/√(1 + 2|V|) = [[c0#]]/√(1 + 2 × [[v#]]) = [[o0]]']
};
export var _fibG = function _fibG(R, P) {
  var nco = P([1.46, 1.48, 1.5, 1.55, 1.62]),
    d = P([.01, .02, .03, .05, .1]);
  return {
    nco: nco,
    ncl: Number((nco - d).toFixed(3))
  };
};
DS.F118 = {
  g: _fibG,
  w: ['θ_{c} = arcsin(n_{clad}/n_{core}) = arcsin([[ncl#]]/[[nco#]]) = [[o0]]']
};
DS.F119 = {
  g: _fibG,
  t: [0, 1, 2],
  w: ['NA = √(n_{core}² − n_{clad}²) = √([[nco#]]² − [[ncl#]]²) = [[o0#]]', 'θ_{A} = arcsin(NA) = [[o1]]', 'Acceptance cone = 2θ_{A} = [[o2]]']
};
DS.F120 = {
  r: {
    pt: [-10, -3, 0, 3, 5],
    a: [.2, .25, .35, .5, 1],
    l: [10, 20, 40, 80, 100],
    x: [1, 2, 3, 5]
  },
  t: [1, 0],
  ex: function ex(v) {
    return {
      xfl: v.a * v.l
    };
  },
  w: ['Fiber loss = α × L = [[a#]] × [[l#]] = [[xfl]] dB', 'Total loss = fiber + connectors and splices = [[xfl]] + [[x#]] = [[o0]]', 'P_{r} = P_{t} − total loss = [[pt#]] − [[o0#]] = [[o1]]']
};
DEP.ids = function () {
  return FORMS.filter(function (f) {
    return f.calc && DS[f.id];
  }).map(function (f) {
    return f.id;
  });
};
DEP.isNum = function (s) {
  return typeof s === 'string' && /^-?\d+(\.\d+)?$/.test(s);
};
DEP.tolOf = function (unit, ans, exact) {
  if (exact) return .5;
  if (/^dB/.test(unit || '')) return .15;
  if (unit === '°') return Math.max(Math.abs(ans) * .01, .05);
  return Math.max(Math.abs(ans) * .01, 1e-12);
};
DEP.make = function (fid, seed) {
  var f = DEP.byId(fid),
    sp = DS[fid] || {},
    c = f && (f.calc || DEP.X && DEP.X[fid]);
  if (!f || !c) return null;
  var R = DEP.rng(seed * 7919 + fid.length * 131 + parseInt(fid.slice(1), 10) * 17 >>> 0),
    P = function P(a) {
      return a[Math.floor(R() * a.length)];
    };
  var _loop3 = function _loop3() {
      var v = {};
      if (sp.g) v = _objectSpread({}, sp.g(R, P));else c.i.forEach(function (a) {
        var k = a[0];
        if (a[4] === 'text') {
          v[k] = a[3];
          return;
        }
        v[k] = sp.r && sp.r[k] ? P(sp.r[k]) : DEP.scale(a[3], R);
      });
      var o;
      try {
        o = c.o(v);
      } catch (e) {
        return 0;
      }
      if (!o || o.some(function (r) {
        return r[0] === 'Result' || typeof r[1] === 'number' && !isFinite(r[1]);
      })) return 0;
      if (sp.ok && !sp.ok(v, o)) return 0;
      var cand = sp.t && sp.t.length ? sp.t : [o.findIndex(function (r) {
        return typeof r[1] === 'number';
      })];
      var idx = P(cand),
        val = o[idx][1],
        unit = o[idx][2];
      var kind = !(sp.s && sp.s.includes(idx)) && (typeof val === 'number' || DEP.isNum(val)) ? 'num' : 'str';
      var ans = kind === 'num' ? Number(val) : String(val),
        exact = kind === 'num' && sp.x && sp.x.includes(idx);
      var pr = {
        fid: fid,
        name: f.name,
        topic: f.topic,
        s: f.s,
        seed: seed,
        v: v,
        o: o,
        given: c.i.map(function (a) {
          return {
            k: a[0],
            label: a[1],
            unit: DEP.unit(a[2]),
            val: v[a[0]],
            txt: a[4] === 'text'
          };
        }),
        target: {
          idx: idx,
          label: o[idx][0],
          unit: DEP.unit(unit),
          ans: ans,
          kind: kind,
          exact: exact,
          tol: kind === 'num' ? DEP.tolOf(unit, ans, exact) : 0
        }
      };
      pr.words = DEP.words ? DEP.words(pr) : null;
      return {
        v: pr
      };
    },
    _ret2;
  for (var tries = 0; tries < 120; tries++) {
    _ret2 = _loop3();
    if (_ret2 === 0) continue;
    if (_ret2) return _ret2.v;
  }
  return null;
};
DEP.fill = function (tpl, p, x) {
  return tpl.replace(/\[\[(\w+)(#?)\]\]/g, function (m, k, h) {
    var n,
      u = '';
    var mo = /^o(\d+)$/.exec(k);
    if (mo) {
      var r = p.o[+mo[1]];
      if (!r) return '?';
      n = r[1];
      u = r[2];
    } else if (k in p.v) {
      n = p.v[k];
      var a = p.given.find(function (g) {
        return g.k === k;
      });
      u = a ? a.unit : '';
    } else if (x && k in x) {
      n = x[k];
    } else return '?';
    if (typeof n === 'string') return n;
    return h ? DEP.sig(n) : DEP.withUnit(n, u);
  });
};
DEP.steps = function (p) {
  var sp = DS[p.fid] || {},
    x = sp.ex ? sp.ex(p.v, p.o) : {},
    out = [];
  (sp.w || []).forEach(function (l) {
    var r = typeof l === 'function' ? l(p.v, p.o, x) : l;
    (Array.isArray(r) ? r : [r]).forEach(function (s) {
      return out.push(DEP.fill(s, p, x));
    });
  });
  return out;
};
DEP.parse = function (raw) {
  if (/\d\s*e\s*[-+]?$/i.test(String(raw).trim())) return null;
  var m = /^([-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?)\s*(?:[x×*]\s*10\s*\^?\s*\{?\s*([-+]?\d+)\s*\}?)?\s*[A-Za-zμµ°Ω%/]*$/i.exec(String(raw).replace(/,/g, '').replace(/[−–]/g, '-').trim());
  if (!m) return null;
  var n = Number(m[2] !== undefined ? m[1] + 'e' + m[2] : m[1]);
  return isFinite(n) ? n : null;
};
DEP.check = function (p, raw) {
  var t = p.target;
  if (t.kind === 'str') return {
    ok: String(raw).replace(/\s+/g, '') === t.ans.replace(/\s+/g, ''),
    bad: !String(raw).trim()
  };
  var n = DEP.parse(raw);
  if (n === null) return {
    ok: false,
    bad: true
  };
  return {
    ok: Math.abs(n - t.ans) <= t.tol,
    bad: false
  };
};
DEP.set = function (ids, n, seed) {
  var R = DEP.rng(seed >>> 0),
    pool = ids.filter(function (id) {
      return DS[id] && DEP.byId(id) && DEP.byId(id).calc;
    }),
    a = _toConsumableArray(pool);
  for (var i = a.length - 1; i > 0; i--) {
    var j = Math.floor(R() * (i + 1));
    var _ref82 = [a[j], a[i]];
    a[i] = _ref82[0];
    a[j] = _ref82[1];
  }
  var out = [];
  for (var _i10 = 0; _i10 < n && a.length; _i10++) {
    var p = DEP.make(a[_i10 % a.length], seed * 31 + _i10 * 977 + 1);
    if (p) out.push(p);
  }
  return out;
};
DEP.WS = {
  F1: 'An AM broadcast station limits its audio to a highest modulating frequency of [[fm]].',
  F2: 'A sinusoidal carrier has a peak amplitude of [[ec]] and a frequency of [[fc]]. Time is measured from the instant the carrier voltage crosses zero going positive; look at the carrier [[t]] after that instant.',
  F3: 'A carrier of peak amplitude [[ec]] is amplitude-modulated by a single tone of peak amplitude [[em]] and frequency [[fm]]. Time is measured from the instant the tone crosses zero going positive; look at the wave [[t]] later.',
  F4: 'The envelope of an AM wave seen on an oscilloscope reaches a maximum of [[vmax]] and falls to a minimum of [[vmin]], both measured from the zero line.',
  F5: 'A carrier is modulated at the same time by three tones whose modulation indices are [[m1#]], [[m2#]] and [[m3#]]. (A value of 0 means that tone is absent.)',
  F6: 'An unmodulated AM carrier has a peak voltage of [[ec]] across a load of [[r]].',
  F7: 'An AM transmitter has an unmodulated carrier power of [[pc]] and is modulated by a single tone to a modulation index of [[m#]].',
  F8: 'An AM transmitter has an unmodulated carrier power of [[pc]] and is modulated by a single tone to a modulation index of [[m#]].',
  F9: 'The antenna current of an AM transmitter is [[ic]] with no modulation. A single tone then modulates the carrier to a modulation index of [[m#]].',
  F10: 'An AM transmitter has an unmodulated carrier power of [[pc]] and is modulated by a single tone to a modulation index of [[m#]]. The station considers switching to a suppressed-carrier system.',
  F11: 'A double-sideband suppressed-carrier transmitter would have a carrier current of [[ic]] if the carrier were not suppressed. It is modulated to an index of [[m#]].',
  F12: 'A double-sideband suppressed-carrier transmitter would have an unmodulated carrier power of [[pc]] if the carrier were not suppressed. It is modulated to an index of [[m#]].',
  F13: 'A single-sideband suppressed-carrier transmitter would have a carrier current of [[ic]] if the carrier were not suppressed. It is modulated to an index of [[m#]].',
  F14: 'A single-sideband suppressed-carrier transmitter would have an unmodulated carrier power of [[pc]] if the carrier were not suppressed. It is modulated to an index of [[m#]].',
  F15: 'A series resonant circuit in a receiver front end uses a coil of [[l]] with a winding resistance of [[r]] and a capacitor of [[c]].',
  F16: 'An IF filter passes [[b30]] of bandwidth at its −30 dB points and [[b60]] at its −60 dB points.',
  F17: 'A superheterodyne AM receiver has an intermediate frequency of [[if]] and is tuned to a station at [[rf]].',
  F18: 'A receiver tuned to [[rf]] has an intermediate frequency of [[if]]. Its RF preselector has a loaded Q of [[q#]].',
  F19: 'In an FM transmitter the modulation index is [[mf#]] and the modulating tone is [[fm]]. Time is measured from the instant the tone crosses zero going positive; look [[t]] later.',
  F20: 'An FM transmitter has a peak frequency deviation of [[d]] when it is modulated by a tone of [[fm]].',
  F21: 'An FM station is permitted a maximum deviation of [[dm]]. During a programme the deviation actually reaches [[da]].',
  F22: 'An FM link is modulated by a [[fm]] tone with a peak deviation of [[d]]. The design counts [[n#]] significant sidebands on each side of the carrier.',
  F23: 'A phase modulator has a deviation sensitivity of [[kp]] and is driven by a modulating signal of peak amplitude [[vm]].',
  F24: 'A receiver must tune to a station at [[fs]]. A designer compares a direct-conversion receiver with a superheterodyne receiver that has an intermediate frequency of [[if]] and a local oscillator above the signal.',
  F25: 'A receiver can handle an input as strong as [[pmax]] without distortion and detect an input as weak as [[pmin]].',
  F26: 'A receiver front end is at a temperature of [[t]] and has a noise bandwidth of [[b]].',
  F27: 'A resistor of [[r]] at a temperature of [[t]] forms the input of an amplifier with a noise bandwidth of [[b]].',
  F28: 'Three independent noise sources in series produce noise voltages of [[a]], [[b]] and [[c]] (rms). A value of 0 means that source is absent.',
  F29: 'A diode carries a steady current of [[i]] in a circuit with a noise bandwidth of [[b]].',
  F30: 'At the output of a receiver the signal power is [[ps]] and the noise power is [[pn]].',
  F31: 'A power amplifier driven by a pure tone produces a fundamental of amplitude [[a1]] with second, third and fourth harmonics of amplitude [[a2]], [[a3]] and [[a4]].',
  F32: 'An amplifier has a signal-to-noise ratio of [[sin]] at its input and [[sout]] at its output.',
  F33: 'A low-noise amplifier has a noise figure of [[nf]]. The reference (ambient) temperature is [[ta]], and the antenna it will be connected to has the same noise temperature.',
  F34: 'A receiver output measured with the signal on reads [[snd]] (signal + noise + distortion), and with the signal removed it reads [[nd]] (noise + distortion).',
  F35: 'A receiver chain has three stages with gains of [[a]], [[b]] and [[c]]. The second stage is a lossy cable, so its gain is negative.',
  F36: 'A receiver has three stages in cascade with noise factors (as ratios) of [[f1#]], [[f2#]] and [[f3#]]. The first two stages have power gains (as ratios) of [[g1#]] and [[g2#]].',
  F37: 'Three stages in cascade have equivalent noise temperatures of [[t1]], [[t2]] and [[t3]]. The first two stages have power gains (as ratios) of [[g1#]] and [[g2#]].',
  F38: 'Three stages in cascade have equivalent noise resistances of [[r1]], [[r2]] and [[r3]]. The first two stages have power gains (as ratios) of [[g1#]] and [[g2#]].',
  F39: 'A voice circuit carries a test signal of [[pm]] at a point whose transmission level point (TLP) is [[tlp]]. A noise measurement on the same circuit reads [[da]].',
  F40: 'In Hartley\'s law a channel has a bandwidth of [[B]] and the constant k for the coding in use is [[k#]]. A message is sent for [[t]].',
  F41: 'A telephone channel has a bandwidth of [[b]] and a signal-to-noise ratio of [[snr]].',
  F42: 'A noiseless channel of bandwidth [[b]] carries a signal that uses [[m#]] distinct voltage levels.',
  F43: 'A modem sends data at [[fb]] using [[n#]] bits in every symbol.',
  F44: 'An ASK modem sends logic 1 as a burst of carrier and logic 0 as silence. The input bit rate is [[fb]].',
  F45: 'An FSK modem sends a mark at [[fm]] and a space at [[fs]], at an input bit rate of [[fb]].',
  F46: 'A BPSK modem shifts the carrier phase by 180° between logic 1 and logic 0. The input bit rate is [[fb]].',
  F47: 'A QPSK modem sends two bits in each phase state. The input bit rate is [[fb]].',
  F48: 'A microwave radio must carry [[fb]] using a modulation (PSK or QAM) that sends [[n#]] bits in each symbol.',
  F49: 'A signal with a highest frequency of [[fa]] is digitised by PCM with [[n#]] bits in each sample, sign bit included.',
  F50: 'A linear PCM coder accepts inputs up to [[vmax]] and has a resolution (smallest step) of [[res]].',
  F51: 'A PCM link must provide a dynamic range of [[dr]]. The codec it uses has [[act#]] bits per sample, sign bit included.',
  F52: 'A PCM system needs at least [[min#]] bits per sample, sign bit included, to meet its dynamic-range requirement, but the codec it uses has [[act#]] bits per sample.',
  F53: 'The data bits [[bits]] are to be protected by a single parity bit.',
  F54: 'A sender transmits three 8-bit words, [[a]], [[b]] and [[c]], and adds a checksum word. The sum is formed by adding the words and wrapping any carry out of the 8th bit back into the least significant bit.',
  F55: 'The message bits [[d]] are protected by a cyclic redundancy check with the generator bits [[g]].',
  F56: 'A data character of [[m#]] message bits is to be protected by a single-error-correcting Hamming code.',
  F57: 'A 12-channel FDM group of voice channels occupies 60 to 108 kHz. The group carrier for channel number [[n#]] has to be chosen.',
  F58: 'A T1-type digital carrier multiplexes [[ch#]] voice channels, each sampled at [[fs]] with [[bits#]] bits in every sample, and adds one framing bit to each frame.',
  F59: 'A digital multiplexer sends frames of [[n#]] bits at a line rate of [[r]] and uses added-digit framing.',
  F60: 'A multiplexer sends frames of [[n#]] bits and uses added-channel framing with a synchronizing word of [[k#]] bits.',
  F61: 'An ISDN basic rate interface has two bearer channels of [[b]] each and one signalling channel of [[d]].',
  F62: 'An ISDN primary rate interface has bearer channels of [[b]] each and a signalling channel of [[d]].',
  F63: 'A company wants every one of its [[n#]] stations to have its own direct link to every other station.',
  F64: 'A subnet is configured with a /[[p#]] prefix on an IPv4 network.',
  F65: 'A toy RSA system uses the primes p = [[p#]] and q = [[q#]] with the public exponent e = [[e#]]. The message to send is M = [[m#]].',
  F66: 'A message of [[l]] is hashed with SHA-1, which pads the message with a single 1 bit, zero bits and a 64-bit length field up to a whole number of 512-bit blocks. The same message is also encrypted with DES, which works on 64-bit blocks.',
  F67: 'An ATM cell has a header of [[hdr]] and a payload of [[pay]].',
  F68: 'A parallel-wire transmission line has a dielectric with a relative permittivity of [[er#]]. The two conductors are [[s]] apart (centre to centre) and each is [[d]] in diameter.',
  F69: 'A coaxial cable has a dielectric with a relative permittivity of [[er#]], an outer conductor of [[D]] inside diameter and an inner conductor of [[d]] diameter.',
  F70: 'A line has a series resistance of [[r]], a series inductance of [[l]], a shunt conductance of [[g]] and a shunt capacitance of [[c]], and carries a signal at [[f]].',
  F71: 'A signal on a transmission line has a wavelength of [[lam]].',
  F72: 'A cable has a dielectric with a relative permittivity of [[er#]].',
  F73: 'A line with a characteristic impedance of [[z0]] ends in a load of [[rl]] resistance and [[xl]] reactance.',
  F74: 'A slotted-line measurement finds a maximum voltage of [[vmax]] and a minimum of [[vmin]] along a line.',
  F75: 'A line shows a standing-wave ratio of [[swr#]].',
  F78: 'A line with a characteristic impedance of [[z0]] is [[s]] long and ends in a load of [[rl]] resistance and [[xl]] reactance.',
  F80: 'A line with a characteristic impedance of [[z0]] must be matched to a resistive load of [[rl]] with a quarter-wave section.',
  F81: 'A line with a characteristic impedance of [[z0]] ends in a complex load that produces a standing-wave ratio of [[swr#]]. The angle of the reflection coefficient at the load is [[th]].',
  F82: 'A load shows a reactance of [[xl]]. A shorted series stub made of line with a characteristic impedance of [[zos]] is to cancel it.',
  F83: 'A load shows a reactance of [[xl]]. An open series stub made of line with a characteristic impedance of [[zos]] is to cancel it.',
  F84: 'A load shows a susceptance of [[b]]. A shorted shunt stub made of line with a characteristic admittance of [[yos]] is to cancel it.',
  F85: 'A load shows a susceptance of [[b]]. An open shunt stub made of line with a characteristic admittance of [[yos]] is to cancel it.',
  F86: 'A microstrip trace on a board with a dielectric constant of [[er#]] and a thickness of [[h]] is [[w]] wide and [[t]] thick.',
  F87: 'A stripline trace sits between two ground planes [[d]] apart in a dielectric with a constant of [[er#]]. The trace is [[w]] wide and [[t]] thick.',
  F89: 'A radio wave travels in air whose relative permittivity is [[er#]].',
  F90: 'A transmitter radiates [[p]] in all directions equally. A receiver is [[r]] away in free space.',
  F91: 'A transmitter radiates [[p]] in all directions equally. A receiver is [[r]] away in free space.',
  F92: 'A microwave link of [[d]] operates at [[f]] in free space.',
  F93: 'A microwave link of [[d]] operates at [[f]] over terrain with a roughness factor of [[a#]] and a climate factor of [[b#]]. It must be available [[r#]] of the time (as a decimal).',
  F94: 'The ionosphere\'s densest layer holds [[n]] electrons.',
  F95: 'The critical frequency of the ionosphere is [[fc]] and a signal meets it at an angle of incidence of [[th]].',
  F96: 'Two stations [[d]] apart communicate by sky wave. The signal meets the ionosphere at an angle of incidence of [[th]].',
  F97: 'A transmitting antenna is [[ht]] above the ground and the receiving antenna is [[hr]] above the ground.',
  F98: 'A microwave path has its end points [[d1]] and [[d2]] from a point on the path. The effective earth radius factor is [[k#]].',
  F99: 'A [[f]] microwave path has a point [[d1]] from one end and [[d2]] from the other. Consider Fresnel zone number [[n#]].',
  F100: 'The surface refractivity along a link is [[ns#]] N-units.',
  F101: 'An antenna radiates [[p]] when it carries a current of [[i]]. Its loss resistance is [[re]].',
  F102: 'An antenna radiates [[pr]] when it is fed with [[pin]].',
  F104: 'A transmitter delivers [[p]] to an antenna with a gain of [[g]].',
  F105: 'A receiving antenna has a gain of [[g]] at [[f]] and sits in a field with a power density of [[pd]].',
  F109: 'An axial-mode helical antenna for [[f]] has turns of [[d]] diameter, [[n#]] turns and a turn spacing of [[s]].',
  F110: 'A parabolic dish of [[d]] diameter works at [[f]] with an aperture efficiency of [[e#]].',
  F111: 'A horn antenna for [[f]] has an aperture of [[de]] in the E-plane and [[dh]] in the H-plane.',
  F113: 'A rectangular waveguide is [[a]] wide and [[b]] high. Consider the mode with m = [[m#]] and n = [[n#]].',
  F114: 'A rectangular waveguide has a cutoff wavelength of [[lc]] and carries a signal at [[f]].',
  F115: 'A rectangular waveguide has a cutoff wavelength of [[lc]] and carries a signal at [[f]].',
  F116: 'A rectangular waveguide has a cutoff wavelength of [[lc]] and carries a signal at [[f]].',
  F117: 'A varactor diode has a capacitance of [[c0]] with no bias and is reverse-biased with [[v]].',
  F118: 'An optical fiber has a core index of [[nco#]] and a cladding index of [[ncl#]].',
  F119: 'An optical fiber has a core index of [[nco#]] and a cladding index of [[ncl#]].',
  F120: 'A fiber link transmits [[pt]] into a fiber with a loss of [[a]] over a length of [[l]]. The connectors and splices add [[x]] of loss in total.'
};
DEP.WS.F76 = 'A line shows a reflection coefficient of magnitude [[g#]] at the load.';
DEP.WS.F77 = 'A line shows a reflection coefficient of magnitude [[g#]] at the load.';
DEP.WS.F79 = 'A coaxial stub with a velocity factor of [[vf#]] is used at [[f]]. Shorted at the far end, it has to look like a very high impedance (parallel resonance) at the input; open at the far end, a quarter-wave stub looks like a very low impedance (series resonance).';
DEP.WS.F88 = 'A load of [[rl]] terminates a line with a characteristic impedance of [[z0]]. It is to be plotted on a Smith chart.';
DEP.WS.F103 = 'An antenna has a power gain of [[g]] and an efficiency of [[eta]].';
DEP.WS.F106 = 'A half-wave dipole is used at [[f]] and is fed at its centre with a current of [[i]]. Cut it to exactly half a free-space wavelength and treat its whole feed-point resistance as radiation resistance.';
DEP.WS.F107 = 'A quarter-wave monopole is used at [[f]] and is fed at its base with a current of [[i]]. Treat its whole base resistance as radiation resistance.';
DEP.WS.F108 = 'A Yagi-Uda antenna is to be built for [[f]]. Use the rule-of-thumb element lengths from the sheet.';
DEP.WS.F112 = 'A patch antenna is to work at [[f]] and is edge-fed, taking the free-space wavelength. The feed line has a characteristic impedance of [[z0]], and the patch edge looks like 120 Ω.';
export var _b8 = function _b8(R) {
  return (1 + Math.floor(R() * 255)).toString(2).padStart(8, '0');
};
export var _sum8 = function _sum8(a, b, c) {
  var s = parseInt(a, 2) + parseInt(b, 2) + parseInt(c, 2);
  while (s > 255) s = (s & 255) + (s >> 8);
  return s;
};
export var _lg = Math.log10;
DEP.X = {
  F2: {
    i: [['ec', 'Peak amplitude E_{c}', 'V', 10], ['fc', 'Carrier frequency f_{c}', 'MHz', 1], ['t', 'Time t', 'µs', 0.125]],
    o: function o(v) {
      return [['e_{c}(t)', v.ec * Math.sin(2 * Math.PI * v.fc * v.t), 'V'], ['ω_{c}', 2 * Math.PI * v.fc, 'Mrad/s'], ['Angle ω_{c}t', 360 * v.fc * v.t, '°']];
    }
  },
  F3: {
    i: [['ec', 'Carrier amplitude E_{c}', 'V', 10], ['em', 'Message amplitude E_{m}', 'V', 4], ['fm', 'Modulating frequency f_{m}', 'kHz', 2], ['t', 'Time t', 'µs', 62.5]],
    o: function o(v) {
      var em = v.em * Math.sin(2 * Math.PI * v.fm * 1e3 * v.t * 1e-6);
      return [['e_{m}(t)', em, 'V'], ['A = E_{c} + e_{m}', v.ec + em, 'V'], ['A_{max} = E_{c} + E_{m}', v.ec + v.em, 'V'], ['A_{min} = E_{c} − E_{m}', v.ec - v.em, 'V'], ['m = E_{m}/E_{c}', v.em / v.ec, '']];
    }
  },
  F7: {
    i: [['pc', 'P_{c}', 'W', 100], ['m', 'm', '', 1]],
    o: function o(v) {
      return [['P_{LSB} = P_{USB}', v.m * v.m / 4 * v.pc, 'W'], ['P_{LSB} + P_{USB}', v.m * v.m / 2 * v.pc, 'W']];
    }
  },
  F10: {
    i: [['pc', 'P_{c}', 'W', 100], ['m', 'm', '', 1]],
    o: function o(v) {
      var pt = v.pc * (1 + v.m * v.m / 2),
        pl = v.m * v.m / 4 * v.pc;
      return [['P_{t}', pt, 'W'], ['PS, DSBSC', v.pc / pt * 100, '%'], ['PS, SSBSC', (pt - pl) / pt * 100, '%']];
    }
  },
  F11: {
    i: [['ic', 'I_{C}', 'A', 10], ['m', 'm', '', 0.8]],
    o: function o(v) {
      return [['I_{T}', v.ic * v.m / Math.SQRT2, 'A'], ['I_{T}/I_{C}', v.m / Math.SQRT2, '']];
    }
  },
  F13: {
    i: [['ic', 'I_{C}', 'A', 10], ['m', 'm', '', 0.8]],
    o: function o(v) {
      return [['I_{T}', v.ic * v.m / 2, 'A'], ['I_{T}/I_{C}', v.m / 2, '']];
    }
  },
  F19: {
    i: [['mf', 'm_{f}', '', 5], ['fm', 'f_{m}', 'kHz', 1], ['t', 'Time t', 'µs', 100]],
    o: function o(v) {
      var d = v.mf * Math.sin(2 * Math.PI * v.fm * 1e3 * v.t * 1e-6);
      return [['m_{f} sin(ω_{m}t)', d, 'rad'], ['m_{f} sin(ω_{m}t)', d * 180 / Math.PI, '°'], ['Peak phase deviation m_{f}', v.mf, 'rad']];
    }
  },
  F24: {
    i: [['fs', 'f_{s}', 'MHz', 7.074], ['if', 'IF', 'kHz', 455]],
    o: function o(v) {
      return [['f_{LO}, direct conversion', v.fs, 'MHz'], ['f_{LO}, superheterodyne', v.fs + v["if"] / 1000, 'MHz'], ['f_{image}, superheterodyne', v.fs + 2 * v["if"] / 1000, 'MHz']];
    }
  },
  F39: {
    i: [['pm', 'Level', 'dBm', -10], ['tlp', 'TLP', 'dB', 0], ['da', 'Noise', 'dBa', 20]],
    o: function o(v) {
      return [['dBm0 = dBm − TLP', v.pm - v.tlp, 'dBm0'], ['dBrnC, pure tone', v.da + 5, 'dBrnC'], ['dBrnC, 3 kHz white noise', v.da + 6, 'dBrnC']];
    }
  },
  F40: {
    i: [['k', 'k', '', 2], ['B', 'B', 'kHz', 3], ['t', 't', 's', 2]],
    o: function o(v) {
      return [['I = kBt', v.k * v.B * v.t, 'kb'], ['I/t = kB', v.k * v.B, 'kb/s']];
    }
  },
  F44: {
    i: [['fb', 'f_{b}', 'kb/s', 64]],
    o: function o(v) {
      return [['B', v.fb, 'kHz'], ['Baud', v.fb, 'kBd']];
    }
  },
  F46: {
    i: [['fb', 'f_{b}', 'kb/s', 64]],
    o: function o(v) {
      return [['B', v.fb, 'kHz'], ['Baud', v.fb, 'kBd']];
    }
  },
  F47: {
    i: [['fb', 'f_{b}', 'kb/s', 64]],
    o: function o(v) {
      return [['B = f_{b}/2', v.fb / 2, 'kHz'], ['Baud = f_{b}/2', v.fb / 2, 'kBd']];
    }
  },
  F52: {
    i: [['min', 'Minimum bits', 'bits', 9], ['act', 'Actual bits', 'bits', 12]],
    o: function o(v) {
      return [['Coding efficiency', v.min / v.act * 100, '%']];
    }
  },
  F54: {
    i: [['a', 'Word 1', '', "10110011", 'text'], ['b', 'Word 2', '', "01011100", 'text'], ['c', 'Word 3', '', "11100001", 'text']],
    o: function o(v) {
      var s = _sum8(v.a, v.b, v.c);
      return [['Sum with wrapped carry', s.toString(2).padStart(8, '0'), ''], ['Checksum (one\'s complement)', (255 - s).toString(2).padStart(8, '0'), '']];
    }
  },
  F66: {
    i: [['l', 'Message length', 'bits', 1000]],
    o: function o(v) {
      return [['SHA-1 blocks of 512 bits', Math.ceil((v.l + 65) / 512), 'blocks'], ['SHA-1 digest', 160, 'bits'], ['DES blocks of 64 bits', Math.ceil(v.l / 64), 'blocks']];
    }
  },
  F76: {
    i: [['g', '|Γ|', '', 0.2]],
    o: function o(v) {
      return [['RL (ratio)', 1 / (v.g * v.g), ''], ['RL (dB)', -20 * _lg(v.g), 'dB']];
    }
  },
  F77: {
    i: [['g', '|Γ|', '', 0.3]],
    o: function o(v) {
      return [['ML (ratio)', 1 / (1 - v.g * v.g), ''], ['ML (dB)', -10 * _lg(1 - v.g * v.g), 'dB'], ['Power absorbed by the load', (1 - v.g * v.g) * 100, '%']];
    }
  },
  F79: {
    i: [['f', 'f', 'MHz', 100], ['vf', 'v_{f}', '', 0.66]],
    o: function o(v) {
      var l = v.vf * 300 / v.f;
      return [['λ on the line', l, 'm'], ['Quarter-wave length λ/4', l / 4, 'm'], ['Half-wave length λ/2', l / 2, 'm']];
    }
  },
  F88: {
    i: [['rl', 'Z_{L}', 'Ω', 100], ['z0', 'Z_{0}', 'Ω', 50]],
    o: function o(v) {
      var z = v.rl / v.z0;
      return [['z = Z_{L}/Z_{0}', z, ''], ['|Γ|', Math.abs(z - 1) / (z + 1), ''], ['SWR', Math.max(z, 1 / z), '']];
    }
  },
  F103: {
    i: [['g', 'Power gain G', 'dB', 8], ['eta', 'Efficiency η', '%', 80]],
    o: function o(v) {
      var G = Math.pow(10, v.g / 10),
        D = G / (v.eta / 100);
      return [['G (ratio)', G, ''], ['D (ratio)', D, ''], ['D (dBi)', 10 * _lg(D), 'dBi']];
    }
  },
  F106: {
    i: [['f', 'f', 'MHz', 150], ['i', 'I', 'A', 2]],
    o: function o(v) {
      return [['Length λ/2', 150 / v.f, 'm'], ['P_{rad} = I²R', v.i * v.i * 73, 'W']];
    }
  },
  F107: {
    i: [['f', 'f', 'MHz', 150], ['i', 'I', 'A', 2]],
    o: function o(v) {
      return [['Length λ/4', 75 / v.f, 'm'], ['Length 0.95(λ/4)', 0.95 * 75 / v.f, 'm'], ['P_{rad} = I²R', v.i * v.i * 36.5, 'W']];
    }
  },
  F108: {
    i: [['f', 'f', 'MHz', 146]],
    o: function o(v) {
      var l = 300 / v.f;
      return [['Reflector 0.55λ', 0.55 * l, 'm'], ['Driven element 0.50λ', 0.5 * l, 'm'], ['Director 0.45λ', 0.45 * l, 'm']];
    }
  },
  F112: {
    i: [['f', 'f', 'GHz', 2.4], ['z0', 'Z_{0}', 'Ω', 50]],
    o: function o(v) {
      return [['W = λ/2', 150 / v.f, 'mm'], ['Z_{OT} to match 120 Ω', Math.sqrt(v.z0 * 120), 'Ω']];
    }
  }
};
Object.assign(DS, {
  F2: {
    r: {
      ec: [5, 8, 10, 12, 15, 20],
      fc: [1, 2, 5, 10],
      t: [0.025, 0.05, 0.075, 0.1, 0.125, 0.15, 0.2, 0.25, 0.3]
    },
    ok: function ok(v, o) {
      return Math.abs(o[0][1]) > 0.3;
    },
    t: [0, 1, 2],
    w: ['ω_{c} = 2πf_{c} = 2π × [[fc#]] × 10^{6} = [[o1]]', 'ω_{c}t = 360° × f_{c}t = 360° × [[fc#]] × [[t#]] (MHz × µs is a number of cycles) = [[o2]]', 'e_{c} = E_{c} sin(ω_{c}t) = [[ec#]] × sin([[o2]]) = [[o0]]']
  },
  F3: {
    r: {
      ec: [8, 10, 12, 15, 20],
      em: [2, 3, 4, 5, 6, 8],
      fm: [1, 2, 4, 5],
      t: [25, 50, 62.5, 100, 125, 150]
    },
    ok: function ok(v) {
      return v.em < v.ec;
    },
    t: [1, 2, 3],
    ex: function ex(v) {
      return {
        ang: DEP.sig(0.36 * v.fm * v.t) + '°'
      };
    },
    w: ['Angle of the tone: ω_{m}t = 360° × f_{m}t = 360° × ([[fm#]] × 10^{3}) × ([[t#]] × 10^{−6}) = [[ang]]', 'e_{m} = E_{m} sin(ω_{m}t) = [[em#]] × sin([[ang]]) = [[o0]], so the envelope is A = E_{c} + e_{m} = [[ec#]] + [[o0#]] = [[o1]]', 'The envelope swings between E_{c} + E_{m} = [[o2]] and E_{c} − E_{m} = [[o3]]; the modulation index is m = E_{m}/E_{c} = [[o4#]]']
  },
  F7: {
    r: {
      pc: [50, 100, 200, 500, 1000],
      m: [.3, .5, .6, .8, 1]
    },
    t: [0, 1],
    w: ['P_{LSB} = P_{USB} = (m²/4)P_{c} = ([[m#]]²/4) × [[pc#]] = [[o0]]', 'Both sidebands together: 2 × [[o0#]] W = (m²/2)P_{c} = [[o1]]']
  },
  F10: {
    r: {
      pc: [50, 100, 200, 500, 1000],
      m: [.3, .5, .6, .8, 1]
    },
    t: [1, 2],
    w: ['P_{t} = P_{c}(1 + m²/2) = [[pc#]] × (1 + [[m#]]²/2) = [[o0]]', 'Suppressing the carrier (DSBSC) saves P_{c}: PS = P_{c}/P_{t} × 100 % = [[o1]]', 'SSBSC also drops one sideband and sends only P_{LSB} = (m²/4)P_{c}: PS = (P_{t} − P_{LSB})/P_{t} × 100 % = [[o2]]']
  },
  F11: {
    r: {
      ic: [2, 4, 5, 8, 10, 12],
      m: [.4, .5, .6, .8, 1]
    },
    t: [0, 1],
    w: ['I_{T} = I_{C}(m/√2) = [[ic#]] × [[m#]]/√2 = [[o0]]', 'Ratio I_{T}/I_{C} = m/√2 = [[o1#]]']
  },
  F13: {
    r: {
      ic: [2, 4, 5, 8, 10, 12],
      m: [.4, .5, .6, .8, 1]
    },
    t: [0, 1],
    w: ['I_{T} = I_{C}(m/2) = [[ic#]] × [[m#]]/2 = [[o0]]', 'Ratio I_{T}/I_{C} = m/2 = [[o1#]]']
  },
  F19: {
    r: {
      mf: [2, 3, 4, 5, 8, 10],
      fm: [1, 2, 4, 5],
      t: [50, 75, 100, 125, 150, 200]
    },
    ok: function ok(v, o) {
      return Math.abs(o[0][1]) > 0.1;
    },
    t: [0, 1],
    ex: function ex(v) {
      return {
        ang: DEP.sig(0.36 * v.fm * v.t) + '°'
      };
    },
    w: ['Angle of the tone: ω_{m}t = 360° × ([[fm#]] × 10^{3}) × ([[t#]] × 10^{−6}) = [[ang]]', 'The modulation adds m_{f} sin(ω_{m}t) to the carrier angle: [[mf#]] × sin([[ang]]) = [[o0]]', 'In degrees: [[o1]]. The peak deviation of the angle is m_{f} = [[o2]]']
  },
  F24: {
    r: {
      fs: [3.5, 7.074, 14.2, 21.3, 28.4, 50.1, 145.5],
      "if": [455, 10700]
    },
    t: [1, 2],
    w: ['A direct-conversion receiver mixes straight to baseband, so f_{LO} = f_{s} = [[o0]]', 'Superheterodyne with the LO above the signal: f_{LO} = f_{s} + IF = [[fs#]] MHz + [[if#]] kHz = [[o1]]', 'The image is another IF away on the far side of the LO: f_{image} = f_{s} + 2 × IF = [[o2]]']
  },
  F39: {
    r: {
      pm: [-30, -20, -13, -10, -5, 0, 10],
      tlp: [-16, -7, -3, 0, 3, 7, 8],
      da: [10, 15, 20, 25, 30, 40]
    },
    t: [0, 1, 2],
    w: ['dBm0 = dBm − TLP = [[pm#]] − ([[tlp#]]) = [[o0]]', 'For a pure test tone dBrnC = dBa + 5 = [[da#]] + 5 = [[o1]]', 'For 3 kHz white noise dBrnC = dBa + 6 = [[da#]] + 6 = [[o2]]']
  },
  F40: {
    r: {
      k: [1, 2, 3, 4],
      B: [1, 2.4, 3, 4, 10],
      t: [0.5, 1, 2, 5, 10]
    },
    t: [0, 1],
    w: ['I = kBt = [[k#]] × [[B#]] kHz × [[t#]] s = [[o0]]', 'Per second: I/t = kB = [[o1]]']
  },
  F44: {
    r: {
      fb: [1.2, 2.4, 9.6, 19.2, 56, 64, 128]
    },
    t: [0, 1],
    w: ['ASK sends one bit per symbol, so Baud = f_{b} = [[o1]]', 'The minimum bandwidth equals the bit rate: B = f_{b} = [[o0]]']
  },
  F46: {
    r: {
      fb: [1.2, 2.4, 9.6, 19.2, 56, 64, 128]
    },
    t: [0, 1],
    w: ['BPSK sends one bit per symbol, so Baud = f_{b} = [[o1]]', 'The minimum bandwidth equals the bit rate: B = f_{b} = [[o0]]']
  },
  F47: {
    r: {
      fb: [2.4, 9.6, 19.2, 56, 64, 128, 256]
    },
    t: [0, 1],
    w: ['QPSK sends two bits per symbol, so Baud = f_{b}/2 = [[fb#]]/2 = [[o1]]', 'The minimum bandwidth equals the baud rate: B = f_{b}/2 = [[o0]]']
  },
  F52: {
    r: {
      min: [6, 7, 8, 9, 10, 11],
      act: [8, 10, 12, 14, 16]
    },
    ok: function ok(v) {
      return v.act > v.min;
    },
    w: ['Coding efficiency = (minimum bits / actual bits) × 100 % = ([[min#]]/[[act#]]) × 100 % = [[o0]]']
  },
  F54: {
    g: function g(R) {
      return {
        a: _b8(R),
        b: _b8(R),
        c: _b8(R)
      };
    },
    s: [0, 1],
    t: [1, 0],
    w: [function (v, o) {
      var t = parseInt(v.a, 2) + parseInt(v.b, 2) + parseInt(v.c, 2);
      return 'Add the words: ' + parseInt(v.a, 2) + ' + ' + parseInt(v.b, 2) + ' + ' + parseInt(v.c, 2) + ' = ' + t + ' = ' + t.toString(2) + ' in binary';
    }, function (v, o) {
      var t = parseInt(v.a, 2) + parseInt(v.b, 2) + parseInt(v.c, 2);
      return t > 255 ? 'Wrap the carry bits back into the low 8 bits (repeat if a carry appears again): the sum is ' + o[0][1] : 'No carry left over, so the sum is ' + o[0][1];
    }, 'Take the one\'s complement (change every 0 to 1 and every 1 to 0): checksum = [[o1]]']
  },
  F66: {
    r: {
      l: [100, 440, 448, 500, 1000, 1500, 3000, 4096]
    },
    t: [0, 2],
    x: [0, 2],
    w: [function (v, o) {
      return 'SHA-1 needs the message plus 1 bit plus a 64-bit length: ' + v.l + ' + 1 + 64 = ' + (v.l + 65) + ' bits';
    }, '512-bit blocks: ⌈' + 'padded length / 512⌉ = [[o0#]] (rounded up)', function (v, o) {
      return 'DES blocks of 64 bits: ⌈' + v.l + '/64⌉ = ' + o[2][1] + '. The SHA-1 digest is always 160 bits however long the message';
    }]
  },
  F76: {
    r: {
      g: [.05, .1, .125, .2, .25, .33, .5]
    },
    t: [1, 0],
    w: ['RL = 1/Γ² = 1/[[g#]]² = [[o0#]]', 'RL_{dB} = −20 log Γ = −20 log [[g#]] = [[o1]]']
  },
  F77: {
    r: {
      g: [.1, .2, .25, .33, .4, .5, .6]
    },
    t: [1, 2, 0],
    w: ['1 − Γ² = 1 − [[g#]]² = fraction of the incident power the load absorbs; as a percentage: [[o2]]', 'ML = 1/(1 − Γ²) = [[o0#]]', 'ML_{dB} = −10 log(1 − Γ²) = [[o1]]']
  },
  F79: {
    r: {
      f: [30, 50, 75, 100, 150, 200, 300, 450],
      vf: [.66, .7, .8, .85, .9]
    },
    t: [1, 2],
    w: ['Wavelength on the line: λ = v_{f}c/f = [[vf#]] × 300/[[f#]] = [[o0]]', 'A shorted quarter-wave stub looks like a very high impedance (an open circuit); an open quarter-wave stub looks like a very low one. λ/4 = [[o1]], λ/2 = [[o2]]']
  },
  F88: {
    r: {
      rl: [10, 25, 30, 75, 100, 150, 200, 300],
      z0: [50, 75]
    },
    ok: function ok(v) {
      return v.rl !== v.z0;
    },
    t: [0, 1],
    ex: function ex(v) {
      return {
        side: v.rl < v.z0 ? 'left of the centre (z < 1)' : 'right of the centre (z > 1)'
      };
    },
    w: ['Normalised impedance z = Z_{L}/Z_{0} = [[rl#]]/[[z0#]] = [[o0#]]', 'A purely resistive load lies on the real axis, [[side]]; its distance from the centre is |Γ| = |z − 1|/(z + 1) = [[o1#]]']
  },
  F103: {
    r: {
      g: [3, 6, 8, 10, 12, 15],
      eta: [50, 60, 70, 80, 90, 95]
    },
    t: [1, 2],
    w: ['G = 10^{(G_{dB}/10)} = 10^{[[g#]]/10} = [[o0#]]', 'D = G/η = [[o0#]]/([[eta#]] % ÷ 100) = [[o1#]]', 'In decibels: 10 log D = [[o2]]']
  },
  F106: {
    r: {
      f: [30, 50, 88, 100, 146, 150, 450],
      i: [.5, 1, 1.5, 2, 3, 4]
    },
    t: [0, 1],
    w: ['λ = c/f = 300/[[f#]] m, so the length is λ/2 = [[o0]]', 'The feed-point resistance of a half-wave dipole is 73 Ω, so P_{rad} = I²R = [[i#]]² × 73 = [[o1]]']
  },
  F107: {
    r: {
      f: [30, 50, 88, 100, 146, 150, 450],
      i: [.5, 1, 1.5, 2, 3, 4]
    },
    t: [0, 1, 2],
    w: ['λ = c/f = 300/[[f#]] m, so a quarter-wave length is λ/4 = [[o0]]', 'The sheet also gives 0.95(λ/4) for a practical monopole: [[o1]]', 'The base resistance of a quarter-wave monopole is 36.5 Ω, so P_{rad} = I²R = [[i#]]² × 36.5 = [[o2]]']
  },
  F108: {
    r: {
      f: [50, 144, 146, 220, 432, 450, 900]
    },
    t: [0, 1, 2],
    w: ['λ = c/f = 300/[[f#]] m', 'Reflector ≈ 0.55λ = [[o0]]; driven element ≈ 0.50λ = [[o1]]; director ≈ 0.45λ = [[o2]]']
  },
  F112: {
    r: {
      f: [1.8, 2.4, 3.5, 5.8, 10],
      z0: [50, 75]
    },
    t: [0, 1],
    w: ['λ = c/f = 300/[[f#]] mm, so the width is W = λ/2 = [[o0]]', 'To match the 120 Ω patch edge to the line use a quarter-wave transformer: Z_{OT} = √(Z_{0} × 120) = √([[z0#]] × 120) = [[o1]]']
  }
});
DEP.has = function (id) {
  var f = DEP.byId(id);
  return !!(f && (f.calc && DS[id] || DEP.X[id]));
};
DEP.words = function (p) {
  return DEP.WS[p.fid] ? DEP.fill(DEP.WS[p.fid], p, {}) : null;
};
export var FLIM = {
  'Amplitude modulation': {
    a: 'A single sinusoidal message tone, a linear modulator, and an envelope equal to E_{c} + e_{m}.',
    l: 'Above m = 1 the envelope reverses ("overmodulation"). An envelope detector then distorts the audio and the signal splatters into adjacent channels. Speech peaks are far above its average level, so the working average m is much lower than the peak m.',
    m: 'Using V_{max} − V_{min} as if it were E_{m} (it is 2E_{m}), and forgetting that percent modulation is m × 100 %.'
  },
  'AM power and spectrum': {
    a: 'Power is dissipated in a resistive load R, the message is one sinusoidal tone, and P_{c} is the unmodulated carrier power.',
    l: 'For a speech or music message the sideband power follows the mean-square value of the message, not m²/4, so these formulas are exact only for a single tone.',
    m: 'Adding the sideband voltages as if they were powers. At m = 1 the carrier still holds two thirds of the total power and carries no information.'
  },
  'Other forms of AM': {
    a: 'Ideal suppression: the carrier is removed completely and, for SSB, one sideband is removed completely.',
    l: 'Real SSB filters leave a residual carrier and a trace of the unwanted sideband. DSBSC and SSB need a product (synchronous) detector with a carrier of the right frequency and phase; an envelope detector cannot recover them.',
    m: 'Quoting the power saving without saying that the saved power is the carrier, which carries no information anyway.'
  },
  'AM receivers': {
    a: 'One tuned circuit with unloaded Q = X_{L}/R, and high-side local oscillator injection with a 455 kHz IF for broadcast AM.',
    l: 'A loaded circuit has a much lower Q than the bare coil, so the real bandwidth is wider than f_{R}/Q. The IFRR formula describes one tuned stage; each extra identical stage adds its rejection in dB.',
    m: 'Looking for the image at the IF. With high-side injection it lies at f_{RF} + 2IF, on the far side of the local oscillator.'
  },
  'Frequency modulation': {
    a: 'One modulating tone, with deviation proportional to the message amplitude.',
    l: 'Carson\'s rule is an approximation that holds about 98 % of the power. The noise advantage of wideband FM exists only while the input signal-to-noise ratio is above the receiver\'s FM threshold.',
    m: 'The index is δ/f_{m}, so it falls when the message frequency rises at fixed deviation. Percent modulation in FM compares δ with the legal maximum deviation; it is not the index.'
  },
  'Phase modulation': {
    a: 'Phase deviation proportional to the message voltage through k_{p}, independent of the message frequency.',
    l: 'In PM the index equals the peak phase deviation, so the frequency deviation δ = m f_{m} rises with the message frequency. In FM it does not.',
    m: 'Treating PM and FM as the same thing. They differ in how the deviation depends on f_{m}.'
  },
  'Radio receivers': {
    a: 'Dynamic range is the span between the largest and the smallest useful input power, both in dBm.',
    l: 'Practical specifications (blocking, spurious-free range) use specific distortion criteria and give smaller numbers than this simple maximum-to-minimum ratio.',
    m: 'Two dBm values subtract to dB, not dBm. Use 10 log for power ratios and 20 log for voltage ratios.'
  },
  'Noise parameters': {
    a: 'White thermal noise, temperature T in kelvins, and a flat response over the stated bandwidth B.',
    l: 'The white-noise formula stops being valid when hf approaches kT, about 6 THz at room temperature. The shot-noise formula assumes a steady DC current across a junction, and flicker (1/f) noise is not modelled.',
    m: 'Using °C instead of K, mixing kHz and Hz in B, and adding independent noise voltages directly. They add as the square root of the sum of squares.'
  },
  'Noise analysis': {
    a: 'A linear device measured with a 290 K reference source.',
    l: 'The noise figure of a passive attenuator equals its loss. A mixer\'s noise figure depends on whether the image band is terminated (single-sideband or double-sideband figure). T_{eq} = T_{a}(F − 1) is tied to the 290 K reference.',
    m: 'NF is the input SNR divided by the output SNR, so a real device always has NF ≥ 0 dB; an answer below zero signals an inverted ratio.'
  },
  'Cascaded systems': {
    a: 'Linear stages with gain and noise factor expressed as ratios, each noise factor measured with a 290 K source.',
    l: 'Friis ignores mismatch between stages. A lossy filter placed before the first amplifier adds its loss straight onto the system noise figure.',
    m: 'Putting dB values into F_{T} = F_{1} + (F_{2} − 1)/G_{1} + …. Convert every F and G to a ratio first, and convert F_{T} back at the end.'
  },
  'Noise measurement units': {
    a: 'Weighted noise units assume a stated filter (C-message in North America, psophometric elsewhere) and a stated reference level.',
    l: 'dBrnC and dBmp are not interchangeable: they differ in reference power and in the weighting curve.',
    m: 'Combining a relative level (dBr) with an absolute level (dBm) without first referring both to the same transmission level point.'
  },
  'Information capacity': {
    a: 'Shannon: an additive white Gaussian noise channel, S/N is the average signal power over the noise power in the same bandwidth, and ideal coding.',
    l: 'Real systems work a few dB below capacity. As the bandwidth grows without limit the capacity does not grow without limit; it approaches 1.44 S/N_{0}. The noiseless multilevel formula cannot be used when noise limits the number of usable levels.',
    m: 'Putting S/N in dB straight into the logarithm, and confusing capacity in bits per second with baud in symbols per second.'
  },
  'Digital modulation': {
    a: 'The ideal minimum Nyquist bandwidth, B = f_{b}/N for M-ary PSK and QAM, and B = 2(Δf + f_{b}) for FSK.',
    l: 'Practical filters add a roll-off factor, so the bandwidth is closer to (1 + α)f_{b}/N. FSK bandwidth depends on the deviation as well as the bit rate.',
    m: 'Baud is f_{b}/N, so it equals the bit rate only for binary signalling.'
  },
  'Pulse-code modulation': {
    a: 'Uniform quantization with step size equal to the resolution, and sampling at or above the Nyquist rate.',
    l: 'The dynamic-range formula treats every signal level alike. Speech spends most of its time at low levels, so telephone PCM adds companding (µ-law or A-law). Sampling at exactly twice the highest frequency needs an ideal filter, which is why telephone PCM samples a 4 kHz channel at 8 kHz.',
    m: 'The n in 2^{n} − 1 ≥ DR excludes the sign bit. A PCM code word has n + 1 bits.'
  },
  'Error detection and correction': {
    a: 'Independent bit errors for parity. CRC division is modulo 2 after appending as many zeros as the generator\'s degree.',
    l: 'A single parity bit misses every even number of bit errors. A basic Hamming code corrects one error per block and mis-corrects two. A CRC detects every burst no longer than its own check bits, and most longer ones.',
    m: 'Parity and CRC only detect errors; Hamming corrects them. Forgetting to append the zeros before dividing gives the wrong CRC.'
  },
  'Multiplexing': {
    a: 'FDM group carriers follow the standard plan f_{cg} = 112 − 4n kHz. T1 is 24 channels of 8 bits plus one framing bit, 8000 times a second.',
    l: 'The T1 line rate includes 8 kb/s of framing. E1 has 32 time slots of 8 bits with slot 0 used for framing, so it runs at 2.048 Mb/s without an extra bit.',
    m: 'Quoting 24 × 64 kb/s = 1.536 Mb/s as the T1 line rate. The 193rd bit makes it 1.544 Mb/s.'
  },
  'Framing and synchronization': {
    a: 'Random data, N bits per frame, and a search that tests one framing position at a time.',
    l: 'Added-digit framing takes about 2N frame periods to lock, which is 2N²t_{b}, so long frames lock slowly. A longer synchronizing word in added-channel framing cuts the search time sharply, at the cost of overhead.',
    m: 'Confusing the frame period T = Nt_{b} with the synchronization time 2NT.'
  },
  'ISDN': {
    a: 'B = 64 kb/s. D is 16 kb/s on a basic-rate and 64 kb/s on a primary-rate interface.',
    l: 'The payload figures leave out framing. BRI is 144 kb/s of payload on a 192 kb/s line, and the two PRI payloads of 1.536 and 1.984 Mb/s become 1.544 and 2.048 Mb/s on the line.',
    m: 'Using a 16 kb/s D channel on a primary-rate interface.'
  },
  'Networks and addressing': {
    a: 'A full mesh joins every pair of stations. An IPv4 address has 32 bits, and a subnet with h host bits has 2^{h} − 2 usable hosts.',
    l: 'Classful ranges are historic; CIDR and VLSM allow any prefix length. The −2 removes the network and broadcast addresses, but a /31 point-to-point link (RFC 3021) uses both and a /32 is a single host.',
    m: 'Forgetting the −2, or counting 256 hosts in a /24.'
  },
  'Security': {
    a: 'Textbook RSA with tiny primes and no padding. d is the modular inverse of e modulo (p − 1)(q − 1).',
    l: 'With small primes anyone can factor n. Real systems use moduli of 2048 bits or more with padding such as OAEP, and use RSA to exchange keys while a symmetric cipher protects the bulk data. DES (56-bit effective key) and SHA-1 are no longer acceptable for new designs.',
    m: 'Choosing a message M that is not smaller than n, or an e that shares a factor with (p − 1)(q − 1).'
  },
  'ATM': {
    a: 'Fixed cells of 53 octets: 5 header and 48 payload.',
    l: 'The 9.4 % header overhead is a minimum. The adaptation layer adds its own header or trailer and padding, so small packets pay a larger "cell tax".',
    m: 'Quoting 48/53 as the efficiency of a link carrying IP packets.'
  },
  'Transmission lines': {
    a: 'A uniform line, a lossless dielectric that fills the space, and the geometry the formula assumes (S much larger than d for twin lead).',
    l: 'If the dielectric does not fill the field region, as in plastic-web twin lead, the effective ε_{r} is lower than the plastic\'s and the impedance rises.',
    m: 'Using ln instead of log base 10, using the conductor gap in place of the centre spacing S, and mixing radii with diameters.'
  },
  'Wave propagation on lines': {
    a: 'A lossless line, one frequency, steady state.',
    l: 'On a lossy line the standing-wave ratio measured near the generator looks better than the SWR at the load, because the reflected wave is attenuated on its way back. Patterns repeat every half wavelength.',
    m: 'Γ is complex but SWR and return loss use |Γ|. Return loss RL = −20 log|Γ| is a positive number of dB, and mismatch loss uses |Γ|².'
  },
  'Impedance matching': {
    a: 'A lossless line, a resistive load for the plain quarter-wave transformer, and a single design frequency.',
    l: 'A quarter-wave section matches exactly at one frequency, and the bandwidth narrows as the impedance step gets larger. A stub removes the reactance at one point on the line and detunes as the frequency moves.',
    m: 'Applying Z_{OT} = √(Z_{0}R_{L}) to a complex load without first moving to a voltage maximum or minimum. Also forgetting to convert a stub angle in degrees to a length in wavelengths.'
  },
  'Special transmission lines': {
    a: 'Closed-form approximations in the IPC-2141 form. For microstrip they hold roughly for 0.1 < w/h < 2 and 1 < ε_{r} < 15, and for stripline roughly for w/d < 0.35 and t/d < 0.25.',
    l: 'In microstrip the field is partly in air, so the effective permittivity lies between 1 and ε_{r}. Outside the stated ranges, use a field solver.',
    m: 'Mixing mm with mils, and leaving out the trace thickness t.'
  },
  'Smith chart': {
    a: 'Impedances are normalized to Z_{0} before plotting.',
    l: 'The chart assumes a lossless line; loss makes the point spiral inward as you move toward the generator.',
    m: 'Forgetting to normalize, or reading the wavelength scale in the wrong direction (toward generator or toward load).'
  },
  'Radio wave propagation': {
    a: 'Free space, a point source, the far field and a lossless medium. Free-space path loss is spreading of the wave, not absorption.',
    l: 'FSL ignores rain (important above about 10 GHz), atmospheric absorption, ground reflections and obstructions. E = √(30P)/R is for an isotropic radiator; for an antenna with gain G use √(30PG)/R.',
    m: 'Using the wrong constant for the units: 92.4 is for f in GHz and D in km, while 32.4 is for f in MHz and D in km.'
  },
  'Sky wave': {
    a: 'One ionospheric layer acting as a flat mirror, with N_{max} in electrons per cubic metre.',
    l: 'The ionosphere refracts gradually, so the virtual height is higher than the real reflection height. The MUF changes with time of day, season and the solar cycle.',
    m: 'Measuring the angle of incidence from the horizontal instead of from the normal.'
  },
  'Space wave': {
    a: 'The standard atmosphere (K = 4/3), a smooth earth, and antenna heights far smaller than the earth radius.',
    l: 'The radio horizon is a coverage estimate, not a hard edge. Terrain, buildings and ducting change it.',
    m: 'Adding the two heights before taking the root. Each antenna has its own square root.'
  },
  'Microwave path': {
    a: 'd_{1}, d_{2} much smaller than the earth radius, an effective earth radius factor K, and the unit form of the constant that matches your distances (km forms: 12.75 and 17.3).',
    l: 'The usual 0.6 R_{1} clearance assumes K = 4/3. Check the path for sub-refraction (K well below 1) as well, because the earth bulge then grows.',
    m: 'Mixing the km-and-metre constants with the mile-and-foot constants (1.5 and 72.1).'
  },
  'Antenna systems': {
    a: 'A matched antenna. Gain is quoted relative to an isotropic radiator (dBi) in the direction of maximum radiation.',
    l: 'Radiation resistance is not a physical resistor; it models the power that leaves as a wave. Gain applies only along the main beam, so EIRP is a maximum figure.',
    m: 'Confusing dBi with dBd (dBi = dBd + 2.15), and EIRP in dBW with EIRP in dBm, which differ by 30 dB.'
  },
  'Basic antennas': {
    a: 'Free-space, resonant-length antennas: a half-wave dipole of about 73 Ω and a quarter-wave monopole over a perfect ground plane of about 36.5 Ω.',
    l: 'Real impedances move with height above ground, element thickness and nearby objects. The 0.95 factor accounts for the end effect.',
    m: 'Quoting 73 Ω for a monopole (it is about half), and quoting dipole gain as 2.15 dBd (it is 2.15 dBi, which is 0 dBd).'
  },
  'UHF and microwave antennas': {
    a: 'Aperture-efficiency estimates: η around 0.5 to 0.6 for a dish, and axial-mode helix dimensions D ≈ λ/π and S ≈ λ/4.',
    l: 'The beamwidth 70λ/D is the approximate half-power width and shifts with the illumination taper. Horn gain 7.5 d_{E}d_{H}/λ² is a rule of thumb. A patch has a narrow bandwidth compared with a dish of the same gain.',
    m: 'Mixing metres and centimetres for the aperture, and forgetting that a gain ratio must be converted to dBi.'
  },
  'Waveguides': {
    a: 'A lossless air-filled rectangular guide carrying its dominant mode above cutoff.',
    l: 'Below cutoff the wave decays and nothing propagates. Above the cutoff of the next mode several modes can propagate. Wall loss is not included.',
    m: 'The guide wavelength is longer than the free-space wavelength, the group velocity is below c and the phase velocity is above c, with v_{g}v_{p} = c².'
  },
  'Waveguide components': {
    a: 'The sheet\'s law C = C_{0}/√(1 + 2|V|) is an abrupt-junction expression that is the same as assuming a built-in junction potential of 0.5 V.',
    l: 'Real varactors have their own built-in potential and exponent, and breakdown limits the usable bias.',
    m: 'A varactor is reverse biased. Forward bias makes it conduct instead of acting as a capacitor.'
  },
  'Fiber optics': {
    a: 'Step-index multimode fiber in the ray model, with n_{core} > n_{clad}. The link budget uses an average loss per kilometre.',
    l: 'Single-mode fiber needs wave theory (V-number and cutoff wavelength). A loss budget does not show dispersion, which limits the bit rate on long or fast links. Attenuation depends on wavelength, roughly 0.35 dB/km at 1310 nm and 0.2 dB/km at 1550 nm for single-mode fiber.',
    m: 'Power in dBm minus losses in dB gives dBm. Do not add a separate dB margin to a dBm figure.'
  }
};
export var COMP_FM = {
  'P-02': 'F25 F41 F71',
  'P-04': 'F26 F27 F28 F29 F30 F31',
  'P-05': 'F30 F32 F33 F34 F35 F36 F37 F38',
  'P-06': 'F1 F4 F5 F6 F8 F9',
  'P-08': 'F8 F12 F14',
  'P-09': 'F20 F21 F22 F23',
  'P-11': 'F15 F16 F17 F18 F25',
  'M-02': 'F49',
  'M-03': 'F49 F50 F51',
  'M-05': 'F43 F45',
  'M-06': 'F43 F48',
  'M-07': 'F43 F48',
  'M-10': 'F41 F42 F43',
  'M-12': 'F53 F55',
  'M-13': 'F56 F53',
  'M-14': 'F57 F58',
  'M-15': 'F48 F58',
  'D-04': 'F63',
  'D-08': 'F61 F62',
  'D-09': 'F57 F58 F62',
  'D-11': 'F53 F55 F59 F60',
  'D-13': 'F64',
  'D-14': 'F64',
  'D-16': 'F67',
  'D-17': 'F65',
  'T-01': 'F68 F69 F72',
  'T-02': 'F70 F73 F74 F75',
  'T-03': 'F78 F80 F81 F82 F83 F84 F85',
  'T-04': 'F72 F86 F87',
  'T-05': 'F89 F90 F91',
  'T-07': 'F94 F95 F96 F97',
  'T-08': 'F92 F93 F98 F99 F100',
  'T-09': 'F101 F102',
  'T-10': 'F104 F105 F109 F110 F111',
  'T-11': 'F109 F110 F111'
};
export var LESSON_FM = {
  P2: 'F1 F4 F5 F6 F8 F9 F12 F14',
  P3: 'F20 F21 F22 F23',
  P4: 'F15 F16 F17 F18',
  P5: 'F26 F27 F28 F29 F30 F32 F33 F34 F35 F36 F37',
  M1: 'F49 F50 F51',
  M2: 'F42 F43 F45 F48',
  M4: 'F41 F42',
  M5: 'F53 F56',
  M6: 'F57 F58',
  D3: 'F53 F55',
  D4: 'F63',
  D5: 'F64',
  T1: 'F68 F69 F72 F73 F74 F75 F78 F80 F81 F82',
  T2: 'F89 F90 F91 F92 F94 F95 F96 F97',
  T3: 'F101 F102 F104 F105 F109 F110 F111',
  T4: 'F92 F93 F98 F99 F100 F104 F105 F120'
};
export var depthIds = function depthIds(s) {
  return s ? s.split(' ').filter(Boolean) : [];
};
export var LLIM = {
  P1: {
    l: 'A block diagram shows signal flow, not levels. Two receivers with identical blocks can differ by 20 dB in sensitivity.',
    p: ['Treating the antenna as a noiseless block. It delivers sky and ground noise as well as the signal.', 'Treating the channel as pure attenuation. It also adds noise, distortion and interference.']
  },
  P2: {
    l: 'The AM formulas describe one steady tone. Speech has many components and peaks far above its average.',
    p: ['Quoting more than 100 % modulation as if it were useful. It distorts and splatters.', 'Believing a larger m widens the bandwidth. The AM bandwidth depends only on the highest audio frequency.']
  },
  P3: {
    l: 'Carson\'s rule is an estimate, and the FM noise advantage only holds above the receiver\'s threshold.',
    p: ['Taking the bandwidth as 2f_{m} for every FM signal. That is the narrowband case only.', 'Expecting a free noise improvement. Wideband FM pays for it with bandwidth.']
  },
  P4: {
    l: 'The IFRR formula models a single tuned RF stage. Real receivers use several stages and a preselector.',
    p: ['Expecting the IF filter to remove the image. The image has already mixed to the IF, so only the RF stage can reject it.', 'Using the IF as the image offset. The image is 2 × IF away from the wanted signal.']
  },
  P5: {
    l: 'Noise figure is defined with a 290 K source. Real antennas see a different temperature, so use T_{eq} and the antenna temperature together.',
    p: ['Cascading noise figures in dB. Convert to ratios and use Friis.', 'Using °C in kTB. Temperature must be in kelvins.']
  },
  M1: {
    l: 'The Nyquist rate assumes an ideal filter; real systems sample faster, as telephone PCM does at 8 kHz for a 4 kHz channel.',
    p: ['Sampling at exactly 2f_{a} and hoping for the best. Filters are not ideal and the margin is needed.', 'Thinking aliasing can be removed after sampling. The anti-alias filter has to act before the sampler.']
  },
  M2: {
    l: 'The bandwidth figures are the ideal minimum. Practical filters need extra roll-off.',
    p: ['Equating baud with bit rate. QPSK carries two bits in every symbol.', 'Forgetting that higher-order QAM needs a much higher SNR.']
  },
  M3: {
    l: 'BER curves assume a specific detector (coherent or non-coherent) and Gaussian noise.',
    p: ['Comparing Eb/N0 with SNR directly. They differ by the bandwidth-to-bit-rate ratio: Eb/N0 = SNR × B/f_{b}.', 'Reading a BER curve for the wrong modulation type.']
  },
  M4: {
    l: 'Shannon\'s limit assumes an AWGN channel and ideal coding. It is a ceiling no real system reaches.',
    p: ['Entering S/N in dB directly into the logarithm. Convert to a ratio first.', 'Expecting better modulation to beat capacity. No scheme can.']
  },
  M5: {
    l: 'A Hamming code corrects one error per block. Bursts need interleaving or a stronger code.',
    p: ['Expecting parity to correct errors. It only detects an odd number of them.', 'Using a Hamming code on a burst-error channel without interleaving.']
  },
  M6: {
    l: 'T1 and E1 are North American and European standards that frame differently.',
    p: ['Calling T1 1.536 Mb/s. The framing bit makes it 1.544 Mb/s.', 'Forgetting guard bands in FDM.']
  },
  D1: {
    l: 'OSI is a reference model. The internet runs TCP/IP, which merges several OSI layers.',
    p: ['Treating the seven layers as the protocols actually used.', 'Mixing up data unit names: segment (layer 4), packet (layer 3) and frame (layer 2).']
  },
  D2: {
    l: 'TCP\'s reliability adds delay, so real-time traffic often uses UDP and handles loss at the application.',
    p: ['Assuming UDP is reliable. It has no acknowledgements or ordering.', 'Confusing flow control (protect the receiver) with congestion control (protect the network).']
  },
  D3: {
    l: 'Parity detects an odd number of errors only, and a CRC is only as strong as its generator polynomial.',
    p: ['Forgetting that even-numbered bit errors slip through a parity check.', 'Skipping the zero-append step before CRC division.']
  },
  D4: {
    l: 'Ethernet speeds and cable limits depend on the standard. Always check the category and the segment length.',
    p: ['Thinking a hub separates collision domains. A switch does.', 'Assuming MAC addresses travel end to end across routers. Each router hop rewrites the frame addresses.']
  },
  D5: {
    l: 'CIDR and VLSM mean the old class boundaries no longer decide the mask.',
    p: ['Forgetting the −2 for network and broadcast addresses.', 'Believing a router forwards by MAC address. It uses the IP destination and the longest matching prefix.']
  },
  T1: {
    l: 'These equations assume a lossless line at one frequency.',
    p: ['Using the complex Γ where the magnitude |Γ| belongs.', 'Expecting a quarter-wave transformer to work across a wide band.']
  },
  T2: {
    l: 'Free-space loss ignores rain, atmosphere and terrain, and ground-wave and sky-wave behaviour depends on frequency and time.',
    p: ['Calling free-space path loss "absorption". It is geometric spreading.', 'Using sky-wave rules for VHF and above. Those frequencies pass through the ionosphere.']
  },
  T3: {
    l: 'Antenna gain is stated along the main beam, and an antenna has no power gain in the amplifier sense.',
    p: ['Mixing dBi and dBd.', 'Thinking a high-gain antenna creates power. It concentrates it.']
  },
  T4: {
    l: 'A link budget is a clear-sky estimate. Rain, multipath and refractivity change it, which is why a fade margin is needed.',
    p: ['Leaving out the fade margin.', 'Choosing tower heights without checking Fresnel clearance and earth bulge.']
  }
};
export var MISC = {
  'P-01': {
    s: 'A half-duplex link can send and receive at the same time.',
    t: false,
    e: 'Half-duplex alternates: one direction at a time, like a walkie-talkie. Full-duplex carries both directions simultaneously.'
  },
  'P-02': {
    s: 'Doubling the bandwidth of a channel, with the same signal power and the same noise density, doubles the Shannon capacity.',
    t: false,
    e: 'C = B log_{2}(1 + S/N). Doubling B also doubles the noise power N = N_{0}B, so S/N halves and the capacity rises by less than a factor of two.'
  },
  'P-03': {
    s: 'An oscillator needs a loop gain of exactly 1 to start.',
    t: false,
    e: 'To start, the loop gain must be greater than 1 so that noise grows. Amplitude limiting then brings the average loop gain down to 1, which is the Barkhausen condition for steady oscillation.'
  },
  'P-04': {
    s: 'The thermal noise power available from a resistor depends on its resistance value.',
    t: false,
    e: 'N = kTB depends only on temperature and bandwidth. The noise voltage, V = √(4kTBR), does depend on R, but the available power does not.'
  },
  'P-05': {
    s: 'A linear receiver can have a noise figure below 0 dB.',
    t: false,
    e: 'F is the input SNR divided by the output SNR and cannot be less than 1 for a real device, so NF ≥ 0 dB. An ideal noiseless stage has NF = 0 dB.'
  },
  'P-06': {
    s: 'At m = 1 in conventional AM, one third of the total transmitted power is in the sidebands.',
    t: true,
    e: 'P_{t} = P_{c}(1 + m²/2) = 1.5P_{c}, and the two sidebands share 0.5P_{c}, which is one third. The carrier holds the other two thirds and carries no information.'
  },
  'P-07': {
    s: 'An envelope detector can demodulate a DSB-SC signal.',
    t: false,
    e: 'The envelope of DSB-SC is |m(t)|, so the phase reversals are lost. A product (synchronous) detector with a local carrier is needed.'
  },
  'P-08': {
    s: 'An SSB signal needs half the bandwidth of the conventional AM signal that carries the same message.',
    t: true,
    e: 'Conventional AM occupies 2f_{m} (two sidebands). SSB sends one sideband, so it occupies f_{m}.'
  },
  'P-09': {
    s: 'Raising the message frequency at a fixed deviation raises the FM modulation index.',
    t: false,
    e: 'm_{f} = δ/f_{m}, so a higher f_{m} lowers the index. The Carson bandwidth 2(δ + f_{m}) still grows slightly.'
  },
  'P-10': {
    s: 'A varactor diode can frequency-modulate an oscillator because its capacitance changes with reverse bias.',
    t: true,
    e: 'The message voltage varies the varactor capacitance in the oscillator tank circuit, which moves the oscillator frequency directly.'
  },
  'P-11': {
    s: 'The IF filter rejects the image frequency.',
    t: false,
    e: 'The image mixes to the same IF as the wanted station, so the IF filter cannot tell them apart. The RF preselector has to reject the image before the mixer.'
  },
  'M-01': {
    s: 'Digital repeaters can regenerate a signal, so noise does not build up along a digital link the way it does along an analog one.',
    t: true,
    e: 'A regenerator decides each bit and sends a fresh clean pulse. While errors stay rare the noise is removed, whereas analog amplifiers amplify the accumulated noise too.'
  },
  'M-02': {
    s: 'Sampling a 4 kHz signal at 6 kHz satisfies the sampling theorem.',
    t: false,
    e: 'The sampling rate must be at least twice the highest frequency, so 8 kHz. At 6 kHz, components above 3 kHz alias into the band.'
  },
  'M-03': {
    s: 'Each extra bit in a PCM quantizer adds about 6 dB of dynamic range.',
    t: true,
    e: 'An extra bit doubles the number of levels, and 20 log 2 ≈ 6.02 dB.'
  },
  'M-04': {
    s: 'Delta modulation transmits the absolute amplitude of every sample.',
    t: false,
    e: 'Delta modulation sends one bit per sample, saying whether the staircase approximation should step up or down.'
  },
  'M-05': {
    s: 'The bandwidth of binary FSK depends only on the bit rate, not on the frequency deviation.',
    t: false,
    e: 'B = 2(Δf + f_{b}). Both the deviation and the bit rate matter.'
  },
  'M-06': {
    s: 'For the same bit rate, QPSK needs half the minimum bandwidth of BPSK.',
    t: true,
    e: 'B = f_{b}/N: BPSK has N = 1 and QPSK has N = 2.'
  },
  'M-07': {
    s: '16-QAM is more spectrally efficient than QPSK but needs a higher signal-to-noise ratio for the same BER.',
    t: true,
    e: '16-QAM carries 4 bits per symbol against 2, but its constellation points are closer together, so it needs more SNR.'
  },
  'M-08': {
    s: 'Changing from QPSK to 16-QAM at the same Eb/N0 lowers the bit error rate.',
    t: false,
    e: 'Closer constellation points make errors more likely. At the same Eb/N0 the BER gets worse, and you need more energy per bit to recover it.'
  },
  'M-09': {
    s: 'Manchester coding has a transition in the middle of every bit, which helps the receiver recover the clock.',
    t: true,
    e: 'The guaranteed mid-bit transition carries timing, and the code has no DC component, at the price of twice the signalling rate of NRZ.'
  },
  'M-10': {
    s: 'A source has its highest entropy when all its symbols are equally probable.',
    t: true,
    e: 'For M symbols the maximum entropy is log_{2}M bits per symbol, reached when every symbol has probability 1/M.'
  },
  'M-11': {
    s: 'A lossless compression scheme such as Huffman coding can always make a file smaller.',
    t: false,
    e: 'Huffman coding helps only when the symbol probabilities are unequal. Random or already-compressed data cannot be shortened, and the average length can never go below the entropy.'
  },
  'M-12': {
    s: 'A single parity bit detects any number of bit errors in a block.',
    t: false,
    e: 'It detects an odd number of errors only. Two flipped bits leave the parity unchanged.'
  },
  'M-13': {
    s: 'A basic Hamming code can detect and correct two bit errors in the same block.',
    t: false,
    e: 'Its minimum distance is 3, so it corrects one error. A second error causes a wrong correction. An extra overall parity bit (SECDED) detects two errors but still corrects only one.'
  },
  'M-14': {
    s: 'In time-division multiplexing each user is given a separate frequency band.',
    t: false,
    e: 'That describes FDM. TDM gives each user the whole bandwidth during an assigned time slot.'
  },
  'M-15': {
    s: 'In CDMA all users can transmit at the same time on the same frequency, separated by their spreading codes.',
    t: true,
    e: 'Each user\'s signal is spread with its own code, and the receiver recovers one user by correlating with that code.'
  },
  'D-01': {
    s: 'Jitter is the variation in the delay of arriving packets, and it matters most for real-time audio and video.',
    t: true,
    e: 'Steady delay is easy to buffer, but varying delay breaks up speech and video unless a playout buffer smooths it.'
  },
  'D-02': {
    s: 'In the OSI model, the transport layer is responsible for routing packets between networks.',
    t: false,
    e: 'Routing belongs to the network layer (layer 3). The transport layer (layer 4) gives end-to-end delivery, ports and reliability.'
  },
  'D-03': {
    s: 'In asynchronous serial transmission, start and stop bits frame each character.',
    t: true,
    e: 'The start bit lets the receiver synchronize to each character, and the stop bit returns the line to idle.'
  },
  'D-04': {
    s: 'In a star topology the failure of the central hub does not affect the other stations.',
    t: false,
    e: 'Every station connects through the hub, so a hub failure cuts them all off. A single cable failure affects only one station.'
  },
  'D-05': {
    s: 'UTF-8 uses exactly 8 bits for every character.',
    t: false,
    e: 'UTF-8 is variable length, from 1 to 4 bytes per character. The first 128 code points match ASCII.'
  },
  'D-06': {
    s: 'A layer-2 switch forwards frames by IP address.',
    t: false,
    e: 'A layer-2 switch learns and uses MAC addresses. Routers forward by IP address.'
  },
  'D-07': {
    s: 'RS-485 uses differential signalling and supports multi-drop connections over longer distances than RS-232.',
    t: true,
    e: 'The differential pair rejects common-mode noise, which allows long runs and several drivers and receivers on one bus.'
  },
  'D-08': {
    s: 'ADSL gives equal upstream and downstream data rates.',
    t: false,
    e: 'The A in ADSL stands for asymmetric: the downstream rate is higher than the upstream rate.'
  },
  'D-09': {
    s: 'A T1 line carries 24 voice channels of 64 kb/s each, and its line rate is 1.544 Mb/s.',
    t: true,
    e: '24 × 64 kb/s = 1.536 Mb/s, plus one framing bit per 193-bit frame at 8000 frames per second (8 kb/s) makes 1.544 Mb/s.'
  },
  'D-10': {
    s: 'CSMA/CD is needed on a full-duplex switched Ethernet link.',
    t: false,
    e: 'A full-duplex point-to-point link has no collisions. CSMA/CD matters only for half-duplex shared media.'
  },
  'D-11': {
    s: 'The MAC sublayer sits above the LLC sublayer.',
    t: false,
    e: 'LLC is the upper sublayer that faces the network layer, and MAC is the lower sublayer that handles access to the medium.'
  },
  'D-12': {
    s: 'Devices in different VLANs can exchange traffic at layer 2 without a router.',
    t: false,
    e: 'Each VLAN is its own broadcast domain. Traffic between VLANs needs a layer-3 device, a router or a layer-3 switch.'
  },
  'D-13': {
    s: 'An IPv4 address is 128 bits long.',
    t: false,
    e: 'IPv4 addresses have 32 bits. IPv6 addresses have 128 bits.'
  },
  'D-14': {
    s: 'A /26 IPv4 subnet has 62 usable host addresses.',
    t: true,
    e: 'A /26 leaves 6 host bits: 2^{6} − 2 = 62 after removing the network and broadcast addresses.'
  },
  'D-15': {
    s: 'UDP guarantees that data arrives in order.',
    t: false,
    e: 'UDP has no connection, acknowledgements or sequencing. TCP provides reliable, ordered delivery.'
  },
  'D-16': {
    s: 'DNS translates domain names into IP addresses.',
    t: true,
    e: 'The Domain Name System resolves names such as example.org to the addresses used by the network layer.'
  },
  'D-17': {
    s: 'In public-key cryptography the same key is used to encrypt and to decrypt.',
    t: false,
    e: 'Public-key schemes use a key pair: one key encrypts and the other decrypts. Symmetric ciphers use a single shared key.'
  },
  'T-01': {
    s: 'Coaxial cable with a solid polyethylene dielectric (ε_{r} ≈ 2.3) has a velocity factor of about 0.66.',
    t: true,
    e: 'v_{f} = 1/√ε_{r} = 1/√2.3 = 0.66, so signals travel at about two thirds of the speed of light.'
  },
  'T-02': {
    s: 'A VSWR of 2:1 means half of the power is reflected.',
    t: false,
    e: '|Γ| = (2 − 1)/(2 + 1) = 1/3, so the reflected power is |Γ|² = 1/9, about 11 %. Return loss is 9.5 dB.'
  },
  'T-03': {
    s: 'A quarter-wave transformer gives a perfect match at every frequency.',
    t: false,
    e: 'It is exactly a quarter wavelength long at one frequency only, so the match degrades away from it, faster for a larger impedance step.'
  },
  'T-04': {
    s: 'In time-domain reflectometry the round trip to a fault takes t seconds, so the fault is at d = vt/2.',
    t: true,
    e: 'The pulse travels to the fault and back, so the one-way distance is half of v × t, with v = v_{f}c.'
  },
  'T-05': {
    s: 'In free space, doubling the distance from a point source cuts the power density to a quarter.',
    t: true,
    e: 'P_{D} = P/(4πR²), so doubling R multiplies the area by four and divides the density by four (6 dB).'
  },
  'T-06': {
    s: 'Diffraction lets radio waves bend around obstacles, and the effect is stronger at lower frequencies.',
    t: true,
    e: 'Diffraction becomes noticeable when the obstacle is comparable to the wavelength, so longer waves bend around it more.'
  },
  'T-07': {
    s: 'The radio horizon is the same as the optical horizon.',
    t: false,
    e: 'The atmosphere refracts radio waves downward, so with K = 4/3 the radio horizon is about 15 % farther than the optical horizon.'
  },
  'T-08': {
    s: 'Free-space path loss is caused by the atmosphere absorbing the signal.',
    t: false,
    e: 'It is spreading of the wavefront over a larger area (together with the smaller effective aperture of an isotropic antenna at higher frequency). Absorption and rain fade come on top of it.'
  },
  'T-09': {
    s: 'The radiation resistance of an antenna is the DC resistance of its wire.',
    t: false,
    e: 'R_{r} = P_{rad}/I² is an equivalent resistance that stands for power leaving as a wave. The wire loss is a separate resistance R_{e}.'
  },
  'T-10': {
    s: 'An antenna with 3 dBi gain amplifies the transmitter power by 3 dB.',
    t: false,
    e: 'An antenna is passive. Gain means it concentrates the radiated power in some directions, taking it from others, compared with an isotropic radiator.'
  },
  'T-11': {
    s: 'In a Yagi-Uda antenna the reflector is shorter than the driven element.',
    t: false,
    e: 'The reflector is the longest element (about 0.55λ), the driven element is about 0.50λ and the directors are shorter (about 0.45λ).'
  }
};
Object.assign(MISC, {
  'T-12': {
    s: 'A signal below the cutoff frequency of a waveguide still travels down it, just with more loss.',
    t: false,
    e: 'Below cutoff the wave only bounces between the walls and dies away quickly. The guide is a high-pass filter and carries no energy along its length at or below cutoff.'
  },
  'T-13': {
    s: 'In a shunt T the two output arms carry signals 180° out of phase.',
    t: false,
    e: 'A shunt T divides the signal into two equal, in-phase parts. It is the series T that gives two half-power signals 180° out of phase.'
  },
  'T-14': {
    s: 'A helical antenna can only radiate a vertically polarized wave.',
    t: false,
    e: 'A helix radiates a circularly polarized wave. It can be received by a horizontal or a vertical linear antenna, but a right-hand wave is rejected by a left-hand helix.'
  },
  'T-15': {
    s: 'Doubling the diameter of a parabolic dish at the same frequency doubles its gain.',
    t: false,
    e: 'G is proportional to (D/λ)², so doubling D multiplies the gain by 4, which is 6 dB. The beamwidth, 70λ/D, is halved.'
  },
  'T-16': {
    s: 'The telephone local loop passes about 20 Hz to 20 kHz.',
    t: false,
    e: 'The loop and the voice channel are limited to about 300 to 3400 Hz, which is enough for full intelligibility.'
  },
  'T-17': {
    s: 'A PBX needs one trunk to the central office for every extension.',
    t: false,
    e: 'Extensions share a much smaller number of trunks, because only a few people are on outside calls at any moment. That sharing is the purpose of a PBX.'
  },
  'T-18': {
    s: 'In an optical fiber the cladding has a higher refractive index than the core.',
    t: false,
    e: 'The core index must be higher, so that rays striking the boundary beyond the critical angle are totally reflected back into the core.'
  },
  'T-19': {
    s: 'An avalanche photodiode needs no more bias than a PIN diode and adds no extra noise.',
    t: false,
    e: 'The APD has internal gain from avalanche multiplication, which makes it more sensitive, but it needs a higher bias voltage and the multiplication adds noise.'
  },
  'T-20': {
    s: 'The pairs in a UTP cable are twisted to make the cable stronger.',
    t: false,
    e: 'The twist makes the interference picked up by the two wires of a pair equal, so it cancels, and it reduces crosstalk between pairs.'
  },
  'D-18': {
    s: 'The ISDN basic rate interface carries 23 B channels.',
    t: false,
    e: 'BRI is 2B + D (144 kb/s). The 23B + D structure is the North American primary rate interface, 1.544 Mb/s.'
  },
  'D-19': {
    s: 'OC-3 and SDH STM-1 are different line rates.',
    t: false,
    e: 'Both are 155.52 Mb/s. OC-n = n × 51.84 Mb/s, and STM-1 is defined as the same rate as OC-3.'
  },
  'D-20': {
    s: 'SNA is an open standard published by ISO.',
    t: false,
    e: 'SNA is IBM\'s proprietary architecture (1974). Its seven layers resemble the OSI layers, but OSI is the open ISO standard.'
  }
});
Object.assign(COMP_FM, {
  'T-12': 'F113 F114 F115 F116',
  'T-15': 'F109 F110 F111',
  'T-18': 'F118 F119 F120',
  'D-18': 'F61 F62 F67'
});
Object.assign(LESSON_FM, {
  T5: 'F113 F114 F115 F116',
  T6: 'F109 F110 F111',
  T8: 'F118 F119 F120',
  D6: 'F61 F62 F67'
});
Object.assign(LLIM, {
  T5: {
    l: 'The formulas assume an air-filled, lossless rectangular guide carrying its dominant mode. Wall loss, higher-order modes and dielectric-filled guides are not included.',
    p: ['Putting a in centimetres into fco = 300/(2a). With a in metres the answer is in MHz; with a in centimetres use 15/a for GHz.', 'Mixing up the two velocities. Energy travels at the group velocity, which is below c; the phase velocity is above c and carries no information.']
  },
  T6: {
    l: 'The gain and beamwidth formulas assume a typical aperture efficiency (K about 0.5 to 0.6, dish gain 6(D/λ)²) and a uniform illumination. Real antennas are measured.',
    p: ['Forgetting that G is a power ratio. Convert with 10 log G to get dB.', 'Using one beamwidth for a horn. The two aperture dimensions give two different beamwidths.']
  },
  T7: {
    l: 'The figures are the nominal values of the United States network: −48 V battery, 90 Vrms ringing at 20 Hz, 300 to 3400 Hz. Other countries differ in detail, and VoIP does not use a local loop at all.',
    p: ['Writing the battery as +48 V. The line is nominally −48 V with respect to ground.', 'Counting trunks as extensions. A PBX has many more extensions than trunks.']
  },
  T8: {
    l: 'The ray model works for multimode fiber. Single-mode fiber needs wave theory, and a loss budget does not show dispersion, which can limit a long fast link even when the power is enough.',
    p: ['Taking the acceptance angle for the critical angle. One is measured at the fiber end face, the other at the core wall.', 'Adding losses as ratios. Convert to dB and add.']
  },
  T9: {
    l: 'The subsystem names and the 90 m permanent-link rule follow TIA-568. Frenzel gives the UTP categories but not the subsystem layout, and published limits differ for the later categories.',
    p: ['Treating 100 m as the permanent link limit. It is the whole channel, patch cords included.', 'Running ordinary cable through a plenum space. It must be plenum rated.']
  },
  D6: {
    l: 'The rates are nominal. SONET overhead takes part of each STS-1, so the payload is less than 51.84 Mb/s, and an ATM cell loses about 9.4 % to its header.',
    p: ['Counting 24 B channels in a North American PRI. It is 23B + D.', 'Mixing up OC-n and STM-n. OC-3 is STM-1 and OC-12 is STM-4; the STM number is not the OC number.']
  },
  D7: {
    l: 'The LAN, MAN, WAN and GAN figures are the deck\'s rule-of-thumb values. Modern LANs run at many gigabits and the classes overlap, so treat them as a guide.',
    p: ['Assuming the SNA and OSI layers match one for one in function. The mapping is only approximate.', 'Classing a network by its protocol. The class describes its reach, not what it runs.']
  }
});
DEP.W = DEP.sig;
DEP.step = function (q, u, a, w, o) {
  return {
    q: q,
    u: DEP.unit(u),
    a: a,
    w: Array.isArray(w) ? w : [w],
    x: !!(o && o.x),
    s: !!(o && o.s),
    t: o && o.tol,
    note: o && o.note || ''
  };
};
DEP.design = [{
  id: 'DS1',
  s: 'P',
  title: 'AM broadcast transmitter',
  intro: 'A medium-wave station is sizing its transmitter. Work from the carrier power and modulation to the bandwidth, the power split and the antenna current.',
  refs: 'F1 F8 F9',
  gen: function gen(R, P) {
    var W = DEP.W,
      pc = P([1000, 5000, 10000, 50000]),
      m = P([.6, .7, .8, .9, 1]),
      fm = P([4.5, 5, 7.5, 10]),
      Ra = P([50, 75]);
    var o1 = DEP.run('F1', {
        fm: fm
      }),
      o8 = DEP.run('F8', {
        pc: pc,
        m: m
      }),
      ic = Math.sqrt(pc / Ra),
      o9 = DEP.run('F9', {
        ic: ic,
        m: m
      });
    return {
      given: [['Carrier power P_{c}', pc, 'W'], ['Modulation index m', m, ''], ['Highest audio frequency f_{max}', fm, 'kHz'], ['Antenna resistance R', Ra, 'Ω']],
      steps: [DEP.step('Occupied bandwidth B_{AM}', 'kHz', o1[0][1], "B_{AM} = 2f_{max} = 2 \xD7 ".concat(W(fm), " = ").concat(W(2 * fm), " kHz")), DEP.step('Power in each sideband, P_{LSB}', 'W', o8[0][1], "P_{LSB} = (m\xB2/4)P_{c} = (".concat(W(m), "\xB2/4) \xD7 ").concat(W(pc), " = ").concat(W(o8[0][1]), " W")), DEP.step('Total transmitted power P_{t}', 'W', o8[1][1], "P_{t} = P_{c}(1 + m\xB2/2) = ".concat(W(pc), " \xD7 (1 + ").concat(W(m), "\xB2/2) = ").concat(W(o8[1][1]), " W")), DEP.step('Unmodulated carrier current I_{c}', 'A', ic, "P_{c} = I_{c}\xB2R, so I_{c} = \u221A(P_{c}/R) = \u221A(".concat(W(pc), "/").concat(W(Ra), ") = ").concat(W(ic), " A")), DEP.step('Modulated antenna current I_{t}', 'A', o9[0][1], "I_{t} = I_{c}\u221A(1 + m\xB2/2) = ".concat(W(ic), " \xD7 \u221A(1 + ").concat(W(m), "\xB2/2) = ").concat(W(o9[0][1]), " A")), DEP.step('Share of P_{t} saved by sending SSBSC instead', '%', o8[3][1], "Saving = (P_{t} \u2212 P_{LSB})/P_{t} = (".concat(W(o8[1][1]), " \u2212 ").concat(W(o8[0][1]), ")/").concat(W(o8[1][1]), " = ").concat(W(o8[3][1]), " %"))]
    };
  }
}, {
  id: 'DS2',
  s: 'P',
  title: 'Superheterodyne front end',
  intro: 'You are specifying the RF stage of a broadcast receiver. Find the oscillator and image frequencies, see how well one tuned circuit rejects the image, then ask what Q you would need for a tougher target.',
  refs: 'F17 F18 F15',
  gen: function gen(R, P) {
    var W = DEP.W,
      rf = P([800, 1000, 1200, 1400]),
      q = P([50, 75, 100, 150]),
      tg = P([40, 50, 60]);
    var o17 = DEP.run('F17', {
        rf: rf,
        "if": 455
      }),
      o18 = DEP.run('F18', {
        rf: rf / 1000,
        "if": .455,
        q: q
      }),
      rho = o18[1][1],
      I = Math.pow(10, tg / 20),
      qr = Math.sqrt(I * I - 1) / rho,
      bw = rf / qr;
    return {
      given: [['Station frequency f_{RF}', rf, 'kHz'], ['Intermediate frequency IF', 455, 'kHz'], ['Q of the RF tuned circuit', q, ''], ['Target image rejection', tg, 'dB']],
      steps: [DEP.step('Local oscillator frequency (high-side injection)', 'kHz', o17[2][1], "f_{LO} = f_{RF} + IF = ".concat(W(rf), " + 455 = ").concat(W(o17[2][1]), " kHz")), DEP.step('Image frequency', 'kHz', o17[0][1], "f_{image} = f_{RF} + 2IF = ".concat(W(rf), " + 910 = ").concat(W(o17[0][1]), " kHz")), DEP.step('Frequency term ρ = f_{image}/f_{RF} − f_{RF}/f_{image}', '', rho, "\u03C1 = ".concat(W(o17[0][1] / rf), " \u2212 ").concat(W(rf / o17[0][1]), " = ").concat(W(rho))), DEP.step('Image rejection of the tuned circuit with the given Q', 'dB', o18[3][1], ["IFRR = \u221A(1 + Q\xB2\u03C1\xB2) = \u221A(1 + ".concat(W(q), "\xB2 \xD7 ").concat(W(rho), "\xB2) = ").concat(W(o18[2][1])), "IFRR in dB = 20 log(".concat(W(o18[2][1]), ") = ").concat(W(o18[3][1]), " dB")]), DEP.step('Q needed to reach the target image rejection', '', qr, ["Target ratio = 10^{".concat(W(tg), "/20} = ").concat(W(I)), "Q = \u221A(IFRR\xB2 \u2212 1)/\u03C1 = \u221A(".concat(W(I), "\xB2 \u2212 1)/").concat(W(rho), " = ").concat(W(qr))]), DEP.step('3 dB bandwidth of that tuned circuit, f_{RF}/Q', 'kHz', bw, ["B = f_{RF}/Q = ".concat(W(rf), "/").concat(W(qr), " = ").concat(W(bw), " kHz"), bw < 10 ? 'This is narrower than a 10 kHz AM channel, so one tuned circuit this selective would clip the sidebands. Real receivers spread the rejection over several stages.' : 'This is wider than a 10 kHz AM channel, so the audio sidebands pass.'])]
    };
  }
}, {
  id: 'DS3',
  s: 'P',
  title: 'Receiver noise budget and sensitivity',
  intro: 'A three-stage receiver chain (low-noise amplifier, mixer, IF amplifier) sits behind an antenna. Use Friis to find the chain noise, add the antenna noise, and work out the weakest signal the receiver can use.',
  refs: 'F36 F26',
  gen: function gen(R, P) {
    var W = DEP.W,
      nf1 = P([1, 1.5, 2]),
      g1 = P([12, 15, 20]),
      nf2 = P([6, 8, 10]),
      g2 = P([-8, -7, -6]),
      nf3 = P([3, 4, 5]),
      ta = P([30, 50, 100]),
      b = P([10, 200, 1000]),
      snr = P([10, 15, 20]);
    var f1 = Math.pow(10, nf1 / 10),
      f2 = Math.pow(10, nf2 / 10),
      f3 = Math.pow(10, nf3 / 10),
      G1 = Math.pow(10, g1 / 10),
      G2 = Math.pow(10, g2 / 10);
    var o = DEP.run('F36', {
        f1: f1,
        g1: G1,
        f2: f2,
        g2: G2,
        f3: f3
      }),
      tsys = ta + o[2][1],
      n = DEP.run('F26', {
        t: tsys,
        b: b
      })[1][1],
      smin = n + snr;
    return {
      given: [['LNA noise figure / gain', W(nf1) + ' dB / ' + W(g1) + ' dB', ''], ['Mixer noise figure / gain', W(nf2) + ' dB / ' + W(g2) + ' dB', ''], ['IF amplifier noise figure', nf3, 'dB'], ['Antenna noise temperature T_{a}', ta, 'K'], ['Receiver bandwidth B', b, 'kHz'], ['Required output SNR', snr, 'dB']],
      steps: [DEP.step('Overall noise factor F_{T} (as a ratio)', '', o[0][1], ["Convert to ratios: F_{1} = ".concat(W(f1), ", G_{1} = ").concat(W(G1), ", F_{2} = ").concat(W(f2), ", G_{2} = ").concat(W(G2), ", F_{3} = ").concat(W(f3)), "F_{T} = F_{1} + (F_{2} \u2212 1)/G_{1} + (F_{3} \u2212 1)/(G_{1}G_{2}) = ".concat(W(o[0][1]))]), DEP.step('Overall noise figure NF_{T}', 'dB', o[1][1], "NF_{T} = 10 log(".concat(W(o[0][1]), ") = ").concat(W(o[1][1]), " dB")), DEP.step('Equivalent noise temperature of the chain T_{eq}', 'K', o[2][1], "T_{eq} = 290(F_{T} \u2212 1) = 290 \xD7 (".concat(W(o[0][1]), " \u2212 1) = ").concat(W(o[2][1]), " K")), DEP.step('System noise temperature T_{sys} = T_{a} + T_{eq}', 'K', tsys, "T_{sys} = ".concat(W(ta), " + ").concat(W(o[2][1]), " = ").concat(W(tsys), " K")), DEP.step('Input noise power N = kT_{sys}B', 'dBm', n, "N = 1.38 \xD7 10^{\u221223} \xD7 ".concat(W(tsys), " \xD7 ").concat(W(b * 1000), " = ").concat(W(1.38e-23 * tsys * b * 1000), " W = ").concat(W(n), " dBm")), DEP.step('Minimum usable signal level at the antenna', 'dBm', smin, "S_{min} = N + SNR = ".concat(W(n), " + ").concat(W(snr), " = ").concat(W(smin), " dBm"))]
    };
  }
}, {
  id: 'DS4',
  s: 'M',
  title: 'Digital voice over a bandpass channel',
  intro: 'A voice channel is digitized with PCM and then sent with an M-ary modulation. Find the sampling and bit rates, the dynamic range, the bandwidth the modulation needs, and the least SNR that Shannon allows.',
  refs: 'F49 F43 F48 F41',
  gen: function gen(R, P) {
    var W = DEP.W,
      fa = P([4, 5, 10, 15]),
      n = P([8, 10, 12]),
      N = P([2, 3, 4, 6]);
    var o49 = DEP.run('F49', {
        fa: fa,
        n: n
      }),
      fb = o49[1][1],
      bw = DEP.run('F48', {
        fb: fb / 1000,
        n: N
      })[1][1] * 1000,
      dr = Math.pow(2, n - 1) - 1,
      drdb = 20 * Math.log10(dr),
      snrmin = 10 * Math.log10(Math.pow(2, N) - 1);
    return {
      given: [['Highest voice frequency f_{a}', fa, 'kHz'], ['Bits per PCM sample (with sign)', n, 'bits'], ['Bits per modulation symbol N', N, 'bits']],
      steps: [DEP.step('Minimum sampling rate f_{s}', 'kHz', o49[0][1], "f_{s} = 2f_{a} = 2 \xD7 ".concat(W(fa), " = ").concat(W(o49[0][1]), " kHz")), DEP.step('PCM bit rate f_{b}', 'kb/s', fb, "f_{b} = f_{s} \xD7 n = ".concat(W(o49[0][1]), " kHz \xD7 ").concat(W(n), " = ").concat(W(fb), " kb/s")), DEP.step('Dynamic range of the quantizer', 'dB', drdb, ["Magnitude bits = n \u2212 1 = ".concat(W(n - 1), ", so DR = 2^{").concat(W(n - 1), "} \u2212 1 = ").concat(W(dr)), "DR in dB = 20 log(".concat(W(dr), ") = ").concat(W(drdb), " dB")]), DEP.step('Minimum bandwidth of the M-ary modulator, f_{b}/N', 'kHz', bw, "B = f_{b}/N = ".concat(W(fb), "/").concat(W(N), " = ").concat(W(bw), " kHz")), DEP.step('Smallest SNR at which Shannon allows this bit rate in that bandwidth', 'dB', snrmin, ["C \u2265 f_{b} needs log_{2}(1 + S/N) \u2265 f_{b}/B = ".concat(W(N)), "S/N \u2265 2^{".concat(W(N), "} \u2212 1 = ").concat(W(Math.pow(2, N) - 1), ", which is ").concat(W(snrmin), " dB")])]
    };
  }
}, {
  id: 'DS5',
  s: 'D',
  title: 'Subnet plan for a campus',
  intro: 'A campus has been given one address block. Choose a single prefix length for every department subnet, then check it against the number of subnets and the size of the largest department.',
  refs: 'F64',
  gen: function gen(R, P) {
    var W = DEP.W;
    var p, H, K, h, q;
    for (var t = 0; t < 200; t++) {
      p = P([16, 20, 22]);
      H = P([20, 50, 100, 200, 500, 1000]);
      K = P([4, 6, 8, 10, 12]);
      h = 1;
      while (Math.pow(2, h) - 2 < H) h++;
      q = 32 - h;
      if (q > p && Math.pow(2, q - p) >= K) break;
    }
    var o = DEP.run('F64', {
        p: q
      }),
      nsub = Math.pow(2, q - p);
    return {
      given: [['Parent block', '/' + p, ''], ['Hosts in the largest department', H, ''], ['Departments (subnets) required', K, '']],
      steps: [DEP.step('Host bits h needed so that 2^{h} − 2 ≥ largest department', 'bits', h, "Try h = ".concat(h - 1, ": 2^{").concat(h - 1, "} \u2212 2 = ").concat(Math.pow(2, h - 1) - 2, " (too few). h = ").concat(h, ": 2^{").concat(h, "} \u2212 2 = ").concat(Math.pow(2, h) - 2, " (enough for ").concat(H, ")."), {
        x: 1
      }), DEP.step('Subnet prefix length /q = 32 − h', '', q, "q = 32 \u2212 ".concat(h, " = ").concat(q), {
        x: 1
      }), DEP.step('Usable hosts per subnet', '', Math.pow(2, h) - 2, "2^{".concat(h, "} \u2212 2 = ").concat(Math.pow(2, h) - 2), {
        x: 1
      }), DEP.step('Number of /q subnets that fit in the parent block', '', nsub, "2^{q \u2212 p} = 2^{".concat(q, " \u2212 ").concat(p, "} = ").concat(nsub), {
        x: 1
      }), DEP.step('Spare subnets after allocating the required departments', '', nsub - K, "".concat(nsub, " \u2212 ").concat(K, " = ").concat(nsub - K), {
        x: 1
      }), DEP.step('Subnet mask in dotted form', '', o[2][1], "".concat(q, " ones followed by ").concat(h, " zeros gives ").concat(o[2][1]), {
        s: 1
      })]
    };
  }
}, {
  id: 'DS6',
  s: 'T',
  title: 'Coaxial feed into a mismatched load',
  intro: 'A coaxial feeder is built to a given geometry and loaded with a resistive antenna. Find the line impedance, the reflection, how much power reaches the load, and the quarter-wave section that would match it.',
  refs: 'F69 F73 F80',
  gen: function gen(R, P) {
    var W = DEP.W;
    var geo, rl, pinc, z0, o73;
    for (var t = 0; t < 200; t++) {
      geo = P([{
        er: 2.3,
        D: 7.24,
        d: 2.17
      }, {
        er: 2.25,
        D: 4.6,
        d: 1
      }, {
        er: 2.1,
        D: 9,
        d: 2.7
      }, {
        er: 1.5,
        D: 10,
        d: 2
      }]);
      rl = P([25, 35, 75, 100, 150, 200]);
      pinc = P([10, 50, 100, 500]);
      z0 = DEP.run('F69', geo)[0][1];
      o73 = DEP.run('F73', {
        rl: rl,
        xl: 0,
        z0: z0
      });
      if (o73[0][1] > .15 && o73[0][1] < .85) break;
    }
    var g = o73[0][1],
      refl = g * g * pinc,
      zq = Math.sqrt(z0 * rl);
    return {
      given: [['Dielectric constant ε_{r}', geo.er, ''], ['Outer / inner conductor D and d', W(geo.D) + ' mm / ' + W(geo.d) + ' mm', ''], ['Load resistance R_{L}', rl, 'Ω'], ['Incident power', pinc, 'W']],
      steps: [DEP.step('Characteristic impedance Z_{0} of the cable', 'Ω', z0, "Z_{0} = (138/\u221A\u03B5_{r}) log(D/d) = (138/\u221A".concat(W(geo.er), ") \xD7 log(").concat(W(geo.D), "/").concat(W(geo.d), ") = ").concat(W(z0), " \u03A9")), DEP.step('Reflection coefficient magnitude |Γ|', '', g, "|\u0393| = |R_{L} \u2212 Z_{0}|/(R_{L} + Z_{0}) = |".concat(W(rl), " \u2212 ").concat(W(z0), "|/(").concat(W(rl), " + ").concat(W(z0), ") = ").concat(W(g))), DEP.step('VSWR', '', o73[2][1], "VSWR = (1 + |\u0393|)/(1 \u2212 |\u0393|) = ".concat(W(o73[2][1]))), DEP.step('Return loss', 'dB', o73[3][1], "RL = \u221220 log|\u0393| = ".concat(W(o73[3][1]), " dB")), DEP.step('Reflected power', 'W', refl, "P_{ref} = |\u0393|\xB2 \xD7 P_{inc} = ".concat(W(g), "\xB2 \xD7 ").concat(W(pinc), " = ").concat(W(refl), " W")), DEP.step('Power delivered to the load', 'W', pinc - refl, "P_{L} = P_{inc} \u2212 P_{ref} = ".concat(W(pinc), " \u2212 ").concat(W(refl), " = ").concat(W(pinc - refl), " W")), DEP.step('Impedance of a quarter-wave matching section', 'Ω', zq, "Z_{OT} = \u221A(Z_{0}R_{L}) = \u221A(".concat(W(z0), " \xD7 ").concat(W(rl), ") = ").concat(W(zq), " \u03A9"))]
    };
  }
}, {
  id: 'DS7',
  s: 'T',
  title: 'Microwave hop',
  intro: 'Design one clear-sky microwave hop with identical dishes at both ends. Find the path loss and received power, compare the fade margin you have with the fade margin the reliability target needs, and size the tower height at mid-path.',
  refs: 'F92 F110 F93 F99 F98',
  gen: function gen(R, P) {
    var W = DEP.W,
      D = P([20, 30, 40, 50]),
      f = P([6, 8, 11]),
      da = P([1.2, 1.8, 2.4, 3]),
      e = P([.5, .55, .6]),
      pt = P([27, 30, 33]),
      lf = P([1, 2, 3]),
      thr = P([-78, -75, -72]),
      rel = P([.999, .9999]);
    var o92 = DEP.run('F92', {
        d: D,
        f: f
      }),
      G = DEP.run('F110', {
        d: da,
        f: f,
        e: e
      })[1][1],
      pr = pt - lf + 2 * G - o92[2][1],
      avail = pr - thr,
      req = DEP.run('F93', {
        d: D,
        f: f,
        a: 1,
        b: .25,
        r: rel
      })[0][1],
      sur = avail - req;
    var cl = DEP.run('F99', {
        n: 1,
        d1: D / 2,
        d2: D / 2,
        f: f
      })[1][1],
      bul = DEP.run('F98', {
        d1: D / 2,
        d2: D / 2,
        k: 4 / 3
      })[0][1],
      hh = cl + bul;
    return {
      given: [['Hop length D', D, 'km'], ['Frequency f', f, 'GHz'], ['Dish diameter (both ends)', da, 'm'], ['Dish efficiency η', e, ''], ['Transmitter output', pt, 'dBm'], ['Feeder and branching loss (total)', lf, 'dB'], ['Receiver threshold', thr, 'dBm'], ['Reliability target', rel * 100, '%']],
      steps: [DEP.step('Free-space path loss', 'dB', o92[2][1], "FSL = 10 log(4\u03C0D/\u03BB)\xB2 = ".concat(W(o92[2][1]), " dB. The shortcut 92.4 + 20 log(").concat(W(f), ") + 20 log(").concat(W(D), ") gives ").concat(W(o92[3][1]), " dB.")), DEP.step('Gain of each dish', 'dBi', G, "G = \u03B7(\u03C0D/\u03BB)\xB2 with \u03BB = ".concat(W(0.3 / f), " m gives ").concat(W(DEP.run('F110', {
        d: da,
        f: f,
        e: e
      })[0][1]), ", which is ").concat(W(G), " dBi")), DEP.step('Received power', 'dBm', pr, "P_{r} = P_{t} \u2212 feeder loss + G_{t} + G_{r} \u2212 FSL = ".concat(W(pt), " \u2212 ").concat(W(lf), " + 2 \xD7 ").concat(W(G), " \u2212 ").concat(W(o92[2][1]), " = ").concat(W(pr), " dBm")), DEP.step('Fade margin available (P_{r} minus threshold)', 'dB', avail, "".concat(W(pr), " \u2212 (").concat(W(thr), ") = ").concat(W(avail), " dB")), DEP.step('Fade margin required for the reliability target', 'dB', req, "FM = 30 log D + 10 log(6ABf) \u2212 10 log(1 \u2212 R) \u2212 70 with A = 1, B = 0.25: ".concat(W(req), " dB")), DEP.step('Surplus margin (available minus required)', 'dB', sur, ["".concat(W(avail), " \u2212 ").concat(W(req), " = ").concat(W(sur), " dB"), sur >= 0 ? 'The hop meets its reliability target.' : 'The hop falls short. Larger dishes, more power or a shorter hop would fix it.']), DEP.step('Antenna height needed at mid-path to clear a flat-earth bulge plus 0.6 of the first Fresnel zone', 'm', hh, ["R_{1} at mid-path: 0.6R_{1} = ".concat(W(cl), " m"), "Earth bulge with K = 4/3: ".concat(W(bul), " m"), "Height = ".concat(W(cl), " + ").concat(W(bul), " = ").concat(W(hh), " m")])]
    };
  }
}, {
  id: 'DS8',
  s: 'T',
  title: 'Fiber link budget',
  intro: 'Check a point-to-point fiber link against its receiver sensitivity, then see how far it could be stretched while keeping a 3 dB margin, and what acceptance angle the fiber has.',
  refs: 'F120 F119',
  gen: function gen(R, P) {
    var W = DEP.W,
      pt = P([-3, 0, 3, 5]),
      a = P([.2, .25, .35]),
      L = P([20, 40, 60, 80]),
      ns = P([4, 8, 10]),
      sens = P([-28, -30, -34]),
      nco = P([1.46, 1.48, 1.5]),
      ncl = Number((nco - P([.01, .02, .03])).toFixed(3));
    var x = 2 * .5 + ns * .1,
      o = DEP.run('F120', {
        pt: pt,
        a: a,
        l: L,
        x: x
      }),
      fl = a * L,
      marg = o[1][1] - sens,
      Lmax = (pt - sens - 3 - x) / a,
      o119 = DEP.run('F119', {
        nco: nco,
        ncl: ncl
      });
    return {
      given: [['Transmit power', pt, 'dBm'], ['Fiber loss', a, 'dB/km'], ['Length', L, 'km'], ['Connectors (2 at 0.5 dB each) and splices', ns + ' splices at 0.1 dB', ''], ['Receiver sensitivity', sens, 'dBm'], ['Core and cladding indices', W(nco) + ' and ' + W(ncl), '']],
      steps: [DEP.step('Fiber attenuation over the span', 'dB', fl, "\u03B1 \xD7 L = ".concat(W(a), " \xD7 ").concat(W(L), " = ").concat(W(fl), " dB")), DEP.step('Total loss including connectors and splices', 'dB', o[0][1], "".concat(W(fl), " + 2 \xD7 0.5 + ").concat(W(ns), " \xD7 0.1 = ").concat(W(o[0][1]), " dB")), DEP.step('Received power', 'dBm', o[1][1], "P_{r} = P_{t} \u2212 loss = ".concat(W(pt), " \u2212 ").concat(W(o[0][1]), " = ").concat(W(o[1][1]), " dBm")), DEP.step('Link margin above the receiver sensitivity', 'dB', marg, "".concat(W(o[1][1]), " \u2212 (").concat(W(sens), ") = ").concat(W(marg), " dB")), DEP.step('Longest span that still leaves a 3 dB margin', 'km', Lmax, "L_{max} = (P_{t} \u2212 sensitivity \u2212 3 \u2212 connector and splice loss)/\u03B1 = (".concat(W(pt), " \u2212 (").concat(W(sens), ") \u2212 3 \u2212 ").concat(W(x), ")/").concat(W(a), " = ").concat(W(Lmax), " km")), DEP.step('Acceptance angle of the fiber', '°', o119[1][1], "NA = \u221A(n_{core}\xB2 \u2212 n_{clad}\xB2) = ".concat(W(o119[0][1]), ", \u03B8_{A} = arcsin(NA) = ").concat(W(o119[1][1]), "\xB0"))]
    };
  }
}, {
  id: 'DS9',
  s: 'T',
  title: 'HF circuit planning',
  intro: 'A single-hop HF circuit uses a reflecting ionospheric layer. From its electron density and virtual height find the critical frequency, the angle at which the wave meets the layer, the MUF and the working frequency, and then the VHF fallback range.',
  refs: 'F94 F95 F97',
  gen: function gen(R, P) {
    var W = DEP.W,
      n = P([5e11, 1e12, 2e12, 5e12]),
      d = P([800, 1000, 1500, 2000]),
      hv = P([250, 300, 350]),
      ht = P([50, 100, 150]),
      hr = P([2, 10]);
    var th = Math.atan(d / (2 * hv)) * 180 / Math.PI,
      fc = DEP.run('F94', {
        n: n
      })[0][1],
      o95 = DEP.run('F95', {
        fc: fc,
        th: th
      }),
      dh = DEP.run('F97', {
        ht: ht,
        hr: hr
      })[0][1];
    return {
      given: [['Peak electron density N_{max}', n, 'el/m³'], ['Ground distance d', d, 'km'], ['Virtual height h_{v}', hv, 'km'], ['VHF fallback mast height', ht, 'm'], ['Mobile antenna height', hr, 'm']],
      steps: [DEP.step('Critical frequency', 'MHz', fc, "f_{c} = 9\u221AN_{max} = 9 \xD7 \u221A(".concat(W(n), ") Hz = ").concat(W(fc), " MHz")), DEP.step('Angle of incidence θ_{i}, from tan θ_{i} = d/(2h_{v})', '°', th, "tan \u03B8_{i} = ".concat(W(d), "/(2 \xD7 ").concat(W(hv), ") = ").concat(W(d / (2 * hv)), ", so \u03B8_{i} = ").concat(W(th), "\xB0")), DEP.step('Maximum usable frequency', 'MHz', o95[0][1], "MUF = f_{c} sec \u03B8_{i} = ".concat(W(fc), "/cos(").concat(W(th), "\xB0) = ").concat(W(o95[0][1]), " MHz")), DEP.step('Optimum working frequency', 'MHz', o95[1][1], "OWF = 0.85 \xD7 MUF = 0.85 \xD7 ".concat(W(o95[0][1]), " = ").concat(W(o95[1][1]), " MHz")), DEP.step('VHF line-of-sight range between the mast and the mobile', 'km', dh, "D = \u221A(17h_{t}) + \u221A(17h_{r}) = \u221A(17 \xD7 ".concat(W(ht), ") + \u221A(17 \xD7 ").concat(W(hr), ") = ").concat(W(dh), " km"))]
    };
  }
}, {
  id: 'DS10',
  s: 'T',
  title: 'Waveguide feed run',
  intro: 'A rectangular waveguide carries a microwave signal in its dominant mode. Work out the cutoff, how the wavelength and speed change inside the guide, the time the signal takes to travel a run of guide, and the wave impedance.',
  refs: 'F113 F114 F115 F116',
  gen: function gen(R, P) {
    var W = DEP.W,
      g = P([{
        n: 'WR-90',
        a: 22.86,
        b: 10.16
      }, {
        n: 'WR-75',
        a: 19.05,
        b: 9.525
      }, {
        n: 'WR-112',
        a: 28.5,
        b: 12.62
      }, {
        n: 'WR-137',
        a: 34.85,
        b: 15.8
      }]),
      len = P([.5, 1, 2, 5]);
    var o13 = DEP.run('F113', {
        a: g.a,
        b: g.b,
        m: 1,
        n: 0
      }),
      lc = o13[0][1],
      fcut = o13[1][1],
      f = Number((fcut * P([1.2, 1.4, 1.6])).toPrecision(3));
    var lam = 300 / f,
      k = Math.sqrt(1 - Math.pow(lam / lc, 2)),
      o14 = DEP.run('F114', {
        f: f,
        lc: lc
      }),
      o15 = DEP.run('F115', {
        f: f,
        lc: lc
      }),
      o16 = DEP.run('F116', {
        f: f,
        lc: lc
      }),
      vg = o15[0][1] * 1e8,
      t = len / vg * 1e9;
    return {
      given: [['Guide size (a × b)', W(g.a) + ' × ' + W(g.b) + ' mm (' + g.n + ')', ''], ['Mode', 'TE_{10}', ''], ['Operating frequency f', f, 'GHz'], ['Length of the run', len, 'm']],
      steps: [DEP.step('Cutoff wavelength λ_{c}', 'mm', lc, "\u03BB_{c} = 2a for TE_{10} = 2 \xD7 ".concat(W(g.a), " = ").concat(W(lc), " mm")), DEP.step('Cutoff frequency f_{c}', 'GHz', fcut, "f_{c} = c/\u03BB_{c} = 300/".concat(W(lc), " = ").concat(W(fcut), " GHz")), DEP.step('Guide wavelength λ_{g}', 'mm', o14[1][1], ["\u03BB = 300/".concat(W(f), " = ").concat(W(lam), " mm"), "\u03BB_{g} = \u03BB/\u221A(1 \u2212 (\u03BB/\u03BB_{c})\xB2) = ".concat(W(lam), "/").concat(W(k), " = ").concat(W(o14[1][1]), " mm")]), DEP.step('Group velocity v_{g}', '× 10^{8} m/s', o15[0][1], "v_{g} = c\u221A(1 \u2212 (\u03BB/\u03BB_{c})\xB2) = 3 \xD7 10^{8} \xD7 ".concat(W(k), " = ").concat(W(o15[0][1]), " \xD7 10^{8} m/s")), DEP.step('Travel time over the run', 'ns', t, "t = length / v_{g} = ".concat(W(len), " / (").concat(W(o15[0][1]), " \xD7 10^{8}) = ").concat(W(t), " ns")), DEP.step('Wave impedance Z_{TE}', 'Ω', o16[0][1], "Z_{TE} = 377/\u221A(1 \u2212 (\u03BB/\u03BB_{c})\xB2) = 377/".concat(W(k), " = ").concat(W(o16[0][1]), " \u03A9"))]
    };
  }
}, {
  id: 'DS11',
  s: 'M',
  title: 'Trunk of voice circuits: TDM or FDM',
  intro: 'A carrier needs a trunk for a given number of voice circuits. Count the T1 lines and the FDM groups needed, and compare what each plan costs in line rate and in spectrum.',
  refs: 'F58 F57',
  gen: function gen(R, P) {
    var W = DEP.W,
      N = P([48, 72, 96, 120, 144, 192]),
      t1 = Math.ceil(N / 24),
      rate = DEP.run('F58', {
        ch: 24,
        bits: 8,
        fs: 8
      })[2][1],
      tot = t1 * rate / 1000,
      ovh = 8 / rate * 100,
      grp = Math.ceil(N / 12),
      bwk = grp * 48;
    return {
      given: [['Voice circuits required', N, ''], ['T1 plan', '24 channels of 64 kb/s per line', ''], ['FDM plan', '12 channels in a 48 kHz group', '']],
      steps: [DEP.step('T1 lines needed', '', t1, "".concat(W(N), "/24 = ").concat(W(N / 24), ", rounded up to ").concat(t1), {
        x: 1
      }), DEP.step('Line rate of one T1', 'kb/s', rate, "(24 \xD7 8 + 1) \xD7 8000 = ".concat(rate * 1000, " b/s = ").concat(rate, " kb/s"), {
        x: 1
      }), DEP.step('Total TDM line rate', 'Mb/s', tot, "".concat(t1, " \xD7 ").concat(W(rate), " kb/s = ").concat(W(tot), " Mb/s")), DEP.step('Share of each T1 used for framing', '%', ovh, "8 kb/s / ".concat(W(rate), " kb/s = ").concat(W(ovh), " %")), DEP.step('FDM groups needed', '', grp, "".concat(W(N), "/12 = ").concat(W(N / 12), ", rounded up to ").concat(grp), {
        x: 1
      }), DEP.step('Spectrum used by the FDM groups', 'kHz', bwk, "".concat(grp, " \xD7 48 kHz = ").concat(W(bwk), " kHz"))]
    };
  }
}, {
  id: 'DS12',
  s: 'D',
  title: 'ISDN access sizing',
  intro: 'An office needs a number of simultaneous 64 kb/s calls. Compare serving it with basic-rate lines or with primary-rate lines.',
  refs: 'F61 F62',
  gen: function gen(R, P) {
    var W = DEP.W,
      N = P([10, 20, 30, 46, 60]),
      bri = Math.ceil(N / 2),
      o61 = DEP.run('F61', {
        b: 64,
        d: 16
      })[0][1],
      pri = Math.ceil(N / 23),
      o62 = DEP.run('F62', {
        b: 64,
        d: 64
      }),
      spare = pri * 23 - N;
    return {
      given: [['Simultaneous calls needed', N, ''], ['Basic rate', '2B + D, B = 64 kb/s, D = 16 kb/s', ''], ['Primary rate (American)', '23B + D, B = D = 64 kb/s', '']],
      steps: [DEP.step('Basic-rate lines needed', '', bri, "Each BRI carries 2 B channels: ".concat(W(N), "/2 = ").concat(W(N / 2), ", rounded up to ").concat(bri), {
        x: 1
      }), DEP.step('Payload of one BRI', 'kb/s', o61, "2B + D = 2 \xD7 64 + 16 = ".concat(W(o61), " kb/s"), {
        x: 1
      }), DEP.step('Primary-rate lines needed (23 B channels each)', '', pri, "".concat(W(N), "/23 = ").concat(W(N / 23), ", rounded up to ").concat(pri), {
        x: 1
      }), DEP.step('Line rate of one American PRI', 'kb/s', o62[2][1], "23 \xD7 64 + 64 = ".concat(W(o62[0][1]), " kb/s of payload, plus 8 kb/s of framing = ").concat(W(o62[2][1]), " kb/s"), {
        x: 1
      }), DEP.step('Spare B channels left on the PRI lines', '', spare, "".concat(pri, " \xD7 23 \u2212 ").concat(W(N), " = ").concat(W(spare)), {
        x: 1
      })]
    };
  }
}];
DEP.makeDesign = function (id, seed) {
  var d = DEP.design.find(function (x) {
    return x.id === id;
  });
  if (!d) return null;
  var R = DEP.rng(seed * 104729 + id.length * 977 + parseInt(id.slice(2), 10) * 31 >>> 0),
    P = function P(a) {
      return a[Math.floor(R() * a.length)];
    };
  var g = d.gen(R, P);
  return {
    id: id,
    s: d.s,
    title: d.title,
    intro: d.intro,
    refs: d.refs,
    seed: seed,
    given: g.given,
    steps: g.steps
  };
};
DEP.checkStep = function (st, raw) {
  if (st.s) return {
    ok: String(raw).replace(/\s+/g, '') === String(st.a).replace(/\s+/g, ''),
    bad: !String(raw).trim()
  };
  var n = DEP.parse(raw);
  if (n === null) return {
    ok: false,
    bad: true
  };
  return {
    ok: Math.abs(n - st.a) <= (st.t !== undefined ? st.t : DEP.tolOf(st.u, st.a, st.x)),
    bad: false
  };
};
export var CONFUSE = [{
  id: 'cf-db',
  s: 'P',
  title: 'dB, dBm and dBW',
  terms: ['Decibel (dB)', 'dBm'],
  cols: ['dB', 'dBm', 'dBW'],
  rows: [['Measures', 'A ratio: gain, loss or SNR', 'Absolute power', 'Absolute power'], ['Reference', 'None: output over input', '1 mW', '1 W'], ['Formula', '10 log(P_{2}/P_{1}) or 20 log(V_{2}/V_{1})', '10 log(P / 1 mW)', '10 log(P / 1 W)'], ['Combining', 'Gains and losses add', 'dBm + dB = dBm;  dBm − dBm = dB', 'dBW + dB = dBW'], ['Conversion', '', 'dBm = dBW + 30', 'dBW = dBm − 30']],
  key: 'A level (dBm or dBW) plus a gain (dB) is a level. Two levels never add directly; subtract them and you get dB.',
  ex: '100 mW is 20 dBm, which is −10 dBW. Through a 13 dB amplifier it becomes 33 dBm.'
}, {
  id: 'cf-rate',
  s: 'M',
  title: 'Bit rate, baud and bandwidth',
  terms: ['Baud', 'Symbol', 'Bandwidth', 'Information capacity'],
  cols: ['Bit rate', 'Baud', 'Bandwidth'],
  rows: [['Unit', 'bit/s', 'symbols per second (Bd)', 'Hz'], ['Counts', 'Bits delivered each second', 'Signal changes each second', 'The width of the spectrum used'], ['Relation', 'f_{b} = N × baud', 'baud = f_{b}/N', 'Ideal minimum B = baud for PSK and QAM'], ['If N (bits per symbol) goes up', 'The same baud carries more bits per second', 'Baud falls for the same bit rate', 'Bandwidth falls for the same bit rate']],
  key: 'Bit rate is what you send, baud is how fast you send symbols, and bandwidth is the space it takes.',
  ex: '24 Mb/s over 16-QAM: N = 4, so the baud rate is 6 MBd and the minimum bandwidth is 6 MHz.'
}, {
  id: 'cf-index',
  s: 'P',
  title: 'AM, FM and PM modulation index',
  terms: ['Modulation index', 'Percent modulation', 'Phase modulation (PM)'],
  cols: ['AM index m', 'FM index m_{f}', 'PM index'],
  rows: [['Definition', 'E_{m}/E_{c}, a ratio of amplitudes', 'δ/f_{m}, peak deviation over message frequency', 'φ = k_{p}V_{m}, peak phase deviation in radians'], ['Usual range', '0 to 1; above 1 is overmodulation', 'Any value; broadcast FM is about 5', 'Any value'], ['Effect on bandwidth', 'None: B = 2f_{m}', 'Widens it: B ≈ 2(δ + f_{m})', 'Widens it: δ = m f_{m} grows with f_{m}'], ['Raise the message frequency', 'Index unchanged', 'Index falls (δ fixed)', 'Index unchanged; the frequency deviation rises']],
  key: 'One word, three recipes. The AM index sets how much power sits in the sidebands; the FM and PM indexes set how wide the signal is.',
  ex: 'AM with E_{m} = 3 V and E_{c} = 6 V: m = 0.5 and B = 2f_{m}. FM with δ = 75 kHz and f_{m} = 15 kHz: m_{f} = 5 and the Carson bandwidth is 180 kHz.'
}, {
  id: 'cf-noise',
  s: 'P',
  title: 'Noise factor, noise figure and noise temperature',
  terms: ['Noise figure (NF)', 'Noise temperature', 'Friis formula'],
  cols: ['Noise factor F', 'Noise figure NF', 'Noise temperature T_{eq}'],
  rows: [['Unit', 'Ratio, at least 1', 'dB, at least 0', 'Kelvin, at least 0'], ['Definition', '(S/N)_{in} divided by (S/N)_{out}', '10 log F', 'T_{a}(F − 1), with T_{a} = 290 K'], ['Noiseless device', '1', '0 dB', '0 K'], ['In a Friis cascade', 'Use as a ratio', 'Convert to F first', 'Use directly: T_{eq1} + T_{eq2}/G_{1} + …']],
  key: 'They carry the same information in different units. Convert to ratios or kelvins before you cascade stages.',
  ex: 'NF = 3 dB gives F ≈ 2.0 and T_{eq} ≈ 289 K. NF = 1 dB gives F = 1.26 and T_{eq} = 75 K.'
}, {
  id: 'cf-snr',
  s: 'M',
  title: 'SNR and Eb/N0',
  terms: ['Signal-to-noise ratio (SNR)', 'Eb/N0'],
  cols: ['SNR', 'Eb/N0'],
  rows: [['Definition', 'Signal power over noise power in the receiver bandwidth', 'Energy per bit over the noise power density'], ['Depends on bandwidth', 'Yes: a wider filter lets in more noise', 'No: it is per bit and per hertz'], ['Used for', 'Analog links, link budgets, Shannon capacity', 'Comparing digital modulation schemes and reading BER curves'], ['Relation', '', 'Eb/N0 = SNR × B/f_{b}']],
  key: 'SNR depends on the bandwidth you measure over. Eb/N0 does not, so it is the fair way to compare modulation schemes.',
  ex: 'SNR = 10 dB, B = 1 MHz and f_{b} = 2 Mb/s: Eb/N0 = 10 × (1/2) = 5, about 7 dB.'
}, {
  id: 'cf-gain',
  s: 'T',
  title: 'Directivity, efficiency and gain of an antenna',
  terms: ['Directivity', 'Antenna gain', 'Isotropic radiator'],
  cols: ['Directivity D', 'Efficiency η', 'Gain G'],
  rows: [['Definition', 'Peak radiation intensity over the average (an isotropic antenna is 1)', 'Radiated power over input power', 'Directivity reduced by losses: G = ηD'], ['Unit', 'Ratio or dBi', 'Ratio or %', 'Ratio or dBi'], ['Set by', 'The shape of the pattern only', 'Ohmic and mismatch losses', 'Both']],
  key: 'Directivity is what the pattern could do. Gain is what the antenna really does after its losses.',
  ex: 'D = 20 dBi and η = 50 % give G = 17 dBi, because 50 % is a 3 dB loss.'
}, {
  id: 'cf-swr',
  s: 'T',
  title: 'Reflection coefficient, VSWR, return loss and mismatch loss',
  terms: ['Reflection coefficient', 'VSWR', 'Return loss', 'Standing wave'],
  cols: ['|Γ|', 'VSWR', 'Return loss', 'Mismatch loss'],
  rows: [['Formula', '|Z_{L} − Z_{0}|/|Z_{L} + Z_{0}|', '(1 + |Γ|)/(1 − |Γ|)', '−20 log|Γ|', '−10 log(1 − |Γ|²)'], ['Perfect match', '0', '1', '∞ dB', '0 dB'], ['Open or short', '1', '∞', '0 dB', '∞'], ['Tells you', 'How much of the voltage reflects', 'How severe the standing wave is', 'How far below the incident wave the reflection is', 'How much power never reaches the load']],
  key: 'All four describe the same mismatch. Fix |Γ| and the other three follow.',
  ex: 'SWR = 2 gives |Γ| = 0.333, return loss 9.54 dB, mismatch loss 0.51 dB, and 11 % of the power reflected.'
}, {
  id: 'cf-vel',
  s: 'T',
  title: 'Velocity factor, phase velocity and group velocity',
  terms: ['Velocity factor', 'Waveguide'],
  cols: ['Velocity factor', 'Phase velocity', 'Group velocity'],
  rows: [['Where', 'A transmission line', 'A waveguide: the speed of a point of constant phase', 'A waveguide: the speed of the signal envelope and its energy'], ['Value', '1/√ε_{r}, less than 1', 'Above c', 'Below c'], ['Relation', 'v_{p} = v_{f}c', 'v_{g}v_{p} = c²', 'v_{g}v_{p} = c²']],
  key: 'A phase velocity above c does not carry information faster than light; the signal travels at the group velocity.',
  ex: 'At 10 GHz in WR-90 (λ_{c} = 45.72 mm), v_{g} = 2.26 × 10^{8} m/s and v_{p} = 3.98 × 10^{8} m/s.'
}, {
  id: 'cf-hf',
  s: 'T',
  title: 'Critical frequency, MUF and OWF',
  terms: ['Critical frequency', 'Maximum usable frequency (MUF)', 'Ionosphere'],
  cols: ['Critical frequency f_{c}', 'MUF', 'OWF'],
  rows: [['Defined as', 'The highest frequency reflected from a vertical shot', 'The highest frequency reflected at a given angle: f_{c} sec θ', 'The working frequency: 0.85 × MUF'], ['Depends on', 'The peak electron density', 'f_{c} and the angle of the path', 'The MUF'], ['Why it matters', 'Limit for steep, short paths', 'Limit for the path in use', 'Leaves room for changes in the ionosphere']],
  key: 'A longer path meets the layer at a larger angle of incidence (a shallower launch angle), so it has a higher MUF.',
  ex: 'f_{c} = 9 MHz at 70° incidence gives MUF = 26.3 MHz and OWF = 22.4 MHz.'
}, {
  id: 'cf-superhet',
  s: 'P',
  title: 'Local oscillator, IF and image frequency',
  terms: ['Local oscillator (LO)', 'Intermediate frequency (IF)', 'Image frequency', 'Preselector'],
  cols: ['Local oscillator', 'Intermediate frequency', 'Image frequency'],
  rows: [['What it is', 'Tuned along with the receiver', 'Fixed frequency after the mixer', 'Unwanted signal that also mixes to the IF'], ['Value (1000 kHz station, high-side LO)', '1455 kHz', '455 kHz', '1910 kHz'], ['Where it is dealt with', 'Generated in the receiver', 'Selected by the IF filter', 'Must be rejected before the mixer, by the RF stage']],
  key: 'The IF filter cannot remove the image, because the image has already become IF.',
  ex: 'For a 1000 kHz station with a 455 kHz IF: f_{LO} = f_{RF} + IF = 1455 kHz and f_{image} = f_{RF} + 2IF = 1910 kHz.'
}, {
  id: 'cf-mux',
  s: 'M',
  title: 'FDM, TDM and WDM',
  terms: ['Frequency-division multiplexing (FDM)', 'Time-division multiplexing (TDM)', 'T1 carrier'],
  cols: ['FDM', 'TDM', 'WDM'],
  rows: [['Shares', 'Frequency: each user has a band', 'Time: each user has the whole channel in turn', 'Wavelength: each user has a colour of light'], ['Signals', 'Analog or digital', 'Digital', 'Optical'], ['Needs', 'Guard bands', 'Synchronization and framing bits', 'Optical filters or gratings'], ['Example', '12 voice channels in a 48 kHz group', '24 voice channels at 1.544 Mb/s on a T1', 'Several channels on one fiber']],
  key: 'FDM splits the spectrum, TDM splits the clock, and WDM is FDM for light.',
  ex: 'A T1 line carries 24 × 64 kb/s = 1.536 Mb/s of voice, and the framing bit raises the line rate to 1.544 Mb/s.'
}, {
  id: 'cf-err',
  s: 'M',
  title: 'Parity, CRC and Hamming code',
  terms: ['Parity', 'Cyclic redundancy check (CRC)', 'Hamming code', 'Checksum'],
  cols: ['Parity', 'CRC', 'Hamming code'],
  rows: [['Purpose', 'Detect', 'Detect', 'Detect and correct'], ['Check bits for 7 data bits', '1', 'As many as the degree of the generator (3 for a 4-bit generator)', '4, because 2^{4} ≥ 7 + 4 + 1'], ['Catches', 'Any odd number of bit errors', 'Bursts up to the CRC length and most longer ones', 'One bit error, which it also corrects'], ['Misses', 'Any even number of errors', 'A few rare patterns', 'Burst errors and multiple errors']],
  key: 'Parity and CRC only raise a flag. Only a code like Hamming can point at the bad bit and fix it.',
  ex: 'A single parity bit protects 7 data bits against one flipped bit but not against two.'
}, {
  id: 'cf-lan',
  s: 'D',
  title: 'Hub, switch and router',
  terms: ['Hub', 'Switch', 'Router', 'MAC address'],
  cols: ['Hub', 'Switch', 'Router'],
  rows: [['Layer', '1 (physical)', '2 (data link)', '3 (network)'], ['Forwards by', 'Repeating every bit to all ports', 'MAC address', 'IP address'], ['Collision domains', 'One shared by all ports', 'One per port', 'One per interface'], ['Broadcast domains', 'One', 'One per VLAN', 'One per interface']],
  key: 'A hub repeats, a switch learns MAC addresses, and a router chooses a path by IP address.',
  ex: 'Eight PCs on a hub share one collision domain. On a switch each of the eight ports is its own collision domain.'
}, {
  id: 'cf-duplex',
  s: 'D',
  title: 'Simplex, half-duplex and full-duplex',
  terms: ['Duplex'],
  cols: ['Simplex', 'Half-duplex', 'Full-duplex'],
  rows: [['Direction', 'One way only', 'Both ways, one at a time', 'Both ways at the same time'], ['Example', 'Broadcast radio or TV', 'Walkie-talkie, CB radio', 'Telephone call'], ['Needs', 'One channel', 'One channel and a turn-taking rule', 'Two channels, or echo cancellation']],
  key: 'Count the directions, then ask whether they can be used together.',
  ex: 'A two-way radio with a push-to-talk key is half-duplex; a phone call is full-duplex.'
}, {
  id: 'cf-crypto',
  s: 'D',
  title: 'Symmetric, asymmetric and hash',
  terms: ['Cryptography', 'Hash function'],
  cols: ['Symmetric', 'Asymmetric', 'Hash'],
  rows: [['Keys', 'One shared secret key', 'A public and a private key pair', 'No key'], ['Reversible', 'Yes, with the key', 'Yes, with the matching key', 'No: one-way'], ['Used for', 'Bulk data encryption', 'Key exchange and digital signatures', 'Integrity checks'], ['Keys for 5 users', '10 shared keys, one per pair', '5 key pairs', 'Not applicable']],
  key: 'Use asymmetric methods to agree on a key, symmetric methods to move the data, and hashes to prove it was not changed.',
  ex: 'n users who each need a private channel to every other user need n(n − 1)/2 symmetric keys, so 5 users need 10.'
}, {
  id: 'cf-tcp',
  s: 'D',
  title: 'TCP and UDP',
  terms: ['TCP', 'UDP', 'Handshake (three-way)'],
  cols: ['TCP', 'UDP'],
  rows: [['Connection', 'Connection-oriented (three-way handshake)', 'Connectionless'], ['Reliability', 'Acknowledgements and retransmission', 'None'], ['Order', 'Delivered in order', 'No ordering'], ['Header', 'At least 20 bytes', '8 bytes'], ['Used by', 'Web, e-mail, file transfer', 'DNS queries, voice, streaming']],
  key: 'TCP trades speed for certainty; UDP trades certainty for speed.',
  ex: 'A late voice packet is useless, so voice often runs over UDP and accepts the loss instead of waiting for a retransmission.'
}, {
  id: 'cf-sample',
  s: 'M',
  title: 'Sampling rate, Nyquist rate and Nyquist frequency',
  terms: ['Sampling', 'Nyquist rate', 'Aliasing'],
  cols: ['Sampling rate f_{s}', 'Nyquist rate', 'Nyquist frequency'],
  rows: [['Definition', 'How often the converter takes a sample', 'The minimum sampling rate for the signal: 2f_{max}', 'The highest frequency a given f_{s} can represent: f_{s}/2'], ['Belongs to', 'The system you build', 'The signal', 'The sampler'], ['Telephone voice (4 kHz channel)', '8000 samples per second', '8 kHz', '4 kHz'], ['If it is violated', 'f_{s} below the Nyquist rate: aliasing', 'Not applicable: it is a property of the signal, not a limit', 'Signals above it fold back into the band']],
  key: 'Choose f_{s} at or above the Nyquist rate of the signal, and filter out anything above f_{s}/2 before you sample.',
  ex: 'A 6 kHz sampler cannot represent a 4 kHz tone: it folds back and appears as a 2 kHz tone.'
}, {
  id: 'cf-sel',
  s: 'P',
  title: 'Selectivity and sensitivity',
  terms: ['Selectivity', 'Sensitivity'],
  cols: ['Selectivity', 'Sensitivity'],
  rows: [['Ability to', 'Separate the wanted signal from signals at nearby frequencies', 'Detect the weakest usable signal'], ['Set mostly by', 'IF filter bandwidth and Q', 'Noise figure and gain'], ['Measured as', 'Bandwidth, shape factor or rejection in dB', 'Minimum input level (dBm) for a stated output SNR or SINAD']],
  key: 'Selectivity is about interference; sensitivity is about noise.',
  ex: 'A narrower IF filter improves selectivity. A lower-noise first stage improves sensitivity.'
}, {
  id: 'cf-pdu',
  s: 'D',
  title: 'Segment, packet and frame',
  terms: ['Segment', 'Packet', 'Frame', 'Encapsulation'],
  cols: ['Segment', 'Packet', 'Frame'],
  rows: [['Layer', 'Transport (4)', 'Network (3)', 'Data link (2)'], ['Addressed by', 'Port numbers', 'IP addresses', 'MAC addresses'], ['Carried inside', 'A packet', 'A frame', 'A physical signal (bits)']],
  key: 'Each layer wraps the data from the layer above in its own header; the names track the layers.',
  ex: 'A web page request leaves the application as data, gains a TCP header (segment), an IP header (packet) and an Ethernet header and trailer (frame).'
}, {
  id: 'cf-thr',
  s: 'D',
  title: 'Bandwidth and throughput of a link',
  terms: ['Throughput', 'Bandwidth'],
  cols: ['Bandwidth (capacity)', 'Throughput'],
  rows: [['Definition', 'The most the link can carry', 'The rate actually achieved'], ['Affected by', 'The link technology', 'Congestion, errors, protocol overhead and delay'], ['Example', 'A 100 Mb/s Ethernet link', 'Always below 100 Mb/s, because headers and gaps use part of it']],
  key: 'Bandwidth is the size of the pipe; throughput is how much actually flows through it.',
  ex: 'A TCP stream over 100 Mb/s Ethernet with 1500-byte frames: 1460 bytes of the 1538 bytes on the wire (frame, preamble and gap) are user data, so throughput peaks at 1460/1538 × 100 = 94.9 Mb/s.'
}];
export var CF_Q = [{
  p: 'cf-db',
  q: 'An amplifier input is at −20 dBm and the gain is 30 dB. What is the output level?',
  o: ['10 dBm', '10 dB', '−50 dBm', '10 dBW'],
  a: 0,
  why: 'A level plus a gain is a level in the same reference: −20 + 30 = +10 dBm.'
}, {
  p: 'cf-db',
  q: 'A transmitter delivers 5 W. Which expression is correct?',
  o: ['37 dBm, which is 7 dBW', '7 dBm, which is 37 dBW', '37 dB, a ratio', '7 dBW, which is −23 dBm'],
  a: 0,
  why: '10 log(5 W / 1 mW) = 37 dBm. 10 log(5 W / 1 W) = 7 dBW, and dBm = dBW + 30.'
}, {
  p: 'cf-rate',
  q: 'A modem sends 4800 b/s with 4 bits in each symbol. What is the symbol rate?',
  o: ['1200 baud', '4800 baud', '19 200 baud', '2400 baud'],
  a: 0,
  why: 'baud = f_{b}/N = 4800/4 = 1200 symbols per second.'
}, {
  p: 'cf-rate',
  q: 'Which change reduces the bandwidth needed for the same bit rate?',
  o: ['More bits per symbol (a higher-order PSK or QAM)', 'A higher baud rate', 'Fewer bits per symbol', 'A wider channel filter'],
  a: 0,
  why: 'Bandwidth follows the baud rate, and baud = f_{b}/N, so a larger N lowers the baud rate and the bandwidth.'
}, {
  p: 'cf-index',
  q: 'Which index can exceed 1 with no ill effect?',
  o: ['FM modulation index', 'AM modulation index', 'Neither', 'Both'],
  a: 0,
  why: 'An AM index above 1 is overmodulation and distorts the envelope. The FM index is a deviation ratio and can be any size.'
}, {
  p: 'cf-index',
  q: 'The message frequency in an FM system doubles and the peak deviation stays the same. What happens to the modulation index?',
  o: ['It halves', 'It doubles', 'It stays the same', 'It becomes 1'],
  a: 0,
  why: 'm_{f} = δ/f_{m}, so doubling f_{m} halves the index.'
}, {
  p: 'cf-noise',
  q: 'A receiver has NF = 3 dB. What is the noise factor F?',
  o: ['About 2', 'About 3', 'About 0.5', 'About 290'],
  a: 0,
  why: 'F = 10^{NF/10} = 10^{0.3} = 1.995, or about 2. The figure in dB is not the ratio.'
}, {
  p: 'cf-noise',
  q: 'In a Friis cascade calculation, you are given NF in dB for each stage. What must you do first?',
  o: ['Convert each NF to a ratio (F)', 'Add the NF values directly', 'Multiply the NF values', 'Convert each NF to a voltage'],
  a: 0,
  why: 'The Friis formula works with ratios (or kelvins). Decibels do not combine in that formula.'
}, {
  p: 'cf-snr',
  q: 'You want to compare the noise performance of BPSK and 16-QAM on a fair basis. Which quantity should you use?',
  o: ['Eb/N0', 'SNR in the receiver bandwidth', 'Return loss', 'Noise figure'],
  a: 0,
  why: 'Eb/N0 is independent of bandwidth and bit rate, so it puts different schemes on the same footing.'
}, {
  p: 'cf-snr',
  q: 'SNR = 13 dB, B = 3 kHz and f_{b} = 6 kb/s. What is Eb/N0 in dB?',
  o: ['10 dB', '13 dB', '16 dB', '7 dB'],
  a: 0,
  why: 'Eb/N0 = SNR × B/f_{b} = 20 × 0.5 = 10, which is 10 dB. (13 dB − 3 dB.)'
}, {
  p: 'cf-gain',
  q: 'An antenna has directivity 13 dBi and 80 % efficiency. What is the gain?',
  o: ['About 12 dBi', 'About 13 dBi', 'About 14 dBi', 'About 10.4 dBi'],
  a: 0,
  why: 'G = ηD. 80 % is −0.97 dB, so the gain is about 12 dBi. The 10.4 figure wrongly multiplies a dB value by 0.8.'
}, {
  p: 'cf-gain',
  q: 'Which statement is true of an antenna with no losses?',
  o: ['Gain equals directivity', 'Gain is zero', 'Gain is less than directivity', 'Directivity is 1'],
  a: 0,
  why: 'Gain is directivity times efficiency; with η = 1 they are equal.'
}, {
  p: 'cf-swr',
  q: 'The line is perfectly matched. Which set of values is correct?',
  o: ['|Γ| = 0, VSWR = 1, return loss = ∞ dB', '|Γ| = 1, VSWR = 1, return loss = 0 dB', '|Γ| = 0, VSWR = ∞, return loss = 0 dB', '|Γ| = 0, VSWR = 0, return loss = 0 dB'],
  a: 0,
  why: 'A perfect match reflects nothing: Γ = 0, which gives VSWR = 1 and an infinite return loss.'
}, {
  p: 'cf-swr',
  q: 'Which measurement says how far below the forward wave the reflected wave is?',
  o: ['Return loss', 'Mismatch loss', 'VSWR', 'Velocity factor'],
  a: 0,
  why: 'Return loss = −20 log|Γ|. Mismatch loss is the power lost to the reflection, a different quantity.'
}, {
  p: 'cf-vel',
  q: 'In a waveguide the phase velocity is greater than c. Does the signal travel faster than light?',
  o: ['No. The information travels at the group velocity, which is below c', 'Yes, because information moves at the phase velocity', 'Yes, but only above cutoff', 'No, because phase velocity is always below c'],
  a: 0,
  why: 'v_{p} v_{g} = c². The energy and the signal envelope move at v_{g}, which is below c.'
}, {
  p: 'cf-hf',
  q: 'Which frequency is the highest that is reflected from a vertical shot into the ionosphere?',
  o: ['The critical frequency', 'The MUF', 'The OWF', 'The plasma frequency of the E layer only'],
  a: 0,
  why: 'The critical frequency is defined for vertical incidence. The MUF is for a slanted path.'
}, {
  p: 'cf-hf',
  q: 'The MUF for a path is 30 MHz. Which frequency is the best choice for a dependable link?',
  o: ['About 25 MHz', '30 MHz', '35 MHz', '10 MHz'],
  a: 0,
  why: 'The optimum working frequency is about 85 % of the MUF, which leaves a margin for ionospheric changes.'
}, {
  p: 'cf-superhet',
  q: 'Why can the IF filter not remove the image frequency?',
  o: ['The image has already been converted to the IF by the mixer', 'The image is below the IF', 'The IF filter is too wide', 'The image is a harmonic of the carrier'],
  a: 0,
  why: 'Both the wanted signal and the image mix to the same IF. The image must be rejected before the mixer.'
}, {
  p: 'cf-superhet',
  q: 'A receiver is tuned to 600 kHz with a 455 kHz IF and a high-side LO. What is the image frequency?',
  o: ['1510 kHz', '1055 kHz', '145 kHz', '1065 kHz'],
  a: 0,
  why: 'f_{image} = f_{RF} + 2 × IF = 600 + 910 = 1510 kHz.'
}, {
  p: 'cf-mux',
  q: 'Which technique gives each user the whole channel for a short slot in turn?',
  o: ['TDM', 'FDM', 'Both', 'Neither'],
  a: 0,
  why: 'TDM divides the channel by time. FDM gives each user a band all the time.'
}, {
  p: 'cf-mux',
  q: 'Which technique is the optical version of frequency-division multiplexing?',
  o: ['WDM', 'TDM', 'CDMA', 'Statistical multiplexing'],
  a: 0,
  why: 'WDM separates channels by wavelength, which is the same idea as separating them by frequency.'
}, {
  p: 'cf-err',
  q: 'A receiver finds a single-bit error and fixes it without asking for a retransmission. Which code was used?',
  o: ['Hamming code', 'Parity bit', 'CRC', 'Checksum'],
  a: 0,
  why: 'Parity, CRC and checksums only detect errors. A Hamming code locates the bad bit.'
}, {
  p: 'cf-err',
  q: 'Two bits in a block are flipped. Which check cannot detect this?',
  o: ['A single even-parity bit', 'A CRC', 'A well-chosen checksum', 'A Hamming code'],
  a: 0,
  why: 'Parity only catches an odd number of bit errors, and two flips cancel each other out.'
}, {
  p: 'cf-lan',
  q: 'Which device forwards frames using the destination MAC address?',
  o: ['Switch', 'Hub', 'Router', 'Repeater'],
  a: 0,
  why: 'A switch learns MAC addresses. A hub repeats to all ports and a router uses IP addresses.'
}, {
  p: 'cf-lan',
  q: 'Eight PCs are connected to an 8-port switch. How many collision domains are there?',
  o: ['8', '1', '2', '16'],
  a: 0,
  why: 'Each switch port is its own collision domain. On a hub there would be one.'
}, {
  p: 'cf-duplex',
  q: 'Which type of operation is a push-to-talk radio?',
  o: ['Half-duplex', 'Simplex', 'Full-duplex', 'Multiplex'],
  a: 0,
  why: 'Both sides can send, but only one at a time.'
}, {
  p: 'cf-crypto',
  q: 'Which method is best for encrypting a large file once the two parties share a key?',
  o: ['Symmetric encryption', 'Asymmetric encryption', 'A hash function', 'A digital signature'],
  a: 0,
  why: 'Symmetric ciphers are fast. Asymmetric methods are used to agree on the key.'
}, {
  p: 'cf-crypto',
  q: 'Ten users must each be able to communicate privately with every other user using symmetric keys. How many keys are needed?',
  o: ['45', '10', '90', '20'],
  a: 0,
  why: 'n(n − 1)/2 = 10 × 9 / 2 = 45.'
}, {
  p: 'cf-tcp',
  q: 'Which protocol is the better fit for a live voice call that must keep to its timing?',
  o: ['UDP', 'TCP', 'Both are equally suitable', 'Neither can carry voice'],
  a: 0,
  why: 'A late packet is useless, so voice accepts a lost packet instead of waiting for a retransmission.'
}, {
  p: 'cf-sample',
  q: 'A signal with a highest frequency of 5 kHz is sampled at 8 kHz. What is the problem?',
  o: ['Aliasing, because 8 kHz is below the Nyquist rate of 10 kHz', 'None: 8 kHz is above 5 kHz', 'The sampler is above its Nyquist rate', 'The signal must be at least 8 kHz'],
  a: 0,
  why: 'The Nyquist rate is 2 × 5 = 10 kHz. At 8 kHz the sampler can represent only up to 4 kHz.'
}, {
  p: 'cf-sample',
  q: 'A sampler runs at 12 kHz. What is its Nyquist frequency?',
  o: ['6 kHz', '12 kHz', '24 kHz', '3 kHz'],
  a: 0,
  why: 'The Nyquist frequency is f_{s}/2 = 6 kHz, the highest frequency the sampler can represent.'
}, {
  p: 'cf-sel',
  q: 'A strong station next to the wanted one is breaking through. Which receiver property needs improving?',
  o: ['Selectivity', 'Sensitivity', 'Noise figure', 'Gain'],
  a: 0,
  why: 'Selectivity separates the wanted signal from nearby ones. Sensitivity is about the weakest usable signal.'
}, {
  p: 'cf-sel',
  q: 'A receiver cannot hear weak stations even when no strong ones are nearby. What should be improved?',
  o: ['Sensitivity (a lower noise figure and more gain)', 'Selectivity (a narrower filter)', 'The image rejection', 'The IF frequency'],
  a: 0,
  why: 'Weak-signal performance is set by noise and gain.'
}, {
  p: 'cf-pdu',
  q: 'Which unit of data carries IP addresses as its main address?',
  o: ['Packet', 'Segment', 'Frame', 'Bit'],
  a: 0,
  why: 'The packet is the network-layer unit. A segment uses ports and a frame uses MAC addresses.'
}, {
  p: 'cf-pdu',
  q: 'In which unit does the MAC address appear?',
  o: ['Frame', 'Packet', 'Segment', 'Datagram payload'],
  a: 0,
  why: 'The frame is the data-link unit, carrying the MAC addresses and the trailer.'
}, {
  p: 'cf-thr',
  q: 'A 100 Mb/s Ethernet link is used for a file transfer that measures 90 Mb/s. What does 90 Mb/s represent?',
  o: ['Throughput', 'Bandwidth', 'Baud rate', 'Channel capacity'],
  a: 0,
  why: 'It is the rate actually achieved. The 100 Mb/s is the link capacity.'
}];
export var _gwords = function _gwords(s) {
  return new Set((s || '').toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').split(/\s+/).filter(function (w) {
    return w.length > 3;
  }));
};
export var _gmask = function _gmask(e) {
  var base = e.t.replace(/\s*\([^)]*\)\s*/g, ' ').trim(),
    m = e.t.match(/\(([^)]+)\)/),
    acr = m ? m[1] : '';
  var d = e.d;
  [base, acr].filter(function (x) {
    return x && x.length > 1;
  }).forEach(function (x) {
    d = d.replace(new RegExp(x.replace(/[.*+?^${}()|[\]\\\/]/g, '\\$&'), 'gi'), '____');
  });
  return d;
};
DEP.gdrill = function (sub, n, seed) {
  var R = DEP.rng(seed >>> 0),
    pool = GL.filter(function (e) {
      return (sub === 'ALL' || e.s === sub) && e.d.length > 40;
    });
  var idx = pool.map(function (_, i) {
    return i;
  });
  for (var i = idx.length - 1; i > 0; i--) {
    var j = Math.floor(R() * (i + 1));
    var _ref83 = [idx[j], idx[i]];
    idx[i] = _ref83[0];
    idx[j] = _ref83[1];
  }
  var out = [];
  var _iterator = _createForOfIteratorHelper(idx),
    _step;
  try {
    var _loop4 = function _loop4() {
        var i = _step.value;
        if (out.length >= n) return 0;
        var e = pool[i],
          stem = _gmask(e),
          blanks = (stem.match(/____/g) || []).length;
        if (blanks > 2) return 1;
        var w0 = _gwords(e.d);
        var cands = GL.filter(function (x) {
          return x.t !== e.t && x.s === e.s && !e.see.includes(x.t) && !x.see.includes(e.t);
        }).map(function (x) {
          var w = _gwords(x.d);
          var c = 0;
          w.forEach(function (k) {
            if (w0.has(k)) c++;
          });
          return {
            x: x,
            ov: c / Math.max(1, Math.min(w.size, w0.size)),
            r: R()
          };
        }).filter(function (c) {
          return c.ov < 0.2;
        }).sort(function (a, b) {
          return a.r - b.r;
        }).slice(0, 3).map(function (c) {
          return c.x.t;
        });
        if (cands.length < 3) return 1;
        var opts = [e.t].concat(_toConsumableArray(cands));
        for (var k = opts.length - 1; k > 0; k--) {
          var _j4 = Math.floor(R() * (k + 1));
          var _ref84 = [opts[_j4], opts[k]];
          opts[k] = _ref84[0];
          opts[_j4] = _ref84[1];
        }
        out.push({
          kind: 'def',
          t: e.t,
          s: e.s,
          stem: stem,
          f: e.f,
          o: opts,
          a: opts.indexOf(e.t),
          why: e.t + (e.f ? '. ' + e.f : '')
        });
      },
      _ret3;
    for (_iterator.s(); !(_step = _iterator.n()).done;) {
      _ret3 = _loop4();
      if (_ret3 === 0) break;
      if (_ret3 === 1) continue;
    }
  } catch (err) {
    _iterator.e(err);
  } finally {
    _iterator.f();
  }
  return out;
};
DEP.cfdrill = function (n, seed) {
  var R = DEP.rng(seed >>> 0),
    a = [].concat(CF_Q);
  for (var i = a.length - 1; i > 0; i--) {
    var j = Math.floor(R() * (i + 1));
    var _ref85 = [a[j], a[i]];
    a[i] = _ref85[0];
    a[j] = _ref85[1];
  }
  return a.slice(0, n).map(function (q) {
    var o = q.o.map(function (t, i) {
      return {
        t: t,
        c: i === q.a
      };
    });
    for (var k = o.length - 1; k > 0; k--) {
      var _j5 = Math.floor(R() * (k + 1));
      var _ref86 = [o[_j5], o[k]];
      o[k] = _ref86[0];
      o[_j5] = _ref86[1];
    }
    return {
      kind: 'cf',
      p: q.p,
      stem: q.q,
      o: o.map(function (x) {
        return x.t;
      }),
      a: o.findIndex(function (x) {
        return x.c;
      }),
      why: q.why
    };
  });
};
