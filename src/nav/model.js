// Navigation model: categories, modules, hash routes, the go-to hook
// Recovered from CommsLab v34 (main script lines 61689-62093).
import * as React from 'react';
import { _createForOfIteratorHelper } from '../core/helpers.js';

export var NV = {};
NV.HOME = 'home';
NV.RECENT_KEY = 'comms-recent-v1';
NV.CATS_KEY = 'comms-nav-cats';
NV.RECENT_MAX = 6;
NV.cats = [{
  id: 'A',
  name: 'Learn & Understand',
  icon: 'Lightbulb',
  blurb: 'Lessons, competencies, terms and derivations: study the idea before you test it.',
  mods: ['m5', 'm6', 'm8', 'm18']
}, {
  id: 'B',
  name: 'Simulation Labs',
  icon: 'Cpu',
  blurb: 'The live bench, the lab simulators that share one state, and the report that records your runs.',
  mods: ['m1', 'm2', 'm3', 'm4', 'm9', 'm10', 'm15', 'm17', 'm19']
}, {
  id: 'C',
  name: 'Engineering References',
  icon: 'Library',
  blurb: 'Formulas and tables, the check of this content against the course sources, and the answer checker.',
  mods: ['m7', 'm13', 'm16']
}, {
  id: 'D',
  name: 'Practice & Assessment',
  icon: 'ListChecks',
  blurb: 'Spaced review of weak spots and a timed mock exam.',
  mods: ['m11', 'm12']
}, {
  id: 'E',
  name: 'Settings & Data',
  icon: 'Database',
  blurb: 'Offline copy, progress file and device sync. Your data stays yours.',
  mods: ['m14']
}];
NV.mods = [{
  id: 'm1',
  n: 1,
  name: 'Block Diagram Engine',
  icon: 'Network',
  desc: 'Frenzel-style system flow from source to destination, with scenarios, challenges and practice.',
  kw: 'block diagram transmitter receiver chain signal flow system channel noise'
}, {
  id: 'm2',
  n: 2,
  name: 'Superheterodyne Control Deck',
  icon: 'Gauge',
  desc: 'Tune the receiver and watch f_IF, the image frequency and IF rejection respond.',
  kw: 'superheterodyne superhet receiver IF image frequency IFRR mixer local oscillator preselector tuning radio'
}, {
  id: 'm3',
  n: 3,
  name: 'Oscilloscope and Spectrum Analyzer',
  icon: 'Activity',
  desc: 'AM, FM and digital modulation on a scope and a spectrum analyzer.',
  kw: 'oscilloscope scope spectrum analyzer AM FM modulation index Carson bandwidth QPSK sidebands waveform'
}, {
  id: 'm4',
  n: 4,
  name: 'Link Budget and Noise Lab',
  icon: 'Calculator',
  desc: 'Thermal noise, Friis noise figure, link budget and Shannon–Hartley capacity.',
  kw: 'link budget noise kTB friis noise figure NF SNR shannon hartley capacity path loss dBm'
}, {
  id: 'm5',
  n: 5,
  name: 'Learning Platform',
  icon: 'GraduationCap',
  desc: 'Four subjects of lessons, practice problems, design problems and a quiz bee.',
  kw: 'lessons practice problems design problems quiz bee XP courses study learn'
}, {
  id: 'm6',
  n: 6,
  name: 'Learning Competencies',
  icon: 'Target',
  desc: 'Competencies aligned to the course decks, with the evidence behind each level.',
  kw: 'competencies outcomes mastery objectives ECE 222 313 321 322'
}, {
  id: 'm7',
  n: 7,
  name: 'Formula Library',
  icon: 'Sigma',
  desc: 'Formulas and tables from the PADAYON ENGINEER sheet, with calculators and practice.',
  kw: 'formula formulas table tables equations calculator padayon engineer sheet'
}, {
  id: 'm8',
  n: 8,
  name: 'Glossary',
  icon: 'BookOpen',
  desc: 'Defined terms, confusable sets and a drill.',
  kw: 'glossary terms definitions confusable drill vocabulary'
}, {
  id: 'm9',
  n: 9,
  name: 'Engineering Lab',
  icon: 'FlaskConical',
  desc: 'Industry briefs and nine simulators: DAS, microwave, drive test, fiber, network, backhaul, data center, TV, analyzer.',
  kw: 'engineering lab das microwave drive test fiber network backhaul data center tv analyzer industry'
}, {
  id: 'm10',
  n: 10,
  name: 'Specialty',
  icon: 'Compass',
  desc: 'Satellite, telephony, radar, wireless, arrays, routing, optical, HF, VHF, EMC and security.',
  kw: 'specialty satellite telephony radar wireless arrays antenna routing optical hf vhf emc security'
}, {
  id: 'm11',
  n: 11,
  name: 'Review',
  icon: 'Repeat',
  desc: 'Spaced repetition over the practice problems and lab challenges you have attempted.',
  kw: 'review weak spots weak-spots spaced repetition due flashcards revisit'
}, {
  id: 'm12',
  n: 12,
  name: 'Mock Exam',
  icon: 'Timer',
  desc: 'A timed, board-style sitting with mixed topics, a score breakdown and results that feed the review.',
  kw: 'mock exam timed board exam test sitting score'
}, {
  id: 'm13',
  n: 13,
  name: 'Content Review',
  icon: 'ClipboardCheck',
  desc: 'What was checked against the course sources, what changed, and where a reviewer signs items off.',
  kw: 'content review audit sources register sign off accuracy check'
}, {
  id: 'm14',
  n: 14,
  name: 'Offline and Sync',
  icon: 'RefreshCw',
  desc: 'Save an offline copy, move your progress by file, or keep devices in step.',
  kw: 'offline sync backup export import progress file data devices save restore csv results spreadsheet excel grades instructor transcript'
}, {
  id: 'm15',
  n: 15,
  name: 'Smith Chart Lab',
  icon: 'CircleDot',
  desc: 'Read loads, move along a line, match with a stub or a quarter-wave transformer, and practise.',
  kw: 'smith chart impedance matching stub quarter wave VSWR reflection coefficient transmission line'
}, {
  id: 'm16',
  n: 16,
  name: 'Answer Checker',
  icon: 'ShieldCheck',
  desc: 'Check calculator and design-problem answers against a second, separately written route.',
  kw: 'answer checker verify cross-check second route validation'
}, {
  id: 'm17',
  n: 17,
  name: 'Digital Communications Lab',
  icon: 'Radio',
  desc: 'Bit errors and the Q function, pulse shaping and the eye, line codes, PCM, multiplexing and error coding.',
  kw: 'digital BER Q function eye diagram line code PCM Nyquist multiplexing hamming error coding'
}, {
  id: 'm18',
  n: 18,
  name: 'Derivation Trainer',
  icon: 'ListOrdered',
  desc: 'Put a derivation in order, match each step to its reason and use the result on a problem.',
  kw: 'derivation derive proof steps order'
}, {
  id: 'm19',
  n: 19,
  name: 'Lab Report',
  icon: 'FileText',
  desc: 'Capture runs from the labs into a report with your own notes, then print it or save it as a file.',
  kw: 'lab report capture print pdf notebook prelab postlab write-up laboratory exercise submit html'
}];
NV.ids = NV.mods.map(function (m) {
  return m.id;
});
NV.valid = function (id) {
  return id === NV.HOME || NV.ids.indexOf(id) >= 0;
};
NV.mod = function (id) {
  return NV.mods.find(function (m) {
    return m.id === id;
  }) || null;
};
NV.cat = function (id) {
  return NV.cats.find(function (c) {
    return c.mods.indexOf(id) >= 0;
  }) || null;
};
NV.catById = function (id) {
  return NV.cats.find(function (c) {
    return c.id === id;
  }) || null;
};
NV.fromHash = function (h) {
  var x = String(h || '').replace(/^#/, '');
  return NV.valid(x) ? x : NV.HOME;
};
NV.recentClean = function (raw) {
  var a = raw;
  if (typeof a === 'string') {
    try {
      a = JSON.parse(a);
    } catch (e) {
      a = null;
    }
  }
  if (!Array.isArray(a)) return [];
  var out = [];
  var _iterator22 = _createForOfIteratorHelper(a),
    _step22;
  try {
    for (_iterator22.s(); !(_step22 = _iterator22.n()).done;) {
      var x = _step22.value;
      if (typeof x === 'string' && NV.ids.indexOf(x) >= 0 && out.indexOf(x) < 0) out.push(x);
      if (out.length >= NV.RECENT_MAX) break;
    }
  } catch (err) {
    _iterator22.e(err);
  } finally {
    _iterator22.f();
  }
  return out;
};
NV.recentPush = function (list, id) {
  if (NV.ids.indexOf(id) < 0) return NV.recentClean(list);
  return NV.recentClean([id].concat(NV.recentClean(list).filter(function (x) {
    return x !== id;
  })));
};
NV.openClean = function (raw) {
  var a = raw;
  if (typeof a === 'string') {
    try {
      a = JSON.parse(a);
    } catch (e) {
      a = null;
    }
  }
  if (!Array.isArray(a)) return [];
  var ok = NV.cats.map(function (c) {
    return c.id;
  });
  return a.filter(function (x, i) {
    return ok.indexOf(x) >= 0 && a.indexOf(x) === i;
  });
};
NV.TYPE_ORDER = {
  Module: 0,
  Simulator: 1,
  Lesson: 2,
  Formula: 3,
  Term: 4,
  Competency: 5
};
NV.TYPE_ICON = {
  Module: 'LayoutDashboard',
  Simulator: 'FlaskConical',
  Lesson: 'GraduationCap',
  Formula: 'Sigma',
  Term: 'BookOpen',
  Competency: 'Target'
};
NV.words = function (q) {
  return String(q || '').toLowerCase().split(/[^a-z0-9α-ωµ_–.+\-\/]+/i).filter(Boolean);
};
NV.buildIndex = function (src) {
  src = src || {};
  var out = [],
    low = function low(t) {
      return String(t == null ? '' : t).toLowerCase();
    };
  NV.mods.forEach(function (m) {
    var c = NV.cat(m.id);
    out.push({
      type: 'Module',
      label: m.name,
      sub: (c ? c.name + ' · ' : '') + 'Section ' + m.n,
      hay: low(m.name + ' ' + m.desc + ' ' + m.kw + ' section ' + m.n + ' m' + m.n),
      run: {
        kind: 'go',
        id: m.id
      }
    });
  });
  (src.LAB_SIMS || []).forEach(function (x) {
    return out.push({
      type: 'Simulator',
      label: x.name,
      sub: 'Engineering Lab · Section 9',
      hay: low(x.name + ' ' + (x.sum || '') + ' ' + (x.skills || '')),
      run: {
        kind: 'go',
        id: 'm9'
      }
    });
  });
  (src.SPEC_SIMS || []).forEach(function (x) {
    return out.push({
      type: 'Simulator',
      label: x.name,
      sub: 'Specialty · Section 10',
      hay: low(x.name + ' ' + (x.sum || '') + ' ' + (x.skills || '')),
      run: {
        kind: 'go',
        id: 'm10'
      }
    });
  });
  var tr = src.TRACKS || {};
  (src.LESSONS || []).forEach(function (l) {
    return out.push({
      type: 'Lesson',
      label: l.title,
      sub: 'Lesson ' + l.id + (tr[l.track] ? ' · ' + tr[l.track].name : ''),
      hay: low(l.id + ' ' + l.title + ' ' + (tr[l.track] ? tr[l.track].name : '')),
      run: {
        kind: 'lesson',
        id: l.id
      }
    });
  });
  (src.FORMS || []).forEach(function (f) {
    return out.push({
      type: 'Formula',
      label: f.name,
      sub: 'Formula ' + f.id + (f.topic ? ' · ' + f.topic : ''),
      hay: low(f.id + ' ' + f.name + ' ' + (f.topic || '') + ' ' + (typeof f.x === 'string' ? f.x : '')),
      run: {
        kind: 'formula',
        id: f.id
      }
    });
  });
  (src.GL || []).forEach(function (g) {
    return out.push({
      type: 'Term',
      label: g.t,
      sub: 'Glossary',
      hay: low(g.t + ' ' + (g.d || '').slice(0, 160)),
      run: {
        kind: 'term',
        t: g.t
      }
    });
  });
  (src.COMPS || []).forEach(function (c) {
    return out.push({
      type: 'Competency',
      label: c.id + ' · ' + c.unit,
      sub: 'Competency',
      hay: low(c.id + ' ' + c.unit + ' ' + (c.t || '')),
      run: {
        kind: 'comp',
        id: c.id
      }
    });
  });
  out.forEach(function (it) {
    it.lab = low(it.label);
  });
  return out;
};
NV.score = function (it, ws) {
  var sc = 0;
  var _iterator23 = _createForOfIteratorHelper(ws),
    _step23;
  try {
    for (_iterator23.s(); !(_step23 = _iterator23.n()).done;) {
      var w = _step23.value;
      if (it.hay.indexOf(w) < 0) return -1;
      var i = it.lab.indexOf(w);
      if (i === 0) sc += 0;else if (i > 0 && /[^a-z0-9]/.test(it.lab[i - 1])) sc += 1;else if (i > 0) sc += 2;else sc += 4;
    }
  } catch (err) {
    _iterator23.e(err);
  } finally {
    _iterator23.f();
  }
  return sc + NV.TYPE_ORDER[it.type] * 0.1;
};
NV.search = function (idx, q, limit) {
  var ws = NV.words(q);
  if (!ws.length) return [];
  var r = [];
  idx.forEach(function (it) {
    var s = NV.score(it, ws);
    if (s >= 0) r.push([s, it]);
  });
  r.sort(function (a, b) {
    return a[0] - b[0] || a[1].label.localeCompare(b[1].label);
  });
  return r.slice(0, limit || 40).map(function (x) {
    return x[1];
  });
};
export var NavCtx = React.createContext({
  cur: 'home',
  go: function go() {}
});
export var _nvGo = null;
export function setNavGo(f) { _nvGo = f; }
export function commsShow(id) {
  if (_nvGo) {
    _nvGo(id);
    return true;
  }
  return false;
}
