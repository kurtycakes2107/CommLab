// Engineering Lab: in-building DAS designer
// Recovered from CommsLab v34 (main script lines 19932-20750).
import * as React from 'react';
import { Assump, Box, Check, LSelect, LSlider, Pill, Seg, SimShell, SimTag, Warn, pwrColor, useCanvasDraw } from './lab-ui.js';
import { LAB_LEARN, LAB_SIMS } from './lab-content.js';
import { LAB } from './lab-models.js';
import { Readout } from '../ui/primitives.js';
import { clamp } from '../core/units.js';
import { useMemo, useState } from '../core/react-hooks.js';
import { _defineProperty, _objectSpread, _slicedToArray, _toConsumableArray } from '../core/helpers.js';

export function DasElevation(_ref150) {
  var p = _ref150.p,
    br = _ref150.br,
    sel = _ref150.sel,
    onSel = _ref150.onSel;
  var nf = p.nf,
    fh = clamp(Math.floor(230 / nf), 20, 40),
    top = 34,
    H = top + nf * fh + 84,
    bx = 170,
    bw = 240,
    act = p.mode === 'active',
    hyb = p.mode === 'hybrid';
  var floorStats = [];
  var _loop6 = function _loop6(i) {
    var r = br.rows.filter(function (q) {
      return q.floor === i;
    });
    floorStats.push({
      i: i,
      min: Math.min.apply(Math, _toConsumableArray(r.map(function (q) {
        return q.Pout;
      }))),
      max: Math.max.apply(Math, _toConsumableArray(r.map(function (q) {
        return q.Pout;
      }))),
      opt: r[0].optMargin !== undefined ? Math.min.apply(Math, _toConsumableArray(r.map(function (q) {
        return q.optMargin;
      }))) : null
    });
  };
  for (var i = 1; i <= nf; i++) {
    _loop6(i);
  }
  var yOf = function yOf(i) {
      return top + (nf - i) * fh;
    },
    trunkX = 140,
    baseY = top + nf * fh + 34;
  var line = act || hyb ? 'var(--cyan)' : 'var(--amber)';
  return React.createElement("svg", {
    viewBox: "0 0 430 ".concat(H),
    role: "img",
    "aria-label": "Building elevation showing the head-end, riser and one row per floor. Select a floor to view its coverage plan.",
    style: {
      width: '100%',
      maxWidth: 560,
      display: 'block'
    }
  }, React.createElement("rect", {
    x: bx,
    y: top - 6,
    width: bw,
    height: nf * fh + 6,
    fill: "#0c0f12",
    stroke: "var(--line)"
  }), React.createElement("line", {
    x1: trunkX,
    y1: baseY,
    x2: trunkX,
    y2: yOf(nf) + fh / 2,
    stroke: line,
    strokeWidth: "2",
    strokeDasharray: act || hyb ? '5 3' : undefined
  }), floorStats.map(function (f) {
    var y = yOf(f.i),
      isSel = f.i === sel,
      mid = (f.min + f.max) / 2;
    return React.createElement("g", {
      key: f.i,
      role: "button",
      tabIndex: 0,
      "aria-label": "Floor ".concat(f.i, ": antenna power ").concat(f.min.toFixed(1), " to ").concat(f.max.toFixed(1), " dBm"),
      "aria-pressed": isSel,
      style: {
        cursor: 'pointer',
        outline: 'none'
      },
      onClick: function onClick() {
        return onSel(f.i);
      },
      onKeyDown: function onKeyDown(e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSel(f.i);
        }
      }
    }, React.createElement("line", {
      x1: trunkX,
      y1: y + fh / 2,
      x2: bx,
      y2: y + fh / 2,
      stroke: line,
      strokeWidth: "1.5",
      strokeDasharray: act ? '5 3' : undefined
    }), React.createElement("circle", {
      cx: trunkX,
      cy: y + fh / 2,
      r: "2.5",
      fill: line
    }), React.createElement("rect", {
      x: bx + 2,
      y: y + 1,
      width: bw - 4,
      height: fh - 2,
      fill: pwrColor(mid, -10, 18, 0.28),
      stroke: isSel ? 'var(--cyan)' : '#2a323b',
      strokeWidth: isSel ? 2 : 1
    }), React.createElement("text", {
      x: bx + 8,
      y: y + fh / 2 + 4,
      fontSize: "11",
      fill: "var(--ink)",
      fontFamily: "var(--mono)"
    }, "F", f.i), Array.from({
      length: p.apf
    }).map(function (_, j) {
      return React.createElement("circle", {
        key: j,
        cx: bx + 46 + (bw - 96) * (j + 0.5) / p.apf,
        cy: y + fh / 2,
        r: Math.min(4, fh / 5),
        fill: pwrColor(br.rows.find(function (q) {
          return q.floor === f.i && q.ant === j + 1;
        }).Pout, -10, 18),
        stroke: "#000",
        strokeWidth: ".5"
      });
    }), React.createElement("text", {
      x: bx + bw - 6,
      y: y + fh / 2 + 4,
      fontSize: "10.5",
      textAnchor: "end",
      fill: "var(--dim)",
      fontFamily: "var(--mono)"
    }, f.min === f.max ? f.min.toFixed(1) : f.min.toFixed(1) + '..' + f.max.toFixed(1)));
  }), React.createElement("rect", {
    x: "8",
    y: baseY - 16,
    width: "108",
    height: "42",
    fill: "#12261b",
    stroke: "var(--green)"
  }), React.createElement("text", {
    x: "62",
    y: baseY,
    fontSize: "11",
    textAnchor: "middle",
    fill: "var(--green)",
    fontFamily: "var(--sans)"
  }, "HEAD-END"), React.createElement("text", {
    x: "62",
    y: baseY + 14,
    fontSize: "10.5",
    textAnchor: "middle",
    fill: "var(--ink)",
    fontFamily: "var(--mono)"
  }, act || hyb ? p.ru + ' dBm RU' : p.psrc + ' dBm src'), React.createElement("line", {
    x1: "116",
    y1: baseY + 5,
    x2: trunkX,
    y2: baseY + 5,
    stroke: line,
    strokeWidth: "2",
    strokeDasharray: act || hyb ? '5 3' : undefined
  }), React.createElement("line", {
    x1: trunkX,
    y1: baseY + 5,
    x2: trunkX,
    y2: baseY,
    stroke: line,
    strokeWidth: "2"
  }), React.createElement("text", {
    x: "8",
    y: "14",
    fontSize: "10.5",
    fill: "var(--dim)",
    fontFamily: "var(--sans)",
    letterSpacing: ".1em"
  }, act ? 'FIBER + REMOTE UNITS' : hyb ? 'FIBER TO FLOOR UNITS, COAX ABOVE' : 'COAX + PASSIVE SPLITTERS'), React.createElement("text", {
    x: bx + bw,
    y: "14",
    fontSize: "10.5",
    textAnchor: "end",
    fill: "var(--dim)",
    fontFamily: "var(--mono)"
  }, "dBm at antenna port"), React.createElement("text", {
    x: "8",
    y: H - 4,
    fontSize: "10.5",
    fill: "var(--dim)",
    fontFamily: "var(--sans)"
  }, "Click a floor to inspect it"));
}
export function DasCoverage(_ref151) {
  var p = _ref151.p,
    cov = _ref151.cov,
    floor = _ref151.floor,
    setHov = _ref151.setHov,
    hov = _ref151.hov;
  var cv = useCanvasDraw(function (g, w, h) {
    var sx = w / p.W,
      sy = h / p.D,
      cw = w / cov.cols,
      ch = h / cov.rows;
    for (var r = 0; r < cov.rows; r++) for (var c = 0; c < cov.cols; c++) {
      var v = cov.g[r * cov.cols + c];
      g.fillStyle = pwrColor(v, -115, -65);
      g.fillRect(c * cw, (cov.rows - 1 - r) * ch, cw + 0.6, ch + 0.6);
      if (v < p.target) {
        g.fillStyle = 'rgba(0,0,0,.38)';
        g.fillRect(c * cw, (cov.rows - 1 - r) * ch, cw + 0.6, ch + 0.6);
      }
    }
    g.strokeStyle = 'rgba(225,230,236,.85)';
    g.lineWidth = 1.5;
    g.beginPath();
    cov.walls.forEach(function (s) {
      g.moveTo(s[0] * sx, h - s[1] * sy);
      g.lineTo(s[2] * sx, h - s[3] * sy);
    });
    g.stroke();
    cov.ants.forEach(function (a, j) {
      g.fillStyle = '#0b0e11';
      g.strokeStyle = '#fff';
      g.lineWidth = 2;
      g.beginPath();
      g.arc(a[0] * sx, h - a[1] * sy, 6, 0, 6.283);
      g.fill();
      g.stroke();
      g.fillStyle = '#fff';
      g.font = '600 10px sans-serif';
      g.textAlign = 'center';
      g.fillText(String(j + 1), a[0] * sx, h - a[1] * sy + 3.5);
    });
    g.strokeStyle = '#fff';
    g.lineWidth = 2;
    g.beginPath();
    g.arc(cov.worstAt[0] * sx, h - cov.worstAt[1] * sy, 8, 0, 6.283);
    g.stroke();
    if (hov) {
      g.strokeStyle = 'var(--cyan)';
      g.strokeStyle = '#4fd1e8';
      g.lineWidth = 1;
      g.strokeRect(hov.c * cw, (cov.rows - 1 - hov.r) * ch, cw, ch);
    }
  });
  var move = function move(e) {
    var b = e.currentTarget.getBoundingClientRect(),
      c = Math.floor((e.clientX - b.left) / b.width * cov.cols),
      r = cov.rows - 1 - Math.floor((e.clientY - b.top) / b.height * cov.rows);
    if (c >= 0 && c < cov.cols && r >= 0 && r < cov.rows) setHov({
      c: c,
      r: r,
      v: cov.g[r * cov.cols + c],
      x: (c + 0.5) * p.W / cov.cols,
      y: (r + 0.5) * p.D / cov.rows
    });
  };
  return React.createElement("canvas", {
    ref: cv,
    role: "img",
    "aria-label": "Coverage plan of floor ".concat(floor, ": ").concat(cov.pct.toFixed(0), " percent of the floor at or above the target"),
    onMouseMove: move,
    onMouseLeave: function onMouseLeave() {
      return setHov(null);
    },
    style: {
      width: '100%',
      aspectRatio: p.W + '/' + p.D,
      display: 'block',
      background: '#000',
      border: '1px solid var(--line)',
      cursor: 'crosshair',
      touchAction: 'pan-y'
    }
  });
}
export function DasSim(_ref152) {
  var store = _ref152.store,
    up = _ref152.up;
  var sim = LAB_SIMS[0],
    D = LAB.das;
  var _useState189 = useState(_objectSpread({}, D.DEF)),
    _useState190 = _slicedToArray(_useState189, 2),
    p = _useState190[0],
    setP = _useState190[1],
    _useState191 = useState(null),
    _useState192 = _slicedToArray(_useState191, 2),
    hov = _useState192[0],
    setHov = _useState192[1];
  var set = function set(k) {
    return function (v) {
      return setP(function (o) {
        var n = _objectSpread(_objectSpread({}, o), {}, _defineProperty({}, k, v));
        n.floor = k === 'floor' ? v : Math.min(n.floor, n.nf);
        return n;
      });
    };
  };
  var fl = clamp(p.floor, 1, p.nf),
    br = useMemo(function () {
      return D.branches(p);
    }, [p]),
    cov = useMemo(function () {
      return D.coverage(p, br, fl);
    }, [p, br, fl]);
  var act = p.mode === 'active',
    hyb = p.mode === 'hybrid',
    pas = p.mode === 'passive';
  var warn = _toConsumableArray(D.validate(p));
  if (br.pmin < -5) warn.push('Antenna power as low as ' + br.pmin.toFixed(1) + ' dBm: the distribution losses are too large for this source. Raise the source power, shorten the runs, or use a lower-loss cable.');
  if (!act && br.pmax > 24) warn.push('Antenna power above 24 dBm per carrier: check the antenna rating and the local EIRP limit.');
  if (br.optBad > 0) warn.push(br.optBad + ' of ' + br.n + ' units exceed the optical budget of ' + p.optBudget + ' dB.');
  if (cov.pct < 90) warn.push('Only ' + cov.pct.toFixed(0) + ' % of floor ' + fl + ' meets the target of ' + p.target + ' dBm: add antennas, raise power, or relax the target.');
  var cableOpts = D.CABLES.map(function (c) {
    return [c[1], c[0]];
  });
  var items = br.worst.items;
  var run = null;
  var rowsB = items.map(function (it) {
    if (it[1] === null) run = it[2];else run += it[1];
    return {
      label: it[0],
      d: it[1],
      lvl: run
    };
  });
  var lvMax = rowsB[0].lvl,
    lvMin = rowsB[rowsB.length - 1].lvl;
  var fr = br.rows.filter(function (r) {
    return r.floor === fl;
  });
  var floorRows = [];
  var _loop7 = function _loop7(i) {
    var r = br.rows.filter(function (q) {
      return q.floor === i;
    });
    floorRows.push({
      i: i,
      Lr: r[0].Lr,
      min: Math.min.apply(Math, _toConsumableArray(r.map(function (q) {
        return q.Pout;
      }))),
      max: Math.max.apply(Math, _toConsumableArray(r.map(function (q) {
        return q.Pout;
      }))),
      pad: Math.max.apply(Math, _toConsumableArray(r.map(function (q) {
        return q.pad;
      }))),
      opt: r[0].optMargin !== undefined ? Math.min.apply(Math, _toConsumableArray(r.map(function (q) {
        return q.optMargin;
      }))) : null
    });
  };
  for (var i = 1; i <= p.nf; i++) {
    _loop7(i);
  }
  return React.createElement(SimShell, {
    sim: sim,
    params: p,
    setParams: setP,
    def: D.DEF,
    scen: D.SCEN,
    store: store,
    up: up
  }, React.createElement("div", {
    className: "inset px-3 py-2 mb-3 text-[12.5px] leading-snug",
    style: {
      borderColor: '#2d4a52'
    }
  }, React.createElement("b", {
    className: "c"
  }, "Two separate calculations."), " ", React.createElement("b", null, "A. Distribution path"), " is cable and splitter arithmetic: it gives the power at every antenna port. ", React.createElement("b", null, "B. RF coverage prediction"), " uses a simplified indoor propagation model to turn that power into a received-signal map. A does not tell you what a phone receives; B is an estimate, not a survey."), React.createElement("div", {
    className: "grid gap-4 grid-cols-[minmax(0,1fr)] lg:grid-cols-[320px_minmax(0,1fr)] items-start"
  }, React.createElement("div", {
    className: "grid gap-3 grid-cols-[minmax(0,1fr)]"
  }, React.createElement(Box, {
    title: "System"
  }, React.createElement("div", {
    className: "grid gap-3 grid-cols-[minmax(0,1fr)]"
  }, React.createElement(Seg, {
    label: "DAS type",
    value: p.mode,
    options: D.MODES,
    onChange: function onChange(v) {
      return setP(function (o) {
        return _objectSpread(_objectSpread({}, o), {}, {
          mode: v
        });
      });
    }
  }), React.createElement("div", {
    className: "d text-[11.5px] leading-snug"
  }, pas ? 'Coax, splitters, connectors. Every loss comes off the antenna power.' : hyb ? 'Fiber to a remote unit on each floor, then passive coax and a splitter on the floor.' : 'Fiber to a remote unit at every antenna; output power is set by the unit.'), pas ? React.createElement(React.Fragment, null, React.createElement(LSlider, {
    id: "d-src",
    label: "Source power per carrier",
    value: p.psrc,
    min: 10,
    max: 46,
    step: 1,
    unit: "dBm",
    onChange: set('psrc')
  }), React.createElement(LSlider, {
    id: "d-head",
    label: "Head-end combiner and jumpers",
    value: p.head,
    min: 0,
    max: 10,
    step: 0.5,
    unit: "dB",
    onChange: set('head')
  })) : React.createElement(LSlider, {
    id: "d-ru",
    label: "Remote-unit output per carrier",
    value: p.ru,
    min: 10,
    max: 30,
    step: 1,
    unit: "dBm",
    onChange: set('ru')
  }), React.createElement(LSelect, {
    id: "d-band",
    label: "Frequency band",
    value: p.fMHz,
    options: D.BANDS.map(function (b) {
      return [b[0], b[1]];
    }),
    onChange: set('fMHz')
  }), !act && React.createElement(LSelect, {
    id: "d-cab",
    label: "Coax cable",
    value: p.a900,
    options: cableOpts,
    onChange: set('a900'),
    hint: 'Loss at ' + p.fMHz + ' MHz: ' + br.alpha100.toFixed(2) + ' dB per 100 m'
  }), act && React.createElement(LSlider, {
    id: "d-jump",
    label: "Jumper from unit to antenna",
    value: p.jump,
    min: 1,
    max: 30,
    step: 1,
    unit: "m",
    onChange: set('jump')
  }))), React.createElement(Box, {
    title: "Building and cabling"
  }, React.createElement("div", {
    className: "grid gap-3 grid-cols-[minmax(0,1fr)]"
  }, React.createElement(LSlider, {
    id: "d-nf",
    label: "Floors",
    value: p.nf,
    min: 1,
    max: 12,
    step: 1,
    onChange: set('nf')
  }), React.createElement(LSlider, {
    id: "d-apf",
    label: "Antennas per floor",
    value: p.apf,
    min: 1,
    max: 8,
    step: 1,
    onChange: set('apf')
  }), React.createElement(LSlider, {
    id: "d-hf",
    label: "Floor height",
    value: p.hf,
    min: 2.5,
    max: 6,
    step: 0.1,
    unit: "m",
    onChange: set('hf')
  }), React.createElement(LSlider, {
    id: "d-r0",
    label: "Head-end to riser base",
    value: p.riser0,
    min: 2,
    max: 100,
    step: 1,
    unit: "m",
    onChange: set('riser0')
  }), React.createElement(LSlider, {
    id: "d-hz0",
    label: "Stub from riser to corridor",
    value: p.hz0,
    min: 2,
    max: 40,
    step: 1,
    unit: "m",
    onChange: set('hz0')
  }), !act && React.createElement(React.Fragment, null, React.createElement(LSlider, {
    id: "d-nc",
    label: "Connector pairs per branch",
    value: p.nconn,
    min: 2,
    max: 20,
    step: 1,
    onChange: set('nconn')
  }), React.createElement(LSlider, {
    id: "d-cl",
    label: "Loss per connector pair",
    value: p.conn,
    min: 0.05,
    max: 0.5,
    step: 0.05,
    unit: "dB",
    onChange: set('conn')
  })), React.createElement(LSlider, {
    id: "d-ga",
    label: "Antenna gain",
    value: p.gant,
    min: 0,
    max: 9,
    step: 0.5,
    unit: "dBi",
    onChange: set('gant')
  }), pas && React.createElement(Check, {
    id: "d-bal",
    label: "Balance branches",
    value: p.balance,
    onChange: set('balance'),
    hint: "Pads every branch down to the weakest one, as tappers or attenuators would."
  }))), !pas && React.createElement(Box, {
    title: "Optical path (active and hybrid)"
  }, React.createElement("div", {
    className: "grid gap-3 grid-cols-[minmax(0,1fr)]"
  }, React.createElement(LSlider, {
    id: "d-ob",
    label: "Optical budget of the system",
    value: p.optBudget,
    min: 3,
    max: 25,
    step: 0.5,
    unit: "dB",
    onChange: set('optBudget'),
    hint: "Placeholder. Take the real value from the equipment datasheet."
  }), React.createElement(LSlider, {
    id: "d-fa",
    label: "Fiber attenuation",
    value: p.fibKm,
    min: 0.2,
    max: 1,
    step: 0.05,
    unit: "dB/km",
    onChange: set('fibKm')
  }), React.createElement(LSlider, {
    id: "d-oc",
    label: "Optical connectors",
    value: p.optConn,
    min: 2,
    max: 12,
    step: 1,
    onChange: set('optConn')
  }))), React.createElement(Box, {
    title: "Coverage model (part B)"
  }, React.createElement("div", {
    className: "grid gap-3 grid-cols-[minmax(0,1fr)]"
  }, React.createElement(LSlider, {
    id: "d-tg",
    label: "Coverage target (RSRP)",
    value: p.target,
    min: -120,
    max: -65,
    step: 1,
    unit: "dBm",
    onChange: set('target')
  }), React.createElement(LSlider, {
    id: "d-n",
    label: "Path-loss exponent n",
    value: p.nexp,
    min: 2,
    max: 4.5,
    step: 0.1,
    onChange: set('nexp'),
    hint: "2 = free space, 3 = obstructed office"
  }), React.createElement(LSlider, {
    id: "d-w",
    label: "Wall loss",
    value: p.wall,
    min: 0,
    max: 15,
    step: 0.5,
    unit: "dB",
    onChange: set('wall')
  }), React.createElement(LSlider, {
    id: "d-W",
    label: "Floor length",
    value: p.W,
    min: 30,
    max: 120,
    step: 5,
    unit: "m",
    onChange: set('W')
  }), React.createElement(LSlider, {
    id: "d-rw",
    label: "Room width",
    value: p.roomW,
    min: 3,
    max: 12,
    step: 0.5,
    unit: "m",
    onChange: set('roomW')
  }), React.createElement(LSelect, {
    id: "d-rb",
    label: "LTE carrier",
    value: p.rb,
    options: [[25, '5 MHz (25 RB)'], [50, '10 MHz (50 RB)'], [75, '15 MHz (75 RB)'], [100, '20 MHz (100 RB)']],
    onChange: set('rb'),
    hint: 'RSRP = carrier power − ' + cov.reDb.toFixed(1) + ' dB'
  })))), React.createElement("div", {
    className: "grid gap-4 grid-cols-[minmax(0,1fr)] min-w-0"
  }, React.createElement(Warn, {
    list: warn
  }), React.createElement(Box, {
    title: "A \xB7 Distribution path: power at each antenna",
    right: React.createElement(Pill, {
      color: "var(--cyan)"
    }, "CABLE ARITHMETIC")
  }, React.createElement("div", {
    className: "grid gap-4 grid-cols-[minmax(0,1fr)] 2xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]"
  }, React.createElement(DasElevation, {
    p: p,
    br: br,
    sel: fl,
    onSel: set('floor')
  }), React.createElement("div", {
    className: "grid gap-2 content-start grid-cols-[minmax(0,1fr)]"
  }, React.createElement("div", {
    className: "grid grid-cols-2 gap-2"
  }, React.createElement(Readout, {
    label: "Strongest antenna",
    value: br.pmax.toFixed(1),
    unit: "dBm",
    color: "g"
  }), React.createElement(Readout, {
    label: "Weakest antenna",
    value: br.pmin.toFixed(1),
    unit: "dBm",
    color: br.pmin < 0 ? 'a' : 'g'
  }), React.createElement(Readout, {
    label: "Spread",
    value: br.spread.toFixed(1),
    unit: "dB",
    color: br.spread > 6 && !p.balance ? 'a' : 'c',
    hint: "Difference between the strongest and weakest antenna port"
  }), React.createElement(Readout, {
    label: "Mean EIRP",
    value: (br.mean + p.gant).toFixed(1),
    unit: "dBm",
    color: "c"
  }), React.createElement(Readout, {
    label: "Antennas",
    value: br.n,
    color: "c"
  }), !pas && React.createElement(Readout, {
    label: "Min optical margin",
    value: Math.min.apply(Math, _toConsumableArray(br.rows.map(function (r) {
      return r.optMargin;
    }))).toFixed(1),
    unit: "dB",
    color: br.optBad ? 'r' : 'g'
  }), pas && React.createElement(Readout, {
    label: "Splitter losses",
    value: (br.sNF + br.sA).toFixed(1),
    unit: "dB",
    color: "c",
    hint: "Floor splitter plus antenna splitter"
  })), React.createElement("div", {
    className: "lab mt-1"
  }, "Worst branch: floor ", br.worst.floor, ", antenna ", br.worst.ant), React.createElement("div", {
    className: "inset"
  }, rowsB.map(function (r, i) {
    return React.createElement("div", {
      key: i,
      className: "grid items-center gap-2 px-2 py-0.5 text-[12px]",
      style: {
        gridTemplateColumns: 'minmax(0,1fr) 54px 62px',
        borderBottom: '1px solid #1b2128'
      }
    }, React.createElement("span", {
      className: "min-w-0 truncate",
      title: r.label
    }, r.label), React.createElement("span", {
      className: "mono text-right a"
    }, r.d === null ? '' : r.d.toFixed(2)), React.createElement("span", {
      className: "mono text-right g"
    }, r.lvl.toFixed(1)));
  }), React.createElement("div", {
    className: "grid gap-2 px-2 py-1 text-[12px] font-semibold grid-cols-[minmax(0,1fr)]",
    style: {
      gridTemplateColumns: 'minmax(0,1fr) 62px'
    }
  }, React.createElement("span", null, "Power at antenna port"), React.createElement("span", {
    className: "mono text-right c"
  }, br.worst.Pout.toFixed(1), " dBm"))), React.createElement("div", {
    className: "d text-[11px]"
  }, "Columns: item, change (dB), running level (dBm)."))), React.createElement("div", {
    className: "overflow-x-auto mt-3"
  }, React.createElement("table", {
    className: "mono text-[12px] w-full",
    style: {
      borderCollapse: 'collapse',
      minWidth: 420
    }
  }, React.createElement("thead", null, React.createElement("tr", null, ['Floor', 'Riser (m)', 'Antenna power (dBm)', 'Pad (dB)', pas ? '' : 'Optical margin (dB)'].map(function (c, i) {
    return React.createElement("th", {
      key: i,
      className: "lab text-left px-2 py-1",
      style: {
        borderBottom: '1px solid var(--line)'
      }
    }, c);
  }))), React.createElement("tbody", null, floorRows.map(function (f) {
    return React.createElement("tr", {
      key: f.i,
      onClick: function onClick() {
        return set('floor')(f.i);
      },
      style: {
        cursor: 'pointer',
        background: f.i === fl ? '#0f2429' : 'transparent'
      }
    }, React.createElement("td", {
      className: "px-2 py-0.5"
    }, f.i), React.createElement("td", {
      className: "px-2"
    }, f.Lr.toFixed(1)), React.createElement("td", {
      className: "px-2"
    }, f.min.toFixed(1), f.max - f.min > 0.05 ? ' to ' + f.max.toFixed(1) : ''), React.createElement("td", {
      className: "px-2"
    }, f.pad.toFixed(1)), React.createElement("td", {
      className: "px-2",
      style: {
        color: f.opt !== null && f.opt < 0 ? 'var(--red)' : undefined
      }
    }, f.opt === null ? '' : f.opt.toFixed(1)));
  }))))), React.createElement(Box, {
    title: "B \xB7 RF coverage prediction: floor ".concat(fl),
    right: React.createElement(React.Fragment, null, React.createElement(Pill, {
      color: "var(--amber)"
    }, "SIMPLIFIED MODEL"), React.createElement(SimTag, {
      text: "ESTIMATE, NOT A SURVEY"
    }))
  }, React.createElement("div", {
    className: "mb-2"
  }, React.createElement(LSlider, {
    id: "d-fl",
    label: "Floor shown",
    value: fl,
    min: 1,
    max: p.nf,
    step: 1,
    onChange: set('floor'),
    tone: "grn"
  })), React.createElement(DasCoverage, {
    p: p,
    cov: cov,
    floor: fl,
    hov: hov,
    setHov: setHov
  }), React.createElement("div", {
    className: "flex flex-wrap items-center gap-3 mt-2 text-[12px]"
  }, React.createElement("span", {
    className: "d"
  }, "RSRP"), React.createElement("span", {
    className: "mono"
  }, "\u2212115"), React.createElement("span", {
    style: {
      width: 120,
      height: 10,
      background: 'linear-gradient(90deg,' + [0, .25, .5, .75, 1].map(function (t) {
        return pwrColor(-115 + t * 50, -115, -65);
      }).join(',') + ')'
    }
  }), React.createElement("span", {
    className: "mono"
  }, "\u221265 dBm"), React.createElement("span", {
    className: "d"
  }, "Shaded dark: below the target of ", p.target, " dBm. Ring: weakest point. Numbered dots: antennas. White lines: walls.")), React.createElement("div", {
    className: "mono text-[12px] mt-1 min-h-[18px] c",
    "aria-live": "off"
  }, hov ? "x ".concat(hov.x.toFixed(1), " m, y ").concat(hov.y.toFixed(1), " m: ").concat(hov.v.toFixed(1), " dBm") + (hov.v < p.target ? ' (below target)' : '') : React.createElement("span", {
    className: "d"
  }, "Move the pointer over the plan to read a value.")), React.createElement("div", {
    className: "grid grid-cols-2 md:grid-cols-4 gap-2 mt-2"
  }, React.createElement(Readout, {
    label: "Floor meeting target",
    value: cov.pct.toFixed(0),
    unit: "%",
    color: cov.pct >= 95 ? 'g' : cov.pct >= 85 ? 'a' : 'r',
    big: true
  }), React.createElement(Readout, {
    label: "Mean RSRP",
    value: cov.mean.toFixed(1),
    unit: "dBm",
    color: "c"
  }), React.createElement(Readout, {
    label: "Weakest point",
    value: cov.min.toFixed(1),
    unit: "dBm",
    color: cov.min < p.target ? 'a' : 'g',
    hint: "At x ".concat(cov.worstAt[0].toFixed(0), " m, y ").concat(cov.worstAt[1].toFixed(0), " m")
  }), React.createElement(Readout, {
    label: "Open-air reach of one antenna",
    value: D.reach(fr.length ? Math.max.apply(Math, _toConsumableArray(fr.map(function (r) {
      return r.eirp;
    }))) : 0, p).toFixed(0),
    unit: "m",
    color: "c",
    hint: "Distance at which an antenna alone, with no walls, falls to the target"
  })), React.createElement("p", {
    className: "d text-[12px] mt-2 mb-0"
  }, "Reading it: antenna power comes from part A. Each cell takes the strongest antenna, applies free-space loss at 1 m, 10 n log10(d) and the wall loss for every wall the straight path crosses, then subtracts the ", cov.reDb.toFixed(1), " dB that spreads a ", p.rb, " resource-block carrier over its resource elements.")))), React.createElement(Assump, {
    items: LAB_LEARN.das.assump,
    limits: LAB_LEARN.das.limits
  }));
}
