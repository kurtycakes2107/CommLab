// Module 4: link budget and noise lab
// Recovered from CommsLab v34 (main script lines 2667-2865).
import * as React from 'react';
import { CapChart } from './modulation-panel.js';
import { useBenchLog } from '../core/bench-log.js';
import { Icon, Readout, Slider } from '../ui/primitives.js';
import { dec, fmtBps, fmtF, fmtHz, fmtW, fromDB, toDB } from '../core/units.js';
import { useEffect, useRef } from '../core/react-hooks.js';
import { _defineProperty } from '../core/helpers.js';
import { ModelInfo } from '../ui/model-info.js';
import { T0 } from '../core/units.js';

export function Link(_ref27) {
  var s = _ref27.s,
    set = _ref27.set,
    lk = _ref27.lk,
    modBw = _ref27.modBw;
  var logLines = useBenchLog(),
    box = useRef(null);
  useEffect(function () {
    var b = box.current;
    if (b) b.scrollTop = b.scrollHeight;
  }, [logLines]);
  var st = lk.stages,
    rowSl = function rowSl(id, lab, key, min, max, step, unit) {
      return React.createElement(Slider, {
        id: id,
        label: lab,
        value: s[key],
        min: min,
        max: max,
        step: step,
        unit: unit,
        onChange: function onChange(v) {
          return set(_defineProperty({}, key, v));
        }
      });
    };
  return React.createElement("div", {
    className: "p-4 grid gap-5"
  }, lk.error && React.createElement("div", {
    'data-added': 'link-error',
    role: "alert",
    className: "inset p-3 r text-[13px]"
  }, React.createElement("b", null, "These settings cannot be calculated: "), lk.error.message, ". No numbers are shown rather than wrong ones; change the value or use the reset control."), React.createElement("div", {
    className: "grid gap-4 md:grid-cols-3"
  }, React.createElement("div", null, React.createElement(Slider, {
    id: "B",
    label: "Bandwidth B",
    value: s.B,
    min: 1e3,
    max: 1e9,
    log: true,
    fmt: function fmt(v) {
      return fmtHz(v);
    },
    onChange: function onChange(v) {
      return set({
        B: v
      });
    },
    tone: "grn"
  }), React.createElement("button", {
    className: "btn mt-2",
    onClick: function onClick() {
      return set({
        B: Math.max(1e3, modBw * 1000)
      });
    }
  }, "Set B to signal bandwidth (", fmtHz(modBw * 1000), ")")), React.createElement(Slider, {
    id: "T",
    label: "Source temperature T",
    value: s.T,
    min: 20,
    max: 1000,
    step: 1,
    unit: "K",
    onChange: function onChange(v) {
      return set({
        T: v
      });
    },
    tone: "amb"
  }), React.createElement(Slider, {
    id: "Ps",
    label: "Signal power P_s (Tx)",
    value: s.Ps,
    min: -40,
    max: 70,
    step: 0.5,
    unit: "dBm",
    onChange: function onChange(v) {
      return set({
        Ps: v
      });
    }
  })), React.createElement("div", {
    className: "grid gap-3 grid-cols-2 md:grid-cols-4"
  }, React.createElement(Readout, {
    label: "Thermal noise N = kTB",
    value: dec(toDB(lk.Nin / 1e-3), 2),
    unit: "dBm",
    color: "a",
    big: true,
    hint: fmtW(lk.Nin)
  }), React.createElement(Readout, {
    label: "Noise (W)",
    value: fmtW(lk.Nin),
    color: "a"
  }), React.createElement(Readout, {
    label: "Shannon capacity C",
    value: fmtBps(lk.C),
    color: "g",
    big: true,
    hint: "C = B log2(1+SNR)"
  }), React.createElement(Readout, {
    label: "SNR out",
    value: dec(lk.snrOut, 1),
    unit: "dB",
    color: lk.snrOut < 10 ? 'r' : 'g',
    big: true
  }), React.createElement(Readout, {
    label: "SNR in (antenna)",
    value: dec(lk.snrIn, 1),
    unit: "dB",
    color: "c"
  }), React.createElement(Readout, {
    label: "Noise figure F",
    value: dec(lk.NFdB, 2),
    unit: "dB",
    color: "a",
    hint: "cascade (Friis)"
  }), React.createElement(Readout, {
    label: "Net gain (Tx to IF)",
    value: dec(lk.gain, 1),
    unit: "dB",
    color: "c"
  }), React.createElement(Readout, {
    label: "Attenuation",
    value: dec(lk.att, 1),
    unit: "dB",
    color: "r",
    hint: "free-space + feed"
  })), React.createElement("div", {
    className: "grid gap-4 lg:grid-cols-2"
  }, React.createElement("div", {
    className: "grid gap-3 content-start"
  }, React.createElement("div", {
    className: "lab c"
  }, "Path and receiver chain (f_c = ", fmtF(s.fc), ")"), React.createElement(PathNote, {
    lk: lk
  }), React.createElement("div", {
    className: "grid gap-3 grid-cols-2"
  }, React.createElement(Slider, {
    id: "dist",
    label: "Distance d",
    value: s.dist,
    min: 0.1,
    max: 40000,
    log: true,
    unit: "km",
    fmt: function fmt(v) {
      return dec(v, v < 10 ? 2 : 0);
    },
    onChange: function onChange(v) {
      return set({
        dist: v
      });
    }
  }), rowSl('feed', 'Feed loss', 'feed', 0, 10, 0.1, 'dB'), rowSl('gt', 'Tx antenna G_t', 'Gt', -5, 40, 0.5, 'dBi'), rowSl('gr', 'Rx antenna G_r', 'Gr', -5, 40, 0.5, 'dBi'), rowSl('lg', 'LNA gain', 'lnaG', 0, 40, 0.5, 'dB'), rowSl('ln', 'LNA NF', 'lnaNF', 0.3, 10, 0.1, 'dB'), rowSl('mg', 'Mixer gain', 'mixG', -15, 10, 0.5, 'dB'), rowSl('mn', 'Mixer NF', 'mixNF', 2, 20, 0.5, 'dB'), rowSl('ig', 'IF amp gain', 'ifG', 0, 60, 0.5, 'dB'), rowSl('in', 'IF amp NF', 'ifNF', 1, 15, 0.5, 'dB'), React.createElement("div", {
    'data-added': 'feeder-temperature',
    className: "min-w-0"
  }, React.createElement(Slider, {
    id: "feedT",
    label: "Feeder physical temperature T_p",
    value: s.feedT === undefined ? T0 : s.feedT,
    min: 1,
    max: 400,
    step: 1,
    unit: "K",
    onChange: function onChange(v) {
      return set({
        feedT: v
      });
    },
    tone: "amb"
  }))), React.createElement("div", {
    className: "inset p-3 mono text-[12px] overflow-auto"
  }, React.createElement("div", {
    className: "grid gap-1",
    style: {
      minWidth: 300
    }
  }, React.createElement("div", {
    className: "grid grid-cols-4 d"
  }, React.createElement("span", null, "Stage"), React.createElement("span", null, "G dB"), React.createElement("span", null, "NF dB"), React.createElement("span", null, "F lin")), st.map(function (x) {
    return React.createElement("div", {
      key: x.n,
      className: "grid grid-cols-4"
    }, React.createElement("span", null, x.n), React.createElement("span", {
      className: "c"
    }, dec(x.G, 1)), React.createElement("span", {
      className: "a"
    }, dec(x.NF, 1)), React.createElement("span", null, dec(fromDB(x.NF), 2)));
  }), React.createElement("div", {
    className: "d mt-1"
  }, "F = F\u2081 + (F\u2082\u22121)/G\u2081 + (F\u2083\u22121)/G\u2081G\u2082 + \u2026 \u2192 ", dec(fromDB(lk.NFdB), 3), " = ", dec(lk.NFdB, 2), " dB, T_e = ", dec(lk.Te, 0), " K"), React.createElement(NoiseNote, {
    lk: lk,
    s: s
  })))), React.createElement("div", {
    className: "grid gap-3 content-start"
  }, React.createElement("div", {
    className: "lab c"
  }, "Shannon\u2013Hartley: C = B\xB7log\u2082(1 + S/N)"), React.createElement(CapChart, {
    s: s,
    lk: lk
  }), React.createElement("div", {
    className: "d text-[12px]"
  }, "Capacity rises with B only until noise power (\u221DB) cancels the gain. Signal at antenna terminals: ", dec(lk.Sant, 1), " dBm."), React.createElement(CapNote, {
    lk: lk,
    s: s
  }))), React.createElement("div", null, React.createElement("div", {
    className: "lab mb-1 g flex items-center gap-2"
  }, React.createElement(Icon, {
    name: "Terminal",
    size: 13
  }), " Live telemetry"), React.createElement("div", {
    ref: box,
    className: "inset logbox p-3 mono text-[12px] leading-relaxed",
    role: "log",
    "aria-live": "off"
  }, logLines.map(function (l, i) {
    return React.createElement("div", {
      key: i,
      className: l.k === 'evt' ? 'a' : 'g'
    }, React.createElement("span", {
      className: "d"
    }, l.t, " "), l.m);
  }))), React.createElement("div", {
    'data-added': 'model-panels',
    className: "grid gap-2"
  }, React.createElement(ModelInfo, {
    id: "noise-cascade"
  }), React.createElement(ModelInfo, {
    id: "path-free-space"
  }), React.createElement(ModelInfo, {
    id: "capacity"
  })));
}

