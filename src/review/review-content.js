// Weak-spots review: enumerating, describing and regenerating reviewed items from every content table
// Recovered from CommsLab v34 (main script lines 38727-39080).
import { NR } from '../derivation/notes-review.js';
import { RV, rvClip, rvHash, useRvStore } from './review-store.js';
import { MP, mpSecName } from '../specialty/more-practice.js';
import { SPEC_PACK } from '../specialty/ui.js';
import { LAB_PACK } from '../labs/lab-hub.js';
import { BP } from '../bench/bench-data.js';
import { dGet, dSet } from '../practice/practice-ui.js';
import { CF_Q, DEP, MISC } from '../practice/problem-data.js';
import { FORMS } from '../reference/formula-data.js';
import { GL } from '../learn/glossary-data.js';
import { LESSONS } from '../learn/course-content.js';
import { useEffect, useState } from '../core/react-hooks.js';
import { _objectSpread, _slicedToArray, _toConsumableArray } from '../core/helpers.js';

export function rvUniverse() {
  var o = {
    P: 0,
    M: 0,
    D: 0,
    T: 0,
    B: Object.keys(BP.T).length,
    L: null,
    X: CF_Q.length,
    N: NR.keys().length + NR.mcqKeys().length
  };
  FORMS.forEach(function (f) {
    if (DEP.has(f.id) && o[f.s] !== undefined) o[f.s]++;
  });
  GL.forEach(function (g) {
    if (o[g.s] !== undefined) o[g.s]++;
  });
  DEP.design.forEach(function (d) {
    if (o[d.s] !== undefined) o[d.s]++;
  });
  LESSONS.forEach(function (l) {
    if (o[l.track] !== undefined) o[l.track]++;
  });
  Object.keys(MISC).forEach(function (k) {
    if (/^[PMDTB]-/.test(k)) o[k[0]]++;
  });
  return o;
}
export var rvCompKeys = function rvCompKeys(c) {
  return ['M:' + c.id].concat(_toConsumableArray((c.lessons || []).map(function (l) {
    return 'L:' + l;
  })), _toConsumableArray((c.terms || []).map(function (t) {
    return 'G:' + t;
  })));
};
export function useRvDue() {
  var s = useRvStore(),
    _useState243 = useState(0),
    _useState244 = _slicedToArray(_useState243, 2),
    t = _useState244[1];
  useEffect(function () {
    var i = setInterval(function () {
      return t(function (x) {
        return x + 1;
      });
    }, 60000);
    return function () {
      return clearInterval(i);
    };
  }, []);
  var now = Date.now();
  var n = 0;
  Object.keys(s.items).forEach(function (k) {
    if (RV.isDue(s.items[k], now) && rvDescribe(k, s.items[k])) n++;
  });
  return n;
}
export var rvPacks = function rvPacks() {
  return [LAB_PACK, SPEC_PACK];
};
export var rvPack = function rvPack(k) {
  return rvPacks().find(function (p) {
    return p && p.key === k;
  });
};
export function rvDescribe(key, r) {
  try {
    var t = key[0],
      id = key.slice(2);
    if (t === 'F') {
      var f = FORMS.find(function (x) {
        return x.id === id;
      });
      return f ? {
        name: f.name,
        src: 'Formula',
        where: 'Section 7',
        tone: 'var(--cyan)'
      } : null;
    }
    if (t === 'B') {
      var b = BP.T[id];
      return b ? {
        name: b.name,
        src: 'Bench',
        where: 'Section ' + String(b.sec).replace(/^m/, ''),
        tone: 'var(--amber)'
      } : null;
    }
    if (t === 'C') {
      var m = r && r.meta || {},
        pk = rvPack(m.pack);
      if (!pk || !pk.gens || !pk.gens[m.sim]) return null;
      var sm = pk.sims.find(function (x) {
        return x.id === m.sim;
      });
      return {
        name: m.name || m.id,
        src: 'Challenge',
        where: (pk.key === 'comms-spec-v1' ? 'Section 10 · ' : 'Section 9 · ') + (sm ? sm.name : m.sim),
        tone: 'var(--green)'
      };
    }
    if (t === 'I') {
      var _m3 = r && r.meta || {},
        _pk = rvPack(_m3.pack),
        ind = _pk && _pk.ind && _pk.ind.find(function (x) {
          return x.id === _m3.ind;
        });
      if (!ind) return null;
      return {
        name: _m3.name || ind.name,
        src: 'Brief',
        where: (_pk.key === 'comms-spec-v1' ? 'Section 10 · ' : 'Section 9 · ') + ind.name + ' brief',
        tone: 'var(--green)'
      };
    }
    if (t === 'D') {
      var d = DEP.design.find(function (x) {
        return x.id === id;
      });
      return d ? {
        name: d.title,
        src: 'Design',
        where: 'Design problem ' + d.id,
        tone: 'var(--green)'
      } : null;
    }
    if (t === 'L') {
      var l = LESSONS.find(function (x) {
        return x.id === id;
      });
      return l ? {
        name: l.title,
        src: 'Lesson',
        where: 'Section 5 · lesson ' + id,
        tone: 'var(--cyan)'
      } : null;
    }
    if (t === 'G') {
      var e = GL.find(function (x) {
        return x.t === id;
      });
      return e ? {
        name: e.t,
        src: 'Glossary',
        where: 'Section 8 · name the term',
        tone: 'var(--cyan)'
      } : null;
    }
    if (t === 'X') {
      var q = CF_Q.find(function (x) {
        return rvHash(x.q) === id;
      });
      return q ? {
        name: rvClip(q.q, 90),
        src: 'Confusable',
        where: 'Section 8 · which one?',
        tone: 'var(--amber)'
      } : null;
    }
    if (t === 'M') {
      var _m4 = MISC[id];
      return _m4 ? {
        name: rvClip(_m4.s, 110),
        src: 'True/false',
        where: 'Section 6 · competency ' + id,
        tone: 'var(--amber)'
      } : null;
    }
    if (t === 'S') {
      var _q = rvStmtOf(key);
      return _q ? {
        name: rvClip(_q.s.s, 110),
        src: 'True/false',
        where: mpSecName(_q.pk) + _q.sim.name + ' · true or false',
        tone: 'var(--amber)'
      } : null;
    }
    if (t === 'K') {
      var _m5 = r && r.meta || {},
        _pk2 = rvPack(_m5.pack);
      if (!_pk2 || !_pk2.gens || !_pk2.gens[_m5.sim] || !_m5.id) return null;
      var _sm = _pk2.sims.find(function (x) {
        return x.id === _m5.sim;
      });
      return {
        name: _m5.name || _m5.id,
        src: 'Mistake',
        where: mpSecName(_pk2) + (_sm ? _sm.name : _m5.sim) + ' · find the mistake',
        tone: 'var(--amber)'
      };
    }
    if (t === 'N') return NR.describe(key);
    if (t === 'U') {
      var _m6 = r && r.meta || {},
        _pk3 = rvPack(_m6.pack),
        _d6 = MP.designOf(_m6.sim);
      if (!_pk3 || !_d6) return null;
      var _sm2 = _pk3.sims.find(function (x) {
        return x.id === _m6.sim;
      });
      return {
        name: _d6.title,
        src: 'Design',
        where: mpSecName(_pk3) + (_sm2 ? _sm2.name : _m6.sim) + ' · design problem',
        tone: 'var(--green)'
      };
    }
  } catch (e) {}
  return null;
}
export function rvStmtOf(key) {
  var _key$slice$split = key.slice(2).split(':'),
    _key$slice$split2 = _slicedToArray(_key$slice$split, 3),
    pkk = _key$slice$split2[0],
    sim = _key$slice$split2[1],
    h = _key$slice$split2[2],
    pk = rvPack(pkk);
  if (!pk || !MP.tf[sim]) return null;
  var s = MP.tf[sim].find(function (x) {
      return rvHash(x.s) === h;
    }),
    sm = pk.sims.find(function (x) {
      return x.id === sim;
    });
  return s && sm ? {
    s: s,
    pk: pk,
    sim: sm
  } : null;
}
export var rvMake = function rvMake(key, seed) {
  var id = key.slice(2);
  try {
    if (key[0] === 'N') return NR.make(key, seed);
    if (key[0] === 'B') return BP.make(id, seed);
    var p = DEP.make(id, seed);
    return p && p.words && seed % 2 === 1 ? _objectSpread(_objectSpread({}, p), {}, {
      worded: true
    }) : p;
  } catch (e) {
    return null;
  }
};
export function rvGenFor(pk, sim, id) {
  var g = pk.gens[sim];
  return function (seed) {
    for (var k = 0; k < 400; k++) {
      var c = g(seed + k * 7);
      if (c && c.id === id) return c;
    }
    return g(seed);
  };
}
export function rvPrac(key, ok) {
  var id = key.slice(2),
    all = _objectSpread({}, dGet('prac', {})),
    s = all[id] || {
      n: 0,
      ok: 0
    };
  all[id] = {
    n: s.n + 1,
    ok: s.ok + (ok ? 1 : 0)
  };
  dSet('prac', all);
}
