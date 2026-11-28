// Weak-spots review: spaced-repetition model and saved state
// Recovered from CommsLab v34 (main script lines 38101-38847).
import { BP } from '../bench/bench-data.js';
import { dGet } from '../practice/practice-ui.js';
import { DEP } from '../practice/problem-data.js';
import { FORMS } from '../reference/formula-data.js';
import { GL } from '../learn/glossary-data.js';
import { LESSONS, TRACKS } from '../learn/course-content.js';
import { useEffect, useState } from '../core/react-hooks.js';
import { _objectSpread, _slicedToArray, _toConsumableArray, _typeof } from '../core/helpers.js';

export var RV_KEY = 'comms-review-v1';
export var RV = {
  DAY: 86400000,
  AGAIN: 10 * 60000,
  STEPS: [1, 3, 7, 14, 30],
  BOX: [0, 1, 3, 7, 14, 30],
  EZ0: 2.5,
  EZMIN: 1.3,
  EZMAX: 3,
  EZUP: 0.05,
  EZDOWN: 0.2,
  MAXIV: 90,
  KEEP: 120,
  clamp: function clamp(x, a, b) {
    return Math.min(b, Math.max(a, x));
  },
  isDue: function isDue(r, now) {
    return !r.last || r.due <= now;
  },
  acc: function acc(r) {
    var h = (r.h || []).slice(-5);
    return (h.reduce(function (a, b) {
      return a + b;
    }, 0) + 1) / (h.length + 2);
  },
  weak: function weak(r) {
    return RV.acc(r) < 0.6;
  },
  fresh: function fresh() {
    return {
      n: 0,
      ok: 0,
      box: 0,
      due: 0,
      last: 0,
      h: [],
      lapses: 0,
      iv: 0,
      ez: RV.EZ0,
      back: 0
    };
  },
  boxOf: function boxOf(iv) {
    if (!(iv > 0)) return 0;
    var b = 0;
    RV.STEPS.forEach(function (s) {
      if (s <= iv) b++;
    });
    return Math.max(1, b);
  },
  next: function next(r0, ok, now, conf, exam) {
    conf = conf === 'g' || conf === 's' ? conf : 'u';
    var r = _objectSpread(_objectSpread({}, RV.fresh()), r0 || {});
    r.h = _toConsumableArray(r.h || []);
    if (r0 && r0.iv === undefined) r.iv = RV.BOX[r0.box] || 0;
    var due = RV.isDue(r, now),
      upc = exam > now;
    r.n += 1;
    r.ok += ok ? 1 : 0;
    r.h.push(ok && conf !== 'g' ? 1 : 0);
    if (r.h.length > 10) r.h = r.h.slice(-10);
    var fit = function fit(iv) {
      if (upc) {
        var dl = (exam - now) / RV.DAY;
        iv = Math.min(iv, Math.max(1, Math.floor(dl / 2)));
      }
      return iv;
    };
    var place = function place(iv) {
      r.iv = iv;
      r.box = RV.boxOf(iv);
      r.due = now + iv * RV.DAY;
      if (upc && r.due > exam - RV.DAY) r.due = Math.max(now + 6 * 3600000, exam - RV.DAY);
    };
    if (ok) {
      if (due) {
        if (conf === 'g') {
          place(fit(1));
          r.back = 0;
          r.ez = Math.max(RV.EZMIN, +(r.ez - 0.1).toFixed(3));
        } else {
          var iv;
          if (!(r.iv > 0)) iv = r.back > 0 ? r.back : 1;else if (r.iv < 3) iv = 3;else {
            var late = 1 + 0.5 * RV.clamp((now - r.due) / (r.iv * RV.DAY), 0, 1);
            iv = Math.round(r.iv * r.ez * late);
          }
          iv = fit(RV.clamp(iv, 1, RV.MAXIV));
          place(iv);
          r.back = 0;
          r.ez = Math.min(RV.EZMAX, +(r.ez + RV.EZUP * (conf === 's' ? 2 : 1)).toFixed(3));
        }
      }
    } else {
      if (r.iv > 0) {
        r.lapses = (r.lapses || 0) + 1;
        r.back = Math.max(1, Math.round(r.iv * 0.25));
      }
      if (conf === 's') r.oc = (r.oc || 0) + 1;
      r.iv = 0;
      r.box = 0;
      r.ez = Math.max(RV.EZMIN, +(r.ez - (conf === 's' ? 0.3 : conf === 'g' ? 0.1 : RV.EZDOWN)).toFixed(3));
      r.due = now + RV.AGAIN;
    }
    r.last = now;
    return r;
  },
  capDue: function capDue(items, now, exam) {
    if (!(exam > now)) return 0;
    var n = 0;
    Object.keys(items).forEach(function (k) {
      var r = items[k];
      if (r.last && r.due > exam - RV.DAY) {
        r.due = Math.max(now + 6 * 3600000, exam - RV.DAY);
        n++;
      }
    });
    return n;
  },
  queue: function queue(items, now) {
    return Object.keys(items).map(function (k) {
      return {
        k: k,
        r: items[k]
      };
    }).filter(function (x) {
      return RV.isDue(x.r, now);
    }).sort(function (a, b) {
      return RV.acc(a.r) - RV.acc(b.r) || a.r.due - b.r.due || (a.k < b.k ? -1 : 1);
    });
  },
  ranked: function ranked(items) {
    return Object.keys(items).map(function (k) {
      return {
        k: k,
        r: items[k]
      };
    }).sort(function (a, b) {
      return RV.acc(a.r) - RV.acc(b.r) || (b.r.lapses || 0) - (a.r.lapses || 0) || b.r.n - a.r.n || (a.k < b.k ? -1 : 1);
    });
  },
  summary: function summary(items, now) {
    var ks = Object.keys(items);
    var due = 0,
      weak = 0,
      mastered = 0;
    ks.forEach(function (k) {
      var r = items[k];
      if (RV.isDue(r, now)) due++;
      if (RV.weak(r)) weak++;
      if (r.box >= 4) mastered++;
    });
    return {
      tracked: ks.length,
      due: due,
      weak: weak,
      mastered: mastered
    };
  },
  buckets: function buckets(items, now) {
    var B = [['Due now', 0], ['Within a day', 1], ['2 to 3 days', 3], ['4 to 7 days', 7], ['8 to 14 days', 14], ['15 to 30 days', 30], ['Later', 1e9]],
      out = B.map(function (b) {
        return {
          l: b[0],
          n: 0
        };
      });
    Object.keys(items).forEach(function (k) {
      var r = items[k];
      if (RV.isDue(r, now)) {
        out[0].n++;
        return;
      }
      var d = (r.due - now) / RV.DAY;
      for (var i = 1; i < B.length; i++) {
        if (d <= B[i][1]) {
          out[i].n++;
          return;
        }
      }
    });
    return out;
  },
  seedFrom: function seedFrom(st, now) {
    var n = Math.max(0, Math.floor(st.n || 0)),
      ok = Math.min(n, Math.max(0, Math.floor(st.ok || 0)));
    if (!n) return null;
    var m = Math.min(5, n),
      good = Math.round(m * ok / n),
      h = [];
    for (var i = 0; i < m; i++) h.push(i < m - good ? 0 : 1);
    var r = _objectSpread(_objectSpread({}, RV.fresh()), {}, {
      n: n,
      ok: ok,
      h: h,
      last: 0,
      due: 0
    });
    if (RV.acc(r) >= 0.6) {
      r.last = now;
      r.due = now + RV.DAY;
      r.box = 1;
      r.iv = 1;
    }
    return r;
  },
  dayKey: function dayKey(now) {
    var d = new Date(now);
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  },
  when: function when(due, now) {
    var ms = due - now;
    if (ms <= 0) return 'now';
    var m = Math.round(ms / 60000);
    if (m < 60) return 'in ' + Math.max(1, m) + ' min';
    var h = Math.round(ms / 3600000);
    if (h < 24) return 'in ' + h + ' h';
    var d = Math.round(ms / RV.DAY);
    return 'in ' + d + (d === 1 ? ' day' : ' days');
  },
  bySubject: function bySubject(items, now, subj) {
    var out = {};
    Object.keys(items).forEach(function (k) {
      var r = items[k],
        c = subj(k, r),
        o = out[c] || (out[c] = {
          tracked: 0,
          solid: 0,
          weak: 0,
          due: 0,
          accSum: 0
        });
      o.tracked++;
      if (r.box >= 2 && RV.acc(r) >= 0.6) o.solid++;
      if (RV.weak(r)) o.weak++;
      if (RV.isDue(r, now)) o.due++;
      o.accSum += RV.acc(r);
    });
    Object.keys(out).forEach(function (c) {
      out[c].acc = out[c].accSum / out[c].tracked;
    });
    return out;
  },
  weekStart: function weekStart(ms) {
    var d = new Date(ms);
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - (d.getDay() + 6) % 7);
    return d.getTime();
  },
  dayMs: function dayMs(key) {
    var p = key.split('-').map(Number);
    return new Date(p[0], p[1] - 1, p[2]).getTime();
  },
  trend: function trend(days, now, weeks) {
    var w0 = RV.weekStart(now),
      out = [];
    for (var i = weeks - 1; i >= 0; i--) {
      var d = new Date(w0);
      d.setDate(d.getDate() - 7 * i);
      out.push({
        start: d.getTime(),
        label: d.getMonth() + 1 + '/' + d.getDate(),
        all: {
          n: 0,
          ok: 0
        },
        s: {}
      });
    }
    Object.keys(days).forEach(function (k) {
      var t = RV.dayMs(k),
        idx = Math.floor(Math.round((RV.weekStart(t) - out[0].start) / RV.DAY) / 7);
      if (idx < 0 || idx >= weeks) return;
      var w = out[idx],
        v = days[k];
      w.all.n += v.n;
      w.all.ok += v.ok;
      Object.keys(v.s || {}).forEach(function (c) {
        var x = w.s[c] || (w.s[c] = {
          n: 0,
          ok: 0
        });
        x.n += v.s[c].n;
        x.ok += v.s[c].ok;
      });
    });
    return out;
  },
  improve: function improve(days, now, c) {
    var t = RV.trend(days, now, 4),
      get = function get(w) {
        return c ? w.s[c] || {
          n: 0,
          ok: 0
        } : w.all;
      },
      sum = function sum(a) {
        return a.reduce(function (p, w) {
          return {
            n: p.n + get(w).n,
            ok: p.ok + get(w).ok
          };
        }, {
          n: 0,
          ok: 0
        });
      };
    var prev = sum(t.slice(0, 2)),
      recent = sum(t.slice(2)),
      min = c ? 5 : 10;
    return {
      prev: prev,
      recent: recent,
      delta: prev.n >= min && recent.n >= min ? (recent.ok / recent.n - prev.ok / prev.n) * 100 : null
    };
  },
  plan: function plan(items, now, exam, days) {
    if (!(exam > now)) return null;
    var daysLeft = Math.max(1, Math.ceil((exam - now) / RV.DAY)),
      eve = exam - RV.DAY,
      ks = Object.keys(items);
    var due = 0,
      before = 0,
      solid = 0,
      weak = 0;
    ks.forEach(function (k) {
      var r = items[k];
      if (RV.isDue(r, now)) due++;else if (r.due <= eve) before++;
      if (r.box >= 2 && RV.acc(r) >= 0.6) solid++;
      if (RV.weak(r)) weak++;
    });
    var n7 = 0;
    for (var i = 0; i < 7; i++) {
      var v = days[RV.dayKey(now - i * RV.DAY)];
      n7 += v ? v.n : 0;
    }
    var toReview = due + before;
    return {
      daysLeft: daysLeft,
      due: due,
      before: before,
      toReview: toReview,
      perDay: Math.ceil(toReview / daysLeft),
      avg7: n7 / 7,
      tracked: ks.length,
      solid: solid,
      weak: weak,
      ready: ks.length ? solid / ks.length : 0
    };
  },
  KEYRE: /^[FBCDLGXMISKUN]:[^\u0000-\u001f]{1,200}$/,
  str: function str(v, n) {
    return typeof v === 'string' ? v.replace(/[\u0000-\u001f]/g, ' ').slice(0, n) : undefined;
  },
  num: function num(v, a, b, d) {
    var x = typeof v === 'number' && isFinite(v) ? v : d;
    return Math.min(b, Math.max(a, x));
  },
  cleanRec: function cleanRec(r) {
    if (!r || _typeof(r) !== 'object') return null;
    var f = RV.fresh(),
      o = {
        n: Math.round(RV.num(r.n, 0, 1e6, 0)),
        ok: 0,
        box: Math.round(RV.num(r.box, 0, 5, 0)),
        due: RV.num(r.due, 0, 8.64e15, 0),
        last: RV.num(r.last, 0, 8.64e15, 0),
        lapses: Math.round(RV.num(r.lapses, 0, 1e6, 0)),
        iv: RV.num(r.iv, 0, RV.MAXIV, 0),
        ez: RV.num(r.ez, RV.EZMIN, RV.EZMAX, f.ez),
        back: RV.num(r.back, 0, RV.MAXIV, 0),
        h: Array.isArray(r.h) ? r.h.slice(-10).map(function (x) {
          return x ? 1 : 0;
        }) : []
      };
    o.ok = Math.min(o.n, Math.round(RV.num(r.ok, 0, 1e6, 0)));
    var oc = Math.round(RV.num(r.oc, 0, 1e6, 0));
    if (oc > 0) o.oc = oc;
    if (!o.n) return null;
    if (r.iv === undefined) o.iv = RV.BOX[o.box] || 0;
    var m = r.meta && _typeof(r.meta) === 'object' ? r.meta : {};
    o.meta = {};
    ['src', 'name', 'pack', 'sim', 'id', 'ind'].forEach(function (k) {
      var s = RV.str(m[k], 160);
      if (s !== undefined) o.meta[k] = s;
    });
    return o;
  },
  clean: function clean(raw) {
    if (!raw || _typeof(raw) !== 'object' || raw.app !== 'comms-review' || !raw.items || _typeof(raw.items) !== 'object') return null;
    var items = {},
      days = {};
    var dropped = 0,
      count = 0;
    Object.keys(raw.items).forEach(function (k) {
      if (count >= 3000 || !RV.KEYRE.test(k)) {
        dropped++;
        return;
      }
      var r = RV.cleanRec(raw.items[k]);
      if (!r) {
        dropped++;
        return;
      }
      items[k] = r;
      count++;
    });
    var dk = raw.days && _typeof(raw.days) === 'object' ? raw.days : {};
    Object.keys(dk).forEach(function (k) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(k)) return;
      var v = dk[k] || {},
        n = Math.round(RV.num(v.n, 0, 1e5, 0)),
        o = {
          n: n,
          ok: Math.min(n, Math.round(RV.num(v.ok, 0, 1e5, 0)))
        };
      if (v.s && _typeof(v.s) === 'object') {
        o.s = {};
        Object.keys(v.s).slice(0, 12).forEach(function (c) {
          if (!/^[A-Z]{1,4}$/.test(c)) return;
          var x = v.s[c] || {},
            m = Math.round(RV.num(x.n, 0, 1e5, 0));
          o.s[c] = {
            n: m,
            ok: Math.min(m, Math.round(RV.num(x.ok, 0, 1e5, 0)))
          };
        });
      }
      days[k] = o;
    });
    var cal = {};
    var ck = raw.cal && _typeof(raw.cal) === 'object' ? raw.cal : {};
    ['g', 'u', 's'].forEach(function (c) {
      var x = ck[c];
      if (x && _typeof(x) === 'object') {
        var m = Math.round(RV.num(x.n, 0, 1e7, 0));
        cal[c] = {
          n: m,
          ok: Math.min(m, Math.round(RV.num(x.ok, 0, 1e7, 0)))
        };
      }
    });
    var exam = null;
    if (raw.exam && _typeof(raw.exam) === 'object' && /^\d{4}-\d{2}-\d{2}$/.test(String(raw.exam.date))) exam = {
      date: raw.exam.date,
      name: RV.str(raw.exam.name, 80) || ''
    };
    return {
      items: items,
      days: days,
      cal: cal,
      exam: exam,
      dropped: dropped
    };
  },
  merge: function merge(cur, inc) {
    var items = _objectSpread({}, cur.items),
      days = _objectSpread({}, cur.days);
    var added = 0,
      updated = 0,
      kept = 0;
    Object.keys(inc.items).forEach(function (k) {
      var a = items[k],
        b = inc.items[k];
      if (!a) {
        items[k] = b;
        added++;
      } else if (b.last > a.last) {
        items[k] = _objectSpread(_objectSpread({}, b), {}, {
          meta: _objectSpread(_objectSpread({}, a.meta), b.meta)
        });
        updated++;
      } else kept++;
    });
    Object.keys(inc.days).forEach(function (k) {
      var a = days[k];
      if (!a || inc.days[k].n > a.n) days[k] = inc.days[k];
    });
    var ks = Object.keys(days).sort();
    while (ks.length > RV.KEEP) delete days[ks.shift()];
    var cal = _objectSpread({}, cur.cal || {});
    Object.keys(inc.cal || {}).forEach(function (c) {
      var a = cal[c];
      if (!a || inc.cal[c].n > a.n) cal[c] = inc.cal[c];
    });
    return {
      items: items,
      days: days,
      cal: cal,
      exam: cur.exam || inc.exam || null,
      added: added,
      updated: updated,
      kept: kept
    };
  },
  pack: function pack(s) {
    return {
      app: 'comms-review',
      v: 1,
      items: s.items,
      days: s.days,
      cal: s.cal || {},
      exam: s.exam || null
    };
  }
};
export var _rv = null;
export var _rvSubs = new Set();
export function rvSave() {
  try {
    localStorage.setItem(RV_KEY, JSON.stringify(_rv));
  } catch (e) {}
  _rvSubs.forEach(function (f) {
    return f();
  });
}
export function rvKeyFor(id) {
  try {
    if (FORMS.find(function (f) {
      return f.id === id;
    })) return 'F:' + id;
    if (BP.T[id]) return 'B:' + id;
  } catch (e) {}
  return null;
}
export function rvLoad() {
  if (_rv) return _rv;
  var j = null;
  try {
    j = JSON.parse(localStorage.getItem(RV_KEY));
  } catch (e) {}
  _rv = j && _typeof(j) === 'object' && j.items && _typeof(j.items) === 'object' ? j : {
    v: 1,
    items: {},
    days: {},
    seeded: false
  };
  if (!_rv.days || _typeof(_rv.days) !== 'object') _rv.days = {};
  if (!_rv.cal || _typeof(_rv.cal) !== 'object') _rv.cal = {};
  if (!_rv.exam || _typeof(_rv.exam) !== 'object' || !/^\d{4}-\d{2}-\d{2}$/.test(String(_rv.exam.date))) _rv.exam = null;
  if (!_rv.seeded) {
    var now = Date.now();
    try {
      var pr = dGet('prac', {});
      Object.keys(pr).forEach(function (id) {
        var key = rvKeyFor(id);
        if (!key || _rv.items[key]) return;
        var r = RV.seedFrom(pr[id], now);
        if (r) {
          r.meta = {
            src: key[0]
          };
          _rv.items[key] = r;
        }
      });
    } catch (e) {}
    _rv.seeded = true;
    try {
      localStorage.setItem(RV_KEY, JSON.stringify(_rv));
    } catch (e) {}
  }
  return _rv;
}
export var _rvConf = null;
export var rvSetConf = function rvSetConf(c) {
  _rvConf = c === 'g' || c === 'u' || c === 's' ? c : null;
};
export var rvExamMs = function rvExamMs(s) {
  return s && s.exam && s.exam.date ? RV.dayMs(s.exam.date) : 0;
};
export var _rvIdx = null;
export function rvIdx() {
  if (_rvIdx) return _rvIdx;
  var f = {},
    g = {},
    d = {},
    l = {};
  FORMS.forEach(function (x) {
    f[x.id] = x.s;
  });
  GL.forEach(function (x) {
    g[x.t] = x.s;
  });
  DEP.design.forEach(function (x) {
    d[x.id] = x.s;
  });
  LESSONS.forEach(function (x) {
    l[x.id] = x.track;
  });
  _rvIdx = {
    f: f,
    g: g,
    d: d,
    l: l
  };
  return _rvIdx;
}
export function rvSubject(key) {
  try {
    var t = key[0],
      id = key.slice(2),
      ix = rvIdx();
    if (t === 'F') return ix.f[id] || null;
    if (t === 'G') return ix.g[id] || null;
    if (t === 'D') return ix.d[id] || null;
    if (t === 'L') return ix.l[id] || null;
    if (t === 'M') return /^[PMDTB]-/.test(id) ? id[0] : null;
    if (t === 'B') return 'B';
    if (t === 'C' || t === 'I' || t === 'S' || t === 'K' || t === 'U') return 'L';
    if (t === 'X') return 'X';
    if (t === 'N') return 'N';
  } catch (e) {}
  return null;
}
export var RV_SUBJ_ORDER = ['P', 'M', 'D', 'T', 'B', 'L', 'X', 'N'];
export var rvSubjName = function rvSubjName(c) {
  return {
    P: TRACKS.P.name,
    M: TRACKS.M.name,
    D: TRACKS.D.name,
    T: TRACKS.T.name,
    B: 'Bench problems (Sections 1 to 4)',
    L: 'Lab challenges (Sections 9 and 10)',
    X: 'Confusable terms (Section 8)',
    N: 'Smith chart, digital comms and derivations (Sections 15, 17, 18)'
  }[c] || c;
};
export function rvLog(key, ok, meta, conf) {
  var s = rvLoad(),
    now = Date.now(),
    old = s.items[key],
    cf = conf || _rvConf || null;
  _rvConf = null;
  var r = RV.next(old, !!ok, now, cf || 'u', rvExamMs(s));
  r.meta = _objectSpread(_objectSpread({}, old && old.meta || {}), meta || {});
  s.items[key] = r;
  var dk = RV.dayKey(now),
    d = s.days[dk] || {
      n: 0,
      ok: 0
    },
    nd = {
      n: d.n + 1,
      ok: d.ok + (ok ? 1 : 0)
    },
    sb = rvSubject(key);
  if (d.s) nd.s = _objectSpread({}, d.s);
  if (sb) {
    nd.s = nd.s || {};
    var x = nd.s[sb] || {
      n: 0,
      ok: 0
    };
    nd.s[sb] = {
      n: x.n + 1,
      ok: x.ok + (ok ? 1 : 0)
    };
  }
  s.days[dk] = nd;
  if (cf) {
    var c = s.cal[cf] || {
      n: 0,
      ok: 0
    };
    s.cal[cf] = {
      n: c.n + 1,
      ok: c.ok + (ok ? 1 : 0)
    };
  }
  var ks = Object.keys(s.days).sort();
  while (ks.length > RV.KEEP) delete s.days[ks.shift()];
  rvSave();
}
export function rvReset() {
  var ex = _rv && _rv.exam;
  _rv = {
    v: 1,
    items: {},
    days: {},
    cal: {},
    exam: ex || null,
    seeded: true
  };
  rvSave();
}
export function useRvStore() {
  var _useState241 = useState(0),
    _useState242 = _slicedToArray(_useState241, 2),
    f = _useState242[1];
  useEffect(function () {
    var g = function g() {
      return f(function (x) {
        return x + 1;
      });
    };
    _rvSubs.add(g);
    return function () {
      _rvSubs["delete"](g);
    };
  }, []);
  return rvLoad();
}
export function rvHash(str) {
  var h = 5381;
  for (var i = 0; i < str.length; i++) h = (h * 33 ^ str.charCodeAt(i)) >>> 0;
  return h.toString(36);
}
export function rvClip(s, n) {
  s = String(s || '');
  if (s.length <= n) return s;
  var c = s.lastIndexOf(' ', n);
  return s.slice(0, c > 20 ? c : n) + '…';
}
