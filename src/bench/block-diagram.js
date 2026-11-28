// Module 1: block-diagram engine
// Recovered from CommsLab v34 (main script lines 1052-1385).
import * as React from 'react';
import { Mx } from '../ui/math-layout.js';
import { Icon, M } from '../ui/primitives.js';
import { DIG } from '../core/bench-model.js';
import { dec, fmtF, fmtW, fromDB, toDB } from '../core/units.js';
import { _slicedToArray } from '../core/helpers.js';

export function buildBlocks(c) {
  var s = c.s,
    rx = c.rx,
    am = c.am,
    fm = c.fm,
    mode = c.mode,
    lk = c.lk;
  var modName = mode === 'AM' ? 'AM Modulator' : mode === 'FM' ? 'FM Modulator' : 'Digital Modulator';
  var fmk = mode === 'AM' ? s.amFm : s.fmFm;
  var B = {
    src: {
      name: 'Source',
      icon: 'Mic',
      row: 'tx',
      live: [['Baseband', mode === 'AM' ? "f_{m} = ".concat(dec(s.amFm, 2), " kHz") : mode === 'FM' ? "f_{m} = ".concat(dec(s.fmFm, 2), " kHz") : "f_{b} = ".concat(s.fb, " kb/s")]],
      inp: 'Voice / music / data (information signal)',
      out: 'Baseband v_{m}(t) = V_{m} sin(2π f_{m} t)',
      eq: ['v_{m}(t) = V_{m} sin(2π f_{m} t)', 'Voice band ≈ 300 Hz – 3 kHz; broadcast audio to 15 kHz'],
      def: 'The information source and transducer. It produces the low-frequency baseband signal that must be shifted to a frequency that can radiate efficiently. Antenna size scales with wavelength, so baseband cannot be sent directly.',
      ref: 'Tomasi Ch.1 (Intro); Frenzel Ch.1 (Communication systems)'
    },
    mod: {
      name: modName,
      icon: 'Waves',
      row: 'tx',
      live: [mode === 'AM' ? ['Index', "m = V_{m}/V_{c} = ".concat(dec(am.m, 3))] : mode === 'FM' ? ['Index', "m = \u0394f/f_{m} = ".concat(dec(fm.m, 2))] : ['Scheme', "".concat(s.dig, ", ").concat(DIG[s.dig].k, " bit/symbol")]],
      inp: 'Baseband v_{m}(t) + carrier V_{c} sin(2π f_{c} t)',
      out: mode === 'AM' ? 'Carrier plus two sidebands' : mode === 'FM' ? 'Constant-envelope carrier with deviation' : 'Symbol-mapped carrier (phase/amplitude states)',
      eq: mode === 'AM' ? ['v_{AM}(t) = [V_{c} + V_{m} sin(2π f_{m} t)] sin(2π f_{c} t)', 'm = V_{m}/V_{c}      BW = 2 f_{m}', 'P_{t} = P_{c}(1 + m^{2}/2)'] : mode === 'FM' ? ['v_{FM}(t) = V_{c} sin[2π f_{c} t + m sin(2π f_{m} t)]', 'm = Δf / f_{m}', 'v = V_{c} Σ J_{n}(m) sin[2π(f_{c} + n f_{m})t]'] : ['v(t) = I(t) cos(2π f_{c} t) − Q(t) sin(2π f_{c} t)', 'M = 2^{k}, symbol rate = f_{b}/k', 'BER(BPSK) = Q(√(2E_{b}/N_{0}))'],
      def: mode === 'AM' ? 'The AM modulator varies carrier amplitude in proportion to the modulating signal. The envelope follows the baseband signal as long as m ≤ 1. Above m = 1 the envelope would need to go negative, so the carrier is cut off and distortion appears.' : mode === 'FM' ? 'The FM modulator varies carrier frequency in proportion to the modulating voltage; amplitude stays constant. The modulation index m = Δf/f_{m} sets how many significant sideband pairs exist, given by Bessel functions J_{n}(m).' : 'The digital modulator maps groups of bits to discrete carrier states (phase, or phase and amplitude). Each state is one point of the constellation; M states carry log_{2}M bits per symbol.',
      ref: mode === 'AM' ? 'Tomasi Ch.3 (AM transmission); Frenzel Ch.3–4' : mode === 'FM' ? 'Tomasi Ch.7 (Angle modulation); Frenzel Ch.5–6' : 'Tomasi Ch.13 (Digital communications); Frenzel Ch.7'
    },
    up: {
      name: 'Up-Converter',
      icon: 'ArrowUpRight',
      row: 'tx',
      live: [['LO (Tx)', "".concat(fmtF(s.fc - rx.B.IF))], ['Output', "f_{RF} = ".concat(fmtF(s.fc))]],
      inp: 'Modulated carrier at f_{IF} + Tx local oscillator',
      out: 'Sum and difference products; filter keeps f_{RF} = f_{LO} + f_{IF}',
      eq: ['f_{RF} = f_{LO} ± f_{IF}', 'Mixer output = f_{1}, f_{2}, f_{1}+f_{2}, f_{1}−f_{2}'],
      def: 'A frequency translator. Modulating at a low, stable intermediate frequency and then heterodyning to the final carrier gives better selectivity and frequency stability than modulating directly at RF. The sidebands move with the carrier unchanged.',
      ref: 'Tomasi Ch.2 (Mixing); Frenzel Ch.8 (Radio transmitters)'
    },
    pa: {
      name: 'Power Amp',
      icon: 'Zap',
      row: 'tx',
      live: [['Output', "P_{s} = ".concat(dec(s.Ps, 1), " dBm (").concat(fmtW(fromDB(s.Ps) * 1e-3), ")")]],
      inp: 'Low-level RF at f_{RF}',
      out: 'High-power RF drive for the antenna',
      eq: ['G_{p}(dB) = 10 log(P_{out}/P_{in})', 'η = P_{out}/P_{dc}'],
      def: 'Raises RF power to the level needed for the link. Linear (class A/AB/B) amplifiers preserve AM envelopes; class C is efficient but only suited to constant-envelope or tuned-load use, such as FM.',
      ref: 'Frenzel Ch.8; Tomasi Ch.3 (AM transmitters)'
    },
    ant: {
      name: 'Antenna',
      icon: 'Radio',
      row: 'tx',
      live: [['Path loss', "".concat(dec(lk.fspl, 1), " dB @ ").concat(s.dist, " km")], ['Gain G_t / G_r', "".concat(s.Gt, " / ").concat(s.Gr, " dBi")]],
      inp: 'RF power from the line',
      out: 'Radiated electromagnetic wave',
      eq: ['FSPL(dB) = 32.44 + 20 log d(km) + 20 log f(MHz)', 'P_{r} = P_{t} + G_{t} + G_{r} − FSPL'],
      def: 'Converts guided RF power into a radiated wave and back. Free-space path loss grows with distance and frequency; antenna gain recovers part of it.',
      ref: 'Tomasi Ch.11 (Antennas); Frenzel Ch.14'
    },
    rf: {
      name: 'RF Amp / Preselector',
      icon: 'Filter',
      row: 'rx',
      live: [['Preselector Q', "".concat(s.Q)], ['IRR', "".concat(dec(rx.irrDb, 1), " dB")]],
      inp: 'Antenna signals across the band',
      out: 'Band-limited, amplified f_{RF}; rejects f_{img}',
      eq: ['IFRR = √(1 + Q²ρ²)', 'ρ = f_{img}/f_{RF} − f_{RF}/f_{img}', 'IFRR(dB) = 20 log IFRR'],
      def: 'A tuned amplifier ahead of the mixer. It sets sensitivity and noise figure, and its selectivity is the only defence against the image frequency, because once an image reaches IF it cannot be filtered out.',
      ref: 'Tomasi Ch.4 (AM receivers, image frequency, IFRR); Frenzel Ch.9'
    },
    mix: {
      name: 'Mixer',
      icon: 'X',
      row: 'rx',
      live: [['f_{RF}', fmtF(s.fc)], ['f_{LO}', fmtF(s.fLO)], ['f_{IF}', fmtF(rx.fIF)], ['f_{img}', fmtF(rx.fImg)], ['Sum f_{LO}+f_{RF}', fmtF(s.fLO + s.fc)]],
      inp: 'f_{RF} from preselector and f_{LO} from local oscillator',
      out: 'f_{LO}−f_{RF} (IF), f_{LO}+f_{RF}, and the two inputs',
      eq: ['v_{o} = a·v_{RF}·v_{LO} (non-linear product)', 'cos A · cos B = ½[cos(A−B) + cos(A+B)]', 'f_{IF} = |f_{LO} − f_{RF}|,   f_{img} = 2 f_{LO} − f_{RF}'],
      def: 'A non-linear or multiplying device whose output contains the sum and difference of its input frequencies. In a superheterodyne receiver the difference product is kept as the fixed IF, so all later filtering and gain work at one frequency.',
      ref: 'Tomasi Ch.2 (Mixing), Ch.4; Frenzel Ch.9 (Superheterodyne receiver)'
    },
    lo: {
      name: 'Local Oscillator',
      icon: 'Activity',
      row: 'rx',
      live: [['f_{LO}', fmtF(s.fLO)], ['Injection', rx.high ? 'High-side (f_{LO} > f_{RF})' : 'Low-side (f_{LO} < f_{RF})'], ['Tracking', s.track ? 'Locked to f_{RF} + f_{IF}' : 'Manual']],
      inp: 'Tuning control (dial, varactor or synthesizer reference)',
      out: 'Stable sinusoid V_{LO} sin(2π f_{LO} t)',
      eq: ['f_{LO} = f_{RF} + f_{IF}   (high-side)', 'Tracking range ratio = (f_{max}+f_{IF})/(f_{min}+f_{IF})'],
      def: 'Generates the tuned reference that is heterodyned with the incoming signal. It must follow the RF dial so that the difference stays at the IF (tracking). Frequency stability of this oscillator limits receiver accuracy; PLL synthesizers are used for that reason.',
      ref: 'Tomasi Ch.2 (Oscillators) and Ch.5 (PLL); Frenzel Ch.9'
    },
    "if": {
      name: 'IF Amp / Filter',
      icon: 'SlidersHorizontal',
      row: 'rx',
      live: [['Nominal IF', fmtF(rx.B.IF)], ['Filter BW', fmtF(rx.B.ifBw)], ['Mistune loss', "".concat(dec(rx.ifAtt, 1), " dB")]],
      inp: 'f_{IF} from mixer',
      out: 'Amplified signal bandlimited to the IF passband',
      eq: ['Gain: G(dB) = 20 log(V_{out}/V_{in})', 'Selectivity = B_{−60dB} / B_{−3dB}'],
      def: 'Fixed-frequency, high-gain amplifier with the main selectivity filter. Most receiver gain and adjacent-channel rejection live here. A higher IF pushes the image farther away (better IFRR) but makes stable gain harder to build.',
      ref: 'Tomasi Ch.4; Frenzel Ch.9'
    },
    env: {
      name: 'Envelope Detector',
      icon: 'TrendingUp',
      row: 'rx',
      live: [['RC range', "".concat(dec(1e-3 / rx.B.IF, 4), " \u2013 ").concat(dec(1 / s.amFm, 2), " ms")], ['Recovers', "m = ".concat(dec(am.m, 2))]],
      inp: 'AM signal at IF',
      out: 'Baseband envelope (v_{m}) plus DC for AGC',
      eq: ['v_{out}(t) ≈ envelope = V_{c}[1 + m sin(2π f_{m} t)]', '1/f_{IF} ≪ RC ≪ 1/f_{m}', 'Fails when m > 1 (envelope distortion)'],
      def: 'A diode rectifier followed by an RC filter that follows the peaks of the carrier. The RC constant must be long enough to smooth carrier cycles but short enough to track the highest modulating frequency. Overmodulation makes the envelope differ from the message.',
      ref: 'Tomasi Ch.4 (AM demodulator circuits); Frenzel Ch.4 (AM demodulators)'
    },
    lim: {
      name: 'Limiter',
      icon: 'Scissors',
      row: 'rx',
      live: [['Clips at', '±V_{lim}'], ['Removes', 'amplitude noise']],
      inp: 'FM signal at IF with amplitude noise',
      out: 'Constant-amplitude FM',
      eq: ['v_{out} = V_{lim}·sgn(v_{in}) (hard limiting)', 'Noise AM removed; FM capture effect'],
      def: 'A saturating stage that clips the amplitude of the IF signal. Because the FM information is in the frequency, clipping removes noise and fading amplitude variations without removing the message. This is the source of FM noise immunity.',
      ref: 'Tomasi Ch.8 (Angle modulation receivers); Frenzel Ch.6'
    },
    disc: {
      name: 'Discriminator',
      icon: 'GitBranch',
      row: 'rx',
      live: [['Sensitivity', "k = V/\u0394f"], ['Peak Δf', "".concat(s.df, " kHz")]],
      inp: 'Constant-amplitude FM at f_{IF}',
      out: 'Voltage proportional to instantaneous frequency deviation',
      eq: ['v_{out} = k_{d} (f_{i} − f_{IF})', 'Foster-Seeley, ratio detector, quadrature, or PLL'],
      def: 'An FM demodulator: a frequency-to-voltage converter whose S-curve gives output proportional to deviation from the IF centre. A PLL used as an FM detector tracks the input frequency and its error voltage is the output.',
      ref: 'Tomasi Ch.8; Frenzel Ch.6'
    },
    cdm: {
      name: 'Coherent Demod + Decision',
      icon: 'Binary',
      row: 'rx',
      live: [['Carrier recovery', 'phase-locked'], ['Decision', 'nearest constellation point']],
      inp: 'Digitally modulated IF with noise',
      out: 'Recovered symbols and bits',
      eq: ['I = LPF{v·cos(2π f_{c} t)},  Q = LPF{−v·sin(2π f_{c} t)}', 'Decide: arg min |r − s_{i}|', 'BER ≈ f(E_{b}/N_{0})'],
      def: 'A product (I/Q) detector with a recovered carrier, followed by a threshold or minimum-distance decision. Noise moves received points off their ideal positions; errors occur when a point crosses a decision boundary.',
      ref: 'Tomasi Ch.13; Frenzel Ch.7'
    },
    af: {
      name: 'AF Amp / Speaker',
      icon: 'Volume2',
      row: 'rx',
      live: [['Volume', "".concat(s.vol, "%")], ['RF gain', "".concat(s.rfGain, " dB")]],
      inp: 'Recovered baseband',
      out: 'Audible output or data stream',
      eq: ['P_{audio} = V_{rms}²/R_{L}', 'AGC: gain ↓ as carrier level ↑'],
      def: 'Audio-frequency power amplification of the demodulated signal. In AM receivers the detector DC level also drives automatic gain control to hold output steady over varying carrier strength.',
      ref: 'Tomasi Ch.4 (AGC); Frenzel Ch.9'
    }
  };
  var det = mode === 'AM' ? ['env'] : mode === 'FM' ? ['lim', 'disc'] : ['cdm'];
  return {
    B: B,
    tx: ['src', 'mod', 'up', 'pa', 'ant'],
    rx: ['rf', 'mix', 'if'].concat(det, ['af'])
  };
}
export function BlockButton(_ref11) {
  var id = _ref11.id,
    b = _ref11.b,
    sel = _ref11.sel,
    onSel = _ref11.onSel,
    tone = _ref11.tone;
  return React.createElement("button", {
    "data-lr-pair": true,
    onClick: function onClick() {
      return onSel(id);
    },
    "aria-pressed": sel,
    className: "panel text-left px-3 py-2 flex flex-col gap-1 min-w-[124px] flex-1",
    style: {
      borderColor: sel ? 'var(--green)' : 'var(--line)',
      background: sel ? '#12261b' : 'var(--panel)',
      cursor: 'pointer',
      maxWidth: 190
    }
  }, React.createElement("span", {
    className: "flex items-center gap-2",
    style: {
      color: tone
    }
  }, React.createElement(Icon, {
    name: b.icon,
    size: 16
  }), React.createElement("span", {
    "data-lr-k": true,
    className: "text-[13px] font-semibold uppercase tracking-wider",
    style: {
      color: sel ? 'var(--green)' : 'var(--ink)'
    }
  }, b.name)), React.createElement("span", {
    "data-lr-v": true,
    className: "mono text-[11px] d break-words"
  }, React.createElement(M, {
    t: b.live[0][1]
  })));
}
export function Arrow() {
  return React.createElement("svg", {
    width: "26",
    height: "16",
    viewBox: "0 0 26 16",
    className: "shrink-0",
    "aria-hidden": "true"
  }, React.createElement("line", {
    x1: "1",
    y1: "8",
    x2: "19",
    y2: "8",
    stroke: "var(--cyan)",
    strokeWidth: "2",
    className: "pulse"
  }), React.createElement("polygon", {
    points: "19,3 25,8 19,13",
    fill: "var(--cyan)"
  }));
}
export function BlockDiagram(_ref12) {
  var c = _ref12.c,
    sel = _ref12.sel,
    setSel = _ref12.setSel;
  var _buildBlocks = buildBlocks(c),
    B = _buildBlocks.B,
    tx = _buildBlocks.tx,
    rx = _buildBlocks.rx;
  var cur = B[sel] || B.mix;
  var row = function row(ids, tone) {
    return React.createElement("div", {
      className: "flex flex-wrap items-center gap-y-2 gap-x-1"
    }, ids.map(function (id, i) {
      return React.createElement(React.Fragment, {
        key: id
      }, i > 0 && React.createElement(Arrow, null), React.createElement(BlockButton, {
        id: id,
        b: B[id],
        sel: id === sel,
        onSel: setSel,
        tone: tone
      }));
    }));
  };
  return React.createElement("div", {
    className: "p-4 grid gap-4 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]"
  }, React.createElement("div", {
    className: "grid gap-4 min-w-0"
  }, React.createElement("div", null, React.createElement("div", {
    className: "lab mb-2 a"
  }, "Transmitter"), row(tx, 'var(--amber)')), React.createElement("div", {
    className: "flex items-center gap-2 d text-[12px] mono"
  }, React.createElement(Icon, {
    name: "Radio",
    size: 14
  }), " channel: FSPL ", dec(c.lk.fspl, 1), " dB \xB7 N = kTB = ", dec(toDB(c.lk.Nin / 1e-3), 1), " dBm"), React.createElement("div", null, React.createElement("div", {
    className: "lab mb-2 c"
  }, "Receiver (", c.mode === 'AM' ? 'AM superheterodyne' : c.mode === 'FM' ? 'FM superheterodyne' : 'digital', ")"), row(rx, 'var(--cyan)')), React.createElement("div", {
    className: "d text-[12px]"
  }, "Local oscillator feeds the mixer: ", React.createElement("button", {
    className: "btn",
    onClick: function onClick() {
      return setSel('lo');
    }
  }, "Local Oscillator"), " Click any block for its function, equations and live values.")), React.createElement("div", {
    className: "inset p-4 min-w-0",
    "aria-live": "polite"
  }, React.createElement("div", {
    className: "flex items-center gap-2 g"
  }, React.createElement(Icon, {
    name: cur.icon,
    size: 18
  }), React.createElement("h3", {
    className: "m-0 text-[16px] font-semibold uppercase tracking-wider"
  }, cur.name)), React.createElement("p", {
    className: "mt-2 mb-3 leading-relaxed text-[13.5px]"
  }, React.createElement(M, {
    t: cur.def
  })), React.createElement("div", {
    className: "grid gap-2 text-[12.5px]"
  }, React.createElement("div", null, React.createElement("span", {
    className: "lab"
  }, "Input "), React.createElement(M, {
    t: cur.inp
  })), React.createElement("div", null, React.createElement("span", {
    className: "lab"
  }, "Output "), React.createElement(M, {
    t: cur.out
  }))), React.createElement("div", {
    className: "lab mt-3 mb-1 a"
  }, "Function"), React.createElement("div", {
    className: "grid gap-1 text-[13px] a"
  }, cur.eq.map(function (e, i) {
    return React.createElement("div", {
      key: i
    }, React.createElement(Mx, {
      t: e
    }));
  })), React.createElement("div", {
    className: "lab mt-3 mb-1 c"
  }, "Live values"), React.createElement("div", {
    className: "grid gap-1 text-[13px]"
  }, cur.live.map(function (_ref13, i) {
    var _ref14 = _slicedToArray(_ref13, 2),
      k = _ref14[0],
      v = _ref14[1];
    return React.createElement("div", {
      key: i,
      className: "flex justify-between gap-3"
    }, React.createElement("span", {
      className: "d"
    }, React.createElement(M, {
      t: k
    })), React.createElement("span", {
      className: "g text-right"
    }, React.createElement(M, {
      t: v
    })));
  })), React.createElement("div", {
    className: "d text-[11.5px] mt-3"
  }, "Reference: ", cur.ref)));
}
