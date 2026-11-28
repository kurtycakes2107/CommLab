// Module 19: lab report
// Recovered from CommsLab v34 (main script lines 59993-61688).
import * as React from 'react';
import { NV, NavCtx } from '../nav/model.js';
import { accLoad } from '../account/account.js';
import { syDay, sySaveFile } from '../sync/offline-sync.js';
import { mkLoad } from '../review/mock-exam.js';
import { rvDescribe } from '../review/review-content.js';
import { RV, rvLoad } from '../review/review-store.js';
import { SPEC_PACK } from '../specialty/ui.js';
import { Box } from '../labs/lab-ui.js';
import { LAB_KEY, labLoad } from '../labs/lab-content.js';
import { dGet } from '../practice/practice-ui.js';
import { DEP } from '../practice/problem-data.js';
import { FORMS } from '../reference/formula-data.js';
import { mLevel, mast } from '../learn/competencies.js';
import { loadStore } from '../learn/course-platform.js';
import { COMPS, LESSONS, TRACKS } from '../learn/course-content.js';
import { Icon } from '../ui/primitives.js';
import { useEffect, useMemo, useRef, useState } from '../core/react-hooks.js';
import { _asyncToGenerator, _createForOfIteratorHelper, _defineProperty, _objectSpread, _regeneratorRuntime, _slicedToArray, _toConsumableArray, _typeof } from '../core/helpers.js';

