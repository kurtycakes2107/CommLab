// Module 12: timed mock exam
// Recovered from CommsLab v34 (main script lines 40784-42551).
import * as React from 'react';
import { commsShow } from '../nav/model.js';
import { NR } from '../derivation/notes-review.js';
import { RvConf, rvMcqFor } from './spaced-review.js';
import { rvDescribe, rvMake, rvPrac, rvStmtOf } from './review-content.js';
import { RV, rvClip, rvExamMs, rvHash, rvLoad, rvLog, rvSubjName, rvSubject, useRvStore } from './review-store.js';
import { MP } from '../specialty/more-practice.js';
import { MiniTable, Note, RoGrid, SPEC_PACK, useBoxW } from '../specialty/ui.js';
import { LAB_PACK } from '../labs/lab-hub.js';
import { Box, Check, Pill, Seg } from '../labs/lab-ui.js';
import { BP } from '../bench/bench-data.js';
import { dSeed, dTol } from '../practice/practice-ui.js';
import { CF_Q, DEP, DS, MISC } from '../practice/problem-data.js';
import { Rx } from '../reference/formulas.js';
import { FORMS, F_INPUT } from '../reference/formula-data.js';
import { GL } from '../learn/glossary-data.js';
import { LESSONS, Sub } from '../learn/course-content.js';
import { Icon, Readout } from '../ui/primitives.js';
import { useEffect, useMemo, useRef, useState } from '../core/react-hooks.js';
import { _createForOfIteratorHelper, _defineProperty, _objectSpread, _slicedToArray, _toConsumableArray, _typeof } from '../core/helpers.js';

