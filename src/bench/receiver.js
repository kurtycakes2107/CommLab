// Module 2: superheterodyne control deck
// Recovered from CommsLab v34 (main script lines 1386-1817).
import * as React from 'react';
import { Icon, Knob, Readout, Slider, useCanvasLoop } from '../ui/primitives.js';
import { BANDS, loRange } from '../core/bench-model.js';
import { clamp, dec, fmtF } from '../core/units.js';
import { useEffect, useRef } from '../core/react-hooks.js';
import { _slicedToArray } from '../core/helpers.js';

// AudioContext.close() returns a promise that rejects when the context is already closed, which a try/catch cannot see
// (v34 closed it twice when the speaker was switched off: once in the effect clean-up, once in the `!on` branch).
function closeAudio(ctx) {
  if (ctx && ctx.state !== 'closed') ctx.close().catch(function () {});
}
export function useSpeaker(on, ref) {
  var au = useRef(null);
  useEffect(function () {
    if (!on) {
      if (au.current) {
        closeAudio(au.current.ctx);
        au.current = null;
      }
      return;
    }
    try {
      var ctx = new (window.AudioContext || window.webkitAudioContext)();
      var osc = ctx.createOscillator(),
        og = ctx.createGain(),
        ng = ctx.createGain(),
        mg = ctx.createGain();
      var buf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate),
        d = buf.getChannelData(0);
      for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      var ns = ctx.createBufferSource();
      ns.buffer = buf;
      ns.loop = true;
      osc.connect(og);
      ns.connect(ng);
      og.connect(mg);
      ng.connect(mg);
      mg.connect(ctx.destination);
      osc.start();
      ns.start();
      au.current = {
        ctx: ctx
      };
      var id = setInterval(function () {
        var _ref$current = ref.current,
          tone = _ref$current.tone,
          sig = _ref$current.sig,
          noise = _ref$current.noise;
        osc.frequency.value = clamp(tone, 120, 3000);
        og.gain.value = sig;
        ng.gain.value = noise;
      }, 120);
      au.current.id = id;
      return function () {
        clearInterval(id);
        closeAudio(ctx);
      };
    } catch (e) {}
  }, [on]);
}
export function DialStrip(_ref15) {
  var s = _ref15.s,
    rx = _ref15.rx;
  var cv = useCanvasLoop(function (g, w, h) {
    var _loRange = loRange(s.band),
      _loRange2 = _slicedToArray(_loRange, 2),
      lo = _loRange2[0],
      hi = _loRange2[1],
      X = function X(f) {
        return 8 + (f - lo) / (hi - lo) * (w - 16);
      };
    g.clearRect(0, 0, w, h);
    g.fillStyle = '#0c0f12';
    g.fillRect(0, 0, w, h);
    var span = hi - lo,
      raw = span / 8,
      pw = Math.pow(10, Math.floor(Math.log10(raw))),
      st = [1, 2, 5, 10].map(function (m) {
        return m * pw;
      }).find(function (v) {
        return v >= raw;
      }) || pw;
    g.font = '10px JetBrains Mono, monospace';
    g.textAlign = 'center';
    for (var f = Math.ceil(lo / st) * st; f <= hi; f += st) {
      g.strokeStyle = '#3a434d';
      g.beginPath();
      g.moveTo(X(f), 30);
      g.lineTo(X(f), h - 4);
      g.stroke();
      g.fillStyle = '#8b96a2';
      g.fillText(+f.toPrecision(4), X(f), h - 8 - 0);
    }
    g.fillStyle = 'rgba(61,220,132,.10)';
    g.fillRect(X(rx.B.min), 30, X(rx.B.max) - X(rx.B.min), h - 48);
    var mark = function mark(f, col, txt, y) {
      if (f < lo || f > hi) return;
      g.strokeStyle = col;
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(X(f), y);
      g.lineTo(X(f), h - 18);
      g.stroke();
      g.lineWidth = 1;
      g.fillStyle = col;
      g.textAlign = X(f) > w - 50 ? 'right' : 'left';
      g.fillText(txt, X(f) + (X(f) > w - 50 ? -4 : 4), y + 8);
    };
    mark(s.fc, '#3ddc84', 'f_RF', 14);
    mark(s.fLO, '#ffb020', 'f_LO', 14);
    mark(rx.fImg, '#ff5d5d', 'f_img', 26);
    g.textAlign = 'left';
    g.fillStyle = '#8b96a2';
    g.fillText('MHz', 4, 10);
  }, 15);
  return React.createElement("canvas", {
    ref: cv,
    style: {
      height: 96
    },
    className: "inset",
    "aria-label": "Tuning dial scale showing RF, LO and image frequency"
  });
}
export function PreselectorChart(_ref16) {
  var s = _ref16.s,
    rx = _ref16.rx;
  var cv = useCanvasLoop(function (g, w, h) {
    g.clearRect(0, 0, w, h);
    g.fillStyle = '#0c0f12';
    g.fillRect(0, 0, w, h);
    var d = Math.max(Math.abs(rx.fImg - s.fc), s.fc * 0.06),
      f0 = Math.max(s.fc * 0.05, s.fc - 2.2 * d),
      f1 = s.fc + 2.2 * d;
    var X = function X(f) {
        return 34 + (f - f0) / (f1 - f0) * (w - 44);
      },
      Y = function Y(db) {
        return 8 + -db / 60 * (h - 34);
      };
    g.font = '10px JetBrains Mono, monospace';
    g.fillStyle = '#8b96a2';
    g.strokeStyle = '#232a31';
    for (var db = 0; db >= -60; db -= 10) {
      g.beginPath();
      g.moveTo(34, Y(db));
      g.lineTo(w - 8, Y(db));
      g.stroke();
      g.textAlign = 'right';
      g.fillText(db, 30, Y(db) + 3);
    }
    var resp = function resp(f) {
      var r = f / s.fc - s.fc / f;
      return -10 * Math.log10(1 + s.Q * s.Q * r * r);
    };
    g.strokeStyle = '#38d0e8';
    g.lineWidth = 2;
    g.beginPath();
    for (var i = 0; i <= 200; i++) {
      var f = f0 + (f1 - f0) * i / 200,
        y = Y(Math.max(-60, resp(f)));
      i ? g.lineTo(X(f), y) : g.moveTo(X(f), y);
    }
    g.stroke();
    g.lineWidth = 1;
    var vl = function vl(f, col, t) {
      g.strokeStyle = col;
      g.setLineDash([4, 4]);
      g.beginPath();
      g.moveTo(X(f), 8);
      g.lineTo(X(f), h - 22);
      g.stroke();
      g.setLineDash([]);
      g.fillStyle = col;
      g.textAlign = 'center';
      g.fillText(t, clamp(X(f), 30, w - 30), h - 8);
    };
    vl(s.fc, '#3ddc84', 'f_RF');
    if (rx.fImg > f0 && rx.fImg < f1) {
      vl(rx.fImg, '#ff5d5d', 'f_img');
      var _y = Y(Math.max(-60, resp(rx.fImg)));
      g.fillStyle = '#ff5d5d';
      g.beginPath();
      g.arc(X(rx.fImg), _y, 4, 0, 7);
      g.fill();
      g.textAlign = X(rx.fImg) > w / 2 ? 'right' : 'left';
      g.fillText("\u2212".concat(dec(rx.irrDb, 1), " dB"), X(rx.fImg) + (X(rx.fImg) > w / 2 ? -8 : 8), _y - 6);
    }
    g.fillStyle = '#8b96a2';
    g.textAlign = 'left';
    g.fillText('Preselector response (dB)', 38, h - 8 - 0 > 0 ? 18 : 18);
  }, 15);
  return React.createElement("canvas", {
    ref: cv,
    style: {
      height: 190
    },
    className: "inset",
    "aria-label": "Preselector frequency response with image frequency marked"
  });
}
export function Receiver(_ref17) {
  var s = _ref17.s,
    set = _ref17.set,
    setBand = _ref17.setBand,
    rx = _ref17.rx,
    lk = _ref17.lk,
    sound = _ref17.sound,
    setSound = _ref17.setSound;
  var B = rx.B,
    _loRange3 = loRange(s.band),
    _loRange4 = _slicedToArray(_loRange3, 2),
    lo = _loRange4[0],
    hi = _loRange4[1];
  var lvl = lk.Sant + s.rfGain - rx.ifAtt;
  var sm = clamp((lvl + 120) / 100, 0, 1);
  var du = rx.irrDb - s.imgRel;
  var out = clamp(sm * s.vol / 100, 0, 1);
  var setFc = function setFc(v) {
    return set(function (p) {
      return {
        fc: v,
        fLO: p.track ? +(v + BANDS[p.band].IF).toPrecision(8) : p.fLO
      };
    });
  };
  return React.createElement("div", {
    className: "p-4 grid gap-5"
  }, React.createElement("div", {
    className: "flex flex-wrap items-center gap-2"
  }, React.createElement("span", {
    className: "lab mr-1"
  }, "Band"), Object.keys(BANDS).map(function (b) {
    return React.createElement("button", {
      key: b,
      className: "btn ".concat(s.band === b ? 'on' : ''),
      onClick: function onClick() {
        return setBand(b);
      }
    }, BANDS[b].label);
  }), React.createElement("span", {
    className: "w-3"
  }), React.createElement("button", {
    className: "btn ".concat(s.track ? 'on am' : ''),
    onClick: function onClick() {
      return set(function (p) {
        return {
          track: !p.track,
          fLO: !p.track ? +(p.fc + BANDS[p.band].IF).toPrecision(8) : p.fLO
        };
      });
    }
  }, "LO tracking ", s.track ? 'ON' : 'OFF'), React.createElement("button", {
    className: "btn ".concat(sound ? 'on cy' : ''),
    onClick: function onClick() {
      return setSound(!sound);
    }
  }, React.createElement("span", {
    className: "inline-flex items-center gap-1"
  }, React.createElement(Icon, {
    name: "Volume2",
    size: 13
  }), " Speaker ", sound ? 'ON' : 'OFF'))), React.createElement(DialStrip, {
    s: s,
    rx: rx
  }), React.createElement("div", {
    className: "flex flex-wrap justify-center gap-x-8 gap-y-4"
  }, React.createElement(Knob, {
    label: "RF carrier f_c",
    value: s.fc,
    min: B.min,
    max: B.max,
    step: B.step,
    onChange: setFc,
    display: fmtF(s.fc),
    color: "var(--green)",
    sub: "Tomasi f_RF"
  }), React.createElement(Knob, {
    label: "Local osc f_LO",
    value: s.fLO,
    min: lo,
    max: hi,
    step: B.step,
    onChange: function onChange(v) {
      return set({
        fLO: v,
        track: false
      });
    },
    display: fmtF(s.fLO),
    color: "var(--amber)",
    sub: s.track ? 'tracking f_RF + f_IF' : 'manual: drag to find IF'
  }), React.createElement(Knob, {
    label: "Volume",
    value: s.vol,
    min: 0,
    max: 100,
    step: 1,
    onChange: function onChange(v) {
      return set({
        vol: v
      });
    },
    display: s.vol + '%',
    color: "var(--cyan)"
  }), React.createElement(Knob, {
    label: "RF gain",
    value: s.rfGain,
    min: 0,
    max: 60,
    step: 1,
    onChange: function onChange(v) {
      return set({
        rfGain: v
      });
    },
    display: s.rfGain + ' dB',
    color: "var(--cyan)"
  })), React.createElement("div", {
    className: "grid gap-3 grid-cols-2 md:grid-cols-4"
  }, React.createElement(Readout, {
    label: "IF  f_LO \u2212 f_RF",
    value: fmtF(rx.fIF),
    color: rx.ifOk ? 'g' : 'r',
    hint: "f_IF = |f_LO \u2212 f_RF|",
    big: true
  }), React.createElement(Readout, {
    label: "Image  f_img",
    value: fmtF(rx.fImg),
    color: "r",
    big: true,
    hint: "f_img = f_RF + 2 f_IF (high-side)"
  }), React.createElement(Readout, {
    label: "IRR",
    value: dec(rx.irrDb, 1),
    unit: "dB",
    color: "a",
    big: true,
    hint: "IFRR = sqrt(1+Q\xB2\u03C1\xB2)"
  }), React.createElement(Readout, {
    label: "\u03C1 = f_img/f_RF \u2212 f_RF/f_img",
    value: dec(rx.rho, 3),
    color: "c"
  }), React.createElement(Readout, {
    label: "IF mismatch",
    value: (rx.dIF >= 0 ? '+' : '') + fmtF(rx.dIF),
    color: rx.ifOk ? 'g' : 'r'
  }), React.createElement(Readout, {
    label: "IF filter loss",
    value: dec(rx.ifAtt, 1),
    unit: "dB",
    color: rx.ifOk ? 'g' : 'r'
  }), React.createElement(Readout, {
    label: "Desired / image",
    value: dec(du, 1),
    unit: "dB",
    color: du > 20 ? 'g' : du > 0 ? 'a' : 'r',
    hint: "IRR minus image level above desired"
  }), React.createElement(Readout, {
    label: "Injection",
    value: rx.high ? 'High-side' : 'Low-side',
    color: "c"
  })), React.createElement("div", {
    className: "grid gap-4 md:grid-cols-2"
  }, React.createElement("div", {
    className: "grid gap-3"
  }, React.createElement(Slider, {
    id: "q",
    label: "Preselector Q",
    value: s.Q,
    min: 5,
    max: 300,
    step: 1,
    onChange: function onChange(v) {
      return set({
        Q: v
      });
    },
    tone: "amb"
  }), React.createElement(Slider, {
    id: "imgrel",
    label: "Image station level over desired",
    value: s.imgRel,
    min: -20,
    max: 60,
    step: 1,
    onChange: function onChange(v) {
      return set({
        imgRel: v
      });
    },
    unit: "dB",
    tone: "amb"
  }), React.createElement("div", {
    className: "grid gap-1"
  }, React.createElement("div", {
    className: "flex justify-between"
  }, React.createElement("span", {
    className: "lab"
  }, "Signal at detector"), React.createElement("span", {
    className: "mono text-[12px] c"
  }, dec(lvl, 1), " dBm")), React.createElement("div", {
    className: "inset h-4 relative overflow-hidden"
  }, React.createElement("div", {
    style: {
      width: sm * 100 + '%',
      height: '100%',
      background: "linear-gradient(90deg,var(--green),var(--amber) 80%,var(--red))"
    }
  })), React.createElement("div", {
    className: "flex justify-between"
  }, React.createElement("span", {
    className: "lab"
  }, "Audio output level"), React.createElement("span", {
    className: "mono text-[12px] c"
  }, dec(out * 100, 0), "%")), React.createElement("div", {
    className: "inset h-4 overflow-hidden"
  }, React.createElement("div", {
    style: {
      width: out * 100 + '%',
      height: '100%',
      background: 'var(--cyan)'
    }
  }))), React.createElement("div", {
    className: "text-[12.5px] leading-relaxed",
    role: "status"
  }, !rx.ifOk ? React.createElement("span", {
    className: "r"
  }, "Mistuned: the mixer output is ", fmtF(Math.abs(rx.dIF)), " from the ", fmtF(B.IF), " IF filter, so the station is attenuated. Adjust f_LO until f_IF = ", fmtF(B.IF), ", or turn LO tracking on.") : du <= 0 ? React.createElement("span", {
    className: "r"
  }, "Image station is stronger than the desired one at IF. Raise Q or choose a higher IF.") : du < 20 ? React.createElement("span", {
    className: "a"
  }, "Image interference audible (desired/image ", dec(du, 1), " dB). Raise preselector Q.") : React.createElement("span", {
    className: "g"
  }, "Properly tuned. Image rejection is adequate."))), React.createElement(PreselectorChart, {
    s: s,
    rx: rx
  })));
}