// Notes added in 35.2.0. Each is a data-added element: the v34 equivalence test hides them and compares everything else exactly.
function PathNote(_ref) {
  var lk = _ref.lk;
  var p = lk.path;
  if (!p) return null;
  return React.createElement("div", {
    'data-added': 'path-note',
    className: "text-[12px] leading-snug " + (p.applicable ? 'd' : 'a'),
    role: p.applicable ? undefined : 'note'
  }, React.createElement("b", null, "Path model: ideal free space"), " between isotropic antennas. No terrain, ground, Earth curvature, atmosphere, fading or polarisation loss, and it is a single deterministic number, not a coverage prediction.", p.warnings.map(function (w, i) {
    return React.createElement("div", {
      key: i
    }, "\u26A0 ", w, ".");
  }));
}
function NoiseNote(_ref2) {
  var lk = _ref2.lk,
    s = _ref2.s;
  if (!lk.stages || !lk.stages.length) return null;
  var tp = lk.feedT,
    Lf = Math.pow(10, s.feed / 10);
  return React.createElement("div", {
    'data-added': 'noise-note',
    className: "d mt-2 grid gap-1 leading-snug"
  }, React.createElement("div", null, "SNR in \u2212 SNR out = 10\u00B7log\u2081\u2080(1 + T_e/T) = ", dec(lk.degradationDb, 2), " dB (T = ", dec(s.T, 0), " K). Subtracting the noise figure instead (", dec(lk.NFdB, 2), " dB) would be ", Math.abs(lk.nfShortcutErrorDb) < 0.005 ? 'the same here, because the source is at 290 K, the temperature the noise figure is defined at.' : dec(Math.abs(lk.nfShortcutErrorDb), 2) + ' dB ' + (lk.nfShortcutErrorDb > 0 ? 'too optimistic' : 'too pessimistic') + ', because it assumes a 290 K source.'), tp !== T0 && React.createElement("div", null, "Feeder at ", dec(tp, 0), " K adds T_p(L\u22121) = ", dec(tp * (Lf - 1), 1), " K, so its noise figure is ", dec(lk.stages[0].NF, 2), " dB, not its loss (", dec(s.feed, 1), " dB)."));
}
function CapNote(_ref3) {
  var lk = _ref3.lk,
    s = _ref3.s;
  if (!(lk.Nsys > 0)) return null;
  var N0 = lk.Nsys / s.B;
  return React.createElement("div", {
    'data-added': 'capacity-note',
    className: "d text-[12px] leading-snug mt-1"
  }, "Held fixed along the curve: received signal power S = ", fmtW(lk.Sw), " and noise density N\u2080 = k(T + T_e) = ", N0.toExponential(2), " W/Hz; the noise power N = N\u2080B grows with B. Limit as B \u2192 \u221E: S/(N\u2080 ln 2) = ", fmtBps(lk.Sw / (N0 * Math.LN2)), ". This is a theoretical limit for ideal coding in Gaussian noise, not a data rate this link will deliver.");
}