export var MK = {
  KEY: 'comms-mock-v1',
  MAXQ: 150,
  HIST: 30
};
MK.kindOf = function (k) {
  return /^[FB]:/.test(k) || /^N:(sm|dg|dv):/.test(k) ? 'num' : /^[LGXMS]:/.test(k) || /^N:(tf|fm|do):/.test(k) ? 'mcq' : null;
};
MK.KEYRE = /^[FBLGXMSN]:[^\u0000-\u001f]{1,200}$/;
MK.PACE = {
  mcq: 60,
  num: 180
};
MK.SPEEDS = [['tight', 'Tight', 0.75], ['standard', 'Standard', 1], ['relaxed', 'Relaxed', 1.5]];
MK.LENGTHS = [10, 20, 40, 60, 100];
MK.limitSec = function (nMcq, nNum, f) {
  return Math.max(300, Math.round((nMcq * MK.PACE.mcq + nNum * MK.PACE.num) * (f || 1) / 60) * 60);
};
MK.speedOf = function (id) {
  return (MK.SPEEDS.find(function (s) {
    return s[0] === id;
  }) || MK.SPEEDS[1])[2];
};
MK.seedFor = function (base, i) {
  return (base >>> 0) * 31 + i * 977 + 1 >>> 0;
};
MK.fmt = function (sec) {
  sec = Math.max(0, Math.floor(sec));
  var h = Math.floor(sec / 3600),
    m = Math.floor(sec % 3600 / 60),
    s = sec % 60,
    p = function p(x) {
      return (x < 10 ? '0' : '') + x;
    };
  return h ? h + ':' + p(m) + ':' + p(s) : p(m) + ':' + p(s);
};
MK.left = function (run, now) {
  return Math.max(0, Math.ceil((run.endAt - now) / 1000));
};
MK.milestone = function (before, after) {
  return [600, 300, 60].find(function (t) {
    return before > t && after <= t;
  }) || 0;
};
MK.say = function (t) {
  return t >= 120 ? Math.round(t / 60) + ' minutes left.' : '1 minute left.';
};
MK.select = function (pools, o) {
  var R = DEP.rng(o.seed >>> 0 || 1),
    subjects = (o.subjects || []).slice(),
    weak = new Set(o.weak || []),
    ex = new Set(o.exclude || []);
  var shuffle = function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(R() * (i + 1));
      var _ref239 = [a[j], a[i]];
      a[i] = _ref239[0];
      a[j] = _ref239[1];
    }
    return a;
  };
  var list = function list(kind, s) {
    return ((pools[kind] || {})[s] || []).filter(function (k) {
      return !ex.has(k);
    });
  };
  var avail = function avail(kind) {
    return subjects.reduce(function (a, s) {
      return a + list(kind, s).length;
    }, 0);
  };
  var aN = avail('num'),
    aM = avail('mcq'),
    n = Math.max(0, Math.min(Math.floor(o.n) || 0, MK.MAXQ, aN + aM));
  var nNum = Math.min(Math.round(n * Math.max(0, Math.min(1, o.numShare || 0))), aN),
    nMcq = Math.min(n - nNum, aM);
  nNum = Math.min(aN, n - nMcq);
  var draw = function draw(kind, count) {
    if (count <= 0) return [];
    var lists = {};
    subjects.forEach(function (s) {
      lists[s] = shuffle(list(kind, s));
    });
    var out = [],
      taken = new Set();
    var take = function take(filter, limit) {
      var order = shuffle(subjects);
      var moved = true;
      while (out.length < limit && moved) {
        moved = false;
        var _iterator8 = _createForOfIteratorHelper(order),
          _step8;
        try {
          for (_iterator8.s(); !(_step8 = _iterator8.n()).done;) {
            var s = _step8.value;
            if (out.length >= limit) break;
            var L = lists[s],
              ix = L.findIndex(function (k) {
                return !taken.has(k) && filter(k);
              });
            if (ix >= 0) {
              taken.add(L[ix]);
              out.push(L[ix]);
              moved = true;
            }
          }
        } catch (err) {
          _iterator8.e(err);
        } finally {
          _iterator8.f();
        }
      }
    };
    take(function (k) {
      return weak.has(k);
    }, Math.min(count, Math.round(count * Math.max(0, Math.min(1, o.weakShare || 0)))));
    take(function () {
      return true;
    }, count);
    return out;
  };
  var nums = draw('num', nNum),
    mcqs = draw('mcq', nMcq),
    keys = shuffle([].concat(_toConsumableArray(nums), _toConsumableArray(mcqs)));
  return {
    keys: keys,
    nNum: nums.length,
    nMcq: mcqs.length,
    weakN: keys.filter(function (k) {
      return weak.has(k);
    }).length
  };
};
MK.summary = function (qs, ok, spent, conf) {
  var o = {
    n: qs.length,
    right: 0,
    wrong: 0,
    blank: 0,
    by: {},
    kind: {
      mcq: {
        n: 0,
        right: 0,
        blank: 0
      },
      num: {
        n: 0,
        right: 0,
        blank: 0
      }
    },
    conf: {
      s: {
        n: 0,
        right: 0
      },
      u: {
        n: 0,
        right: 0
      },
      g: {
        n: 0,
        right: 0
      }
    },
    secs: 0,
    slow: []
  };
  qs.forEach(function (q, i) {
    var v = ok[i] === true ? true : ok[i] === false ? false : null,
      b = o.by[q.subj] || (o.by[q.subj] = {
        n: 0,
        right: 0,
        blank: 0
      }),
      kd = o.kind[q.kind] || (o.kind[q.kind] = {
        n: 0,
        right: 0,
        blank: 0
      });
    b.n++;
    kd.n++;
    if (v === true) {
      o.right++;
      b.right++;
      kd.right++;
    } else if (v === false) o.wrong++;else {
      o.blank++;
      b.blank++;
      kd.blank++;
    }
    var c = conf && conf[i];
    if (v !== null && c && o.conf[c]) {
      o.conf[c].n++;
      if (v) o.conf[c].right++;
    }
    o.secs += Math.max(0, spent && spent[i] || 0);
  });
  o.pct = o.n ? o.right / o.n * 100 : 0;
  o.avg = o.n ? o.secs / o.n : 0;
  o.slow = qs.map(function (q, i) {
    return {
      i: i,
      s: spent && spent[i] || 0
    };
  }).filter(function (x) {
    return x.s > 0;
  }).sort(function (a, b) {
    return b.s - a.s || a.i - b.i;
  }).slice(0, 3);
  return o;
};
MK.histEntry = function (sum, t, limit, reason) {
  var subj = {};
  Object.keys(sum.by).forEach(function (s) {
    subj[s] = [sum.by[s].n, sum.by[s].right];
  });
  return {
    t: t,
    n: sum.n,
    right: sum.right,
    blank: sum.blank,
    secs: Math.round(sum.secs),
    limit: limit,
    reason: reason,
    subj: subj,
    kinds: {
      num: [sum.kind.num.n, sum.kind.num.right],
      mcq: [sum.kind.mcq.n, sum.kind.mcq.right]
    }
  };
};
export var _mkInt = function _mkInt(v, lo, hi, d) {
  v = Math.floor(Number(v));
  return isFinite(v) && v >= lo && v <= hi ? v : d;
};
export var _mkStr = function _mkStr(v, max) {
  return typeof v === 'string' ? v.slice(0, max) : '';
};
MK.cleanMcq = function (m) {
  if (!m || _typeof(m) !== 'object' || !Array.isArray(m.o) || m.o.length < 2 || m.o.length > 8 || !m.o.every(function (x) {
    return typeof x === 'string';
  })) return null;
  var a = _mkInt(m.a, 0, m.o.length - 1, -1);
  if (a < 0 || typeof m.stem !== 'string' || !m.stem) return null;
  return {
    stem: m.stem.slice(0, 1500),
    o: m.o.map(function (x) {
      return x.slice(0, 500);
    }),
    a: a,
    why: _mkStr(m.why, 2000),
    fmt: m.fmt === 'sub' ? 'sub' : 'rx',
    lead: _mkStr(m.lead, 60)
  };
};
MK.cleanQs = function (src) {
  if (!src || !Array.isArray(src.qs) || src.qs.length < 1 || src.qs.length > MK.MAXQ) return null;
  var N = src.qs.length,
    qs = [];
  var _iterator9 = _createForOfIteratorHelper(src.qs),
    _step9;
  try {
    for (_iterator9.s(); !(_step9 = _iterator9.n()).done;) {
      var q = _step9.value;
      if (!q || typeof q.k !== 'string' || !MK.KEYRE.test(q.k)) return null;
      var kind = MK.kindOf(q.k),
        o = {
          k: q.k,
          kind: kind,
          subj: _mkStr(q.subj, 4) || '?',
          seed: _mkInt(q.seed, 0, 4294967295, 1)
        };
      if (kind === 'mcq') {
        var m = MK.cleanMcq(q.m);
        if (!m) return null;
        o.m = m;
      }
      qs.push(o);
    }
  } catch (err) {
    _iterator9.e(err);
  } finally {
    _iterator9.f();
  }
  var arr = function arr(a, f, d) {
    return Array.from({
      length: N
    }, function (_, i) {
      return Array.isArray(a) ? f(a[i]) : d;
    });
  };
  var ans = arr(src.ans, function (v) {
    return v === null || v === undefined ? null : v;
  }, null).map(function (v, i) {
    return qs[i].kind === 'mcq' ? v === null ? null : _mkInt(v, 0, qs[i].m.o.length - 1, null) : typeof v === 'string' && v.trim() ? v.slice(0, 40) : null;
  });
  return {
    qs: qs,
    ans: ans,
    flag: arr(src.flag, function (v) {
      return v ? 1 : 0;
    }, 0),
    conf: arr(src.conf, function (v) {
      return v === 'g' || v === 'u' || v === 's' ? v : null;
    }, null),
    spent: arr(src.spent, function (v) {
      return _mkInt(v, 0, 86400, 0);
    }, 0)
  };
};
MK.cleanRun = function (r) {
  if (!r || _typeof(r) !== 'object') return null;
  var c = MK.cleanQs(r);
  if (!c) return null;
  var startAt = _mkInt(r.startAt, 1e12, 4e12, 0),
    limit = _mkInt(r.limit, 60, 86400, 0),
    endAt = _mkInt(r.endAt, 1e12, 4e12, 0);
  if (!startAt || !limit || !endAt || endAt < startAt) return null;
  return _objectSpread(_objectSpread({}, c), {}, {
    startAt: startAt,
    endAt: endAt,
    limit: limit,
    i: _mkInt(r.i, 0, c.qs.length - 1, 0),
    count: !!r.count,
    weakN: _mkInt(r.weakN, 0, MK.MAXQ, 0),
    seed: _mkInt(r.seed, 0, 4294967295, 1)
  });
};
MK.cleanLast = function (r) {
  if (!r || _typeof(r) !== 'object') return null;
  var c = MK.cleanQs(r);
  if (!c) return null;
  var t = _mkInt(r.t, 1e12, 4e12, 0),
    limit = _mkInt(r.limit, 60, 86400, 0);
  if (!t || !limit) return null;
  var ok = Array.from({
    length: c.qs.length
  }, function (_, i) {
    return Array.isArray(r.ok) ? r.ok[i] === true ? true : r.ok[i] === false ? false : null : null;
  });
  return _objectSpread(_objectSpread({}, c), {}, {
    ok: ok,
    t: t,
    limit: limit,
    secs: _mkInt(r.secs, 0, 86400 * 2, 0),
    reason: r.reason === 'time' ? 'time' : 'submitted',
    counted: !!r.counted,
    fed: _mkInt(r.fed, 0, MK.MAXQ, 0)
  });
};
MK.cleanHist = function (a) {
  if (!Array.isArray(a)) return [];
  var out = [];
  var _iterator10 = _createForOfIteratorHelper(a),
    _step10;
  try {
    var _loop11 = function _loop11() {
        var h = _step10.value;
        if (!h || _typeof(h) !== 'object') return 0;
        var t = _mkInt(h.t, 1e12, 4e12, 0),
          n = _mkInt(h.n, 1, MK.MAXQ, 0),
          right = _mkInt(h.right, 0, MK.MAXQ, -1);
        if (!t || !n || right < 0 || right > n) return 0;
        var subj = {};
        Object.keys(h.subj && _typeof(h.subj) === 'object' ? h.subj : {}).slice(0, 12).forEach(function (s) {
          var v = h.subj[s];
          if (Array.isArray(v) && /^[A-Za-z?]{1,4}$/.test(s)) {
            var a1 = _mkInt(v[0], 0, MK.MAXQ, 0),
              b1 = _mkInt(v[1], 0, MK.MAXQ, 0);
            if (b1 <= a1) subj[s] = [a1, b1];
          }
        });
        var kd = function kd(k) {
          var v = h.kinds && h.kinds[k];
          return Array.isArray(v) ? [_mkInt(v[0], 0, MK.MAXQ, 0), _mkInt(v[1], 0, MK.MAXQ, 0)] : [0, 0];
        };
        out.push({
          t: t,
          n: n,
          right: right,
          blank: _mkInt(h.blank, 0, n, 0),
          secs: _mkInt(h.secs, 0, 86400 * 2, 0),
          limit: _mkInt(h.limit, 60, 86400, 0),
          reason: h.reason === 'time' ? 'time' : 'submitted',
          subj: subj,
          kinds: {
            num: kd('num'),
            mcq: kd('mcq')
          }
        });
      },
      _ret4;
    for (_iterator10.s(); !(_step10 = _iterator10.n()).done;) {
      _ret4 = _loop11();
      if (_ret4 === 0) continue;
    }
  } catch (err) {
    _iterator10.e(err);
  } finally {
    _iterator10.f();
  }
  return out.sort(function (x, y) {
    return x.t - y.t;
  }).slice(-MK.HIST);
};
MK.DEFAULTS = {
  n: 20,
  numShare: 0.35,
  speed: 'standard',
  subjects: null,
  weakShare: 0.4,
  count: true,
  target: 70
};
MK.cleanSet = function (s, allSubjects) {
  var d = MK.DEFAULTS,
    o = s && _typeof(s) === 'object' ? s : {};
  var subj = Array.isArray(o.subjects) ? o.subjects.filter(function (x) {
    return allSubjects.includes(x);
  }) : null;
  return {
    n: MK.LENGTHS.includes(o.n) ? o.n : d.n,
    numShare: [0, 0.35, 0.6, 1].includes(o.numShare) ? o.numShare : d.numShare,
    speed: MK.SPEEDS.some(function (x) {
      return x[0] === o.speed;
    }) ? o.speed : d.speed,
    subjects: subj && subj.length ? subj : null,
    weakShare: [0, 0.4, 0.7].includes(o.weakShare) ? o.weakShare : d.weakShare,
    count: o.count === false ? false : true,
    target: _mkInt(o.target, 1, 100, d.target)
  };
};
MK.cleanState = function (j, allSubjects) {
  var o = j && _typeof(j) === 'object' ? j : {};
  return {
    v: 1,
    set: MK.cleanSet(o.set, allSubjects || []),
    run: MK.cleanRun(o.run),
    last: MK.cleanLast(o.last),
    hist: MK.cleanHist(o.hist)
  };
};
export var _mk = null,
  _mkTimer = 0,
  _mkEnter = 0;
