// Module 4: link budget and noise lab
// Recovered from CommsLab v34 (main script lines 2667-2865).
import * as React from 'react';
import { CapChart } from './modulation-panel.js';
import { useBenchLog } from '../core/bench-log.js';
import { Icon, Readout, Slider } from '../ui/primitives.js';
import { dec, fmtBps, fmtF, fmtHz, fmtW, fromDB, toDB } from '../core/units.js';
import { useEffect, useRef } from '../core/react-hooks.js';
import { _defineProperty } from '../core/helpers.js';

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
  }, React.createElement("div", {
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
  }, "Path and receiver chain (f_c = ", fmtF(s.fc), ")"), React.createElement("div", {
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
  }), rowSl('feed', 'Feed loss', 'feed', 0, 10, 0.1, 'dB'), rowSl('gt', 'Tx antenna G_t', 'Gt', -5, 40, 0.5, 'dBi'), rowSl('gr', 'Rx antenna G_r', 'Gr', -5, 40, 0.5, 'dBi'), rowSl('lg', 'LNA gain', 'lnaG', 0, 40, 0.5, 'dB'), rowSl('ln', 'LNA NF', 'lnaNF', 0.3, 10, 0.1, 'dB'), rowSl('mg', 'Mixer gain', 'mixG', -15, 10, 0.5, 'dB'), rowSl('mn', 'Mixer NF', 'mixNF', 2, 20, 0.5, 'dB'), rowSl('ig', 'IF amp gain', 'ifG', 0, 60, 0.5, 'dB'), rowSl('in', 'IF amp NF', 'ifNF', 1, 15, 0.5, 'dB')), React.createElement("div", {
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
  }, "F = F\u2081 + (F\u2082\u22121)/G\u2081 + (F\u2083\u22121)/G\u2081G\u2082 + \u2026 \u2192 ", dec(fromDB(lk.NFdB), 3), " = ", dec(lk.NFdB, 2), " dB, T_e = ", dec(lk.Te, 0), " K")))), React.createElement("div", {
    className: "grid gap-3 content-start"
  }, React.createElement("div", {
    className: "lab c"
  }, "Shannon\u2013Hartley: C = B\xB7log\u2082(1 + S/N)"), React.createElement(CapChart, {
    s: s,
    lk: lk
  }), React.createElement("div", {
    className: "d text-[12px]"
  }, "Capacity rises with B only until noise power (\u221DB) cancels the gain. Signal at antenna terminals: ", dec(lk.Sant, 1), " dBm."))), React.createElement("div", null, React.createElement("div", {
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
  }))));
}
