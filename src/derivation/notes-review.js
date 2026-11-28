// Notes-review items (true/false and formula questions) and their registration with the practice tables
// Recovered from CommsLab v34 (main script lines 56832-57678).
import { DV, DVD, DVP, dvPlain } from './derivation-data.js';
import { DG, DGP } from '../digital/digital-lab.js';
import { smMake, smOK, smTypes } from '../tools/smith-chart.js';
import { AU } from '../review/content-review.js';
import { rvClip } from '../review/review-store.js';
import '../specialty/more-practice.js'; // load order: specialty/more-practice.js must be evaluated first
import '../bench/bench-data.js'; // load order: bench/bench-data.js must be evaluated first
import { DEP } from '../practice/problem-data.js';

export var NR = {};
NR.RE = /^N:(sm|dg|dv):([a-z0-9]+)(?::([a-z0-9]+))?$/;
NR.seeded = function (seed, fn) {
  var R = DG.rng(seed >>> 0 || 1),
    old = Math.random;
  Math.random = R;
  try {
    return fn();
  } finally {
    Math.random = old;
  }
};
NR.fmt = function (s) {
  return String(s).replace(/([A-Za-zΓ])_([A-Za-z]{1,5})(?![A-Za-z{])/g, '$1_{$2}');
};
NR.keys = function () {
  if (NR._k) return NR._k;
  var k = [];
  smTypes.forEach(function (t) {
    return k.push('N:sm:' + t[0]);
  });
  DGP.TYPES.forEach(function (t) {
    return k.push('N:dg:' + t[0]);
  });
  DVD.forEach(function (d) {
    return (DVP.VARIANTS[d.id] || []).forEach(function (v) {
      return k.push('N:dv:' + d.id + ':' + v);
    });
  });
  return NR._k = k;
};
NR.valid = function (key) {
  var m = NR.RE.exec(key);
  if (!m) return false;
  if (m[1] === 'sm') return smTypes.some(function (t) {
    return t[0] === m[2];
  }) && !m[3];
  if (m[1] === 'dg') return DGP.TYPES.some(function (t) {
    return t[0] === m[2];
  }) && !m[3];
  return !!DVP.VARIANTS[m[2]] && DVP.VARIANTS[m[2]].indexOf(m[3]) >= 0;
};
NR.raw = function (key, seed) {
  if (!NR.valid(key)) return null;
  var m = NR.RE.exec(key),
    s = seed >>> 0 || 1;
  if (m[1] === 'sm') return NR.seeded(s, function () {
    return smMake(m[2]);
  });
  if (m[1] === 'dg') return DGP.make(m[2], DG.rng(s));
  return DVP.make(m[2], m[3], DG.rng(s));
};
NR.note = function (f) {
  if (f.kind === 'str') return 'Type the exact string. Spaces and capital letters do not matter.';
  if (f.log) return 'Accepted within about ' + Math.round((Math.pow(10, f.abs) - 1) * 100) + ' % of the exact value, checked on a log scale. Type it as 1.2e-4 or 1.2 x 10^-4.';
  var r = f.rel ? Math.round(f.rel * 1000) / 10 + ' %' : '',
    a = f.abs ? '±' + f.abs + (f.ang ? '°' : f.unit ? ' ' + f.unit : '') : '';
  return 'Accepted within ' + (r && a ? 'the larger of ' + r + ' and ' + a : r || a || 'a very small margin') + '.';
};
NR.make = function (key, seed) {
  var P = NR.raw(key, seed);
  if (!P || !Array.isArray(P.fields) || !P.fields.length || !P.text) return null;
  var m = NR.RE.exec(key),
    R = DG.rng(Math.imul(seed >>> 0 || 1, 2654435761) >>> 0 || 7),
    f = P.fields[Math.floor(R() * P.fields.length)];
  if (!f || f.kind !== 'str' && !(typeof f.ans === 'number' && isFinite(f.ans))) return null;
  var w = (P.steps || []).map(NR.fmt);
  if (w.some(function (x) {
    return /undefined|NaN|Infinity/.test(x);
  })) return null;
  var chk = m[1] === 'sm' ? function (raw) {
    var v = DEP.parse(String(raw).replace(',', '.'));
    if (v === null) return {
      ok: false,
      bad: true
    };
    var o = smOK(f, v);
    return {
      ok: o === true,
      bad: o === null
    };
  } : function (raw) {
    var o = DGP.check(f, raw == null ? '' : raw);
    return {
      ok: o === true,
      bad: o === null
    };
  };
  var lab = NR.fmt(f.label),
    words = NR.fmt(P.text) + (P.fields.length > 1 ? ' Give: ' + lab + (f.unit ? ' (' + f.unit + ')' : '') + '.' : '');
  var d = NR.describe(key);
  return {
    fid: key,
    name: d ? d.name : key,
    topic: d ? d.where : '',
    s: 'N',
    seed: seed,
    nr: true,
    given: [],
    words: words,
    worded: true,
    w: w,
    chk: chk,
    target: {
      idx: 0,
      label: lab,
      unit: f.unit || '',
      ans: f.ans,
      kind: f.kind === 'str' ? 'str' : 'num',
      exact: false,
      tol: f.log ? 0 : Math.max(f.abs || 0, (f.rel || 0) * Math.abs(f.ans || 0)),
      note: NR.note(f)
    }
  };
};
NR._num = {};
NR.isNum = function (key) {
  if (key in NR._num) return NR._num[key];
  var ok = true;
  try {
    for (var s = 1; s <= 5 && ok; s++) {
      var P = NR.raw(key, s);
      if (!P || !P.fields.length || P.fields.some(function (f) {
        return f.kind === 'str' || !(typeof f.ans === 'number' && isFinite(f.ans));
      })) ok = false;
    }
  } catch (e) {
    ok = false;
  }
  return NR._num[key] = ok;
};
NR.VARIANT = {
  thermal: {
    dbm: 'noise power',
    bw: 'bandwidth'
  },
  ampower: {
    total: 'total power',
    carrier: 'carrier power',
    sideband: 'sideband power'
  },
  carson: {
    bw: 'bandwidth',
    dev: 'frequency deviation'
  },
  friisnf: {
    fwd: 'cascade, given order',
    rev: 'cascade, reversed'
  },
  bpskber: {
    ber: 'error probability',
    energy: 'Eb/N0 needed'
  },
  sqnr: {
    sqnr: 'SQNR',
    bits: 'bits needed'
  },
  friislink: {
    pr: 'received power'
  },
  vswr: {
    g2s: 'VSWR from Γ',
    s2g: 'Γ from VSWR',
    rl: 'return loss'
  },
  ebn0: {
    cn: 'Eb/N0 from C/N',
    n0: 'noise density'
  }
};
NR.describe = function (key) {
  if (key.indexOf('N:fm:') === 0) {
    var q = NR.FM.find(function (x) {
      return 'N:fm:' + x.id === key;
    });
    return q ? {
      name: rvClip(dvPlain(q.head), 110),
      src: 'Find the mistake',
      where: NR.SEC[q.sec].where + ' · find the mistake',
      tone: 'var(--amber)'
    } : null;
  }
  if (key.indexOf('N:do:') === 0) {
    var _m8 = NR.DORE.exec(key),
      _d8 = _m8 && DVD.find(function (x) {
        return x.id === _m8[1];
      });
    if (!_d8) return null;
    var kd = NR.DOKINDS.find(function (x) {
      return x[0] === _m8[2];
    });
    return {
      name: dvPlain(_d8.title) + ' · ' + kd[1],
      src: 'Derivation steps',
      where: 'Section 18 · order and reasons',
      tone: 'var(--amber)'
    };
  }
  if (key.indexOf('N:tf:') === 0) {
    var _q5 = NR.TF.find(function (x) {
      return 'N:tf:' + x.id === key;
    });
    return _q5 ? {
      name: rvClip(_q5.s, 110),
      src: 'True/false',
      where: NR.SEC[_q5.sec].where + ' · true or false',
      tone: 'var(--amber)'
    } : null;
  }
  if (!NR.valid(key)) return null;
  var m = NR.RE.exec(key);
  if (m[1] === 'sm') {
    var t = smTypes.find(function (x) {
      return x[0] === m[2];
    });
    return {
      name: 'Smith chart · ' + t[1],
      src: 'Smith chart',
      where: 'Section 15 · practice',
      tone: 'var(--cyan)'
    };
  }
  if (m[1] === 'dg') {
    var _t3 = DGP.TYPES.find(function (x) {
      return x[0] === m[2];
    });
    return {
      name: 'Digital comms · ' + _t3[1],
      src: 'Digital comms',
      where: 'Section 17 · practice',
      tone: 'var(--cyan)'
    };
  }
  var d = DVD.find(function (x) {
    return x.id === m[2];
  });
  if (!d) return null;
  return {
    name: dvPlain(d.title) + ' · ' + (NR.VARIANT[m[2]] && NR.VARIANT[m[2]][m[3]] || m[3]),
    src: 'Derivation',
    where: 'Section 18 · use the result',
    tone: 'var(--cyan)'
  };
};
NR.SEC = {
  sm: {
    where: 'Section 15',
    name: 'Smith chart'
  },
  dg: {
    where: 'Section 17',
    name: 'Digital communications'
  },
  dv: {
    where: 'Section 18',
    name: 'Derivations'
  }
};
NR.mcq = function (key, seed) {
  if (key.indexOf('N:fm:') === 0) return NR.fmMcq(key);
  if (key.indexOf('N:do:') === 0) return NR.doMcq(key, seed);
  var q = NR.TF.find(function (x) {
    return 'N:tf:' + x.id === key;
  });
  if (!q) return null;
  return {
    stem: q.s,
    o: ['True', 'False'],
    a: q.t ? 0 : 1,
    why: 'The statement is ' + (q.t ? 'true' : 'false') + '. ' + q.e,
    fmt: 'rx',
    lead: 'True or false?'
  };
};
NR.fmMcq = function (key) {
  var q = NR.FM.find(function (x) {
    return 'N:fm:' + x.id === key;
  });
  if (!q) return null;
  var stem = q.head + '\n' + q.steps.map(function (t, i) {
    return 'Step ' + (i + 1) + ': ' + t;
  }).join('\n') + '\nWhich step is the first one that is wrong?';
  return {
    stem: stem,
    o: q.steps.map(function (_, i) {
      return 'Step ' + (i + 1);
    }).concat(['There is no mistake']),
    a: q.bad >= 0 ? q.bad : q.steps.length,
    why: (q.bad >= 0 ? 'Step ' + (q.bad + 1) + ' is wrong. ' : 'There is no mistake. ') + q.e,
    fmt: 'rx',
    lead: 'Find the mistake.'
  };
};
NR.DOKINDS = [['nd', 'what a step needs'], ['rs', 'what justifies a step'], ['dc', 'which step is wrong']];
NR.DORE = /^N:do:([a-z0-9]+):(nd|rs|dc)$/;
NR.doMcq = function (key, seed) {
  var m = NR.DORE.exec(key);
  if (!m) return null;
  var d = DVD.find(function (x) {
    return x.id === m[1];
  });
  if (!d) return null;
  var R = DG.rng(Math.imul(seed >>> 0 || 1, 2654435761) >>> 0 || 7),
    pick = function pick(a) {
      return a[Math.floor(R() * a.length)];
    },
    S = d.steps,
    by = DV.byId(d);
  var txt = function txt(st) {
      return st.t + ' ' + st.f;
    },
    ttl = dvPlain(d.title);
  var anc = function anc(id, set) {
    by[id].needs.forEach(function (n) {
      if (!set.has(n)) {
        set.add(n);
        anc(n, set);
      }
    });
    return set;
  };
  var stem, correct, dis, why, lead;
  if (m[2] === 'nd') {
    var wrong = function wrong(st) {
      var a = anc(st.id, new Set());
      return S.filter(function (x) {
        return x.id !== st.id && !a.has(x.id);
      }).concat(d.decoys || []);
    };
    var cand = S.filter(function (st) {
      return st.needs.length > 0 && wrong(st).length >= 2;
    });
    if (!cand.length) return null;
    var st = pick(cand),
      need = by[pick(st.needs)];
    dis = DV.shuffle(wrong(st), R).slice(0, 3).map(txt);
    correct = txt(need);
    stem = 'In the derivation of “' + ttl + '”, this step uses a result found earlier:\n' + txt(st) + '\nWhich of these steps must already be in place before it?';
    why = 'This step builds on: ' + st.needs.map(function (n) {
      return txt(by[n]);
    }).join('  |  ') + '. ' + st.why;
    lead = 'Derivation.';
  } else if (m[2] === 'rs') {
    var _st = pick(S),
      other = [];
    S.forEach(function (x) {
      if (x.why !== _st.why && other.indexOf(x.why) < 0) other.push(x.why);
    });
    dis = DV.shuffle(other, R).slice(0, 3);
    correct = _st.why;
    stem = 'In the derivation of “' + ttl + '”, what justifies this step?\n' + txt(_st);
    why = 'The justification is: ' + _st.why;
    lead = 'Derivation.';
  } else {
    if (!(d.decoys || []).length) return null;
    var dc = pick(d.decoys);
    dis = DV.shuffle(S, R).slice(0, 3).map(txt);
    correct = txt(dc);
    stem = 'One of these steps, offered in the derivation of “' + ttl + '”, is wrong. Which one?';
    why = dc.why;
    lead = 'Derivation.';
  }
  if (dis.length < 2) return null;
  var opts = DV.shuffle([{
    x: correct,
    c: 1
  }].concat(dis.map(function (x) {
    return {
      x: x,
      c: 0
    };
  })), R);
  return {
    stem: stem,
    o: opts.map(function (v) {
      return v.x;
    }),
    a: opts.findIndex(function (v) {
      return v.c;
    }),
    why: why,
    fmt: 'rx',
    lead: lead
  };
};
NR.TF = [{
  id: 'sm1',
  sec: 'sm',
  t: true,
  s: 'The centre of the Smith chart is the matched point z = 1 + j0, where the reflection coefficient is zero.',
  e: 'Γ = (z − 1)/(z + 1), which is zero at z = 1. A load at the centre has VSWR 1.'
}, {
  id: 'sm2',
  sec: 'sm',
  t: true,
  s: 'On a lossless line, moving a quarter wavelength turns the point on the chart half a revolution about the centre.',
  e: 'One full turn of the chart is half a wavelength of line, so a quarter wavelength is half a turn.'
}, {
  id: 'sm3',
  sec: 'sm',
  t: false,
  s: 'Moving toward the generator turns the point anticlockwise on the Smith chart.',
  e: 'Toward the generator is clockwise. Toward the load is anticlockwise.'
}, {
  id: 'sm4',
  sec: 'sm',
  t: true,
  s: 'A quarter-wave length of lossless line turns a normalised load impedance z into its reciprocal 1/z.',
  e: 'At d = λ/4 the input impedance is Z₀²/Z_L, so in normalised form z_in = 1/z_L. This is why the same chart is used for admittance.'
}, {
  id: 'sm5',
  sec: 'sm',
  t: false,
  s: 'A load at the centre of the Smith chart has an infinite VSWR.',
  e: 'The centre is the matched load, with VSWR = 1. The VSWR is infinite on the outer edge.'
}, {
  id: 'sm6',
  sec: 'sm',
  t: true,
  s: 'A load on the outer edge of the Smith chart (|Γ| = 1) absorbs no real power.',
  e: 'With |Γ| = 1 all the incident power is reflected, so the load is purely reactive, or a short or open circuit.'
}, {
  id: 'sm7',
  sec: 'sm',
  t: false,
  s: 'The right-hand end of the horizontal axis of the Smith chart is a short circuit.',
  e: 'The right-hand end (z = ∞) is the open circuit. The left-hand end (z = 0) is the short circuit.'
}, {
  id: 'sm8',
  sec: 'sm',
  t: true,
  s: 'On a lossless line, moving along the line does not change the VSWR.',
  e: 'The point travels around a circle about the centre of the chart. |Γ| is the radius of that circle and VSWR = (1 + |Γ|)/(1 − |Γ|), so both stay constant.'
}, {
  id: 'sm9',
  sec: 'sm',
  t: true,
  s: 'A shunt stub changes the susceptance at the point where it is connected but not the conductance.',
  e: 'A shunt element adds its admittance to the line admittance, and a lossless stub has only susceptance.'
}, {
  id: 'sm10',
  sec: 'sm',
  t: true,
  s: 'In single-stub matching the stub is placed where the line’s normalised conductance is 1, so the stub only has to cancel the leftover susceptance.',
  e: 'At g = 1 the admittance is 1 + jb. The stub supplies −jb, leaving y = 1, a match.'
}, {
  id: 'sm11',
  sec: 'sm',
  t: true,
  s: 'A load with a VSWR of 2 has a reflection coefficient of magnitude 1/3.',
  e: '|Γ| = (VSWR − 1)/(VSWR + 1) = (2 − 1)/(2 + 1) = 1/3.'
}, {
  id: 'sm12',
  sec: 'sm',
  t: false,
  s: 'A load with a reflection coefficient of magnitude 0.5 has a VSWR of 2.',
  e: 'VSWR = (1 + 0.5)/(1 − 0.5) = 3, not 2. A VSWR of 2 goes with |Γ| = 1/3.'
}, {
  id: 'dg1',
  sec: 'dg',
  t: true,
  s: 'For the same Eb/N0, coherent BPSK has a lower bit-error probability than coherent binary FSK.',
  e: 'BPSK has P_{b} = Q(√(2γ)) and coherent FSK has Q(√γ). BPSK needs about 3 dB less Eb/N0 for the same error rate.'
}, {
  id: 'dg2',
  sec: 'dg',
  t: false,
  s: 'DPSK needs the receiver to recover a coherent carrier.',
  e: 'DPSK compares the phase of one symbol with the one before it, so it needs no carrier-phase reference. That is why it is simpler than coherent BPSK, at a small cost in error rate.'
}, {
  id: 'dg3',
  sec: 'dg',
  t: true,
  s: 'The smallest bandwidth that can carry baseband symbols at Rs symbols per second with no intersymbol interference is Rs/2.',
  e: 'This is the Nyquist bandwidth. A raised-cosine filter widens it to (1 + α)Rs/2.'
}, {
  id: 'dg4',
  sec: 'dg',
  t: false,
  s: 'A raised-cosine filter with a roll-off of α = 0 occupies a bandwidth of Rs.',
  e: 'B = (1 + α)Rs/2 = Rs/2 when α = 0. A roll-off of α = 1 gives B = Rs.'
}, {
  id: 'dg5',
  sec: 'dg',
  t: true,
  s: 'Increasing the roll-off factor of a raised-cosine filter widens the bandwidth the signal occupies.',
  e: 'B = (1 + α)Rs/2 grows with α. A larger roll-off in exchange makes the eye less sensitive to timing error.'
}, {
  id: 'dg6',
  sec: 'dg',
  t: true,
  s: 'Each extra bit per sample in a uniform PCM quantiser improves the signal-to-quantisation-noise ratio by about 6 dB.',
  e: 'SQNR ≈ 6.02n + 1.76 dB for a full-scale sine wave, so each added bit adds 6.02 dB.'
}, {
  id: 'dg7',
  sec: 'dg',
  t: true,
  s: 'A bipolar (AMI) line code has no DC component, because the marks alternate in polarity.',
  e: 'Successive marks alternate between + and −, so the average level is zero.'
}, {
  id: 'dg8',
  sec: 'dg',
  t: false,
  s: 'A long run of zeros is no problem for receiver timing recovery in plain AMI coding.',
  e: 'Zeros send no pulses, so a long run gives the receiver nothing to lock to. HDB3 and B8ZS exist to break up such runs.'
}, {
  id: 'dg9',
  sec: 'dg',
  t: true,
  s: 'HDB3 stops runs of zeros from exceeding three by replacing four zeros with a pattern that contains a deliberate violation.',
  e: 'Four zeros become 000V or B00V, where V repeats the polarity of the previous mark. The receiver recognises the violation and restores the zeros.'
}, {
  id: 'dg10',
  sec: 'dg',
  t: true,
  s: 'A Hamming (7,4) code can correct any single-bit error in a received codeword.',
  e: 'Its minimum distance is 3, so one error can be located by the syndrome and flipped back.'
}, {
  id: 'dg11',
  sec: 'dg',
  t: false,
  s: 'A Hamming (7,4) code can correct any two-bit error.',
  e: 'With minimum distance 3 it can correct one error or detect two, but not correct two.'
}, {
  id: 'dg12',
  sec: 'dg',
  t: true,
  s: 'Eb/N0 equals the carrier-to-noise ratio multiplied by the ratio of noise bandwidth to bit rate.',
  e: 'Eb/N0 = (C/N)(B/fb). In decibels the bandwidth-to-bit-rate ratio is added to C/N.'
}, {
  id: 'dg13',
  sec: 'dg',
  t: false,
  s: 'Manchester coding needs about half the bandwidth of NRZ coding at the same bit rate.',
  e: 'Manchester has a transition in every bit, so its main lobe is about twice as wide as NRZ. What it gains is a clock and no DC term.'
}, {
  id: 'dv1',
  sec: 'dv',
  t: true,
  s: 'Thermal noise power in a bandwidth B at temperature T is kTB.',
  e: 'This is the available noise power from a resistor, with Boltzmann’s constant k = 1.38 × 10⁻²³ J/K.'
}, {
  id: 'dv2',
  sec: 'dv',
  t: false,
  s: 'The available thermal noise power from a resistor depends on the value of the resistance.',
  e: 'The available power kTB depends only on temperature and bandwidth. The resistance sets the noise voltage, not the available power.'
}, {
  id: 'dv3',
  sec: 'dv',
  t: false,
  s: 'At a modulation index of 1, the two sidebands of single-tone AM carry two-thirds of the total power.',
  e: 'P_{t} = P_{c}(1 + m²/2) = 1.5 P_{c}, and the sidebands carry m²P_{c}/2 = 0.5 P_{c}. That is one third of the total.'
}, {
  id: 'dv4',
  sec: 'dv',
  t: true,
  s: 'In the Friis formula for a cascade, the gain of the first stage reduces the noise contribution of every later stage.',
  e: 'F = F₁ + (F₂ − 1)/G₁ + (F₃ − 1)/(G₁G₂). The noise added later is divided by the gain ahead of it.'
}, {
  id: 'dv5',
  sec: 'dv',
  t: true,
  s: 'The formula SQNR ≈ 6.02n + 1.76 dB assumes a full-scale sine wave and uniform quantising.',
  e: 'The 1.76 dB comes from the sine wave’s power relative to the quantising noise power Δ²/12. Other inputs give a different constant.'
}, {
  id: 'dv6',
  sec: 'dv',
  t: false,
  s: 'In free space the received power falls off as 1/d, where d is the distance.',
  e: 'The power falls as 1/d². Doubling the distance cuts the power to a quarter, which is a 6 dB loss.'
}, {
  id: 'dv7',
  sec: 'dv',
  t: true,
  s: 'Doubling the distance in free space lowers the received power by about 6 dB.',
  e: 'The loss changes by 20 log₁₀ 2 = 6.02 dB.'
}, {
  id: 'dv8',
  sec: 'dv',
  t: true,
  s: 'VSWR = (1 + |Γ|)/(1 − |Γ|).',
  e: 'This follows from the ratio of the maximum to the minimum of the standing wave voltage.'
}, {
  id: 'dv9',
  sec: 'dv',
  t: false,
  s: 'A VSWR of 1 means all the incident power is reflected.',
  e: 'VSWR = 1 means |Γ| = 0, a perfect match with no reflection. The VSWR is infinite when all the power is reflected.'
}, {
  id: 'dv10',
  sec: 'dv',
  t: true,
  s: 'The return loss in decibels is −20 log₁₀|Γ|.',
  e: 'A smaller reflection gives a larger return loss. |Γ| = 0.1 gives 20 dB.'
}, {
  id: 'dv11',
  sec: 'dv',
  t: true,
  s: 'Carson’s rule estimates the FM bandwidth as 2(Δf + f_{m}), and it is a rule of thumb rather than an exact result.',
  e: 'It captures most of the power of the sideband pairs that matter. The exact occupied bandwidth depends on how much power you are willing to leave out.'
}];
NR.FM = [{
  id: 'sm1',
  sec: 'sm',
  head: 'A load has a normalised impedance z = 2 + j0. A student finds its VSWR.',
  steps: ['Γ = (z − 1)/(z + 1) = (2 − 1)/(2 + 1) = 1/3', '|Γ| = 1/3', 'VSWR = (1 + |Γ|)/(1 − |Γ|) = (4/3)/(2/3)', 'VSWR = 1/2'],
  bad: 3,
  e: '(4/3)/(2/3) = 2, so VSWR = 2. A VSWR can never be below 1.'
}, {
  id: 'sm2',
  sec: 'sm',
  head: 'A 100 Ω load is to be matched to a 50 Ω line with a quarter-wave section of line.',
  steps: ['Z_{T} = √(Z_{0}Z_{L}) = √(50 × 100)', '= √5000', '= 70.7 Ω', 'The section is half a wavelength long'],
  bad: 3,
  e: 'The section is a quarter of a wavelength long, λ/4. That length turns the load Z_{L} into Z_{T}²/Z_{L}, which is what makes the match.'
}, {
  id: 'sm3',
  sec: 'sm',
  head: 'A student finds the normalised admittance of the load z = 0.5 + j0.',
  steps: ['y = 1/z', 'y = 1/0.5 = 2', 'So y = 2 + j0', 'On the chart this point is opposite z, a half turn about the centre'],
  bad: -1,
  e: 'All four steps are right. y = 1/z, and the admittance point lies diametrically opposite the impedance point.'
}, {
  id: 'sm4',
  sec: 'sm',
  head: 'A load sits on a lossless line. A student finds how the point moves on the Smith chart for 0.125λ of line, going from the load toward the generator.',
  steps: ['One full turn of the chart is half a wavelength of line', '0.125λ is 0.125/0.5 = 1/4 of a turn', 'Toward the generator is anticlockwise', 'So the point turns 90° anticlockwise'],
  bad: 2,
  e: 'Toward the generator is clockwise. Toward the load is anticlockwise. The other steps are right: a quarter of a turn is 90°.'
}, {
  id: 'dg1',
  sec: 'dg',
  head: 'A baseband signal carries 64 kbit/s with 4 levels and a raised-cosine filter of roll-off α = 0.5. A student finds the bandwidth.',
  steps: ['Bits per symbol = log₂ 4 = 2', 'R_{s} = 64 000/2 = 32 000 symbols/s', 'B = (1 + α)R_{s} = 1.5 × 32 000', 'B = 48 kHz'],
  bad: 2,
  e: 'The bandwidth is (1 + α)R_{s}/2, not (1 + α)R_{s}. B = 1.5 × 32 000/2 = 24 kHz.'
}, {
  id: 'dg2',
  sec: 'dg',
  head: 'A full-scale sine wave is digitised by a 10-bit uniform PCM quantiser. A student finds the SQNR.',
  steps: ['SQNR = 6.02n + 1.76 dB', '= 6.02 × 10 + 1.76', '= 60.2 + 1.76 = 61.96 dB', 'SQNR ≈ 62 dB'],
  bad: -1,
  e: 'All four steps are right.'
}, {
  id: 'dg3',
  sec: 'dg',
  head: 'A link carries 64 kbit/s in a noise bandwidth of 128 kHz and has C/N = 10 dB. A student finds E_{b}/N_{0}.',
  steps: ['E_{b}/N_{0} = (C/N)(B/f_{b})', 'B/f_{b} = 128/64 = 2', 'In decibels, 10 log₁₀ 2 = 3.01 dB', 'E_{b}/N_{0} = 10 − 3.01 = 6.99 dB'],
  bad: 3,
  e: 'The ratio B/f_{b} multiplies C/N, so in decibels it is added: 10 + 3.01 = 13.01 dB.'
}, {
  id: 'dg4',
  sec: 'dg',
  head: 'A coherent BPSK receiver works at E_{b}/N_{0} = 4 (a ratio, not dB). A student finds the bit-error probability.',
  steps: ['P_{b} = Q(√γ), with γ = 4', '√4 = 2', 'Q(2) ≈ 0.0228', 'P_{b} ≈ 2.3 × 10⁻²'],
  bad: 0,
  e: 'Coherent BPSK has P_{b} = Q(√(2γ)). Q(√γ) is the coherent FSK formula. With γ = 4, √8 = 2.83 and Q(2.83) ≈ 2.3 × 10⁻³.'
}, {
  id: 'dg5',
  sec: 'dg',
  head: 'A multiplexer sends 24 PCM channels of 8 bits each and adds 1 framing bit to each frame. Each channel is sampled 8000 times a second.',
  steps: ['One frame holds 24 × 8 = 192 bits', 'With the framing bit a frame has 193 bits', 'Frames repeat 8000 times a second', 'Line rate = 193 × 8000 = 15.44 Mbit/s'],
  bad: 3,
  e: '193 × 8000 = 1 544 000 bit/s, which is 1.544 Mbit/s.'
}, {
  id: 'dg6',
  sec: 'dg',
  head: 'A student encodes the bits 1 0 1 1 0 1 in AMI, taking the previous pulse as negative.',
  steps: ['The first 1 is a positive pulse, +', 'The second bit, 0, sends no pulse', 'The 1s that follow alternate in polarity: − then +', 'The last 1 is another +, so the code is + 0 − + 0 +'],
  bad: 3,
  e: 'The marks alternate every time: +, −, +, then −. The code is + 0 − + 0 −.'
}, {
  id: 'dv1',
  sec: 'dv',
  head: 'A receiver has a low-noise amplifier of gain 20 dB and noise factor 1.5, followed by a stage of noise factor 10. A student finds the overall noise factor.',
  steps: ['G_{1} = 10^(20/10) = 100', 'F = F_{1} + (F_{2} − 1)·G_{1}', '= 1.5 + 9 × 100 = 901.5', 'The second stage dominates the noise'],
  bad: 1,
  e: 'Noise added later is divided by the gain before it: F = F_{1} + (F_{2} − 1)/G_{1} = 1.5 + 9/100 = 1.59. A high-gain first stage hides the noise of the next stage.'
}, {
  id: 'dv2',
  sec: 'dv',
  head: 'In free space a student finds the change in received power when the distance is doubled.',
  steps: ['P_{r} ∝ 1/d²', 'Doubling d makes d² four times larger', 'So the received power becomes a quarter', 'The change is 10 log₁₀(1/4) = +6.02 dB'],
  bad: 3,
  e: '10 log₁₀(1/4) = −6.02 dB. Less power is received, so the change is a loss of 6 dB.'
}, {
  id: 'dv3',
  sec: 'dv',
  head: 'A 100 W carrier is amplitude modulated by one tone with m = 0.8. A student finds the total power.',
  steps: ['P_{t} = P_{c}(1 + m²/2)', 'm² = 0.64', 'P_{t} = 100 × (1 + 0.64) = 164 W', 'The sidebands carry 64 W'],
  bad: 2,
  e: 'The term is m²/2 = 0.32, so P_{t} = 100 × 1.32 = 132 W and the sidebands carry 32 W.'
}, {
  id: 'dv4',
  sec: 'dv',
  head: 'A load has VSWR = 3. A student finds the return loss.',
  steps: ['|Γ| = (VSWR − 1)/(VSWR + 1) = 2/4 = 0.5', 'Return loss = −20 log₁₀|Γ|', '= −20 log₁₀ 0.5', '= 6.02 dB'],
  bad: -1,
  e: 'All four steps are right.'
}, {
  id: 'dv5',
  sec: 'dv',
  head: 'A 15 kHz tone frequency-modulates a carrier with a peak deviation of 75 kHz. A student estimates the bandwidth.',
  steps: ['Carson’s rule: B ≈ 2(Δf + f_{m})', '= 2(75 + 15) kHz', '= 180 kHz', 'B ≈ 180 kHz'],
  bad: -1,
  e: 'All four steps are right. Carson’s rule is a rule of thumb, so 180 kHz is an estimate.'
}, {
  id: 'dv6',
  sec: 'dv',
  head: 'A student finds the thermal noise power in a 1 MHz bandwidth at 290 K (k = 1.38 × 10⁻²³ J/K).',
  steps: ['N = kTB', '= 1.38 × 10⁻²³ × 290 × 10⁶', '= 4.0 × 10⁻¹⁵ W', '= −144 dBm'],
  bad: 3,
  e: '10 log₁₀(4.0 × 10⁻¹⁵/10⁻³) = 10 log₁₀(4.0 × 10⁻¹²) = −114 dBm. Two digits were swapped.'
}];
NR.FMDV_SUBJ = {
  dv1: 'P',
  dv2: 'T',
  dv3: 'P',
  dv4: 'T',
  dv5: 'P',
  dv6: 'P'
};
NR.mcqKeys = function () {
  if (NR._mk) return NR._mk;
  var k = NR.TF.map(function (q) {
    return 'N:tf:' + q.id;
  }).concat(NR.FM.map(function (q) {
    return 'N:fm:' + q.id;
  }));
  DVD.forEach(function (d) {
    return NR.DOKINDS.forEach(function (x) {
      return k.push('N:do:' + d.id + ':' + x[0]);
    });
  });
  return NR._mk = k;
};
NR.isMcq = function (key) {
  return /^N:(tf|fm|do):/.test(key);
};
NR.TOPIC_SUBJ = {
  'Noise': 'P',
  'Analog modulation': 'P',
  'Digital': 'D',
  'Propagation': 'T',
  'Transmission lines': 'T'
};
NR.DGSUBJ = {
  cmp: 'M'
};
NR.TFDV_SUBJ = {
  dv1: 'P',
  dv2: 'P',
  dv3: 'P',
  dv4: 'P',
  dv5: 'D',
  dv6: 'T',
  dv7: 'T',
  dv8: 'T',
  dv9: 'T',
  dv10: 'T',
  dv11: 'P'
};
NR.reg = function () {
  if (NR._reg) return NR._reg;
  var out = [];
  smTypes.forEach(function (t) {
    return out.push({
      k: 'N:sm:' + t[0],
      s: 'T',
      t: 'Section 15 practice · ' + t[1]
    });
  });
  DGP.TYPES.forEach(function (t) {
    return out.push({
      k: 'N:dg:' + t[0],
      s: NR.DGSUBJ[t[0]] || 'D',
      t: 'Section 17 practice · ' + t[1]
    });
  });
  DVD.forEach(function (d) {
    return out.push({
      k: 'N:dv:' + d.id,
      s: NR.TOPIC_SUBJ[d.topic] || 'P',
      t: 'Section 18 derivation · ' + dvPlain(d.title)
    });
  });
  NR.FM.forEach(function (q) {
    return out.push({
      k: 'N:fm:' + q.id,
      s: q.sec === 'sm' ? 'T' : q.sec === 'dg' ? 'D' : NR.FMDV_SUBJ[q.id] || 'P',
      t: NR.SEC[q.sec].where + ' find the mistake · ' + dvPlain(q.head)
    });
  });
  DVD.forEach(function (d) {
    return NR.DOKINDS.forEach(function (x) {
      return out.push({
        k: 'N:do:' + d.id + ':' + x[0],
        s: NR.TOPIC_SUBJ[d.topic] || 'P',
        t: 'Section 18 derivation steps · ' + dvPlain(d.title) + ' · ' + x[1]
      });
    });
  });
  NR.TF.forEach(function (q) {
    return out.push({
      k: 'N:tf:' + q.id,
      s: q.sec === 'sm' ? 'T' : q.sec === 'dg' ? 'D' : NR.TFDV_SUBJ[q.id] || 'P',
      t: NR.SEC[q.sec].where + ' true or false · ' + dvPlain(q.s)
    });
  });
  return NR._reg = out;
};
NR.stampOf = function (k) {
  var dm = NR.DORE.exec(k);
  if (dm) {
    var d = DVD.find(function (x) {
      return x.id === dm[1];
    });
    return d ? AU.hash(JSON.stringify([d, dm[2]])) : '';
  }
  var m = /^N:(sm|dg|dv|tf|fm):([a-z0-9]+)$/.exec(k);
  if (!m) return '';
  if (m[1] === 'fm') {
    var q = NR.FM.find(function (x) {
      return x.id === m[2];
    });
    return q ? AU.hash(JSON.stringify([q.head, q.steps, q.bad, q.e])) : '';
  }
  if (m[1] === 'tf') {
    var _q6 = NR.TF.find(function (x) {
      return x.id === m[2];
    });
    return _q6 ? AU.hash(JSON.stringify([_q6.s, _q6.t, _q6.e])) : '';
  }
  if (m[1] === 'dv') {
    var _d9 = DVD.find(function (x) {
      return x.id === m[2];
    });
    return _d9 ? AU.hash(JSON.stringify(_d9)) : '';
  }
  var p = NR.make('N:' + m[1] + ':' + m[2], 1);
  return p ? AU.hash(JSON.stringify([p.words, p.w, p.target.label])) : '';
};
export var _nrDepCheck = DEP.check;
DEP.check = function (p, raw) {
  return p && typeof p.chk === 'function' ? p.chk(raw) : _nrDepCheck(p, raw);
};