export var _mkSubs = new Set();
export var MK_SUBJ = ['P', 'M', 'D', 'T', 'B', 'L', 'X', 'N'];
export var mkSubjName = function mkSubjName(c) {
  return c === 'L' ? 'Labs: true or false (Sections 9 and 10)' : rvSubjName(c);
};
export function mkLoad() {
  if (_mk) return _mk;
  var j = null;
  try {
    j = JSON.parse(localStorage.getItem(MK.KEY));
  } catch (e) {}
  _mk = MK.cleanState(j, MK_SUBJ);
  return _mk;
}
export function mkFlush() {
  clearTimeout(_mkTimer);
  _mkTimer = 0;
  if (typeof window !== 'undefined' && window.__syHold) return;
  try {
    localStorage.setItem(MK.KEY, JSON.stringify(_mk));
  } catch (e) {}
}
export function mkSave(now) {
  _mkSubs.forEach(function (f) {
    return f();
  });
  if (now) mkFlush();else {
    clearTimeout(_mkTimer);
    _mkTimer = setTimeout(mkFlush, 300);
  }
}
export function useMkStore() {
  var _useState281 = useState(0),
    _useState282 = _slicedToArray(_useState281, 2),
    f = _useState282[1];
  useEffect(function () {
    var g = function g() {
      return f(function (x) {
        return x + 1;
      });
    };
    _mkSubs.add(g);
    return function () {
      _mkSubs["delete"](g);
    };
  }, []);
  return mkLoad();
}
export var mkPatch = function mkPatch(fn) {
  _mk.run = fn(_mk.run);
  mkSave(false);
};
export var _mkPools = null;
export function mkPools() {
  if (_mkPools) return _mkPools;
  var num = {},
    mcq = {},
    add = function add(o, s, k) {
      if (s) (o[s] || (o[s] = [])).push(k);
    };
  FORMS.forEach(function (f) {
    if (!DEP.has(f.id)) return;
    var sp = DS[f.id] || {};
    if (sp.t && sp.t.length && sp.s && sp.t.every(function (i) {
      return sp.s.includes(i);
    })) return;
    add(num, f.s, 'F:' + f.id);
  });
  Object.keys(BP.T).forEach(function (id) {
    return add(num, 'B', 'B:' + id);
  });
  LESSONS.forEach(function (l) {
    return add(mcq, l.track, 'L:' + l.id);
  });
  ['P', 'M', 'D', 'T'].forEach(function (c) {
    return DEP.gdrill(c, GL.length, 1).forEach(function (q) {
      return add(mcq, q.s, 'G:' + q.t);
    });
  });
  CF_Q.forEach(function (q) {
    return add(mcq, 'X', 'X:' + rvHash(q.q));
  });
  Object.keys(MISC).forEach(function (id) {
    return add(mcq, rvSubject('M:' + id), 'M:' + id);
  });
  [LAB_PACK, SPEC_PACK].forEach(function (pk) {
    return pk.sims.forEach(function (sm) {
      return (MP.tf[sm.id] || []).forEach(function (q) {
        return add(mcq, 'L', 'S:' + pk.key + ':' + sm.id + ':' + rvHash(q.s));
      });
    });
  });
  NR.keys().forEach(function (k) {
    if (NR.isNum(k)) add(num, 'N', k);
  });
  NR.mcqKeys().forEach(function (k) {
    return add(mcq, 'N', k);
  });
  return _mkPools = {
    num: num,
    mcq: mcq
  };
}
export var mkAvail = function mkAvail(c) {
  return (mkPools().num[c] || []).length + (mkPools().mcq[c] || []).length;
};
export function mkWeakKeys() {
  var st = rvLoad(),
    now = Date.now(),
    out = [];
  Object.keys(st.items).forEach(function (k) {
    var r = st.items[k];
    if (MK.kindOf(k) && rvDescribe(k, r) && (RV.weak(r) || RV.isDue(r, now))) out.push(k);
  });
  return out;
}
export function mkBuild(k, seed) {
  try {
    var subj = rvSubject(k) || '?';
    if (MK.kindOf(k) === 'num') {
      for (var d = 0; d < 6; d++) {
        var sd = seed + d * 7,
          p = rvMake(k, sd);
        if (p && p.target && p.target.kind === 'num' && isFinite(p.target.ans)) return {
          k: k,
          kind: 'num',
          subj: subj,
          seed: sd
        };
      }
      return null;
    }
    var m = MK.cleanMcq(rvMcqFor(k, seed));
    return m ? {
      k: k,
      kind: 'mcq',
      subj: subj,
      seed: seed,
      m: m
    } : null;
  } catch (e) {
    return null;
  }
}
export var _mkProb = new Map();
export function mkProblem(q) {
  var id = q.k + '#' + q.seed;
  if (!_mkProb.has(id)) {
    if (_mkProb.size > 400) _mkProb.clear();
    _mkProb.set(id, rvMake(q.k, q.seed));
  }
  return _mkProb.get(id);
}
export function mkStart(set, subjects, onlyKeys) {
  var pools = mkPools(),
    weak = mkWeakKeys(),
    base = dSeed(),
    ws = new Set(weak);
  var built = [];
  if (onlyKeys) built = onlyKeys.map(function (k, i) {
    return mkBuild(k, MK.seedFor(base, i));
  });else {
    var exclude = [];
    for (var t = 0; t < 5; t++) {
      var sel = MK.select(pools, {
        n: set.n,
        numShare: set.numShare,
        subjects: subjects,
        weak: weak,
        weakShare: set.weakShare,
        seed: base + t,
        exclude: exclude
      });
      built = sel.keys.map(function (k, i) {
        return mkBuild(k, MK.seedFor(base, i));
      });
      var bad = sel.keys.filter(function (k, i) {
        return !built[i];
      });
      if (!bad.length) break;
      exclude = exclude.concat(bad);
    }
  }
  var qs = built.filter(Boolean);
  if (!qs.length) return null;
  var nNum = qs.filter(function (q) {
      return q.kind === 'num';
    }).length,
    limit = MK.limitSec(qs.length - nNum, nNum, MK.speedOf(set.speed)),
    now = Date.now();
  var run = MK.cleanRun({
    qs: qs,
    ans: qs.map(function () {
      return null;
    }),
    flag: qs.map(function () {
      return 0;
    }),
    conf: qs.map(function () {
      return null;
    }),
    spent: qs.map(function () {
      return 0;
    }),
    startAt: now,
    endAt: now + limit * 1000,
    limit: limit,
    i: 0,
    count: set.count,
    weakN: qs.filter(function (q) {
      return ws.has(q.k);
    }).length,
    seed: base
  });
  if (!run) return null;
  _mk.run = run;
  _mkEnter = now;
  mkSave(true);
  return run;
}
export function mkFeed(q, ok, conf) {
  var t = q.k[0];
  var meta = {
    src: t
  };
  if (t === 'S') {
    var x = rvStmtOf(q.k);
    if (x) meta = {
      src: 'S',
      pack: x.pk.key,
      sim: x.sim.id,
      id: rvHash(x.s.s),
      name: rvClip(x.s.s, 110)
    };
  }
  rvLog(q.k, ok, meta, conf || undefined);
  if (t === 'F' || t === 'B') rvPrac(q.k, ok);
}
export function mkSubmit(reason) {
  var r = _mk.run;
  if (!r) return null;
  var now = Date.now(),
    t = Math.min(now, r.endAt),
    secs = Math.max(0, Math.min(r.limit, Math.round((t - r.startAt) / 1000)));
  var spent = r.spent.slice();
  if (_mkEnter) {
    var add = Math.max(0, Math.min(1800, Math.round((t - _mkEnter) / 1000)));
    spent[r.i] = (spent[r.i] || 0) + add;
  }
  var ok = r.qs.map(function (q, i) {
    var a = r.ans[i];
    if (a === null || a === undefined) return null;
    if (q.kind === 'mcq') return a === q.m.a;
    var p = mkProblem(q);
    return !!(p && DEP.check(p, a).ok);
  });
  var sum = MK.summary(r.qs, ok, spent, r.conf);
  var last = {
    qs: r.qs,
    ans: r.ans,
    flag: r.flag,
    conf: r.conf,
    spent: spent,
    ok: ok,
    t: t,
    limit: r.limit,
    secs: secs,
    reason: reason === 'time' ? 'time' : 'submitted',
    counted: !!r.count,
    fed: 0
  };
  _mk.hist = MK.cleanHist([].concat(_toConsumableArray(_mk.hist), [MK.histEntry(sum, t, r.limit, last.reason)]));
  _mk.last = last;
  _mk.run = null;
  mkSave(true);
  if (r.count) {
    var n = 0;
    r.qs.forEach(function (q, i) {
      if (ok[i] === null) return;
      try {
        mkFeed(q, ok[i], r.conf[i]);
        n++;
      } catch (e) {}
    });
    last.fed = n;
    mkSave(true);
  }
  return last;
}
export function mkAbandon() {
  _mk.run = null;
  mkSave(true);
}
export function MkProblemText(_ref240) {
  var p = _ref240.p;
  var worded = !!(p.worded && p.words);
  return worded ? React.createElement("p", {
    className: "m-0 text-[14px] leading-relaxed max-w-3xl"
  }, React.createElement(Rx, {
    t: p.words
  })) : React.createElement("dl", {
    className: "m-0 grid gap-x-3 gap-y-0.5 text-[13px]",
    style: {
      gridTemplateColumns: 'fit-content(55%) minmax(0,1fr)'
    }
  }, p.given.map(function (g) {
    return React.createElement(React.Fragment, {
      key: g.k
    }, React.createElement("dt", {
      className: "c"
    }, React.createElement(Rx, {
      t: g.label
    })), React.createElement("dd", {
      className: "m-0 mono"
    }, React.createElement(Rx, {
      t: g.txt ? String(g.val) : DEP.withUnit(g.val, g.unit)
    })));
  }));
}
export var mkTarget = function mkTarget(p) {
  var t = p.target,
    lab = t.unit && t.label.endsWith(' (' + t.unit + ')') ? t.label.slice(0, -(t.unit.length + 3)) : t.label;
  return {
    lab: lab,
    unit: t.unit
  };
};
export function MkQuestion(_ref241) {
  var q = _ref241.q,
    i = _ref241.i,
    ans = _ref241.ans,
    onAns = _ref241.onAns,
    locked = _ref241.locked;
  if (q.kind === 'mcq') {
    var R = q.m.fmt === 'sub' ? Sub : Rx,
      id = 'mk-q' + i;
    return React.createElement("fieldset", {
      className: "m-0 p-0 border-0 min-w-0 grid gap-2 grid-cols-[minmax(0,1fr)]"
    }, React.createElement("legend", {
      className: "text-[14px] leading-snug mb-1 p-0"
    }, q.m.lead && React.createElement("span", {
      className: "d"
    }, q.m.lead, " "), React.createElement(R, {
      t: q.m.stem
    })), q.m.o.map(function (t, j) {
      return React.createElement("label", {
        key: j,
        htmlFor: id + '-o' + j,
        className: "flex items-start gap-2 inset px-2.5 py-2 cursor-pointer text-[13.5px]",
        style: {
          borderColor: ans === j ? 'var(--cyan)' : 'var(--line)'
        }
      }, React.createElement("input", {
        id: id + '-o' + j,
        type: "radio",
        name: id,
        checked: ans === j,
        disabled: locked,
        onChange: function onChange() {
          return onAns(j);
        },
        style: {
          marginTop: 3
        }
      }), React.createElement("span", {
        className: "min-w-0"
      }, React.createElement(R, {
        t: t
      })));
    }));
  }
  var p = mkProblem(q);
  if (!p) return React.createElement("div", {
    className: "inset p-2 d text-[12.5px]"
  }, "This question could not be built. Leave it blank.");
  var _mkTarget = mkTarget(p),
    lab = _mkTarget.lab,
    unit = _mkTarget.unit,
    t = p.target;
  return React.createElement("div", {
    className: "grid grid-cols-[minmax(0,1fr)] gap-3"
  }, React.createElement("div", {
    className: "grid grid-cols-[minmax(0,1fr)] gap-1.5"
  }, React.createElement("div", {
    className: "lab"
  }, p.worded && p.words ? 'Problem' : 'Given'), React.createElement(MkProblemText, {
    p: p
  })), React.createElement("div", {
    className: "grid gap-1.5 grid-cols-[minmax(0,1fr)]"
  }, React.createElement("label", {
    htmlFor: 'mk-ans-' + i,
    className: "text-[13.5px] leading-snug"
  }, React.createElement("span", {
    className: "d"
  }, "Find "), React.createElement("span", {
    className: "font-semibold"
  }, React.createElement(Rx, {
    t: lab
  })), unit && React.createElement("span", {
    className: "d"
  }, " in ", React.createElement(Rx, {
    t: unit
  }))), React.createElement("input", {
    id: 'mk-ans-' + i,
    className: "mono",
    type: "text",
    inputMode: "decimal",
    autoComplete: "off",
    spellCheck: "false",
    value: ans === null ? '' : ans,
    disabled: locked,
    maxLength: 40,
    onChange: function onChange(e) {
      return onAns(e.target.value.trim() ? e.target.value : null);
    },
    style: _objectSpread(_objectSpread({}, F_INPUT), {}, {
      maxWidth: 260
    })
  }), React.createElement("div", {
    className: "d text-[11.5px]"
  }, t.note || dTol(t.unit, t.exact, t.kind), " Plain numbers only, such as 12.5, \u22123 or 1.2e6.")));
}
export function MkSitting(_ref242) {
  var done = _ref242.done;
  var s = useMkStore(),
    run = s.run,
    N = run.qs.length,
    _useState283 = useState(Date.now),
    _useState284 = _slicedToArray(_useState283, 2),
    now = _useState284[0],
    setNow = _useState284[1],
    _useState285 = useState(null),
    _useState286 = _slicedToArray(_useState285, 2),
    ask = _useState286[0],
    setAsk = _useState286[1];
  var _useState287 = useState(function () {
      return Date.now() - run.startAt > 4000 ? 'Welcome back. The clock kept running while you were away.' : '';
    }),
    _useState288 = _slicedToArray(_useState287, 2),
    note = _useState288[0],
    setNote = _useState288[1];
  var prev = useRef(MK.left(run, Date.now()));
  useState(function () {
    if (!_mkEnter) _mkEnter = Date.now();
    return 0;
  });
  useEffect(function () {
    var t = setInterval(function () {
      if (!_mk.run) return;
      var n = Date.now(),
        l = MK.left(_mk.run, n),
        ms = MK.milestone(prev.current, l);
      prev.current = l;
      if (ms) setNote(MK.say(ms));
      setNow(n);
      if (l <= 0) done(mkSubmit('time'));
    }, 500);
    return function () {
      return clearInterval(t);
    };
  }, []);
  useEffect(function () {
    var f = function f() {
      return mkFlush();
    };
    window.addEventListener('pagehide', f);
    return function () {
      return window.removeEventListener('pagehide', f);
    };
  }, []);
  var left = MK.left(run, now),
    i = run.i,
    q = run.qs[i];
  var answered = run.ans.filter(function (a) {
      return a !== null;
    }).length,
    flagged = run.flag.filter(Boolean).length;
  var go = function go(j) {
    if (j < 0 || j >= N || j === run.i) return;
    var n = Date.now(),
      sec = Math.min(1800, Math.max(0, Math.round((n - _mkEnter) / 1000)));
    _mkEnter = n;
    mkPatch(function (r) {
      return _objectSpread(_objectSpread({}, r), {}, {
        spent: r.spent.map(function (v, x) {
          return x === r.i ? v + sec : v;
        }),
        i: j
      });
    });
  };
  var setAt = function setAt(key, v) {
    return mkPatch(function (r) {
      return _objectSpread(_objectSpread({}, r), {}, _defineProperty({}, key, r[key].map(function (a, x) {
        return x === r.i ? v : a;
      })));
    });
  };
  var unanswered = N - answered;
  return React.createElement("div", {
    className: "grid gap-3 grid-cols-[minmax(0,1fr)]"
  }, React.createElement("div", {
    className: "panel p-2 flex flex-wrap items-center gap-x-4 gap-y-2",
    style: {
      position: 'sticky',
      top: 'calc(var(--hh,56px) + env(safe-area-inset-top,0px) + 4px)',
      zIndex: 10,
      background: 'var(--panel)'
    }
  }, React.createElement("div", {
    role: "timer",
    "aria-label": "Time left",
    className: "mono text-[24px] leading-none ".concat(left <= 60 ? 'r' : left <= 300 ? 'a' : 'g')
  }, MK.fmt(left)), React.createElement("div", {
    className: "mono text-[12px] d min-w-0"
  }, "Question ", i + 1, " of ", N, " \xB7 ", answered, " answered \xB7 ", flagged, " flagged"), React.createElement("div", {
    className: "ml-auto flex flex-wrap gap-2"
  }, React.createElement("button", {
    className: "btn on cy",
    onClick: function onClick() {
      return setAsk('submit');
    }
  }, "Submit sitting"))), React.createElement("div", {
    role: "status",
    "aria-live": "polite",
    className: "a text-[13px]",
    style: {
      minHeight: 18
    }
  }, note), ask === 'submit' && React.createElement("div", {
    className: "inset p-3 grid gap-2",
    style: {
      borderColor: 'var(--amber)'
    },
    role: "alertdialog",
    "aria-label": "Submit the sitting"
  }, React.createElement("div", {
    className: "text-[13.5px]"
  }, unanswered ? React.createElement("span", {
    className: "a"
  }, unanswered, " ", unanswered === 1 ? 'question is' : 'questions are', " not answered.") : React.createElement("span", {
    className: "g"
  }, "Every question has an answer."), " ", flagged ? flagged + ' flagged. ' : '', "After you submit, answers cannot be changed."), React.createElement("div", {
    className: "flex flex-wrap gap-2"
  }, React.createElement("button", {
    className: "btn on cy",
    onClick: function onClick() {
      return done(mkSubmit('submitted'));
    }
  }, "Yes, submit and score"), React.createElement("button", {
    className: "btn",
    onClick: function onClick() {
      return setAsk(null);
    }
  }, "Keep working"))), React.createElement("div", {
    className: "grid gap-3 md:grid-cols-[minmax(0,1fr)_230px] grid-cols-[minmax(0,1fr)]"
  }, React.createElement("div", {
    className: "panel p-3 grid gap-3 grid-cols-[minmax(0,1fr)] content-start",
    key: i
  }, React.createElement("div", {
    className: "flex flex-wrap items-center gap-2"
  }, React.createElement("span", {
    className: "mono text-[13px]"
  }, "Question ", i + 1), React.createElement(Pill, {
    color: "var(--cyan)"
  }, q.kind === 'num' ? 'COMPUTATION' : 'RECALL'), React.createElement("span", {
    className: "d text-[12px]"
  }, mkSubjName(q.subj))), React.createElement(MkQuestion, {
    q: q,
    i: i,
    ans: run.ans[i],
    onAns: function onAns(v) {
      return setAt('ans', v);
    }
  }), React.createElement(RvConf, {
    value: run.conf[i],
    locked: false,
    onChange: function onChange(c) {
      return setAt('conf', c);
    }
  }), React.createElement("div", {
    className: "flex flex-wrap gap-2"
  }, React.createElement("button", {
    className: "btn",
    onClick: function onClick() {
      return go(i - 1);
    },
    disabled: i === 0
  }, React.createElement("span", {
    className: "inline-flex items-center gap-1"
  }, React.createElement(Icon, {
    name: "ChevronLeft",
    size: 13
  }), "Previous")), React.createElement("button", {
    className: "btn",
    onClick: function onClick() {
      return go(i + 1);
    },
    disabled: i === N - 1
  }, React.createElement("span", {
    className: "inline-flex items-center gap-1"
  }, "Next", React.createElement(Icon, {
    name: "ChevronRight",
    size: 13
  }))), React.createElement("button", {
    className: "btn ".concat(run.flag[i] ? 'on am' : ''),
    "aria-pressed": !!run.flag[i],
    onClick: function onClick() {
      return setAt('flag', run.flag[i] ? 0 : 1);
    }
  }, React.createElement("span", {
    className: "inline-flex items-center gap-1"
  }, React.createElement(Icon, {
    name: "Flag",
    size: 13
  }), run.flag[i] ? 'Flagged' : 'Flag for later')), React.createElement("button", {
    className: "btn",
    disabled: run.ans[i] === null,
    onClick: function onClick() {
      return setAt('ans', null);
    }
  }, "Clear my answer"))), React.createElement("div", {
    className: "inset p-2 content-start grid gap-2 min-w-0"
  }, React.createElement("div", {
    className: "lab"
  }, "Questions"), React.createElement("div", {
    className: "flex flex-wrap gap-1",
    role: "group",
    "aria-label": "Question palette"
  }, run.qs.map(function (_, x) {
    var a = run.ans[x] !== null,
      f = !!run.flag[x],
      cur = x === i;
    return React.createElement("button", {
      key: x,
      className: "btn mono",
      onClick: function onClick() {
        return go(x);
      },
      "aria-current": cur ? 'true' : undefined,
      "aria-label": "Question ".concat(x + 1, ", ").concat(a ? 'answered' : 'not answered').concat(f ? ', flagged' : ''),
      style: {
        minWidth: 40,
        padding: '4px 0',
        textAlign: 'center',
        borderColor: cur ? 'var(--cyan)' : f ? 'var(--amber)' : a ? 'var(--green)' : 'var(--line)',
        background: a ? '#13241c' : undefined,
        outline: cur ? '1px solid var(--cyan)' : undefined
      }
    }, x + 1, f ? '⚑' : a ? '✓' : '');
  })), React.createElement("div", {
    className: "d text-[11.5px] leading-snug"
  }, "\u2713 answered \xB7 \u2691 flagged. The cyan outline is the question you are on."), React.createElement("div", {
    className: "mt-1"
  }, ask === 'abandon' ? React.createElement("div", {
    className: "grid gap-1.5"
  }, React.createElement("div", {
    className: "text-[12.5px] a"
  }, "Leave without a score? Nothing is saved to your history or the review."), React.createElement("div", {
    className: "flex flex-wrap gap-2"
  }, React.createElement("button", {
    className: "btn",
    onClick: function onClick() {
      mkAbandon();
      done(null);
    }
  }, "Yes, abandon"), React.createElement("button", {
    className: "btn",
    onClick: function onClick() {
      return setAsk(null);
    }
  }, "Keep working"))) : React.createElement("button", {
    className: "btn",
    onClick: function onClick() {
      return setAsk('abandon');
    }
  }, "Abandon this sitting")))));
}
export var mkMin = function mkMin(sec) {
  return MK.fmt(sec);
};
export function MkCorrect(_ref243) {
  var q = _ref243.q;
  if (q.kind === 'mcq') return React.createElement("span", null, React.createElement(Rx, {
    t: q.m.o[q.m.a]
  }));
  var p = mkProblem(q);
  if (!p) return React.createElement("span", null, "\u2013");
  return React.createElement("span", {
    className: "mono"
  }, React.createElement(Rx, {
    t: p.target.label + ' = ' + DEP.withUnit(p.target.ans, p.target.unit)
  }));
}
export function MkReviewItem(_ref244) {
  var last = _ref244.last,
    i = _ref244.i;
  var q = last.qs[i],
    v = last.ok[i],
    a = last.ans[i],
    p = q.kind === 'num' ? mkProblem(q) : null,
    R = q.kind === 'mcq' && q.m.fmt === 'sub' ? Sub : Rx;
  return React.createElement("li", {
    className: "inset p-2.5 grid gap-1.5 text-[13px] min-w-0",
    "data-q": i + 1
  }, React.createElement("div", {
    className: "flex flex-wrap items-center gap-2"
  }, React.createElement("span", {
    className: "mono"
  }, "#", i + 1), React.createElement(Pill, {
    color: v === true ? 'var(--green)' : v === false ? 'var(--red)' : 'var(--amber)'
  }, v === true ? 'RIGHT' : v === false ? 'WRONG' : 'NOT ANSWERED'), last.flag[i] ? React.createElement(Pill, {
    color: "var(--amber)"
  }, "FLAGGED") : null, last.conf[i] && React.createElement("span", {
    className: "d text-[12px]"
  }, {
    g: 'guessing',
    u: 'not sure',
    s: 'sure'
  }[last.conf[i]]), React.createElement("span", {
    className: "d text-[12px]"
  }, mkSubjName(q.subj)), React.createElement("span", {
    className: "mono d text-[11.5px] ml-auto"
  }, last.spent[i], " s")), q.kind === 'mcq' ? React.createElement("div", {
    className: "grid gap-1.5 grid-cols-[minmax(0,1fr)]"
  }, React.createElement("div", {
    className: "leading-snug"
  }, q.m.lead && React.createElement("span", {
    className: "d"
  }, q.m.lead, " "), React.createElement(R, {
    t: q.m.stem
  })), React.createElement("ul", {
    className: "m-0 pl-0 list-none grid gap-1"
  }, q.m.o.map(function (t, j) {
    return React.createElement("li", {
      key: j,
      className: "flex gap-2"
    }, React.createElement("span", {
      className: j === q.m.a ? 'g' : a === j ? 'r' : 'd',
      "aria-label": j === q.m.a ? 'correct answer' : a === j ? 'your answer' : 'option'
    }, j === q.m.a ? '✓' : a === j ? '✗' : '·'), React.createElement("span", {
      className: "min-w-0"
    }, React.createElement(R, {
      t: t
    })));
  }))) : p ? React.createElement("div", {
    className: "grid gap-1.5 grid-cols-[minmax(0,1fr)]"
  }, React.createElement(MkProblemText, {
    p: p
  }), React.createElement("div", null, "Find ", React.createElement("span", {
    className: "font-semibold"
  }, React.createElement(Rx, {
    t: mkTarget(p).lab
  })), p.target.unit && React.createElement("span", {
    className: "d"
  }, " in ", React.createElement(Rx, {
    t: p.target.unit
  })))) : null, React.createElement("div", null, "Your answer: ", a === null ? React.createElement("span", {
    className: "d"
  }, "(none)") : q.kind === 'mcq' ? React.createElement("span", null, React.createElement(R, {
    t: q.m.o[a]
  })) : React.createElement("span", {
    className: "mono"
  }, a)), v !== true && React.createElement("div", null, "Correct answer: ", React.createElement("span", {
    className: "g"
  }, React.createElement(MkCorrect, {
    q: q
  }))), React.createElement("details", null, React.createElement("summary", {
    className: "cursor-pointer c text-[12.5px]"
  }, q.kind === 'num' ? 'Worked solution' : 'Why'), React.createElement("div", {
    className: "mt-1 grid gap-1"
  }, q.kind === 'mcq' ? React.createElement("div", {
    className: "text-[12.5px] leading-relaxed"
  }, React.createElement(R, {
    t: q.m.why || 'No explanation is stored for this question.'
  })) : (p ? DEP.steps(p) : []).map(function (w, x) {
    return React.createElement("div", {
      key: x,
      className: "mono text-[12.5px] leading-relaxed break-words",
      style: {
        whiteSpace: 'pre-wrap'
      }
    }, React.createElement(Rx, {
      t: w
    }));
  }))));
}
export function MkResults(_ref245) {
  var last = _ref245.last,
    set = _ref245.set,
    hist = _ref245.hist,
    again = _ref245.again,
    retake = _ref245.retake,
    home = _ref245.home;
  var _useState289 = useState('miss'),
    _useState290 = _slicedToArray(_useState289, 2),
    f = _useState290[0],
    setF = _useState290[1],
    _useState291 = useState(15),
    _useState292 = _slicedToArray(_useState291, 2),
    more = _useState292[0],
    setMore = _useState292[1];
  var sum = useMemo(function () {
    return MK.summary(last.qs, last.ok, last.spent, last.conf);
  }, [last]);
  var pct = Math.round(sum.pct),
    target = set.target,
    pass = pct >= target;
  var idx = last.qs.map(function (_, i) {
      return i;
    }).filter(function (i) {
      return f === 'all' || (f === 'flag' ? last.flag[i] : last.ok[i] !== true);
    }),
    shown = idx.slice(0, more);
  var prevH = hist.length > 1 ? hist[hist.length - 2] : null,
    prevPct = prevH ? Math.round(prevH.right / prevH.n * 100) : null;
  var cats = MK_SUBJ.filter(function (c) {
      return sum.by[c];
    }),
    weakest = cats.filter(function (c) {
      return sum.by[c].n >= 2;
    }).sort(function (a, b) {
      return sum.by[a].right / sum.by[a].n - sum.by[b].right / sum.by[b].n;
    })[0];
  var missedKeys = last.qs.filter(function (_, i) {
    return last.ok[i] !== true;
  }).map(function (q) {
    return q.k;
  });
  var kd = sum.kind;
  return React.createElement("div", {
    className: "grid gap-4 grid-cols-[minmax(0,1fr)]"
  }, React.createElement(Box, {
    title: "Result",
    right: React.createElement(React.Fragment, null, React.createElement("button", {
      className: "btn",
      onClick: home
    }, "Back to mock exam home"))
  }, last.reason === 'time' && React.createElement("div", {
    className: "a text-[13.5px] mb-2",
    role: "status"
  }, "Time ran out. The sitting was scored with the answers saved at that moment."), React.createElement(RoGrid, null, React.createElement(Readout, {
    label: "Score",
    value: pct + ' %',
    color: pass ? 'g' : 'a',
    big: true,
    hint: "Right answers divided by all questions. A question left blank counts as wrong."
  }), React.createElement(Readout, {
    label: "Right",
    value: sum.right + ' of ' + sum.n,
    color: "c",
    big: true
  }), React.createElement(Readout, {
    label: "Not answered",
    value: String(sum.blank),
    color: sum.blank ? 'a' : 'g',
    big: true
  }), React.createElement(Readout, {
    label: "Time used",
    value: mkMin(last.secs),
    unit: 'of ' + mkMin(last.limit),
    color: "c",
    big: true,
    hint: 'About ' + Math.round(sum.avg) + ' s per question on the questions viewed'
  })), React.createElement("div", {
    className: "text-[13.5px] mt-3",
    role: "status"
  }, React.createElement("span", {
    className: pass ? 'g font-semibold' : 'a font-semibold'
  }, pass ? 'At or above' : 'Below', " your pass mark of ", target, " %."), prevPct !== null && React.createElement("span", {
    className: "d"
  }, " Your previous sitting scored ", prevPct, " %: ", React.createElement("span", {
    className: pct >= prevPct ? 'g' : 'a'
  }, pct >= prevPct ? 'up ' : 'down ', Math.abs(pct - prevPct), " points"), ".")), React.createElement(Note, null, "The pass mark is the one you set; 70 % is a placeholder and not the official passing rating. This is a practice sitting built from this app's own question banks."), React.createElement("div", {
    className: "flex flex-wrap gap-2 mt-3"
  }, React.createElement("button", {
    className: "btn on cy",
    onClick: again
  }, React.createElement("span", {
    className: "inline-flex items-center gap-1"
  }, React.createElement(Icon, {
    name: "Play",
    size: 13
  }), "New sitting")), missedKeys.length > 0 && React.createElement("button", {
    className: "btn",
    onClick: function onClick() {
      return retake(missedKeys);
    }
  }, "Sit the ", missedKeys.length, " missed again (new numbers)"))), React.createElement(Box, {
    title: "Score by subject"
  }, React.createElement("div", {
    className: "grid gap-2 grid-cols-[minmax(0,1fr)]"
  }, cats.map(function (c) {
    var b = sum.by[c],
      a = b.right / b.n;
    return React.createElement("div", {
      key: c,
      className: "grid items-center gap-2 text-[12.5px]",
      style: {
        gridTemplateColumns: 'minmax(0,1fr) 130px'
      },
      "data-subject": c
    }, React.createElement("div", {
      className: "min-w-0"
    }, React.createElement("div", {
      className: "truncate"
    }, mkSubjName(c)), React.createElement("div", {
      className: "h-2.5 rounded-sm mt-0.5",
      style: {
        background: '#12171c'
      }
    }, React.createElement("div", {
      className: "h-full rounded-sm",
      style: {
        width: Math.round(a * 100) + '%',
        background: a < 0.6 ? 'var(--red)' : a < 0.8 ? 'var(--amber)' : 'var(--green)'
      }
    }))), React.createElement("div", {
      className: "mono text-right"
    }, Math.round(a * 100), " % ", React.createElement("span", {
      className: "d"
    }, "(", b.right, "/", b.n, b.blank ? ', ' + b.blank + ' blank' : '', ")")));
  })), weakest && React.createElement("div", {
    className: "text-[13px] mt-3",
    role: "status"
  }, "Lowest subject: ", React.createElement("b", null, mkSubjName(weakest)), " at ", Math.round(sum.by[weakest].right / sum.by[weakest].n * 100), " % (", sum.by[weakest].right, " of ", sum.by[weakest].n, ")."), React.createElement(Note, null, "With few questions in a subject one answer moves its percentage a lot, so read subjects with fewer than five questions as a hint only.")), React.createElement("div", {
    className: "grid gap-4 md:grid-cols-2 grid-cols-[minmax(0,1fr)]"
  }, React.createElement(Box, {
    title: "Computations and recall"
  }, React.createElement(MiniTable, {
    cols: ['Type', 'Right', 'Of', 'Blank'],
    rows: [['Computations', kd.num.right, kd.num.n, kd.num.blank], ['Recall', kd.mcq.right, kd.mcq.n, kd.mcq.blank]]
  })), React.createElement(Box, {
    title: "How sure you said you were"
  }, sum.conf.s.n + sum.conf.u.n + sum.conf.g.n ? React.createElement(MiniTable, {
    cols: ['You said', 'Right', 'Of'],
    rows: [['Sure', sum.conf.s.right, sum.conf.s.n], ['Not sure', sum.conf.u.right, sum.conf.u.n], ['Guessing', sum.conf.g.right, sum.conf.g.n]]
  }) : React.createElement("div", {
    className: "d text-[13px]"
  }, "You did not mark how sure you were on any answered question."))), React.createElement(Box, {
    title: "Where the time went"
  }, React.createElement("div", {
    className: "text-[13px]"
  }, "Average ", Math.round(sum.avg), " s per question. ", sum.slow.length > 0 && React.createElement("span", null, "Slowest: ", sum.slow.map(function (x) {
    return '#' + (x.i + 1) + ' (' + x.s + ' s)';
  }).join(', '), ".")), React.createElement(Note, null, "Time is counted while a question is on screen and is rounded to whole seconds; going back to a question adds to it.")), React.createElement(Box, {
    title: "What was added to the review"
  }, last.counted ? React.createElement("div", {
    className: "text-[13px] leading-relaxed",
    role: "status"
  }, last.fed, " answered ", last.fed === 1 ? 'question was' : 'questions were', " written into Section 11 as first-check results. Skills you missed come back in about 10 minutes; a right answer you marked as a guess does not move a skill up. Questions left blank were not logged, because they show nothing about what you know.") : React.createElement("div", {
    className: "text-[13px] d",
    role: "status"
  }, "You switched off counting for this sitting, so nothing was added to Section 11."), React.createElement("button", {
    className: "btn mt-2",
    onClick: function onClick() {
      if (!commsShow('m11')) {
        var e = document.getElementById('m11');
        if (e) e.scrollIntoView({
          behavior: 'smooth'
        });
      }
    }
  }, "Open the Weak-spots review")), React.createElement(Box, {
    title: "Your answers",
    right: React.createElement(Seg, {
      label: "Show",
      value: f,
      options: [['miss', 'Missed (' + (sum.n - sum.right) + ')'], ['flag', 'Flagged (' + last.flag.filter(Boolean).length + ')'], ['all', 'All (' + sum.n + ')']],
      onChange: function onChange(v) {
        setF(v);
        setMore(15);
      }
    })
  }, idx.length ? React.createElement(React.Fragment, null, React.createElement("ul", {
    className: "m-0 p-0 list-none grid gap-2 grid-cols-[minmax(0,1fr)]"
  }, shown.map(function (i) {
    return React.createElement(MkReviewItem, {
      key: i,
      last: last,
      i: i
    });
  })), idx.length > shown.length && React.createElement("button", {
    className: "btn mt-2",
    onClick: function onClick() {
      return setMore(function (m) {
        return m + 15;
      });
    }
  }, "Show 15 more (", idx.length - shown.length, " left)")) : React.createElement("div", {
    className: "g text-[13.5px]",
    role: "status"
  }, f === 'miss' ? 'Nothing to show: every question was right.' : 'No flagged questions.')));
}
export function MkHistory(_ref246) {
  var hist = _ref246.hist,
    target = _ref246.target;
  var _useBoxW11 = useBoxW(),
    _useBoxW12 = _slicedToArray(_useBoxW11, 2),
    ref = _useBoxW12[0],
    w = _useBoxW12[1],
    tight = w > 0 && w < 420,
    h = hist.slice(-10);
  if (!hist.length) return React.createElement("div", {
    className: "d text-[13px]"
  }, "No sitting yet. Your scores will appear here.");
  var pc = function pc(x) {
      return Math.round(x.right / x.n * 100);
    },
    dt = function dt(t) {
      return new Date(t).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric'
      });
    };
  return React.createElement("div", {
    ref: ref,
    className: "grid gap-3 min-w-0"
  }, React.createElement("div", {
    className: "flex items-end gap-1",
    style: {
      height: 112
    },
    role: "img",
    "aria-label": 'Mock exam scores, oldest first: ' + h.map(function (x) {
      return dt(x.t) + ' ' + pc(x) + ' percent';
    }).join(', ') + '. Pass mark ' + target + ' percent.'
  }, h.map(function (x, i) {
    var a = pc(x);
    return React.createElement("div", {
      key: i,
      className: "flex-1 flex flex-col items-center justify-end gap-0.5 min-w-0",
      style: {
        height: '100%'
      },
      title: "".concat(dt(x.t), ": ").concat(a, " % (").concat(x.right, " of ").concat(x.n, ")")
    }, React.createElement("span", {
      className: "mono text-[10px]"
    }, a), React.createElement("div", {
      className: "w-full rounded-sm",
      style: {
        height: Math.max(3, a * 0.6),
        background: a >= target ? 'var(--green)' : a >= target - 15 ? 'var(--amber)' : 'var(--red)'
      }
    }), React.createElement("span", {
      className: "d mono",
      style: {
        fontSize: 10
      }
    }, tight && i % 2 ? '' : dt(x.t)));
  })), React.createElement(MiniTable, {
    minW: 520,
    cols: ['Date', 'Score', 'Right', 'Blank', 'Time used', 'Lowest subject'],
    rows: hist.slice(-8).reverse().map(function (x) {
      var low = Object.keys(x.subj).filter(function (s) {
        return x.subj[s][0] >= 2;
      }).sort(function (a, b) {
        return x.subj[a][1] / x.subj[a][0] - x.subj[b][1] / x.subj[b][0];
      })[0];
      return [dt(x.t) + (x.reason === 'time' ? ' (time up)' : ''), React.createElement("span", {
        className: pc(x) >= target ? 'g' : 'a'
      }, pc(x), " %"), x.right + '/' + x.n, x.blank, mkMin(x.secs) + ' of ' + mkMin(x.limit), low ? mkSubjName(low).replace(/ \(.*/, '') : '–'];
    })
  }), React.createElement(Note, null, "Bars are the share right in each sitting (green at or above your pass mark of ", target, " %, amber within 15 points, red below). The last ", MK.HIST, " sittings are kept in this browser only."));
}
export function MkSetup(_ref247) {
  var start = _ref247.start,
    showLast = _ref247.showLast;
  var s = useMkStore(),
    rs = useRvStore(),
    set = s.set,
    pools = mkPools(),
    avail = MK_SUBJ.filter(function (c) {
      return mkAvail(c) > 0;
    }),
    chosen = set.subjects || avail;
  var _useState293 = useState(''),
    _useState294 = _slicedToArray(_useState293, 2),
    err = _useState294[0],
    setErr = _useState294[1],
    _useState295 = useState(String(set.target)),
    _useState296 = _slicedToArray(_useState295, 2),
    tg = _useState296[0],
    setTg = _useState296[1];
  var upd = function upd(p) {
    _mk.set = MK.cleanSet(_objectSpread(_objectSpread({}, _mk.set), p), MK_SUBJ);
    mkSave(true);
  };
  var tick = function tick(c) {
    var n = chosen.includes(c) ? chosen.filter(function (x) {
      return x !== c;
    }) : [].concat(_toConsumableArray(chosen), [c]);
    if (!n.length) return;
    upd({
      subjects: n.length === avail.length ? null : n
    });
  };
  var weak = mkWeakKeys(),
    pre = MK.select(pools, {
      n: set.n,
      numShare: set.numShare,
      subjects: chosen,
      weak: weak,
      weakShare: set.weakShare,
      seed: 1
    });
  var limit = MK.limitSec(pre.nMcq, pre.nNum, MK.speedOf(set.speed));
  var poolSet = new Set();
  chosen.forEach(function (c) {
    return ['num', 'mcq'].forEach(function (kd) {
      return (pools[kd][c] || []).forEach(function (k) {
        return poolSet.add(k);
      });
    });
  });
  var weakIn = weak.filter(function (k) {
    return poolSet.has(k);
  }).length;
  var exMs = rvExamMs(rs),
    now = Date.now(),
    days = exMs > now ? Math.ceil((exMs - now) / RV.DAY) : null;
  var go = function go() {
    var r = start(chosen);
    if (!r) setErr('No question could be built from the subjects you ticked. Tick more subjects.');else setErr('');
  };
  var lastPct = s.hist.length ? Math.round(s.hist[s.hist.length - 1].right / s.hist[s.hist.length - 1].n * 100) : null;
  return React.createElement(Box, {
    title: "Set up a sitting"
  }, React.createElement("div", {
    className: "grid gap-4 grid-cols-[minmax(0,1fr)]"
  }, React.createElement("div", {
    className: "max-w-3xl text-[13.5px] leading-relaxed d"
  }, "A board-style sitting: one run against a clock, questions from every ticked subject mixed together, no feedback until you submit, and an overall score with a breakdown by subject. You can move between questions, flag some for later and change answers until you submit or time runs out."), days !== null && React.createElement("div", {
    className: "text-[13px]",
    role: "status"
  }, rs.exam && rs.exam.name ? rs.exam.name : 'Your exam', " is in ", React.createElement("b", {
    className: "a"
  }, days, " ", days === 1 ? 'day' : 'days'), " (date from Section 11). ", s.hist.length ? 'You have sat ' + s.hist.length + ' mock ' + (s.hist.length === 1 ? 'sitting' : 'sittings') + '; the last scored ' + lastPct + ' %.' : 'You have not sat a mock sitting yet.'), React.createElement("div", {
    className: "grid gap-4 md:grid-cols-2 grid-cols-[minmax(0,1fr)]"
  }, React.createElement(Seg, {
    label: "Questions",
    value: set.n,
    options: MK.LENGTHS.map(function (n) {
      return [n, String(n)];
    }),
    onChange: function onChange(v) {
      return upd({
        n: v
      });
    }
  }), React.createElement(Seg, {
    label: "Mix",
    value: set.numShare,
    options: [[0, 'Recall only'], [0.35, 'Mixed'], [0.6, 'Computation-heavy'], [1, 'Computations only']],
    onChange: function onChange(v) {
      return upd({
        numShare: v
      });
    }
  }), React.createElement(Seg, {
    label: "Pace",
    value: set.speed,
    options: MK.SPEEDS.map(function (x) {
      return [x[0], x[1]];
    }),
    onChange: function onChange(v) {
      return upd({
        speed: v
      });
    }
  }), React.createElement(Seg, {
    label: 'From my weak spots' + (weak.length ? ' (' + weakIn + ' available)' : ''),
    value: set.weakShare,
    options: [[0, 'Do not favour'], [0.4, 'About 40 %'], [0.7, 'About 70 %']],
    onChange: function onChange(v) {
      return upd({
        weakShare: v
      });
    }
  })), React.createElement("fieldset", {
    className: "m-0 p-0 border-0 min-w-0"
  }, React.createElement("legend", {
    className: "lab mb-1 p-0"
  }, "Subjects"), React.createElement("div", {
    className: "grid gap-1.5 md:grid-cols-2 grid-cols-[minmax(0,1fr)]"
  }, avail.map(function (c) {
    return React.createElement(Check, {
      key: c,
      id: 'mk-s-' + c,
      label: mkSubjName(c),
      hint: (pools.num[c] || []).length ? (pools.num[c] || []).length + ' computation types, ' + (pools.mcq[c] || []).length + ' recall questions' : 'recall only: ' + (pools.mcq[c] || []).length + ' questions',
      value: chosen.includes(c),
      onChange: function onChange() {
        return tick(c);
      }
    });
  }))), React.createElement("div", {
    className: "grid gap-3 md:grid-cols-2 grid-cols-[minmax(0,1fr)] items-end"
  }, React.createElement(Check, {
    id: "mk-count",
    label: "Add my answers to the Weak-spots review",
    hint: "Each answered question is logged once, when you submit, as a first-check result.",
    value: set.count,
    onChange: function onChange(v) {
      return upd({
        count: v
      });
    }
  }), React.createElement("div", {
    className: "grid gap-1"
  }, React.createElement("label", {
    htmlFor: "mk-target",
    className: "lab"
  }, "My pass mark (%)"), React.createElement("input", {
    id: "mk-target",
    type: "number",
    min: 1,
    max: 100,
    step: 1,
    value: tg,
    onChange: function onChange(e) {
      setTg(e.target.value);
      var v = Math.floor(Number(e.target.value));
      if (e.target.value !== '' && v >= 1 && v <= 100) upd({
        target: v
      });
    },
    onBlur: function onBlur() {
      return setTg(String(_mk.set.target));
    },
    style: _objectSpread(_objectSpread({}, F_INPUT), {}, {
      maxWidth: 110
    })
  }))), React.createElement("div", {
    className: "inset p-3 grid gap-1.5",
    role: "status"
  }, React.createElement("div", {
    className: "text-[14px]"
  }, React.createElement("b", null, pre.keys.length, " questions"), " ", React.createElement("span", {
    className: "d"
  }, "(", pre.nNum, " ", pre.nNum === 1 ? 'computation' : 'computations', ", ", pre.nMcq, " recall)"), " in ", React.createElement("b", {
    className: "c mono"
  }, MK.fmt(limit))), React.createElement("div", {
    className: "d text-[12.5px]"
  }, pre.weakN ? 'About ' + pre.weakN + ' of them come from skills the review marks as weak or due. ' : weak.length ? '' : 'The review has no weak spots yet, so the questions are balanced across the subjects. ', "Time is ", MK.PACE.mcq / 60, " minute per recall question and ", MK.PACE.num / 60, " per computation at standard pace, rounded to whole minutes (at least 5).")), React.createElement("div", {
    className: "flex flex-wrap items-center gap-2"
  }, React.createElement("button", {
    className: "btn on cy",
    onClick: go,
    disabled: !pre.keys.length
  }, React.createElement("span", {
    className: "inline-flex items-center gap-1"
  }, React.createElement(Icon, {
    name: "Timer",
    size: 14
  }), "Start the sitting")), s.last && React.createElement("button", {
    className: "btn",
    onClick: showLast
  }, "See the last sitting\u2019s results"), err && React.createElement("span", {
    className: "a text-[13px]",
    role: "alert"
  }, err)), React.createElement(Note, null, "The clock follows the system time, so closing the page does not stop it. Reopen the page and the sitting resumes; if time ran out while it was closed, it is scored with the answers saved so far.")));
}
export function MockExam() {
  var s = useMkStore(),
    _useState297 = useState('home'),
    _useState298 = _slicedToArray(_useState297, 2),
    view = _useState298[0],
    setView = _useState298[1];
  useEffect(function () {
    var r = _mk.run;
    if (r && MK.left(r, Date.now()) <= 0) {
      mkSubmit('time');
      setView('results');
    }
  }, []);
  var done = function done(l) {
    return setView(l ? 'results' : 'home');
  };
  var start = function start(subjects) {
    var r = mkStart(s.set, subjects);
    if (r) setView('home');
    return r;
  };
  var retake = function retake(keys) {
    var r = mkStart(s.set, null, keys);
    if (r) setView('home');
    return r;
  };
  return React.createElement("div", {
    className: "p-3 md:p-4 min-w-0 grid gap-4 grid-cols-[minmax(0,1fr)]"
  }, s.run ? React.createElement(MkSitting, {
    done: done
  }) : view === 'results' && s.last ? React.createElement(MkResults, {
    last: s.last,
    set: s.set,
    hist: s.hist,
    again: function again() {
      return setView('home');
    },
    retake: retake,
    home: function home() {
      return setView('home');
    }
  }) : React.createElement(React.Fragment, null, React.createElement(MkSetup, {
    start: start,
    showLast: function showLast() {
      return setView('results');
    }
  }), React.createElement(Box, {
    title: "Your sittings"
  }, React.createElement(MkHistory, {
    hist: s.hist,
    target: s.set.target
  })), React.createElement(Box, {
    title: "Notes and limits"
  }, React.createElement("ul", {
    className: "m-0 pl-4 grid gap-1 text-[12.5px] leading-snug d"
  }, React.createElement("li", null, "This is a practice sitting, not the official board examination. The number of questions, the time per question and the mix of subjects are teaching defaults that you can change. They are not taken from any official exam specification."), React.createElement("li", null, "Questions come from this app's own banks: formula and bench computations (accepted within 1 %, or 0.15 dB for decibel answers), lesson check questions, glossary and confusable-term questions, and true-or-false cards. Design problems, lab challenges and find-the-mistake have several steps, so they are left to Sections 9, 10 and 11."), React.createElement("li", null, "An unanswered question counts as wrong in the score. It is not logged in Section 11."), React.createElement("li", null, "Your sittings and settings are kept in this browser only and are not part of the Section 11 export code."), React.createElement("li", null, "The score is a practice indicator. Its subject figures rest on few questions, so use them to choose what to study, not to predict a result.")))));
}
