// Typeset formulas: parser and renderer for the A_{b} / fraction / root notation
// Recovered from CommsLab v34 (main script lines 685-1051).
import * as React from 'react';
import { useMemo } from '../core/react-hooks.js';

export var MXC = {};
MXC.BREAK = new Set([' ', ' ', '+', '−', '-', '=', '×', '·', '∉', '∝', '≈', '≠', '≥', '≤', '<', '>', '±', ';', ',', '*', '…']);
MXC.CLOSE = {
  '(': ')',
  '[': ']'
};
export var _mxTok = /[A-Za-z0-9.µΑ-ω′']/;
MXC.items = function (s, i, end, stopAt) {
  var out = [];
  while (i < end) {
    var ch = s[i];
    if ((ch === '_' || ch === '^') && s[i + 1] === '{') {
      var d = 1,
        j = i + 2;
      while (j < end && d > 0) {
        if (s[j] === '{') d++;else if (s[j] === '}') d--;
        j++;
      }
      if (d === 0) {
        var c = MXC.items(s, i + 2, j - 1, null);
        out.push({
          k: ch === '_' ? 'sub' : 'sup',
          c: c,
          raw: true
        });
        i = j;
        continue;
      }
    }
    if (ch === '(' || ch === '[') {
      var cl = MXC.CLOSE[ch];
      var _d = 0,
        _j = i,
        found = -1;
      for (; _j < end; _j++) {
        var x = s[_j];
        if (x === ch) _d++;else if (x === cl) {
          _d--;
          if (_d === 0) {
            found = _j;
            break;
          }
        }
      }
      if (found > 0) {
        out.push({
          k: 'g',
          o: ch,
          cl: cl,
          c: MXC.items(s, i + 1, found, null)
        });
        i = found + 1;
        continue;
      }
    }
    if (ch === '√') {
      var _j2 = i + 1;
      while (_j2 < end && s[_j2] === ' ') _j2++;
      if (_j2 < end && (s[_j2] === '(' || s[_j2] === '[')) {
        var o = s[_j2],
          _cl = MXC.CLOSE[o];
        var _d2 = 0,
          k = _j2,
          _found = -1;
        for (; k < end; k++) {
          var _x = s[k];
          if (_x === o) _d2++;else if (_x === _cl) {
            _d2--;
            if (_d2 === 0) {
              _found = k;
              break;
            }
          }
        }
        if (_found > 0) {
          out.push({
            k: 'r',
            g: o,
            sp: _j2 - i - 1,
            c: MXC.items(s, _j2 + 1, _found, null)
          });
          i = _found + 1;
          continue;
        }
      } else if (_j2 < end && _mxTok.test(s[_j2])) {
        var _k = _j2;
        while (_k < end && _mxTok.test(s[_k])) _k++;
        var base = MXC.items(s, _j2, _k, null);
        while (_k < end && (s[_k] === '_' || s[_k] === '^') && s[_k + 1] === '{') {
          var _d3 = 1,
            m = _k + 2;
          while (m < end && _d3 > 0) {
            if (s[m] === '{') _d3++;else if (s[m] === '}') _d3--;
            m++;
          }
          if (_d3 !== 0) break;
          base.push({
            k: s[_k] === '_' ? 'sub' : 'sup',
            c: MXC.items(s, _k + 2, m - 1, null),
            raw: true
          });
          _k = m;
        }
        out.push({
          k: 'r',
          g: '',
          sp: _j2 - i - 1,
          c: base
        });
        i = _k;
        continue;
      }
    }
    out.push({
      k: 't',
      s: ch
    });
    i++;
  }
  return out;
};
MXC.plain = function (items) {
  return items.map(function (x) {
    return x.k === 't' ? x.s : x.k === 'sub' || x.k === 'sup' ? MXC.plain(x.c) : x.k === 'g' ? x.o + MXC.plain(x.c) + x.cl : x.k === 'r' ? '√' + MXC.plain(x.c) : x.k === 'f' ? MXC.plain(x.n) + '/' + MXC.plain(x.d) : '';
  }).join('');
};
MXC.src = function (items) {
  return items.map(function (x) {
    if (x.k === 't') return x.s;
    if (x.k === 'sub') return '_{' + MXC.src(x.c) + '}';
    if (x.k === 'sup') return '^{' + MXC.src(x.c) + '}';
    if (x.k === 'g') return x.o + MXC.src(x.c) + x.cl;
    if (x.k === 'r') return '√' + ' '.repeat(x.sp) + (x.g ? x.g + MXC.src(x.c) + MXC.CLOSE[x.g] : MXC.src(x.c));
    if (x.k === 'f') return MXC.src(x.nl || []) + MXC.src(x.n, true) + x.sl + MXC.src(x.d) + MXC.src(x.dr || []);
    return '';
  }).join('');
};
export var _mxUnitL = /^(?:[kMGTmµ]?(?:b|B|bit|bits|W|V|A|Hz|m|s)|dB[A-Za-z]*|mi|rad|cycles|ft)$/,
  _mxUnitR = /^(?:s|km|m|Hz|kHz|MHz|GHz|mi|ft|sec|bit|bits|s²|m²)$/;
MXC.isBreak = function (x) {
  return x.k === 't' && MXC.BREAK.has(x.s);
};
MXC.operand = function (run) {
  if (run.length === 1 && run[0].k === 'g') return {
    c: run[0].c,
    o: run[0].o,
    cl: run[0].cl,
    strip: true
  };
  return {
    c: run,
    strip: false
  };
};
MXC.fracs = function (items) {
  items.forEach(function (x) {
    if (x.k === 'g' || x.k === 'r') x.c = MXC.fracs(x.c);
  });
  var out = [];
  var _loop = function _loop(_i2) {
      var it = items[_i2];
      if (!(it.k === 't' && it.s === '/')) {
        out.push(it);
        i = _i2;
        return 0;
      }
      var sp1 = 0,
        e = out.length;
      while (e > 0 && out[e - 1].k === 't' && out[e - 1].s === ' ') {
        e--;
        sp1++;
      }
      var b = e;
      while (b > 0 && !MXC.isBreak(out[b - 1])) b--;
      var left = out.slice(b, e);
      var j = _i2 + 1,
        sp2 = 0;
      while (j < items.length && items[j].k === 't' && items[j].s === ' ') {
        j++;
        sp2++;
      }
      var r0 = j;
      while (j < items.length && !MXC.isBreak(items[j])) {
        if (items[j].k === 't' && items[j].s === '/') break;
        if (items[j].k === 'g' && j > r0 && /^dB[A-Za-z]*$/.test(MXC.plain(items[j].c))) break;
        j++;
      }
      var right = items.slice(r0, j);
      var ok = left.length > 0 && right.length > 0;
      if (ok) {
        if (sp1 > 0 !== sp2 > 0) ok = false;
        if (sp1 > 1 || sp2 > 1) ok = false;
      }
      if (ok) {
        var lp = MXC.plain(left),
          rp = MXC.plain(right);
        var plainOnly = function plainOnly(r) {
          return r.every(function (x) {
            return x.k === 't';
          });
        };
        var word = function word(r) {
          return plainOnly(r) && /^[A-Za-z\u00b5]{4,}$/.test(MXC.plain(r));
        };
        if (word(left) && word(right)) ok = false;else if (plainOnly(left) && plainOnly(right) && _mxUnitL.test(lp) && _mxUnitR.test(rp)) ok = false;
      }
      if (!ok) {
        out.push(it);
        i = _i2;
        return 0;
      }
      var L = MXC.operand(left),
        R = MXC.operand(right);
      out.length = b;
      out.push({
        k: 'f',
        n: L.c,
        d: R.c,
        nstrip: L.strip,
        dstrip: R.strip,
        no: L.o,
        nc: L.cl,
        dop: R.o,
        dcl: R.cl,
        sl: ' '.repeat(sp1) + '/' + ' '.repeat(sp2),
        nl: [],
        dr: []
      });
      _i2 = j - 1;
      i = _i2;
    },
    _ret;
  for (var i = 0; i < items.length; i++) {
    _ret = _loop(i);
    if (_ret === 0) continue;
  }
  return out;
};
(function () {
  var base = MXC.src;
  MXC.src = function (items) {
    return items.map(function (x) {
      if (x.k !== 'f') return base([x]);
      var n = (x.nstrip ? x.no : '') + MXC.src(x.n) + (x.nstrip ? x.nc : ''),
        d = (x.dstrip ? x.dop : '') + MXC.src(x.d) + (x.dstrip ? x.dcl : '');
      var sp = x.sl.match(/^( *)\/( *)$/);
      return n + sp[1] + '/' + sp[2] + d;
    }).join('');
  };
})();
MXC.parse = function (s) {
  s = String(s);
  return MXC.fracs(MXC.items(s, 0, s.length, null));
};
MXC.tall = function (items) {
  return items.some(function (x) {
    return x.k === 'f' || x.k === 'r' && MXC.tall(x.c) || x.k === 'g' && MXC.tall(x.c);
  });
};
MXC.count = function (items, k) {
  var n = 0;
  items.forEach(function (x) {
    if (x.k === k) n++;
    if (x.c && x.k !== 'sub' && x.k !== 'sup') n += MXC.count(x.c, k);
    if (x.k === 'f') n += MXC.count(x.n, k) + MXC.count(x.d, k);
  });
  return n;
};
export function MxList(_ref9) {
  var items = _ref9.items;
  var out = [];
  var run = '';
  var flush = function flush() {
    if (run) {
      out.push(run);
      run = '';
    }
  };
  items.forEach(function (x, i) {
    if (x.k === 't') {
      run += x.s;
      return;
    }
    flush();
    if (x.k === 'sub') out.push(React.createElement("sub", {
      key: i
    }, React.createElement(MxList, {
      items: x.c
    })));else if (x.k === 'sup') out.push(React.createElement("sup", {
      key: i
    }, React.createElement(MxList, {
      items: x.c
    })));else if (x.k === 'g') {
      var tall = MXC.tall(x.c);
      out.push(tall ? React.createElement("span", {
        key: i,
        className: "mx-gt"
      }, React.createElement("span", {
        className: "mx-br",
        "aria-hidden": "true"
      }, x.o), React.createElement(MxList, {
        items: x.c
      }), React.createElement("span", {
        className: "mx-br",
        "aria-hidden": "true"
      }, x.cl)) : React.createElement(React.Fragment, {
        key: i
      }, x.o, React.createElement(MxList, {
        items: x.c
      }), x.cl));
    } else if (x.k === 'r') out.push(React.createElement("span", {
      key: i,
      className: "mx-rad"
    }, React.createElement("svg", {
      className: "mx-rs",
      viewBox: "0 0 10 20",
      preserveAspectRatio: "none",
      "aria-hidden": "true"
    }, React.createElement("path", {
      d: "M0.5 12 L2.6 10.4 L5 18.5 L9.6 0.6",
      fill: "none",
      stroke: "currentColor",
      strokeWidth: "1.1",
      vectorEffect: "non-scaling-stroke",
      strokeLinejoin: "round",
      strokeLinecap: "round"
    })), React.createElement("span", {
      className: "mx-rb"
    }, React.createElement(MxList, {
      items: x.c
    }))));else if (x.k === 'f') out.push(React.createElement("span", {
      key: i,
      className: "mx-frac"
    }, React.createElement("span", {
      className: "mx-n"
    }, React.createElement(MxList, {
      items: x.n
    })), React.createElement("span", {
      className: "mx-d"
    }, React.createElement(MxList, {
      items: x.d
    }))));
  });
  flush();
  return React.createElement(React.Fragment, null, out.map(function (o, i) {
    return typeof o === 'string' ? React.createElement(React.Fragment, {
      key: 's' + i
    }, o) : o;
  }));
}
export function Mx(_ref10) {
  var t = _ref10.t,
    className = _ref10.className;
  var s = String(t),
    tree = useMemo(function () {
      return MXC.parse(s);
    }, [s]);
  return React.createElement("span", {
    className: 'mx' + (className ? ' ' + className : ''),
    role: "math",
    "aria-label": s.replace(/_\{([^}]*)\}/g, '$1').replace(/\^\{([^}]*)\}/g, '^$1')
  }, React.createElement("span", {
    "aria-hidden": "true"
  }, React.createElement(MxList, {
    items: tree
  })));
}
