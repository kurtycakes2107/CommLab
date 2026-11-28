// Module 14: offline copy, progress file, device sync
// Recovered from CommsLab v34 (main script lines 46856-48539).
import * as React from 'react';
import { ResultsBox } from '../report/lab-report.js';
import { AU, _auTimer, auFlush } from '../review/content-review.js';
import { _mkTimer, mkFlush } from '../review/mock-exam.js';
import { Box } from '../labs/lab-ui.js';
import { F_INPUT } from '../reference/formula-data.js';
import { Icon } from '../ui/primitives.js';
import { useMemo, useState } from '../core/react-hooks.js';
import { BR } from '../core/brand.js';
import { _asyncToGenerator, _createForOfIteratorHelper, _defineProperty, _objectSpread, _regeneratorRuntime, _slicedToArray, _toConsumableArray, _typeof } from '../core/helpers.js';

export var SY = {
  KEY: 'comms-sync-v1',
  BK: 'comms-sync-backup-v1',
  CHUNK: 60000,
  MAXLEN: 1500000,
  MAXDEV: 40,
  FILEMAX: 12000000,
  MAXAGE: 3e13
};
SY.STORES = [{
  k: 'comms-lms-v2',
  n: 'Lessons, practice and quiz progress'
}, {
  k: 'comms-depth-v1',
  n: 'Formula and depth practice'
}, {
  k: 'comms-lab-v1',
  n: 'Lab challenges'
}, {
  k: 'comms-spec-v1',
  n: 'Specialty-fields challenges'
}, {
  k: 'comms-review-v1',
  n: 'Weak-spots review schedule'
}, {
  k: 'comms-mock-v1',
  n: 'Mock exam results'
}, {
  k: 'comms-audit-v1',
  n: 'Content review sign-offs',
  merge: true
}, {
  k: 'comms-report-v1',
  n: 'Lab report (details, captured runs and notes)'
}];
SY.has = function (k) {
  return SY.STORES.some(function (s) {
    return s.k === k;
  });
};
SY.name = function (k) {
  return (SY.STORES.find(function (s) {
    return s.k === k;
  }) || {
    n: String(k)
  }).n;
};
SY.index = function (k) {
  return SY.STORES.findIndex(function (s) {
    return s.k === k;
  });
};
SY.sig = function (s) {
  return typeof s === 'string' ? s.length + ':' + AU.hash(s) : '';
};
SY.SIGRE = /^\d{1,8}:[0-9a-z]{1,8}$/;
SY.check = function (k, s) {
  if (!SY.has(k)) return {
    ok: false,
    why: 'not one of the progress stores'
  };
  if (typeof s !== 'string' || !s) return {
    ok: false,
    why: 'empty'
  };
  if (s.length > SY.MAXLEN) return {
    ok: false,
    why: 'too large to sync (' + Math.round(s.length / 1000) + ' KB)'
  };
  var j;
  try {
    j = JSON.parse(s);
  } catch (e) {
    return {
      ok: false,
      why: 'not valid JSON'
    };
  }
  if (!j || _typeof(j) !== 'object' || Array.isArray(j)) return {
    ok: false,
    why: 'not a progress record'
  };
  return {
    ok: true,
    why: ''
  };
};
SY.split = function (s) {
  var out = [];
  for (var i = 0; i < s.length; i += SY.CHUNK) out.push(s.slice(i, i + SY.CHUNK));
  return out.length ? out : [''];
};
SY.join = function (chunks, man) {
  if (!man || !Array.isArray(chunks) || chunks.length !== man.n || chunks.some(function (c) {
    return typeof c !== 'string';
  })) return null;
  var s = chunks.join('');
  return s.length === man.len && SY.sig(s) === man.h ? s : null;
};
SY.plan = function (L, R, base) {
  var hl = typeof L === 'string' && L ? SY.sig(L) : '',
    hr = R && typeof R.h === 'string' ? R.h : '';
  if (!hl && !hr) return 'empty';
  if (hl && !hr) return 'push';
  if (!hl && hr) return 'pull';
  if (hl === hr) return 'same';
  if (base) {
    var _lc = hl !== base,
      rc = hr !== base;
    if (_lc && !rc) return 'push';
    if (!_lc && rc) return 'pull';
  }
  return 'conflict';
};
SY.ACTIONS = {
  empty: 'Nothing here yet',
  same: 'Same on both',
  push: 'Send this device’s copy',
  pull: 'Get the other copy',
  conflict: 'Both changed'
};
SY.mergeAudit = function (a, b) {
  var ja = null,
    jb = null;
  try {
    ja = JSON.parse(a);
  } catch (e) {}
  try {
    jb = JSON.parse(b);
  } catch (e) {}
  var x = AU.cleanState(ja),
    y = AU.cleanState(jb),
    m = AU.merge(x, y);
  return {
    text: JSON.stringify(x),
    counts: m
  };
};
SY.cleanMeta = function (j) {
  var m = {
    v: 1,
    dev: '',
    did: '',
    st: {}
  };
  if (!j || _typeof(j) !== 'object' || Array.isArray(j)) return m;
  m.dev = AU.str(j.dev, SY.MAXDEV);
  if (typeof j.did === 'string' && /^[0-9a-z]{6,32}$/.test(j.did)) m.did = j.did;
  if (j.st && _typeof(j.st) === 'object' && !Array.isArray(j.st)) {
    for (var _i24 = 0, _Object$keys3 = Object.keys(j.st); _i24 < _Object$keys3.length; _i24++) {
      var k = _Object$keys3[_i24];
      if (!SY.has(k)) continue;
      var e = j.st[k];
      if (e && _typeof(e) === 'object' && typeof e.h === 'string' && SY.SIGRE.test(e.h)) {
        m.st[k] = {
          h: e.h,
          t: Number.isFinite(e.t) && e.t > 0 && e.t < SY.MAXAGE ? Math.floor(e.t) : 0
        };
      }
    }
  }
  return m;
};
SY.newId = function (rand) {
  var s = '';
  while (s.length < 12) s += Math.floor(rand() * 36).toString(36);
  return s;
};
SY.cleanManifest = function (j) {
  var out = {
    v: 1,
    stores: {}
  };
  if (!j || _typeof(j) !== 'object' || j.v !== 1 || !j.stores || _typeof(j.stores) !== 'object' || Array.isArray(j.stores)) return out;
  for (var _i25 = 0, _Object$keys4 = Object.keys(j.stores); _i25 < _Object$keys4.length; _i25++) {
    var k = _Object$keys4[_i25];
    if (!SY.has(k)) continue;
    var e = j.stores[k];
    if (!e || _typeof(e) !== 'object' || typeof e.h !== 'string' || !SY.SIGRE.test(e.h)) continue;
    var n = e.n,
      len = e.len;
    if (!Number.isInteger(n) || n < 1 || n > Math.ceil(SY.MAXLEN / SY.CHUNK) + 1 || !Number.isInteger(len) || len < 0 || len > SY.MAXLEN) continue;
    out.stores[k] = {
      h: e.h,
      n: n,
      len: len,
      t: Number.isFinite(e.t) && e.t > 0 && e.t < SY.MAXAGE ? Math.floor(e.t) : 0,
      dev: AU.str(e.dev, SY.MAXDEV),
      did: typeof e.did === 'string' && /^[0-9a-z]{6,32}$/.test(e.did) ? e.did : ''
    };
  }
  return out;
};
SY.entry = function (text, now, dev, did) {
  return {
    h: SY.sig(text),
    n: SY.split(text).length,
    len: text.length,
    t: now,
    dev: AU.str(dev, SY.MAXDEV),
    did: did || ''
  };
};
SY.chunkId = function (k, i) {
  return 'sy-' + SY.index(k) + '-' + i;
};
SY.MANID = 'sy-manifest';
SY.pack = function (stores, now, dev) {
  return JSON.stringify({
    app: 'comms-progress',
    v: 1,
    t: now,
    dev: AU.str(dev, SY.MAXDEV),
    stores: stores
  });
};
SY.readFile = function (text) {
  if (typeof text !== 'string' || !text || text.length > SY.FILEMAX) return null;
  var j;
  try {
    j = JSON.parse(text);
  } catch (e) {
    return null;
  }
  if (!j || _typeof(j) !== 'object' || j.app !== 'comms-progress' || j.v !== 1 || !j.stores || _typeof(j.stores) !== 'object' || Array.isArray(j.stores)) return null;
  var out = {
    t: Number.isFinite(j.t) && j.t > 0 && j.t < SY.MAXAGE ? Math.floor(j.t) : 0,
    dev: AU.str(j.dev, SY.MAXDEV),
    stores: {},
    skipped: []
  };
  for (var _i26 = 0, _Object$keys5 = Object.keys(j.stores); _i26 < _Object$keys5.length; _i26++) {
    var k = _Object$keys5[_i26];
    var c = SY.check(k, j.stores[k]);
    if (c.ok) out.stores[k] = j.stores[k];else out.skipped.push([k, c.why]);
  }
  return out;
};
SY.kb = function (n) {
  return n < 1000 ? n + ' bytes' : n < 1e6 ? (n / 1000).toFixed(n < 1e4 ? 1 : 0) + ' KB' : (n / 1e6).toFixed(1) + ' MB';
};
export var _sy = null;
export function syMeta() {
  if (_sy) return _sy;
  var j = null;
  try {
    j = JSON.parse(localStorage.getItem(SY.KEY));
  } catch (e) {}
  _sy = SY.cleanMeta(j);
  if (!_sy.did) _sy.did = SY.newId(Math.random);
  return _sy;
}
export function syMetaSave() {
  try {
    localStorage.setItem(SY.KEY, JSON.stringify(_sy));
  } catch (e) {}
}
export function syRead(k) {
  try {
    return localStorage.getItem(k);
  } catch (e) {
    return null;
  }
}
export function syFlush() {
  try {
    if (_auTimer) auFlush();
  } catch (e) {}
  try {
    if (_mkTimer) mkFlush();
  } catch (e) {}
}
export var syDate = function syDate(t) {
  return t ? new Date(t).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit'
  }) : '';
};
export var syT = function syT(p, ms) {
  return Promise.race([p, new Promise(function (_, no) {
    return setTimeout(function () {
      return no({
        code: 'timeout'
      });
    }, ms || 15000);
  })]);
};
export function syErr(e) {
  var c = e && e.code;
  if (c === 'timeout') return 'The sync copy did not answer in time. Check your connection and try again.';
  if (c === 'invalid_argument') return 'The sync copy refused the request. This usually means your access to this page is view-only; ask its owner for Contributor access.';
  if (c === 'quota_exceeded') return 'The page’s storage is full, so the sync copy could not be saved.';
  if (c === 'resource_exhausted') return 'Too many requests at once. Wait a minute and try again.';
  if (c === 'revoked' || c === 'not_granted') return 'Permission to use the page’s storage was withdrawn.';
  return 'Syncing failed (' + (c || 'unknown error') + '). Nothing on this device was changed.';
}
export var syCol = function syCol(db, uid) {
  return db.collection('data/users/' + uid);
};
export function syReadMan(_x2, _x3) {
  return _syReadMan.apply(this, arguments);
}
export function _syReadMan() {
  _syReadMan = _asyncToGenerator(_regeneratorRuntime().mark(function _callee12(db, uid) {
    var s;
    return _regeneratorRuntime().wrap(function _callee12$(_context12) {
      while (1) switch (_context12.prev = _context12.next) {
        case 0:
          _context12.next = 2;
          return syT(syCol(db, uid).doc(SY.MANID).get());
        case 2:
          s = _context12.sent;
          return _context12.abrupt("return", SY.cleanManifest(s && s.exists ? s.data() : null));
        case 4:
        case "end":
          return _context12.stop();
      }
    }, _callee12);
  }));
  return _syReadMan.apply(this, arguments);
}
export function syReadStore(_x4, _x5, _x6, _x7) {
  return _syReadStore.apply(this, arguments);
}
export function _syReadStore() {
  _syReadStore = _asyncToGenerator(_regeneratorRuntime().mark(function _callee13(db, uid, k, man) {
    var e, out, i, s;
    return _regeneratorRuntime().wrap(function _callee13$(_context13) {
      while (1) switch (_context13.prev = _context13.next) {
        case 0:
          e = man.stores[k];
          if (e) {
            _context13.next = 3;
            break;
          }
          return _context13.abrupt("return", null);
        case 3:
          out = [];
          i = 0;
        case 5:
          if (!(i < e.n)) {
            _context13.next = 13;
            break;
          }
          _context13.next = 8;
          return syT(syCol(db, uid).doc(SY.chunkId(k, i)).get());
        case 8:
          s = _context13.sent;
          out.push(s && s.exists && s.data() ? s.data().p : null);
        case 10:
          i++;
          _context13.next = 5;
          break;
        case 13:
          return _context13.abrupt("return", SY.join(out, e));
        case 14:
        case "end":
          return _context13.stop();
      }
    }, _callee13);
  }));
  return _syReadStore.apply(this, arguments);
}
export function syWriteStore(_x8, _x9, _x10, _x11, _x12) {
  return _syWriteStore.apply(this, arguments);
}
export function _syWriteStore() {
  _syWriteStore = _asyncToGenerator(_regeneratorRuntime().mark(function _callee14(db, uid, k, text, now) {
    var col, m, pieces, old, i, man, _i34;
    return _regeneratorRuntime().wrap(function _callee14$(_context14) {
      while (1) switch (_context14.prev = _context14.next) {
        case 0:
          col = syCol(db, uid);
          m = syMeta();
          pieces = SY.split(text);
          _context14.next = 5;
          return syReadMan(db, uid);
        case 5:
          _context14.t0 = k;
          old = _context14.sent.stores[_context14.t0];
          i = 0;
        case 8:
          if (!(i < pieces.length)) {
            _context14.next = 14;
            break;
          }
          _context14.next = 11;
          return syT(col.doc(SY.chunkId(k, i)).set({
            p: pieces[i],
            k: k,
            i: i
          }));
        case 11:
          i++;
          _context14.next = 8;
          break;
        case 14:
          _context14.next = 16;
          return syReadMan(db, uid);
        case 16:
          man = _context14.sent;
          man.stores[k] = SY.entry(text, now, m.dev, m.did);
          _context14.next = 20;
          return syT(col.doc(SY.MANID).set({
            v: 1,
            stores: man.stores
          }));
        case 20:
          if (!old) {
            _context14.next = 28;
            break;
          }
          _i34 = pieces.length;
        case 22:
          if (!(_i34 < old.n)) {
            _context14.next = 28;
            break;
          }
          _context14.next = 25;
          return syT(col.doc(SY.chunkId(k, _i34))["delete"]());
        case 25:
          _i34++;
          _context14.next = 22;
          break;
        case 28:
        case "end":
          return _context14.stop();
      }
    }, _callee14);
  }));
  return _syWriteStore.apply(this, arguments);
}
export function syDeleteAll(_x13, _x14) {
  return _syDeleteAll.apply(this, arguments);
}
export function _syDeleteAll() {
  _syDeleteAll = _asyncToGenerator(_regeneratorRuntime().mark(function _callee15(db, uid) {
    var col, man, _i35, _Object$keys6, k, i;
    return _regeneratorRuntime().wrap(function _callee15$(_context15) {
      while (1) switch (_context15.prev = _context15.next) {
        case 0:
          col = syCol(db, uid);
          _context15.next = 3;
          return syReadMan(db, uid);
        case 3:
          man = _context15.sent;
          _i35 = 0, _Object$keys6 = Object.keys(man.stores);
        case 5:
          if (!(_i35 < _Object$keys6.length)) {
            _context15.next = 17;
            break;
          }
          k = _Object$keys6[_i35];
          i = 0;
        case 8:
          if (!(i < man.stores[k].n)) {
            _context15.next = 14;
            break;
          }
          _context15.next = 11;
          return syT(col.doc(SY.chunkId(k, i))["delete"]());
        case 11:
          i++;
          _context15.next = 8;
          break;
        case 14:
          _i35++;
          _context15.next = 5;
          break;
        case 17:
          _context15.next = 19;
          return syT(col.doc(SY.MANID)["delete"]());
        case 19:
        case "end":
          return _context15.stop();
      }
    }, _callee15);
  }));
  return _syDeleteAll.apply(this, arguments);
}
export function syApply(pairs) {
  var bk = {
    t: Date.now(),
    stores: {}
  };
  pairs.forEach(function (_ref257) {
    var _ref258 = _slicedToArray(_ref257, 1),
      k = _ref258[0];
    var v = syRead(k);
    if (v != null) bk.stores[k] = v;
  });
  try {
    localStorage.setItem(SY.BK, JSON.stringify(bk));
  } catch (e) {}
  window.__syHold = true;
  try {
    pairs.forEach(function (_ref259) {
      var _ref260 = _slicedToArray(_ref259, 2),
        k = _ref260[0],
        t = _ref260[1];
      return localStorage.setItem(k, t);
    });
  } catch (e) {
    pairs.forEach(function (_ref261) {
      var _ref262 = _slicedToArray(_ref261, 1),
        k = _ref262[0];
      try {
        if (bk.stores[k] != null) localStorage.setItem(k, bk.stores[k]);else localStorage.removeItem(k);
      } catch (_) {}
    });
    window.__syHold = false;
    return false;
  }
  return true;
}
export function syBackup() {
  var j = null;
  try {
    j = JSON.parse(localStorage.getItem(SY.BK));
  } catch (e) {}
  if (!j || _typeof(j) !== 'object' || !j.stores || _typeof(j.stores) !== 'object') return null;
  var stores = {};
  Object.keys(j.stores).forEach(function (k) {
    if (SY.check(k, j.stores[k]).ok) stores[k] = j.stores[k];
  });
  return Object.keys(stores).length ? {
    t: Number.isFinite(j.t) ? j.t : 0,
    stores: stores
  } : null;
}
export function syReload() {
  setTimeout(function () {
    try {
      window.location.reload();
    } catch (e) {}
  }, 700);
}
export function syOfflineHtml() {
  var els = _toConsumableArray(document.querySelectorAll('[data-keep]')),
    st = els.filter(function (e) {
      return e.tagName === 'STYLE';
    }),
    sc = els.filter(function (e) {
      return e.tagName === 'SCRIPT';
    }),
    mt = els.filter(function (e) {
      return e.tagName === 'META' || e.tagName === 'LINK';
    });
  if (!sc.length) return null;
  return '<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>' + BR.NAME + ' (offline copy)</title>\n' + mt.map(function (e) {
    return e.outerHTML;
  }).join('\n') + '\n' + st.map(function (e) {
    return e.outerHTML;
  }).join('\n') + '\n</head><body>\n<div id="root"></div>\n' + sc.map(function (e) {
    return e.outerHTML;
  }).join('\n') + '\n</body></html>\n';
}
export function sySaveFile(_x15, _x16, _x17) {
  return _sySaveFile.apply(this, arguments);
}
export function _sySaveFile() {
  _sySaveFile = _asyncToGenerator(_regeneratorRuntime().mark(function _callee16(name, data, mime) {
    var dl, u, a;
    return _regeneratorRuntime().wrap(function _callee16$(_context16) {
      while (1) switch (_context16.prev = _context16.next) {
        case 0:
          _context16.prev = 0;
          if (!(window.claude && typeof window.claude.use === 'function')) {
            _context16.next = 7;
            break;
          }
          _context16.next = 4;
          return window.claude.use('downloads');
        case 4:
          _context16.t0 = _context16.sent;
          _context16.next = 8;
          break;
        case 7:
          _context16.t0 = null;
        case 8:
          dl = _context16.t0;
          if (!dl) {
            _context16.next = 20;
            break;
          }
          _context16.prev = 10;
          _context16.next = 13;
          return dl.save({
            filename: name,
            data: data
          });
        case 13:
          return _context16.abrupt("return", {
            ok: true
          });
        case 16:
          _context16.prev = 16;
          _context16.t1 = _context16["catch"](10);
          if (!(_context16.t1 && _context16.t1.code === 'declined')) {
            _context16.next = 20;
            break;
          }
          return _context16.abrupt("return", {
            ok: false,
            declined: true
          });
        case 20:
          _context16.next = 24;
          break;
        case 22:
          _context16.prev = 22;
          _context16.t2 = _context16["catch"](0);
        case 24:
          _context16.prev = 24;
          u = URL.createObjectURL(new Blob([data], {
            type: mime
          })), a = document.createElement('a');
          a.href = u;
          a.download = name;
          document.body.appendChild(a);
          a.click();
          a.remove();
          setTimeout(function () {
            return URL.revokeObjectURL(u);
          }, 4000);
          return _context16.abrupt("return", {
            ok: true
          });
        case 35:
          _context16.prev = 35;
          _context16.t3 = _context16["catch"](24);
          return _context16.abrupt("return", {
            ok: false
          });
        case 38:
        case "end":
          return _context16.stop();
      }
    }, _callee16, null, [[0, 22], [10, 16], [24, 35]]);
  }));
  return _sySaveFile.apply(this, arguments);
}
export var syDay = function syDay() {
  var d = new Date();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
};
export function OfflineBox() {
  var _useState327 = useState(null),
    _useState328 = _slicedToArray(_useState327, 2),
    msg = _useState328[0],
    setMsg = _useState328[1],
    _useState329 = useState(false),
    _useState330 = _slicedToArray(_useState329, 2),
    busy = _useState330[0],
    setBusy = _useState330[1];
  var can = useMemo(function () {
    return !!document.querySelector('script[data-keep]');
  }, []);
  var online = typeof navigator !== 'undefined' && navigator.onLine === false ? 'This device looks offline right now.' : '';
  var save = function () {
    var _ref263 = _asyncToGenerator(_regeneratorRuntime().mark(function _callee() {
      var h, r;
      return _regeneratorRuntime().wrap(function _callee$(_context) {
        while (1) switch (_context.prev = _context.next) {
          case 0:
            setBusy(true);
            setMsg(null);
            h = syOfflineHtml();
            if (h) {
              _context.next = 7;
              break;
            }
            setMsg({
              ok: false,
              t: 'This build of the page does not carry its own libraries, so it cannot make an offline copy.'
            });
            setBusy(false);
            return _context.abrupt("return");
          case 7:
            _context.next = 9;
            return sySaveFile('commslab-offline.html', h, 'text/html');
          case 9:
            r = _context.sent;
            setMsg(r.ok ? {
              ok: true,
              t: 'Offered the file (' + SY.kb(h.length) + '). Open it in a browser: it needs no internet.'
            } : r.declined ? {
              ok: false,
              t: 'Not saved.'
            } : {
              ok: false,
              t: 'This view could not save the file. Open the page in a normal browser tab and try again.'
            });
            setBusy(false);
          case 12:
          case "end":
            return _context.stop();
        }
      }, _callee);
    }));
    return function save() {
      return _ref263.apply(this, arguments);
    };
  }();
  return React.createElement(Box, {
    title: "Use it without internet"
  }, React.createElement("div", {
    className: "grid gap-2 text-[13px] leading-relaxed max-w-3xl"
  }, React.createElement("p", {
    className: "m-0"
  }, "The page carries its own copy of every library it needs, so a saved copy runs with no connection at all: lessons, formulas, glossary, labs, mock exam and the review schedule all work offline."), React.createElement("p", {
    className: "m-0"
  }, React.createElement("b", null, "What still needs a connection."), " Opening the page from Claude in the first place, the web fonts (the saved copy falls back to your system fonts), and sync below. ", React.createElement("b", null, "Your progress is kept per browser and per file"), ", so a saved copy starts empty; carry your progress across with the progress file below.")), React.createElement("div", {
    className: "flex flex-wrap items-center gap-2 mt-3"
  }, React.createElement("button", {
    className: "btn on cy",
    disabled: busy || !can,
    onClick: save
  }, React.createElement("span", {
    className: "inline-flex items-center gap-1"
  }, React.createElement(Icon, {
    name: "Download",
    size: 14
  }), "Save an offline copy")), !can && React.createElement("span", {
    className: "d text-[12.5px]"
  }, "Not available in this build of the page."), online && React.createElement("span", {
    className: "a text-[12.5px]"
  }, online)), React.createElement("div", {
    role: "status",
    "aria-live": "polite",
    className: "text-[12.5px] mt-2 ".concat(msg ? msg.ok ? 'g' : 'r' : '')
  }, msg && msg.t));
}
export function ProgressFile() {
  var _useState331 = useState(null),
    _useState332 = _slicedToArray(_useState331, 2),
    msg = _useState332[0],
    setMsg = _useState332[1],
    _useState333 = useState(null),
    _useState334 = _slicedToArray(_useState333, 2),
    file = _useState334[0],
    setFile = _useState334[1],
    _useState335 = useState(''),
    _useState336 = _slicedToArray(_useState335, 2),
    txt = _useState336[0],
    setTxt = _useState336[1],
    _useState337 = useState({}),
    _useState338 = _slicedToArray(_useState337, 2),
    pick = _useState338[0],
    setPick = _useState338[1],
    _useState339 = useState(false),
    _useState340 = _slicedToArray(_useState339, 2),
    ask = _useState340[0],
    setAsk = _useState340[1],
    _useState341 = useState(false),
    _useState342 = _slicedToArray(_useState341, 2),
    busy = _useState342[0],
    setBusy = _useState342[1];
  var meta = syMeta();
  var save = function () {
    var _ref264 = _asyncToGenerator(_regeneratorRuntime().mark(function _callee2() {
      var st, n, r;
      return _regeneratorRuntime().wrap(function _callee2$(_context2) {
        while (1) switch (_context2.prev = _context2.next) {
          case 0:
            syFlush();
            setBusy(true);
            setMsg(null);
            st = {};
            SY.STORES.forEach(function (s) {
              var v = syRead(s.k);
              if (v && SY.check(s.k, v).ok) st[s.k] = v;
            });
            n = Object.keys(st).length;
            if (n) {
              _context2.next = 10;
              break;
            }
            setMsg({
              ok: false,
              t: 'There is no progress on this device to save yet.'
            });
            setBusy(false);
            return _context2.abrupt("return");
          case 10:
            _context2.next = 12;
            return sySaveFile('commslab-progress-' + syDay() + '.json', SY.pack(st, Date.now(), meta.dev), 'application/json');
          case 12:
            r = _context2.sent;
            setMsg(r.ok ? {
              ok: true,
              t: 'Offered a file with ' + n + ' ' + (n === 1 ? 'record' : 'records') + ' of progress. Keep it somewhere safe; it holds your answers and results.'
            } : r.declined ? {
              ok: false,
              t: 'Not saved.'
            } : {
              ok: false,
              t: 'This view could not save the file. Open the page in a normal browser tab and try again.'
            });
            setBusy(false);
          case 15:
          case "end":
            return _context2.stop();
        }
      }, _callee2);
    }));
    return function save() {
      return _ref264.apply(this, arguments);
    };
  }();
  var read = function read(text) {
    setAsk(false);
    setMsg(null);
    var f = SY.readFile(text);
    if (!f) {
      setFile(null);
      setMsg({
        ok: false,
        t: 'That is not a progress file from this app.'
      });
      return;
    }
    if (!Object.keys(f.stores).length) {
      setFile(null);
      setMsg({
        ok: false,
        t: 'The file holds no usable progress.'
      });
      return;
    }
    syFlush();
    var p = {};
    Object.keys(f.stores).forEach(function (k) {
      p[k] = syRead(k) !== f.stores[k];
    });
    setFile(f);
    setPick(p);
  };
  var onFile = function onFile(e) {
    var f = e.target.files && e.target.files[0];
    if (!f) return;
    if (f.size > SY.FILEMAX) {
      setMsg({
        ok: false,
        t: 'That file is too large to be a progress file.'
      });
      return;
    }
    var r = new FileReader();
    r.onload = function () {
      return read(String(r.result || ''));
    };
    r.onerror = function () {
      return setMsg({
        ok: false,
        t: 'That file could not be read.'
      });
    };
    r.readAsText(f);
    e.target.value = '';
  };
  var chosen = file ? Object.keys(file.stores).filter(function (k) {
    return pick[k];
  }) : [];
  var go = function go() {
    syFlush();
    var pairs = chosen.map(function (k) {
      var mine = syRead(k);
      return [k, SY.STORES[SY.index(k)].merge && mine ? SY.mergeAudit(mine, file.stores[k]).text : file.stores[k]];
    });
    if (!pairs.length || !syApply(pairs)) {
      setMsg({
        ok: false,
        t: 'This device could not store the progress, so nothing was changed.'
      });
      setAsk(false);
      return;
    }
    setMsg({
      ok: true,
      t: 'Loaded ' + pairs.length + ' ' + (pairs.length === 1 ? 'record' : 'records') + '. Reloading the page…'
    });
    setFile(null);
    setAsk(false);
    syReload();
  };
  return React.createElement(Box, {
    title: "Move progress by file"
  }, React.createElement("p", {
    className: "m-0 text-[12.5px] leading-snug d max-w-3xl"
  }, "Works with no sign-in and no connection, so it is also how progress gets into a saved offline copy. The file holds your lesson scores, practice and quiz results, lab challenges, review schedule, mock exam history and Content review sign-offs. It is plain text that you can open and read."), React.createElement("div", {
    className: "grid gap-3 mt-3 grid-cols-[minmax(0,1fr)]"
  }, React.createElement("div", {
    className: "flex flex-wrap items-center gap-2"
  }, React.createElement("button", {
    className: "btn",
    disabled: busy,
    onClick: save
  }, React.createElement("span", {
    className: "inline-flex items-center gap-1"
  }, React.createElement(Icon, {
    name: "Download",
    size: 14
  }), "Save my progress to a file"))), React.createElement("div", {
    className: "grid gap-1.5"
  }, React.createElement("label", {
    htmlFor: "sy-file",
    className: "lab"
  }, "Load progress from a file"), React.createElement("input", {
    id: "sy-file",
    type: "file",
    accept: ".json,application/json,text/plain",
    onChange: onFile,
    className: "text-[13px]"
  }), React.createElement("label", {
    htmlFor: "sy-paste",
    className: "lab mt-1"
  }, "or paste its text"), React.createElement("textarea", {
    id: "sy-paste",
    rows: 3,
    value: txt,
    onChange: function onChange(e) {
      return setTxt(e.target.value);
    },
    placeholder: "Paste the contents of a progress file",
    className: "mono text-[11px]",
    style: _objectSpread(_objectSpread({}, F_INPUT), {}, {
      resize: 'vertical'
    })
  }), React.createElement("div", null, React.createElement("button", {
    className: "btn",
    disabled: !txt.trim(),
    onClick: function onClick() {
      read(txt.trim());
      setTxt('');
    }
  }, "Read pasted text"))), file && React.createElement("div", {
    className: "inset p-3 grid gap-2 grid-cols-[minmax(0,1fr)]"
  }, React.createElement("div", {
    className: "text-[13px]"
  }, "This file was saved", file.t ? ' ' + syDate(file.t) : '', file.dev ? ' on “' + file.dev + '”' : '', ". Choose what to take from it."), React.createElement("ul", {
    className: "m-0 pl-0 list-none grid gap-1.5 grid-cols-[minmax(0,1fr)]",
    "aria-label": "What the file holds"
  }, Object.keys(file.stores).map(function (k) {
    var same = syRead(k) === file.stores[k],
      id = 'sy-pick-' + SY.index(k);
    return React.createElement("li", {
      key: k,
      className: "flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px]"
    }, React.createElement("label", {
      htmlFor: id,
      className: "flex items-center gap-1.5 cursor-pointer"
    }, React.createElement("input", {
      id: id,
      type: "checkbox",
      checked: !!pick[k],
      disabled: same,
      onChange: function onChange(e) {
        setPick(function (p) {
          return _objectSpread(_objectSpread({}, p), {}, _defineProperty({}, k, e.target.checked));
        });
        setAsk(false);
      }
    }), SY.name(k)), React.createElement("span", {
      className: "d text-[12px]"
    }, "file ", SY.kb(file.stores[k].length), " \xB7 this device ", syRead(k) ? SY.kb(syRead(k).length) : 'nothing', same ? ' · already the same' : SY.STORES[SY.index(k)].merge && syRead(k) ? ' · will be merged, the later sign-off wins' : syRead(k) ? ' · will be replaced' : ''));
  })), file.skipped.length > 0 && React.createElement("div", {
    className: "text-[12.5px] a"
  }, file.skipped.length, " ", file.skipped.length === 1 ? 'part was' : 'parts were', " left out because ", file.skipped.length === 1 ? 'it is' : 'they are', " not usable."), React.createElement("div", {
    className: "flex flex-wrap items-center gap-2"
  }, !ask && React.createElement("button", {
    className: "btn on cy",
    disabled: !chosen.length,
    onClick: function onClick() {
      return setAsk(true);
    }
  }, "Use the selected\u2026"), ask && React.createElement("span", {
    className: "flex flex-wrap items-center gap-2 text-[12.5px]"
  }, "Replace or merge ", chosen.length, " ", chosen.length === 1 ? 'record' : 'records', " on this device and reload? What they replace is kept aside once, so you can undo. ", React.createElement("button", {
    className: "btn on am",
    onClick: go
  }, "Yes, load them"), React.createElement("button", {
    className: "btn",
    onClick: function onClick() {
      return setAsk(false);
    }
  }, "Cancel")), React.createElement("button", {
    className: "btn ml-auto",
    onClick: function onClick() {
      setFile(null);
      setAsk(false);
    }
  }, "Close"))), React.createElement("div", {
    role: "status",
    "aria-live": "polite",
    className: "text-[12.5px] ".concat(msg ? msg.ok ? 'g' : 'r' : '')
  }, msg && msg.t)));
}
export var syLive = function syLive() {
  return typeof window !== 'undefined' && !!window.claude && typeof window.claude.use === 'function';
};
export function SyncBox() {
  var meta = syMeta();
  var _useState343 = useState(meta.dev),
    _useState344 = _slicedToArray(_useState343, 2),
    dev = _useState344[0],
    setDev = _useState344[1],
    _useState345 = useState(null),
    _useState346 = _slicedToArray(_useState345, 2),
    cap = _useState346[0],
    setCap = _useState346[1],
    _useState347 = useState(null),
    _useState348 = _slicedToArray(_useState347, 2),
    rows = _useState348[0],
    setRows = _useState348[1],
    _useState349 = useState({}),
    _useState350 = _slicedToArray(_useState349, 2),
    choice = _useState350[0],
    setChoice = _useState350[1],
    _useState351 = useState(false),
    _useState352 = _slicedToArray(_useState351, 2),
    busy = _useState352[0],
    setBusy = _useState352[1],
    _useState353 = useState(null),
    _useState354 = _slicedToArray(_useState353, 2),
    msg = _useState354[0],
    setMsg = _useState354[1],
    _useState355 = useState(false),
    _useState356 = _slicedToArray(_useState355, 2),
    ask = _useState356[0],
    setAsk = _useState356[1],
    _useState357 = useState(false),
    _useState358 = _slicedToArray(_useState357, 2),
    del = _useState358[0],
    setDel = _useState358[1],
    _useState359 = useState(function () {
      return syBackup();
    }),
    _useState360 = _slicedToArray(_useState359, 2),
    bk = _useState360[0],
    setBk = _useState360[1],
    _useState361 = useState(false),
    _useState362 = _slicedToArray(_useState361, 2),
    undo = _useState362[0],
    setUndo = _useState362[1];
  var live = syLive();
  var getCap = function () {
    var _ref265 = _asyncToGenerator(_regeneratorRuntime().mark(function _callee3() {
      var _yield$Promise$all, _yield$Promise$all2, db, user, uid, c;
      return _regeneratorRuntime().wrap(function _callee3$(_context3) {
        while (1) switch (_context3.prev = _context3.next) {
          case 0:
            if (!cap) {
              _context3.next = 2;
              break;
            }
            return _context3.abrupt("return", cap);
          case 2:
            _context3.prev = 2;
            _context3.next = 5;
            return Promise.all([window.claude.use('db'), window.claude.use('user')]);
          case 5:
            _yield$Promise$all = _context3.sent;
            _yield$Promise$all2 = _slicedToArray(_yield$Promise$all, 2);
            db = _yield$Promise$all2[0];
            user = _yield$Promise$all2[1];
            if (!(db && user)) {
              _context3.next = 15;
              break;
            }
            _context3.next = 12;
            return user.id();
          case 12:
            _context3.t0 = _context3.sent;
            _context3.next = 16;
            break;
          case 15:
            _context3.t0 = null;
          case 16:
            uid = _context3.t0;
            if (!(!db || !uid)) {
              _context3.next = 19;
              break;
            }
            return _context3.abrupt("return", null);
          case 19:
            c = {
              db: db,
              uid: uid
            };
            setCap(c);
            return _context3.abrupt("return", c);
          case 24:
            _context3.prev = 24;
            _context3.t1 = _context3["catch"](2);
            return _context3.abrupt("return", null);
          case 27:
          case "end":
            return _context3.stop();
        }
      }, _callee3, null, [[2, 24]]);
    }));
    return function getCap() {
      return _ref265.apply(this, arguments);
    };
  }();
  var planRows = function planRows(man) {
    return SY.STORES.map(function (s) {
      var L = syRead(s.k),
        R = man.stores[s.k] || null,
        base = meta.st[s.k] && meta.st[s.k].h;
      var act = SY.plan(L, R, base);
      if (act === 'conflict' && s.merge) act = 'merge';
      return {
        k: s.k,
        n: s.n,
        act: act,
        lsz: L ? L.length : 0,
        rsz: R ? R.len : 0,
        rdev: R ? R.dev : '',
        rt: R ? R.t : 0,
        mine: R && R.did && R.did === meta.did
      };
    });
  };
  var check = function () {
    var _ref266 = _asyncToGenerator(_regeneratorRuntime().mark(function _callee4() {
      var c, man;
      return _regeneratorRuntime().wrap(function _callee4$(_context4) {
        while (1) switch (_context4.prev = _context4.next) {
          case 0:
            setBusy(true);
            setMsg(null);
            setAsk(false);
            syFlush();
            _context4.next = 6;
            return getCap();
          case 6:
            c = _context4.sent;
            if (c) {
              _context4.next = 11;
              break;
            }
            setMsg({
              ok: false,
              t: 'Sync is not available in this view. It needs this page opened inside Claude, signed in, with permission to save data.'
            });
            setBusy(false);
            return _context4.abrupt("return");
          case 11:
            _context4.prev = 11;
            _context4.next = 14;
            return syReadMan(c.db, c.uid);
          case 14:
            man = _context4.sent;
            setRows(planRows(man));
            setChoice({});
            _context4.next = 22;
            break;
          case 19:
            _context4.prev = 19;
            _context4.t0 = _context4["catch"](11);
            setMsg({
              ok: false,
              t: syErr(_context4.t0)
            });
          case 22:
            setBusy(false);
          case 23:
          case "end":
            return _context4.stop();
        }
      }, _callee4, null, [[11, 19]]);
    }));
    return function check() {
      return _ref266.apply(this, arguments);
    };
  }();
  var todo = rows ? rows.filter(function (r) {
    return r.act === 'push' || r.act === 'pull' || r.act === 'merge' || r.act === 'conflict' && choice[r.k];
  }) : [];
  var open = rows ? rows.filter(function (r) {
    return r.act === 'conflict' && !choice[r.k];
  }) : [];
  var pulls = todo.filter(function (r) {
    return r.act === 'pull' || r.act === 'merge' || r.act === 'conflict' && choice[r.k] === 'theirs';
  });
  var run = function () {
    var _ref267 = _asyncToGenerator(_regeneratorRuntime().mark(function _callee5() {
      var c, now, pairs, sent, up, pl, skipped, man, _iterator11, _step11, s, L, R, base, act, ch, rt, m, man2;
      return _regeneratorRuntime().wrap(function _callee5$(_context5) {
        while (1) switch (_context5.prev = _context5.next) {
          case 0:
            setBusy(true);
            setMsg(null);
            setAsk(false);
            syFlush();
            _context5.next = 6;
            return getCap();
          case 6:
            c = _context5.sent;
            if (c) {
              _context5.next = 11;
              break;
            }
            setMsg({
              ok: false,
              t: 'Sync is not available in this view.'
            });
            setBusy(false);
            return _context5.abrupt("return");
          case 11:
            now = Date.now(), pairs = [], sent = [], up = {}, pl = {};
            skipped = 0;
            _context5.prev = 13;
            _context5.next = 16;
            return syReadMan(c.db, c.uid);
          case 16:
            man = _context5.sent;
            _iterator11 = _createForOfIteratorHelper(SY.STORES);
            _context5.prev = 18;
            _iterator11.s();
          case 20:
            if ((_step11 = _iterator11.n()).done) {
              _context5.next = 74;
              break;
            }
            s = _step11.value;
            L = syRead(s.k), R = man.stores[s.k] || null, base = meta.st[s.k] && meta.st[s.k].h;
            act = SY.plan(L, R, base);
            ch = choice[s.k];
            if (!(act === 'conflict')) {
              _context5.next = 40;
              break;
            }
            if (!s.merge) {
              _context5.next = 30;
              break;
            }
            act = 'merge';
            _context5.next = 40;
            break;
          case 30:
            if (!(ch === 'mine')) {
              _context5.next = 34;
              break;
            }
            act = 'push';
            _context5.next = 40;
            break;
          case 34:
            if (!(ch === 'theirs')) {
              _context5.next = 38;
              break;
            }
            act = 'pull';
            _context5.next = 40;
            break;
          case 38:
            skipped++;
            return _context5.abrupt("continue", 72);
          case 40:
            if (!(act === 'push')) {
              _context5.next = 50;
              break;
            }
            if (SY.check(s.k, L).ok) {
              _context5.next = 44;
              break;
            }
            skipped++;
            return _context5.abrupt("continue", 72);
          case 44:
            _context5.next = 46;
            return syWriteStore(c.db, c.uid, s.k, L, now);
          case 46:
            up[s.k] = {
              h: SY.sig(L),
              t: now
            };
            sent.push(s.k);
            _context5.next = 72;
            break;
          case 50:
            if (!(act === 'pull' || act === 'merge')) {
              _context5.next = 71;
              break;
            }
            _context5.next = 53;
            return syReadStore(c.db, c.uid, s.k, man);
          case 53:
            rt = _context5.sent;
            if (!(rt == null || !SY.check(s.k, rt).ok)) {
              _context5.next = 57;
              break;
            }
            skipped++;
            return _context5.abrupt("continue", 72);
          case 57:
            if (!(act === 'merge' && L)) {
              _context5.next = 67;
              break;
            }
            m = SY.mergeAudit(L, rt).text;
            if (!(m !== rt)) {
              _context5.next = 63;
              break;
            }
            _context5.next = 62;
            return syWriteStore(c.db, c.uid, s.k, m, now);
          case 62:
            sent.push(s.k);
          case 63:
            if (m !== L) pairs.push([s.k, m]);
            pl[s.k] = {
              h: SY.sig(m),
              t: now
            };
            _context5.next = 69;
            break;
          case 67:
            pairs.push([s.k, rt]);
            pl[s.k] = {
              h: SY.sig(rt),
              t: now
            };
          case 69:
            _context5.next = 72;
            break;
          case 71:
            if (act === 'same') {
              up[s.k] = {
                h: SY.sig(L),
                t: meta.st[s.k] ? meta.st[s.k].t : now
              };
            }
          case 72:
            _context5.next = 20;
            break;
          case 74:
            _context5.next = 79;
            break;
          case 76:
            _context5.prev = 76;
            _context5.t0 = _context5["catch"](18);
            _iterator11.e(_context5.t0);
          case 79:
            _context5.prev = 79;
            _iterator11.f();
            return _context5.finish(79);
          case 82:
            Object.assign(meta.st, up);
            if (!pairs.length) {
              _context5.next = 95;
              break;
            }
            if (syApply(pairs)) {
              _context5.next = 89;
              break;
            }
            syMetaSave();
            setMsg({
              ok: false,
              t: 'This device could not store the other copy, so nothing here was changed.'
            });
            setBusy(false);
            return _context5.abrupt("return");
          case 89:
            Object.assign(meta.st, pl);
            syMetaSave();
            setBk(syBackup());
            setMsg({
              ok: true,
              t: 'Sent ' + sent.length + ' and received ' + pairs.length + '. Reloading the page to show them…'
            });
            syReload();
            return _context5.abrupt("return");
          case 95:
            Object.assign(meta.st, pl);
            syMetaSave();
            _context5.next = 99;
            return syReadMan(c.db, c.uid);
          case 99:
            man2 = _context5.sent;
            setRows(planRows(man2));
            setChoice({});
            setMsg({
              ok: true,
              t: (sent.length ? 'Sent ' + sent.length + ' ' + (sent.length === 1 ? 'record' : 'records') + ' to your sync copy.' : 'Already up to date.') + (skipped ? ' ' + skipped + ' left alone: ' + (open.length ? 'choose what to do with the ones that changed on both sides.' : 'not usable.') : '')
            });
            _context5.next = 110;
            break;
          case 105:
            _context5.prev = 105;
            _context5.t1 = _context5["catch"](13);
            Object.assign(meta.st, up);
            syMetaSave();
            setMsg({
              ok: false,
              t: syErr(_context5.t1)
            });
          case 110:
            setBusy(false);
          case 111:
          case "end":
            return _context5.stop();
        }
      }, _callee5, null, [[13, 105], [18, 76, 79, 82]]);
    }));
    return function run() {
      return _ref267.apply(this, arguments);
    };
  }();
  var wipe = function () {
    var _ref268 = _asyncToGenerator(_regeneratorRuntime().mark(function _callee6() {
      var c;
      return _regeneratorRuntime().wrap(function _callee6$(_context6) {
        while (1) switch (_context6.prev = _context6.next) {
          case 0:
            setBusy(true);
            setMsg(null);
            _context6.next = 4;
            return getCap();
          case 4:
            c = _context6.sent;
            if (c) {
              _context6.next = 10;
              break;
            }
            setMsg({
              ok: false,
              t: 'Sync is not available in this view.'
            });
            setBusy(false);
            setDel(false);
            return _context6.abrupt("return");
          case 10:
            _context6.prev = 10;
            _context6.next = 13;
            return syDeleteAll(c.db, c.uid);
          case 13:
            meta.st = {};
            syMetaSave();
            setRows(null);
            setMsg({
              ok: true,
              t: 'Your sync copy was deleted. This device’s progress was not touched.'
            });
            _context6.next = 22;
            break;
          case 19:
            _context6.prev = 19;
            _context6.t0 = _context6["catch"](10);
            setMsg({
              ok: false,
              t: syErr(_context6.t0)
            });
          case 22:
            setDel(false);
            setBusy(false);
          case 24:
          case "end":
            return _context6.stop();
        }
      }, _callee6, null, [[10, 19]]);
    }));
    return function wipe() {
      return _ref268.apply(this, arguments);
    };
  }();
  var restore = function restore() {
    var b = syBackup();
    if (!b) {
      setBk(null);
      setUndo(false);
      return;
    }
    if (!syApply(Object.keys(b.stores).map(function (k) {
      return [k, b.stores[k]];
    }))) {
      setMsg({
        ok: false,
        t: 'This device could not store the earlier copies, so nothing was changed.'
      });
      setUndo(false);
      return;
    }
    try {
      localStorage.removeItem(SY.BK);
    } catch (e) {}
    setBk(null);
    setUndo(false);
    setMsg({
      ok: true,
      t: 'Restored. Reloading the page…'
    });
    syReload();
  };
  var label = function label(r) {
    return r.act === 'push' ? 'Send this device’s copy' : r.act === 'pull' ? 'Get the sync copy' + (r.rdev ? ' (from “' + r.rdev + '”)' : '') : r.act === 'merge' ? 'Merge both, the later sign-off wins' : r.act === 'same' ? 'Same on both' : r.act === 'empty' ? 'Nothing here yet' : 'Changed on both';
  };
  var live2 = live;
  return React.createElement(Box, {
    title: "Keep progress in step across devices"
  }, React.createElement("div", {
    className: "grid gap-2 text-[13px] leading-relaxed max-w-3xl"
  }, React.createElement("p", {
    className: "m-0"
  }, "Sync keeps one private copy of your progress in your own area of this page\u2019s storage; other people the page is shared with cannot read it through this page. It needs you signed in to Claude with permission to save data on the page (Contributor access or higher). Open the page on another device signed in to the same Claude account, press ", React.createElement("b", null, "Check"), ", and bring the progress across."), React.createElement("p", {
    className: "m-0 d text-[12.5px]"
  }, React.createElement("b", null, "How it decides."), " Per record (lessons, labs, review and so on) it compares this device with the sync copy and with what the two held the last time you synced. If only one side changed, that side wins. If both changed, you choose, except for Content review sign-offs, which are merged (the later sign-off for each item wins). Getting the sync copy replaces this device\u2019s record and reloads the page; the record it replaces is kept aside once so you can undo. Press Check on one device at a time."), !live2 && React.createElement("p", {
    className: "m-0 a"
  }, "Sync is not available here. It works only when this page is open inside Claude and you are signed in. In a saved offline copy, use the progress file above.")), React.createElement("div", {
    className: "grid gap-3 mt-3 grid-cols-[minmax(0,1fr)]"
  }, React.createElement("div", {
    className: "grid gap-1 max-w-sm"
  }, React.createElement("label", {
    htmlFor: "sy-dev",
    className: "lab"
  }, "Name this device (so you can tell which one saved what)"), React.createElement("input", {
    id: "sy-dev",
    type: "text",
    autoComplete: "off",
    maxLength: SY.MAXDEV,
    value: dev,
    placeholder: "for example Laptop or Phone",
    onChange: function onChange(e) {
      var v = AU.str(e.target.value, SY.MAXDEV);
      setDev(e.target.value);
      meta.dev = v;
      syMetaSave();
    },
    className: "text-[13px]",
    style: F_INPUT
  })), React.createElement("div", {
    className: "flex flex-wrap items-center gap-2"
  }, React.createElement("button", {
    className: "btn on cy",
    disabled: busy || !live2,
    onClick: check
  }, React.createElement("span", {
    className: "inline-flex items-center gap-1"
  }, React.createElement(Icon, {
    name: "RefreshCw",
    size: 14
  }), rows ? 'Check again' : 'Check')), rows && !ask && React.createElement("button", {
    className: "btn on",
    disabled: busy || !todo.length,
    onClick: function onClick() {
      return pulls.length ? setAsk(true) : run();
    }
  }, "Sync now", todo.length ? ' (' + todo.length + ')' : ''), rows && ask && React.createElement("span", {
    className: "flex flex-wrap items-center gap-2 text-[12.5px]"
  }, "Replace ", pulls.length, " ", pulls.length === 1 ? 'record' : 'records', " on this device with the sync copy and reload? ", React.createElement("button", {
    className: "btn on am",
    onClick: run
  }, "Yes, sync"), React.createElement("button", {
    className: "btn",
    onClick: function onClick() {
      return setAsk(false);
    }
  }, "Cancel"))), rows && React.createElement("div", {
    className: "overflow-x-auto"
  }, React.createElement("table", {
    className: "text-[12.5px] w-full",
    style: {
      borderCollapse: 'collapse',
      minWidth: 'max-content'
    }
  }, React.createElement("caption", {
    className: "sr-only"
  }, "Each kind of progress, this device against the sync copy"), React.createElement("thead", null, React.createElement("tr", null, React.createElement("th", {
    scope: "col",
    className: "lab text-left px-2 py-1"
  }, "Progress"), React.createElement("th", {
    scope: "col",
    className: "lab text-right px-2 py-1"
  }, "This device"), React.createElement("th", {
    scope: "col",
    className: "lab text-right px-2 py-1"
  }, "Sync copy"), React.createElement("th", {
    scope: "col",
    className: "lab text-left px-2 py-1"
  }, "What happens"))), React.createElement("tbody", null, rows.map(function (r) {
    return React.createElement("tr", {
      key: r.k,
      style: {
        borderTop: '1px solid var(--line)'
      }
    }, React.createElement("th", {
      scope: "row",
      className: "text-left px-2 py-1 font-normal"
    }, r.n), React.createElement("td", {
      className: "mono px-2 py-1 text-right"
    }, r.lsz ? SY.kb(r.lsz) : 'none'), React.createElement("td", {
      className: "mono px-2 py-1 text-right"
    }, r.rsz ? SY.kb(r.rsz) : 'none', r.rt ? React.createElement("div", {
      className: "d text-[11px]"
    }, syDate(r.rt), r.rdev ? ' · ' + r.rdev : '') : null), React.createElement("td", {
      className: "px-2 py-1"
    }, r.act === 'conflict' ? React.createElement("fieldset", {
      className: "m-0 p-0 border-0 min-w-0"
    }, React.createElement("legend", {
      className: "a text-[12.5px] p-0"
    }, "Changed on both. Keep:"), React.createElement("div", {
      className: "flex flex-wrap gap-x-3 gap-y-1"
    }, [['mine', 'this device'], ['theirs', 'the sync copy']].map(function (_ref269) {
      var _ref270 = _slicedToArray(_ref269, 2),
        v = _ref270[0],
        l = _ref270[1];
      return React.createElement("label", {
        key: v,
        htmlFor: 'sy-ch-' + SY.index(r.k) + v,
        className: "flex items-center gap-1.5 cursor-pointer"
      }, React.createElement("input", {
        id: 'sy-ch-' + SY.index(r.k) + v,
        type: "radio",
        name: 'sy-ch-' + SY.index(r.k),
        checked: choice[r.k] === v,
        onChange: function onChange() {
          setChoice(function (c) {
            return _objectSpread(_objectSpread({}, c), {}, _defineProperty({}, r.k, v));
          });
          setAsk(false);
        }
      }), l);
    }))) : React.createElement("span", {
      className: r.act === 'push' || r.act === 'pull' || r.act === 'merge' ? 'a' : 'd'
    }, label(r))));
  })))), rows && open.length > 0 && React.createElement("div", {
    className: "text-[12.5px] a",
    role: "status"
  }, open.length, " ", open.length === 1 ? 'record changed' : 'records changed', " on both sides. Choose which to keep for ", open.length === 1 ? 'it' : 'each', ", or leave ", open.length === 1 ? 'it' : 'them', " alone."), bk && React.createElement("div", {
    className: "inset p-3 grid gap-1.5 text-[12.5px]"
  }, React.createElement("div", null, "Before the last load or sync, this device\u2019s earlier copy of ", Object.keys(bk.stores).length, " ", Object.keys(bk.stores).length === 1 ? 'record was' : 'records were', " set aside", bk.t ? ' (' + syDate(bk.t) + ')' : '', "."), React.createElement("div", {
    className: "flex flex-wrap items-center gap-2"
  }, !undo && React.createElement("button", {
    className: "btn",
    onClick: function onClick() {
      return setUndo(true);
    }
  }, "Restore the earlier copy\u2026"), undo && React.createElement("span", {
    className: "flex flex-wrap items-center gap-2"
  }, "Put them back and reload? ", React.createElement("button", {
    className: "btn on am",
    onClick: restore
  }, "Yes, restore"), React.createElement("button", {
    className: "btn",
    onClick: function onClick() {
      return setUndo(false);
    }
  }, "Cancel")))), React.createElement("div", {
    className: "flex flex-wrap items-center gap-2 text-[12.5px]"
  }, !del && React.createElement("button", {
    className: "btn",
    disabled: busy || !live2,
    onClick: function onClick() {
      return setDel(true);
    }
  }, "Delete my sync copy\u2026"), del && React.createElement("span", {
    className: "flex flex-wrap items-center gap-2"
  }, "Delete the sync copy of your progress? This device keeps its own. ", React.createElement("button", {
    className: "btn on am",
    disabled: busy,
    onClick: wipe
  }, "Yes, delete it"), React.createElement("button", {
    className: "btn",
    onClick: function onClick() {
      return setDel(false);
    }
  }, "Cancel"))), React.createElement("div", {
    role: "status",
    "aria-live": "polite",
    className: "text-[12.5px] ".concat(msg ? msg.ok ? 'g' : 'r' : '')
  }, msg && msg.t)));
}
export function OfflineSync() {
  return React.createElement("div", {
    className: "p-3 md:p-4 min-w-0 grid gap-4 grid-cols-[minmax(0,1fr)]"
  }, React.createElement(OfflineBox, null), React.createElement(ProgressFile, null), React.createElement(ResultsBox, null), React.createElement(SyncBox, null));
}
