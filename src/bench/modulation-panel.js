// Module 3: modulation panel and capacity chart
// Recovered from CommsLab v34 (main script lines 2218-2666).
import * as React from 'react';
import { Constellation, Scope, Spectrum, glow, noGlow } from './scope-spectrum.js';
import { Icon, Readout, Slider, useCanvasLoop } from '../ui/primitives.js';
import { DIG, berTheory } from '../core/bench-model.js';
import { clamp, dec, fmtBps, fmtF, fmtHz, fmtW, toDB } from '../core/units.js';

export function ModPanel(_ref23) {
  var s = _ref23.s,
    set = _ref23.set,
    setMode = _ref23.setMode,
    mod = _ref23.mod,
    lk = _ref23.lk;
  var esn0 = s.tieSnr ? clamp(lk.snrOut, -5, 40) : s.esn0;
  var d = DIG[s.dig],
    ber = berTheory(s.dig, esn0),
    baud = s.fb / d.k;
  var sbw = s.mode === 'AM' ? 2 * s.amFm : s.mode === 'FM' ? mod.fm.carson : 2 * baud;
  return React.createElement("div", {
    className: "p-4 grid gap-4"
  }, React.createElement("div", {
    className: "flex flex-wrap items-center gap-2"
  }, React.createElement("span", {
    className: "lab mr-1"
  }, "Scheme"), ['AM', 'FM', 'DIG'].map(function (m) {
    return React.createElement("button", {
      key: m,
      className: "btn ".concat(s.mode === m ? 'on' : ''),
      onClick: function onClick() {
        return setMode(m);
      }
    }, m === 'DIG' ? 'Digital' : m);
  }), s.mode === 'DIG' && Object.keys(DIG).map(function (k) {
    return React.createElement("button", {
      key: k,
      className: "btn ".concat(s.dig === k ? 'on cy' : ''),
      onClick: function onClick() {
        return set({
          dig: k
        });
      }
    }, k);
  }), React.createElement("button", {
    className: "btn ml-auto ".concat(s.run ? 'on am' : ''),
    onClick: function onClick() {
      return set({
        run: !s.run
      });
    }
  }, React.createElement("span", {
    className: "inline-flex items-center gap-1"
  }, React.createElement(Icon, {
    name: s.run ? 'Pause' : 'Play',
    size: 13
  }), s.run ? 'Running' : 'Frozen'))), React.createElement("div", {
    className: "grid gap-4 md:grid-cols-2 xl:grid-cols-3"
  }, React.createElement("div", {
    className: "min-w-0"
  }, React.createElement("div", {
    className: "lab mb-1 g"
  }, "Oscilloscope \xB7 time domain"), React.createElement(Scope, {
    s: s,
    mod: mod,
    esn0: esn0
  })), React.createElement("div", {
    className: "min-w-0"
  }, React.createElement("div", {
    className: "lab mb-1 g"
  }, "Spectrum analyzer \xB7 frequency domain"), React.createElement(Spectrum, {
    s: s,
    mod: mod,
    esn0: esn0
  })), React.createElement("div", {
    className: "min-w-0 md:col-span-2 xl:col-span-1"
  }, s.mode === 'DIG' ? React.createElement(React.Fragment, null, React.createElement("div", {
    className: "lab mb-1 g"
  }, "Constellation \xB7 Es/N0 = ", dec(esn0, 1), " dB"), React.createElement(Constellation, {
    s: s,
    esn0: esn0
  })) : React.createElement(React.Fragment, null, React.createElement("div", {
    className: "lab mb-1 g"
  }, s.mode === 'AM' ? 'AM envelope summary' : 'Bessel sideband table'), React.createElement("div", {
    className: "inset p-3 mono text-[12.5px] overflow-auto",
    tabIndex: 0,
    role: "region",
    "aria-label": s.mode === 'AM' ? 'AM envelope summary' : 'Bessel sideband table',
    style: {
      height: 250
    }
  }, s.mode === 'AM' ? React.createElement(AMSummary, {
    s: s,
    am: mod.am
  }) : React.createElement(FMTable, {
    s: s,
    fm: mod.fm
  }))))), React.createElement("div", {
    className: "grid gap-4 md:grid-cols-2"
  }, React.createElement("div", {
    className: "grid gap-3 content-start"
  }, s.mode === 'AM' && React.createElement(React.Fragment, null, React.createElement(Slider, {
    id: "vc",
    label: "Carrier amplitude V_c",
    value: s.Vc,
    min: 0.5,
    max: 10,
    step: 0.1,
    unit: "V pk",
    onChange: function onChange(v) {
      return set({
        Vc: v
      });
    },
    tone: "grn"
  }), React.createElement(Slider, {
    id: "vm",
    label: "Modulating amplitude V_m",
    value: s.Vm,
    min: 0,
    max: 20,
    step: 0.1,
    unit: "V pk",
    onChange: function onChange(v) {
      return set({
        Vm: v
      });
    },
    tone: "amb"
  }), React.createElement(Slider, {
    id: "amfm",
    label: "Modulating frequency f_m",
    value: s.amFm,
    min: 0.1,
    max: 5,
    step: 0.05,
    unit: "kHz",
    onChange: function onChange(v) {
      return set({
        amFm: v
      });
    }
  })), s.mode === 'FM' && React.createElement(React.Fragment, null, React.createElement(Slider, {
    id: "vc2",
    label: "Carrier amplitude V_c",
    value: s.Vc,
    min: 0.5,
    max: 10,
    step: 0.1,
    unit: "V pk",
    onChange: function onChange(v) {
      return set({
        Vc: v
      });
    },
    tone: "grn"
  }), React.createElement(Slider, {
    id: "df",
    label: "Peak deviation \u0394f",
    value: s.df,
    min: 0.5,
    max: 75,
    step: 0.5,
    unit: "kHz",
    onChange: function onChange(v) {
      return set({
        df: v
      });
    },
    tone: "amb"
  }), React.createElement(Slider, {
    id: "fmfm",
    label: "Modulating frequency f_m",
    value: s.fmFm,
    min: 0.5,
    max: 15,
    step: 0.5,
    unit: "kHz",
    onChange: function onChange(v) {
      return set({
        fmFm: v
      });
    }
  })), s.mode === 'DIG' && React.createElement(React.Fragment, null, React.createElement(Slider, {
    id: "fb",
    label: "Bit rate f_b",
    value: s.fb,
    min: 1,
    max: 2000,
    step: 1,
    unit: "kb/s",
    log: true,
    onChange: function onChange(v) {
      return set({
        fb: Math.round(v)
      });
    },
    fmt: function fmt(v) {
      return Math.round(v);
    }
  }), React.createElement(Slider, {
    id: "esn0",
    label: "Es/N0 (manual)",
    value: s.esn0,
    min: -2,
    max: 35,
    step: 0.5,
    unit: "dB",
    onChange: function onChange(v) {
      return set({
        esn0: v,
        tieSnr: false
      });
    },
    tone: "amb"
  }), React.createElement("button", {
    className: "btn ".concat(s.tieSnr ? 'on cy' : ''),
    onClick: function onClick() {
      return set({
        tieSnr: !s.tieSnr
      });
    }
  }, s.tieSnr ? 'Linked to Link Lab SNR' : 'Link noise to Link Lab SNR'), s.tieSnr && React.createElement("div", {
    className: "d text-[12px] leading-relaxed",
    "data-note": "tie-snr"
  }, "Es/N0 is taken as the Link Lab SNR, which is measured over the noise bandwidth B = ", fmtHz(s.B), ". That equals the true Es/N0 only when B equals the symbol rate (here R_s = ", fmtHz(baud * 1000), "). Otherwise Es/N0 = SNR + 10 log(B/R_s): ", dec(toDB(s.B / (baud * 1000)), 1), " dB here, which ", Math.abs(toDB(s.B / (baud * 1000))) < 0.05 ? 'is negligible' : toDB(s.B / (baud * 1000)) > 0 ? 'would make the true Es/N0 higher than shown' : 'would make the true Es/N0 lower than shown', ". Set B to the symbol rate to make the two agree."))), React.createElement("div", {
    className: "grid gap-3 grid-cols-2 content-start"
  }, s.mode === 'AM' && React.createElement(React.Fragment, null, React.createElement(Readout, {
    label: "Modulation index m",
    value: dec(mod.am.m, 3),
    color: mod.am.over ? 'r' : 'g',
    big: true,
    hint: "m = V_m / V_c"
  }), React.createElement(Readout, {
    label: "% modulation",
    value: dec(mod.am.m * 100, 1),
    unit: "%",
    color: mod.am.over ? 'r' : 'g'
  }), React.createElement(Readout, {
    label: "Bandwidth 2f_m",
    value: fmtHz(2 * s.amFm * 1000),
    color: "c"
  }), React.createElement(Readout, {
    label: "Total power P_t",
    value: fmtW(mod.am.Pt),
    color: "a",
    hint: mod.am.over ? "Clipped RMS power" : "P_c(1+m\xB2/2)"
  }), React.createElement(Readout, {
    label: "Carrier P_c",
    value: fmtW(mod.am.Pc),
    color: "a",
    hint: mod.am.over ? "Clipped DC term a_0\xB2/(2R)" : undefined
  }), React.createElement(Readout, {
    label: "Each sideband",
    value: fmtW(mod.am.Psb),
    color: "a",
    hint: mod.am.over ? "Fundamental f_c \xB1 f_m" : undefined
  }), React.createElement(Readout, {
    label: "Efficiency \u03B7",
    value: dec(mod.am.eff * 100, 1),
    unit: "%",
    color: mod.am.over ? "r" : "c",
    hint: mod.am.over ? "2P_sb1 / P_t (distorted)" : "m\xB2/(2+m\xB2)"
  }), React.createElement(Readout, {
    label: "Carrier f_c",
    value: fmtF(s.fc),
    color: "c"
  }), mod.am.over && React.createElement("div", {
    className: "col-span-2 r text-[12.5px]"
  }, "m > 1: the envelope cannot go below zero, so the carrier is cut off in the red regions and harmonics of f_m spread the spectrum (splatter power = ", fmtW(mod.am.Psplatter), ").")), s.mode === 'FM' && React.createElement(React.Fragment, null, React.createElement(Readout, {
    label: "Modulation index m",
    value: dec(mod.fm.m, 2),
    color: "g",
    big: true,
    hint: "m = \u0394f / f_m"
  }), React.createElement(Readout, {
    label: "Class",
    value: mod.fm.cls,
    color: "c"
  }), React.createElement(Readout, {
    label: "Carson BW",
    value: fmtHz(mod.fm.carson * 1000),
    color: "a",
    hint: "2(\u0394f+f_m)"
  }), React.createElement(Readout, {
    label: "Significant pairs",
    value: mod.fm.pairs,
    unit: "(|J_n|>1%)",
    color: "a"
  }), React.createElement(Readout, {
    label: "% modulation",
    value: dec(mod.fm.pct, 1),
    unit: "% of 75 kHz",
    color: "c"
  }), React.createElement(Readout, {
    label: "Carrier f_c",
    value: fmtF(s.fc),
    color: "c"
  })), s.mode === 'DIG' && React.createElement(React.Fragment, null, React.createElement(Readout, {
    label: "Symbol rate",
    value: dec(baud, 1),
    unit: "kbaud",
    color: "c"
  }), React.createElement(Readout, {
    label: "Null BW",
    value: fmtHz(2 * baud * 1000),
    color: "a"
  }), React.createElement(Readout, {
    label: "Eb/N0",
    value: dec(esn0 - toDB(d.k), 1),
    unit: "dB",
    color: "g"
  }), React.createElement(Readout, {
    label: "Theoretical BER",
    value: ber < 1e-12 ? '<1e-12' : ber.toExponential(1),
    color: ber > 1e-3 ? 'r' : 'g',
    big: true
  }), React.createElement(Readout, {
    label: "Spectral efficiency",
    value: dec(d.k, 0),
    unit: "b/s/Hz (Nyquist)",
    color: "c"
  }), React.createElement(Readout, {
    label: "Carrier f_c",
    value: fmtF(s.fc),
    color: "c"
  })), React.createElement("div", {
    className: "col-span-2 d text-[11.5px]"
  }, "Scope time axis is compressed (", s.mode === 'AM' ? '18' : s.mode === 'FM' ? '~14–30' : '3', " carrier cycles shown). Spectrum labels give offsets from f_c = ", fmtF(s.fc), "."))));
}
export function AMSummary(_ref24) {
  var s = _ref24.s,
    am = _ref24.am;
  var vmax = s.Vc + s.Vm,
    vmin = s.Vc - s.Vm;
  return React.createElement("div", {
    className: "grid gap-1"
  }, React.createElement("div", {
    className: "a"
  }, "V_max = V_c + V_m = ", dec(vmax, 2), " V"), React.createElement("div", {
    className: "a"
  }, "V_min = V_c \u2212 V_m = ", dec(vmin, 2), " V"), React.createElement("div", {
    className: "c"
  }, "m = (V_max \u2212 V_min)/(V_max + V_min) = ", s.Vm <= s.Vc ? dec((vmax - vmin) / (vmax + vmin), 3) : 'n/a (m>1)'), React.createElement("div", {
    className: "g mt-2"
  }, "Line spectrum (peak V)"), React.createElement("div", null, "f_c      ", dec(am.a0, 3), " V"), am.sb.slice(0, 6).map(function (v, i) {
    return React.createElement("div", {
      key: i,
      className: v > 1e-3 ? i > 0 ? 'r' : 'g' : 'd'
    }, "f_c \xB1 ", i + 1, "f_m  ", dec(v, 3), " V", i > 0 && v > 1e-3 ? '  ← distortion' : '');
  }), React.createElement("div", {
    className: "d mt-2"
  }, "Ideal m \u2264 1: only the first pair, each V_c\xB7m/2."));
}
export function FMTable(_ref25) {
  var s = _ref25.s,
    fm = _ref25.fm;
  return React.createElement("div", {
    className: "grid gap-1"
  }, React.createElement("div", {
    className: "g"
  }, "J_n(m), m = ", dec(fm.m, 2)), fm.J.slice(0, 14).map(function (j, n) {
    return React.createElement("div", {
      key: n,
      className: "flex items-center gap-2"
    }, React.createElement("span", {
      className: "w-10 d"
    }, "J_", n), React.createElement("span", {
      className: "w-16",
      style: {
        color: j < 0 ? 'var(--amber)' : 'var(--green)'
      }
    }, dec(j, 3)), React.createElement("span", {
      className: "inset h-2 flex-1 overflow-hidden"
    }, React.createElement("span", {
      style: {
        display: 'block',
        height: '100%',
        width: Math.min(100, Math.abs(j) * 100) + '%',
        background: Math.abs(j) > 0.01 ? 'var(--cyan)' : 'var(--line)'
      }
    })));
  }), fm.nmax > 13 && React.createElement("div", {
    className: "d"
  }, "\u2026 up to n = ", fm.nmax));
}
export function CapChart(_ref26) {
  var s = _ref26.s,
    lk = _ref26.lk;
  var cv = useCanvasLoop(function (g, w, h) {
    g.fillStyle = '#070a0c';
    g.fillRect(0, 0, w, h);
    var N0 = lk.Nsys / s.B,
      Sw = lk.Sw,
      Cf = function Cf(B) {
        return B * Math.log2(1 + Sw / (N0 * B));
      },
      asym = Sw / (N0 * Math.LN2);
    var x0 = 1e3,
      x1 = 1e9,
      X = function X(B) {
        return 46 + (Math.log10(B) - 3) / 6 * (w - 58);
      };
    var ys = [];
    for (var i = 0; i <= 60; i++) ys.push(Cf(Math.pow(10, 3 + i / 10)));
    var lo = Math.floor(Math.log10(Math.max(1e-3, Math.min.apply(Math, ys)))),
      hi = Math.ceil(Math.log10(Math.max.apply(Math, ys.concat([asym])))) + 0;
    var Y = function Y(c) {
      return 8 + (1 - (Math.log10(Math.max(c, 1e-3)) - lo) / Math.max(1, hi - lo)) * (h - 36);
    };
    g.font = '10px JetBrains Mono, monospace';
    g.strokeStyle = '#1d252c';
    g.fillStyle = '#8b96a2';
    g.textAlign = 'right';
    for (var e = lo; e <= hi; e++) {
      g.beginPath();
      g.moveTo(46, Y(Math.pow(10, e)));
      g.lineTo(w - 8, Y(Math.pow(10, e)));
      g.stroke();
      g.fillText(fmtBps(Math.pow(10, e)).replace(/\.00/, ''), 42, Y(Math.pow(10, e)) + 3);
    }
    g.textAlign = 'center';
    for (var _e = 3; _e <= 9; _e++) {
      g.beginPath();
      g.moveTo(X(Math.pow(10, _e)), 8);
      g.lineTo(X(Math.pow(10, _e)), h - 28);
      g.stroke();
      g.fillText(fmtHz(Math.pow(10, _e), 0).replace(' Hz', 'Hz'), X(Math.pow(10, _e)), h - 14);
    }
    g.strokeStyle = '#ffb020';
    g.setLineDash([5, 4]);
    g.beginPath();
    g.moveTo(46, Y(asym));
    g.lineTo(w - 8, Y(asym));
    g.stroke();
    g.setLineDash([]);
    g.fillStyle = '#ffb020';
    g.textAlign = 'left';
    g.fillText('B→∞: 1.44·P/N0', 50, Y(asym) - 4);
    glow(g, '#3ddc84', 2);
    g.beginPath();
    ys.forEach(function (c, i) {
      var x = X(Math.pow(10, 3 + i / 10));
      i ? g.lineTo(x, Y(c)) : g.moveTo(x, Y(c));
    });
    g.stroke();
    noGlow(g);
    var cx = X(s.B),
      cy = Y(lk.C);
    g.fillStyle = '#38d0e8';
    g.beginPath();
    g.arc(cx, cy, 5, 0, 7);
    g.fill();
    g.textAlign = cx > w / 2 ? 'right' : 'left';
    g.fillText("C = ".concat(fmtBps(lk.C)), cx + (cx > w / 2 ? -9 : 9), cy - 8);
  }, 10);
  return React.createElement("canvas", {
    ref: cv,
    style: {
      height: 230
    },
    className: "inset",
    "aria-label": "Shannon channel capacity versus bandwidth"
  });
}
