// Tracks, lessons and the quiz-question pools
// Recovered from CommsLab v34 (main script lines 2866-3891).
import * as React from 'react';
import { DIG, berTheory } from '../core/bench-model.js';
import { clamp, dec, fmtBps, fmtF, fmtHz, fmtW, fromDB, toDB } from '../core/units.js';
import { _objectSpread, _slicedToArray, _toConsumableArray } from '../core/helpers.js';

export var rint = function rint(a) {
  return a[Math.floor(Math.random() * a.length)];
};
export function shuf(o) {
  var idx = [0, 1, 2, 3].sort(function () {
    return Math.random() - .5;
  });
  return _objectSpread(_objectSpread({}, o), {}, {
    choices: idx.map(function (i) {
      return o.choices[i];
    }),
    ans: idx.indexOf(o.ans)
  });
}
export function S(tier, topic, ref, go, q, correct, wrongs, sol) {
  return shuf({
    tier: tier,
    topic: topic,
    ref: ref,
    go: go,
    q: q,
    choices: [correct].concat(_toConsumableArray(wrongs)),
    ans: 0,
    sol: sol
  });
}
export function N(tier, topic, ref, go, q, c, wr, fmt, sol) {
  var set = [fmt(c)];
  wr.forEach(function (w) {
    var f = fmt(w);
    if (!set.includes(f)) set.push(f);
  });
  var k = 1.37;
  while (set.length < 4) {
    var f = fmt(c * k);
    if (!set.includes(f)) set.push(f);
    k *= 1.37;
  }
  return shuf({
    tier: tier,
    topic: topic,
    ref: ref,
    go: go,
    q: q,
    choices: set.slice(0, 4),
    ans: 0,
    sol: sol
  });
}
export var GENS = {
  E: [function () {
    var Vc = rint([4, 5, 8, 10]),
      p = rint([30, 40, 60, 75, 80, 90]),
      Vm = Vc * p / 100;
    return N('E', 'AM', 'pp. 40–42', 'm3', "An AM carrier has a peak amplitude of ".concat(Vc, " V and the modulating signal has a peak of ").concat(+Vm.toFixed(2), " V. What is the percent modulation?"), p, [p / 2, Math.min(999, 100 * Vc / Vm), 100 - p], function (x) {
      return +x.toFixed(1) + '%';
    }, "m = V_m/V_c = ".concat(+Vm.toFixed(2), "/").concat(Vc, " = ").concat(p / 100, ", so ").concat(p, "%."));
  }],
  A: [function () {
    var Pc = rint([100, 200, 400, 500, 1000]),
      m = rint([0.5, 0.6, 0.8, 1]),
      P = Pc * (1 + m * m / 2);
    return N('A', 'AM', 'pp. 40–42', 'm3', "A carrier of ".concat(Pc, " W is amplitude-modulated to m = ").concat(m, ". What is the total transmitted power?"), P, [Pc * (1 + m * m), Pc * (1 + m), Pc * (1 + m * m / 4)], function (x) {
      return +x.toFixed(1) + ' W';
    }, "P_t = P_c(1 + m\xB2/2) = ".concat(Pc, "(1 + ").concat(m, "\xB2/2) = ").concat(+P.toFixed(1), " W."));
  }, function () {
    var _rint = rint([[0.8, 0.455, 'AM'], [1.0, 0.455, 'AM'], [1.2, 0.455, 'AM'], [98.1, 10.7, 'FM'], [91.5, 10.7, 'FM']]),
      _rint2 = _slicedToArray(_rint, 3),
      fc = _rint2[0],
      IF = _rint2[1],
      u = _rint2[2],
      im = fc + 2 * IF;
    return N('A', 'Receivers', 'pp. 54–55', 'm2', "A superheterodyne receiver with high-side injection (IF = ".concat(fmtF(IF), ") is tuned to ").concat(fmtF(fc), ". What is the image frequency?"), im, [fc + IF, fc + 4 * IF, Math.abs(fc - 2 * IF)], function (x) {
      return fmtF(+x.toFixed(4));
    }, "f_img = f_RF + 2f_IF = ".concat(fmtF(fc), " + 2(").concat(fmtF(IF), ") = ").concat(fmtF(im), "."));
  }, function () {
    var df = rint([10, 25, 50, 75]),
      fm = rint([2.5, 5, 10, 15]),
      B = 2 * (df + fm);
    return N('A', 'FM', 'pp. 45–47', 'm3', "An FM signal has a peak deviation of ".concat(df, " kHz and a modulating frequency of ").concat(fm, " kHz. Using Carson's rule, what is the bandwidth?"), B, [2 * df, df + fm, 2 * fm], function (x) {
      return +x.toFixed(1) + ' kHz';
    }, "B = 2(\u0394f + f_m) = 2(".concat(df, " + ").concat(fm, ") = ").concat(B, " kHz. Modulation index m = ").concat(+(df / fm).toFixed(2), "."));
  }, function () {
    var B = rint([1e4, 1e5, 1e6, 1e7, 2e7]),
      n = -174 + 10 * Math.log10(B);
    return N('A', 'Noise', 'pp. 32–33', 'm4', "What is the thermal noise power at 290 K in a ".concat(fmtHz(B, 0), " bandwidth?"), n, [n - 30, n + 10, n + 3], function (x) {
      return +x.toFixed(1) + ' dBm';
    }, "N = kTB: \u2212174 dBm/Hz + 10 log(".concat(B, ") = ").concat(+n.toFixed(1), " dBm."));
  }, function () {
    var d = rint([1, 10, 50, 100]),
      f = rint([100, 900, 2400]),
      L = 32.44 + 20 * Math.log10(d) + 20 * Math.log10(f);
    return N('A', 'Propagation', 'pp. 58–59', 'm4', "Find the free-space path loss for ".concat(d, " km at ").concat(f, " MHz."), L, [L + 60, L - 20, L + 20], function (x) {
      return +x.toFixed(1) + ' dB';
    }, "FSPL = 32.44 + 20 log d(km) + 20 log f(MHz) = ".concat(+L.toFixed(1), " dB."));
  }, function () {
    var k = rint([[2, 'QPSK'], [3, '8-PSK'], [4, '16-QAM'], [6, '64-QAM']]),
      fb = rint([64, 128, 256, 1200]),
      b = fb / k[0];
    return N('A', 'Digital', 'pp. 96–106', 'm3', "".concat(/^(8|16)/.test(k[1]) && k[1][0] === '8' ? 'An' : 'A', " ").concat(k[1], " link carries ").concat(fb, " kb/s. What is the symbol (baud) rate?"), b, [fb * k[0], fb, fb / (k[0] + 1)], function (x) {
      return +x.toFixed(1) + ' kbaud';
    }, "Baud = f_b / log\u2082M = ".concat(fb, "/").concat(k[0], " = ").concat(+b.toFixed(1), " kbaud."));
  }],
  D: [function () {
    var G = rint([10, 15, 20]),
      N1 = rint([1, 2, 3]),
      N2 = rint([6, 8, 10]),
      F = fromDB(N1) + (fromDB(N2) - 1) / fromDB(G),
      v = toDB(F);
    return N('D', 'Noise', 'pp. 34–35', 'm4', "A ".concat(G, " dB LNA with NF = ").concat(N1, " dB feeds a mixer with NF = ").concat(N2, " dB. What is the cascaded noise figure?"), v, [N1 + N2, N2, (N1 + N2) / 2], function (x) {
      return +x.toFixed(2) + ' dB';
    }, "F = F\u2081 + (F\u2082\u22121)/G\u2081 = ".concat(+fromDB(N1).toFixed(3), " + (").concat(+fromDB(N2).toFixed(2), "\u22121)/").concat(fromDB(G), " = ").concat(+F.toFixed(3), " \u2192 ").concat(+v.toFixed(2), " dB."));
  }, function () {
    var B = rint([2700, 3000, 10000, 1e6]),
      s = rint([20, 30, 40]),
      C = B * Math.log2(1 + fromDB(s));
    return N('D', 'Information', 'p. 30', 'm4', "What is the Shannon capacity of a ".concat(fmtHz(B, 1), " channel with an SNR of ").concat(s, " dB?"), C, [B * Math.log2(1 + s), B * fromDB(s), B * Math.log10(1 + fromDB(s))], function (x) {
      return fmtBps(x);
    }, "SNR = ".concat(fromDB(s), "; C = B log\u2082(1+SNR) = ").concat(B, "\xB7log\u2082(").concat(1 + fromDB(s), ") = ").concat(fmtBps(C), "."));
  }, function () {
    var Q = rint([50, 100, 150]),
      fc = rint([0.8, 1.0, 1.2]),
      fi = fc + 0.91,
      rho = fi / fc - fc / fi,
      v = 10 * Math.log10(1 + Q * Q * rho * rho);
    return N('D', 'Receivers', 'p. 55', 'm2', "A preselector with Q = ".concat(Q, " is tuned to ").concat(fc, " MHz in a receiver with a 455 kHz IF (high-side). Find the image rejection ratio."), v, [v / 2, v + 6, v - 10], function (x) {
      return +x.toFixed(1) + ' dB';
    }, "f_img = ".concat(+fi.toFixed(3), " MHz; \u03C1 = f_img/f_RF \u2212 f_RF/f_img = ").concat(+rho.toFixed(3), "; IRR = 20 log\u221A(1+Q\xB2\u03C1\xB2) = ").concat(+v.toFixed(1), " dB."));
  }, function () {
    var nf = rint([1, 2, 3, 4, 6]),
      F = fromDB(nf),
      T = 290 * (F - 1);
    return N('D', 'Noise', 'p. 34', 'm4', "An amplifier has a noise figure of ".concat(nf, " dB. What is its equivalent noise temperature (T\u2080 = 290 K)?"), T, [290 * F, 290 * nf, 290 * (F - 1) / 2], function (x) {
      return +x.toFixed(0) + ' K';
    }, "F = ".concat(+F.toFixed(3), "; T_e = T\u2080(F \u2212 1) = ").concat(+T.toFixed(0), " K."));
  }]
};
export var STATIC = {
  E: [['AM', 'pp. 40–42', 'm3', 'What is the bandwidth of a conventional AM wave whose highest modulating frequency is 5 kHz?', '10 kHz', ['5 kHz', '2.5 kHz', '20 kHz'], 'BW = 2f_m = 10 kHz (carrier plus two sidebands).'], ['Receivers', 'p. 54', 'm2', 'What is the standard IF of AM broadcast receivers?', '455 kHz', ['10.7 MHz', '38.9 MHz', '4.5 MHz'], 'AM broadcast sets use 455 kHz; FM broadcast sets use 10.7 MHz.'], ['Receivers', 'p. 54', 'm2', 'What is the standard IF of FM broadcast receivers?', '10.7 MHz', ['455 kHz', '21.4 MHz', '1.6 MHz'], '10.7 MHz places the image 21.4 MHz away from the station.'], ['Noise', 'p. 32', 'm4', 'Noise caused by random thermal agitation of electrons in a conductor is called:', 'Johnson (thermal) noise', ['Shot noise', 'Flicker (1/f) noise', 'Transit-time noise'], 'Thermal noise power N = kTB, independent of the material.'], ['FM', 'pp. 45–47', 'm3', 'Which property stays constant in an FM wave?', 'Amplitude', ['Frequency', 'Phase', 'Bandwidth'], 'Only the instantaneous frequency varies; the envelope is constant, so limiters can remove amplitude noise.'], ['Noise', 'p. 34', 'm4', 'What reference temperature is used to define noise figure?', '290 K', ['0 K', '273 K', '300 K'], 'T₀ = 290 K.'], ['Digital', 'pp. 96–106', 'm3', 'How many bits does each symbol of 16-QAM carry?', '4', ['2', '8', '16'], 'log₂16 = 4.'], ['Propagation', 'pp. 61–66', 'm4', 'Which atmospheric region reflects HF skywaves back to Earth?', 'Ionosphere', ['Troposphere', 'Stratosphere', 'Mesosphere'], 'Ionised layers refract HF waves, enabling long-distance links.'], ['Lines', 'pp. 121–130', 'm4', 'What is the VSWR of a perfectly matched transmission line?', '1', ['0', '∞', '2'], 'Γ = 0, so VSWR = (1+0)/(1−0) = 1.'], ['Antennas', 'pp. 145–146', 'm4', 'What is the approximate radiation resistance of a half-wave dipole in free space?', '73 Ω', ['50 Ω', '377 Ω', '300 Ω'], 'A half-wave dipole is about 73 Ω; a folded dipole is about 292 Ω.']],
  A: [['FM', 'p. 48', 'm3', 'What is the purpose of pre-emphasis in FM broadcasting?', 'Boost high modulating frequencies before transmission to improve their SNR', ['Reduce transmitter power', 'Limit deviation to 25 kHz', 'Remove the carrier'], 'Noise rises with frequency in FM; boosting highs at the transmitter and cutting them at the receiver restores flat response with less noise.'], ['AM', 'pp. 42–44', 'm3', 'Which AM form puts all transmitted power into one information-bearing sideband?', 'SSB', ['DSBFC', 'DSBSC', 'VSB'], 'SSB suppresses the carrier and one sideband.'], ['Receivers', 'pp. 54–55', 'm2', 'Image-frequency rejection improves by:', 'Raising preselector Q and using a higher IF', ['Lowering the IF', 'Lowering the local oscillator level', 'Widening the IF filter'], 'The image is 2f_IF away, so a higher IF and sharper RF selectivity push it into the preselector skirt.'], ['FM', 'p. 93', 'm3', 'The FM capture effect means:', 'The stronger of two co-channel signals suppresses the weaker', ['Both signals are demodulated equally', 'The weaker signal wins', 'Noise is amplified'], 'Limiting favours the larger carrier.'], ['Digital', 'p. 9', 'm3', 'The minimum sampling rate to avoid aliasing a signal with highest frequency f_max is:', '2 f_max', ['f_max', 'f_max/2', '4 f_max'], 'Nyquist criterion: f_s ≥ 2f_max.'], ['Digital', 'pp. 101–106', 'm3', 'Which digital scheme carries 2 bits per symbol with constant envelope?', 'QPSK', ['BPSK', '8-PSK', '16-QAM'], 'Four phase states give log₂4 = 2 bits.'], ['Propagation', 'pp. 63–66', 'm4', 'The maximum usable frequency for a given path is:', 'Critical frequency × sec(angle of incidence)', ['Critical frequency × sin(angle)', 'Critical frequency ÷ 2', 'Critical frequency + IF'], 'MUF = f_c / cos θ.'], ['Noise', 'pp. 34–35', 'm4', 'In a cascade with high first-stage gain, the overall noise figure is dominated by:', 'The first stage', ['The last stage', 'The middle stage', 'All stages equally'], 'Friis: later stages are divided by the preceding gain.'], ['Lines', 'pp. 121–132', 'm4', 'A line has reflection coefficient |Γ| = 0.2. What is the VSWR?', '1.5', ['1.2', '0.8', '2.0'], 'VSWR = (1+0.2)/(1−0.2) = 1.5.'], ['AM', 'pp. 40–42', 'm3', 'What happens to the AM envelope when m > 1?', 'Carrier cutoff and distortion with extra sidebands', ['Bandwidth halves', 'The signal becomes FM', 'Nothing; efficiency increases'], 'The envelope would need negative amplitude; the clipped waveform adds harmonics of f_m (splatter).']],
  D: [['FM', 'p. 44', 'm3', 'The Armstrong method generates wideband FM by:', 'Phase modulating a crystal carrier, then multiplying frequency', ['Varying a crystal oscillator with a varactor', 'Mixing two AM signals', 'Clipping an AM wave'], 'It is an indirect method, giving crystal stability.'], ['FM', 'pp. 46–47', 'm3', 'At which modulation index does the FM carrier component J₀(m) first fall to zero?', 'm ≈ 2.4', ['m = 1', 'm = 0.5', 'm = 5.5'], 'J₀ has its first zero at 2.405.'], ['Noise', 'pp. 32–33', 'm4', 'Doubling the receiver bandwidth changes thermal noise power by:', '+3 dB', ['+6 dB', '+10 dB', 'No change'], 'N = kTB is linear in B; 10 log 2 = 3 dB.'], ['Digital', 'pp. 101–106', 'm3', 'For the same bit rate, QPSK needs what fraction of BPSK bandwidth?', 'One half', ['The same', 'Double', 'One quarter'], 'QPSK sends 2 bits per symbol, halving the symbol rate.'], ['Receivers', 'p. 55', 'm2', 'For a high-Q tuned circuit, image rejection ratio in dB is approximately:', '20 log(Qρ)', ['20 log(Q + ρ)', '10 log ρ', 'Q/ρ'], 'IRR = √(1+Q²ρ²) ≈ Qρ for Qρ ≫ 1.'], ['Digital', 'pp. 100–106', 'm3', 'Increasing the constellation order from 16-QAM to 64-QAM at the same symbol rate raises the bit rate by:', '50%', ['25%', '100%', '200%'], '4 to 6 bits per symbol is a factor of 1.5.']]
};
export var TIERS = {
  E: {
    name: 'Easy',
    pts: 1,
    t: 20
  },
  A: {
    name: 'Average',
    pts: 2,
    t: 45
  },
  D: {
    name: 'Difficult',
    pts: 3,
    t: 90
  }
};
export function buildRound(kind, n) {
  var mk = function mk(t) {
    return [].concat(_toConsumableArray(STATIC[t].map(function (s) {
      return S(t, s[0], s[1], s[2], s[3], s[4], s[5], s[6]);
    })), _toConsumableArray(GENS[t].map(function (g) {
      return g();
    })));
  };
  var pick = function pick(a, k) {
    return _toConsumableArray(a).sort(function () {
      return Math.random() - .5;
    }).slice(0, k);
  };
  if (kind === 'MIX') {
    var k = Math.max(1, Math.round(n * 0.3));
    return [].concat(_toConsumableArray(pick(mk('E'), k)), _toConsumableArray(pick(mk('A'), n - 2 * k)), _toConsumableArray(pick(mk('D'), k)));
  }
  return pick(mk(kind), n);
}
export var REF = [['Noise and cascades', 'pp. 32–35', 'm4', ['N = kTB;  −174 dBm/Hz at 290 K', 'F = (S/N)_{in}/(S/N)_{out};  NF = 10 log F', 'T_{e} = T_{0}(F − 1),  T_{0} = 290 K', 'F = F_{1} + (F_{2}−1)/G_{1} + (F_{3}−1)/G_{1}G_{2}']], ['Amplitude modulation', 'pp. 40–44', 'm3', ['m = V_{m}/V_{c};  BW = 2f_{m}', 'P_{t} = P_{c}(1 + m^{2}/2)', 'm > 1: carrier cutoff, distortion', 'SSB: all power in one sideband']], ['Angle modulation', 'pp. 45–48', 'm3', ['m_{f} = Δf/f_{m};  Carson BW = 2(Δf + f_{m})', 'Deviation ratio = Δf_{max}/f_{m(max)}', 'Bessel J_{n}(m) gives sideband amplitudes', 'Pre-emphasis, limiter, capture effect']], ['Receivers', 'pp. 54–55', 'm2', ['f_{IF} = |f_{LO} − f_{RF}|', 'f_{img} = f_{RF} + 2f_{IF}  (high-side)', 'IRR = 20 log√(1 + Q²ρ²),  ρ = f_{img}/f_{RF} − f_{RF}/f_{img}', 'AM IF 455 kHz; FM IF 10.7 MHz']], ['Propagation', 'pp. 58–66', 'm4', ['FSPL = 32.44 + 20 log d(km) + 20 log f(MHz)', 'MUF = f_{c} sec θ', 'Ground, sky and space waves; line of sight']], ['Information and digital', 'pp. 96–109', 'm3', ['C = B log_{2}(1 + S/N)', 'f_{s} ≥ 2f_{max} (Nyquist)', 'baud = f_{b}/log_{2}M', 'PSK, QAM, PCM and bit error rate']], ['Transmission lines', 'pp. 121–132', 'm4', ['Γ = (Z_{L}−Z_{0})/(Z_{L}+Z_{0})', 'VSWR = (1+|Γ|)/(1−|Γ|)', 'Smith chart for matching']], ['Antennas', 'pp. 145–168', 'm4', ['Half-wave dipole ≈ 73 Ω', 'Gain, directivity, ERP', 'Radiation pattern and beamwidth']]];
export var fixSub = function fixSub(t) {
  return String(t).replace(/([A-Za-z])_([A-Za-z0-9]+)/g, '$1_{$2}');
};
export function Sub(_ref28) {
  var t = _ref28.t;
  return React.createElement("span", null, fixSub(t).split(/(_\{[^}]*\})/g).map(function (p, i) {
    return p.startsWith('_{') ? React.createElement("sub", {
      key: i
    }, p.slice(2, -1)) : React.createElement(React.Fragment, {
      key: i
    }, p);
  }));
}
export var TRACKS = {
  P: {
    name: 'Principles of Communication',
    cat: 'Principles of Communication',
    color: 'var(--green)',
    bench: 'Block diagram · Receiver deck · Signals · Link lab'
  },
  M: {
    name: 'Modulation and Coding Techniques',
    cat: 'Modulation and Coding Techniques',
    color: 'var(--cyan)',
    bench: 'Signals (digital) · Link lab (Shannon)'
  },
  D: {
    name: 'Data Communication',
    cat: 'Data Communication',
    color: 'var(--amber)',
    bench: 'Lesson sandbox logs'
  },
  T: {
    name: 'Transmission Media and Antenna Systems',
    cat: 'Transmission Media and Antenna Systems',
    color: '#c792ea',
    bench: 'Link lab (path loss, budget)'
  }
};
export var LESSONS = [{
  id: 'P1',
  track: 'P',
  title: 'Block diagram of a communication system',
  len: 480,
  go: 'm1',
  notes: [[0, 'Every link has a source, transmitter, channel, receiver and destination. Noise is added in the channel.'], [90, 'Modulation shifts the baseband message to a carrier so antennas are practical and many users can share the spectrum.'], [200, 'Transmitter chain: baseband amp, modulator, up-converter, power amp, antenna.'], [320, 'Receiver chain: preselector, mixer with local oscillator, IF filter and amp, detector, AF amp.'], [420, 'A block diagram shows signal flow. The equations say what each block does to frequency, amplitude and noise.']],
  reading: 'Audio at 3 kHz has a wavelength of 100 km, so a quarter-wave antenna would be 25 km long. Modulating a carrier at a higher frequency makes antennas small and lets stations use different frequencies.',
  sandbox: function sandbox(c) {
    return ['> trace --chain tx', 'source        -> ' + (c.s.mode === 'AM' ? c.s.amFm + ' kHz tone' : c.s.mode === 'FM' ? c.s.fmFm + ' kHz tone' : c.s.fb + ' kb/s data'), 'modulator     -> ' + (c.s.mode === 'DIG' ? c.s.dig : c.s.mode) + ' at carrier ' + fmtF(c.s.fc), 'up-converter  -> Tx LO ' + fmtF(c.s.fc - c.rx.B.IF), 'power amp     -> ' + dec(c.s.Ps, 1) + ' dBm', '> trace --chain rx', 'mixer         -> IF ' + fmtF(c.rx.fIF), 'link          -> SNR ' + dec(c.lk.snrOut, 1) + ' dB'];
  }
}, {
  id: 'P2',
  track: 'P',
  title: 'AM: modulation index, sidebands, power',
  len: 600,
  go: 'm3',
  notes: [[0, 'v(t) = [Vc + Vm sin ωm t] sin ωc t. The envelope carries the message.'], [100, 'Modulation index m = Vm/Vc. Percent modulation = 100 m.'], [210, 'Each sideband sits at fc ± fm. Bandwidth = 2 fm.'], [330, 'Pt = Pc(1 + m²/2). At m = 1 only one third of the power is in the sidebands.'], [450, 'If m > 1 the envelope would go negative: carrier cutoff, distortion and splatter.'], [540, 'SSB and DSBSC drop the carrier and/or one sideband to save power and bandwidth.']],
  reading: 'Efficiency η = m²/(2+m²). At m = 1, η = 33%; at m = 0.5, η is only about 11%. This is why broadcasters compress audio to keep m high without exceeding 1.',
  sandbox: function sandbox(c) {
    var a = c.am;
    return ['> am --report', 'Vc = ' + c.s.Vc + ' V, Vm = ' + c.s.Vm + ' V', 'm  = ' + dec(a.m, 3) + (a.over ? '  OVERMODULATED' : ''), 'BW = ' + fmtHz(2 * c.s.amFm * 1000), 'Pt = ' + fmtW(a.Pt) + '  (Pc = ' + fmtW(a.Pc) + ')', 'efficiency = ' + dec(a.eff * 100, 1) + ' %'];
  }
}, {
  id: 'P3',
  track: 'P',
  title: 'FM: deviation, Carson\'s rule, Bessel sidebands',
  len: 600,
  go: 'm3',
  notes: [[0, 'FM varies instantaneous frequency; amplitude stays constant.'], [110, 'Modulation index m = Δf/fm. Deviation ratio uses maximum Δf and maximum fm.'], [230, 'Sideband amplitudes are Bessel functions Jn(m). Carrier J0 vanishes near m = 2.4.'], [350, 'Carson\'s rule: BW ≈ 2(Δf + fm).'], [470, 'Limiters strip amplitude noise; pre-emphasis boosts highs; the capture effect favours the stronger signal.']],
  reading: 'Broadcast FM allows Δf = 75 kHz and fm up to 15 kHz, so the deviation ratio is 5 and Carson bandwidth is 180 kHz, fitting a 200 kHz channel.',
  sandbox: function sandbox(c) {
    var f = c.fm;
    return ['> fm --report', 'df = ' + c.s.df + ' kHz, fm = ' + c.s.fmFm + ' kHz', 'm  = ' + dec(f.m, 2) + '  (' + f.cls + ')', 'Carson BW = ' + fmtHz(f.carson * 1000), 'significant pairs (|Jn|>1%) = ' + f.pairs, 'J0..J3 = ' + f.J.slice(0, 4).map(function (j) {
      return dec(j, 3);
    }).join(', ')];
  }
}, {
  id: 'P4',
  track: 'P',
  title: 'Superheterodyne receivers: IF, image frequency, IRR',
  len: 600,
  go: 'm2',
  notes: [[0, 'The mixer converts every station to one fixed IF, so selectivity and gain are built once.'], [110, 'fIF = |fLO − fRF|. High-side injection uses fLO = fRF + fIF.'], [230, 'The image is fimg = fRF + 2 fIF. It mixes to the same IF and cannot be removed afterwards.'], [360, 'IRR = √(1 + Q²ρ²), ρ = fimg/fRF − fRF/fimg.'], [480, 'A higher IF puts the image farther away; a higher preselector Q narrows the RF response.']],
  reading: 'Standard IFs are 455 kHz for AM broadcast and 10.7 MHz for FM broadcast. Trade-off: higher IF gives better image rejection but makes stable high-gain IF stages harder.',
  sandbox: function sandbox(c) {
    return ['> rx --tune', 'fRF  = ' + fmtF(c.s.fc), 'fLO  = ' + fmtF(c.s.fLO) + (c.rx.high ? ' (high-side)' : ' (low-side)'), 'fIF  = ' + fmtF(c.rx.fIF) + (c.rx.ifOk ? '  OK' : '  MISTUNED'), 'fimg = ' + fmtF(c.rx.fImg), 'IRR  = ' + dec(c.rx.irrDb, 1) + ' dB at Q = ' + c.s.Q];
  }
}, {
  id: 'P5',
  track: 'P',
  title: 'Noise: kTB, noise figure, Friis',
  len: 540,
  go: 'm4',
  notes: [[0, 'Thermal noise power N = kTB, or −174 dBm/Hz at 290 K.'], [110, 'Noise figure F = (S/N)in / (S/N)out. NF = 10 log F.'], [230, 'Equivalent noise temperature Te = T0 (F − 1).'], [340, 'Friis: F = F1 + (F2 − 1)/G1 + (F3 − 1)/(G1 G2).'], [450, 'A low-noise, high-gain first stage sets the whole receiver\'s sensitivity.']],
  reading: 'Doubling bandwidth adds 3 dB of noise. A 20 dB LNA with a 2 dB noise figure makes a 10 dB mixer noise figure almost irrelevant.',
  sandbox: function sandbox(c) {
    return ['> noise --budget', 'N = kTB = ' + dec(toDB(c.lk.Nin / 1e-3), 1) + ' dBm  (B = ' + fmtHz(c.s.B, 1) + ', T = ' + c.s.T + ' K)', 'cascade NF = ' + dec(c.lk.NFdB, 2) + ' dB, Te = ' + dec(c.lk.Te, 0) + ' K', 'SNR in  = ' + dec(c.lk.snrIn, 1) + ' dB', 'SNR out = ' + dec(c.lk.snrOut, 1) + ' dB'];
  }
}, {
  id: 'M1',
  track: 'M',
  title: 'Sampling and Nyquist',
  len: 420,
  go: null,
  notes: [[0, 'Sampling turns a continuous signal into a sequence of values.'], [90, 'Nyquist: sample at fs ≥ 2 fmax or frequencies fold back as aliases.'], [190, 'An anti-aliasing low-pass filter precedes the sampler.'], [290, 'PCM telephony: 8 kHz × 8 bits = 64 kb/s per voice channel.']],
  reading: 'A 3.4 kHz voice band sampled at 8 kHz leaves a guard band for a practical filter. CD audio uses 44.1 kHz for a 20 kHz band.',
  sandbox: function sandbox(c) {
    return ['> sample --voice', 'fmax = 3.4 kHz', 'fs   = 8 kHz   (Nyquist minimum 6.8 kHz)', 'bits = 8', 'rate = 64 kb/s'];
  }
}, {
  id: 'M2',
  track: 'M',
  title: 'PSK and QAM constellations',
  len: 540,
  go: 'm3',
  notes: [[0, 'Digital modulation maps bit groups to carrier states.'], [110, 'M states carry log2 M bits per symbol; baud = fb / log2 M.'], [230, 'PSK keeps constant amplitude; QAM varies amplitude and phase.'], [350, 'Higher M gives more bits per Hz but points sit closer together.']],
  reading: 'QPSK carries 2 bits per symbol, so for the same bit rate it needs half the symbol rate (and bandwidth) of BPSK.',
  sandbox: function sandbox(c) {
    var d = DIG[c.s.dig];
    return ['> mod --scheme ' + c.s.dig, 'bits/symbol = ' + d.k, 'bit rate    = ' + c.s.fb + ' kb/s', 'baud rate   = ' + dec(c.s.fb / d.k, 1) + ' kbaud', 'null BW     = ' + fmtHz(2 * c.s.fb / d.k * 1000)];
  }
}, {
  id: 'M3',
  track: 'M',
  title: 'Bit error rate and Eb/N0',
  len: 480,
  go: 'm3',
  notes: [[0, 'BER is the fraction of bits received in error.'], [100, 'Noise pushes received points across decision boundaries.'], [220, 'BPSK needs about 9.6 dB Eb/N0 for BER 10⁻⁵.'], [340, 'At fixed Eb/N0, higher-order modulation has a higher BER.']],
  reading: 'Eb/N0 = Es/N0 − 10 log k dB, where k = bits per symbol. Comparing schemes at equal Eb/N0 is fair because it normalises energy per information bit.',
  sandbox: function sandbox(c) {
    var d = DIG[c.s.dig],
      e = c.s.tieSnr ? clamp(c.lk.snrOut, -5, 40) : c.s.esn0,
      b = berTheory(c.s.dig, e);
    return ['> ber --theory', 'scheme = ' + c.s.dig, 'Es/N0  = ' + dec(e, 1) + ' dB', 'Eb/N0  = ' + dec(e - toDB(d.k), 1) + ' dB', 'BER    = ' + (b < 1e-12 ? '<1e-12' : b.toExponential(2))];
  }
}, {
  id: 'M4',
  track: 'M',
  title: 'Shannon capacity',
  len: 420,
  go: 'm4',
  notes: [[0, 'C = B log2(1 + S/N) is the maximum error-free rate.'], [100, 'Capacity grows linearly with B but only logarithmically with SNR.'], [220, 'As B → ∞ capacity approaches 1.44 S/N0.'], [330, 'Real systems approach the limit with coding.']],
  reading: 'A telephone line with B = 3 kHz and SNR = 30 dB can carry at most about 30 kb/s, which is why dial-up modems stalled near that figure.',
  sandbox: function sandbox(c) {
    return ['> shannon', 'B   = ' + fmtHz(c.s.B, 1), 'SNR = ' + dec(c.lk.snrOut, 1) + ' dB', 'C   = ' + fmtBps(c.lk.C), 'spectral efficiency = ' + dec(c.lk.C / c.s.B, 2) + ' b/s/Hz'];
  }
}, {
  id: 'M5',
  track: 'M',
  title: 'Error-control coding: Hamming and FEC',
  len: 420,
  go: null,
  notes: [[0, 'Coding adds structured redundancy so errors can be detected or corrected.'], [100, 'Code rate R = k/n. Minimum Hamming distance dmin detects dmin − 1 errors and corrects ⌊(dmin − 1)/2⌋.'], [220, 'Hamming(7,4): 4 data bits plus 3 parity bits correct any single-bit error.'], [320, 'FEC corrects at the receiver; ARQ asks for a retransmission. Coding gain meets a BER target at lower Eb/N0.']],
  reading: 'Hamming(7,4) has rate 4/7 and dmin = 3. The syndrome, formed from the three parity checks, is the binary position of the bad bit.',
  sandbox: function sandbox(c) {
    return ['> hamming --encode 1011', 'p1 = d1^d2^d4 = 0   p2 = d1^d3^d4 = 1   p3 = d2^d3^d4 = 0', 'codeword (p1 p2 d1 p3 d2 d3 d4) = 0110011', '> flip position 5 -> 0110111', 'syndrome s3 s2 s1 = 101 = 5 -> correct bit 5'];
  }
}, {
  id: 'M6',
  track: 'M',
  title: 'Multiplexing: FDM, TDM, T1 and E1',
  len: 420,
  go: null,
  notes: [[0, 'Multiplexing shares one channel among many signals.'], [100, 'FDM gives each signal its own frequency band, with guard bands between them.'], [220, 'TDM interleaves samples in time slots. T1: 24 × 64 kb/s + 8 kb/s framing = 1.544 Mb/s.'], [320, 'E1: 32 slots × 64 kb/s = 2.048 Mb/s, of which 30 slots carry voice.']],
  reading: 'A T1 frame is 24 × 8 + 1 framing bit = 193 bits, sent 8000 times per second.',
  sandbox: function sandbox(c) {
    return ['> t1 --frame', '24 slots x 8 bits = 192 bits + 1 framing bit = 193 bits', '193 bits x 8000 frames/s = 1.544 Mb/s', '> fdm --voice 4 kHz --band 1.2 MHz', '1200 kHz / 4 kHz = 300 channels (before guard bands)'];
  }
}, {
  id: 'D1',
  track: 'D',
  title: 'The OSI model',
  len: 420,
  go: null,
  notes: [[0, 'Seven layers: physical, data link, network, transport, session, presentation, application.'], [100, 'Each layer adds its own header: encapsulation.'], [220, 'Network layer: addressing and routing. Transport layer: end-to-end delivery.'], [330, 'Layering lets each layer change without breaking the others.']],
  reading: 'Mnemonic from layer 1 up: Please Do Not Throw Sausage Pizza Away. PDUs: bits, frames, packets, segments, then data.',
  sandbox: function sandbox(c) {
    return ['> encapsulate "hello"', 'L7 data     : hello', 'L4 segment  : [TCP hdr | hello]', 'L3 packet   : [IP hdr | TCP hdr | hello]', 'L2 frame    : [Eth hdr | IP | TCP | hello | FCS]', 'L1 bits     : 0100100001...'];
  }
}, {
  id: 'D2',
  track: 'D',
  title: 'Transport layer: flow control and error recovery',
  len: 480,
  go: null,
  notes: [[0, 'TCP is connection-oriented, reliable and ordered; UDP is connectionless and low-latency.'], [110, 'Three-way handshake: SYN, SYN-ACK, ACK.'], [230, 'Sequence numbers and ACKs drive retransmission.'], [350, 'The window size field implements flow control.']],
  reading: 'Live voice and games use UDP because a retransmitted packet arrives too late to be useful. File transfer uses TCP because every byte matters.',
  sandbox: function sandbox(c) {
    return ['> tcp --connect 10.0.0.2:80', 'C -> S  SYN seq=100', 'S -> C  SYN,ACK seq=300 ack=101', 'C -> S  ACK ack=301', 'C -> S  DATA seq=101 len=500', 'S -> C  ACK ack=601 win=4000'];
  }
}, {
  id: 'D3',
  track: 'D',
  title: 'Error detection: parity, LRC and CRC',
  len: 420,
  go: null,
  notes: [[0, 'Parity (VRC) adds one bit per character; it detects any odd number of bit errors.'], [90, 'LRC adds a parity character over each bit column of a block. VRC with LRC can locate a single-bit error.'], [200, 'CRC divides the message by a generator polynomial; the remainder is appended as the check.'], [300, 'A CRC of degree r detects all bursts up to r bits. Ethernet uses a 32-bit CRC.']],
  reading: 'Detection only flags an error; the receiver must then request retransmission (ARQ). Correction needs the extra redundancy covered under error-control coding.',
  sandbox: function sandbox(c) {
    return ['> parity --even 1011001', 'ones = 4 -> parity bit 0', 'flip bit 3 -> ones = 5 -> ERROR detected', 'flip bits 3 and 5 -> ones = 4 -> NOT detected'];
  }
}, {
  id: 'D4',
  track: 'D',
  title: 'LANs and Ethernet',
  len: 420,
  go: null,
  notes: [[0, 'Ethernet frames carry 48-bit MAC addresses.'], [100, 'Hubs repeat to all ports; switches learn MAC addresses and forward selectively.'], [220, 'CSMA/CD handled collisions on shared media.'], [320, 'Full-duplex switched links have no collisions.']],
  reading: 'A switch builds a MAC address table from source addresses it sees, then forwards each frame only to the right port, falling back to flooding for unknown destinations.',
  sandbox: function sandbox(c) {
    return ['> switch --learn', 'frame A->B on port 1: learn A=1, B unknown, FLOOD', 'frame B->A on port 3: learn B=3, forward to port 1', 'frame A->B on port 1: forward to port 3 only'];
  }
}, {
  id: 'D5',
  track: 'D',
  title: 'IP addressing and routing',
  len: 480,
  go: null,
  notes: [[0, 'IPv4 addresses are 32 bits, written as four octets.'], [110, 'The subnet mask or /n prefix splits network bits from host bits.'], [230, 'Usable hosts per subnet = 2^(32 − n) − 2.'], [350, 'Routers forward packets between networks using a routing table and longest-prefix match.']],
  reading: 'A /24 has 254 usable hosts. A /30 has 2, which is why it is used for point-to-point links.',
  sandbox: function sandbox(c) {
    return ['> subnet 192.168.10.0/26', 'mask      = 255.255.255.192', 'hosts     = 2^6 - 2 = 62', 'range     = 192.168.10.1 - 192.168.10.62', 'broadcast = 192.168.10.63'];
  }
}, {
  id: 'T1',
  track: 'T',
  title: 'Transmission lines, Z0 and VSWR',
  len: 540,
  go: 'm4',
  notes: [[0, 'A lossless line has characteristic impedance Z0 = √(L/C).'], [110, 'Reflection coefficient Γ = (ZL − Z0)/(ZL + Z0).'], [230, 'VSWR = (1 + |Γ|)/(1 − |Γ|). VSWR 1 is a perfect match.'], [350, 'A quarter-wave section matches two impedances: Zm = √(Z1 Z2).'], [450, 'The Smith chart maps Γ and impedance for graphical matching.']],
  reading: 'A 50 Ω line into a 100 Ω load has Γ = 1/3 and VSWR 2. The fraction of power reflected is |Γ|², about 11%.',
  sandbox: function sandbox(c) {
    return ['> line --load 100 --z0 50', 'gamma = (100-50)/(100+50) = 0.333', 'VSWR = 2.00', 'reflected power = 11.1 %', 'return loss = 9.5 dB'];
  }
}, {
  id: 'T2',
  track: 'T',
  title: 'Radio wave propagation',
  len: 480,
  go: 'm4',
  notes: [[0, 'Ground, sky and space waves. HF skywaves return to Earth by ionospheric refraction.'], [110, 'MUF = critical frequency × sec θ.'], [230, 'VHF and above travel line of sight. Radio horizon d ≈ 4.12(√h1 + √h2) km, heights in metres.'], [350, 'Multipath causes fading; diversity reception reduces it.']],
  reading: 'AM broadcast relies on ground waves by day and skywaves at night. FM and TV are limited to the radio horizon, so tower height sets coverage.',
  sandbox: function sandbox(c) {
    return ['> horizon --tx 50 m --rx 10 m', 'd = 4.12(sqrt50 + sqrt10) = 42.2 km', '> carrier ' + fmtF(c.s.fc), 'free-space loss at ' + c.s.dist + ' km = ' + dec(c.lk.fspl, 1) + ' dB'];
  }
}, {
  id: 'T3',
  track: 'T',
  title: 'Antenna fundamentals',
  len: 480,
  go: 'm4',
  notes: [[0, 'Wavelength λ = c/f = 300/f(MHz) metres.'], [100, 'A half-wave dipole is λ/2 long (about 5% shorter in practice), with 73 Ω resistance and 2.15 dBi gain.'], [220, 'Gain describes how an antenna concentrates power. EIRP = Pt + G − line losses.'], [330, 'Yagi and parabolic antennas raise gain by narrowing the beam.']],
  reading: 'Beamwidth falls as gain rises. A 10 dB antenna concentrates power about ten times compared with an isotropic radiator.',
  sandbox: function sandbox(c) {
    var l = 300 / c.s.fc;
    return ['> antenna --carrier ' + fmtF(c.s.fc), 'lambda = 300 / ' + dec(c.s.fc, 3) + ' = ' + dec(l, 2) + ' m', 'half-wave dipole (free space) = ' + dec(l / 2, 2) + ' m', 'antenna gains: Gt = ' + c.s.Gt + ' dBi, Gr = ' + c.s.Gr + ' dBi'];
  }
}, {
  id: 'T4',
  track: 'T',
  title: 'Microwave links and the link budget',
  len: 420,
  go: 'm4',
  notes: [[0, 'Microwave links are line of sight; terrestrial repeaters are spaced about 40 to 50 km.'], [110, 'Free-space path loss: 32.44 + 20 log d(km) + 20 log f(MHz).'], [230, 'Link budget: Pr = Pt + Gt + Gr − FSPL − line losses.'], [330, 'Fade margin protects the link against rain, multipath and equipment drift.']],
  reading: 'Each doubling of distance adds 6 dB of path loss. Higher gain antennas and lower-loss feeds buy back margin without more transmit power.',
  sandbox: function sandbox(c) {
    return ['> budget', 'Pt   = ' + dec(c.s.Ps, 1) + ' dBm', 'FSPL = ' + dec(c.lk.fspl, 1) + ' dB', 'Pr   = ' + dec(c.lk.Sant, 1) + ' dBm at the antenna', 'SNR  = ' + dec(c.lk.snrOut, 1) + ' dB after the receiver'];
  }
}];
export var EXTRA = [['P1', 'E', 'What is the main practical reason baseband audio is modulated onto a carrier before it is radiated?', 'Efficient antennas must be a sizeable fraction of a wavelength, which is impractically long at audio frequencies', ['Audio signals cannot travel through air at all', 'Modulation removes noise from the message', 'A carrier makes the signal digital'], 'At 3 kHz, λ = c/f = 100 km, so a quarter-wave antenna is 25 km long.'], ['P1', 'E', 'Which block varies a carrier parameter in step with the message signal?', 'Modulator', ['Detector', 'Local oscillator', 'Power amplifier'], 'The modulator changes amplitude, frequency or phase of the carrier according to the baseband signal.'], ['P1', 'A', 'Where does most unwanted noise enter a communication system?', 'In the channel and the receiver front end', ['Only in the microphone', 'Only in the loudspeaker', 'Only in the transmitter carrier oscillator'], 'Noise is added by the channel, and the first receiver stages set how much the receiver adds.'], ['P1', 'A', 'What does the up-converter in a transmitter do?', 'Translates the modulated signal to a higher carrier frequency using a mixer and local oscillator', ['Increases the modulation index', 'Demodulates the message', 'Filters out all noise'], 'The mixer produces fLO + fIF and fLO − fIF; a filter selects the wanted product.'], ['M1', 'E', 'Sampling a signal below the Nyquist rate causes:', 'Aliasing', ['Capture effect', 'Carrier cutoff', 'Image rejection'], 'Frequencies above fs/2 fold back into the baseband as false components.'], ['M1', 'A', 'A PCM voice channel is sampled at 8 kHz with 8 bits per sample. What is its bit rate?', '64 kb/s', ['8 kb/s', '16 kb/s', '128 kb/s'], '8000 samples/s × 8 bits = 64 kb/s.'], ['M1', 'A', 'What is the purpose of an anti-aliasing filter?', 'A low-pass filter that removes frequencies above fs/2 before sampling', ['A high-pass filter that removes DC', 'A band-pass filter that selects the carrier', 'A notch filter that removes mains hum'], 'It ensures the sampler never sees components that would alias.'], ['M3', 'E', 'What does bit error rate (BER) measure?', 'The fraction of received bits that are in error', ['The number of bits per second', 'The bandwidth used per bit', 'The signal power per hertz'], 'BER = errored bits / total bits.'], ['M3', 'A', 'About what Eb/N0 does coherent BPSK need for a BER of 10⁻⁵?', '9.6 dB', ['3 dB', '6.8 dB', '14 dB'], 'Pe = Q(√(2Eb/N0)); Q(4.26) ≈ 10⁻⁵ gives Eb/N0 ≈ 9.6 dB.'], ['M3', 'A', 'At a fixed Eb/N0, moving from QPSK to 64-QAM does what to the BER?', 'Raises it, because constellation points are closer together', ['Lowers it', 'Leaves it unchanged', 'Makes it exactly zero'], 'Minimum distance shrinks as M grows for the same average energy.'], ['M3', 'D', 'How is Eb/N0 related to Es/N0 for k bits per symbol?', 'Eb/N0 (dB) = Es/N0 (dB) − 10 log k', ['Eb/N0 (dB) = Es/N0 (dB) + 10 log k', 'Eb/N0 (dB) = Es/N0 (dB) − 10 log M', 'They are always equal'], 'Es = k·Eb, so Eb/N0 = (Es/N0)/k.'], ['D1', 'E', 'How many layers does the OSI model have?', '7', ['4', '5', '9'], 'Physical, data link, network, transport, session, presentation, application.'], ['D1', 'E', 'Which OSI layer defines IP addressing and routing?', 'Network layer', ['Data link layer', 'Transport layer', 'Session layer'], 'Routers forward packets using network-layer addresses.'], ['D1', 'A', 'A frame carrying MAC addresses is a protocol data unit of which layer?', 'Data link layer', ['Network layer', 'Transport layer', 'Application layer'], 'Layer 2 PDUs are frames.'], ['D2', 'E', 'Which protocol gives reliable, ordered delivery with retransmission?', 'TCP', ['UDP', 'ICMP', 'ARP'], 'TCP uses sequence numbers, ACKs and retransmission.'], ['D2', 'A', 'Which TCP header field implements flow control?', 'Window size', ['Sequence number', 'Checksum', 'Urgent pointer'], 'The receiver advertises how many bytes it can accept.'], ['D2', 'A', 'Why is UDP preferred for live voice?', 'Low latency; a retransmitted packet would arrive too late to be useful', ['It guarantees delivery', 'It encrypts the stream', 'It uses larger packets'], 'Voice tolerates small losses but not delay.'], ['D2', 'D', 'What is the TCP connection-setup sequence?', 'SYN, SYN-ACK, ACK', ['SYN, ACK, FIN', 'ACK, SYN, SYN', 'FIN, FIN-ACK, ACK'], 'The three-way handshake synchronises sequence numbers.'], ['D3', 'E', 'A single parity bit can detect:', 'Any odd number of bit errors', ['Any two-bit error', 'All burst errors', 'And correct single-bit errors'], 'An even number of flips preserves parity, so it goes undetected.'], ['M5', 'A', 'Which code can both detect and correct single-bit errors?', 'Hamming code', ['Simple parity', 'CRC-32', 'Internet checksum'], 'Hamming parity bits locate the position of the error.'], ['M5', 'A', 'How many parity bits does a Hamming code need for 4 data bits?', '3', ['2', '4', '5'], '2^r ≥ m + r + 1 gives r = 3, the Hamming(7,4) code.'], ['D3', 'D', 'A CRC whose generator polynomial has degree r detects all burst errors up to length:', 'r', ['2r', 'r/2', '1'], 'Bursts no longer than the CRC width always leave a nonzero remainder.'], ['D4', 'E', 'How long is an Ethernet MAC address?', '48 bits', ['32 bits', '64 bits', '128 bits'], 'Six bytes, written as 12 hexadecimal digits.'], ['D4', 'A', 'Which device forwards frames using a MAC address table?', 'Switch', ['Hub', 'Repeater', 'Modem'], 'A switch learns source addresses per port.'], ['D4', 'A', 'CSMA/CD was used by which kind of network?', 'Shared-medium (half-duplex) Ethernet', ['Wi-Fi 802.11', 'Token ring', 'Full-duplex switched Ethernet'], 'Stations listened before sending and detected collisions.'], ['D4', 'D', 'Why is CSMA/CD unnecessary on modern switched full-duplex Ethernet?', 'Each link is point-to-point with separate send and receive paths, so there are no collisions', ['Frames are too short to collide', 'The CRC fixes collisions', 'Switches slow every sender'], 'No shared medium means nothing to collide on.'], ['M5', 'E', 'Forward error correction (FEC) works by:', 'Adding redundant bits so the receiver can correct errors without a retransmission', ['Sending every packet twice', 'Lowering the carrier frequency', 'Raising the sampling rate'], 'The redundancy lets the decoder locate and fix errors.'], ['M5', 'A', 'What is the code rate of Hamming(7,4)?', '4/7', ['3/7', '7/4', '1/2'], '4 information bits per 7 transmitted bits.'], ['M5', 'D', 'A code has a minimum Hamming distance of 5. How many errors can it correct?', '2', ['1', '3', '4'], 't = ⌊(dmin − 1)/2⌋ = 2; it can detect up to 4.'], ['M6', 'E', 'Time-division multiplexing shares a channel by:', 'Giving each user a recurring time slot', ['Giving each user its own frequency band', 'Using different carrier phases', 'Using separate antennas'], 'Samples from each channel are interleaved in time.'], ['M6', 'E', 'Frequency-division multiplexing assigns each channel:', 'A separate band of frequencies', ['A separate time slot', 'The full bandwidth in turn', 'A separate sampling rate'], 'Guard bands keep adjacent channels from overlapping.'], ['M6', 'A', 'What is the line rate of a T1 carrier?', '1.544 Mb/s', ['2.048 Mb/s', '64 kb/s', '44.736 Mb/s'], '24 × 64 kb/s = 1.536 Mb/s plus 8 kb/s framing.'], ['M6', 'A', 'How many time slots does an E1 frame have, and at what rate?', '32 slots at 2.048 Mb/s', ['24 slots at 1.544 Mb/s', '64 slots at 4.096 Mb/s', '8 slots at 512 kb/s'], '32 × 64 kb/s = 2.048 Mb/s; 30 slots carry voice and two carry framing and signalling.'], ['D3', 'A', 'What does an LRC (longitudinal redundancy check) add to a block of characters?', 'A parity character computed over each bit column of the block', ['A polynomial remainder', 'An acknowledgement frame', 'A sequence number'], 'LRC is block parity; combined with per-character VRC it can locate a single-bit error.'], ['D3', 'E', 'Which error-detection method is used on Ethernet frames?', 'CRC', ['Simple parity', 'Hamming code', 'Repetition'], 'Ethernet appends a 32-bit CRC.'], ['D5', 'E', 'How many bits does an IPv4 address have?', '32', ['16', '48', '128'], 'Four octets.'], ['D5', 'E', 'Which device forwards packets between different IP networks?', 'Router', ['Hub', 'Repeater', 'Layer-2 switch'], 'Routers use network-layer addresses.'], ['D5', 'A', 'What does the subnet mask identify?', 'Which bits of an address are the network part and which are the host part', ['The MAC address', 'The DNS server', 'The default gateway only'], 'Ones mark network bits; zeros mark host bits.'], ['D5', 'D', 'Which prefix gives at least 60 usable host addresses in the smallest subnet?', '/26', ['/27', '/25', '/24'], '/26 gives 2⁶ − 2 = 62 usable hosts; /27 gives only 30.'], ['T1', 'E', 'What does the characteristic impedance of a lossless line depend on?', 'Inductance and capacitance per unit length, Z0 = √(L/C)', ['The line length', 'The load impedance', 'The generator frequency only'], 'Z0 is a property of the line geometry and dielectric.'], ['T1', 'D', 'What are the reflection coefficient and VSWR of a short-circuited lossless line?', 'Γ = −1 and VSWR = ∞', ['Γ = 0 and VSWR = 1', 'Γ = +1 and VSWR = 1', 'Γ = −1 and VSWR = 1'], 'All power is reflected with a 180° phase reversal.'], ['T2', 'E', 'Which wave follows the Earth\'s surface and carries AM broadcast by day?', 'Ground (surface) wave', ['Sky wave', 'Space wave', 'Duct wave'], 'Vertically polarised low-frequency waves hug the ground.'], ['T2', 'E', 'What is the frequency range of the HF band?', '3–30 MHz', ['30–300 MHz', '300 kHz–3 MHz', '300 MHz–3 GHz'], 'High frequency is 3 to 30 MHz.'], ['T2', 'D', 'Multipath fading is caused by:', 'Signals reaching the receiver over paths of different lengths and adding out of phase', ['Thermal noise in the receiver', 'High antenna gain', 'Carrier frequency drift'], 'Delay differences make components add constructively or destructively.'], ['T3', 'A', 'What is the gain of a half-wave dipole relative to an isotropic radiator?', '2.15 dBi', ['0 dBi', '3 dBi', '6 dBi'], 'A λ/2 dipole has 1.64 power gain, or 2.15 dBi.'], ['T4', 'A', 'Doubling the distance in free space changes path loss by:', '+6 dB', ['+3 dB', '+12 dB', '−6 dB'], 'FSPL varies as 20 log d, so doubling adds 20 log 2 ≈ 6 dB.'], ['T4', 'E', 'Why do terrestrial microwave links need repeaters every 40 to 50 km?', 'Line of sight is limited by the curvature of the Earth', ['Microwaves are absorbed by the ionosphere', 'Microwave power cannot exceed 1 W', 'Antennas stop working beyond 50 km'], 'Microwaves do not follow the ground or reflect from the ionosphere.'], ['T4', 'D', 'What is fade margin?', 'Extra received signal level above the minimum needed, to absorb fading', ['The difference between Tx and Rx antenna gains', 'The noise figure of the receiver', 'The bandwidth of the link'], 'It is the safety margin against rain, multipath and drift.']];
EXTRA.push(['M4', 'E', 'Which expression is the Shannon–Hartley capacity?', 'C = B log₂(1 + S/N)', ['C = 2B log₂M', 'C = B(1 + S/N)', 'C = S/(N·B)'], 'Capacity in bits per second for bandwidth B and signal-to-noise ratio S/N (a power ratio).']);
EXTRA.push(['M4', 'A', 'At constant SNR, what happens to Shannon capacity when bandwidth is doubled?', 'It doubles', ['It stays the same', 'It increases by 3 dB', 'It quadruples'], 'C = B log₂(1 + SNR) is linear in B when SNR is held fixed.']);
EXTRA.push(['M4', 'D', 'At high SNR, adding 6 dB of SNR raises capacity by about:', '2 bits/s per hertz', ['1 bit/s per hertz', '6 bits/s per hertz', '0.5 bits/s per hertz'], '6 dB is a factor of 4, and log₂4 = 2 extra bits per second per hertz.']);
EXTRA.push(['D1', 'E', 'Which layer of the OSI model is responsible for end-to-end communication, flow control, and error recovery?', 'Transport Layer', ['Network Layer', 'Data Link Layer', 'Session Layer'], 'The Transport Layer manages host-to-host controls and sequencing.']);
export var TIERNAME = {
  E: 'Easy',
  A: 'Medium',
  D: 'Hard'
};
export function lessonOf(q) {
  if (q.lesson) return q.lesson;
  var t = q.topic;
  if (t === 'AM') return 'P2';
  if (t === 'FM') return 'P3';
  if (t === 'Receivers') return 'P4';
  if (t === 'Noise') return 'P5';
  if (t === 'Information') return 'M4';
  if (t === 'Digital') return /Nyquist|sampling|sample/i.test(q.q + q.sol) ? 'M1' : /BER|Eb\/N0/.test(q.q) ? 'M3' : 'M2';
  if (t === 'Lines') return 'T1';
  if (t === 'Antennas') return 'T3';
  if (t === 'Propagation') return /path loss/i.test(q.q) ? 'T4' : 'T2';
  return 'P1';
}
export function catOf(q) {
  return TRACKS[lessonOf(q)[0]].cat;
}
export function extraQs() {
  return EXTRA.map(function (e) {
    var o = S(e[1], TRACKS[e[0][0]].name.split(' ')[0], '', 'm1', e[2], e[3], e[4], e[5]);
    o.lesson = e[0];
    o.ref = 'Platform bank';
    o.go = null;
    return o;
  });
}
export var GEN2 = [['M6', function () {
  var B = rint([0.6, 1.2, 2.4]),
    n = Math.round(B * 250);
  return N('A', 'Multiplexing', 'pp. 110–112', null, "How many 4 kHz voice channels fit in a ".concat(B, " MHz band, ignoring guard bands?"), n, [n / 2, n * 2, n + 24], function (x) {
    return Math.round(x) + ' channels';
  }, "".concat(B, " MHz / 4 kHz = ").concat(n, " channels."));
}], ['D5', function () {
  var p = rint([24, 26, 28, 30]),
    h = Math.pow(2, 32 - p) - 2;
  return N('A', 'IP addressing', 'p. 220', null, "How many usable host addresses does a /".concat(p, " IPv4 subnet provide?"), h, [h + 2, h + 1, 2 * h + 2], function (x) {
    return String(Math.round(x));
  }, "2^(32\u2212".concat(p, ") \u2212 2 = ").concat(h, "."));
}], ['T1', function () {
  var Z = rint([100, 150, 25, 200]),
    v = Math.max(Z, 50) / Math.min(Z, 50),
    g = Math.abs(Z - 50) / (Z + 50);
  return N('A', 'Lines', 'pp. 125–130', 'm4', "A 50 \u03A9 line feeds a ".concat(Z, " \u03A9 load. What is the VSWR?"), v, [g, v + 1, v * 2], function (x) {
    return (+x.toFixed(2)).toString();
  }, "\u0393 = (".concat(Z, "\u221250)/(").concat(Z, "+50) = ").concat(+g.toFixed(3), "; VSWR = (1+|\u0393|)/(1\u2212|\u0393|) = ").concat(v, "."));
}], ['T1', function () {
  var Z = rint([72, 200, 450]),
    r = Math.sqrt(50 * Z);
  return N('D', 'Lines', 'p. 167', 'm4', "What characteristic impedance must a quarter-wave transformer have to match a 50 \u03A9 line to a ".concat(Z, " \u03A9 load?"), r, [(50 + Z) / 2, Z - 50, 50 * Z / (50 + Z)], function (x) {
    return Math.round(x) + ' Ω';
  }, "Zm = \u221A(Z1\xB7Z2) = \u221A(50\xD7".concat(Z, ") = ").concat(Math.round(r), " \u03A9."));
}], ['T2', function () {
  var ht = rint([30, 50, 100]),
    hr = rint([2, 10, 25]),
    d = 4.12 * (Math.sqrt(ht) + Math.sqrt(hr));
  return N('A', 'Propagation', 'p. 65', 'm4', "What is the radio horizon distance between antennas ".concat(ht, " m and ").concat(hr, " m high?"), d, [3.57 * (Math.sqrt(ht) + Math.sqrt(hr)), 4.12 * Math.sqrt(ht * hr), 4.12 * Math.sqrt(ht)], function (x) {
    return +x.toFixed(1) + ' km';
  }, "d = 4.12(\u221A".concat(ht, " + \u221A").concat(hr, ") = ").concat(+d.toFixed(1), " km."));
}], ['T3', function () {
  var f = rint([30, 100, 150, 900, 2400]),
    l = 300 / f;
  return N('E', 'Antennas', 'p. 145', 'm4', "What is the wavelength at ".concat(f, " MHz?"), l, [150 / f, 600 / f, 3000 / f], function (x) {
    return +x.toPrecision(3) + ' m';
  }, "\u03BB = 300/f(MHz) = 300/".concat(f, " = ").concat(+l.toPrecision(3), " m."));
}], ['T3', function () {
  var f = rint([50, 100, 150, 300]),
    l = 150 / f;
  return N('A', 'Antennas', 'pp. 145–146', 'm4', "What is the free-space length of a half-wave dipole for ".concat(f, " MHz?"), l, [300 / f, 75 / f, 468 / f], function (x) {
    return +x.toPrecision(3) + ' m';
  }, "\u03BB/2 = 150/f(MHz) = 150/".concat(f, " = ").concat(+l.toPrecision(3), " m (about 5% shorter in practice)."));
}], ['T3', function () {
  var P = rint([10, 50, 100]),
    G = rint([6, 10, 12]),
    L = rint([1, 2, 3]),
    e = P * Math.pow(10, (G - L) / 10);
  return N('D', 'Antennas', 'pp. 155–156', 'm4', "A ".concat(P, " W transmitter feeds a ").concat(G, " dBi antenna through ").concat(L, " dB of line loss. What is the EIRP?"), e, [P * Math.pow(10, G / 10), P * Math.pow(10, (G + L) / 10), P * (G - L)], function (x) {
    return Math.round(x) + ' W';
  }, "EIRP = P\xB710^((G\u2212L)/10) = ".concat(P, "\xD710^(").concat(G - L, "/10) = ").concat(Math.round(e), " W."));
}], ['T4', function () {
  var Pt = rint([30, 40]),
    Gt = rint([10, 20]),
    Gr = rint([10, 20]),
    F = rint([100, 110, 120]),
    Ls = rint([2, 3]),
    p = Pt + Gt + Gr - F - Ls;
  return N('A', 'Link budget', 'p. 71', 'm4', "A ".concat(Pt, " dBm transmitter with ").concat(Gt, " dBi and ").concat(Gr, " dBi antennas, ").concat(F, " dB path loss and ").concat(Ls, " dB feed loss. What is the received power?"), p, [Pt + Gt + Gr + F - Ls, Pt + Gt - F - Ls, p + 3], function (x) {
    return +x.toFixed(1) + ' dBm';
  }, "Pr = Pt + Gt + Gr \u2212 FSPL \u2212 L = ".concat(Pt, "+").concat(Gt, "+").concat(Gr, "\u2212").concat(F, "\u2212").concat(Ls, " = ").concat(p, " dBm."));
}]];
export function poolAll() {
  var base = [];
  ['E', 'A', 'D'].forEach(function (t) {
    STATIC[t].forEach(function (s) {
      return base.push(S(t, s[0], s[1], s[2], s[3], s[4], s[5], s[6]));
    });
    GENS[t].forEach(function (g) {
      return base.push(g());
    });
  });
  GEN2.forEach(function (_ref29) {
    var _ref30 = _slicedToArray(_ref29, 2),
      l = _ref30[0],
      g = _ref30[1];
    var o = g();
    o.lesson = l;
    base.push(o);
  });
  return [].concat(base, _toConsumableArray(extraQs()), _toConsumableArray(cqQs())).map(function (q) {
    return _objectSpread(_objectSpread({}, q), {}, {
      lesson: lessonOf(q),
      cat: catOf(q)
    });
  });
}
export var REF2 = [['P', 'Noise and cascades', 'pp. 32–35', 'm4', ['N = kTB;  −174 dBm/Hz at 290 K', 'F = (S/N)_{in}/(S/N)_{out};  T_{e} = T_{0}(F − 1)', 'F = F_{1} + (F_{2}−1)/G_{1} + (F_{3}−1)/G_{1}G_{2}']], ['P', 'Amplitude modulation', 'pp. 40–44', 'm3', ['m = V_{m}/V_{c};  BW = 2f_{m}', 'P_{t} = P_{c}(1 + m^{2}/2)', 'm > 1: carrier cutoff and distortion']], ['P', 'Angle modulation', 'pp. 45–48', 'm3', ['m_{f} = Δf/f_{m};  Carson BW = 2(Δf + f_{m})', 'Bessel J_{n}(m) gives sideband amplitudes', 'Pre-emphasis, limiter, capture effect']], ['P', 'Receivers', 'pp. 54–55', 'm2', ['f_{IF} = |f_{LO} − f_{RF}|;  f_{img} = f_{RF} + 2f_{IF}', 'IRR = 20 log√(1 + Q²ρ²)', 'AM IF 455 kHz; FM IF 10.7 MHz']], ['M', 'Sampling and PCM', 'pp. 96–109', 'm3', ['f_{s} ≥ 2f_{max} (Nyquist)', 'PCM voice: 8 kHz × 8 bits = 64 kb/s', 'Quantization and companding']], ['M', 'Digital modulation', 'pp. 101–106', 'm3', ['baud = f_{b}/log_{2}M', 'BPSK/QPSK Pe = Q(√(2E_{b}/N_{0}))', 'QAM: amplitude and phase states']], ['M', 'Information theory', 'pp. 30, 97', 'm4', ['C = B log_{2}(1 + S/N)', 'Hartley: I = B·t·log_{2}M']], ['M', 'Multiplexing and coding', 'pp. 93, 109–121', '', ['T1 = 24 × 64 kb/s + 8 kb/s = 1.544 Mb/s', 'E1 = 32 × 64 kb/s = 2.048 Mb/s', 'FEC: code rate R = k/n']], ['D', 'OSI model', 'pp. 194, 209–211', '', ['7 layers: physical to application', 'Encapsulation adds a header per layer']], ['D', 'TCP, UDP and IP', 'pp. 195, 218–222', '', ['TCP: reliable, window flow control', 'UDP: connectionless, low latency', 'Usable hosts = 2^{32−n} − 2']], ['D', 'Error detection', 'pp. 201, 209–210', '', ['VRC and LRC parity', 'CRC: polynomial division, bursts ≤ r']], ['D', 'Ethernet and LANs', 'pp. 195, 212, 223', '', ['48-bit MAC address', 'Switch learns MAC addresses per port']], ['T', 'Transmission lines', 'pp. 121–132', 'm4', ['Z_{0} = √(L/C)', 'Γ = (Z_{L}−Z_{0})/(Z_{L}+Z_{0})', 'VSWR = (1+|Γ|)/(1−|Γ|)']], ['T', 'Waveguides and fiber', 'pp. 133–144', '', ['Waveguides carry microwaves as field modes', 'Fiber: total internal reflection']], ['T', 'Propagation and microwave', 'pp. 57–73', 'm4', ['FSPL = 32.44 + 20 log d(km) + 20 log f(MHz)', 'MUF = f_{c} sec θ', 'Radio horizon d ≈ 4.12(√h_{1} + √h_{2}) km']], ['T', 'Antennas', 'pp. 145–168', 'm4', ['λ = 300/f(MHz) m', 'Half-wave dipole: 73 Ω, 2.15 dBi', 'EIRP = P_{t} + G − L']]];
export var CDECK = {
  POC: {
    code: 'ECE 222',
    name: 'Principles of Communication Systems',
    n: 397
  },
  MCT: {
    code: 'ECE 313',
    name: 'Modulation and Coding Techniques',
    n: 425
  },
  DC: {
    code: 'ECE 321',
    name: 'Data Communications',
    n: 558
  },
  TMA: {
    code: 'ECE 322',
    name: 'Transmission Media and Antenna Systems (deck 1)',
    n: 292
  },
  TMB: {
    code: 'ECE 322',
    name: 'Transmission Media, Antennas and Propagation (deck 2)',
    n: 310
  }
};
export var refUnit = function refUnit(d) {
  return CDECK[d].unit || 'slides';
};
export var pgRange = function pgRange(p) {
  var _p$split = p.split('-'),
    _p$split2 = _slicedToArray(_p$split, 2),
    a = _p$split2[0],
    b = _p$split2[1];
  return b === undefined || a === b ? a : a + '–' + b;
};
export var LVL = {
  R: 'Remember',
  U: 'Understand',
  A: 'Apply',
  N: 'Analyze'
};
export var COMPS = [];
export var lc = function lc(id, unit, lv, t, refs, les, terms, bench, rel) {
  return COMPS.push({
    id: id,
    s: id[0],
    unit: unit,
    lv: lv,
    t: t,
    refs: refs.split(';').map(function (r) {
      var _r$trim$split = r.trim().split(' '),
        _r$trim$split2 = _slicedToArray(_r$trim$split, 2),
        d = _r$trim$split2[0],
        p = _r$trim$split2[1];
      return {
        d: d,
        p: p
      };
    }),
    lessons: les ? les.split('|') : [],
    terms: terms ? terms.split('|') : [],
    bench: bench || '',
    rel: rel ? rel.split('|') : []
  });
};
lc('P-01', 'Introduction to communication systems', 'U', "identify the elements of a communication system (information, transmitter, channel, receiver, noise) and classify a link as simplex, half-duplex or full-duplex, analog or digital, baseband or modulated.", 'POC 2-20', 'P1', 'Channel|Baseband signal|Carrier', 'm1');
lc('P-02', 'Introduction to communication systems', 'A', "use the electromagnetic spectrum, f\u2013\u03BB relation, bandwidth, Shannon information capacity and decibel/dBm measures to size a channel.", 'POC 21-52', '', 'Bandwidth|Decibel (dB)|dBm|Information capacity|Wavelength', 'm4', 'P1|M4');
lc('P-03', 'Oscillators', 'U', "apply the Barkhausen criterion to explain how a feedback oscillator starts and sustains oscillation, and distinguish tuned (Hartley, Colpitts, Clapp) from untuned relaxation oscillators.", 'POC 55-74', '', 'Oscillator|Barkhausen criterion|Hartley oscillator|Colpitts oscillator|Local oscillator (LO)', '', 'P4');
lc('P-04', 'Noise analysis', 'U', "classify noise sources (thermal, shot, transit-time, impulse, intermodulation, interference) and compute thermal noise power N = kTB.", 'POC 76-99', 'P5', 'Thermal noise|Decibel (dB)', 'm4');
lc('P-05', 'Noise analysis', 'A', "compute signal-to-noise ratio, noise factor, noise figure, cascaded noise figure (Friis) and equivalent noise temperature of a receiver.", 'POC 100-113', 'P5', 'Signal-to-noise ratio (SNR)|Noise figure (NF)|Friis formula|Noise temperature', 'm4');
lc('P-06', 'Amplitude modulation', 'A', "calculate modulation index, percent modulation, sideband frequencies, bandwidth and power distribution of an AM signal, and recognise overmodulation.", 'POC 156-193', 'P2', 'Amplitude modulation (AM)|Modulation index|Percent modulation|Sideband|Overmodulation|Bandwidth', 'm3');
lc('P-07', 'AM modulator and demodulator circuits', 'U', "describe low-level and high-level AM modulators, diode envelope detection (including diagonal clipping) and synchronous detection.", 'POC 116-154', '', 'Envelope detector|Balanced modulator|Amplitude modulation (AM)', 'm3', 'P2');
lc('P-08', 'Single-sideband communications', 'A', "compare DSB-SC, SSB and VSB, compute peak envelope power and power saving, and read ITU emission designations such as A3E and J3E.", 'POC 195-221', '', 'Double-sideband suppressed carrier (DSBSC)|Single sideband (SSB)|Vestigial sideband (VSB)|Peak envelope power (PEP)', '', 'P2');
lc('P-09', 'Frequency modulation', 'A', "determine modulation index, deviation ratio, Bessel sideband amplitudes and Carson bandwidth of an FM or PM signal, and explain pre-emphasis, de-emphasis and the noise-suppression effect.", 'POC 223-286', 'P3', 'Frequency modulation (FM)|Phase modulation (PM)|Frequency deviation|Deviation ratio (DR)|Bessel function|Carson\'s rule|Pre-emphasis|Capture effect', 'm3');
lc('P-10', 'FM modulator and demodulator circuits', 'U', "describe direct (varactor, VCO) and indirect (phase) FM modulators and slope, quadrature and phase-locked-loop FM demodulators.", 'POC 288-334', '', 'Varactor diode|Phase-locked loop (PLL)|Frequency discriminator|Limiter', '', 'P3');
lc('P-11', 'Radio receivers', 'A', "calculate the IF, image frequency and image-frequency rejection ratio of a superheterodyne receiver and relate selectivity and sensitivity to its design.", 'POC 336-345', 'P4', 'Superheterodyne receiver|Intermediate frequency (IF)|Image frequency|Image-frequency rejection ratio (IFRR)|Selectivity|Sensitivity|Mixer|Heterodyning', 'm2');
lc('M-01', 'Digital communication systems', 'U', "compare analog and digital transmission, trace the blocks of a digital link (source encoder, channel encoder, modulator) and explain why digital signals can be regenerated.", 'MCT 2-29', '', 'Bit error rate (BER)|Forward error correction (FEC)|Channel', '', 'P1');
lc('M-02', 'Pulse modulation', 'A', "apply the sampling theorem to choose a sampling rate, and describe PAM (natural and flat-top), PWM and PPM.", 'MCT 31-69', 'M1', 'Sampling|Nyquist rate|Aliasing|Pulse amplitude modulation (PAM)');
lc('M-03', 'Pulse-code modulation', 'A', "quantize a sample, compute resolution, quantization error, dynamic range and the number of PCM bits, and find the bit rate of a PCM channel.", 'MCT 70-99', 'M1', 'Pulse-code modulation (PCM)|Quantization|Quantization error|Dynamic range|Companding');
lc('M-04', 'Delta modulation and DPCM', 'U', "explain delta modulation, adaptive delta modulation, DPCM and ADPCM, and the slope-overload and granular-noise problems they address.", 'MCT 100-121', '', 'Delta modulation|Differential PCM (DPCM)|Quantization error', '', 'M1');
lc('M-05', 'ASK and FSK', 'A', "determine bit rate, baud, frequency deviation and minimum bandwidth for ASK and FSK signals.", 'MCT 123-155', '', 'Amplitude-shift keying (ASK)|Frequency-shift keying (FSK)|Baud|M-ary|Symbol', 'm3', 'M2');
lc('M-06', 'Phase-shift keying', 'A', "describe BPSK, QPSK, 8-PSK and DPSK, and compute baud rate, minimum bandwidth and constellation phases.", 'MCT 156-200', 'M2', 'Binary phase-shift keying (BPSK)|Quadrature phase-shift keying (QPSK)|Constellation diagram|Baud|Symbol|M-ary', 'm3');
lc('M-07', 'Quadrature amplitude modulation', 'A', "read 8-QAM and 16-QAM constellations and compare their spectral efficiency with PSK.", 'MCT 201-219', 'M2', 'Quadrature amplitude modulation (QAM)|Spectral efficiency|Constellation diagram', 'm3');
lc('M-08', 'Noise effects on digital signals', 'A', "relate Eb/N0 to bit error rate and predict how raising the modulation order changes BER.", 'MCT 203-205', 'M3', 'Bit error rate (BER)|Eb/N0|M-ary', 'm3');
lc('M-09', 'Line coding', 'U', "represent a bit stream with unipolar, polar NRZ and RZ, Manchester, differential Manchester and bipolar AMI codes, and compare their DC content and clock recovery.", 'MCT 220-240', '', 'Line coding|Manchester encoding|Baseband signal');
lc('M-10', 'Information theory', 'A', "compute the information content and entropy of a source, and apply the Nyquist and Shannon limits to a channel.", 'MCT 241-270', 'M4', 'Entropy|Channel capacity|Shannon limit|Information capacity|Nyquist rate', 'm4');
lc('M-11', 'Source coding and compression', 'U', "distinguish lossless from lossy compression and build a Huffman code for a given symbol distribution.", 'MCT 271-301', '', 'Huffman coding|Entropy', '', 'M4');
lc('M-12', 'Error detection', 'A', "detect errors with VRC, LRC, checksum and CRC polynomial division.", 'MCT 302-347', 'D3', 'Parity|Vertical redundancy check (VRC)|Longitudinal redundancy check (LRC)|Checksum|Cyclic redundancy check (CRC)');
lc('M-13', 'Error correction', 'A', "apply ARQ (stop-and-wait, go-back-N) and forward error correction with Hamming codes.", 'MCT 348-367', 'M5', 'Automatic repeat request (ARQ)|Forward error correction (FEC)|Hamming code|Hamming distance|Code rate');
lc('M-14', 'Multiplexing', 'A', "compare FDM, WDM and TDM, and compute channel counts and TDM bit rates.", 'MCT 368-397;DC 283-294', 'M6', 'Frequency-division multiplexing (FDM)|Time-division multiplexing (TDM)|T1 carrier|E1 carrier');
lc('M-15', 'Multiple access', 'A', "compute channel count, capacity and spectral efficiency of FDMA and TDMA systems and explain the CDMA principle.", 'MCT 398-425', '', 'Frequency-division multiple access (FDMA)|Time-division multiple access (TDMA)|Code-division multiple access (CDMA)|Spread spectrum|Spectral efficiency', '', 'M6');
lc('D-01', 'Foundations of data communication', 'U', "define data communication, list the characteristics of an effective system (delivery, accuracy, timeliness, jitter), name the main standards bodies, and state the elements of a protocol.", 'DC 3-32', '', 'Protocol', '', 'D1');
lc('D-02', 'Protocol architectures', 'U', "explain the OSI and TCP/IP layer functions and trace encapsulation and de-encapsulation of data.", 'DC 34-65', 'D1', 'OSI model|Encapsulation|Protocol|Packet|Frame|Segment');
lc('D-03', 'Transmission modes', 'U', "distinguish point-to-point from multipoint circuits; simplex, half and full duplex; two- and four-wire links; parallel and serial; and asynchronous, synchronous and isochronous transmission.", 'DC 66-87', '', 'Duplex|Asynchronous transmission');
lc('D-04', 'Networks, topologies and switching', 'U', "compare bus, star, ring and mesh topologies, client-server and peer-to-peer designs, circuit and packet switching, and LAN, MAN and WAN classes.", 'DC 88-122', '', 'Network topology|Circuit switching|Packet switching|Packet');
lc('D-05', 'Data codes', 'R', "convert between character codes (Morse, Baudot, EBCDIC, ASCII, Unicode/UTF-8) and describe how barcodes and QR codes encode data.", 'DC 123-157', '', 'ASCII|Unicode and UTF-8');
lc('D-06', 'Network components', 'U', "identify DTE, DCE, end devices and intermediary devices (hubs, switches, routers, PBX) and match cable categories to uses.", 'DC 158-194', 'D4', 'Hub|Switch|Router|MAC address', '', 'D5');
lc('D-07', 'Physical-layer interfaces', 'A', "compare serial interface standards (RS-232, RS-485, I\xB2C, SPI, USB, CAN, UART) by signalling, topology and speed.", 'DC 195-234', '', 'RS-232|Asynchronous transmission');
lc('D-08', 'Modems and access technologies', 'U', "match modem and access technologies (dial-up V.90, ISDN, DSL, cable, cellular, fiber, satellite) to their uses.", 'DC 235-264', '', 'Modem');
lc('D-09', 'Multiplexing and carrier systems', 'A', "compute FDM and WDM channel plans and describe the T-carrier hierarchy: DS-0, T1 frame, superframe and E1.", 'DC 265-296', 'M6', 'T1 carrier|E1 carrier|Frequency-division multiplexing (FDM)|Time-division multiplexing (TDM)');
lc('D-10', 'LAN technologies', 'U', "compare Ethernet physical layers (10Base-T, Fast Ethernet), line codes (Manchester, MLT-3), IEEE 802.11 WLAN and Bluetooth.", 'DC 297-327', 'D4', 'Ethernet|CSMA/CD|Hub|Switch');
lc('D-11', 'Data link layer', 'A', "explain the LLC and MAC sublayers, framing, MAC address structure, and flow and error control.", 'DC 328-353', 'D3|D4', 'Data link layer|MAC address|Frame|Flow control|Cyclic redundancy check (CRC)');
lc('D-12', 'Network segmentation and VLANs', 'A', "design VLAN segmentation using default, data, native and management VLANs, access and trunk ports, and tagging.", 'DC 354-388', '', 'VLAN|Switch|Router');
lc('D-13', 'Network layer and IPv4', 'A', "interpret IPv4 header fields, address classes, subnet masks and CIDR notation.", 'DC 389-417', 'D5', 'IP address|Subnet mask|Network layer|Default gateway|Router');
lc('D-14', 'Subnetting and IPv6', 'A', "create subnets and VLSM plans, compare IPv4 with IPv6, and explain static and dynamic (DHCP) addressing and NAT.", 'DC 418-438', 'D5', 'IP address|Subnet mask|DHCP');
lc('D-15', 'Transport layer', 'A', "explain port addressing, TCP connection set-up and termination, reliability and flow control, and contrast TCP with UDP.", 'DC 439-476', 'D2', 'TCP|UDP|Handshake (three-way)|Window size|Acknowledgement (ACK)|Transport layer|Flow control');
lc('D-16', 'Application layer and WAN services', 'U', "describe the application-layer services DNS, SMTP/POP, FTP, DHCP and Telnet, and common WAN technologies.", 'DC 477-513', '', 'DNS|DHCP|Protocol');
lc('D-17', 'Network security and cryptography', 'U', "apply the confidentiality, integrity and availability goals, compare symmetric, asymmetric and hash functions, and recognise substitution and transposition ciphers.", 'DC 514-558', '', 'Cryptography|Hash function');
lc('T-01', 'Metallic transmission lines', 'U', "identify balanced and unbalanced lines (parallel-wire, twin lead, twisted pair, coax), explain TEM propagation and velocity factor, and name the line losses.", 'TMB 2-81;TMA 6-40', '', 'Velocity factor|Characteristic impedance|Skin effect', '', 'T1');
lc('T-02', 'Reflections and standing waves', 'A', "calculate characteristic impedance, reflection coefficient, VSWR and return loss on a mismatched line.", 'TMB 82-96;TMA 41-49', 'T1', 'Characteristic impedance|Reflection coefficient|VSWR|Standing wave|Return loss', 'm4');
lc('T-03', 'Impedance matching', 'A', "determine line input impedance and match a load with quarter-wave transformers, stubs and the Smith chart.", 'TMB 97-118;TMA 50-56', 'T1', 'Quarter-wave transformer|Smith chart|Characteristic impedance', 'm4');
lc('T-04', 'TDR, microstrip and stripline', 'A', "locate cable faults with time-domain reflectometry (d = vt/2) and describe microstrip and stripline.", 'TMB 119-129;TMA 57-60', '', 'Time-domain reflectometry (TDR)|Microstrip|Stripline|Velocity factor', '', 'T1');
lc('T-05', 'Electromagnetic waves', 'U', "describe wave polarization, rays and wavefronts, power density, the 377 \u03A9 impedance of free space, the inverse-square law and atmospheric absorption.", 'TMA 182-222', '', 'Polarization|Isotropic radiator|Power density', '', 'T2');
lc('T-06', 'Optical properties of radio waves', 'U', "explain refraction, reflection, diffraction and interference of radio waves.", 'TMB 261-271;TMA 223-248', '', 'Refraction|Diffraction|Multipath|Reflection coefficient', '', 'T2');
lc('T-07', 'Terrestrial propagation', 'A', "compare ground, space and sky waves, and compute radio horizon, critical frequency, MUF and skip distance.", 'TMB 272-293;TMA 249-283', 'T2', 'Ground wave|Space wave|Skywave|Ionosphere|Critical frequency|Maximum usable frequency (MUF)|Radio horizon|Line of sight', 'm4');
lc('T-08', 'Path loss and link reliability', 'A', "compute free-space path loss, received power and fade margin for a microwave link, and recognise common propagation problems.", 'TMB 294-310;TMA 284-292', 'T4', 'Free-space path loss|Fading|Fade margin|Effective isotropic radiated power (EIRP)|Multipath', 'm4');
lc('T-09', 'Antenna fundamentals', 'U', "explain how an antenna radiates and receives, reciprocity, radiation resistance, efficiency, near and far fields, and radiation patterns.", 'TMB 131-159;TMA 114-153', 'T3', 'Radiation pattern|Isotropic radiator|Wavelength|Polarization', 'm4');
lc('T-10', 'Antenna gain and directivity', 'A', "compute antenna gain, directivity, EIRP, captured power density, capture area, beamwidth and percent bandwidth.", 'TMB 216-222;TMA 155-181', 'T3', 'Antenna gain|Directivity|Effective isotropic radiated power (EIRP)|Beamwidth|Polarization', 'm4', 'T4');
lc('T-11', 'Antenna types and arrays', 'U', "compare dipole, folded dipole, Marconi ground-plane, Yagi-Uda, collinear, end-fire and parabolic antennas, and match them to a feed line with baluns and Q-sections.", 'TMB 160-258', 'T3', 'Dipole antenna|Half-wave dipole|Yagi-Uda antenna|Parabolic reflector antenna|Balun|Marconi antenna', 'm4');
export var CQ = [];
export var cq = function cq(c, t, q, a, w, sol) {
  return CQ.push([c, t, q, a, w, sol]);
};
cq('P-02', 'E', 'FM broadcasting occupies 88 to 108 MHz. Which frequency band is that?', 'VHF (30–300 MHz)', ['UHF (300 MHz–3 GHz)', 'HF (3–30 MHz)', 'MF (300 kHz–3 MHz)'], '88–108 MHz lies inside the very-high-frequency band, 30–300 MHz. AM broadcasting sits in the MF band.');
cq('P-02', 'A', 'A telephone channel has a bandwidth of 2.7 kHz and a signal-to-noise power ratio of 1000 (30 dB). What is its Shannon information capacity?', '26.9 kb/s', ['18.7 kb/s', '8.1 kb/s', '81 kb/s'], 'I = B log₂(1 + S/N) = 2700 × log₂(1001) ≈ 2700 × 9.97 ≈ 26.9 kb/s. Using ln or log₁₀ instead of log₂ gives the wrong values.');
cq('P-02', 'A', 'A transmitter delivers 200 mW. What is that power in dBm?', '23 dBm', ['13 dBm', '−7 dBm', '46 dBm'], 'dBm = 10 log(P / 1 mW) = 10 log 200 ≈ 23 dBm.');
cq('P-03', 'E', 'What two conditions form the Barkhausen criterion for a sustained feedback oscillation?', 'Loop gain of at least unity and net loop phase shift of a multiple of 360°', ['Loop gain below unity and net phase shift of 180°', 'Loop gain of at least unity and net phase shift of 90°', 'Negative feedback with a loop gain of zero'], 'The loop must replace all losses (|βA| ≥ 1) and return the signal in phase (0°, 360°, …), so the feedback is regenerative.');
cq('P-03', 'A', 'Which feedback oscillator uses a tapped inductor in its tank circuit?', 'Hartley', ['Colpitts', 'Clapp', 'Astable multivibrator'], 'The Hartley oscillator taps the coil; the Colpitts uses a capacitive divider; the Clapp adds a small series capacitor to a Colpitts tank.');
cq('P-03', 'A', 'A Colpitts oscillator uses L = 10 µH with C₁ = C₂ = 100 pF. What is its approximate frequency of oscillation?', '7.1 MHz', ['5.0 MHz', '3.6 MHz', '10.1 MHz'], 'The two capacitors are in series: C = (100 × 100)/(100 + 100) = 50 pF. f = 1/(2π√(LC)) = 1/(2π√(10 µH × 50 pF)) ≈ 7.1 MHz.');
cq('P-07', 'E', 'Which type of AM modulator generates the AM wave at a small power level and then needs linear amplification?', 'Low-level modulator', ['High-level collector modulator', 'Class C series modulator', 'Lattice ring modulator'], 'A low-level modulator works on small signals, so the AM wave must be raised by linear amplifiers. A class C stage would distort the envelope.');
cq('P-07', 'A', 'In a diode envelope detector, what causes diagonal clipping?', 'An RC time constant too long to follow the falling envelope', ['An RC time constant so short that carrier ripple appears', 'A modulation index below 10%', 'A local oscillator that drifts'], 'If the load capacitor discharges too slowly it cannot follow fast envelope changes, so the output is clipped on a diagonal line.');
cq('P-07', 'A', 'Why can a simple diode detector not recover DSB-SC or SSB signals?', 'There is no carrier to form an envelope, so a locally generated carrier is needed', ['Diodes cannot rectify RF signals', 'Those signals have constant amplitude', 'Their bandwidth is too wide for the diode capacitance'], 'The envelope of DSB-SC or SSB does not follow the message. Synchronous (product) detection re-inserts a carrier of the correct frequency and phase.');
cq('P-08', 'E', 'At 100% modulation, what fraction of the total power in conventional AM sits in the carrier?', 'Two-thirds (66.7%)', ['One-third', 'One-half', 'All of it'], 'Pt = Pc(1 + m²/2) = 1.5 Pc at m = 1, so the carrier holds Pc/Pt = 2/3 and carries no information.');
cq('P-08', 'A', 'An SSB voice transmitter produces 120 V peak-to-peak across a 50 Ω load. What is the peak envelope power?', '36 W', ['72 W', '288 W', '18 W'], 'Vpeak = 60 V, Vrms = 42.4 V, PEP = V²/R = 1800/50 = 36 W (equivalently Vp²/2R).');
cq('P-08', 'A', 'Which ITU emission designation describes conventional double-sideband full-carrier AM telephony?', 'A3E', ['J3E', 'F3E', 'R3E'], 'A = amplitude modulation with double sideband and full carrier, 3 = one analog channel, E = telephony. J3E is SSB with suppressed carrier.');
cq('P-10', 'E', 'What does a varactor diode do in a direct FM modulator?', 'It acts as a voltage-variable capacitor that pulls the oscillator frequency', ['It rectifies the carrier', 'It limits the amplitude of the FM wave', 'It multiplies the frequency by an integer'], 'The message voltage changes the diode capacitance, which shifts the oscillator tank frequency in step with the message.');
cq('P-10', 'A', 'Why do many transmitters use a crystal-controlled phase modulator followed by frequency multipliers?', 'Indirect FM keeps crystal stability, and the multipliers raise the small deviation', ['Multipliers lower the noise figure', 'Phase modulators give more deviation than varactors', 'It removes the need for pre-emphasis'], 'A phase modulator gives only a small deviation but the carrier stays crystal-stable. Multipliers scale both carrier and deviation up to the wanted values.');
cq('P-10', 'A', 'In a PLL FM demodulator, which signal is the recovered message?', 'The error (control) voltage that steers the VCO', ['The VCO output frequency', 'The reference crystal output', 'The carrier ripple at the phase detector'], 'The loop keeps the VCO locked to the incoming FM signal, so the control voltage needed to do that is a copy of the modulating signal.');
cq('M-01', 'E', 'Which device removes accumulated noise from a digital link by deciding each bit and re-sending a clean pulse?', 'Regenerative repeater', ['Linear amplifier', 'Equalizer', 'Compander'], 'A regenerator makes a hard decision on each symbol and retransmits a fresh pulse, so noise is not amplified along the path.');
cq('M-01', 'A', 'What does the channel encoder do in a digital communication system?', 'Adds controlled redundancy so errors can be detected or corrected', ['Removes redundancy to compress the source', 'Converts bits into carrier waveforms', 'Samples the analog message'], 'The source encoder removes redundancy, the channel encoder adds structured redundancy, and the modulator maps the coded bits to waveforms.');
cq('M-01', 'A', 'Which is a typical disadvantage of digital transmission compared with analog?', 'It generally needs more bandwidth and tight synchronization', ['It cannot be regenerated', 'It accumulates noise at each repeater', 'It cannot be multiplexed'], 'Digital signals can be regenerated and multiplexed easily, but they need more bandwidth, careful synchronization, and they degrade abruptly rather than gracefully.');
cq('M-02', 'E', 'In pulse-width modulation, which pulse parameter carries the message?', 'Pulse width (duration)', ['Pulse amplitude', 'Pulse position', 'Pulse polarity'], 'PWM keeps the amplitude constant and varies the duration of each pulse with the sample value. PPM varies the position.');
cq('M-02', 'A', 'A 3.4 kHz voice signal is sent by PAM. What is the minimum sampling rate?', '6.8 kHz', ['3.4 kHz', '1.7 kHz', '13.6 kHz'], 'Nyquist: fs ≥ 2 fmax = 2 × 3.4 kHz = 6.8 kHz.');
cq('M-02', 'A', 'How does flat-top sampling differ from natural sampling?', 'Flat-top holds each sample amplitude constant for the pulse duration', ['Flat-top uses a higher sampling rate', 'Natural sampling holds the amplitude constant', 'Flat-top needs no low-pass filter at the receiver'], 'Natural sampling lets the pulse top follow the signal. Flat-top uses a sample-and-hold circuit so each pulse has a flat amplitude.');
cq('M-03', 'E', 'A PCM system has a resolution (step size) of 1 V. What is the maximum quantization error?', '0.5 V', ['1 V', '0.25 V', '2 V'], 'A sample is rounded to the nearest level, so the error is at most half a step: 0.5 V.');
cq('M-03', 'A', 'How many magnitude bits (sign bit excluded) are needed for a dynamic range of 255?', '8', ['7', '9', '255'], 'DR = 2ⁿ − 1, so 255 = 2ⁿ − 1 and n = 8.');
cq('M-03', 'A', 'A signal band-limited to 5 kHz is sampled at the Nyquist rate and coded with 10 bits per sample. What is the PCM bit rate?', '100 kb/s', ['50 kb/s', '10 kb/s', '200 kb/s'], 'fs = 2 × 5 kHz = 10 kHz, and 10 000 samples/s × 10 bits = 100 kb/s.');
cq('M-04', 'E', 'How many bits does basic delta modulation send for each sample?', '1 bit', ['2 bits', '4 bits', '8 bits'], 'DM sends a single bit saying whether the staircase approximation should step up or down.');
cq('M-04', 'A', 'Slope overload in delta modulation happens when:', 'The input changes faster than one step per sample can follow', ['The sampling rate is far above the Nyquist rate', 'The step size is much larger than a slowly varying input needs', 'The quantizer has too many levels'], 'With a fixed step Δ, the staircase can climb at most Δ per sample. A steeper input leaves it behind (slope overload). A step that is too big for a flat input causes granular noise.');
cq('M-04', 'A', 'What does ADPCM do that plain DPCM does not?', 'It adapts the quantization step size', ['It transmits absolute sample values', 'It always uses 1 bit per sample', 'It samples below the Nyquist rate'], 'ADPCM predicts each sample and changes the step size according to the signal, lowering the bit rate for a given signal-to-noise ratio.');
cq('M-05', 'E', 'Which carrier parameter is switched between two values in binary FSK?', 'Frequency', ['Amplitude', 'Phase', 'Pulse width'], 'Binary FSK sends the mark and space frequencies for logic 1 and 0.');
cq('M-05', 'A', 'A binary FSK system uses a mark of 41 kHz and a space of 39 kHz at 3 kb/s. What is the peak frequency deviation?', '1 kHz', ['2 kHz', '3 kHz', '0.5 kHz'], 'Δf = |fm − fs|/2 = |41 − 39|/2 = 1 kHz.');
cq('M-05', 'A', 'What minimum bandwidth is needed to send 10 kb/s with binary ASK?', '10 kHz', ['5 kHz', '20 kHz', '40 kHz'], 'For binary ASK, N = 1, so baud = fb = 10 kbaud and Bmin = fb/N = 10 kHz.');
cq('M-09', 'E', 'In bipolar AMI, how are binary 1s sent?', 'As pulses of alternating polarity', ['As positive pulses only', 'As zero volts', 'As a mid-bit transition'], 'AMI sends 0 as zero volts and alternates the polarity of successive 1s, which removes the DC component.');
cq('M-09', 'A', 'Which feature of Manchester coding makes clock recovery easy?', 'A transition in the middle of every bit', ['A constant DC level', 'Three voltage levels', 'Fewer transitions than NRZ'], 'Manchester always has a mid-bit transition, so the receiver can extract a clock. The cost is twice the bandwidth of NRZ.');
cq('M-09', 'A', 'Why is unipolar signaling a poor choice for long cables?', 'It has a nonzero DC component and baseline wander', ['It needs three voltage levels', 'It has no zero level', 'It doubles the baud rate'], 'Unipolar uses a single polarity, so the average level is not zero. AC-coupled links then suffer baseline wander.');
cq('M-10', 'E', 'An event has a probability of 1/8. How much information does its occurrence carry?', '3 bits', ['8 bits', '1.5 bits', '0.125 bits'], 'I = log₂(1/p) = log₂ 8 = 3 bits. Rarer events carry more information.');
cq('M-10', 'A', 'A source emits four symbols with probabilities 1/2, 1/4, 1/8 and 1/8. What is its entropy?', '1.75 bits/symbol', ['2 bits/symbol', '1.5 bits/symbol', '1.25 bits/symbol'], 'H = Σ p log₂(1/p) = 0.5(1) + 0.25(2) + 0.125(3) + 0.125(3) = 1.75 bits/symbol.');
cq('M-10', 'A', 'A noiseless 3 kHz channel carries 8-level signals. What is the Nyquist maximum bit rate?', '18 kb/s', ['9 kb/s', '6 kb/s', '24 kb/s'], 'C = 2B log₂L = 2 × 3000 × log₂ 8 = 18 000 b/s.');
cq('M-11', 'E', 'Which type of compression lets the receiver recover the original data exactly?', 'Lossless compression', ['Lossy compression', 'Perceptual coding', 'Psychovisual coding'], 'Lossless methods (ZIP, PNG, Huffman) are exactly reversible. Lossy methods such as JPEG and MP3 discard information the senses barely notice.');
cq('M-11', 'A', 'In Huffman coding, which symbols receive the shortest codewords?', 'The most probable symbols', ['The least probable symbols', 'The alphabetically first symbols', 'Only symbols with equal probability'], 'Huffman coding builds a tree from the two least probable symbols upward, so frequent symbols end up near the root with short codes.');
cq('M-11', 'A', 'What is the average codeword length of the Huffman code for probabilities 0.5, 0.25 and 0.25?', '1.5 bits/symbol', ['1 bit/symbol', '2 bits/symbol', '1.75 bits/symbol'], 'Codeword lengths are 1, 2 and 2: 0.5(1) + 0.25(2) + 0.25(2) = 1.5 bits/symbol, which equals the entropy.');
cq('M-15', 'E', 'Which multiple-access method gives each user a unique frequency band separated by guard bands?', 'FDMA', ['TDMA', 'CDMA', 'Statistical TDM'], 'FDMA divides the available spectrum into narrower channels. TDMA divides time and CDMA uses codes.');
cq('M-15', 'A', 'A 12.5 MHz allocation has a 10 kHz guard band at each edge and 30 kHz channels. How many FDMA channels fit?', '416', ['312', '417', '833'], 'N = (Bt − 2Bguard)/Bc = (12 500 − 20)/30 = 416 channels.');
cq('M-15', 'A', 'In CDMA, how does a receiver pick one user out of the composite signal?', 'By correlating with that user\'s unique spreading code', ['By tuning to a unique frequency slot', 'By waiting for the user\'s time slot', 'By detecting a unique carrier phase only'], 'All users share the band and time. Each signal is spread with its own chip sequence, and correlating with the matching code recovers that user.');
cq('D-01', 'E', 'Which element of a protocol defines the format and order in which data is presented?', 'Syntax', ['Timing', 'Semantics', 'Flow control'], 'Syntax is the structure and order of the data. Semantics is its meaning, and timing covers when and how fast it is sent.');
cq('D-01', 'A', 'Which organization publishes the Ethernet (802.3) and Wi-Fi (802.11) standards?', 'IEEE', ['ITU-T', 'ISO', 'TIA'], 'The IEEE 802 committee writes the LAN and WLAN standards, including 802.3 Ethernet and 802.11 wireless LANs.');
cq('D-01', 'A', 'Which body issues recommendations such as the V-series modem standards and G.694 wavelength grids?', 'ITU-T', ['IEEE', 'ANSI', 'IETF'], 'The International Telecommunication Union Telecommunication Standardization Sector issues the V, G and X series of telecom recommendations.');
cq('D-03', 'E', 'Which mode allows two-way communication, but only one direction at a time?', 'Half duplex', ['Simplex', 'Full duplex', 'Isochronous'], 'Half duplex alternates directions (CB radio). Full duplex carries both directions at once (telephone).');
cq('D-03', 'A', 'In asynchronous serial transmission, what frames each byte?', 'A start bit (0) and one or more stop bits (1)', ['A shared clock line', 'A 64-bit preamble', 'A parity block at the end of the frame'], 'Each byte is wrapped with a start bit and stop bit(s), so the receiver can resynchronize on every character without a shared clock.');
cq('D-03', 'A', 'Why is a four-wire circuit well suited to full-duplex operation?', 'It has separate pairs for transmit and receive', ['Each pair has twice the bandwidth', 'It needs no ground reference', 'It shares one pair between both directions'], 'A two-wire circuit shares one pair for both directions. Four-wire circuits give each direction its own pair.');
cq('D-04', 'E', 'Which topology connects every device to a central switch or hub?', 'Star', ['Bus', 'Ring', 'Mesh'], 'In a star each host has its own cable to a central device. A failed cable affects only one host.');
cq('D-04', 'A', 'Which statement describes packet switching but not circuit switching?', 'Each packet may follow a dynamically chosen path', ['A dedicated path is reserved for the whole call', 'It uses setup, transfer and release phases', 'The path is fixed before data is sent'], 'Circuit switching sets up a dedicated path first. Packet switching routes each packet hop by hop using the destination address in its header.');
cq('D-04', 'A', 'A full-mesh network has 6 nodes. How many point-to-point links does it need?', '15', ['6', '12', '30'], 'Links = n(n − 1)/2 = 6 × 5 / 2 = 15.');
cq('D-05', 'E', 'How many bits does standard ASCII use for each character?', '7', ['5', '8', '16'], 'ASCII is a 7-bit code (128 characters). Baudot is 5-bit and EBCDIC is 8-bit.');
cq('D-05', 'A', 'Which character code is 8 bits wide and was developed by IBM?', 'EBCDIC', ['ASCII', 'Baudot', 'Morse'], 'EBCDIC (Extended Binary Coded Decimal Interchange Code) is an 8-bit IBM code. Morse has variable-length symbols.');
cq('D-05', 'A', 'Which encoding is backward-compatible with ASCII and uses 1 to 4 bytes per code point?', 'UTF-8', ['UTF-16', 'Baudot', 'EBCDIC'], 'UTF-8 keeps the first 128 code points identical to ASCII and extends to all Unicode code points with up to four bytes.');
cq('D-07', 'E', 'Which two signal lines does an I²C bus use?', 'SDA (data) and SCL (clock)', ['TX and RX', 'MOSI and MISO', 'D+ and D−'], 'I²C is a two-wire synchronous bus: serial data (SDA) and serial clock (SCL).');
cq('D-07', 'A', 'Which standard uses balanced differential signaling on a line shared by several drivers (multidrop)?', 'RS-485', ['RS-232', 'SPI', 'UART'], 'RS-485 is a balanced, multidrop standard. RS-232 is unbalanced and point-to-point.');
cq('D-07', 'A', 'On an RS-232 line, what is the idle (MARK) condition?', 'A negative voltage with respect to common', ['A positive voltage', '0 V', '+5 V TTL high'], 'RS-232 logic 1 (MARK, idle) is a negative voltage and logic 0 (SPACE) is positive, typically ±3 V to ±25 V.');
cq('D-08', 'E', 'What does a modem do?', 'Modulates digital data onto an analog line and demodulates it back', ['Routes packets between networks', 'Assigns IP addresses', 'Filters traffic by MAC address'], 'Modem stands for modulator–demodulator. It lets digital data cross a medium built for analog signals.');
cq('D-08', 'A', 'Which access technology delivers data over a cable-TV coaxial network?', 'Cable modem', ['DSL', 'ISDN', 'V.90 dial-up'], 'A cable modem connects the computer to the cable-TV line. DSL uses telephone copper, and V.90 uses the dial-up voice channel.');
cq('D-08', 'A', 'Which dial-up technology reached about 56 kb/s over ordinary telephone lines?', 'V.90 (X2)', ['ISDN BRI at 128 kb/s', 'Bell 103 at 300 b/s', 'Cable modem at tens of Mb/s'], 'V.90 (and the earlier X2) delivered up to 56 kb/s downstream over analog voice lines.');
cq('D-12', 'E', 'What does each VLAN form?', 'A separate broadcast domain', ['A separate physical switch', 'A separate IP routing table', 'A separate collision domain only'], 'A VLAN is a logical Layer 2 partition. Broadcasts stay inside it, even when it spans several switches.');
cq('D-12', 'A', 'How do hosts in different VLANs communicate?', 'Through a router (Layer 3 device)', ['Directly through the switch MAC table', 'Through a hub', 'They never can'], 'VLANs are isolated at Layer 2, so inter-VLAN traffic must be routed.');
cq('D-12', 'A', 'Which port type carries the traffic of several VLANs between switches using tags?', 'Trunk port', ['Access port', 'Console port', 'Mirror port'], 'An access port carries one VLAN, usually untagged. A trunk carries many VLANs, each frame tagged (IEEE 802.1Q).');
cq('D-16', 'E', 'Which protocol translates names such as www.example.com into IP addresses?', 'DNS', ['DHCP', 'SMTP', 'FTP'], 'The Domain Name System maps host names to IP addresses.');
cq('D-16', 'A', 'Which application protocol uses TCP port 21 for its control connection?', 'FTP', ['Telnet', 'SMTP', 'DNS'], 'FTP uses TCP port 21 for control and port 20 for data. Telnet uses 23, SMTP 25 and DNS 53.');
cq('D-16', 'A', 'Which protocol automatically gives hosts an IP address, mask and default gateway?', 'DHCP', ['DNS', 'NAT', 'Telnet'], 'A DHCP server leases addresses and configuration to clients, so hosts need no manual setup.');
cq('D-17', 'E', 'Which three goals make up the CIA triad of network security?', 'Confidentiality, integrity, availability', ['Control, identity, authorization', 'Confidentiality, identity, accounting', 'Cryptography, integrity, authentication'], 'Confidentiality keeps data secret, integrity keeps it unaltered, and availability keeps it reachable.');
cq('D-17', 'A', 'Which type of cryptography uses one shared secret key for both encryption and decryption?', 'Symmetric encryption', ['Asymmetric encryption', 'Hashing', 'Digital signature'], 'Symmetric ciphers (Caesar, AES) share one key. Asymmetric ciphers use a public/private key pair.');
cq('D-17', 'A', 'What makes a hash function useful for checking integrity?', 'It is one-way and produces a fixed-length digest', ['It can be reversed with the key', 'Its output is as long as the input', 'It uses a public/private key pair'], 'A hash maps any input to a fixed-size digest that cannot practically be reversed, so a changed message gives a different digest.');
cq('T-01', 'E', 'Which transmission line is unbalanced?', 'Coaxial cable', ['Twin lead', 'Open-wire line', 'Twisted pair'], 'In coax the center conductor carries the signal and the outer conductor is at ground potential. Twin lead, open wire and twisted pair are balanced.');
cq('T-01', 'A', 'A coaxial cable has a dielectric constant of 2.3. What is its velocity factor?', '0.66', ['0.43', '1.52', '2.3'], 'Vf = 1/√εr = 1/√2.3 ≈ 0.66.');
cq('T-01', 'A', 'Which line loss rises with frequency because current crowds toward the conductor surface?', 'Conductor loss from skin effect', ['Corona', 'Coupling loss', 'Dielectric breakdown'], 'At high frequency the current flows in a thin outer skin, raising effective resistance and the I²R loss.');
cq('T-04', 'E', 'What does a TDR measure to locate an open or short in a cable?', 'The round-trip time of the reflected pulse', ['The cable\'s DC resistance', 'The VSWR at one frequency only', 'The attenuation in dB per metre'], 'A pulse is sent down the cable, and the delay of the reflection from the discontinuity gives its distance.');
cq('T-04', 'A', 'A TDR pulse travels in a cable at 0.8c, and the reflection returns after 1 µs. How far away is the fault?', '120 m', ['240 m', '60 m', '300 m'], 'd = vt/2 = (0.8 × 3×10⁸ × 1×10⁻⁶)/2 = 120 m. The division by 2 accounts for the round trip.');
cq('T-04', 'A', 'How does a stripline differ from a microstrip?', 'The conductor sits between two ground planes, which reduces radiation', ['A stripline has no ground plane', 'A stripline is used only below 300 MHz', 'A microstrip uses a twisted pair'], 'A microstrip is a trace over one ground plane. A stripline is sandwiched between two, so it radiates less and loses less.');
cq('T-05', 'E', 'What is the characteristic impedance of free space?', '377 Ω', ['50 Ω', '75 Ω', '300 Ω'], 'Zs = E/H = √(μ₀/ε₀) ≈ 377 Ω.');
cq('T-05', 'A', 'An isotropic antenna radiates 100 W. What is the power density 1000 m away?', '7.96 µW/m²', ['31.8 µW/m²', '100 µW/m²', '15.9 µW/m²'], 'P = Pt/(4πR²) = 100/(4π × 10⁶) ≈ 7.96 × 10⁻⁶ W/m².');
cq('T-05', 'A', 'The distance from an isotropic source doubles. How does the power density change?', 'It falls to one quarter (−6 dB)', ['It falls to one half (−3 dB)', 'It falls to one eighth (−9 dB)', 'It stays the same'], 'The wavefront area grows with R², so density follows the inverse-square law: (1/2)² = 1/4.');
cq('T-06', 'E', 'Which phenomenon bends a radio wave as it passes into a medium of different density?', 'Refraction', ['Reflection', 'Diffraction', 'Interference'], 'The wave speed depends on the medium, so the wavefront changes direction at the boundary.');
cq('T-06', 'A', 'Which effect lets radio waves bend around the edge of a hill or building?', 'Diffraction', ['Refraction', 'Absorption', 'Polarization'], 'Diffraction redistributes energy around the edge of an opaque object (Huygens\' principle), so some signal reaches the shadow region.');
cq('T-06', 'A', 'A radio wave strikes a perfect conductor. What is the magnitude of the reflection coefficient?', '1', ['0', '0.5', '377'], 'A perfect conductor reflects all the incident power, so |Γ| = 1.');
cq('T-11', 'E', 'Which antenna is also known as the Hertz antenna?', 'Half-wave dipole', ['Marconi vertical', 'Yagi-Uda array', 'Parabolic dish'], 'The half-wave dipole is the Hertz antenna. A Marconi antenna is a quarter-wave vertical over a ground plane.');
cq('T-11', 'A', 'In a Yagi-Uda array, which element is about 5% longer than the driven half-wave dipole?', 'The reflector', ['A director', 'The driven element', 'The balun'], 'The reflector is slightly longer than the driven element and the directors are slightly shorter. This makes the beam unidirectional.');
cq('T-11', 'A', 'What does a balun do at the feed point of a dipole fed by coaxial cable?', 'Converts between the balanced antenna and the unbalanced line', ['Adds 3 dB of gain', 'Converts AC to DC', 'Raises the radiation resistance to 377 Ω'], 'A balun (balanced–unbalanced transformer) keeps the dipole current symmetrical and prevents current flowing on the outside of the coax shield.');
COMPS.forEach(function (c) {
  c.chk = CQ.some(function (q) {
    return q[0] === c.id;
  });
});
export var refText = function refText(c) {
  return c.refs.map(function (r) {
    return CDECK[r.d].code + ' ' + refUnit(r.d) + ' ' + pgRange(r.p);
  }).join('; ');
};
export function cqQs() {
  return CQ.map(function (e) {
    var C = COMPS.find(function (x) {
      return x.id === e[0];
    });
    var o = S(e[1], C.unit, refText(C), C.bench || null, e[2], e[3], e[4], e[5]);
    o.lesson = e[0];
    return o;
  });
}
CDECK.FRZ = {
  code: 'Frenzel',
  name: 'Principles of Electronic Communication Systems (syllabus reference R1; PDF page numbers)',
  n: 945,
  unit: 'pages'
};
lc('T-12', 'Waveguides', 'A', "compute the cutoff frequency of a rectangular waveguide (fco = c/2a), then its guide wavelength and its phase and group velocities, and explain why the dominant mode is used and why a signal at or below cutoff does not propagate.", 'FRZ 621-625', 'T5', 'Waveguide|Waveguide cutoff frequency|Dominant mode (TE10)|Guide wavelength|Phase velocity|Group velocity', '', 'T1');
lc('T-13', 'Waveguides', 'U', "describe how probes and loops launch energy into a waveguide, and give the job of the choke joint, bends, shunt and series T sections, the hybrid (magic) T, terminations, directional couplers and cavity resonators.", 'FRZ 621-630', 'T5', 'Probe and loop coupling|Magic tee|Directional coupler|Cavity resonator|Waveguide', '');
lc('T-14', 'Antenna loading and special antennas', 'U', "explain why a shortened vertical antenna needs a loading coil or a top hat, and describe the loop, helical, bicone and corner-reflector antennas, including which of them gives circular polarization.", 'TMB 210-212;FRZ 539-540;FRZ 641-642;FRZ 648-649;FRZ 654-654', 'T6', 'Antenna loading|Loop antenna|Helical antenna|Corner reflector antenna|Polarization', '', 'T3');
lc('T-15', 'UHF and microwave antennas', 'A', "compute the gain and beamwidth of a horn and a parabolic dish antenna from their dimensions and the wavelength, and describe the horn feed, the Cassegrain feed and the patch antenna.", 'FRZ 643-648;FRZ 653-654', 'T6', 'Horn antenna|Parabolic reflector antenna|Patch antenna|Antenna gain|Beamwidth', '', 'T3');
lc('T-16', 'Public telephone network', 'A', "trace a call through the local loop, central office, trunks and signaling (SS7), and quantify the voice band, DTMF tone pairs, battery and ringing voltages and the 2-wire to 4-wire hybrid.", 'FRZ 711-718;FRZ 723-727', 'T7', 'Public switched telephone network (PSTN)|Local loop|Central office (CO)|Hybrid (2-wire to 4-wire)|DTMF|Signaling System 7 (SS7)|T1 carrier', '', 'M6');
lc('T-17', 'PBX and internet telephony', 'U', "explain what a PBX does for a business (extensions, trunks), compare traditional, IP and cloud PBX, and describe how VoIP carries a call using voice codecs such as G.711 and G.729.", 'FRZ 728-729;FRZ 735-740;DC 185-186', 'T7', 'PBX|Voice over IP (VoIP)|Voice codec (G.711, G.729)|Public switched telephone network (PSTN)', '');
lc('T-18', 'Fiber-optic principles', 'A', "apply Snell's law, the critical angle, numerical aperture and acceptance angle to a step-index fiber, compare single-mode with multimode and step-index with graded-index fiber, and total a fiber loss budget in dB.", 'FRZ 745-761', 'T8', 'Optical fiber|Total internal reflection|Numerical aperture|Acceptance angle|Single-mode and multimode fiber|Step-index and graded-index fiber|Modal dispersion|Chromatic dispersion|Optical window', 'm9', 'T4');
lc('T-19', 'Fiber-optic devices and WDM', 'U', "compare LED and laser sources, PIN and avalanche photodiodes, and describe wavelength-division multiplexing (CWDM and DWDM), the erbium-doped fiber amplifier and the passive optical network.", 'FRZ 763-771;FRZ 777-781', 'T8', 'Optical source (LED and laser diode)|Photodiode (PIN and APD)|Wavelength-division multiplexing (WDM)|Erbium-doped fiber amplifier (EDFA)|Passive optical network (PON)', 'm9');
lc('T-20', 'Structured cabling', 'U', "name the subsystems of a structured cabling system (entrance facility, backbone, horizontal, work area, telecommunications room), match UTP, fiber and coax to them, and apply the 100 m horizontal-run limit and the idea of crosstalk (NEXT).", 'TMA 16-19;TMB 29-39;FRZ 456-458;FRZ 468-469;DC 16-16', 'T9', 'Structured cabling|Unshielded twisted pair (UTP)|Crosstalk (NEXT)|Optical fiber|Characteristic impedance', '', 'T1');
lc('D-18', 'ISDN and B-ISDN', 'U', "describe the ISDN basic and primary rate interfaces (2B+D, 23B+D, 30B+D), the B and D channels, and how B-ISDN uses ATM cells of 53 bytes.", 'DC 499-502;DC 14-14', 'D6', 'ISDN|Asynchronous transfer mode (ATM)|T1 carrier|E1 carrier', 'm17', 'M6');
lc('D-19', 'SONET and SDH', 'A', "compute SONET line rates from the STS-1 rate of 51.84 Mb/s (OC-n = n \xD7 51.84), relate OC-n to SDH STM levels, and describe the frame, the add-drop multiplexer and ring protection.", 'DC 511-512;FRZ 577-579', 'D6', 'SONET|Optical carrier (OC-n)|Add-drop multiplexer (ADM)|Time-division multiplexing (TDM)|T1 carrier', '', 'M6');
lc('D-20', 'SNA and network classes', 'U', "place IBM's Systems Network Architecture beside the OSI model, contrast proprietary with open architectures, and classify a network as LAN, MAN, WAN or GAN by its reach and data rate.", 'DC 28-36;DC 62-64;DC 115-118', 'D7', 'Systems Network Architecture (SNA)|OSI model|Local area network (LAN)|Metropolitan area network (MAN)|Wide area network (WAN)|Global area network (GAN)', '', 'D1');
cq('T-12', 'E', 'A rectangular waveguide behaves like which kind of filter?', 'A high-pass filter', ['A low-pass filter', 'A band-pass filter', 'A band-stop filter'], 'Above its cutoff frequency it carries energy; at and below the cutoff it does not.');
cq('T-12', 'A', 'A rectangular waveguide has an inside width a = 0.7 in (0.01778 m). What is its cutoff frequency for the dominant mode?', '8.44 GHz', ['16.9 GHz', '4.22 GHz', '5.62 GHz'], 'fco = c/2a = 300/(2 × 0.01778) = 8436 MHz, about 8.44 GHz. Forgetting the factor 2 gives 16.9 GHz.');
cq('T-12', 'D', 'A signal above cutoff travels down a waveguide. Which statement is correct?', 'The phase velocity is above c, the group velocity is below c, and vp × vg = c²', ['Both velocities are below c', 'Both velocities equal c', 'The group velocity is above c and the phase velocity is below c'], 'vp = c/√(1 − (fc/f)²) is above c, vg = c√(1 − (fc/f)²) is below c. Energy and information travel at vg, so nothing exceeds c.');
cq('T-13', 'E', 'Why is a launching probe placed one quarter wavelength from the closed end of a waveguide?', 'The wave reflected from the closed end returns in phase and adds to the forward wave', ['It sets the cutoff frequency', 'It converts TE waves to TM waves', 'It stops the wave from reaching the wall'], 'The closed end reflects with a phase reversal, and the extra half wavelength of travel (a quarter-wave each way) brings the reflection back in phase with the outgoing wave.');
cq('T-13', 'A', 'A signal enters the stem port of a shunt T. What appears at the two arms?', 'Equal signals in phase, each at half the input power', ['Equal signals 180° out of phase', 'All of the power in one arm', 'Full input power in each arm'], 'The shunt T is a power divider: the two arms get half power each and are in phase. The series T gives half power each but 180° out of phase.');
cq('T-13', 'A', 'Which waveguide device lets one antenna serve a transmitter and a receiver without the transmitter power reaching the receiver?', 'The hybrid (magic) T', ['The choke joint', 'A matched termination', 'A 90° curved section'], 'In the hybrid T the antenna is on one arm and the transmitter and receiver sit on arms that are isolated from each other.');
cq('T-14', 'E', 'A vertical antenna is made shorter than a quarter wavelength. What is added to bring it back to resonance?', 'A series loading coil', ['A shunt resistor', 'A coaxial stub open at the far end', 'A parabolic reflector'], 'The shortened antenna looks capacitive and resonates too high, so a series inductor (loading coil) cancels the extra reactance.');
cq('T-14', 'A', 'Which antenna produces circularly polarized waves?', 'The helical antenna', ['The half-wave dipole', 'The Yagi-Uda', 'The corner reflector with a dipole'], 'A helix about one-third wavelength across, wound as a coil, radiates a rotating field. Right-hand and left-hand versions do not match each other.');
cq('T-14', 'A', 'A corner reflector with a dipole feed typically gives how much gain?', '10 to 15 dB', ['0 to 2 dB', '25 to 30 dB', '40 to 50 dB'], 'The usual corner angles are 45°, 60° and 90°, with the dipole spaced 0.25 to 0.75 wavelength from the corner, for a gain of 10 to 15 dB.');
cq('T-15', 'E', 'Which feed arrangement puts a small reflector at the focal point of the dish so the waveguide run is short?', 'The Cassegrain feed', ['The helical feed', 'The folded-dipole feed', 'The corner feed'], 'The horn sits at the centre of the dish and illuminates a small reflector at the focus, which sends the energy back to the dish.');
cq('T-15', 'A', 'A parabolic dish has D = 5 m and the wavelength is 0.03 m (10 GHz). Using G = 6(D/λ)², what is the gain?', '52.2 dB', ['49.2 dB', '30.0 dB', '55.2 dB'], 'D/λ = 166.7, G = 6 × 166.7² = 166,700, and 10 log 166,700 = 52.2 dB. Using 3 in place of 6 gives 49.2 dB, and forgetting to square D/λ gives 30 dB.');
cq('T-15', 'D', 'The dish diameter is doubled at the same frequency. What happens to the gain and the beamwidth?', 'Gain rises by 6 dB and the beamwidth halves', ['Gain rises by 3 dB and the beamwidth halves', 'Gain rises by 6 dB and the beamwidth doubles', 'Gain rises by 12 dB and the beamwidth is unchanged'], 'G ∝ D², so doubling D multiplies the gain by 4 (6 dB). The beamwidth is 70λ/D, so it halves.');
cq('T-16', 'E', 'What is the voice band that the public telephone network passes?', '300 Hz to 3400 Hz', ['20 Hz to 20 kHz', '50 Hz to 8 kHz', '3 kHz to 30 kHz'], 'The telephone channel is about 300 to 3400 Hz, and it is sampled at 8 kHz in digital trunks.');
cq('T-16', 'A', 'A touch-tone (DTMF) digit is sent as which combination?', 'One low-group tone plus one high-group tone', ['One tone from a single group of twelve', 'A burst of dial pulses', 'A single tone whose frequency depends on the digit only'], 'Each key sets one of four row tones (697, 770, 852, 941 Hz) and one of four column tones (1209, 1336, 1477, 1633 Hz) at the same time.');
cq('T-16', 'A', 'What does the hybrid in a telephone set or line card do?', 'It couples the 2-wire local loop to separate transmit and receive 4-wire paths', ['It amplifies the ring signal', 'It converts voice to digital samples', 'It chooses the long-distance carrier'], 'The loop carries both directions on one pair. The hybrid separates them for the 4-wire trunk side; imperfect balance causes echo.');
cq('T-17', 'E', 'What is a PBX?', 'A private branch exchange: a switch that serves the extensions of one organization and connects them to the public network over trunks', ['A public central-office switch', 'A kind of fiber cable', 'A protocol for e-mail'], 'Extensions are the phones on the PBX. Trunks are the lines to the central office, so there are many more extensions than trunks.');
cq('T-17', 'A', 'Which codec gives toll-quality voice at 64 kb/s?', 'G.711', ['G.729a', 'G.723', 'MP3'], 'G.711 is plain 8-bit PCM at 8 kHz. G.729a is 8 kb/s and G.723 is 5.3 or 6.3 kb/s, trading quality and delay for bit rate.');
cq('T-17', 'A', 'Which PBX type is run by a service provider and reached over the internet, with no switch on the customer\'s premises?', 'Cloud (hosted) PBX', ['Traditional PBX', 'IP-PBX', 'Key system'], 'The ECE 321 deck names three types: traditional, IP-PBX and cloud PBX. A traditional PBX is on-site switching hardware, an IP-PBX switches IP calls on site, and a cloud PBX is hosted by a provider.');
cq('T-18', 'E', 'What keeps light inside the core of an optical fiber?', 'Total internal reflection at the core-cladding boundary', ['Absorption by the cladding', 'Reflection from the outer jacket', 'Diffraction around the core'], 'The core has a higher refractive index than the cladding, so rays that strike the boundary beyond the critical angle are fully reflected.');
cq('T-18', 'A', 'A fiber has n(core) = 1.48 and n(clad) = 1.46. What is its numerical aperture?', '0.24', ['0.02', '0.99', '1.47'], 'NA = √(1.48² − 1.46²) = √0.0588 = 0.242. The acceptance angle is arcsin(0.242) = 14.0°.');
cq('T-18', 'A', 'A 5 km multimode link has fiber loss 3.75 dB/km and a total of 2 dB of connector and splice loss. What is the total loss?', '20.75 dB', ['18.75 dB', '11.75 dB', '2.75 dB'], 'Fiber loss 5 × 3.75 = 18.75 dB, plus 2 dB gives 20.75 dB. Fiber loss alone is 18.75 dB.');
cq('T-19', 'E', 'Which optical source gives the narrower spectrum and the higher output power for long single-mode links?', 'The laser diode', ['The LED', 'An incandescent lamp', 'A photodiode'], 'LEDs are cheaper and longer-lived but have a wide spectrum and low power, so they suit short multimode links.');
cq('T-19', 'A', 'Which detector has internal gain and so higher sensitivity but needs a high bias voltage?', 'Avalanche photodiode (APD)', ['PIN photodiode', 'LED', 'Phototransistor with no bias'], 'The APD multiplies carriers by avalanche action. The PIN diode is simpler and cheaper and has no gain.');
cq('T-19', 'A', 'What does wavelength-division multiplexing do?', 'Sends several signals on different wavelengths over one fiber', ['Sends several signals in different time slots of one wavelength', 'Adds more cores to the cable', 'Converts light to RF before transmission'], 'Each channel has its own wavelength. Coarse WDM uses a few widely spaced channels (the first systems used 1310 and 1550 nm), while dense WDM packs many channels with spacings such as 50, 25 or 12.5 GHz.');
cq('T-20', 'E', 'What is the maximum length of a horizontal UTP channel (telecommunications room to work-area outlet) in structured cabling?', '100 m, which is 90 m of permanent cable plus patch cords', ['10 m', '55 m', '500 m'], 'Frenzel lists a 100 m cable length for every UTP category (FRZ 458). The split into a 90 m permanent link and up to 10 m of patch cords comes from the TIA-568 standard.');
cq('T-20', 'A', 'Which subsystem links the telecommunications rooms of different floors or buildings?', 'Backbone (riser) cabling', ['Horizontal cabling', 'Work-area cabling', 'Patch cords only'], 'Backbone cabling links the entrance facility, equipment room and telecommunications rooms. Horizontal cabling goes from the room to the outlet.');
cq('T-20', 'A', 'What is near-end crosstalk (NEXT)?', 'Signal from one pair coupling into a neighbouring pair at the same end as the transmitter', ['Signal loss over the cable length', 'Echo caused by a mismatched connector', 'Noise from a nearby motor'], 'Twisting the pairs reduces coupling. Higher categories (5e, 6, 6a) control NEXT more tightly and so support higher data rates.');
cq('D-18', 'E', 'What channels make up an ISDN basic rate interface (BRI)?', 'Two 64 kb/s B channels and one 16 kb/s D channel', ['Twenty-three B channels and one D channel', 'One 144 kb/s B channel', 'Thirty B channels and two D channels'], 'BRI is 2B + D = 2 × 64 + 16 = 144 kb/s of user capacity.');
cq('D-18', 'A', 'What is the line rate of the ISDN primary rate interface (PRI) in North America?', '1.544 Mb/s (23B + D)', ['2.048 Mb/s (30B + D)', '144 kb/s', '64 kb/s'], '23 × 64 + 64 = 1.536 Mb/s plus 8 kb/s framing = 1.544 Mb/s, the same as T1. The European PRI is 30B + D at 2.048 Mb/s (E1).');
cq('D-18', 'A', 'What is the size of an ATM cell?', '53 bytes: 5 bytes of header and 48 bytes of payload', ['64 bytes: 4 bytes of header and 60 of payload', '128 bytes', '1500 bytes'], 'The small fixed cell keeps delay low and switching simple. The header is 5 of the 53 bytes, about 9.4%.');
cq('D-19', 'E', 'What is the basic SONET signal rate STS-1 (OC-1)?', '51.84 Mb/s', ['1.544 Mb/s', '155.52 Mb/s', '2.048 Mb/s'], 'The frame is 810 bytes every 125 µs: 810 × 8 / 125 µs = 51.84 Mb/s.');
cq('D-19', 'A', 'What is the line rate of OC-12?', '622.08 Mb/s', ['155.52 Mb/s', '2488.32 Mb/s', '311.04 Mb/s'], 'OC-n = n × 51.84 Mb/s, so OC-12 = 622.08 Mb/s. OC-3 is 155.52 and OC-48 is 2488.32.');
cq('D-19', 'A', 'Which SDH level has the same rate as OC-3?', 'STM-1 (155.52 Mb/s)', ['STM-4', 'STM-16', 'STM-0'], 'SDH starts at STM-1 = 155.52 Mb/s = OC-3. STM-4 = OC-12 and STM-16 = OC-48.');
cq('D-20', 'E', 'Which company developed Systems Network Architecture (SNA) in 1974?', 'IBM', ['Cisco', 'Xerox', 'AT&T'], 'SNA is IBM\'s layered, proprietary architecture for its mainframe networks.');
cq('D-20', 'A', 'In the deck\'s classification, which network class covers a few thousand kilometres, up to 100 Gb/s?', 'Global area network (GAN)', ['Local area network (LAN)', 'Metropolitan area network (MAN)', 'Wide area network (WAN)'], 'LAN is about 5 to 10 km, MAN about 50 miles, WAN 100 to 1000 km, and GAN several thousand kilometres.');
cq('D-20', 'A', 'Why was SNA described as a proprietary architecture?', 'Its protocols were defined and controlled by one vendor, unlike the open OSI and TCP/IP models', ['It used encrypted frames', 'It only ran on fiber', 'It had no layers'], 'SNA has seven layers like OSI, but interworking with other vendors needed gateways such as SNA over IP.');
LESSONS.push({
  id: 'T5',
  track: 'T',
  title: 'Waveguides: cutoff, modes and components',
  len: 540,
  go: null,
  notes: [[0, 'A waveguide is a hollow metal pipe, usually rectangular, that carries microwave power above about 6 GHz with very low loss. Large coax is limited to about 1 kW, so radar and satellite transmitters use waveguide.'], [100, 'A waveguide is a high-pass filter. For the dominant mode the cutoff frequency is fco = c/2a, or 300/(2a) MHz with the inside width a in metres. The width a is a little more than half a wavelength at the lowest frequency of use.'], [210, 'At and below cutoff the wave only bounces between the side walls and nothing propagates. Frenzel takes fco = 0.7 f, so a typical operating frequency is about 1.4 fco and above. For a = 0.7 in, fco = 8.436 GHz.'], [320, 'Above cutoff, the phase velocity vp = c/√(1 − (fc/f)²) is greater than c and the group velocity vg = c√(1 − (fc/f)²) is less than c, with vp × vg = c². The guide wavelength λg = λ/√(1 − (fc/f)²) is longer than the free-space wavelength.'], [400, 'A mode is a field pattern. In TE waves the electric field is transverse to the direction of travel. The dominant mode of a rectangular guide is TE10 (Frenzel writes TE0,1 because it labels the sides the other way round).'], [470, 'Hardware: a quarter-wave probe or a loop launches the wave, a choke joint joins sections, bends use a radius over 2λ, T sections split or combine power, the hybrid (magic) T works as a duplexer, a tapered or graphite load terminates the line, a directional coupler samples power through two holes λ/4 apart, and a half-wave cavity resonator gives a Q as high as 30,000.']],
  reading: 'A standard guide of inside width 22.86 mm has fco = 6.56 GHz. At 10 GHz the ratio f/fco is 1.52, the guide wavelength is 3.98 cm against 3.00 cm in free space, vp = 3.98 × 10⁸ m/s, vg = 2.26 × 10⁸ m/s, and the TE wave impedance is about 500 Ω instead of 377 Ω. At 6 GHz the same guide is below cutoff and passes nothing.',
  sandbox: function sandbox(c) {
    return ['> waveguide --a 22.86mm --f 10GHz', 'fco = c/2a = 6.56 GHz', 'f/fco = 1.52  (above cutoff, propagates)', 'lambda0 = 3.00 cm    lambda_g = 3.98 cm', 'vp = 3.98e8 m/s    vg = 2.26e8 m/s    vp*vg = c^2', 'Z_TE = 377/sqrt(1-(fco/f)^2) = 500 ohm', '> waveguide --a 22.86mm --f 6GHz', 'f < fco: wave is evanescent, no propagation'];
  }
}, {
  id: 'T6',
  track: 'T',
  title: 'Antenna loading and microwave antennas',
  len: 540,
  go: 'm4',
  notes: [[0, 'A vertical antenna shorter than a quarter wavelength looks capacitive and resonates at too high a frequency. A series loading coil at the base or at the centre brings it back to resonance. CB and cellular antennas use this.'], [100, 'A top hat adds capacitance at the top of a short vertical. It lowers the resonant frequency in the same way, without a coil. The ECE 322 deck notes that this arrangement is impractical and heavy (TMB 212).'], [200, 'Special antennas: the corner reflector (45°, 60° or 90° reflector, dipole 0.25 to 0.75 λ from the corner, 10 to 15 dB), the loop (0.1 λ to λ, used for short range such as keyless entry), the helical antenna (circular polarization, diameter about λ/3, six to eight turns) and the bicone (omnidirectional microwave).'], [320, 'Horn gain G = 4πKA/λ² with K about 0.5 to 0.6 and A the aperture area. Horn beamwidth is about 80/(w/λ) degrees, with w the aperture width. A horn has a wide bandwidth, about 10 % of the operating frequency.'], [420, 'Parabolic dish gain G = 6(D/λ)² and beamwidth B = 70λ/D degrees. Doubling D raises the gain 6 dB and halves the beamwidth. Feeds: horn through the centre, or a Cassegrain sub-reflector. The patch antenna is a printed copper area on a board, narrow-band (about 5 to 10 %).']],
  reading: 'A 5 m dish at 10 GHz (λ = 0.03 m) has D/λ = 166.7, so G = 6 × 166.7² = 166,700, or 52.2 dB, and a beamwidth of 70/166.7 = 0.42°. That is why such a dish must be pointed with great care. A 10 × 12 cm pyramidal horn at 10 GHz with K = 0.5 has G = 4π(0.5)(0.012)/0.03² = 83.8 (Frenzel gets 83.7 by rounding π to 3.14), or 19.2 dB.',
  sandbox: function sandbox(c) {
    return ['> dish --D 5m --f 10GHz', 'lambda = 0.030 m   D/lambda = 166.7', 'G = 6(D/lambda)^2 = 166,700 = 52.2 dB', 'beamwidth = 70/(D/lambda) = 0.42 deg', '> horn --h 10cm --w 12cm --f 10GHz --K 0.5', 'G = 4*pi*K*A/lambda^2 = 83.8 = 19.2 dB'];
  }
}, {
  id: 'T7',
  track: 'T',
  title: 'The telephone network and the PBX',
  len: 540,
  go: 'm10',
  notes: [[0, 'A telephone connects to the central office (local exchange) by a two-wire twisted pair, the local loop, up to about 18,000 ft long. One central office can serve as many as 10,000 lines. The loop passes about 300 to 3400 Hz.'], [100, 'The central office supplies a battery of about −48 V dc (anything from about −20 to −80 V on hook). It sends ringing as about 90 Vrms at about 20 Hz. Touch-tone dialing (DTMF) sends one of four row tones (697, 770, 852, 941 Hz) plus one of four column tones (1209, 1336, 1477, 1633 Hz).'], [220, 'The hybrid circuit separates the two directions of the 2-wire loop into the 4-wire transmit and receive paths. The line card (SLIC) performs the BORSCHT functions: battery feed, overvoltage protection, ringing, supervision, coding, hybrid and test.'], [330, 'Hierarchy: the local exchange carrier (LEC) serves a local access and transport area (LATA), and an interexchange carrier (IXC) carries long distance between LATAs through a point of presence (POP). Trunks between offices are digital (T1, T3, SONET). Call setup uses out-of-band signaling, Signaling System 7 (SS7).'], [440, 'A PBX is a private switch for an organization: many extensions share a smaller number of trunks to the central office. Types are traditional, IP-PBX and cloud PBX. VoIP sends voice as packets using codecs such as G.711 (64 kb/s), G.729a (8 kb/s) and G.723 (5.3 or 6.3 kb/s).']],
  reading: 'Dial the digit 5 and the phone sends 770 Hz and 1336 Hz together. A decoder in the exchange identifies the row tone and the column tone and so the digit. A company with 200 desk phones may need only 20 trunks, because few people call outside at the same time. That sharing is the point of a PBX.',
  sandbox: function sandbox(c) {
    return ['> dtmf --digit 5', 'row    = 770 Hz', 'column = 1336 Hz', '> loop --state onhook', 'battery = -48 V dc, no current', '> loop --state ring', 'ringing = 90 Vrms at 20 Hz', '> codec --g711', '8000 samples/s x 8 bits = 64 kb/s'];
  }
}, {
  id: 'T8',
  track: 'T',
  title: 'Fiber optics: principles, devices and WDM',
  len: 600,
  go: 'm9',
  notes: [[0, 'Light is guided in the core of a fiber by total internal reflection: the core index n1 is higher than the cladding index n2. The critical angle is arcsin(n2/n1).'], [110, 'Numerical aperture NA = √(n1² − n2²) and the acceptance angle θA = arcsin(NA). Light entering within the acceptance cone is guided. For NA = 0.29 the acceptance angle is 16.86°.'], [220, 'Types: step-index multimode (modal dispersion is worst), graded-index multimode (reduced), single-mode step-index (modal dispersion removed). Common sizes: 62.5/125 µm (the most used multimode), 50/125 µm, and 9/125 µm single-mode. Chromatic dispersion is the spread caused by different wavelengths travelling at different speeds.'], [330, 'Loss is stated in dB/km and adds along the link: total loss = α × length + connector and splice losses. A 62.5/125 fiber is typically 3 to 5 dB/km. The low-loss windows are near 1310 nm and 1550 nm, with 850 nm used for short multimode links.'], [440, 'Sources: LEDs are cheap and wide-band (short multimode links); lasers (and VCSELs) are narrow and powerful. Detectors: the PIN photodiode is simple, the avalanche photodiode (APD) has gain but needs a higher bias.'], [530, 'Wavelength-division multiplexing puts several channels on one fiber: coarse WDM uses a few widely spaced wavelengths, dense WDM many closely spaced ones (50, 25 or 12.5 GHz). An erbium-doped fiber amplifier boosts all channels without converting to electrical form. A passive optical network (PON) splits one fiber with passive splitters (for example 1:64) to many homes.']],
  reading: 'A multimode link of 15 km with a cable of 3.75 dB/km loses 3.75 × 15 = 56.25 dB in the cable alone, which is far too much for a simple LED link. (Frenzel p.760 prints this example as a 5 km cable but multiplies by 15; the figure 56.25 dB belongs to 15 km.) A fiber with n1 = 1.48 and n2 = 1.46 has NA = 0.242 and an acceptance angle of 14.0°.',
  sandbox: function sandbox(c) {
    return ['> fiber --n1 1.48 --n2 1.46', 'critical angle = arcsin(1.46/1.48) = 80.6 deg', 'NA = sqrt(1.48^2 - 1.46^2) = 0.242', 'acceptance angle = arcsin(0.242) = 14.0 deg', '> budget --alpha 3.75 --km 5 --conn 4x0.5', 'fiber 18.75 dB + connectors 2.00 dB = 20.75 dB'];
  }
}, {
  id: 'T9',
  track: 'T',
  title: 'Structured cabling and UTP categories',
  len: 420,
  go: null,
  notes: [[0, 'Structured cabling is a standard, planned wiring layout for a building (TIA-568, from the Telecommunications Industry Association). It makes the network independent of the equipment.'], [90, 'Subsystems: entrance facility (where service providers enter), equipment room, backbone cabling (between floors and rooms), telecommunications room (patch panels and switches), horizontal cabling (room to outlet) and the work area.'], [190, 'Horizontal runs are limited to 100 m for the channel: 90 m of permanent cable plus patch cords. Cat 5 is the most common LAN cable: four twisted pairs, up to 100 Mb/s over 100 m, ending in RJ-45 connectors, with only pairs 2 (orange) and 3 (green) used for 100 Mb/s Ethernet. The deck gives Cat 5E as up to 250 Mb/s and Cat 6 as up to 550 Mb/s; Frenzel rates the categories by bandwidth in MHz instead (Cat 5 is 100 MHz). Check which table your course uses.'], [290, 'Twisting the pairs reduces crosstalk. Near-end crosstalk (NEXT) is coupling into a neighbouring pair at the transmitting end. Frenzel gives about 62 dB at 1 MHz falling to about 32 dB at 100 MHz for 100 m of Cat 5.'], [370, 'Cable run through plenum spaces (air-handling ceilings and risers) must be plenum rated: fireproof and giving off no toxic fumes. Fiber is used for backbones and long runs, because it is immune to interference and has no 100 m limit of the same kind.']],
  reading: 'A new office wing is wired with a telecommunications room on each floor. Cat 6 cable runs from the room to each outlet (no more than 90 m permanent link), fiber runs up the riser to the equipment room, and short patch cords at the patch panel connect each outlet to a switch port.',
  sandbox: function sandbox(c) {
    return ['> cabling --run 85m --cat 6', 'permanent link 85 m <= 90 m: OK', '+ 2 patch cords of 4 m = 93 m channel <= 100 m: OK', '> cabling --run 96m', 'permanent link 96 m > 90 m: NOT OK, add a closet', '> cat --5', '100 MHz, 100 Mb/s, 4 pairs, RJ-45'];
  }
}, {
  id: 'D6',
  track: 'D',
  title: 'ISDN, ATM and SONET',
  len: 540,
  go: null,
  notes: [[0, 'ISDN carries voice and data digitally end to end. Its channels are B channels (64 kb/s, user data) and D channels (signaling).'], [100, 'Basic rate interface (BRI) is 2B + D, where the D channel is 16 kb/s, for 144 kb/s of user capacity. Primary rate interface (PRI) is 23B + D at 1.544 Mb/s (T1) in North America and 30B + D at 2.048 Mb/s (E1) in Europe.'], [210, 'Broadband ISDN (B-ISDN) is built on ATM. An ATM cell is 53 bytes, 5 of header and 48 of payload, so the header costs about 9.4 %. Small fixed cells give short, predictable delay.'], [320, 'SONET (synchronous optical network) multiplexes digital streams on fiber. The basic signal STS-1 is a frame of 810 bytes (9 rows by 90 columns) every 125 µs, which is 51.84 Mb/s. The optical level OC-n runs at n × 51.84 Mb/s.'], [430, 'OC-3 = 155.52, OC-12 = 622.08, OC-48 = 2488.32 and OC-192 = 9953.28 Mb/s. SDH is the international equivalent: STM-1 = 155.52 Mb/s, STM-4 = 622.08, STM-16 = 2488.32. One STS-1 carries 28 DS1 or one DS3. Add-drop multiplexers (ADMs) in a ring let traffic be inserted or removed, and reroute the other way round the ring if the fiber is cut.']],
  reading: 'One byte in every 125 µs frame is 8 bits × 8000 frames/s = 64 kb/s, a DS0 voice channel. That is why SONET frames are 125 µs long: they match the 8 kHz voice sampling rate. For OC-48: 48 × 51.84 = 2488.32 Mb/s, the same as STM-16.',
  sandbox: function sandbox(c) {
    return ['> sonet --level 1', 'frame = 810 bytes per 125 us', 'rate = 810 x 8 / 125e-6 = 51.84 Mb/s', '> sonet --oc 12', 'rate = 12 x 51.84 = 622.08 Mb/s', '> isdn --bri', '2 x 64 + 16 = 144 kb/s', '> isdn --pri --t1', '23 x 64 + 64 = 1536 kb/s + 8 kb/s framing = 1.544 Mb/s'];
  }
}, {
  id: 'D7',
  track: 'D',
  title: 'SNA and network classes',
  len: 420,
  go: null,
  notes: [[0, 'Systems Network Architecture (SNA) is IBM\'s layered network architecture, introduced in 1974 for its mainframe networks. It is proprietary: IBM defined and controlled it.'], [90, 'SNA has seven layers that match the OSI model: physical control (physical), data link control (data link), path control (network), transmission control (transport), data flow control (session), presentation services (presentation) and transaction services (application).'], [190, 'Open architectures such as OSI and TCP/IP are published standards that many vendors implement. SNA traffic can be carried over IP networks with gateways (SNA over IP).'], [280, 'Networks are classed by reach and rate. In the deck: LAN about 5 to 10 km at 10 to 100 Mb/s, MAN about 50 miles at 1.5 to 150 Mb/s, WAN 100 to 1000 km at 1.5 Mb/s to 2.4 Gb/s, and GAN several thousand kilometres at up to 100 Gb/s.'], [360, 'The classes overlap in practice and the figures date from the deck. Use them to place a network, then ask who owns the links and how many sites are served.']],
  reading: 'A bank branch office LAN connects to the head-office mainframe through a WAN. In the 1980s the link would have run SNA; today the same transactions run over TCP/IP. The class of a network (LAN, MAN, WAN or GAN) tells you its scale, not its protocol.',
  sandbox: function sandbox(c) {
    return ['> map --sna --osi', 'Physical control      -> Physical', 'Data link control     -> Data link', 'Path control          -> Network', 'Transmission control  -> Transport', 'Data flow control     -> Session', 'Presentation services -> Presentation', 'Transaction services  -> Application'];
  }
});
EXTRA.push(['T5', 'E', 'Why are waveguides used instead of coaxial cable for high-power microwave signals above about 6 GHz?', 'They carry much more power with very low loss', ['They are cheaper and more flexible', 'They work down to DC', 'They need no connectors'], 'Large coax is limited to about 1 kW, while a waveguide confines the field inside a hollow metal pipe with very little loss.'], ['T5', 'E', 'Which dimension of a rectangular waveguide sets its cutoff frequency?', 'The inside width a', ['The inside height b', 'The wall thickness', 'The length of the run'], 'fco = c/2a: the wider dimension is about half a wavelength at cutoff.'], ['T5', 'A', 'What happens to a signal below the waveguide cutoff frequency?', 'It is not propagated', ['It travels at the speed of light', 'It changes to a TM mode and propagates', 'It propagates with higher loss'], 'The guide is a high-pass filter: at and below cutoff the wave bounces between the walls and does not advance.'], ['T5', 'A', 'In a TE wave, the electric field is:', 'Transverse to the direction of travel', ['Along the direction of travel', 'Absent', 'Zero in the dominant mode'], 'TE means transverse electric. In TM modes it is the magnetic field that is transverse.'], ['T5', 'A', 'What is the dominant mode of a rectangular waveguide?', 'TE10', ['TM11', 'TE20', 'TM01'], 'It has the lowest cutoff frequency, c/2a, so it is the only mode that propagates over the first octave above cutoff. Frenzel labels the same mode TE0,1.'], ['T5', 'A', 'Frenzel takes the cutoff frequency as 0.7 of the operating frequency. What operating frequency does that give?', 'About 1.42 times the cutoff, and above', ['Exactly the cutoff frequency', 'Half the cutoff frequency', 'About 7 times the cutoff'], 'fco = 0.7 f gives f = fco/0.7 = 1.42 fco.'], ['T5', 'A', 'What does a cavity resonator act like?', 'A high-Q parallel resonant circuit', ['A low-pass filter with a flat response', 'A matched termination', 'A broadband amplifier'], 'A half-wave section of waveguide with closed ends resonates when its length is λ/2. Q can reach 30,000.'], ['T5', 'D', 'Why are bends in a waveguide made with a radius of more than about two wavelengths?', 'To keep reflections and loss small', ['To raise the cutoff frequency', 'To change TE waves to TM waves', 'To reduce weight'], 'Tight bends reflect energy and increase loss.'], ['T5', 'D', 'How does a directional coupler sample only the wave travelling toward the load?', 'Two coupling holes a quarter wavelength apart make the waves from the reverse direction cancel', ['A diode separates forward and reverse waves', 'A hybrid transformer reverses the phase', 'It uses a movable short circuit'], 'The two half-wave-apart paths cancel in one direction and add in the other, so the meter sees only the forward wave. Under 1 % of the power is taken.'], ['T6', 'E', 'Why is a loading coil added to a vertical antenna shorter than a quarter wavelength?', 'To cancel the capacitive reactance and bring it back to resonance', ['To raise its radiation resistance to 300 Ω', 'To change its polarization', 'To make it directional'], 'The short antenna looks capacitive and resonates too high. A series inductor cancels the reactance.'], ['T6', 'A', 'Where can a loading coil be placed on a vertical antenna?', 'At the base or at the centre of the conductor', ['Only at the top', 'Only inside the feed line', 'Only at the ground screws'], 'CB antennas use a centre coil. Cellular antennas use a built-in spring-like coil.'], ['T6', 'A', 'What does a top hat on a short vertical antenna add?', 'Capacitance, which lowers the resonant frequency', ['Inductance, which raises the resonant frequency', 'Resistance to match the line', 'A reflector surface'], 'Top hat loading adds capacitance at the top of the antenna.'], ['T6', 'E', 'Which antenna is widely used when an omnidirectional microwave pattern is needed?', 'The bicone', ['The parabolic dish', 'The pyramidal horn', 'The helical antenna'], 'The bicone is fed through a circular waveguide and radiates equally in all directions in azimuth.'], ['T6', 'A', 'A 10 cm by 12 cm pyramidal horn operates at 10 GHz. With K = 0.5, G = 4πKA/λ². What is the gain?', '19.2 dB', ['9.2 dB', '83.8 dB', '22.2 dB'], 'A = 0.012 m², λ = 0.03 m: G = 4π(0.5)(0.012)/0.0009 = 83.8, and 10 log 83.8 = 19.2 dB.'], ['T6', 'A', 'A 5 ft dish operates at 15 GHz. What is its gain using G = 6(D/λ)²?', '45.4 dB', ['22.7 dB', '52.2 dB', '34.8 dB'], 'D = 1.524 m, λ = 0.02 m, D/λ = 76.2, G = 6 × 76.2² = 34,840, and 10 log 34,840 = 45.4 dB. The beamwidth is 70/76.2 = 0.92°.'], ['T6', 'D', 'Why must helical antennas at both ends of a link have the same sense of circular polarization?', 'A right-hand circular wave is not picked up by a left-hand circular antenna', ['The turns would cancel the carrier', 'The two ends would then have different gains', 'The beamwidth would double'], 'Opposite senses reject each other. A circularly polarized wave can, however, be received by a linear antenna.'], ['T7', 'E', 'What is the local loop?', 'The twisted pair between the subscriber and the central office', ['The trunk between two central offices', 'The cable inside the telephone set', 'The ring inside a PBX'], 'The local loop is the two-wire line to the local exchange.'], ['T7', 'E', 'What dc voltage does the central office supply to a telephone line?', 'About −48 V', ['About +5 V', 'About 120 V dc', 'About −1.5 V'], 'The battery is nominally −48 V and can lie between about −20 V and −80 V on hook.'], ['T7', 'A', 'What is the ringing signal on a telephone line?', 'About 90 Vrms at about 20 Hz', ['About 48 V dc', 'About 12 V at 1 kHz', 'About 5 Vrms at 400 Hz'], 'The central office sends a 90 Vrms ac signal at about 20 Hz to ring the bell.'], ['T7', 'A', 'Which pair of tones is sent for the digit 5 on a DTMF keypad?', '770 Hz and 1336 Hz', ['697 Hz and 1336 Hz', '770 Hz and 1209 Hz', '852 Hz and 1477 Hz'], 'Digit 5 is in the second row (770 Hz) and second column (1336 Hz).'], ['T7', 'A', 'About how many telephone lines can a single central office serve?', 'As many as 10,000', ['About 100', 'About 1000', 'About one million'], 'Subscribers are identified by the last four digits of the number, 0000 to 9999.'], ['T7', 'A', 'Which carrier carries long-distance traffic between LATAs?', 'The interexchange carrier (IXC)', ['The local exchange carrier (LEC)', 'The central office itself', 'The PBX'], 'The LECs serve a LATA. The IXC connects LATAs through a point of presence.'], ['T7', 'A', 'What does Signaling System 7 (SS7) do?', 'Carries call setup, routing and service signaling between exchanges, separate from the voice', ['Converts voice to PCM', 'Rings the telephone bell', 'Balances the hybrid'], 'SS7 is the out-of-band signaling system used in the United States and most of the world.'], ['T7', 'A', 'Which list gives the seven BORSCHT functions of the subscriber line interface?', 'Battery, overvoltage protection, ringing, supervision, coding, hybrid, test', ['Battery, oscillator, ringing, switching, coding, hybrid, tuning', 'Bias, overvoltage, routing, supervision, compression, hybrid, timing', 'Battery, ringing, signaling, switching, coding, hybrid, trunking'], 'BORSCHT is B-O-R-S-C-H-T: each letter is a function the line card provides.'], ['T7', 'A', 'On a PBX, which are usually fewer in number?', 'Trunks to the central office', ['Extensions (the desk phones)', 'Dial tones', 'Telephone sets in the building'], 'Extensions share the trunks, because few people call outside at the same time.'], ['T7', 'A', 'What is the bit rate of the G.711 voice codec?', '64 kb/s', ['8 kb/s', '5.3 kb/s', '128 kb/s'], 'G.711 is 8-bit PCM at 8000 samples per second. G.729a is 8 kb/s and G.723 is 5.3 or 6.3 kb/s.'], ['T7', 'D', 'What is side tone in a telephone set?', 'A small part of the speaker\'s own voice fed to the receiver, so the line does not seem dead', ['The ringing tone heard on a busy line', 'The dial tone from the central office', 'Crosstalk from a neighbouring pair'], 'The hybrid is set so that a little of the transmitter signal reaches the receiver. Without side tone the speaker has the sensation that the line is dead and tends to talk too loudly.'], ['T8', 'E', 'What keeps light in the core of an optical fiber?', 'Total internal reflection at the core-cladding boundary', ['Absorption in the cladding', 'The outer jacket reflecting light back', 'Diffraction around the core'], 'The core has a higher refractive index than the cladding.'], ['T8', 'A', 'A fiber has n(core) = 1.48 and n(clad) = 1.46. What is the critical angle?', '80.6°', ['9.4°', '14.0°', '45°'], 'θc = arcsin(1.46/1.48) = 80.6°. 14.0° is the acceptance angle and 9.4° is 90° − 80.6°.'], ['T8', 'A', 'What is the numerical aperture of a fiber with n(core) = 1.48 and n(clad) = 1.46?', '0.24', ['0.02', '0.99', '1.47'], 'NA = √(1.48² − 1.46²) = 0.242.'], ['T8', 'A', 'Which fiber suffers the most from modal dispersion?', 'Step-index multimode', ['Graded-index multimode', 'Single-mode step-index', 'All have the same'], 'Many paths of different lengths stretch the pulse. Graded-index fiber reduces this and single-mode fiber removes it.'], ['T8', 'A', 'What causes chromatic dispersion?', 'Different wavelengths travel at different speeds in the glass', ['Different paths in a multimode core', 'Bending of the cable', 'Dirty connectors'], 'The source has a spread of wavelengths, so the pulse stretches.'], ['T8', 'A', 'Which two wavelengths are the low-loss windows used for long single-mode links?', '1310 nm and 1550 nm', ['850 nm and 980 nm', '633 nm and 780 nm', '1064 nm and 1900 nm'], 'Attenuation is lowest in narrow bands centred near 1310 nm and 1550 nm. 850 nm is used for short multimode links.'], ['T8', 'A', 'A cable is rated at 3.75 dB/km. What is the total attenuation of a 15 km run?', '56.25 dB', ['18.75 dB', '3.75 dB', '0.25 dB'], 'Attenuation adds linearly: 3.75 × 15 = 56.25 dB.'], ['T8', 'A', 'What does an erbium-doped fiber amplifier (EDFA) do?', 'Amplifies the optical signal directly, without converting it to electrical form', ['Converts light to RF and re-launches it', 'Multiplexes wavelengths', 'Filters one channel out of the fiber'], 'It boosts all the WDM channels at once and avoids regeneration (OEO conversion).'], ['T8', 'A', 'In a passive optical network (PON), what divides the light among many homes?', 'A passive optical splitter, with no powered electronics in the field', ['An active optical switch', 'A coaxial tap', 'A hybrid transformer'], 'A 1:64 splitter is a typical example. The central office has the transmitter and the home has the optical network terminal.'], ['T8', 'D', 'What is the meaning of the acceptance angle of a fiber?', 'The maximum angle from the axis at which light can enter and still be guided', ['The angle at which light leaves the fiber', 'The critical angle for total internal reflection', 'The bend angle at which loss doubles'], 'Light entering within the cone of half-angle arcsin(NA) strikes the core wall beyond the critical angle.'], ['T8', 'D', 'Why is the APD more sensitive than the PIN photodiode?', 'It has internal gain from avalanche multiplication, but needs a high bias voltage', ['It has a larger area', 'It works at lower temperatures', 'It does not generate noise'], 'Gain raises sensitivity, but the avalanche process adds noise and the bias supply is high.'], ['T9', 'E', 'Which connector terminates twisted-pair LAN cable?', 'RJ-45', ['BNC', 'SC fiber', 'F-type'], 'Cat 5 and above are terminated in RJ-45 modular connectors, with four twisted pairs.'], ['T9', 'A', 'Which structured-cabling subsystem runs from the telecommunications room to the wall outlet?', 'Horizontal cabling', ['Backbone cabling', 'Entrance facility', 'Equipment room'], 'Backbone cabling runs between floors and rooms; horizontal cabling goes from the room to the work area.'], ['T9', 'A', 'What is the maximum length of a horizontal UTP channel?', '100 m (90 m of permanent cable plus patch cords)', ['10 m', '55 m', '500 m'], 'Frenzel gives 100 m for every UTP category. The 90 m permanent link rule is from TIA-568.'], ['T9', 'A', 'In Cat 5 cable carrying 100 Mb/s Ethernet, which pairs are used for the data?', 'Pair 2 (orange) and pair 3 (green)', ['Pair 1 (blue) and pair 4 (brown)', 'All four pairs, one bit each', 'Pair 1 only'], 'The deck (TMB 33) says only pairs 2 and 3 are intended for connectivity. The other two pairs are spare at 100 Mb/s.'], ['T9', 'A', 'Why are the pairs in UTP cable twisted?', 'Each wire of a pair picks up the same interference, which cancels, and crosstalk between pairs is reduced', ['It makes the cable thinner', 'It raises the characteristic impedance to 300 Ω', 'It lets the cable bend further'], 'Different twist rates in neighbouring pairs also reduce crosstalk.'], ['T9', 'A', 'What does plenum cable have to be made of?', 'Fireproof material that gives off no toxic fumes when it burns', ['A thicker copper conductor', 'A shielded jacket for EMI', 'Optical fiber only'], 'Plenums are air-handling spaces, so a fire in the cable would spread fumes through the building.'], ['T9', 'D', 'A permanent horizontal link measures 96 m. What is the problem?', 'It is over the 90 m permanent link limit, so the channel with patch cords can exceed 100 m', ['Nothing; 100 m is the limit for the permanent link', 'It is too short for Cat 6', 'It must be fiber for any run above 50 m'], 'The channel (permanent link plus patch cords) must stay within 100 m, so the permanent link is limited to 90 m.'], ['D6', 'E', 'What are the data rates of the ISDN B channel and the BRI D channel?', 'B = 64 kb/s and D = 16 kb/s', ['B = 16 kb/s and D = 64 kb/s', 'B = 144 kb/s and D = 64 kb/s', 'Both are 128 kb/s'], 'BRI is 2B + D = 2 × 64 + 16 = 144 kb/s.'], ['D6', 'A', 'What is the ISDN primary rate interface in Europe?', '30B + D at 2.048 Mb/s', ['23B + D at 1.544 Mb/s', '2B + D at 144 kb/s', '24B + D at 1.536 Mb/s'], 'The European PRI matches E1. The North American PRI is 23B + D, matching T1.'], ['D6', 'A', 'What is the size of an ATM cell?', '53 bytes, with a 5-byte header and 48 bytes of payload', ['48 bytes with no header', '64 bytes with an 8-byte header', '1500 bytes'], 'The 5-byte header is about 9.4 % of the cell.'], ['D6', 'A', 'Why does ATM use small fixed-size cells?', 'Delay is short and predictable and switching is simple to do in hardware', ['Larger packets cannot cross a fiber', 'Cells are automatically encrypted', 'The cell header can then be removed'], 'Fixed cells let a switch forward at line rate and keep voice and data timing under control.'], ['D6', 'E', 'What does SONET stand for?', 'Synchronous Optical Network', ['Standard Optical Network', 'Serial Optical Node Exchange Technology', 'Synchronous Octet Network'], 'SONET carries multiplexed digital streams over fiber.'], ['D6', 'A', 'What is the rate of the SONET STS-1 signal?', '51.84 Mb/s', ['1.544 Mb/s', '44.736 Mb/s', '155.52 Mb/s'], '810 bytes × 8 bits every 125 µs is 51.84 Mb/s.'], ['D6', 'A', 'What is the rate of OC-48?', '2488.32 Mb/s', ['622.08 Mb/s', '9953.28 Mb/s', '2048 Mb/s'], '48 × 51.84 = 2488.32 Mb/s. It is the same rate as SDH STM-16.'], ['D6', 'A', 'How many DS1 signals can an STS-1 carry?', '28', ['24', '3', '84'], 'An STS-1 carries 28 DS1 or one DS3. OC-3 carries 84 DS1 or 3 DS3.'], ['D6', 'A', 'What does a SONET add-drop multiplexer (ADM) do?', 'Inserts or removes lower-rate signals from the line without demultiplexing the whole stream', ['Regenerates the optical signal only', 'Converts SONET to Ethernet frames', 'Compresses voice'], 'ADMs on a ring let each site add or drop its own tributaries.'], ['D6', 'D', 'Why is a SONET frame 125 µs long?', 'It matches the 8 kHz voice sampling rate: one byte per frame is a 64 kb/s channel', ['It matches the length of an ATM cell', 'It is the round-trip delay of a 20 km fiber', 'It is the time of one Ethernet slot'], '8000 frames per second × 8 bits = 64 kb/s, so every byte position of the frame is a DS0 voice channel.'], ['D7', 'E', 'Which company introduced Systems Network Architecture (SNA) in 1974?', 'IBM', ['Cisco', 'Intel', 'Bell Labs'], 'SNA was IBM\'s architecture for its mainframe networks.'], ['D7', 'A', 'Which SNA layer corresponds to the OSI transport layer?', 'Transmission control', ['Path control', 'Data flow control', 'Transaction services'], 'Path control is the network layer; data flow control is the session layer.'], ['D7', 'A', 'Which SNA layer corresponds to the OSI network layer?', 'Path control', ['Transmission control', 'Data link control', 'Presentation services'], 'Path control does routing and addressing like OSI layer 3.'], ['D7', 'A', 'Which network class covers up to several thousand kilometres with data rates up to 100 Gb/s?', 'GAN (global area network)', ['LAN', 'MAN', 'WAN'], 'In the deck, LAN is 5 to 10 km, MAN about 50 miles, WAN 100 to 1000 km and GAN several thousand km.'], ['D7', 'A', 'Which class has a range of about 50 miles and rates of 1.5 to 150 Mb/s?', 'MAN (metropolitan area network)', ['LAN', 'WAN', 'GAN'], 'A MAN covers a city or campus group.'], ['D7', 'D', 'What is the main advantage of open architectures such as TCP/IP over proprietary SNA?', 'Equipment from different vendors interoperates without vendor-specific gateways', ['They have more layers', 'They are always faster', 'They do not need addressing'], 'A proprietary architecture is controlled by one vendor. Open standards are published and implemented by many.']);
GEN2.push(['T5', function () {
  var a = rint([2.0, 2.5, 3.0, 3.5, 4.0, 5.0]),
    f = 15 / a;
  return N('A', 'Waveguides', 'FRZ 622', null, "A rectangular waveguide has an inside width a = ".concat(a, " cm. What is its cutoff frequency for the dominant mode?"), f, [30 / a, 7.5 / a, 15 * a], function (x) {
    return +x.toFixed(2) + ' GHz';
  }, "fco = c/2a = 15/".concat(a, " = ").concat(+f.toFixed(2), " GHz (c = 30 cm/ns, a in cm)."));
}], ['T5', function () {
  var fc = 6.56,
    f = rint([8, 9, 10, 11, 12]),
    l0 = 30 / f,
    r = Math.sqrt(1 - Math.pow(fc / f, 2)),
    lg = l0 / r;
  return N('D', 'Waveguides', 'Formula Library', null, "A waveguide with a cutoff of 6.56 GHz carries ".concat(f, " GHz. What is the guide wavelength?"), lg, [l0, l0 * r, l0 / (r * r)], function (x) {
    return +x.toFixed(2) + ' cm';
  }, "\u03BB0 = 30/".concat(f, " = ").concat(+l0.toFixed(2), " cm; \u03BBg = \u03BB0/\u221A(1 \u2212 (fc/f)\xB2) = ").concat(+l0.toFixed(2), "/").concat(+r.toFixed(3), " = ").concat(+lg.toFixed(2), " cm."));
}], ['T6', function () {
  var D = rint([1, 2, 3, 5]),
    f = rint([4, 6, 10, 12]),
    lam = 0.3 / f,
    r = D / lam,
    G = 6 * r * r,
    dB = 10 * Math.log10(G);
  return N('A', 'Antennas', 'FRZ 646', null, "A parabolic dish of diameter ".concat(D, " m operates at ").concat(f, " GHz. Using G = 6(D/\u03BB)\xB2, what is its gain?"), dB, [dB - 3.0103, 10 * Math.log10(6 * r), dB + 3.0103], function (x) {
    return +x.toFixed(1) + ' dB';
  }, "\u03BB = 0.3/".concat(f, " = ").concat(+lam.toFixed(3), " m, D/\u03BB = ").concat(+r.toFixed(1), ", G = 6(D/\u03BB)\xB2 = ").concat(Math.round(G), ", so ").concat(+dB.toFixed(1), " dB."));
}], ['T6', function () {
  var D = rint([1, 2, 3, 5]),
    f = rint([4, 6, 10, 12]),
    lam = 0.3 / f,
    B = 70 * lam / D;
  return N('A', 'Antennas', 'FRZ 646', null, "A parabolic dish of diameter ".concat(D, " m operates at ").concat(f, " GHz. What is its beamwidth, using B = 70\u03BB/D?"), B, [B * 2, B / 2, 70 * lam], function (x) {
    return +x.toPrecision(3) + '°';
  }, "\u03BB = ".concat(+lam.toFixed(3), " m, so B = 70(").concat(+lam.toFixed(3), ")/").concat(D, " = ").concat(+B.toPrecision(3), "\xB0."));
}], ['T6', function () {
  var w = rint([8, 10, 12, 15]),
    h = rint([8, 10, 12]),
    f = rint([8, 10, 12]),
    lam = 0.3 / f,
    A = w / 100 * (h / 100),
    G = 4 * Math.PI * 0.5 * A / (lam * lam),
    dB = 10 * Math.log10(G);
  return N('A', 'Antennas', 'FRZ 644', null, "A pyramidal horn is ".concat(h, " cm by ").concat(w, " cm at ").concat(f, " GHz. With K = 0.5, G = 4\u03C0KA/\u03BB\xB2. What is the gain?"), dB, [dB + 3.0103, dB - 3.0103, 10 * Math.log10(4 * Math.PI * 0.5 * A / lam)], function (x) {
    return +x.toFixed(1) + ' dB';
  }, "A = ".concat(+A.toFixed(4), " m\xB2, \u03BB = ").concat(+lam.toFixed(3), " m, G = ").concat(+G.toFixed(1), ", so ").concat(+dB.toFixed(1), " dB."));
}], ['T8', function () {
  var p = [[1.48, 1.46], [1.50, 1.46], [1.62, 1.52], [1.46, 1.45], [1.49, 1.47]][rint([0, 1, 2, 3, 4])],
    NA = Math.sqrt(p[0] * p[0] - p[1] * p[1]),
    ang = Math.asin(NA) * 180 / Math.PI;
  return N('A', 'Fiber optics', 'FRZ 750', null, "A step-index fiber has a core index of ".concat(p[0], " and a cladding index of ").concat(p[1], ". What is its acceptance angle?"), ang, [Math.asin(p[0] - p[1]) * 180 / Math.PI, Math.asin(p[1] / p[0]) * 180 / Math.PI, 2 * ang], function (x) {
    return +x.toFixed(1) + '°';
  }, "NA = \u221A(".concat(p[0], "\xB2 \u2212 ").concat(p[1], "\xB2) = ").concat(+NA.toFixed(3), "; \u03B8A = arcsin(NA) = ").concat(+ang.toFixed(1), "\xB0."));
}], ['T8', function () {
  var a = rint([0.35, 0.5, 2.5, 3.75]),
    L = rint([5, 10, 20, 40]),
    n = rint([2, 4]),
    t = a * L + 0.5 * n;
  return N('A', 'Fiber optics', 'FRZ 760', null, "A fiber link is ".concat(L, " km long at ").concat(a, " dB/km, with ").concat(n, " connector pairs of 0.5 dB each and no splices. What is the total loss?"), t, [a * L, a * L + n, a * L - 0.5 * n], function (x) {
    return +x.toFixed(2) + ' dB';
  }, "Fiber ".concat(a, " \xD7 ").concat(L, " = ").concat(+(a * L).toFixed(2), " dB plus connectors ").concat(n, " \xD7 0.5 = ").concat(0.5 * n, " dB gives ").concat(+t.toFixed(2), " dB."));
}], ['D6', function () {
  var n = rint([3, 12, 24, 48, 192]),
    r = 51.84 * n;
  return N('A', 'SONET', 'DC 511', null, "What is the line rate of OC-".concat(n, "?"), r, [155.52 * n, 44.736 * n, 51.84 * n / 3], function (x) {
    return +x.toFixed(2) + ' Mb/s';
  }, "OC-n = n \xD7 51.84 Mb/s = ".concat(n, " \xD7 51.84 = ").concat(+r.toFixed(2), " Mb/s."));
}], ['D6', function () {
  var B = rint([100, 500, 1000, 1500]),
    n = Math.ceil(B / 48);
  return N('A', 'ATM', 'DC 502', null, "How many ATM cells are needed to carry ".concat(B, " bytes of payload? (48 payload bytes per cell)"), n, [Math.floor(B / 48), Math.ceil(B / 53), n + 1], function (x) {
    return String(Math.round(x));
  }, "".concat(B, "/48 = ").concat(+(B / 48).toFixed(2), ", rounded up to ").concat(n, " cells."));
}]);
REF2.push(['T', 'Rectangular waveguide', 'FRZ 621–625', '', ['f_{co} = c/2a;  f_{co} = 300/(2a) MHz, a in m', 'v_{p} = c/√(1 − (f_{c}/f)²);  v_{g} = c√(1 − (f_{c}/f)²);  v_{p}v_{g} = c²', 'λ_{g} = λ/√(1 − (f_{c}/f)²);  dominant mode TE_{10}']], ['T', 'Loading and microwave antennas', 'FRZ 539–540, 641–654', 'm4', ['Loading coil or top hat resonates a short vertical', 'Horn: G = 4πKA/λ², K = 0.5–0.6', 'Dish: G = 6(D/λ)², B = 70λ/D']], ['T', 'Telephone network', 'FRZ 711–729', '', ['Loop 300–3400 Hz;  −48 V battery;  ring 90 Vrms, 20 Hz', 'DTMF rows 697, 770, 852, 941 Hz;  columns 1209, 1336, 1477, 1633 Hz', 'G.711 64 kb/s;  G.729a 8 kb/s;  G.723 5.3 kb/s']], ['T', 'Fiber optics', 'FRZ 745–781', 'm9', ['NA = √(n_{1}² − n_{2}²);  θ_{A} = arcsin(NA)', 'Loss (dB) = α L + connectors + splices', 'Windows 850, 1310, 1550 nm;  62.5/125, 50/125, 9/125']], ['D', 'ISDN and SONET', 'DC 499–512', '', ['BRI = 2B + D = 144 kb/s;  PRI = 23B + D (T1) or 30B + D (E1)', 'ATM cell = 53 bytes = 5 + 48', 'OC-n = n × 51.84 Mb/s;  STM-1 = OC-3 = 155.52 Mb/s']], ['D', 'SNA and network classes', 'DC 28–36, 62–64, 115–118', '', ['SNA: path control = network, transmission control = transport', 'LAN 5–10 km;  MAN about 50 mi;  WAN 100–1000 km;  GAN thousands of km']]);
export var LS_KEY = 'comms-lms-v2';
export var INIT = {
  name: 'Learner',
  enrolled: ['P', 'M', 'D', 'T'],
  xpTracks: ['P', 'M', 'D', 'T'],
  xp: 50,
  best: {},
  cc: {},
  pr: {},
  lp: {},
  bee: {
    matches: 0,
    wins: 0,
    high: 0,
    correct: 0,
    total: 0
  }
};