export var LR = {
  KEY: 'comms-report-v1',
  MAXRUNS: 12,
  MAXPLOTS: 4,
  MAXROWS: 60,
  MAXIMG: 420000,
  MAXTOTAL: 1400000,
  CAPTURABLE: ['m1', 'm2', 'm3', 'm4', 'm9', 'm10', 'm15', 'm17']
};
LR.FIELDS = [['student', 'Student name', 80], ['number', 'Student number', 30], ['course', 'Course', 60], ['section', 'Section', 30], ['instructor', 'Instructor', 60]];
LR.TEXTS = [['aim', 'Objective', 1500, 'What this laboratory exercise set out to show, in your own words.'], ['theory', 'Method and theory', 4000, 'The equations you used and how you set up each run.'], ['analysis', 'Analysis and discussion', 4000, 'Compare the readings with the expected values. Explain any difference.'], ['conclusion', 'Conclusion', 2000, 'What you found, and what it means for a real system.']];
LR.str = function (v, max) {
  return typeof v === 'string' ? v.replace(/\r\n?/g, '\n').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f\u2028\u2029]/g, ' ').slice(0, max) : '';
};
LR.line = function (v, max) {
  return LR.str(v, max * 3).replace(/\s+/g, ' ').trim().slice(0, max);
};
LR.IMGRE = /^data:image\/(png|jpeg|svg\+xml);base64,[A-Za-z0-9+\/]+={0,2}$/;
LR.imgOk = function (s) {
  return typeof s === 'string' && s.length <= LR.MAXIMG && LR.IMGRE.test(s);
};
LR.IDRE = /^[0-9a-z]{4,20}$/;
LR.newId = function (rand) {
  var s = '';
  while (s.length < 10) s += Math.floor(rand() * 36).toString(36);
  return s;
};
LR.fresh = function () {
  return {
    v: 1,
    student: '',
    number: '',
    course: '',
    section: '',
    instructor: '',
    title: 'Laboratory report',
    date: '',
    aim: '',
    theory: '',
    analysis: '',
    conclusion: '',
    light: true,
    runs: []
  };
};
LR.rows = function (a) {
  var out = [];
  if (!Array.isArray(a)) return out;
  var _iterator19 = _createForOfIteratorHelper(a),
    _step19;
  try {
    for (_iterator19.s(); !(_step19 = _iterator19.n()).done;) {
      var r = _step19.value;
      if (out.length >= LR.MAXROWS) break;
      if (!Array.isArray(r)) continue;
      var l = LR.line(r[0], 60),
        v = LR.line(r[1], 90);
      if (l) out.push([l, v]);
    }
  } catch (err) {
    _iterator19.e(err);
  } finally {
    _iterator19.f();
  }
  return out;
};
LR.cleanPlot = function (p) {
  if (!p || _typeof(p) !== 'object' || !LR.imgOk(p.src)) return null;
  var dim = function dim(x) {
    x = Math.round(Number(x));
    return x >= 1 && x <= 4000 ? x : 0;
  };
  var w = dim(p.w),
    h = dim(p.h);
  if (!w || !h) return null;
  return {
    src: p.src,
    w: w,
    h: h,
    cap: LR.line(p.cap, 80)
  };
};
LR.cleanRun = function (r) {
  if (!r || _typeof(r) !== 'object' || typeof r.id !== 'string' || !LR.IDRE.test(r.id) || LR.CAPTURABLE.indexOf(r.mod) < 0) return null;
  var t = Number(r.t);
  if (!(t >= 0 && t < 3e13)) return null;
  var name = LR.line(r.name, 80),
    plots = [];
  if (Array.isArray(r.plots)) {
    var _iterator20 = _createForOfIteratorHelper(r.plots),
      _step20;
    try {
      for (_iterator20.s(); !(_step20 = _iterator20.n()).done;) {
        var p = _step20.value;
        if (plots.length >= LR.MAXPLOTS) break;
        var c = LR.cleanPlot(p);
        if (c) plots.push(c);
      }
    } catch (err) {
      _iterator20.e(err);
    } finally {
      _iterator20.f();
    }
  }
  return {
    id: r.id,
    mod: r.mod,
    name: name,
    title: LR.line(r.title, 120) || name,
    t: Math.floor(t),
    settings: LR.rows(r.settings),
    readings: LR.rows(r.readings),
    plots: plots,
    obs: LR.str(r.obs, 3000)
  };
};
LR.clean = function (j) {
  var o = LR.fresh();
  if (!j || _typeof(j) !== 'object' || Array.isArray(j)) return o;
  LR.FIELDS.forEach(function (_ref316) {
    var _ref317 = _slicedToArray(_ref316, 3),
      k = _ref317[0],
      max = _ref317[2];
    o[k] = LR.line(j[k], max);
  });
  o.title = LR.line(j.title, 120) || o.title;
  o.date = LR.line(j.date, 20);
  LR.TEXTS.forEach(function (_ref318) {
    var _ref319 = _slicedToArray(_ref318, 3),
      k = _ref319[0],
      max = _ref319[2];
    o[k] = LR.str(j[k], max);
  });
  o.light = j.light !== false;
  var seen = {};
  if (Array.isArray(j.runs)) {
    var _iterator21 = _createForOfIteratorHelper(j.runs),
      _step21;
    try {
      for (_iterator21.s(); !(_step21 = _iterator21.n()).done;) {
        var r = _step21.value;
        if (o.runs.length >= LR.MAXRUNS) break;
        var c = LR.cleanRun(r);
        if (c && !seen[c.id]) {
          seen[c.id] = 1;
          o.runs.push(c);
        }
      }
    } catch (err) {
      _iterator21.e(err);
    } finally {
      _iterator21.f();
    }
  }
  return o;
};
LR.size = function (rep) {
  return JSON.stringify(rep).length;
};
LR.addRun = function (rep, run) {
  var c = LR.cleanRun(run);
  if (!c) return {
    ok: false,
    why: 'That capture was not in a form the report can keep.'
  };
  if (rep.runs.length >= LR.MAXRUNS) return {
    ok: false,
    why: 'The report already holds ' + LR.MAXRUNS + ' runs. Remove one first.'
  };
  if (rep.runs.some(function (r) {
    return r.id === c.id;
  })) return {
    ok: false,
    why: 'That run is already in the report.'
  };
  var next = _objectSpread(_objectSpread({}, rep), {}, {
    runs: [].concat(_toConsumableArray(rep.runs), [c])
  });
  if (LR.size(next) > LR.MAXTOTAL) return {
    ok: false,
    why: 'The report is full. Remove a run, or capture again with fewer plots.'
  };
  return {
    ok: true,
    rep: next
  };
};
LR.setRun = function (rep, id, patch) {
  return _objectSpread(_objectSpread({}, rep), {}, {
    runs: rep.runs.map(function (r) {
      return r.id !== id ? r : _objectSpread(_objectSpread({}, r), {}, {
        title: patch.title !== undefined ? LR.line(patch.title, 120) || r.title : r.title,
        obs: patch.obs !== undefined ? LR.str(patch.obs, 3000) : r.obs
      });
    })
  });
};
LR.removeRun = function (rep, id) {
  return _objectSpread(_objectSpread({}, rep), {}, {
    runs: rep.runs.filter(function (r) {
      return r.id !== id;
    })
  });
};
LR.moveRun = function (rep, id, dir) {
  var i = rep.runs.findIndex(function (r) {
      return r.id === id;
    }),
    j = i + (dir < 0 ? -1 : 1);
  if (i < 0 || j < 0 || j >= rep.runs.length) return rep;
  var a = rep.runs.slice();
  var t = a[i];
  a[i] = a[j];
  a[j] = t;
  return _objectSpread(_objectSpread({}, rep), {}, {
    runs: a
  });
};
LR.esc = function (s) {
  return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
};
LR.para = function (s) {
  var t = String(s || '').trim();
  if (!t) return '';
  return t.split(/\n{2,}/).map(function (p) {
    return '<p>' + LR.esc(p).replace(/\n/g, '<br>') + '</p>';
  }).join('');
};
LR.stamp = function (t) {
  if (!(t > 0)) return '';
  var d = new Date(t),
    p = function p(n) {
      return String(n).padStart(2, '0');
    };
  return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
};
LR.secNo = function (mod) {
  var m = /^m(\d+)$/.exec(mod || '');
  return m ? +m[1] : 0;
};
LR.CSS = "\n*{box-sizing:border-box}\nhtml{background:#dfe3e8}\nbody{margin:0;color:#111;font:14px/1.5 Georgia,'Times New Roman',serif;-webkit-print-color-adjust:exact;print-color-adjust:exact}\n.paper{max-width:840px;margin:18px auto;background:#fff;padding:30px 38px 26px;box-shadow:0 1px 6px rgba(0,0,0,.25)}\nh1{font:600 22px/1.25 system-ui,'Segoe UI',Arial,sans-serif;margin:0 0 4px}\n.brand{display:flex;align-items:center;gap:8px;margin:0 0 16px;padding-bottom:8px;border-bottom:1px solid #ccc;font:12.5px/1.2 system-ui,'Segoe UI',Arial,sans-serif;color:#555}\n.brand b{font-weight:700;color:#111;font-size:14px}.brand b i{font-style:normal;color:#0e7490}\n.brand svg{flex:none;display:block}\nh2{font:600 13px/1.3 system-ui,'Segoe UI',Arial,sans-serif;letter-spacing:.08em;text-transform:uppercase;margin:22px 0 6px;padding-bottom:3px;border-bottom:1px solid #999}\nh3{font:600 15px/1.3 system-ui,'Segoe UI',Arial,sans-serif;margin:0}\np{margin:0 0 8px}\n.meta{width:100%;border-collapse:collapse;margin:10px 0 0;font:13px/1.4 system-ui,'Segoe UI',Arial,sans-serif}\n.meta td{padding:3px 8px 3px 0;vertical-align:top}.meta td.k{color:#555;width:130px}\n.run{margin:14px 0 0;padding:10px 0 0;border-top:1px solid #ccc;break-inside:avoid-page}\n.run:first-of-type{border-top:0;padding-top:0}\n.src{font:12px/1.4 system-ui,'Segoe UI',Arial,sans-serif;color:#555;margin:2px 0 8px}\n.cols{display:grid;grid-template-columns:1fr 1fr;gap:14px}\ntable.kv{width:100%;border-collapse:collapse;font:12.5px/1.35 system-ui,'Segoe UI',Arial,sans-serif}\ntable.kv caption{text-align:left;font-weight:600;color:#333;padding:0 0 3px}\ntable.kv th,table.kv td{border:1px solid #bbb;padding:3px 6px;text-align:left;vertical-align:top}\ntable.kv td.v{font-family:ui-monospace,'SFMono-Regular',Consolas,'Liberation Mono',monospace;font-size:12px;word-break:break-word}\ntable.kv th{font-weight:400;color:#333;width:48%}\nfigure{margin:10px 0 0;break-inside:avoid}\nfigure img{display:block;max-width:100%;height:auto;border:1px solid #bbb}\n.light figure img{filter:invert(1) hue-rotate(180deg)}\nfigcaption{font:11.5px/1.4 system-ui,'Segoe UI',Arial,sans-serif;color:#555;margin-top:2px}\n.obs{margin:10px 0 0;padding:6px 10px;border-left:3px solid #888;background:#f4f5f6;font-size:13.5px}\n.obs b{font:600 11px system-ui,'Segoe UI',Arial,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#555;display:block;margin-bottom:2px}\n.none{color:#666;font-style:italic}\nfooter{margin-top:24px;padding-top:8px;border-top:1px solid #999;font:11px/1.45 system-ui,'Segoe UI',Arial,sans-serif;color:#555}\n@page{margin:16mm}\n@media print{html{background:#fff}.paper{margin:0;padding:0;max-width:none;box-shadow:none}}\n@media (max-width:620px){.paper{padding:18px 14px}.cols{grid-template-columns:1fr}}\n";
LR.html = function (rep, opt) {
  var o = opt || {},
    E = LR.esc,
    r = LR.clean(rep),
    student = LR.line(o.student || r.student, 80),
    date = r.date || LR.line(o.today, 20);
  var meta = [['Student', student], ['Student number', r.number], ['Course', r.course], ['Section', r.section], ['Instructor', r.instructor], ['Date', date]].filter(function (x) {
    return x[1];
  });
  var kv = function kv(cap, rows) {
    return rows.length ? '<table class="kv"><caption>' + E(cap) + '</caption><tbody>' + rows.map(function (x) {
      return '<tr><th scope="row">' + E(x[0]) + '</th><td class="v">' + E(x[1]) + '</td></tr>';
    }).join('') + '</tbody></table>' : '';
  };
  var runs = r.runs.map(function (u, i) {
    var sn = LR.secNo(u.mod);
    return '<section class="run"><h3>Run ' + (i + 1) + '. ' + E(u.title) + '</h3>' + '<div class="src">' + (sn ? 'Section ' + sn + ' · ' : '') + E(u.name) + (u.t ? ' · read from the simulator on ' + E(LR.stamp(u.t)) : '') + '</div>' + (u.settings.length || u.readings.length ? '<div class="cols"><div>' + kv('Settings', u.settings) + '</div><div>' + kv('Readings', u.readings) + '</div></div>' : '') + u.plots.map(function (p, k) {
      return '<figure><img src="' + p.src + '" width="' + p.w + '" height="' + p.h + '" alt="' + E('Plot ' + (k + 1) + ' of run ' + (i + 1) + (p.cap ? ': ' + p.cap : '')) + '"><figcaption>Figure ' + (i + 1) + '.' + (k + 1) + (p.cap ? '. ' + E(p.cap) : '') + '</figcaption></figure>';
    }).join('') + (u.obs.trim() ? '<div class="obs"><b>Observations</b>' + LR.para(u.obs) + '</div>' : '') + '</section>';
  }).join('');
  var texts = LR.TEXTS.map(function (_ref320) {
    var _ref321 = _slicedToArray(_ref320, 2),
      k = _ref321[0],
      h = _ref321[1];
    return r[k].trim() ? '<h2>' + E(h) + '</h2>' + LR.para(r[k]) : '';
  });
  var brand = '<div class="brand"><svg viewBox="0 0 32 32" width="22" height="22" aria-hidden="true" focusable="false"><rect x="1.5" y="1.5" width="29" height="29" rx="8" fill="#fff" stroke="#0e7490" stroke-width="1.8"/><path d="M5 16C8 6.5 13 6.5 16 16S24 25.5 27 16" fill="none" stroke="#0e7490" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="27" cy="16" r="2.2" fill="#16a34a"/></svg><span><b>Comms<i>Lab</i></b> &middot; Communications Engineering Laboratory</span></div>';
  var body = brand + '<h1>' + E(r.title) + '</h1>' + (meta.length ? '<table class="meta"><tbody>' + meta.map(function (x) {
    return '<tr><td class="k">' + E(x[0]) + '</td><td>' + E(x[1]) + '</td></tr>';
  }).join('') + '</tbody></table>' : '') + texts.slice(0, 2).join('') + '<h2>Data</h2>' + (runs || '<p class="none">No runs were added to this report.</p>') + texts.slice(2).join('') + '<footer>Prepared with CommsLab, an educational model. The settings, readings and plots under Data were read from the simulator at the times shown, and come from a teaching model, not from measurements of real equipment. The other sections were written by the student.</footer>';
  return '<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' + '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; img-src data:; style-src \'unsafe-inline\'">' + '<title>' + E(r.title + (student ? ' - ' + student : '')) + '</title><style>' + LR.CSS + '</style></head><body' + (r.light ? ' class="light"' : '') + '><main class="paper">' + body + '</main></body></html>\n';
};
LR.fileName = function (rep, name, day) {
  var slug = String(name || '').toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 24).replace(/-+$/, '');
  var d = /^\d{4}-\d{2}-\d{2}$/.test(day || '') ? day : '';
  return 'lab-report' + (slug ? '-' + slug : '') + (d ? '-' + d : '') + '.html';
};
LR.summary = function (rep) {
  var r = rep.runs || [];
  return {
    runs: r.length,
    plots: r.reduce(function (a, x) {
      return a + x.plots.length;
    }, 0),
    rows: r.reduce(function (a, x) {
      return a + x.settings.length + x.readings.length;
    }, 0),
    kb: Math.round(LR.size(rep) / 1000)
  };
};
export var EX = {
  COLS: ['Student', 'Student number', 'Exported', 'Area', 'ID', 'Item', 'Score %', 'Correct', 'Attempted', 'Status', 'Date']
};
EX.cell = function (v) {
  if (v === null || v === undefined) return '';
  if (typeof v === 'number') return isFinite(v) ? String(v) : '';
  var s = String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
  if (/[",\r\n]/.test(s)) s = '"' + s.replace(/"/g, '""') + '"';
  return s;
};
EX.line = function (a) {
  return a.map(EX.cell).join(',');
};
EX.csv = function (rows) {
  return '﻿' + rows.map(EX.line).join('\r\n') + '\r\n';
};
EX.day = function (t) {
  if (!(t > 0)) return '';
  var d = new Date(t),
    p = function p(n) {
      return String(n).padStart(2, '0');
    };
  return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
};
EX.mmss = function (s) {
  s = Math.max(0, Math.round(s || 0));
  return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
};
EX.pct = function (a, b) {
  return b > 0 ? Math.round(a / b * 100) : '';
};
export var _exN = function _exN(v) {
  v = Number(v);
  return isFinite(v) ? v : 0;
};
EX.rows = function (inp) {
  var I = inp || {},
    who = [I.student || '', I.number || '', I.exported || ''],
    out = [EX.COLS.slice()];
  var add = function add(area, id, item, score, ok, n, status, date) {
    return out.push([].concat(who, [area, id, item, score, ok, n, status, date]));
  };
  (I.lessons || []).forEach(function (l) {
    var b = _exN(l.best);
    add('Lesson · ' + l.track, l.id, l.title, b > 0 ? Math.round(b) : '', '', '', b >= 80 ? 'Passed (80% or more)' : b > 0 ? 'In progress' : 'Not started', '');
  });
  (I.comps || []).forEach(function (c) {
    return add('Competency · ' + c.subject, c.id, c.unit, c.mastery > 0 ? Math.round(_exN(c.mastery)) : '', '', '', c.level || '', '');
  });
  (I.review || []).forEach(function (r) {
    var n = _exN(r.n),
      ok = _exN(r.ok);
    add('Review · ' + r.src, r.key, r.name, EX.pct(ok, n), ok, n, r.dueNow ? 'Due now' : r.due > 0 ? 'Next review ' + EX.day(r.due) : 'Not scheduled', EX.day(r.last));
  });
  (I.mock || []).forEach(function (m, i) {
    var n = _exN(m.n),
      right = _exN(m.right);
    add('Mock exam', 'Sitting ' + (i + 1), 'Whole sitting', EX.pct(right, n), right, n, 'Time ' + EX.mmss(m.secs) + (m.limit > 0 ? ' of ' + EX.mmss(m.limit) : '') + (m.blank > 0 ? ', ' + m.blank + ' blank' : ''), EX.day(m.t));
    Object.keys(m.subj || {}).sort().forEach(function (s) {
      var e = m.subj[s] || [0, 0];
      add('Mock exam · by subject', 'Sitting ' + (i + 1), s, EX.pct(_exN(e[1]), _exN(e[0])), _exN(e[1]), _exN(e[0]), '', EX.day(m.t));
    });
  });
  var b = I.bee || {};
  if (_exN(b.matches) > 0 || _exN(b.total) > 0) {
    add('Quiz bee', '', 'Matches won', EX.pct(_exN(b.wins), _exN(b.matches)), _exN(b.wins), _exN(b.matches), 'Best score ' + _exN(b.high), '');
    add('Quiz bee', '', 'Questions answered', EX.pct(_exN(b.correct), _exN(b.total)), _exN(b.correct), _exN(b.total), '', '');
  }
  if (I.xp !== undefined && I.xp !== null) add('Learning Platform', '', 'XP', '', '', '', String(_exN(I.xp)), '');
  (I.practice || []).forEach(function (p) {
    var n = _exN(p.n),
      ok = _exN(p.ok);
    if (n > 0) add('Formula and design practice', p.id, p.name || p.id, EX.pct(ok, n), ok, n, '', '');
  });
  (I.challenges || []).forEach(function (c) {
    var t = _exN(c.times);
    if (t > 0) add(c.area, c.id, c.id, '', '', '', 'Solved ' + t + (t === 1 ? ' time' : ' times'), '');
  });
  return out;
};
EX.counts = function (rows) {
  var m = {};
  rows.slice(1).forEach(function (r) {
    var a = String(r[3]).split(' · ')[0];
    m[a] = (m[a] || 0) + 1;
  });
  return m;
};
EX.fileName = function (name, day) {
  var slug = String(name || '').toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 24).replace(/-+$/, '');
  var d = /^\d{4}-\d{2}-\d{2}$/.test(day || '') ? day : '';
  return 'commslab-results' + (slug ? '-' + slug : '') + (d ? '-' + d : '') + '.csv';
};
export var _lr = null;
export var _lrSubs = new Set();
export function lrLoad() {
  if (_lr) return _lr;
  var j = null;
  try {
    j = JSON.parse(localStorage.getItem(LR.KEY));
  } catch (e) {}
  _lr = LR.clean(j);
  return _lr;
}
export function lrSave(next) {
  _lr = next;
  var ok = true;
  if (!(typeof window !== 'undefined' && window.__syHold)) {
    try {
      localStorage.setItem(LR.KEY, JSON.stringify(_lr));
    } catch (e) {
      ok = false;
    }
  }
  _lrSubs.forEach(function (f) {
    return f();
  });
  return ok;
}
export var lrEdit = function lrEdit(patch) {
  return lrSave(_objectSpread(_objectSpread({}, lrLoad()), patch));
};
export function useLrStore() {
  var _useState567 = useState(0),
    _useState568 = _slicedToArray(_useState567, 2),
    f = _useState568[1];
  useEffect(function () {
    var g = function g() {
      return f(function (x) {
        return x + 1;
      });
    };
    _lrSubs.add(g);
    return function () {
      _lrSubs["delete"](g);
    };
  }, []);
  return lrLoad();
}
export var lrProfileName = function lrProfileName() {
  try {
    return accLoad().name || '';
  } catch (e) {
    return '';
  }
};
export var lrVis = function lrVis(e) {
  return !!(e && e.getClientRects && e.getClientRects().length);
};
export var lrTx = function lrTx(e) {
  return (e && e.textContent || '').replace(/\s+/g, ' ').trim();
};
export var lrEsc = function lrEsc(s) {
  return window.CSS && CSS.escape ? CSS.escape(s) : String(s).replace(/[^\w-]/g, '\\$&');
};
export function lrLabel(el, root) {
  var a = el.getAttribute('aria-label');
  if (a && a.trim()) return a.trim();
  if (el.id) {
    var l = root.querySelector('label[for="' + lrEsc(el.id) + '"]');
    if (l) {
      var s = l.querySelector('span > span');
      return lrTx(s || l);
    }
  }
  var w = el.closest('label');
  return w ? lrTx(w.querySelector('span > span') || w) : '';
}
export function lrSettings(root) {
  var out = [],
    seen = {};
  var push = function push(l, v) {
    l = String(l || '').replace(/\s+/g, ' ').trim();
    v = String(v == null ? '' : v).replace(/\s+/g, ' ').trim();
    if (!l || !v) return;
    var k = l + "\x01" + v;
    if (seen[k]) return;
    seen[k] = 1;
    out.push([l, v]);
  };
  root.querySelectorAll('input,select,[role=slider],[role=group][aria-label],[role=tablist]').forEach(function (el) {
    if (!lrVis(el) || el.closest('[data-lr-skip]')) return;
    var tag = el.tagName,
      role = el.getAttribute('role');
    if (tag === 'INPUT') {
      var t = (el.getAttribute('type') || 'text').toLowerCase();
      if (t === 'range') {
        var lab = el.id ? root.querySelector('label[for="' + lrEsc(el.id) + '"]') : null,
          sib = lab && lab.nextElementSibling;
        if (sib && sib.querySelector && sib.querySelector('input')) return;
        push(lrLabel(el, root), sib ? lrTx(sib) : el.value);
        return;
      }
      if (t === 'checkbox') {
        push(lrLabel(el, root), el.checked ? 'on' : 'off');
        return;
      }
      if (t === 'number' || t === 'text' && el.getAttribute('inputmode') === 'decimal') {
        var u = el.nextElementSibling,
          unit = u && u.classList && u.classList.contains('d') ? lrTx(u) : '';
        push(lrLabel(el, root).replace(/\s+value$/i, ''), el.value + (unit ? ' ' + unit : ''));
      }
      return;
    }
    if (tag === 'SELECT') {
      var o = el.selectedOptions && el.selectedOptions[0];
      push(lrLabel(el, root), o ? lrTx(o) : el.value);
      return;
    }
    if (role === 'slider') {
      push(lrLabel(el, root), el.getAttribute('aria-valuetext') || el.getAttribute('aria-valuenow'));
      return;
    }
    if (role === 'tablist') {
      var _t4 = el.querySelector('[role=tab][aria-selected=true]');
      if (_t4) push('Open tab', lrTx(_t4));
      return;
    }
    if (role === 'group') {
      var all = el.querySelectorAll('button[aria-pressed]');
      if (!all.length) return;
      var on = _toConsumableArray(el.querySelectorAll('button[aria-pressed=true]')).map(lrTx).filter(Boolean);
      push(el.getAttribute('aria-label'), on.length ? on.join(' + ') : 'none');
    }
  });
  return out;
}
export function lrReadings(root) {
  var out = [],
    seen = {};
  root.querySelectorAll('.inset').forEach(function (el) {
    if (!lrVis(el) || el.closest('[data-lr-skip]')) return;
    var lab = el.querySelector(':scope > .lab'),
      val = el.querySelector(':scope > .mono');
    if (!lab || !val) return;
    var l = lrTx(lab),
      v = lrTx(val),
      k = l + "\x01" + v;
    if (!l || !v || seen[k]) return;
    seen[k] = 1;
    out.push([l, v]);
  });
  var pair = function pair(l, v) {
    l = lrTx(l);
    v = lrTx(v);
    var k = l + "\x01" + v;
    if (!l || !v || seen[k]) return;
    seen[k] = 1;
    out.push([l, v]);
  };
  root.querySelectorAll('div.flex.justify-between').forEach(function (el) {
    if (!lrVis(el) || el.closest('[data-lr-skip]') || el.children.length !== 2 || el.querySelector('label,input,select,button')) return;
    pair(el.children[0], el.children[1]);
  });
  root.querySelectorAll('[data-lr-pair]').forEach(function (el) {
    if (lrVis(el)) pair(el.querySelector('[data-lr-k]'), el.querySelector('[data-lr-v]'));
  });
  return out;
}
export function lrBg(el) {
  for (var _e9 = el; _e9 && _e9.nodeType === 1; _e9 = _e9.parentElement) {
    var c = getComputedStyle(_e9).backgroundColor;
    if (c && c !== 'transparent' && !/,\s*0\)$/.test(c) && !/\/\s*0\)$/.test(c)) return c;
  }
  return '#0c0f12';
}
export var LR_PROPS = ['fill', 'fill-opacity', 'stroke', 'stroke-width', 'stroke-opacity', 'stroke-dasharray', 'stroke-linecap', 'stroke-linejoin', 'opacity', 'font-family', 'font-size', 'font-weight', 'font-style', 'text-anchor', 'dominant-baseline', 'letter-spacing'];
export function lrSvgText(svg, bg, w, h) {
  var clone = svg.cloneNode(true),
    src = [svg].concat(_toConsumableArray(svg.querySelectorAll('*'))),
    dst = [clone].concat(_toConsumableArray(clone.querySelectorAll('*')));
  var _loop15 = function _loop15() {
    var cs = getComputedStyle(src[i]),
      d = dst[i];
    if (cs.display === 'none') d.style.setProperty('display', 'none');
    LR_PROPS.forEach(function (p) {
      var v = cs.getPropertyValue(p);
      if (v) d.style.setProperty(p, v);
    });
  };
  for (var i = 0; i < src.length && i < dst.length; i++) {
    _loop15();
  }
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  clone.setAttribute('width', w);
  clone.setAttribute('height', h);
  if (!clone.getAttribute('viewBox')) clone.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
  clone.style.setProperty('background', bg);
  return new XMLSerializer().serializeToString(clone);
}
export var lrB64 = function lrB64(s) {
  return btoa(unescape(encodeURIComponent(s)));
};
export function lrRaster(text, w, h) {
  return new Promise(function (res) {
    var img = new Image();
    img.onload = function () {
      try {
        var sc = Math.min(1, 900 / w);
        for (var k = 0; k < 4; k++) {
          var cw = Math.max(1, Math.round(w * sc)),
            ch = Math.max(1, Math.round(h * sc)),
            c = document.createElement('canvas');
          c.width = cw;
          c.height = ch;
          c.getContext('2d').drawImage(img, 0, 0, cw, ch);
          var u = lrSmall(c);
          if (u.length <= LR.MAXIMG) {
            res({
              src: u,
              w: cw,
              h: ch
            });
            return;
          }
          sc *= 0.7;
        }
        res(null);
      } catch (e) {
        res(null);
      }
    };
    img.onerror = function () {
      return res(null);
    };
    img.src = 'data:image/svg+xml;base64,' + lrB64(text);
  });
}
export function lrSvgPlot(_x19) {
  return _lrSvgPlot.apply(this, arguments);
}
export function _lrSvgPlot() {
  _lrSvgPlot = _asyncToGenerator(_regeneratorRuntime().mark(function _callee20(svg) {
    var r, w, h, bg, text, src;
    return _regeneratorRuntime().wrap(function _callee20$(_context20) {
      while (1) switch (_context20.prev = _context20.next) {
        case 0:
          r = svg.getBoundingClientRect(), w = Math.round(r.width), h = Math.round(r.height), bg = lrBg(svg);
          text = lrSvgText(svg, bg, w, h), src = 'data:image/svg+xml;base64,' + lrB64(text);
          if (!(src.length <= LR.MAXIMG)) {
            _context20.next = 4;
            break;
          }
          return _context20.abrupt("return", {
            src: src,
            w: w,
            h: h
          });
        case 4:
          return _context20.abrupt("return", lrRaster(text, w, h));
        case 5:
        case "end":
          return _context20.stop();
      }
    }, _callee20);
  }));
  return _lrSvgPlot.apply(this, arguments);
}
export function lrSmall(cv) {
  var png = cv.toDataURL('image/png');
  if (png.length < 60000) return png;
  try {
    var j = cv.toDataURL('image/jpeg', 0.92);
    if (j.length < png.length * 0.7) return j;
  } catch (e) {}
  return png;
}
export function lrCanvasPlot(c) {
  var bg = lrBg(c);
  var sc = Math.min(1, 900 / c.width);
  for (var k = 0; k < 4; k++) {
    var w = Math.max(1, Math.round(c.width * sc)),
      h = Math.max(1, Math.round(c.height * sc)),
      t = document.createElement('canvas');
    t.width = w;
    t.height = h;
    var _g12 = t.getContext('2d');
    _g12.fillStyle = bg;
    _g12.fillRect(0, 0, w, h);
    _g12.drawImage(c, 0, 0, w, h);
    var u = lrSmall(t);
    if (u.length <= LR.MAXIMG) return {
      src: u,
      w: w,
      h: h
    };
    sc *= 0.7;
  }
  return null;
}
export function lrPlots(_x20) {
  return _lrPlots.apply(this, arguments);
}
export function _lrPlots() {
  _lrPlots = _asyncToGenerator(_regeneratorRuntime().mark(function _callee21(root) {
    var found, keep, order, out, _iterator25, _step25, f, p, t;
    return _regeneratorRuntime().wrap(function _callee21$(_context21) {
      while (1) switch (_context21.prev = _context21.next) {
        case 0:
          found = [];
          root.querySelectorAll('canvas,svg').forEach(function (el) {
            if (!lrVis(el) || el.closest('[data-lr-skip]')) return;
            if (el.tagName === 'svg' || el.tagName === 'SVG') {
              if (el.getAttribute('aria-hidden') === 'true' || el.getAttribute('role') === 'slider' || el.closest('button') || el.parentNode && el.parentNode.closest && el.parentNode.closest('svg')) return;
              var r = el.getBoundingClientRect();
              if (r.width < 120 || r.height < 70) return;
              found.push({
                el: el,
                area: r.width * r.height,
                svg: true
              });
            } else {
              if (el.width < 60 || el.height < 40) return;
              found.push({
                el: el,
                area: el.clientWidth * el.clientHeight,
                svg: false
              });
            }
          });
          keep = found.slice().sort(function (a, b) {
            return b.area - a.area;
          }).slice(0, LR.MAXPLOTS), order = found.filter(function (f) {
            return keep.indexOf(f) >= 0;
          }), out = [];
          _iterator25 = _createForOfIteratorHelper(order);
          _context21.prev = 4;
          _iterator25.s();
        case 6:
          if ((_step25 = _iterator25.n()).done) {
            _context21.next = 29;
            break;
          }
          f = _step25.value;
          p = null;
          _context21.prev = 9;
          if (!f.svg) {
            _context21.next = 16;
            break;
          }
          _context21.next = 13;
          return lrSvgPlot(f.el);
        case 13:
          _context21.t0 = _context21.sent;
          _context21.next = 17;
          break;
        case 16:
          _context21.t0 = lrCanvasPlot(f.el);
        case 17:
          p = _context21.t0;
          _context21.next = 23;
          break;
        case 20:
          _context21.prev = 20;
          _context21.t1 = _context21["catch"](9);
          p = null;
        case 23:
          if (p) {
            _context21.next = 25;
            break;
          }
          return _context21.abrupt("continue", 27);
        case 25:
          t = f.el.querySelector && f.el.querySelector('title');
          out.push(_objectSpread(_objectSpread({}, p), {}, {
            cap: f.el.getAttribute('aria-label') || f.el.getAttribute('title') || (t ? lrTx(t) : '')
          }));
        case 27:
          _context21.next = 6;
          break;
        case 29:
          _context21.next = 34;
          break;
        case 31:
          _context21.prev = 31;
          _context21.t2 = _context21["catch"](4);
          _iterator25.e(_context21.t2);
        case 34:
          _context21.prev = 34;
          _iterator25.f();
          return _context21.finish(34);
        case 37:
          return _context21.abrupt("return", out);
        case 38:
        case "end":
          return _context21.stop();
      }
    }, _callee21, null, [[4, 31, 34, 37], [9, 20]]);
  }));
  return _lrPlots.apply(this, arguments);
}
export function lrCapture(_x21) {
  return _lrCapture.apply(this, arguments);
}
export function _lrCapture() {
  _lrCapture = _asyncToGenerator(_regeneratorRuntime().mark(function _callee22(id) {
    var root, m, settings, readings, plots, h, ht, title, r, saved;
    return _regeneratorRuntime().wrap(function _callee22$(_context22) {
      while (1) switch (_context22.prev = _context22.next) {
        case 0:
          root = document.getElementById(id), m = NV.mod(id);
          if (!(!root || !m || LR.CAPTURABLE.indexOf(id) < 0 || !lrVis(root))) {
            _context22.next = 3;
            break;
          }
          return _context22.abrupt("return", {
            ok: false,
            why: 'Open the lab first.'
          });
        case 3:
          settings = lrSettings(root);
          readings = lrReadings(root);
          _context22.next = 7;
          return lrPlots(root);
        case 7:
          plots = _context22.sent;
          if (!(!settings.length && !readings.length && !plots.length)) {
            _context22.next = 10;
            break;
          }
          return _context22.abrupt("return", {
            ok: false,
            why: 'There is nothing to capture on this screen. Open a simulator tab that shows controls, readings or a plot.'
          });
        case 10:
          h = _toConsumableArray(root.querySelectorAll('h3')).find(function (e) {
            return lrVis(e) && !/assumptions|^units\b|limits$/i.test(lrTx(e));
          }), ht = h ? lrTx(h) : '';
          title = !ht || ht.toLowerCase() === m.name.toLowerCase() ? m.name : id === 'm9' || id === 'm10' || id === 'm15' || id === 'm17' ? ht : m.name + ' · ' + ht;
          r = LR.addRun(lrLoad(), {
            id: (Math.floor(Date.now()) % 60466176).toString(36).padStart(5, '0') + LR.newId(Math.random).slice(0, 5),
            mod: id,
            name: m.name,
            title: title,
            t: Date.now(),
            settings: settings,
            readings: readings,
            plots: plots,
            obs: ''
          });
          if (r.ok) {
            _context22.next = 15;
            break;
          }
          return _context22.abrupt("return", {
            ok: false,
            why: r.why
          });
        case 15:
          saved = lrSave(r.rep);
          return _context22.abrupt("return", {
            ok: true,
            count: r.rep.runs.length,
            plots: plots.length,
            saved: saved
          });
        case 17:
        case "end":
          return _context22.stop();
      }
    }, _callee22);
  }));
  return _lrCapture.apply(this, arguments);
}
export function LrCaptureBtn(_ref322) {
  var id = _ref322.id;
  var _React$useContext = React.useContext(NavCtx),
    go = _React$useContext.go,
    rep = useLrStore(),
    _useState569 = useState(null),
    _useState570 = _slicedToArray(_useState569, 2),
    msg = _useState570[0],
    setMsg = _useState570[1],
    _useState571 = useState(false),
    _useState572 = _slicedToArray(_useState571, 2),
    busy = _useState572[0],
    setBusy = _useState572[1],
    tm = useRef(0);
  useEffect(function () {
    return function () {
      return clearTimeout(tm.current);
    };
  }, []);
  var click = function () {
    var _ref323 = _asyncToGenerator(_regeneratorRuntime().mark(function _callee9() {
      var r;
      return _regeneratorRuntime().wrap(function _callee9$(_context9) {
        while (1) switch (_context9.prev = _context9.next) {
          case 0:
            setBusy(true);
            setMsg(null);
            clearTimeout(tm.current);
            _context9.prev = 3;
            _context9.next = 6;
            return lrCapture(id);
          case 6:
            r = _context9.sent;
            _context9.next = 12;
            break;
          case 9:
            _context9.prev = 9;
            _context9.t0 = _context9["catch"](3);
            r = {
              ok: false,
              why: 'The capture failed (' + (_context9.t0 && _context9.t0.message || 'unknown error') + ').'
            };
          case 12:
            setBusy(false);
            setMsg(r);
            tm.current = setTimeout(function () {
              return setMsg(null);
            }, 9000);
          case 15:
          case "end":
            return _context9.stop();
        }
      }, _callee9, null, [[3, 9]]);
    }));
    return function click() {
      return _ref323.apply(this, arguments);
    };
  }();
  return React.createElement("div", {
    className: "ml-auto flex flex-wrap items-center justify-end gap-x-3 gap-y-1"
  }, React.createElement("span", {
    role: "status",
    "aria-live": "polite",
    "data-lr-msg": true,
    className: "text-[12px] ".concat(msg ? msg.ok ? 'g' : 'a' : '')
  }, msg && (msg.ok ? 'Added to the lab report: run ' + msg.count + ' with ' + msg.plots + (msg.plots === 1 ? ' plot.' : ' plots.') + (msg.saved ? '' : ' This browser would not store it, so download the report soon.') : msg.why)), msg && msg.ok && React.createElement("button", {
    type: "button",
    className: "nvcrumb",
    onClick: function onClick() {
      return go('m19');
    }
  }, "Open the report"), React.createElement("button", {
    type: "button",
    "data-lr-capture": true,
    className: "btn flex items-center gap-1.5",
    disabled: busy,
    "aria-label": 'Add this run to the lab report' + (rep.runs.length ? ' (' + rep.runs.length + ' runs so far)' : ''),
    title: "Capture the settings, readings and plots on this screen",
    onClick: click
  }, React.createElement(Icon, {
    name: "FilePlus",
    size: 14
  }), React.createElement("span", null, "Add to lab report"), rep.runs.length > 0 && React.createElement("span", {
    className: "mono c",
    "aria-hidden": "true"
  }, rep.runs.length)));
}
export var LR_IN = {
  background: '#0c0f12',
  color: 'var(--ink)',
  border: '1px solid var(--line)',
  borderRadius: 2,
  padding: '5px 8px',
  width: '100%',
  fontSize: 13,
  outline: 'none'
};
export function LrField(_ref324) {
  var k = _ref324.k,
    label = _ref324.label,
    ph = _ref324.ph,
    max = _ref324.max,
    rep = _ref324.rep;
  return React.createElement("div", {
    className: "min-w-0"
  }, React.createElement("label", {
    className: "lab block mb-0.5",
    htmlFor: 'lr-' + k
  }, label), React.createElement("input", {
    id: 'lr-' + k,
    "data-lr-field": k,
    type: "text",
    maxLength: max,
    value: rep[k],
    placeholder: ph || '',
    autoComplete: "off",
    onChange: function onChange(e) {
      return lrEdit(_defineProperty({}, k, LR.str(e.target.value, max).replace(/\n/g, ' ')));
    },
    style: LR_IN
  }));
}
export function LrRun(_ref325) {
  var u = _ref325.u,
    i = _ref325.i,
    n = _ref325.n,
    ask = _ref325.ask,
    setAsk = _ref325.setAsk,
    rep = _ref325.rep;
  var sn = LR.secNo(u.mod);
  return React.createElement("li", {
    "data-lr-run": u.id,
    className: "inset p-3 grid gap-2 grid-cols-[minmax(0,1fr)]"
  }, React.createElement("div", {
    className: "flex flex-wrap items-center gap-2"
  }, React.createElement("span", {
    className: "mono d text-[12px] w-5"
  }, i + 1), React.createElement("input", {
    "aria-label": 'Title of run ' + (i + 1),
    "data-lr-run-title": true,
    type: "text",
    maxLength: 120,
    value: u.title,
    onChange: function onChange(e) {
      return lrSave(LR.setRun(lrLoad(), u.id, {
        title: e.target.value
      }));
    },
    style: _objectSpread(_objectSpread({}, LR_IN), {}, {
      flex: '1 1 12rem',
      width: 'auto',
      minWidth: 0
    })
  }), React.createElement("button", {
    type: "button",
    className: "btn",
    "aria-label": 'Move run ' + (i + 1) + ' up',
    disabled: i === 0,
    onClick: function onClick() {
      return lrSave(LR.moveRun(lrLoad(), u.id, -1));
    }
  }, React.createElement(Icon, {
    name: "ArrowUp",
    size: 14
  })), React.createElement("button", {
    type: "button",
    className: "btn",
    "aria-label": 'Move run ' + (i + 1) + ' down',
    disabled: i === n - 1,
    onClick: function onClick() {
      return lrSave(LR.moveRun(lrLoad(), u.id, 1));
    }
  }, React.createElement(Icon, {
    name: "ArrowDown",
    size: 14
  })), ask === u.id ? React.createElement("span", {
    className: "flex flex-wrap items-center gap-2 text-[12.5px]"
  }, "Remove run ", i + 1, "?", React.createElement("button", {
    type: "button",
    className: "btn on am",
    "data-lr-remove-yes": true,
    onClick: function onClick() {
      lrSave(LR.removeRun(lrLoad(), u.id));
      setAsk(null);
    }
  }, "Yes, remove"), React.createElement("button", {
    type: "button",
    className: "btn",
    onClick: function onClick() {
      return setAsk(null);
    }
  }, "Keep")) : React.createElement("button", {
    type: "button",
    className: "btn",
    "aria-label": 'Remove run ' + (i + 1),
    "data-lr-remove": true,
    onClick: function onClick() {
      return setAsk(u.id);
    }
  }, React.createElement(Icon, {
    name: "Trash2",
    size: 14
  }))), React.createElement("div", {
    className: "d text-[12px]"
  }, sn ? 'Section ' + sn + ' · ' : '', u.name, " \xB7 read from the simulator ", LR.stamp(u.t), " \xB7 ", u.settings.length, " settings, ", u.readings.length, " readings, ", u.plots.length, " ", u.plots.length === 1 ? 'plot' : 'plots'), u.plots.length > 0 && React.createElement("div", {
    className: "flex flex-wrap gap-2"
  }, u.plots.map(function (p, k) {
    return React.createElement("img", {
      key: k,
      src: p.src,
      alt: 'Plot ' + (k + 1) + ' of run ' + (i + 1) + (p.cap ? ': ' + p.cap : ''),
      style: {
        maxHeight: 110,
        maxWidth: '100%',
        border: '1px solid var(--line)',
        background: '#0c0f12'
      }
    });
  })), (u.settings.length > 0 || u.readings.length > 0) && React.createElement("details", null, React.createElement("summary", {
    className: "cursor-pointer text-[12.5px] d"
  }, "Captured values"), React.createElement("div", {
    className: "grid gap-3 mt-2 grid-cols-[minmax(0,1fr)] md:grid-cols-2"
  }, [['Settings', u.settings], ['Readings', u.readings]].map(function (_ref326) {
    var _ref327 = _slicedToArray(_ref326, 2),
      cap = _ref327[0],
      rows = _ref327[1];
    return rows.length > 0 && React.createElement("table", {
      key: cap,
      className: "text-[12px] w-full",
      style: {
        borderCollapse: 'collapse'
      }
    }, React.createElement("caption", {
      className: "lab text-left pb-1"
    }, cap), React.createElement("tbody", null, rows.map(function (r, j) {
      return React.createElement("tr", {
        key: j
      }, React.createElement("th", {
        scope: "row",
        className: "d text-left font-normal pr-2 py-0.5 align-top"
      }, r[0]), React.createElement("td", {
        className: "mono py-0.5 break-words"
      }, r[1]));
    })));
  }))), React.createElement("div", null, React.createElement("label", {
    className: "lab block mb-0.5",
    htmlFor: 'lr-obs-' + u.id
  }, "Your observations on this run"), React.createElement("textarea", {
    id: 'lr-obs-' + u.id,
    "data-lr-obs": true,
    rows: 2,
    maxLength: 3000,
    value: u.obs,
    placeholder: "What do you notice? Compare the readings with what you expected.",
    onChange: function onChange(e) {
      return lrSave(LR.setRun(lrLoad(), u.id, {
        obs: e.target.value
      }));
    },
    style: _objectSpread(_objectSpread({}, LR_IN), {}, {
      resize: 'vertical'
    })
  })));
}
export function LabReport() {
  var _React$useContext2 = React.useContext(NavCtx),
    cur = _React$useContext2.cur,
    go = _React$useContext2.go,
    on = cur === 'm19',
    rep = useLrStore(),
    prof = on ? lrProfileName() : '';
  var _useState573 = useState(null),
    _useState574 = _slicedToArray(_useState573, 2),
    ask = _useState574[0],
    setAsk = _useState574[1],
    _useState575 = useState(false),
    _useState576 = _slicedToArray(_useState575, 2),
    newAsk = _useState576[0],
    setNewAsk = _useState576[1],
    _useState577 = useState(null),
    _useState578 = _slicedToArray(_useState577, 2),
    msg = _useState578[0],
    setMsg = _useState578[1],
    _useState579 = useState(''),
    _useState580 = _slicedToArray(_useState579, 2),
    pv = _useState580[0],
    setPv = _useState580[1],
    frame = useRef(null),
    yRef = useRef(0);
  useEffect(function () {
    if (!on) return;
    var id = setTimeout(function () {
      try {
        yRef.current = frame.current.contentWindow.scrollY || 0;
      } catch (e) {}
      setPv(LR.html(rep, {
        student: prof,
        today: syDay()
      }));
    }, pv ? 450 : 0);
    return function () {
      return clearTimeout(id);
    };
  }, [on, rep, prof]);
  var S = LR.summary(rep),
    name = rep.student || prof;
  var download = function () {
    var _ref328 = _asyncToGenerator(_regeneratorRuntime().mark(function _callee10() {
      var r;
      return _regeneratorRuntime().wrap(function _callee10$(_context10) {
        while (1) switch (_context10.prev = _context10.next) {
          case 0:
            _context10.next = 2;
            return sySaveFile(LR.fileName(rep, name, syDay()), LR.html(rep, {
              student: prof,
              today: syDay()
            }), 'text/html');
          case 2:
            r = _context10.sent;
            setMsg(r.ok ? {
              ok: true,
              t: 'Offered the report as a file (' + S.kb + ' KB). Open it in any browser; it needs no internet. It prints cleanly on white paper.'
            } : r.declined ? {
              ok: false,
              t: 'Not saved.'
            } : {
              ok: false,
              t: 'This view could not save the file. Open the page in a normal browser tab and try again.'
            });
          case 4:
          case "end":
            return _context10.stop();
        }
      }, _callee10);
    }));
    return function download() {
      return _ref328.apply(this, arguments);
    };
  }();
  var print = function print() {
    try {
      var w = frame.current.contentWindow;
      w.focus();
      w.print();
      setMsg({
        ok: true,
        t: 'The print window should have opened. Choose “Save as PDF” as the printer to make a PDF. If nothing opened, this view blocks printing: download the report, open the file in a browser tab and print it there.'
      });
    } catch (e) {
      setMsg({
        ok: false,
        t: 'Printing is blocked in this view. Download the report, open the file in a browser tab and print it there.'
      });
    }
  };
  var startNew = function startNew() {
    lrSave(_objectSpread(_objectSpread({}, LR.fresh()), {}, {
      student: rep.student,
      number: rep.number,
      course: rep.course,
      section: rep.section,
      instructor: rep.instructor,
      light: rep.light
    }));
    setNewAsk(false);
    setAsk(null);
    setMsg({
      ok: true,
      t: 'Started a new report. Your details were kept; the runs and your writing were cleared.'
    });
  };
  return React.createElement("div", {
    className: "p-3 md:p-4 min-w-0 grid gap-4 grid-cols-[minmax(0,1fr)]"
  }, React.createElement("div", {
    className: "grid gap-2 text-[13px] leading-relaxed max-w-3xl"
  }, React.createElement("p", {
    className: "m-0"
  }, "Build the report for a laboratory exercise from runs you capture in the labs. Open a lab (Sections 1 to 4, 9, 10, 15 or 17), set it up, and press ", React.createElement("b", null, "Add to lab report"), " at the top of the lab. The settings, the readings and the plots on the screen at that moment are copied here and cannot be edited afterwards. You write the objective, your observations, the analysis and the conclusion around them."), React.createElement("p", {
    className: "m-0 d"
  }, "The report is kept in this browser, and it goes with your progress file and device sync. The file it makes is a single page that prints on white paper. Every number in it comes from a teaching model, and the report says so.")), React.createElement(Box, {
    title: "Details"
  }, React.createElement("div", {
    className: "grid gap-3 grid-cols-[repeat(auto-fit,minmax(11rem,1fr))]"
  }, React.createElement(LrField, {
    k: "student",
    label: "Student name",
    ph: prof || 'Your name',
    max: 80,
    rep: rep
  }), React.createElement(LrField, {
    k: "number",
    label: "Student number",
    max: 30,
    rep: rep
  }), React.createElement(LrField, {
    k: "course",
    label: "Course",
    ph: "e.g. ECE 321",
    max: 60,
    rep: rep
  }), React.createElement(LrField, {
    k: "section",
    label: "Section",
    max: 30,
    rep: rep
  }), React.createElement(LrField, {
    k: "instructor",
    label: "Instructor",
    max: 60,
    rep: rep
  }), React.createElement(LrField, {
    k: "date",
    label: "Date",
    ph: syDay(),
    max: 20,
    rep: rep
  })), React.createElement("div", {
    className: "mt-3 max-w-xl"
  }, React.createElement(LrField, {
    k: "title",
    label: "Report title",
    max: 120,
    rep: rep
  }))), React.createElement(Box, {
    title: 'Runs (' + rep.runs.length + ' of ' + LR.MAXRUNS + ')',
    right: React.createElement("span", {
      className: "mono d text-[12px]"
    }, S.plots, " plots \xB7 ", S.kb, " KB of ", Math.round(LR.MAXTOTAL / 1000), " KB")
  }, rep.runs.length === 0 ? React.createElement("div", {
    className: "d text-[13px]",
    "data-lr-empty": true
  }, "No runs yet. Open a lab and press ", React.createElement("b", null, "Add to lab report"), ". You can add the same lab more than once with different settings, for example to compare two cases.", React.createElement("div", {
    className: "flex flex-wrap gap-2 mt-2"
  }, [['m1', 'Block Diagram Engine'], ['m3', 'Oscilloscope and Spectrum Analyzer'], ['m4', 'Link Budget and Noise Lab'], ['m15', 'Smith Chart Lab'], ['m17', 'Digital Communications Lab']].map(function (_ref329) {
    var _ref330 = _slicedToArray(_ref329, 2),
      id = _ref330[0],
      l = _ref330[1];
    return React.createElement("button", {
      key: id,
      type: "button",
      className: "btn",
      onClick: function onClick() {
        return go(id);
      }
    }, l);
  }))) : React.createElement("ol", {
    className: "m-0 p-0 list-none grid gap-3 grid-cols-[minmax(0,1fr)]"
  }, rep.runs.map(function (u, i) {
    return React.createElement(LrRun, {
      key: u.id,
      u: u,
      i: i,
      n: rep.runs.length,
      ask: ask,
      setAsk: setAsk,
      rep: rep
    });
  }))), React.createElement(Box, {
    title: "Write-up"
  }, React.createElement("div", {
    className: "grid gap-3 grid-cols-[minmax(0,1fr)]"
  }, LR.TEXTS.map(function (_ref331) {
    var _ref332 = _slicedToArray(_ref331, 4),
      k = _ref332[0],
      h = _ref332[1],
      max = _ref332[2],
      hint = _ref332[3];
    return React.createElement("div", {
      key: k
    }, React.createElement("label", {
      className: "lab block mb-0.5",
      htmlFor: 'lr-t-' + k
    }, h), React.createElement("textarea", {
      id: 'lr-t-' + k,
      "data-lr-text": k,
      rows: k === 'aim' || k === 'conclusion' ? 3 : 5,
      maxLength: max,
      value: rep[k],
      placeholder: hint,
      onChange: function onChange(e) {
        return lrEdit(_defineProperty({}, k, LR.str(e.target.value, max)));
      },
      style: _objectSpread(_objectSpread({}, LR_IN), {}, {
        resize: 'vertical'
      })
    }));
  }))), React.createElement(Box, {
    title: "The report",
    right: React.createElement("div", {
      className: "flex flex-wrap items-center gap-2"
    }, React.createElement("label", {
      className: "flex items-center gap-1.5 text-[12.5px] cursor-pointer"
    }, React.createElement("input", {
      type: "checkbox",
      "data-lr-light": true,
      checked: rep.light,
      onChange: function onChange(e) {
        return lrEdit({
          light: e.target.checked
        });
      }
    }), "Light plots for printing"), React.createElement("button", {
      type: "button",
      className: "btn",
      "data-lr-print": true,
      onClick: print
    }, React.createElement("span", {
      className: "inline-flex items-center gap-1"
    }, React.createElement(Icon, {
      name: "Printer",
      size: 14
    }), "Print or save as PDF")), React.createElement("button", {
      type: "button",
      className: "btn on cy",
      "data-lr-download": true,
      onClick: download
    }, React.createElement("span", {
      className: "inline-flex items-center gap-1"
    }, React.createElement(Icon, {
      name: "Download",
      size: 14
    }), "Download report")))
  }, React.createElement("div", {
    role: "status",
    "aria-live": "polite",
    "data-lr-status": true,
    className: "text-[12.5px] mb-2 ".concat(msg ? msg.ok ? 'g' : 'r' : '')
  }, msg && msg.t), React.createElement("iframe", {
    ref: frame,
    title: "Report preview",
    "data-lr-preview": true,
    srcDoc: pv,
    onLoad: function onLoad() {
      try {
        frame.current.contentWindow.scrollTo(0, yRef.current);
      } catch (e) {}
    },
    style: {
      width: '100%',
      height: 'min(80vh,920px)',
      border: '1px solid var(--line)',
      background: '#dfe3e8'
    }
  }), React.createElement("div", {
    className: "d text-[11.5px] mt-1.5"
  }, "This is exactly what is printed or saved. The preview updates a moment after you stop typing."), React.createElement("div", {
    className: "mt-3 flex flex-wrap items-center gap-2"
  }, newAsk ? React.createElement("span", {
    className: "flex flex-wrap items-center gap-2 text-[12.5px]"
  }, "Clear the runs and your writing and start a new report? Your details are kept. ", React.createElement("button", {
    type: "button",
    className: "btn on am",
    "data-lr-new-yes": true,
    onClick: startNew
  }, "Yes, start a new report"), React.createElement("button", {
    type: "button",
    className: "btn",
    onClick: function onClick() {
      return setNewAsk(false);
    }
  }, "Keep this one")) : React.createElement("button", {
    type: "button",
    className: "btn",
    "data-lr-new": true,
    disabled: !rep.runs.length && !rep.aim && !rep.theory && !rep.analysis && !rep.conclusion,
    onClick: function onClick() {
      return setNewAsk(true);
    }
  }, "Start a new report"))));
}
export function exGather() {
  var now = Date.now(),
    st = loadStore(),
    rs = rvLoad(),
    mk = mkLoad(),
    tr = function tr(k) {
      return TRACKS[k] && TRACKS[k].name || k;
    };
  var lab = labLoad(LAB_KEY),
    spec = labLoad(SPEC_PACK.key),
    prac = dGet('prac', {});
  var solved = function solved(o, area) {
    return Object.keys(o && o.solved || {}).sort().map(function (id) {
      return {
        area: area,
        id: id,
        times: o.solved[id]
      };
    });
  };
  var review = [];
  Object.keys(rs.items || {}).forEach(function (k) {
    var r = rs.items[k],
      d = rvDescribe(k, r);
    if (d) review.push({
      key: k,
      name: d.name,
      src: d.src,
      n: r.n,
      ok: r.ok,
      last: r.last,
      due: r.due,
      dueNow: RV.isDue(r, now)
    });
  });
  review.sort(function (a, b) {
    return a.src.localeCompare(b.src) || a.name.localeCompare(b.name);
  });
  var nameOf = function nameOf(id) {
    var f = FORMS.find(function (x) {
      return x.id === id;
    });
    if (f) return f.name;
    var d = DEP.design.find(function (x) {
      return x.id === id;
    });
    return d ? d.title : id;
  };
  return {
    lessons: LESSONS.map(function (l) {
      return {
        id: l.id,
        title: l.title,
        track: tr(l.track),
        best: (st.best || {})[l.id] || 0
      };
    }),
    comps: COMPS.map(function (c) {
      var m = mast(c, st);
      return {
        id: c.id,
        unit: c.unit,
        subject: tr(c.s),
        mastery: m,
        level: mLevel(m).n
      };
    }),
    review: review,
    mock: (mk.hist || []).map(function (h) {
      var s = {};
      Object.keys(h.subj || {}).forEach(function (k) {
        s[tr(k)] = h.subj[k];
      });
      return _objectSpread(_objectSpread({}, h), {}, {
        subj: s
      });
    }),
    bee: st.bee || {},
    xp: st.xp,
    challenges: [].concat(_toConsumableArray(solved(lab, 'Engineering Lab · challenge')), _toConsumableArray(solved(spec, 'Specialty · challenge'))),
    practice: Object.keys(prac || {}).sort().map(function (id) {
      return {
        id: id,
        name: nameOf(id),
        n: (prac[id] || {}).n,
        ok: (prac[id] || {}).ok
      };
    })
  };
}
export function ResultsBox() {
  var _React$useContext3 = React.useContext(NavCtx),
    cur = _React$useContext3.cur,
    on = cur === 'm14',
    rep = useLrStore(),
    _useState581 = useState(null),
    _useState582 = _slicedToArray(_useState581, 2),
    msg = _useState582[0],
    setMsg = _useState582[1],
    _useState583 = useState(false),
    _useState584 = _slicedToArray(_useState583, 2),
    show = _useState584[0],
    setShow = _useState584[1];
  var data = useMemo(function () {
    return on ? exGather() : null;
  }, [on]);
  var prof = on ? lrProfileName() : '',
    name = rep.student || prof;
  var build = function build() {
    return EX.rows(_objectSpread(_objectSpread({}, data), {}, {
      student: name,
      number: rep.number,
      exported: LR.stamp(Date.now())
    }));
  };
  var rows = data ? build() : [EX.COLS],
    counts = EX.counts(rows),
    body = rows.length - 1;
  var save = function () {
    var _ref333 = _asyncToGenerator(_regeneratorRuntime().mark(function _callee11() {
      var r;
      return _regeneratorRuntime().wrap(function _callee11$(_context11) {
        while (1) switch (_context11.prev = _context11.next) {
          case 0:
            _context11.next = 2;
            return sySaveFile(EX.fileName(name, syDay()), EX.csv(build()), 'text/csv;charset=utf-8');
          case 2:
            r = _context11.sent;
            setMsg(r.ok ? {
              ok: true,
              t: 'Offered a CSV file with ' + body + ' rows. It opens in Excel, Google Sheets or any spreadsheet.'
            } : r.declined ? {
              ok: false,
              t: 'Not saved.'
            } : {
              ok: false,
              t: 'This view could not save the file. Open the page in a normal browser tab and try again.'
            });
          case 4:
          case "end":
            return _context11.stop();
        }
      }, _callee11);
    }));
    return function save() {
      return _ref333.apply(this, arguments);
    };
  }();
  return React.createElement(Box, {
    title: "Results for your instructor (CSV)"
  }, React.createElement("div", {
    className: "grid gap-2 text-[13px] leading-relaxed max-w-3xl"
  }, React.createElement("p", {
    className: "m-0"
  }, "One spreadsheet file with what this app has recorded for you: every lesson score, competency level, review item, mock exam sitting and subject score, quiz bee result, XP, formula practice and solved lab challenge. One row per item, the same columns every time, so a class\u2019s files can be stacked and sorted. Only recorded results are written; nothing is estimated."), React.createElement("p", {
    className: "m-0 d"
  }, "The file is made on this device and saved where you choose. Nothing is sent anywhere. It is your own record, not a certified transcript.")), React.createElement("div", {
    className: "grid gap-3 mt-3 max-w-xl grid-cols-[repeat(auto-fit,minmax(11rem,1fr))]"
  }, React.createElement("div", {
    className: "min-w-0"
  }, React.createElement("label", {
    className: "lab block mb-0.5",
    htmlFor: "ex-student"
  }, "Student name"), React.createElement("input", {
    id: "ex-student",
    "data-ex-student": true,
    type: "text",
    maxLength: 80,
    value: rep.student,
    placeholder: prof || 'Your name',
    autoComplete: "off",
    onChange: function onChange(e) {
      return lrEdit({
        student: LR.line(e.target.value, 80)
      });
    },
    style: LR_IN
  })), React.createElement("div", {
    className: "min-w-0"
  }, React.createElement("label", {
    className: "lab block mb-0.5",
    htmlFor: "ex-number"
  }, "Student number"), React.createElement("input", {
    id: "ex-number",
    "data-ex-number": true,
    type: "text",
    maxLength: 30,
    value: rep.number,
    autoComplete: "off",
    onChange: function onChange(e) {
      return lrEdit({
        number: LR.line(e.target.value, 30)
      });
    },
    style: LR_IN
  }))), React.createElement("div", {
    className: "d text-[12px] mt-1"
  }, "These two are also used on your lab report."), React.createElement("div", {
    className: "flex flex-wrap items-center gap-2 mt-3"
  }, React.createElement("button", {
    type: "button",
    className: "btn on cy",
    "data-ex-download": true,
    disabled: !data || body === 0,
    onClick: save
  }, React.createElement("span", {
    className: "inline-flex items-center gap-1"
  }, React.createElement(Icon, {
    name: "FileSpreadsheet",
    size: 14
  }), "Download results (CSV)")), React.createElement("button", {
    type: "button",
    className: "btn",
    "data-ex-show": true,
    "aria-expanded": show,
    onClick: function onClick() {
      return setShow(function (s) {
        return !s;
      });
    }
  }, show ? 'Hide the rows' : 'Show what will be written'), React.createElement("span", {
    className: "mono d text-[12px]",
    "data-ex-count": true
  }, body, " rows")), React.createElement("div", {
    role: "status",
    "aria-live": "polite",
    "data-ex-status": true,
    className: "text-[12.5px] mt-2 ".concat(msg ? msg.ok ? 'g' : 'r' : '')
  }, msg && msg.t), show && React.createElement("div", {
    className: "mt-2",
    "data-ex-preview": true
  }, React.createElement("div", {
    className: "d text-[12px] mb-1"
  }, Object.keys(counts).map(function (k) {
    return k + ' ' + counts[k];
  }).join(' · ') || 'Nothing recorded yet.'), React.createElement("div", {
    style: {
      overflowX: 'auto',
      border: '1px solid var(--line)'
    }
  }, React.createElement("table", {
    className: "mono text-[11.5px]",
    style: {
      borderCollapse: 'collapse',
      minWidth: 760
    }
  }, React.createElement("thead", null, React.createElement("tr", null, EX.COLS.slice(3).map(function (c) {
    return React.createElement("th", {
      key: c,
      className: "lab text-left px-2 py-1",
      style: {
        borderBottom: '1px solid var(--line)'
      }
    }, c);
  }))), React.createElement("tbody", null, rows.slice(1, 16).map(function (r, i) {
    return React.createElement("tr", {
      key: i
    }, r.slice(3).map(function (c, j) {
      return React.createElement("td", {
        key: j,
        className: "px-2 py-0.5",
        style: {
          whiteSpace: 'nowrap'
        }
      }, String(c));
    }));
  })))), body > 15 && React.createElement("div", {
    className: "d text-[12px] mt-1"
  }, "Showing the first 15 of ", body, " rows. The file has all of them.")));
}
