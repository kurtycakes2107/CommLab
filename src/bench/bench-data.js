// Scenarios, challenges and practice problems for modules 1-4
// Recovered from CommsLab v34 (main script lines 14310-16024).
import { DEFAULTS } from '../core/bench-defaults.js';
import { DEP, MISC } from '../practice/problem-data.js';
import { BANDS, DIG, amModel, berTheory, fmModel, linkMath, loRange, rxMath } from '../core/bench-model.js';
import { KB, besselJ, clamp, dec, fmtBps, fmtF, fmtHz, fmtW, fromDB, toDB } from '../core/units.js';
import { _objectSpread, _slicedToArray, _toConsumableArray } from '../core/helpers.js';

export var BD = {
  sec: {}
};
export var bW = DEP.sig;
BD.state = function (patch) {
  return _objectSpread(_objectSpread({}, DEFAULTS), patch);
};
BD.iso = function (b, fc) {
  return {
    band: b,
    fc: fc,
    fLO: +(fc + BANDS[b].IF).toPrecision(8),
    track: true
  };
};
BD.ctx = function (s, sel) {
  var rx = rxMath(s),
    lk = linkMath(s, s.fc),
    am = amModel(s.Vc, s.Vm),
    fm = fmModel(s.Vc, s.df, s.fmFm),
    d = DIG[s.dig];
  var esn0 = s.tieSnr ? clamp(lk.snrOut, -5, 40) : s.esn0,
    baud = s.fb / d.k;
  var modBw = s.mode === 'AM' ? 2 * s.amFm : s.mode === 'FM' ? fm.carson : 2 * baud;
  return {
    s: s,
    rx: rx,
    lk: lk,
    am: am,
    fm: fm,
    mode: s.mode,
    sel: sel,
    esn0: esn0,
    baud: baud,
    nullBw: 2 * baud,
    modBw: modBw,
    ber: berTheory(s.dig, esn0),
    ebn0: esn0 - toDB(d.k)
  };
};
BD.grid = {
  Q: [5, 300, 1],
  imgRel: [-20, 60, 1],
  vol: [0, 100, 1],
  rfGain: [0, 60, 1],
  Vc: [.5, 10, .1],
  Vm: [0, 20, .1],
  amFm: [.1, 5, .05],
  df: [.5, 75, .5],
  fmFm: [.5, 15, .5],
  fb: [1, 2000, 1, 1],
  esn0: [-2, 35, .5],
  B: [1e3, 1e9, 0, 1],
  T: [20, 1000, 1],
  Ps: [-40, 70, .5],
  dist: [.1, 40000, 0, 1],
  Gt: [-5, 40, .5],
  Gr: [-5, 40, .5],
  feed: [0, 10, .1],
  lnaG: [0, 40, .5],
  lnaNF: [.3, 10, .1],
  mixG: [-15, 10, .5],
  mixNF: [2, 20, .5],
  ifG: [0, 60, .5],
  ifNF: [1, 15, .5]
};
BD.offGrid = function (st) {
  var bad = [];
  Object.keys(BD.grid).forEach(function (k) {
    if (!(k in st)) return;
    var _BD$grid$k = _slicedToArray(BD.grid[k], 4),
      lo = _BD$grid$k[0],
      hi = _BD$grid$k[1],
      step = _BD$grid$k[2],
      log = _BD$grid$k[3],
      v = st[k];
    if (v < lo - 1e-9 || v > hi + 1e-9) bad.push(k + ' out of range ' + v);else if (!log && step && Math.abs(v / step - Math.round(v / step)) > 1e-6) bad.push(k + ' off step ' + v);
  });
  var B = BANDS[st.band];
  if (B) {
    if (st.fc < B.min - 1e-9 || st.fc > B.max + 1e-9 || Math.abs(st.fc / B.step - Math.round(st.fc / B.step)) > 1e-6) bad.push('fc ' + st.fc);
    if (st.track !== true) {
      var _loRange5 = loRange(st.band),
        _loRange6 = _slicedToArray(_loRange5, 2),
        lo = _loRange6[0],
        hi = _loRange6[1];
      if (st.fLO < lo - 1e-9 || st.fLO > hi + 1e-9 || Math.abs(st.fLO / B.step - Math.round(st.fLO / B.step)) > 1e-6) bad.push('fLO ' + st.fLO);
    }
  }
  return bad;
};
BD.search = function (f, lo, hi) {
  for (var i = 0; i < 80; i++) {
    var m = (lo + hi) / 2;
    if (f(m)) hi = m;else lo = m;
  }
  return hi;
};
BD.sec.m1 = {
  title: 'Block diagram engine',
  lim: [{
    t: 'What the diagram shows and leaves out',
    a: 'One transmitter chain and one superheterodyne receiver chain with a single frequency conversion. Every block reads its numbers from the same shared state as Sections 2 to 4, so a change in one section shows up in all of them.',
    l: 'The diagram shows how the signal flows, not how strong it is at each point: two receivers with identical blocks can differ by tens of decibels in sensitivity. Real transmitters and receivers add filters, automatic gain control, synchronisation and, for digital links, coding, scrambling and equalisation, none of which are drawn. The channel is a single free-space path with thermal noise; fading, multipath and interference are not modelled.',
    m: 'Reading the arrows as if every block had unity gain; assuming a block with no live value is unimportant (the live list shows only the quantities the simulator models); treating the mixer as an ideal multiplier when a real one also produces spurious products.'
  }]
};
BD.sec.m2 = {
  title: 'Superheterodyne control deck',
  lim: [{
    t: 'Image rejection and the preselector',
    a: 'A single tuned circuit of constant Q, centred on the received frequency, sits in front of the mixer. Its rejection of the image is IFRR = √(1 + Q²ρ²), with ρ = f_{img}/f_{RF} − f_{RF}/f_{img}.',
    l: 'Real front ends use an RF amplifier and two or three tuned circuits, so they reject the image by much more than one circuit can. Q is not constant across a band, and a very high Q narrows the response until it starts to cut the sidebands of the wanted station. The formula gives the voltage ratio of the circuit at the wanted frequency to that at the image. It says nothing about how strong the image station is, which is why the bench has a separate "image station level" control.',
    m: 'Using the high-side image formula (f_{img} = f_{RF} + 2f_{IF}) with low-side injection, where the image is f_{RF} − 2f_{IF}; putting the decibel value of IFRR inside √(1 + Q²ρ²); assuming the IF filter can remove the image, when the image has already become the IF by the time it reaches the filter.'
  }, {
    t: 'IF filter and tuning',
    a: 'The IF filter is a smooth third-order roll-off about the nominal IF (455 kHz for AM and shortwave, 10.7 MHz for FM), with the bandwidth shown on the control card. The local oscillator is an ideal sinusoid.',
    l: 'Real IF filters are ceramic, crystal or mechanical, with a flatter passband and a much steeper skirt than this model, so mistuning is punished harder in a real set. The model has no automatic gain control, no oscillator phase noise, no mixer spurious responses and no overload from strong stations. The audio level bar is a relative indication, and the speaker plays a tone with noise, not demodulated audio.',
    m: 'Treating either oscillator choice as equivalent: f_{LO} = f_{RF} + f_{IF} and f_{LO} = f_{RF} − f_{IF} both give the IF, but they put the image on opposite sides and need very different oscillator tuning ranges.'
  }]
};
BD.sec.m3 = {
  title: 'Oscilloscope and spectrum analyzer',
  lim: [{
    t: 'Amplitude modulation',
    a: 'One sinusoidal message tone, a linear modulator and a 50 Ω load. Powers use P_{c} = V_{c}²/2R.',
    l: 'Above m = 1 the envelope would need to go negative, so the carrier is cut off and harmonics of the message appear (splatter). Speech peaks far above its average level, so the working average m of a real transmitter is much lower than the peak m shown here.',
    m: 'Believing the AM bandwidth grows with m: it is 2f_{m} whatever m is. Quoting the sideband power as m²P_{c}/2: each sideband has m²P_{c}/4.'
  }, {
    t: 'Frequency modulation',
    a: 'One sinusoidal message tone and an ideal modulator. The Bessel table keeps the sideband pairs with |J_{n}| above 0.01. Carson\'s rule, B = 2(Δf + f_{m}), is used for the bandwidth.',
    l: 'Carson\'s rule is an estimate: for a single tone, 2(Δf + f_{m}) holds about 98 % of the power. It is not the same quantity as the sideband count, which keeps pairs with |J_{n}| above 0.01, so the two can disagree. For a small m it states a little more than the 2f_{m} that one sideband pair really occupies (Section 3 scenario "Narrowband FM" shows both). The FM noise advantage exists only above the receiver\'s threshold, and no threshold is modelled. Real broadcast FM also adds pre-emphasis and stereo subcarriers.',
    m: 'Taking B = 2f_{m} for every FM signal (that is the narrowband case only); expecting a free noise improvement, when wideband FM pays for it with bandwidth.'
  }, {
    t: 'Digital modulation and BER',
    a: 'Coherent detection in additive white Gaussian noise, ideal matched filtering and Gray mapping. BPSK and QPSK use the exact result Q(√(2E_{b}/N_{0})); 8-PSK and the QAM schemes use the usual nearest-neighbour approximations.',
    l: 'No fading, carrier-phase or timing error, no intersymbol interference and no error-correcting code. The approximations for 8-PSK and QAM are tight at low error rates and loose near 10^{−1}. "Null BW" is twice the symbol rate, the main-lobe width of rectangular pulses; ideal Nyquist filtering would need only the symbol rate. When the noise is linked to the link lab, the bench sets E_{s}/N_{0} equal to the link-lab SNR; strictly E_{s}/N_{0} = SNR × B/(symbol rate).',
    m: 'Comparing schemes at the same E_{s}/N_{0} instead of the same E_{b}/N_{0}; expecting a higher-order scheme to use more bandwidth (it uses less for the same bit rate, and needs more power).'
  }, {
    t: 'Scope and spectrum displays',
    a: 'The scope shows a few carrier cycles with the time axis compressed so that the envelope or phase pattern is visible. The spectrum draws the line components from the same models.',
    l: 'The carrier would be too fast to see at true scale, so the cycle counts on screen are not the real ones. Spectrum labels give offsets from f_{c}. The spectrum trace has a fixed display resolution of one 160th of the span and a fixed noise floor of \u221284 dBm that jitters at random on every redraw. Both are drawn for legibility and follow no analyzer setting (the RF Spectrum Analyzer in module 9 models those). The constellation dots are random draws that change on every update.',
    m: 'Reading the number of carrier cycles on the scope as f_{c}/f_{m}.'
  }]
};
BD.sec.m4 = {
  title: 'Link budget and noise lab',
  lim: [{
    t: 'Free-space path',
    a: 'Free-space loss between two antennas in a clear line of sight, FSPL = 32.44 + 20 log d(km) + 20 log f(MHz), with both antennas in the far field of each other.',
    l: 'Not valid for medium-wave and HF ground-wave or sky-wave paths, for paths blocked by terrain, or for urban radio where loss climbs faster than d². There is no rain or atmospheric absorption, no polarisation mismatch and no fading margin. Results for the AM and shortwave bands are therefore optimistic, and the bench states them only to show how the budget is assembled.',
    m: 'Adding 3 dB per doubling of distance (it is 6 dB); forgetting that loss also rises with frequency; entering distance in metres in a formula written for kilometres.'
  }, {
    t: 'Noise and the receiver chain',
    a: 'Thermal noise N = kTB for a source at temperature T, then the Friis cascade through four stages: feed, LNA, mixer and IF amplifier. Matched impedances, and a noise bandwidth equal to B. The feed loss counts as a passive stage at 290 K, so its noise figure equals its loss.',
    l: 'External noise (galactic, atmospheric, man-made) dominates below about 30 MHz and is not modelled. There is no image-noise folding in the mixer, no phase noise and no intermodulation. Stage gains are taken as constant over B.',
    m: 'Believing high LNA gain hides a lossy feed (the feed comes first, so its loss adds directly to the noise figure); averaging noise figures in dB instead of using the Friis sum of ratios.'
  }, {
    t: 'Shannon–Hartley capacity',
    a: 'An additive white Gaussian noise channel, Gaussian signalling and ideal coding, C = B log_{2}(1 + S/N).',
    l: 'C is an upper limit that no practical system reaches. Uncoded schemes need several decibels more S/N than the limit for a useful error rate, and modern coded systems get within a decibel or two of it. The curve flattens because noise power grows with B: for fixed signal power C approaches 1.44 P/N_{0}.',
    m: 'Reading C as the symbol rate; expecting more bandwidth to give unlimited capacity at fixed signal power.'
  }]
};
Object.assign(MISC, {
  'B1-1': {
    s: 'The local oscillator in a superheterodyne receiver runs at the same frequency as the station being received.',
    t: false,
    e: 'It runs at f_{RF} + f_{IF} (or f_{RF} − f_{IF}), so that the mixer difference product lands on the fixed IF.'
  },
  'B1-2': {
    s: 'In an FM superheterodyne receiver, a limiter and a discriminator take the place of the envelope detector.',
    t: true,
    e: 'The limiter removes amplitude noise and the discriminator turns frequency deviation into a voltage. An envelope detector would respond to amplitude, which carries no information in FM.'
  },
  'B1-3': {
    s: 'Moving the receiver farther from the transmitter changes the transmitter\'s output power.',
    t: false,
    e: 'The power amplifier output P_{s} is unchanged. Only the path loss between the antennas, and so the signal at the receiving antenna, changes.'
  },
  'B2-1': {
    s: 'The IF filter removes the image frequency.',
    t: false,
    e: 'The image mixes down to exactly the same IF as the wanted station, so by the time it reaches the IF filter the two cannot be told apart. The image must be rejected before the mixer, by the preselector.'
  },
  'B2-2': {
    s: 'Raising the IF moves the image further from the wanted station, which makes it easier to reject.',
    t: true,
    e: 'With high-side injection f_{img} = f_{RF} + 2f_{IF}. A larger IF raises ρ and so the rejection of a given tuned circuit, at the price of a harder IF filter job.'
  },
  'B2-3': {
    s: 'A preselector with a higher Q always gives a better receiver.',
    t: false,
    e: 'A higher Q rejects the image more, but the response also narrows. If it narrows below the signal bandwidth it cuts the sidebands, and it must be tracked more accurately as the receiver tunes.'
  },
  'B2-4': {
    s: 'With the oscillator below the signal (low-side injection) there is no image frequency.',
    t: false,
    e: 'There is always an image, the mirror of the signal about the oscillator frequency. With low-side injection it lies at f_{RF} − 2f_{IF} instead of above the signal.'
  },
  'B3-1': {
    s: 'Overmodulating an AM signal widens its bandwidth because the AM bandwidth is 2m f_{m}.',
    t: false,
    e: 'The AM bandwidth is 2f_{m} whatever m is. Above m = 1 the envelope is clipped and harmonics of the message spread into neighbouring channels (splatter), but the formula does not change.'
  },
  'B3-2': {
    s: 'At m = 1 about two-thirds of the transmitted AM power is in the carrier.',
    t: true,
    e: 'P_{t} = P_{c}(1 + m²/2) = 1.5P_{c}, so the carrier holds P_{c}/1.5P_{t} = 67 % of the power and the efficiency is only 33 %.'
  },
  'B3-3': {
    s: 'If the message frequency of an FM signal rises while the peak deviation is fixed, the modulation index rises too.',
    t: false,
    e: 'm = Δf/f_{m}, so a higher f_{m} lowers the index.'
  },
  'B3-4': {
    s: 'For the same bit rate, doubling the number of bits per symbol halves the symbol rate.',
    t: true,
    e: 'Symbol rate = f_{b}/k. The bandwidth needed falls in step with the symbol rate, which is why higher-order schemes save bandwidth.'
  },
  'B3-5': {
    s: '16-QAM needs less E_{b}/N_{0} than QPSK for the same bit error rate.',
    t: false,
    e: 'It packs more points into the same power, so the points sit closer together. It saves bandwidth and costs power.'
  },
  'B4-1': {
    s: 'Each doubling of distance adds 3 dB of free-space path loss.',
    t: false,
    e: 'Loss grows as d², so each doubling adds 20 log 2 = 6 dB.'
  },
  'B4-2': {
    s: 'A lossy feed cable ahead of a high-gain LNA has no effect on the system noise figure.',
    t: false,
    e: 'The first stage dominates the Friis sum. A feed with loss L has a noise figure equal to L, and the LNA cannot recover noise that is already in the signal. That is why the LNA is mounted at the antenna.'
  },
  'B4-3': {
    s: 'With the signal power fixed, Shannon capacity grows without limit as the bandwidth is increased.',
    t: false,
    e: 'Noise power N_{0}B grows with B too. The capacity tends to a ceiling of 1.44 P/N_{0}.'
  },
  'B4-4': {
    s: 'The available thermal noise power of a resistor depends on its temperature and the bandwidth, not on its resistance.',
    t: true,
    e: 'N = kTB. The open-circuit noise voltage does depend on R, but the power delivered to a matched load does not.'
  }
});
BD.sec.m1.misc = ['B1-1', 'B1-2', 'B1-3'];
BD.sec.m2.misc = ['B2-1', 'B2-2', 'B2-3', 'B2-4'];
BD.sec.m3.misc = ['B3-1', 'B3-2', 'B3-3', 'B3-4', 'B3-5'];
BD.sec.m4.misc = ['B4-1', 'B4-2', 'B4-3', 'B4-4'];
BD.sec.m1.scen = [{
  id: 's1a',
  title: 'The AM broadcast chain',
  patch: _objectSpread(_objectSpread({}, BD.iso('AM', 1.010)), {}, {
    mode: 'AM'
  }),
  sel: 'mix',
  story: 'A 1010 kHz station with a 5 V carrier and a 3 V, 1 kHz audio tone. Follow the signal along the receiver and watch the frequency fall from f_{RF} to the IF and then to audio.',
  tryit: ['Click each receiver block from left to right and read its live values.', 'In the Mixer, find f_{LO}, f_{IF} and the image f_{img}.', 'Select the Local Oscillator, then turn LO tracking off in Section 2 and drag f_{LO}: the IF block shows the mistune loss.'],
  see: function see(c) {
    return ["f_{RF} ".concat(fmtF(c.s.fc), ", f_{LO} ").concat(fmtF(c.s.fLO), ", f_{IF} ").concat(fmtF(c.rx.fIF), ", f_{img} ").concat(fmtF(c.rx.fImg)), "m = ".concat(dec(c.am.m, 2), " and the path loss is ").concat(dec(c.lk.fspl, 1), " dB over ").concat(c.s.dist, " km")];
  }
}, {
  id: 's1b',
  title: 'The FM broadcast chain',
  patch: _objectSpread(_objectSpread({}, BD.iso('FM', 98.1)), {}, {
    mode: 'FM'
  }),
  sel: 'disc',
  story: 'A 98.1 MHz station with 25 kHz peak deviation and a 5 kHz tone. The receiver uses a 10.7 MHz IF, and a limiter and discriminator replace the envelope detector.',
  tryit: ['Compare the receiver row with the AM chain: which blocks changed, and which stayed?', 'Select the Limiter, then the Discriminator, and read what each one does.', 'Open the Mixer and note how far f_{img} is from f_{RF} now that the IF is 10.7 MHz.'],
  see: function see(c) {
    return ["f_{LO} ".concat(fmtF(c.s.fLO), ", f_{IF} ").concat(fmtF(c.rx.fIF), ", f_{img} ").concat(fmtF(c.rx.fImg)), "m = ".concat(dec(c.fm.m, 2), ", Carson bandwidth ").concat(fmtHz(c.fm.carson * 1000))];
  }
}, {
  id: 's1c',
  title: 'A QPSK data link on shortwave',
  patch: _objectSpread(_objectSpread({}, BD.iso('SW', 9.5)), {}, {
    mode: 'DIG',
    dig: 'QPSK'
  }),
  sel: 'cdm',
  story: 'A 64 kb/s QPSK signal at 9.5 MHz. The detector is a coherent demodulator with a decision stage instead of an analog detector.',
  tryit: ['Select the Modulator and note the number of bits per symbol.', 'Select the Coherent Demod block and read how it decides between constellation points.', 'Change the scheme in Section 3 and watch the Modulator block follow.'],
  see: function see(c) {
    return ["".concat(c.s.dig, ": ").concat(DIG[c.s.dig].k, " bits per symbol, ").concat(dec(c.baud, 1), " kbaud"), "f_{IF} ".concat(fmtF(c.rx.fIF), ", f_{img} ").concat(fmtF(c.rx.fImg))];
  }
}];
BD.sec.m2.scen = [{
  id: 's2a',
  title: 'Mid-band AM, well tuned',
  patch: _objectSpread({}, BD.iso('AM', 1.010)),
  story: 'A station at 1010 kHz with a Q of 100. The image falls at 1920 kHz, well outside the broadcast band.',
  tryit: ['Turn LO tracking off, drag f_{LO} a few kilohertz, and watch the IF filter loss climb.', 'Lower Q to 30 and see which readout falls fastest.'],
  see: function see(c) {
    return ["f_{img} ".concat(fmtF(c.rx.fImg), ", \u03C1 = ").concat(dec(c.rx.rho, 3), ", IRR ").concat(dec(c.rx.irrDb, 1), " dB"), "Desired over image ".concat(dec(c.rx.irrDb - c.s.imgRel, 1), " dB with an image station ").concat(c.s.imgRel, " dB stronger")];
  }
}, {
  id: 's2b',
  title: 'Top of the AM band',
  patch: _objectSpread(_objectSpread({}, BD.iso('AM', 1.600)), {}, {
    Q: 30
  }),
  story: 'At 1600 kHz the image is only 910 kHz above the band edge, so ρ is small and a Q of 30 rejects it poorly.',
  tryit: ['Raise Q until the status line turns green.', 'Move f_{c} down toward 600 kHz at the same Q and compare IRR.'],
  see: function see(c) {
    return ["f_{img} ".concat(fmtF(c.rx.fImg), ", \u03C1 = ").concat(dec(c.rx.rho, 3), ", IRR ").concat(dec(c.rx.irrDb, 1), " dB"), "Desired over image ".concat(dec(c.rx.irrDb - c.s.imgRel, 1), " dB")];
  }
}, {
  id: 's2c',
  title: 'FM broadcast front end',
  patch: _objectSpread({}, BD.iso('FM', 98.1)),
  story: 'The 10.7 MHz IF puts the image 21.4 MHz above the station, which is 22 % away. ρ is larger than in the AM case but the Q of a single circuit is limited.',
  tryit: ['Compare IRR with the AM case at the same Q.', 'Change the "image station level" slider and watch the desired/image margin move one-for-one.'],
  see: function see(c) {
    return ["f_{img} ".concat(fmtF(c.rx.fImg), ", \u03C1 = ").concat(dec(c.rx.rho, 3), ", IRR ").concat(dec(c.rx.irrDb, 1), " dB"), "IF filter bandwidth ".concat(fmtF(c.rx.B.ifBw))];
  }
}, {
  id: 's2d',
  title: 'Shortwave with a low IF',
  patch: _objectSpread({}, BD.iso('SW', 9.5)),
  story: 'At 9.5 MHz with a 455 kHz IF the image is only 910 kHz away, 10 % from the signal. A single tuned circuit struggles.',
  tryit: ['Try Q = 300, the largest the control allows.', 'Switch to the FM band and compare the IRR you get at Q = 100.'],
  see: function see(c) {
    return ["f_{img} ".concat(fmtF(c.rx.fImg), ", \u03C1 = ").concat(dec(c.rx.rho, 3), ", IRR ").concat(dec(c.rx.irrDb, 1), " dB"), "Desired over image ".concat(dec(c.rx.irrDb - c.s.imgRel, 1), " dB")];
  }
}, {
  id: 's2e',
  title: 'Mistuned local oscillator',
  patch: _objectSpread(_objectSpread({}, BD.iso('AM', 0.800)), {}, {
    track: false,
    fLO: 1.300
  }),
  story: 'LO tracking is off and f_{LO} sits at 1300 kHz, so the mixer difference is 500 kHz, 45 kHz above the 455 kHz IF filter.',
  tryit: ['Read the IF filter loss.', 'Drag f_{LO} until the IF is 455 kHz, or switch LO tracking back on.'],
  see: function see(c) {
    return ["f_{IF} ".concat(fmtF(c.rx.fIF), ", mismatch ").concat(dec(c.rx.dIF * 1000, 1), " kHz"), "IF filter loss ".concat(dec(c.rx.ifAtt, 1), " dB")];
  }
}];
BD.sec.m3.scen = [{
  id: 's3a',
  title: 'AM near full modulation',
  patch: {
    mode: 'AM',
    Vc: 5,
    Vm: 4.5,
    amFm: 2.5
  },
  story: 'm = 0.9 gives the most audio the envelope can carry without clipping, but the carrier still holds most of the power.',
  tryit: ['Raise V_{m} until the envelope just touches zero.', 'Read the efficiency and the power in each sideband.'],
  see: function see(c) {
    return ["m = ".concat(dec(c.am.m, 2), ", bandwidth ").concat(fmtHz(c.modBw * 1000)), "P_{t} = ".concat(fmtW(c.am.Pt), ", each sideband ").concat(fmtW(c.am.Psb), ", efficiency ").concat(dec(c.am.eff * 100, 1), " %")];
  }
}, {
  id: 's3b',
  title: 'AM overmodulated',
  patch: {
    mode: 'AM',
    Vc: 5,
    Vm: 7.5,
    amFm: 2.5
  },
  story: 'With m = 1.5 the envelope would have to go below zero, so the carrier is cut off and extra lines appear in the spectrum.',
  tryit: ['Look for lines at 2f_{m}, 3f_{m} and beyond in the spectrum summary.', 'Lower V_{m} step by step and find the value where they disappear.'],
  see: function see(c) {
    return ["m = ".concat(dec(c.am.m, 2), ", over-modulated: ").concat(c.am.over ? 'yes' : 'no'), "Bandwidth is still ".concat(fmtHz(c.modBw * 1000), "; the distortion shows as lines at multiples of f_{m}")];
  }
}, {
  id: 's3c',
  title: 'Broadcast FM',
  patch: _objectSpread(_objectSpread({}, BD.iso('FM', 98.1)), {}, {
    mode: 'FM',
    df: 75,
    fmFm: 15
  }),
  story: 'The full 75 kHz deviation with a 15 kHz audio tone is the broadcast limit: m = 5 and a 180 kHz Carson bandwidth in a 200 kHz channel.',
  tryit: ['Read the number of significant sideband pairs.', 'Lower f_{m} to 3 kHz at the same deviation and see m and the pairs change.'],
  see: function see(c) {
    return ["m = ".concat(dec(c.fm.m, 2), ", ").concat(c.fm.cls), "Carson bandwidth ".concat(fmtHz(c.fm.carson * 1000)), "".concat(c.fm.pairs, " significant sideband pairs")];
  }
}, {
  id: 's3d',
  title: 'Narrowband FM',
  patch: _objectSpread(_objectSpread({}, BD.iso('FM', 98.1)), {}, {
    mode: 'FM',
    df: 1,
    fmFm: 5
  }),
  story: 'A small deviation compared with the message frequency, m = 0.2. Only one sideband pair is significant, as in AM, but the carrier amplitude stays constant.',
  tryit: ['Compare the bandwidth with the AM bandwidth 2f_{m}.', 'Raise Δf until a second sideband pair appears (about m = 0.3), and watch the Carson bandwidth.'],
  see: function see(c) {
    return ["m = ".concat(dec(c.fm.m, 2), ", ").concat(c.fm.cls), "Carson bandwidth ".concat(fmtHz(c.fm.carson * 1000), ", against 2f_{m} = ").concat(fmtHz(2 * c.s.fmFm * 1000)), "".concat(c.fm.pairs, " significant sideband pair").concat(c.fm.pairs > 1 ? 's' : '')];
  }
}, {
  id: 's3e',
  title: '64-QAM on a noisy channel',
  patch: {
    mode: 'DIG',
    dig: '64QAM',
    fb: 512,
    esn0: 18
  },
  story: '64-QAM carries 6 bits per symbol and so needs the least bandwidth of the schemes offered, but its points sit close together. At E_{s}/N_{0} = 18 dB the bit error rate is poor.',
  tryit: ['Switch to QPSK at the same E_{s}/N_{0} and compare the BER.', 'Raise E_{s}/N_{0} until 64-QAM reaches 10^{−6}.'],
  see: function see(c) {
    return ["".concat(c.s.dig, ": ").concat(dec(c.baud, 1), " kbaud, null bandwidth ").concat(fmtHz(c.nullBw * 1000)), "E_{s}/N_{0} ".concat(dec(c.esn0, 1), " dB, E_{b}/N_{0} ").concat(dec(c.ebn0, 1), " dB, BER ").concat(c.ber.toExponential(1))];
  }
}];
BD.sec.m4.scen = [{
  id: 's4a',
  title: 'FM broadcast to a car, 30 km',
  patch: _objectSpread(_objectSpread({}, BD.iso('FM', 98.1)), {}, {
    mode: 'FM',
    Ps: 50,
    Gt: 6,
    Gr: 0,
    dist: 30,
    B: 200000
  }),
  story: 'A 100 W transmitter (50 dBm) with 6 dBi of antenna gain, a car antenna of 0 dBi and a 200 kHz receiver bandwidth.',
  tryit: ['Follow the numbers from P_{s} to the antenna terminals to the SNR out.', 'Double the distance and check that the loss rises by 6 dB.'],
  see: function see(c) {
    return ["FSPL ".concat(dec(c.lk.fspl, 1), " dB, signal at the antenna ").concat(dec(c.lk.Sant, 1), " dBm"), "System NF ".concat(dec(c.lk.NFdB, 2), " dB, SNR out ").concat(dec(c.lk.snrOut, 1), " dB")];
  }
}, {
  id: 's4b',
  title: 'Remove the LNA gain',
  patch: _objectSpread(_objectSpread({}, BD.iso('FM', 98.1)), {}, {
    mode: 'FM',
    Ps: 50,
    Gt: 6,
    Gr: 0,
    dist: 30,
    B: 200000,
    lnaG: 0
  }),
  story: 'With no LNA gain the mixer and IF amplifier see the signal directly and their noise is no longer divided by a large gain.',
  tryit: ['Compare the system noise figure with the default LNA gain of 15 dB.', 'Restore the LNA gain in steps and watch the NF settle toward the feed and LNA noise figures.'],
  see: function see(c) {
    return ["System NF ".concat(dec(c.lk.NFdB, 2), " dB, T_{e} ").concat(dec(c.lk.Te, 0), " K"), "SNR out ".concat(dec(c.lk.snrOut, 1), " dB")];
  }
}, {
  id: 's4c',
  title: 'Cold sky and warm ground',
  patch: {
    T: 50
  },
  story: 'The source temperature is the noise the antenna itself delivers. A low value models an antenna looking at cold sky.',
  tryit: ['Compare N = kTB at 50 K and at 290 K.', 'See how much the SNR out changes when the chain already adds noise of its own.'],
  see: function see(c) {
    return ["Source noise ".concat(dec(toDB(c.lk.Nin / 1e-3), 1), " dBm, system noise ").concat(dec(toDB(c.lk.Nsys / 1e-3), 1), " dBm"), "T_{e} of the chain ".concat(dec(c.lk.Te, 0), " K, SNR out ").concat(dec(c.lk.snrOut, 1), " dB")];
  }
}, {
  id: 's4d',
  title: 'Wide bandwidth',
  patch: {
    B: 1e8,
    Ps: 20
  },
  story: 'At 100 MHz bandwidth the noise power is 10 000 times that of 10 kHz, so the SNR falls by 40 dB, while the capacity still rises.',
  tryit: ['Compare SNR out at 10 kHz and at 100 MHz with the same P_{s}.', 'Watch where the capacity curve flattens toward the dashed asymptote.'],
  see: function see(c) {
    return ["SNR out ".concat(dec(c.lk.snrOut, 1), " dB"), "Capacity ".concat(fmtBps(c.lk.C), "; the asymptote is ").concat(fmtBps(c.lk.Sw / (c.lk.Nsys / c.s.B) / Math.LN2))];
  }
}, {
  id: 's4e',
  title: 'Low-power telemetry at 10 kHz',
  patch: _objectSpread(_objectSpread({}, BD.iso('FM', 98.1)), {}, {
    Ps: 0,
    Gt: 3,
    Gr: 3,
    dist: 20,
    B: 10000
  }),
  story: 'A 1 mW sensor beacon over 20 km with 3 dBi antennas at each end.',
  tryit: ['Find the farthest distance that keeps the SNR above 10 dB.', 'Add an LNA gain of 25 dB and see how little changes in SNR out. Why?'],
  see: function see(c) {
    return ["FSPL ".concat(dec(c.lk.fspl, 1), " dB, signal ").concat(dec(c.lk.Sant, 1), " dBm"), "SNR out ".concat(dec(c.lk.snrOut, 1), " dB, capacity ").concat(fmtBps(c.lk.C))];
  }
}];
export var bChk = function bChk(label, test, read) {
  return {
    label: label,
    test: test,
    read: read
  };
};
export var bKHz = function bKHz(c) {
  return (c.rx.dIF * 1000 >= 0 ? '+' : '') + dec(c.rx.dIF * 1000, 1) + ' kHz';
};
BD.sec.m1.chal = [{
  id: 'c1a',
  title: 'Find the block that clips amplitude noise',
  start: {},
  sel: 'env',
  story: 'Impulse noise has added unwanted amplitude variations to a received broadcast signal. Decide which kind of broadcast makes it safe to clip the amplitude, switch the bench to it, and select the block that does the clipping.',
  checks: [bChk('Bench is in FM mode', function (c) {
    return c.mode === 'FM';
  }, function (c) {
    return c.mode;
  }), bChk('Limiter block is selected', function (c) {
    return c.sel === 'lim';
  }, function (c) {
    return c.sel || 'none';
  })],
  solve: function solve() {
    return {
      patch: _objectSpread(_objectSpread({}, BD.iso('FM', 98.1)), {}, {
        mode: 'FM'
      }),
      sel: 'lim'
    };
  },
  steps: function steps() {
    return ['An AM signal carries its information in its amplitude, so clipping would destroy it. An FM signal carries it in frequency, so the amplitude can be clipped to a constant level at no cost.', 'In FM mode the receiver row has a Limiter followed by a Discriminator in place of the envelope detector. The limiter removes the amplitude noise.', 'Switch to FM (the FM button in Section 3, or the FM BC band in Section 2) and click the Limiter block.'];
  },
  hint: 'Which kind of modulation does not care about amplitude?'
}, {
  id: 'c1b',
  title: 'Break the IF and find where it shows',
  start: {},
  sel: 'mix',
  story: 'Turn LO tracking off and set f_{LO} so that the mixer\'s difference frequency is 20 kHz above the nominal IF. Then select the block that shows the damage.',
  checks: [bChk('IF is 20 kHz above nominal (±0.5 kHz)', function (c) {
    return Math.abs(c.rx.dIF - 0.020) <= 0.0005;
  }, bKHz), bChk('IF filter loss above 30 dB', function (c) {
    return c.rx.ifAtt > 30;
  }, function (c) {
    return dec(c.rx.ifAtt, 1) + ' dB';
  }), bChk('IF Amp / Filter block is selected', function (c) {
    return c.sel === 'if';
  }, function (c) {
    return c.sel || 'none';
  })],
  solve: function solve(c0) {
    return {
      patch: {
        track: false,
        fLO: +(c0.s.fc + c0.rx.B.IF + 0.020).toPrecision(8)
      },
      sel: 'if'
    };
  },
  steps: function steps(c0) {
    var lo = c0.s.fc + c0.rx.B.IF + 0.020,
      a = 10 * Math.log10(1 + Math.pow(2 * 0.020 / c0.rx.B.ifBw, 6));
    return ["The mixer output is f_{IF} = f_{LO} \u2212 f_{RF}. For an IF of ".concat(fmtF(c0.rx.B.IF + 0.020), " with f_{RF} = ").concat(fmtF(c0.s.fc), ", f_{LO} = ").concat(fmtF(c0.s.fc), " + ").concat(fmtF(c0.rx.B.IF + 0.020), " = ").concat(fmtF(lo), "."), "Turn LO tracking off first, otherwise the oscillator follows f_{RF} and keeps the IF correct.", "The IF filter is ".concat(fmtF(c0.rx.B.ifBw), " wide, so a 20 kHz error is ").concat(bW(0.020 / c0.rx.B.ifBw), " filter widths off centre. Its loss is 10 log[1 + (2 \xD7 20 kHz/").concat(bW(c0.rx.B.ifBw * 1000), " kHz)^{6}] = ").concat(bW(a), " dB, shown on the IF Amp / Filter block.")];
  },
  hint: 'Open Section 2, turn LO tracking off, and drag the local oscillator knob up by 20 kHz.'
}, {
  id: 'c1c',
  title: 'Set the power amplifier from the receive level',
  start: {},
  sel: 'src',
  story: 'The path is 800 km at 1010 kHz. The receiver needs at least −75 dBm at its antenna terminals, and the transmitter may not exceed 20 dBm (100 mW). Select the block that sets the radiated power and set the level.',
  checks: [bChk('Signal at the receive antenna at least −75 dBm', function (c) {
    return c.lk.Sant >= -75;
  }, function (c) {
    return dec(c.lk.Sant, 1) + ' dBm';
  }), bChk('P_{s} not above 20 dBm', function (c) {
    return c.s.Ps <= 20;
  }, function (c) {
    return dec(c.s.Ps, 1) + ' dBm';
  }), bChk('Power Amp block is selected', function (c) {
    return c.sel === 'pa';
  }, function (c) {
    return c.sel || 'none';
  })],
  solve: function solve(c0) {
    var need = -75 - (c0.lk.Sant - c0.s.Ps),
      ps = Math.ceil(need * 2) / 2;
    return {
      patch: {
        Ps: ps
      },
      sel: 'pa'
    };
  },
  steps: function steps(c0) {
    var need = -75 - (c0.lk.Sant - c0.s.Ps);
    return ["Free-space loss = 32.44 + 20 log(".concat(c0.s.dist, ") + 20 log(").concat(bW(c0.s.fc), ") = ").concat(bW(c0.lk.fspl), " dB."), "Signal at the receive antenna = P_{s} + G_{t} + G_{r} \u2212 FSPL = P_{s} + ".concat(c0.s.Gt, " + ").concat(c0.s.Gr, " \u2212 ").concat(bW(c0.lk.fspl), " = P_{s} \u2212 ").concat(bW(-(c0.lk.Sant - c0.s.Ps)), " dBm."), "To reach \u221275 dBm, P_{s} \u2265 \u221275 + ".concat(bW(-(c0.lk.Sant - c0.s.Ps)), " = ").concat(bW(need), " dBm. Round up to the 0.5 dB step of the slider: ").concat(bW(Math.ceil(need * 2) / 2), " dBm, which is within the 20 dBm limit."), 'Set P_{s} in Section 4 and click the Power Amp block.', 'A real medium-wave path of 800 km is a sky-wave path, not free space, so treat the figure as an exercise in assembling the budget.'];
  },
  hint: 'The signal at the antenna is P_{s} plus both antenna gains minus the free-space loss.'
}];
BD.sec.m2.chal = [{
  id: 'c2a',
  title: 'Reject the image at the top of the AM band',
  start: _objectSpread(_objectSpread({}, BD.iso('AM', 1.600)), {}, {
    Q: 30,
    imgRel: 15
  }),
  story: 'At 1600 kHz the single preselector must hold the desired signal at least 25 dB above an image station that is 15 dB stronger, without a Q above 150.',
  checks: [bChk('IF on frequency (within 1 kHz)', function (c) {
    return Math.abs(c.rx.dIF) <= 0.001;
  }, bKHz), bChk('Image rejection at least 40 dB', function (c) {
    return c.rx.irrDb >= 40;
  }, function (c) {
    return dec(c.rx.irrDb, 1) + ' dB';
  }), bChk('Desired over image at least 25 dB', function (c) {
    return c.rx.irrDb - c.s.imgRel >= 25;
  }, function (c) {
    return dec(c.rx.irrDb - c.s.imgRel, 1) + ' dB';
  }), bChk('Preselector Q no higher than 150', function (c) {
    return c.s.Q <= 150;
  }, function (c) {
    return String(c.s.Q);
  })],
  solve: function solve(c0) {
    var irr = Math.pow(10, Math.max(40, 25 + c0.s.imgRel) / 20),
      q = Math.ceil(Math.sqrt(irr * irr - 1) / c0.rx.rho) + 2;
    return {
      patch: {
        Q: q
      }
    };
  },
  steps: function steps(c0) {
    var t = Math.max(40, 25 + c0.s.imgRel),
      irr = Math.pow(10, t / 20),
      q0 = Math.sqrt(irr * irr - 1) / c0.rx.rho,
      q = Math.ceil(q0) + 2,
      r = rxMath(_objectSpread(_objectSpread({}, c0.s), {}, {
        Q: q
      }));
    return ["The image is f_{img} = f_{RF} + 2f_{IF} = ".concat(bW(c0.s.fc), " + ").concat(bW(2 * c0.rx.B.IF), " = ").concat(bW(c0.rx.fImg), " MHz."), "\u03C1 = f_{img}/f_{RF} \u2212 f_{RF}/f_{img} = ".concat(bW(c0.rx.fImg / c0.s.fc), " \u2212 ").concat(bW(c0.s.fc / c0.rx.fImg), " = ").concat(bW(c0.rx.rho), "."), "The two requirements together need IFRR of ".concat(bW(t), " dB (the larger of 40 dB and 25 dB + the 15 dB image level), a ratio of ").concat(bW(irr), "."), "IFRR = \u221A(1 + Q\xB2\u03C1\xB2), so Q = \u221A(IFRR\xB2 \u2212 1)/\u03C1 = ".concat(bW(q0), ". Choose Q = ").concat(q, ", which is under the limit of 150."), "Check: IRR = ".concat(bW(r.irrDb), " dB and desired over image = ").concat(bW(r.irrDb - c0.s.imgRel), " dB.")];
  },
  hint: 'Work out the image frequency and ρ first, then rearrange IFRR = √(1 + Q²ρ²) for Q.'
}, {
  id: 'c2b',
  title: 'Fix the mistuned local oscillator',
  start: _objectSpread(_objectSpread({}, BD.iso('AM', 0.800)), {}, {
    track: false,
    fLO: 1.300
  }),
  story: 'LO tracking is off and f_{LO} sits at 1300 kHz while the receiver is tuned to 800 kHz. Tune the oscillator by hand so that the IF filter passes the station.',
  checks: [bChk('IF within 1 kHz of nominal', function (c) {
    return Math.abs(c.rx.dIF) <= 0.001;
  }, bKHz), bChk('IF filter loss below 0.5 dB', function (c) {
    return c.rx.ifAtt < 0.5;
  }, function (c) {
    return dec(c.rx.ifAtt, 2) + ' dB';
  }), bChk('High-side injection', function (c) {
    return c.rx.high;
  }, function (c) {
    return c.rx.high ? 'high-side' : 'low-side';
  })],
  solve: function solve(c0) {
    return {
      patch: {
        fLO: +(c0.s.fc + c0.rx.B.IF).toPrecision(8)
      }
    };
  },
  steps: function steps(c0) {
    return ["The IF is f_{IF} = f_{LO} \u2212 f_{RF} = ".concat(bW(c0.s.fLO), " \u2212 ").concat(bW(c0.s.fc), " = ").concat(bW(c0.rx.fIF), " MHz, which is ").concat(bW(Math.abs(c0.rx.dIF) * 1000), " kHz away from the ").concat(bW(c0.rx.B.IF * 1000), " kHz filter."), "The filter loss there is 10 log[1 + (2\u0394/B)^{6}] = ".concat(bW(c0.rx.ifAtt), " dB."), "Set f_{LO} = f_{RF} + f_{IF} = ".concat(bW(c0.s.fc), " + ").concat(bW(c0.rx.B.IF), " = ").concat(bW(c0.s.fc + c0.rx.B.IF), " MHz, or switch LO tracking back on.")];
  },
  hint: 'f_{LO} = f_{RF} + f_{IF} for high-side injection.'
}, {
  id: 'c2c',
  title: 'A 10 dB image margin on the FM band',
  start: _objectSpread(_objectSpread({}, BD.iso('FM', 98.1)), {}, {
    Q: 50,
    imgRel: 25
  }),
  story: 'An image station on the FM band is 25 dB stronger than the one you want. Make the desired signal 10 dB stronger than the image after the preselector, without a Q above 150.',
  checks: [bChk('IF on frequency (within 1 kHz)', function (c) {
    return Math.abs(c.rx.dIF) <= 0.001;
  }, bKHz), bChk('Desired over image at least 10 dB', function (c) {
    return c.rx.irrDb - c.s.imgRel >= 10;
  }, function (c) {
    return dec(c.rx.irrDb - c.s.imgRel, 1) + ' dB';
  }), bChk('Preselector Q no higher than 150', function (c) {
    return c.s.Q <= 150;
  }, function (c) {
    return String(c.s.Q);
  })],
  solve: function solve(c0) {
    var irr = Math.pow(10, (10 + c0.s.imgRel) / 20),
      q = Math.ceil(Math.sqrt(irr * irr - 1) / c0.rx.rho) + 1;
    return {
      patch: {
        Q: q
      }
    };
  },
  steps: function steps(c0) {
    var t = 10 + c0.s.imgRel,
      irr = Math.pow(10, t / 20),
      q0 = Math.sqrt(irr * irr - 1) / c0.rx.rho,
      q = Math.ceil(q0) + 1,
      r = rxMath(_objectSpread(_objectSpread({}, c0.s), {}, {
        Q: q
      }));
    return ["f_{img} = f_{RF} + 2f_{IF} = ".concat(bW(c0.s.fc), " + ").concat(bW(2 * c0.rx.B.IF), " = ").concat(bW(c0.rx.fImg), " MHz, so \u03C1 = ").concat(bW(c0.rx.fImg / c0.s.fc), " \u2212 ").concat(bW(c0.s.fc / c0.rx.fImg), " = ").concat(bW(c0.rx.rho), "."), "The image is ".concat(c0.s.imgRel, " dB stronger, so the preselector must supply at least ").concat(c0.s.imgRel, " + 10 = ").concat(t, " dB of rejection, a ratio of ").concat(bW(irr), "."), "Q = \u221A(IFRR\xB2 \u2212 1)/\u03C1 = ".concat(bW(q0), ", so choose Q = ").concat(q, "."), "Check: IRR = ".concat(bW(r.irrDb), " dB, desired over image = ").concat(bW(r.irrDb - c0.s.imgRel), " dB. Even a Q of ").concat(q, " is hard for one tuned circuit, which is why FM sets use several.")];
  },
  hint: 'Required rejection (dB) = image level over desired + the margin you want.'
}, {
  id: 'c2d',
  title: 'Low-side injection: image outside the band',
  start: _objectSpread(_objectSpread({}, BD.iso('AM', 1.010)), {}, {
    track: false,
    fLO: 1.465
  }),
  story: 'Retune the oscillator below the station (low-side injection) so that the image falls below the broadcast band, then read what the choice would do to the oscillator\'s tuning range.',
  checks: [bChk('Low-side injection', function (c) {
    return !c.rx.high;
  }, function (c) {
    return c.rx.high ? 'high-side' : 'low-side';
  }), bChk('IF within 1 kHz of nominal', function (c) {
    return Math.abs(c.rx.dIF) <= 0.001;
  }, bKHz), bChk('Image below the AM band (under 540 kHz)', function (c) {
    return c.rx.fImg < BANDS.AM.min;
  }, function (c) {
    return fmtF(c.rx.fImg);
  })],
  solve: function solve(c0) {
    return {
      patch: {
        fLO: +(c0.s.fc - c0.rx.B.IF).toPrecision(8)
      }
    };
  },
  steps: function steps(c0) {
    var B = c0.rx.B,
      lo = c0.s.fc - B.IF,
      img = 2 * lo - c0.s.fc,
      l1 = BANDS.AM.min - B.IF,
      l2 = BANDS.AM.max - B.IF,
      h1 = BANDS.AM.min + B.IF,
      h2 = BANDS.AM.max + B.IF;
    return ["With low-side injection f_{LO} = f_{RF} \u2212 f_{IF} = ".concat(bW(c0.s.fc), " \u2212 ").concat(bW(B.IF), " = ").concat(bW(lo), " MHz."), "The image is the mirror of f_{RF} about f_{LO}: f_{img} = 2f_{LO} \u2212 f_{RF} = ".concat(bW(img), " MHz, below the 0.54 MHz band edge."), "The price is the tuning range. Low-side injection must cover ".concat(bW(l1), " to ").concat(bW(l2), " MHz, a ratio of ").concat(bW(l2 / l1), ":1 and a capacitance ratio of ").concat(bW(Math.pow(l2 / l1, 2)), ":1."), "High-side injection covers ".concat(bW(h1), " to ").concat(bW(h2), " MHz, a ratio of ").concat(bW(h2 / h1), ":1 and a capacitance ratio of ").concat(bW(Math.pow(h2 / h1, 2)), ":1, which a practical tuning capacitor can supply. That is why broadcast sets use high-side injection.")];
  },
  hint: 'Low-side injection means f_{LO} = f_{RF} − f_{IF}.'
}];
BD.sec.m3.chal = [{
  id: 'c3a',
  title: 'The most audio an AM transmitter can carry',
  start: {
    mode: 'AM',
    Vc: 5,
    Vm: 7,
    amFm: 4.5
  },
  story: 'The channel allows at most 6 kHz of bandwidth. Set the modulation so the envelope is never clipped and at least 30 % of the transmitted power is in the sidebands.',
  checks: [bChk('No overmodulation (m at most 1)', function (c) {
    return c.am.m <= 1;
  }, function (c) {
    return dec(c.am.m, 2);
  }), bChk('Efficiency at least 30 %', function (c) {
    return c.am.eff >= 0.3;
  }, function (c) {
    return dec(c.am.eff * 100, 1) + ' %';
  }), bChk('Bandwidth at most 6 kHz', function (c) {
    return c.modBw <= 6;
  }, function (c) {
    return fmtHz(c.modBw * 1000);
  })],
  solve: function solve(c0) {
    var mMin = Math.sqrt(0.6 / 0.7),
      vm = Math.ceil(mMin * c0.s.Vc * 10 - 1e-9) / 10;
    return {
      patch: {
        Vm: vm,
        amFm: 3
      }
    };
  },
  steps: function steps(c0) {
    var mMin = Math.sqrt(0.6 / 0.7),
      vm = Math.ceil(mMin * c0.s.Vc * 10 - 1e-9) / 10,
      m = vm / c0.s.Vc,
      e = m * m / (2 + m * m);
    return ['The AM bandwidth is 2f_{m}, so 2f_{m} ≤ 6 kHz gives f_{m} ≤ 3 kHz. Set f_{m} = 3 kHz.', "Efficiency \u03B7 = m\xB2/(2 + m\xB2). Setting \u03B7 = 0.30 gives m\xB2 = 0.6/0.7, so m \u2265 ".concat(bW(mMin), "."), "No overmodulation needs m \u2264 1. With V_{c} = ".concat(c0.s.Vc, " V, V_{m} = ").concat(bW(vm), " V gives m = ").concat(bW(m), " and \u03B7 = ").concat(bW(e * 100), " %.")];
  },
  hint: 'η = m²/(2 + m²) and the AM bandwidth is 2f_{m}.'
}, {
  id: 'c3b',
  title: 'Spend the FM bandwidth wisely',
  start: _objectSpread(_objectSpread({}, BD.iso('FM', 98.1)), {}, {
    mode: 'FM',
    df: 75,
    fmFm: 15
  }),
  story: 'A wideband FM link must fit in 120 kHz (Carson) and still have a modulation index of at least 5 to keep the noise advantage. Find settings that do both.',
  checks: [bChk('Carson bandwidth at most 120 kHz', function (c) {
    return c.fm.carson <= 120;
  }, function (c) {
    return fmtHz(c.fm.carson * 1000);
  }), bChk('Modulation index at least 5', function (c) {
    return c.fm.m >= 5;
  }, function (c) {
    return dec(c.fm.m, 2);
  })],
  solve: function solve() {
    return {
      patch: {
        df: 50,
        fmFm: 10
      }
    };
  },
  steps: function steps() {
    return ['Carson: 2(Δf + f_{m}) ≤ 120 kHz, so Δf + f_{m} ≤ 60 kHz.', 'The index m = Δf/f_{m} ≥ 5 means Δf ≥ 5f_{m}.', 'Substituting, 5f_{m} + f_{m} ≤ 60, so f_{m} ≤ 10 kHz. Taking the highest audio that fits, f_{m} = 10 kHz and Δf = 50 kHz give m = 5 and B = 2(50 + 10) = 120 kHz.', 'Any lower f_{m} with Δf = 5f_{m} also passes; the corner above gives the best audio quality.'];
  },
  hint: 'Write both limits in terms of Δf and f_{m}, then combine them.'
}, {
  id: 'c3c',
  title: 'Pick the scheme for a fixed link',
  start: {
    mode: 'DIG',
    dig: 'QPSK',
    fb: 1800,
    esn0: 20,
    tieSnr: false
  },
  story: 'The link budget fixes E_{s}/N_{0} at 20 dB and the data rate at 1800 kb/s. The null bandwidth may not exceed 1.2 MHz and the bit error rate must be 10^{−6} or better. Choose the scheme without changing the other controls.',
  checks: [bChk('E_{s}/N_{0} left at 20 dB', function (c) {
    return c.s.esn0 === 20 && !c.s.tieSnr;
  }, function (c) {
    return dec(c.esn0, 1) + ' dB';
  }), bChk('Bit rate left at 1800 kb/s', function (c) {
    return c.s.fb === 1800;
  }, function (c) {
    return c.s.fb + ' kb/s';
  }), bChk('Null bandwidth at most 1.2 MHz', function (c) {
    return c.nullBw <= 1200;
  }, function (c) {
    return fmtHz(c.nullBw * 1000);
  }), bChk('BER at most 10^{−6}', function (c) {
    return c.ber <= 1e-6;
  }, function (c) {
    return c.ber < 1e-12 ? '<1e-12' : c.ber.toExponential(1);
  })],
  solve: function solve(c0) {
    var ok = Object.keys(DIG).filter(function (k) {
      var d = DIG[k];
      return 2 * c0.s.fb / d.k <= 1200 && berTheory(k, 20) <= 1e-6;
    });
    return {
      patch: {
        dig: ok[0]
      }
    };
  },
  steps: function steps(c0) {
    return Object.keys(DIG).map(function (k) {
      var d = DIG[k],
        bw = 2 * c0.s.fb / d.k,
        b = berTheory(k, 20),
        okb = bw <= 1200,
        okr = b <= 1e-6;
      return "".concat(k, ": ").concat(d.k, " bit/symbol, null bandwidth 2f_{b}/k = ").concat(bW(bw), " kHz ").concat(okb ? '(fits)' : '(too wide)', ", BER ").concat(b < 1e-12 ? '< 1e-12' : b.toExponential(1), " ").concat(okr ? '(meets 10^{−6})' : '(too high)');
    }).concat(['Only one scheme meets both limits: fewer bits per symbol is too wide, more bits per symbol is too noisy.']);
  },
  hint: 'Compute the null bandwidth and BER for each scheme and discard the ones that fail.'
}, {
  id: 'c3d',
  title: 'The power 16-QAM needs for a 10^{-6} error rate',
  start: {
    mode: 'DIG',
    dig: '16QAM',
    fb: 1000,
    esn0: 14,
    tieSnr: false
  },
  story: 'Find the lowest E_{s}/N_{0} (to the nearest 0.5 dB) at which 16-QAM reaches a bit error rate of 10^{−6}, and do not use more than 22 dB.',
  checks: [bChk('Scheme is 16-QAM', function (c) {
    return c.s.dig === '16QAM';
  }, function (c) {
    return c.s.dig;
  }), bChk('BER at most 10^{−6}', function (c) {
    return c.ber <= 1e-6;
  }, function (c) {
    return c.ber < 1e-12 ? '<1e-12' : c.ber.toExponential(1);
  }), bChk('E_{s}/N_{0} at most 22 dB', function (c) {
    return c.esn0 <= 22;
  }, function (c) {
    return dec(c.esn0, 1) + ' dB';
  })],
  solve: function solve() {
    var e = -2;
    while (berTheory('16QAM', e) > 1e-6 && e < 35) e += 0.5;
    return {
      patch: {
        esn0: e
      }
    };
  },
  steps: function steps() {
    var e = -2;
    while (berTheory('16QAM', e) > 1e-6 && e < 35) e += 0.5;
    var eb = e - toDB(4),
      arg = Math.sqrt(3 * 4 / 15 * fromDB(eb));
    return ['For 16-QAM, BER ≈ (4/k)(1 − 1/√M) Q(√(3k E_{b}/((M − 1)N_{0}))) with k = 4 and M = 16, which is 0.75 Q(√(0.8 E_{b}/N_{0})).', "Searching in 0.5 dB steps, the first E_{s}/N_{0} that reaches 10^{\u22126} is ".concat(bW(e), " dB, so E_{b}/N_{0} = ").concat(bW(e), " \u2212 10 log 4 = ").concat(bW(eb), " dB."), "Check: the Q argument is ".concat(bW(arg), " and BER = ").concat(berTheory('16QAM', e).toExponential(1), ". The step below, ").concat(bW(e - 0.5), " dB, gives ").concat(berTheory('16QAM', e - 0.5).toExponential(1), ".")];
  },
  hint: 'Raise E_{s}/N_{0} in 0.5 dB steps and watch the BER readout.'
}];
BD.sec.m4.chal = [{
  id: 'c4a',
  title: 'How far can the receiver go for 20 dB SNR?',
  start: _objectSpread(_objectSpread({}, BD.iso('FM', 98.1)), {}, {
    mode: 'FM',
    Ps: 20,
    Gt: 0,
    Gr: 0,
    B: 200000,
    dist: 5
  }),
  story: 'A 100 mW beacon (20 dBm) with unity-gain antennas feeds a 200 kHz receiver. Move the receiver out until the SNR at the output is just above 20 dB, between 20 and 21.5 dB.',
  checks: [bChk('SNR out at least 20 dB', function (c) {
    return c.lk.snrOut >= 20;
  }, function (c) {
    return dec(c.lk.snrOut, 1) + ' dB';
  }), bChk('SNR out no more than 21.5 dB (just above 20 dB)', function (c) {
    return c.lk.snrOut <= 21.5;
  }, function (c) {
    return dec(c.lk.snrOut, 1) + ' dB';
  }), bChk('Bandwidth left at 200 kHz', function (c) {
    return c.s.B === 200000;
  }, function (c) {
    return fmtHz(c.s.B);
  })],
  solve: function solve(c0) {
    var nd = toDB(c0.lk.Nsys / 1e-3),
      fsplT = c0.s.Ps + c0.s.Gt + c0.s.Gr - (20.5 + nd),
      d = Math.pow(10, (fsplT - 32.44 - 20 * Math.log10(c0.s.fc)) / 20);
    return {
      patch: {
        dist: +d.toPrecision(3)
      }
    };
  },
  steps: function steps(c0) {
    var nd = toDB(c0.lk.Nsys / 1e-3),
      fsplT = c0.s.Ps + c0.s.Gt + c0.s.Gr - (20.5 + nd),
      d = Math.pow(10, (fsplT - 32.44 - 20 * Math.log10(c0.s.fc)) / 20);
    return ["System noise: N = k(T + T_{e})B = ".concat(bW(nd), " dBm, using T_{e} = ").concat(bW(c0.lk.Te), " K from the receiver chain (NF = ").concat(bW(c0.lk.NFdB), " dB)."), "SNR out = signal at the antenna \u2212 N, so the signal must be ".concat(bW(20.5 + nd), " dBm for an SNR of 20.5 dB (inside the allowed range)."), "Signal = P_{s} + G_{t} + G_{r} \u2212 FSPL, so FSPL = ".concat(c0.s.Ps, " + ").concat(c0.s.Gt, " + ").concat(c0.s.Gr, " \u2212 (").concat(bW(20.5 + nd), ") = ").concat(bW(fsplT), " dB."), "FSPL = 32.44 + 20 log d + 20 log f gives d = 10^{(".concat(bW(fsplT), " \u2212 32.44 \u2212 ").concat(bW(20 * Math.log10(c0.s.fc)), ")/20} = ").concat(bW(d), " km."), 'This is a free-space figure. A real VHF path ends at the radio horizon long before this distance.'];
  },
  hint: 'SNR out = signal at the antenna minus the system noise in dBm. Solve the free-space formula for d.'
}, {
  id: 'c4b',
  title: 'Bring the receiver noise figure under 3 dB',
  start: {},
  story: 'The default chain has a 1.5 dB feed, a 15 dB LNA with a 2.5 dB noise figure, a mixer and an IF amplifier. Change the front end so the system noise figure is under 3 dB. The LNA gain may not exceed 20 dB (overload), and the feed cannot be lossless: keep at least 0.5 dB.',
  checks: [bChk('System noise figure below 3 dB', function (c) {
    return c.lk.NFdB < 3;
  }, function (c) {
    return dec(c.lk.NFdB, 2) + ' dB';
  }), bChk('LNA gain at most 20 dB', function (c) {
    return c.s.lnaG <= 20;
  }, function (c) {
    return dec(c.s.lnaG, 1) + ' dB';
  }), bChk('Feed loss at least 0.5 dB', function (c) {
    return c.s.feed >= 0.5;
  }, function (c) {
    return dec(c.s.feed, 1) + ' dB';
  })],
  solve: function solve() {
    return {
      patch: {
        feed: 0.5,
        lnaG: 20,
        lnaNF: 1.5
      }
    };
  },
  steps: function steps(c0) {
    var s1 = _objectSpread(_objectSpread({}, c0.s), {}, {
        feed: 0.5,
        lnaG: 20,
        lnaNF: 1.5
      }),
      l = linkMath(s1, s1.fc);
    return ["At the start F = F_{1} + (F_{2} \u2212 1)/G_{1} + \u2026 gives NF = ".concat(bW(c0.lk.NFdB), " dB. The feed is first and has G_{1} < 1, so its loss adds directly and also magnifies the noise of every later stage."), 'Two changes help most: a shorter or better feed (less loss at the front) and a lower-noise LNA with as much gain as the limit allows.', "One solution: feed 0.5 dB, LNA 20 dB with a 1.5 dB noise figure. Then F_{1} = ".concat(bW(fromDB(0.5)), ", G_{1} = ").concat(bW(fromDB(-0.5)), ", F_{2} = ").concat(bW(fromDB(1.5)), ", G_{2} = 100 and the system NF = ").concat(bW(l.NFdB), " dB."), 'Other combinations also pass; the point is that the first stages decide the noise figure.'];
  },
  hint: 'The first stage dominates the Friis sum: reduce the feed loss and the LNA noise figure first.'
}, {
  id: 'c4c',
  title: '100 kb/s in a 10 kHz channel',
  start: _objectSpread(_objectSpread({}, BD.iso('FM', 98.1)), {}, {
    mode: 'FM',
    dist: 150,
    B: 10000,
    Ps: -10
  }),
  story: 'A 98.1 MHz link of 150 km with 2 dBi antennas. The Shannon limit says 100 kb/s in 10 kHz needs a high SNR. With the bandwidth fixed at 10 kHz and a transmitter limit of 20 dBm, set P_{s} so that the capacity reaches 100 kb/s.',
  checks: [bChk('Bandwidth left at 10 kHz', function (c) {
    return c.s.B === 10000;
  }, function (c) {
    return fmtHz(c.s.B);
  }), bChk('Capacity at least 100 kb/s', function (c) {
    return c.lk.C >= 1e5;
  }, function (c) {
    return fmtBps(c.lk.C);
  }), bChk('P_{s} at most 20 dBm', function (c) {
    return c.s.Ps <= 20;
  }, function (c) {
    return dec(c.s.Ps, 1) + ' dBm';
  })],
  solve: function solve(c0) {
    var need = toDB(Math.pow(2, 1e5 / c0.s.B) - 1),
      ps = Math.ceil((c0.s.Ps + need - c0.lk.snrOut) * 2) / 2;
    return {
      patch: {
        Ps: ps
      }
    };
  },
  steps: function steps(c0) {
    var need = toDB(Math.pow(2, 1e5 / c0.s.B) - 1),
      ps = Math.ceil((c0.s.Ps + need - c0.lk.snrOut) * 2) / 2;
    return ["C = B log_{2}(1 + S/N), so 100 kb/s in 10 kHz needs 1 + S/N = 2^{10} = 1024, so S/N = 1023 = ".concat(bW(need), " dB."), "At P_{s} = ".concat(bW(c0.s.Ps), " dBm the bench gives SNR out = ").concat(bW(c0.lk.snrOut), " dB. The SNR rises one-for-one with P_{s}, so P_{s} must rise by ").concat(bW(need), " \u2212 ").concat(bW(c0.lk.snrOut), " = ").concat(bW(need - c0.lk.snrOut), " dB."), "P_{s} = ".concat(bW(c0.s.Ps), " + ").concat(bW(need - c0.lk.snrOut), " = ").concat(bW(c0.s.Ps + need - c0.lk.snrOut), " dBm, rounded up to the slider step: ").concat(bW(ps), " dBm. This is Shannon's limit: a real modem would need several decibels more.")];
  },
  hint: 'Capacity C = B log₂(1 + S/N). Work out the S/N needed, then the change in P_{s}.'
}, {
  id: 'c4d',
  title: 'Power for a 10^{-6} QPSK link',
  start: _objectSpread(_objectSpread({}, BD.iso('FM', 98.1)), {}, {
    mode: 'DIG',
    dig: 'QPSK',
    fb: 64,
    tieSnr: true,
    Ps: -30,
    Gt: 3,
    Gr: 3,
    dist: 20,
    B: 64000
  }),
  story: 'A 64 kb/s QPSK link over 20 km. The bench ties the scope noise to the link-lab SNR, so the BER follows P_{s}. Find the lowest P_{s} (to 0.5 dB) that gives a bit error rate of 10^{−6}.',
  checks: [bChk('Noise tied to the link lab', function (c) {
    return c.s.tieSnr;
  }, function (c) {
    return c.s.tieSnr ? 'linked' : 'manual';
  }), bChk('Bandwidth equals the signal bandwidth', function (c) {
    return Math.abs(c.s.B - c.modBw * 1000) < 1;
  }, function (c) {
    return fmtHz(c.s.B);
  }), bChk('BER at most 10^{−6}', function (c) {
    return c.ber <= 1e-6;
  }, function (c) {
    return c.ber < 1e-12 ? '<1e-12' : c.ber.toExponential(1);
  })],
  solve: function solve(c0) {
    var p = -40;
    for (; p < 70; p += 0.5) {
      var l = linkMath(_objectSpread(_objectSpread({}, c0.s), {}, {
        Ps: p
      }), c0.s.fc);
      if (berTheory(c0.s.dig, clamp(l.snrOut, -5, 40)) <= 1e-6) break;
    }
    return {
      patch: {
        Ps: p
      }
    };
  },
  steps: function steps(c0) {
    var p = -40,
      l;
    for (; p < 70; p += 0.5) {
      l = linkMath(_objectSpread(_objectSpread({}, c0.s), {}, {
        Ps: p
      }), c0.s.fc);
      if (berTheory(c0.s.dig, clamp(l.snrOut, -5, 40)) <= 1e-6) break;
    }
    var e = clamp(l.snrOut, -5, 40);
    return ["QPSK reaches 10^{\u22126} at E_{b}/N_{0} of about 10.5 dB. With k = 2 bits per symbol, E_{s}/N_{0} = 10.5 + 10 log 2 = 13.5 dB.", "At P_{s} = ".concat(bW(c0.s.Ps), " dBm the link lab gives SNR out = ").concat(bW(c0.lk.snrOut), " dB. It rises one-for-one with P_{s}."), "Searching in 0.5 dB steps gives P_{s} = ".concat(bW(p), " dBm: SNR out = ").concat(bW(l.snrOut), " dB, so the scope uses E_{s}/N_{0} = ").concat(bW(e), " dB and BER = ").concat(berTheory(c0.s.dig, e).toExponential(1), "."), 'In this bench E_{s}/N_{0} is set equal to the link-lab SNR. Strictly it is the SNR times B/(symbol rate), so a real receiver with B = null bandwidth would see 3 dB more.'];
  },
  hint: 'Raise P_{s} and watch the BER readout in Section 3; the noise follows the link lab.'
}];
export var BP = {
  T: {},
  sec: {
    m1: [],
    m2: [],
    m3: [],
    m4: []
  }
};
BP.add = function (sec, id, name, gen) {
  BP.T[id] = {
    id: id,
    sec: sec,
    name: name,
    gen: gen
  };
  BP.sec[sec].push(id);
};
export var bq = function bq(label, unit, ans, o) {
  return _objectSpread({
    label: label,
    unit: DEP.unit(unit),
    ans: ans
  }, o || {});
};
export var bLog = function bLog(x) {
  return Math.log10(x);
};
BP.add('m1', 'B1-P1', 'Mixer sum frequency', function (R, P) {
  var am = R() < .5,
    rf = am ? P([620, 710, 860, 1010, 1240, 1400, 1590]) : P([88.1, 92.5, 98.1, 101.7, 106.3]),
    IF = am ? 455 : 10.7,
    u = am ? 'kHz' : 'MHz';
  var lo = +(rf + IF).toPrecision(7),
    sum = +(lo + rf).toPrecision(7);
  return {
    given: [['Received frequency f_{RF}', rf, u], ['Intermediate frequency f_{IF}', IF, u]],
    q: bq('Sum product f_{LO} + f_{RF}', u, sum),
    w: ["High-side injection: f_{LO} = f_{RF} + f_{IF} = ".concat(DEP.sig(rf), " + ").concat(DEP.sig(IF), " = ").concat(DEP.sig(lo), " ").concat(u, "."), "The mixer also outputs the sum: f_{LO} + f_{RF} = ".concat(DEP.sig(lo), " + ").concat(DEP.sig(rf), " = ").concat(DEP.sig(sum), " ").concat(u, "."), "The IF filter keeps only the difference ".concat(DEP.sig(IF), " ").concat(u, "; the sum is rejected.")]
  };
});
BP.add('m1', 'B1-P2', 'Transmitter up-converter oscillator', function (R, P) {
  var f = P([1.8, 3.5, 7.1, 9.5, 14.2, 21.45, 27.0]),
    IF = P([.455, 1.5, 5, 10.7]),
    lo = +(f - IF).toPrecision(7);
  return {
    given: [['Carrier frequency to be sent f_{RF}', f, 'MHz'], ['Modulated at the intermediate frequency f_{IF}', IF, 'MHz']],
    q: bq('Up-converter oscillator f_{LO}', 'MHz', lo),
    w: ["The up-converter keeps the sum product: f_{RF} = f_{LO} + f_{IF}.", "So f_{LO} = f_{RF} \u2212 f_{IF} = ".concat(DEP.sig(f), " \u2212 ").concat(DEP.sig(IF), " = ").concat(DEP.sig(lo), " MHz.")]
  };
});
BP.add('m1', 'B1-P3', 'Receiver level through the chain', function (R, P) {
  var pin = P([-95, -90, -85, -80, -75, -70]),
    g1 = P([8, 10, 12, 15, 20]),
    gm = P([-9, -8, -7, -6, -5]),
    gi = P([30, 35, 40, 45]),
    out = pin + g1 + gm + gi;
  return {
    given: [['Signal at the antenna', pin, 'dBm'], ['RF amplifier gain', g1, 'dB'], ['Mixer conversion gain', gm, 'dB'], ['IF amplifier gain', gi, 'dB']],
    q: bq('Level at the detector', 'dBm', out),
    w: ['Gains in dB add along a chain, whatever the blocks.', "Level = ".concat(DEP.sig(pin), " + ").concat(DEP.sig(g1), " + (").concat(DEP.sig(gm), ") + ").concat(DEP.sig(gi), " = ").concat(DEP.sig(out), " dBm."), "In watts: ".concat(DEP.sig(fromDB(out) * 1e-3), " W. The mixer is a loss here, and the loss is still added.")]
  };
});
BP.add('m1', 'B1-P4', 'Radiated power of the transmitter', function (R, P) {
  var pw = P([1, 5, 10, 25, 50, 100]),
    lf = P([.5, 1, 1.5, 2]),
    g = P([3, 6, 9, 12]),
    dbm = toDB(pw * 1000),
    eirp = dbm - lf + g;
  return {
    given: [['Power amplifier output', pw, 'W'], ['Feed loss to the antenna', lf, 'dB'], ['Antenna gain', g, 'dBi']],
    q: bq('Effective radiated power (EIRP)', 'dBm', eirp),
    w: ["P_{s} = 10 log(".concat(DEP.sig(pw), " W / 1 mW) = 10 log(").concat(DEP.sig(pw * 1000), ") = ").concat(DEP.sig(dbm), " dBm."), "EIRP = P_{s} \u2212 feed loss + G = ".concat(DEP.sig(dbm), " \u2212 ").concat(DEP.sig(lf), " + ").concat(DEP.sig(g), " = ").concat(DEP.sig(eirp), " dBm.")]
  };
});
BP.add('m1', 'B1-P5', 'Symbol rate leaving the modulator', function (R, P) {
  var sc = P(['QPSK', '8PSK', '16QAM', '64QAM']),
    k = DIG[sc].k,
    n = P([50, 100, 160, 300, 400]),
    fb = k * n;
  return {
    given: [['Bit rate f_{b}', fb, 'kb/s'], ['Scheme', sc, '']].map(function (g, i) {
      return i ? [g[0], g[1], ''] : g;
    }),
    q: bq('Symbol rate', 'kbaud', n, {
      x: true
    }),
    w: ["".concat(sc, " carries k = log_{2}M = ").concat(k, " bits per symbol."), "Symbol rate = f_{b}/k = ".concat(DEP.sig(fb), "/").concat(k, " = ").concat(DEP.sig(n), " kbaud.")]
  };
});
BP.add('m1', 'B1-P6', 'Discriminator output voltage', function (R, P) {
  var kd = P([2, 4, 5, 8, 10]),
    df = P([-60, -40, -25, 15, 30, 50, 75]),
    fi = +(10.7 + df / 1000).toPrecision(7),
    v = kd * df;
  return {
    given: [['Instantaneous IF f_{i}', fi, 'MHz'], ['Nominal IF', 10.7, 'MHz'], ['Discriminator sensitivity k_{d}', kd, 'mV/kHz']],
    q: bq('Output voltage', 'mV', v),
    w: ["Deviation from the IF centre: f_{i} \u2212 f_{IF} = ".concat(DEP.sig(fi), " \u2212 10.7 = ").concat(DEP.sig(df / 1000), " MHz = ").concat(DEP.sig(df), " kHz."), "v_{out} = k_{d}(f_{i} \u2212 f_{IF}) = ".concat(DEP.sig(kd), " \xD7 ").concat(DEP.sig(df), " = ").concat(DEP.sig(v), " mV."), df < 0 ? 'The sign is negative because the frequency is below the IF centre.' : 'The sign is positive because the frequency is above the IF centre.']
  };
});
export var bBand = function bBand(R, P) {
  return R() < .5 ? {
    u: 'kHz',
    k: 1000,
    rf: P([620, 800, 1000, 1200, 1400, 1600]),
    IF: 455,
    Q: P([40, 60, 80, 100, 120, 150]),
    name: 'AM'
  } : {
    u: 'MHz',
    k: 1,
    rf: P([88.1, 92.5, 98.1, 101.7, 106.3]),
    IF: 10.7,
    Q: P([30, 40, 50, 60, 80, 100]),
    name: 'FM'
  };
};
BP.add('m2', 'B2-P1', 'Image frequency', function (R, P) {
  var b = bBand(R, P),
    low = R() < .4 && b.name === 'FM' || R() < .2 && b.name === 'AM' && b.rf >= 1000,
    img = +(low ? b.rf - 2 * b.IF : b.rf + 2 * b.IF).toPrecision(7);
  return {
    given: [['Received frequency f_{RF}', b.rf, b.u], ['Intermediate frequency f_{IF}', b.IF, b.u], ['Oscillator injection', low ? 'low side (f_{LO} < f_{RF})' : 'high side (f_{LO} > f_{RF})', '']],
    q: bq('Image frequency f_{img}', b.u, img),
    w: ["f_{LO} = f_{RF} ".concat(low ? '−' : '+', " f_{IF} = ").concat(DEP.sig(b.rf), " ").concat(low ? '−' : '+', " ").concat(DEP.sig(b.IF), " = ").concat(DEP.sig(low ? b.rf - b.IF : b.rf + b.IF), " ").concat(b.u, "."), "The image is the mirror of f_{RF} about f_{LO}: f_{img} = 2f_{LO} \u2212 f_{RF} = f_{RF} ".concat(low ? '−' : '+', " 2f_{IF} = ").concat(DEP.sig(img), " ").concat(b.u, ".")]
  };
});
BP.add('m2', 'B2-P2', 'Image rejection of one tuned circuit', function (R, P) {
  var b = bBand(R, P),
    img = b.rf + 2 * b.IF,
    rho = img / b.rf - b.rf / img,
    irr = Math.sqrt(1 + b.Q * b.Q * rho * rho),
    db = 20 * bLog(irr);
  return {
    given: [['Received frequency f_{RF}', b.rf, b.u], ['Intermediate frequency f_{IF}', b.IF, b.u], ['Preselector Q', b.Q, '']],
    q: bq('Image rejection ratio', 'dB', db),
    w: ["f_{img} = f_{RF} + 2f_{IF} = ".concat(DEP.sig(b.rf), " + ").concat(DEP.sig(2 * b.IF), " = ").concat(DEP.sig(img), " ").concat(b.u, "."), "\u03C1 = f_{img}/f_{RF} \u2212 f_{RF}/f_{img} = ".concat(DEP.sig(img / b.rf), " \u2212 ").concat(DEP.sig(b.rf / img), " = ").concat(DEP.sig(rho), "."), "IFRR = \u221A(1 + Q\xB2\u03C1\xB2) = \u221A(1 + ".concat(DEP.sig(b.Q), "\xB2 \xD7 ").concat(DEP.sig(rho), "\xB2) = ").concat(DEP.sig(irr), "."), "In decibels: 20 log(".concat(DEP.sig(irr), ") = ").concat(DEP.sig(db), " dB.")]
  };
});
BP.add('m2', 'B2-P3', 'Q needed for a rejection target', function (R, P) {
  var b = bBand(R, P),
    t = P([30, 40, 50, 60]),
    img = b.rf + 2 * b.IF,
    rho = img / b.rf - b.rf / img,
    I = Math.pow(10, t / 20),
    q = Math.sqrt(I * I - 1) / rho;
  return {
    given: [['Received frequency f_{RF}', b.rf, b.u], ['Intermediate frequency f_{IF}', b.IF, b.u], ['Required rejection', t, 'dB']],
    q: bq('Preselector Q needed', '', q),
    w: ["\u03C1 = f_{img}/f_{RF} \u2212 f_{RF}/f_{img} with f_{img} = ".concat(DEP.sig(img), " ").concat(b.u, ": \u03C1 = ").concat(DEP.sig(rho), "."), "".concat(DEP.sig(t), " dB is a ratio of 10^{").concat(DEP.sig(t), "/20} = ").concat(DEP.sig(I), "."), "IFRR = \u221A(1 + Q\xB2\u03C1\xB2) rearranges to Q = \u221A(IFRR\xB2 \u2212 1)/\u03C1 = \u221A(".concat(DEP.sig(I), "\xB2 \u2212 1)/").concat(DEP.sig(rho), " = ").concat(DEP.sig(q), ".")]
  };
});
BP.add('m2', 'B2-P4', 'Preselector bandwidth', function (R, P) {
  var b = bBand(R, P),
    bw = b.rf / b.Q;
  return {
    given: [['Tuned frequency f_{RF}', b.rf, b.u], ['Q', b.Q, '']],
    q: bq('3 dB bandwidth of the preselector', b.u, bw),
    w: ["For a tuned circuit B = f_{0}/Q.", "B = ".concat(DEP.sig(b.rf), "/").concat(DEP.sig(b.Q), " = ").concat(DEP.sig(bw), " ").concat(b.u, "."), b.name === 'AM' ? "An AM signal needs ".concat(DEP.sig(2 * 5), " kHz for 5 kHz audio, so ").concat(bw >= 10 ? 'this circuit passes it' : 'this circuit would cut the sidebands', ".") : "A broadcast FM signal needs about 0.18 MHz, so ".concat(bw >= 0.18 ? 'this circuit passes it' : 'this circuit would cut the sidebands', ".")]
  };
});
BP.add('m2', 'B2-P5', 'Capacitance ratio of the oscillator tuning', function (R, P) {
  var f1 = P([520, 530, 540, 550]),
    f2 = P([1600, 1620, 1700]),
    IF = P([450, 455, 460]),
    lo1 = f1 + IF,
    lo2 = f2 + IF,
    r = Math.pow(lo2 / lo1, 2);
  return {
    given: [['Lowest station', f1, 'kHz'], ['Highest station', f2, 'kHz'], ['Intermediate frequency', IF, 'kHz']],
    q: bq('Capacitance ratio C_{max}/C_{min} of the oscillator tuning', '', r),
    w: ["High-side injection: f_{LO} runs from ".concat(DEP.sig(f1), " + ").concat(DEP.sig(IF), " = ").concat(DEP.sig(lo1), " kHz to ").concat(DEP.sig(f2), " + ").concat(DEP.sig(IF), " = ").concat(DEP.sig(lo2), " kHz."), "Frequency ratio = ".concat(DEP.sig(lo2), "/").concat(DEP.sig(lo1), " = ").concat(DEP.sig(lo2 / lo1), "."), "f \u221D 1/\u221AC, so the capacitance ratio is the square of the frequency ratio: ".concat(DEP.sig(lo2 / lo1), "\xB2 = ").concat(DEP.sig(r), ".")]
  };
});
BP.add('m2', 'B2-P6', 'IF filter loss when mistuned (bench model)', function (R, P) {
  var bw = P([6, 10, 10, 15]),
    m = P([1, 1.5, 2, 2.5, 3]),
    d = bw * m * (R() < .5 ? 1 : -1),
    rf = P([800, 1010, 1200]),
    lo = rf + 455 + d,
    att = 10 * bLog(1 + Math.pow(2 * Math.abs(d) / bw, 6));
  return {
    given: [['Received frequency f_{RF}', rf, 'kHz'], ['Oscillator f_{LO}', lo, 'kHz'], ['Nominal IF', 455, 'kHz'], ['IF filter bandwidth', bw, 'kHz']],
    q: bq('IF filter loss at the mistuned IF', 'dB', att),
    w: ["f_{IF} = f_{LO} \u2212 f_{RF} = ".concat(DEP.sig(lo), " \u2212 ").concat(DEP.sig(rf), " = ").concat(DEP.sig(lo - rf), " kHz, which is ").concat(DEP.sig(d), " kHz from 455 kHz."), "The bench models the IF filter with a third-order roll-off: loss = 10 log[1 + (2\u0394/B)^{6}].", "2\u0394/B = 2 \xD7 ".concat(DEP.sig(Math.abs(d)), "/").concat(DEP.sig(bw), " = ").concat(DEP.sig(2 * Math.abs(d) / bw), ", so loss = 10 log(").concat(DEP.sig(1 + Math.pow(2 * Math.abs(d) / bw, 6)), ") = ").concat(DEP.sig(att), " dB.")]
  };
});
BP.add('m2', 'B2-P7', 'Desired signal over the image', function (R, P) {
  var b = bBand(R, P),
    imgRel = P([0, 10, 15, 20, 30]),
    img = b.rf + 2 * b.IF,
    rho = img / b.rf - b.rf / img,
    irr = 20 * bLog(Math.sqrt(1 + b.Q * b.Q * rho * rho)),
    m = irr - imgRel;
  return {
    given: [['Received frequency f_{RF}', b.rf, b.u], ['Intermediate frequency f_{IF}', b.IF, b.u], ['Preselector Q', b.Q, ''], ['Image station is stronger than the wanted one by', imgRel, 'dB']],
    q: bq('Wanted signal over the image after the preselector', 'dB', m),
    w: ["f_{img} = ".concat(DEP.sig(img), " ").concat(b.u, ", \u03C1 = ").concat(DEP.sig(img / b.rf), " \u2212 ").concat(DEP.sig(b.rf / img), " = ").concat(DEP.sig(rho), "."), "IFRR = \u221A(1 + ".concat(DEP.sig(b.Q), "\xB2 \xD7 ").concat(DEP.sig(rho), "\xB2) = ").concat(DEP.sig(Math.sqrt(1 + b.Q * b.Q * rho * rho)), " = ").concat(DEP.sig(irr), " dB."), "The circuit gives the wanted station ".concat(DEP.sig(irr), " dB over the image, and the image started ").concat(DEP.sig(imgRel), " dB higher, so the margin is ").concat(DEP.sig(irr), " \u2212 ").concat(DEP.sig(imgRel), " = ").concat(DEP.sig(m), " dB.")]
  };
});
BP.add('m3', 'B3-P1', 'AM modulation index from the scope', function (R, P) {
  var vc = P([2, 3, 4, 5, 6, 8]),
    m = P([.2, .3, .4, .5, .6, .7, .8, .9]),
    vmax = vc * (1 + m),
    vmin = vc * (1 - m),
    mm = (vmax - vmin) / (vmax + vmin);
  return {
    given: [['Envelope maximum V_{max}', +vmax.toPrecision(5), 'V'], ['Envelope minimum V_{min}', +vmin.toPrecision(5), 'V']],
    q: bq('Modulation index m', '', mm),
    w: ["V_{max} = V_{c} + V_{m} and V_{min} = V_{c} \u2212 V_{m}, so V_{m} = (V_{max} \u2212 V_{min})/2 and V_{c} = (V_{max} + V_{min})/2.", "m = V_{m}/V_{c} = (V_{max} \u2212 V_{min})/(V_{max} + V_{min}) = (".concat(DEP.sig(vmax), " \u2212 ").concat(DEP.sig(vmin), ")/(").concat(DEP.sig(vmax), " + ").concat(DEP.sig(vmin), ") = ").concat(DEP.sig(mm), ".")]
  };
});
BP.add('m3', 'B3-P2', 'AM power and efficiency', function (R, P) {
  var vc = P([2, 4, 5, 8, 10]),
    m = P([.4, .5, .6, .8, 1]),
    a = amModel(vc, vc * m),
    pc = vc * vc / 100,
    t = P(['Pt', 'Psb', 'eff']);
  var q = t === 'Pt' ? bq('Total transmitted power P_{t}', 'mW', a.Pt * 1e3) : t === 'Psb' ? bq('Power in one sideband', 'mW', a.Psb * 1e3) : bq('Transmission efficiency', '%', a.eff * 100);
  return {
    given: [['Carrier amplitude V_{c}', vc, 'V'], ['Modulation index m', m, ''], ['Load resistance', 50, 'Ω']],
    q: q,
    w: ["P_{c} = V_{c}\xB2/(2R) = ".concat(DEP.sig(vc), "\xB2/(2 \xD7 50) = ").concat(DEP.sig(pc * 1e3), " mW."), t === 'Pt' ? "P_{t} = P_{c}(1 + m\xB2/2) = ".concat(DEP.sig(pc * 1e3), " \xD7 (1 + ").concat(DEP.sig(m), "\xB2/2) = ").concat(DEP.sig(a.Pt * 1e3), " mW.") : t === 'Psb' ? "Each sideband carries m\xB2P_{c}/4 = ".concat(DEP.sig(m), "\xB2 \xD7 ").concat(DEP.sig(pc * 1e3), "/4 = ").concat(DEP.sig(a.Psb * 1e3), " mW.") : "\u03B7 = m\xB2/(2 + m\xB2) = ".concat(DEP.sig(m), "\xB2/(2 + ").concat(DEP.sig(m), "\xB2) = ").concat(DEP.sig(a.eff * 100), " %, the fraction of P_{t} that is in the sidebands.")]
  };
});
BP.add('m3', 'B3-P3', 'AM sidebands and bandwidth', function (R, P) {
  var fc = P([540, 710, 1010, 1370, 1600]),
    fm = P([2, 3, 4.5, 5, 7.5, 10]),
    t = P(['usb', 'lsb', 'bw']);
  var ans = t === 'usb' ? fc + fm : t === 'lsb' ? fc - fm : 2 * fm,
    lab = t === 'usb' ? 'Upper sideband frequency' : t === 'lsb' ? 'Lower sideband frequency' : 'AM bandwidth';
  return {
    given: [['Carrier frequency f_{c}', fc, 'kHz'], ['Message frequency f_{m}', fm, 'kHz']],
    q: bq(lab, 'kHz', ans),
    w: ["The sidebands are f_{c} \xB1 f_{m}: ".concat(DEP.sig(fc - fm), " kHz and ").concat(DEP.sig(fc + fm), " kHz."), "The bandwidth is the span between them, 2f_{m} = ".concat(DEP.sig(2 * fm), " kHz, whatever the modulation index.")]
  };
});
BP.add('m3', 'B3-P4', 'FM index and Carson bandwidth', function (R, P) {
  var df = P([5, 10, 15, 25, 50, 75]),
    fm = P([1, 2.5, 3, 5, 10, 15]),
    f = fmModel(5, df, fm),
    t = P(['m', 'bw']);
  return {
    given: [['Peak deviation Δf', df, 'kHz'], ['Message frequency f_{m}', fm, 'kHz']],
    q: t === 'm' ? bq('Modulation index m', '', f.m) : bq('Carson bandwidth', 'kHz', f.carson),
    w: ["m = \u0394f/f_{m} = ".concat(DEP.sig(df), "/").concat(DEP.sig(fm), " = ").concat(DEP.sig(f.m), "."), t === 'm' ? "The signal is ".concat(f.cls.toLowerCase(), ".") : "Carson: B = 2(\u0394f + f_{m}) = 2 \xD7 (".concat(DEP.sig(df), " + ").concat(DEP.sig(fm), ") = ").concat(DEP.sig(f.carson), " kHz.")]
  };
});
BP.add('m3', 'B3-P5', 'Significant FM sideband pairs', function (R, P) {
  var m = P([.5, 1, 2, 3, 4, 5, 6]),
    fm = 5,
    f = fmModel(5, m * fm, fm),
    js = [];
  for (var n = 0; n <= f.pairs + 1; n++) js.push("J_{".concat(n, "} = ").concat(DEP.sig(Math.abs(f.J[n] === undefined ? besselJ(n, m) : f.J[n]), 3)));
  return {
    given: [['Modulation index m', m, ''], ['Count a pair when |J_{n}(m)| is above', '0.01', '']],
    q: bq('Number of significant sideband pairs', '', f.pairs, {
      x: true
    }),
    w: ["The n-th sideband pair has amplitude |J_{n}(m)|, where J is the Bessel function of the first kind.", "For m = ".concat(DEP.sig(m), ": ").concat(js.join(', '), "."), "The last pair above 0.01 is n = ".concat(f.pairs, ", so there are ").concat(f.pairs, " pairs (").concat(2 * f.pairs, " sidebands plus the carrier).")]
  };
});
BP.add('m3', 'B3-P6', 'Digital symbol rate and null bandwidth', function (R, P) {
  var sc = P(['BPSK', 'QPSK', '8PSK', '16QAM', '64QAM']),
    k = DIG[sc].k,
    n = P([20, 32, 64, 100, 150]),
    fb = k * n,
    t = P(['baud', 'null']);
  return {
    given: [['Scheme', sc, ''], ['Bit rate f_{b}', fb, 'kb/s']],
    q: t === 'baud' ? bq('Symbol rate', 'kbaud', n, {
      x: true
    }) : bq('Null-to-null bandwidth', 'kHz', 2 * n, {
      x: true
    }),
    w: ["".concat(sc, " sends k = ").concat(k, " bit").concat(k > 1 ? 's' : '', " per symbol."), "Symbol rate = f_{b}/k = ".concat(DEP.sig(fb), "/").concat(k, " = ").concat(DEP.sig(n), " kbaud."), t === 'baud' ? '' : "The main lobe of rectangular pulses is twice the symbol rate wide: 2 \xD7 ".concat(DEP.sig(n), " = ").concat(DEP.sig(2 * n), " kHz.")].filter(Boolean)
  };
});
BP.add('m3', 'B3-P7', 'E_{b}/N_{0} from E_{s}/N_{0}', function (R, P) {
  var sc = P(['QPSK', '8PSK', '16QAM', '64QAM']),
    k = DIG[sc].k,
    es = P([10, 12, 14, 16, 18, 20, 22]),
    eb = es - toDB(k);
  return {
    given: [['Scheme', sc, ''], ['E_{s}/N_{0}', es, 'dB']],
    q: bq('E_{b}/N_{0}', 'dB', eb),
    w: ["E_{s} = k E_{b}, with k = ".concat(k, " bits per symbol, so E_{b}/N_{0} = E_{s}/N_{0} \u2212 10 log k."), "E_{b}/N_{0} = ".concat(DEP.sig(es), " \u2212 10 log ").concat(k, " = ").concat(DEP.sig(es), " \u2212 ").concat(DEP.sig(toDB(k)), " = ").concat(DEP.sig(eb), " dB.")]
  };
});
BP.add('m3', 'B3-P8', 'BER of BPSK or QPSK', function (R, P) {
  var sc = P(['BPSK', 'QPSK']),
    eb = P([4, 5, 6, 7, 8, 9, 9.6, 10, 10.5]),
    es = eb + toDB(DIG[sc].k),
    ber = berTheory(sc, es),
    n = bLog(ber),
    arg = Math.sqrt(2 * fromDB(eb));
  return {
    given: [['Scheme', sc, ''], ['E_{b}/N_{0}', eb, 'dB']],
    q: bq('BER as the exponent n in BER = 10^{n}', '', n, {
      tol: .3,
      note: 'Accepted within ±0.3 (a factor of 2 in the error rate). Use a Q-function table or a calculator.'
    }),
    w: ["BPSK and QPSK have the same BER at the same E_{b}/N_{0}: BER = Q(\u221A(2E_{b}/N_{0})).", "E_{b}/N_{0} = ".concat(DEP.sig(eb), " dB = ").concat(DEP.sig(fromDB(eb)), ", so the argument is \u221A(2 \xD7 ").concat(DEP.sig(fromDB(eb)), ") = ").concat(DEP.sig(arg), "."), "Q(".concat(DEP.sig(arg), ") = ").concat(ber.toExponential(2), ", so the exponent is n = log(").concat(ber.toExponential(2), ") = ").concat(DEP.sig(n, 3), ".")]
  };
});
BP.add('m4', 'B4-P1', 'Free-space path loss', function (R, P) {
  var d = P([1, 3, 10, 30, 100, 300, 800, 2000]),
    f = P([1.01, 9.5, 98.1, 150, 435, 900, 2400]),
    l = 32.44 + 20 * bLog(d) + 20 * bLog(f);
  return {
    given: [['Distance d', d, 'km'], ['Frequency f', f, 'MHz']],
    q: bq('Free-space path loss', 'dB', l),
    w: ["FSPL = 32.44 + 20 log d(km) + 20 log f(MHz).", "= 32.44 + 20 log(".concat(DEP.sig(d), ") + 20 log(").concat(DEP.sig(f), ") = 32.44 + ").concat(DEP.sig(20 * bLog(d)), " + ").concat(DEP.sig(20 * bLog(f)), " = ").concat(DEP.sig(l), " dB.")]
  };
});
BP.add('m4', 'B4-P2', 'Signal at the receiving antenna', function (R, P) {
  var ps = P([1, 5, 10, 50, 100]),
    gt = P([0, 3, 6, 10]),
    gr = P([0, 2, 3, 6]),
    d = P([5, 20, 50, 150]),
    f = P([98.1, 150, 435, 900]),
    pd = toDB(ps * 1000),
    l = 32.44 + 20 * bLog(d) + 20 * bLog(f),
    s = pd + gt + gr - l;
  return {
    given: [['Transmitter power', ps, 'W'], ['Transmit antenna gain', gt, 'dBi'], ['Receive antenna gain', gr, 'dBi'], ['Distance', d, 'km'], ['Frequency', f, 'MHz']],
    q: bq('Signal at the receive antenna', 'dBm', s),
    w: ["P_{s} = 10 log(".concat(DEP.sig(ps * 1000), " mW) = ").concat(DEP.sig(pd), " dBm."), "FSPL = 32.44 + 20 log(".concat(DEP.sig(d), ") + 20 log(").concat(DEP.sig(f), ") = ").concat(DEP.sig(l), " dB."), "S = P_{s} + G_{t} + G_{r} \u2212 FSPL = ".concat(DEP.sig(pd), " + ").concat(DEP.sig(gt), " + ").concat(DEP.sig(gr), " \u2212 ").concat(DEP.sig(l), " = ").concat(DEP.sig(s), " dBm.")]
  };
});
BP.add('m4', 'B4-P3', 'Thermal noise power', function (R, P) {
  var T = P([50, 100, 150, 290, 290, 500]),
    B = P([1e3, 1e4, 3e4, 2e5, 1e6, 5e6]),
    n = toDB(KB * T * B / 1e-3);
  return {
    given: [['Source temperature T', T, 'K'], ['Noise bandwidth B', B, 'Hz']],
    q: bq('Available noise power N = kTB', 'dBm', n),
    w: ["k = 1.38 \xD7 10^{\u221223} J/K, so N = kTB = 1.38 \xD7 10^{\u221223} \xD7 ".concat(DEP.sig(T), " \xD7 ").concat(DEP.sig(B), " = ").concat(DEP.sig(KB * T * B), " W."), "In dBm: 10 log(".concat(DEP.sig(KB * T * B), " W/1 mW) = ").concat(DEP.sig(n), " dBm."), "Check: \u2212174 dBm/Hz at 290 K plus 10 log B gives \u2212174 + ".concat(DEP.sig(10 * bLog(B)), " = ").concat(DEP.sig(-174 + 10 * bLog(B)), " dBm at 290 K.")]
  };
});
BP.add('m4', 'B4-P4', 'Noise figure of a receive chain', function (R, P) {
  var L = P([.5, 1, 1.5, 2, 3]),
    g2 = P([10, 15, 20]),
    nf2 = P([1, 1.5, 2, 2.5]),
    nf3 = P([6, 7, 8, 10]),
    F1 = fromDB(L),
    G1 = 1 / F1,
    F2 = fromDB(nf2),
    G2 = fromDB(g2),
    F3 = fromDB(nf3),
    F = F1 + (F2 - 1) / G1 + (F3 - 1) / (G1 * G2),
    nf = toDB(F);
  return {
    given: [['Feed loss (a passive stage at 290 K)', L, 'dB'], ['LNA gain', g2, 'dB'], ['LNA noise figure', nf2, 'dB'], ['Mixer noise figure', nf3, 'dB']],
    q: bq('System noise figure', 'dB', nf),
    w: ['Friis: F = F_{1} + (F_{2} − 1)/G_{1} + (F_{3} − 1)/(G_{1}G_{2}).', "Feed: F_{1} = ".concat(DEP.sig(F1), " (its noise figure equals its loss) and G_{1} = 1/").concat(DEP.sig(F1), " = ").concat(DEP.sig(G1), "."), "LNA: F_{2} = ".concat(DEP.sig(F2), ", G_{2} = ").concat(DEP.sig(G2), ". Mixer: F_{3} = ").concat(DEP.sig(F3), "."), "F = ".concat(DEP.sig(F1), " + ").concat(DEP.sig(F2 - 1), "/").concat(DEP.sig(G1), " + ").concat(DEP.sig(F3 - 1), "/").concat(DEP.sig(G1 * G2), " = ").concat(DEP.sig(F), ", so NF = 10 log ").concat(DEP.sig(F), " = ").concat(DEP.sig(nf), " dB.")]
  };
});
BP.add('m4', 'B4-P5', 'Equivalent noise temperature', function (R, P) {
  var nf = P([1, 1.5, 2, 3, 4, 5, 6, 8]),
    F = fromDB(nf),
    te = 290 * (F - 1);
  return {
    given: [['Noise figure', nf, 'dB'], ['Reference temperature T_{0}', 290, 'K']],
    q: bq('Equivalent noise temperature T_{e}', 'K', te),
    w: ["F = 10^{NF/10} = 10^{".concat(DEP.sig(nf), "/10} = ").concat(DEP.sig(F), "."), "T_{e} = T_{0}(F \u2212 1) = 290 \xD7 (".concat(DEP.sig(F), " \u2212 1) = ").concat(DEP.sig(te), " K.")]
  };
});
BP.add('m4', 'B4-P6', 'Output signal-to-noise ratio', function (R, P) {
  var S = P([-100, -105, -110, -95, -90]),
    B = P([1e4, 3e4, 2e5, 1e6]),
    nf = P([2, 3, 4, 5, 6]),
    n = toDB(KB * 290 * B / 1e-3),
    snr = S - n - nf;
  return {
    given: [['Signal at the antenna', S, 'dBm'], ['Bandwidth', B, 'Hz'], ['System noise figure', nf, 'dB'], ['Source temperature', 290, 'K']],
    q: bq('SNR at the receiver output', 'dB', snr),
    w: ["Source noise: N = kTB = 10 log(1.38 \xD7 10^{\u221223} \xD7 290 \xD7 ".concat(DEP.sig(B), "/1 mW) = ").concat(DEP.sig(n), " dBm."), "The receiver adds noise equal to its noise figure, so SNR_{out} = S \u2212 N \u2212 NF.", "SNR_{out} = ".concat(DEP.sig(S), " \u2212 (").concat(DEP.sig(n), ") \u2212 ").concat(DEP.sig(nf), " = ").concat(DEP.sig(snr), " dB.")]
  };
});
BP.add('m4', 'B4-P7', 'Shannon capacity', function (R, P) {
  var B = P([3, 10, 25, 100, 200, 1000]),
    snr = P([0, 3, 6, 10, 15, 20, 30]),
    c = B * Math.log2(1 + fromDB(snr));
  return {
    given: [['Bandwidth', B, 'kHz'], ['Signal-to-noise ratio', snr, 'dB']],
    q: bq('Channel capacity', 'kb/s', c),
    w: ["S/N = 10^{".concat(DEP.sig(snr), "/10} = ").concat(DEP.sig(fromDB(snr)), "."), "C = B log_{2}(1 + S/N) = ".concat(DEP.sig(B), " \xD7 log_{2}(").concat(DEP.sig(1 + fromDB(snr)), ") = ").concat(DEP.sig(B), " \xD7 ").concat(DEP.sig(Math.log2(1 + fromDB(snr))), " = ").concat(DEP.sig(c), " kb/s.")]
  };
});
BP.add('m4', 'B4-P8', 'Loss after changing distance', function (R, P) {
  var d1 = P([1, 2, 5, 10, 20, 50]),
    n = P([2, 3, 4, 5, 10]),
    f = P([98.1, 435, 900, 2400]),
    l1 = 32.44 + 20 * bLog(d1) + 20 * bLog(f),
    l2 = l1 + 20 * bLog(n);
  return {
    given: [['Path loss at ' + DEP.sig(d1) + ' km', +l1.toPrecision(5), 'dB'], ['New distance', d1 * n, 'km']],
    q: bq('Path loss at the new distance', 'dB', l2),
    w: ["Free-space loss grows as d\xB2, so changing the distance by a factor ".concat(DEP.sig(n), " changes the loss by 20 log ").concat(DEP.sig(n), " = ").concat(DEP.sig(20 * bLog(n)), " dB."), "New loss = ".concat(DEP.sig(l1), " + ").concat(DEP.sig(20 * bLog(n)), " = ").concat(DEP.sig(l2), " dB."), n === 2 ? 'Each doubling adds 6 dB, not 3 dB.' : '']
  };
});
BP.add('m4', 'B4-P9', 'Range for a required signal level', function (R, P) {
  var ps = P([0, 10, 20, 30, 40]),
    gt = P([0, 3, 6]),
    gr = P([0, 3, 6]),
    f = P([98.1, 150, 435, 900]),
    smin = P([-110, -100, -95, -90]),
    lg = ps + gt + gr - smin - 32.44 - 20 * bLog(f),
    d = Math.pow(10, lg / 20);
  return {
    given: [['Transmitter power', ps, 'dBm'], ['Transmit antenna gain', gt, 'dBi'], ['Receive antenna gain', gr, 'dBi'], ['Frequency', f, 'MHz'], ['Weakest usable signal', smin, 'dBm']],
    q: bq('Greatest free-space range', 'km', d),
    w: ["The allowed path loss is P_{s} + G_{t} + G_{r} \u2212 S_{min} = ".concat(DEP.sig(ps), " + ").concat(DEP.sig(gt), " + ").concat(DEP.sig(gr), " \u2212 (").concat(DEP.sig(smin), ") = ").concat(DEP.sig(ps + gt + gr - smin), " dB."), "FSPL = 32.44 + 20 log d + 20 log f, so 20 log d = ".concat(DEP.sig(ps + gt + gr - smin), " \u2212 32.44 \u2212 ").concat(DEP.sig(20 * bLog(f)), " = ").concat(DEP.sig(lg), "."), "d = 10^{".concat(DEP.sig(lg), "/20} = ").concat(DEP.sig(d), " km (free space; a real path is usually shorter).")]
  };
});
BP.make = function (tid, seed) {
  var t = BP.T[tid];
  if (!t) return null;
  var R = DEP.rng(seed * 7919 + tid.length * 131 + tid.charCodeAt(tid.length - 1) * 17 + tid.charCodeAt(1) * 101 >>> 0),
    P = function P(a) {
      return a[Math.floor(R() * a.length)];
    };
  for (var tries = 0; tries < 40; tries++) {
    var _g = void 0;
    try {
      _g = t.gen(R, P);
    } catch (e) {
      continue;
    }
    var q = _g.q;
    if (typeof q.ans !== 'number' || !isFinite(q.ans)) continue;
    var w = _g.w.filter(Boolean);
    if (w.some(function (x) {
      return /undefined|NaN|Infinity/.test(x);
    })) continue;
    return {
      fid: tid,
      name: t.name,
      topic: t.sec,
      s: 'B',
      seed: seed,
      bench: true,
      given: _g.given.map(function (a, i) {
        return {
          k: 'g' + i,
          label: a[0],
          unit: DEP.unit(a[2]),
          val: a[1],
          txt: typeof a[1] === 'string'
        };
      }),
      target: {
        idx: 0,
        label: q.label,
        unit: q.unit,
        ans: q.ans,
        kind: 'num',
        exact: !!q.x,
        tol: q.tol !== undefined ? q.tol : DEP.tolOf(q.unit, q.ans, !!q.x),
        note: q.note || ''
      },
      w: w
    };
  }
  return null;
};
export var _depSteps = DEP.steps;
DEP.steps = function (p) {
  return p.w ? p.w : _depSteps(p);
};
BP.set = function (sec, n, seed) {
  var R = DEP.rng(seed >>> 0),
    a = _toConsumableArray(BP.sec[sec]);
  for (var i = a.length - 1; i > 0; i--) {
    var j = Math.floor(R() * (i + 1));
    var _ref125 = [a[j], a[i]];
    a[i] = _ref125[0];
    a[j] = _ref125[1];
  }
  var out = [];
  for (var _i11 = 0; _i11 < n; _i11++) {
    var p = BP.make(a[_i11 % a.length], seed * 31 + _i11 * 977 + 1);
    if (p) out.push(p);
  }
  return out;
};
BD.T = {
  B1: {
    name: 'Block diagram',
    color: 'var(--cyan)'
  },
  B2: {
    name: 'Superheterodyne',
    color: 'var(--green)'
  },
  B3: {
    name: 'Modulation',
    color: 'var(--amber)'
  },
  B4: {
    name: 'Link budget',
    color: 'var(--cyan)'
  }
};
DEP.design.push({
  id: 'DS13',
  s: 'B1',
  bench: true,
  title: 'An FM broadcast link, block by block',
  intro: 'Follow one FM signal from the power amplifier to the discriminator. Each block changes the signal level or the frequency, and each step uses the result of the one before.',
  refs: 'F92 F104',
  gen: function gen(R, P) {
    var W = DEP.W,
      pw = P([100, 250, 500, 1000]),
      lf = P([1, 1.5, 2, 3]),
      gt = P([6, 9, 12]),
      d = P([20, 40, 60, 80]),
      f = P([88.1, 93.7, 98.1, 101.7, 106.3]),
      gr = P([0, 2, 3]),
      g1 = P([8, 10, 12]),
      gm = P([-8, -7, -6]),
      gi = P([30, 35, 40]);
    var dbm = toDB(pw * 1000),
      eirp = dbm - lf + gt,
      l = 32.44 + 20 * Math.log10(d) + 20 * Math.log10(f),
      s = eirp + gr - l,
      lev = s + g1 + gm + gi,
      lo = +(f + 10.7).toPrecision(7);
    return {
      given: [['Transmitter power', pw, 'W'], ['Feed loss at the transmitter', lf, 'dB'], ['Transmit antenna gain', gt, 'dBi'], ['Receive antenna gain', gr, 'dBi'], ['Distance', d, 'km'], ['Frequency', f, 'MHz'], ['RF amplifier / mixer / IF amplifier gains', "".concat(g1, " / ").concat(gm, " / ").concat(gi, " dB"), '']],
      steps: [DEP.step('Power amplifier output P_{s}', 'dBm', dbm, "P_{s} = 10 log(".concat(W(pw * 1000), " mW) = ").concat(W(dbm), " dBm")), DEP.step('Effective radiated power (EIRP)', 'dBm', eirp, "EIRP = P_{s} \u2212 feed loss + G_{t} = ".concat(W(dbm), " \u2212 ").concat(W(lf), " + ").concat(W(gt), " = ").concat(W(eirp), " dBm")), DEP.step('Free-space path loss', 'dB', l, "FSPL = 32.44 + 20 log(".concat(W(d), ") + 20 log(").concat(W(f), ") = 32.44 + ").concat(W(20 * Math.log10(d)), " + ").concat(W(20 * Math.log10(f)), " = ").concat(W(l), " dB")), DEP.step('Signal at the receive antenna', 'dBm', s, "S = EIRP + G_{r} \u2212 FSPL = ".concat(W(eirp), " + ").concat(W(gr), " \u2212 ").concat(W(l), " = ").concat(W(s), " dBm")), DEP.step('Signal level at the limiter input', 'dBm', lev, "Gains add in dB: ".concat(W(s), " + ").concat(W(g1), " + (").concat(W(gm), ") + ").concat(W(gi), " = ").concat(W(lev), " dBm")), DEP.step('Local oscillator frequency of the receiver', 'MHz', lo, "High-side injection with the 10.7 MHz FM IF: f_{LO} = f_{RF} + f_{IF} = ".concat(W(f), " + 10.7 = ").concat(W(lo), " MHz"))]
    };
  }
}, {
  id: 'DS14',
  s: 'B2',
  bench: true,
  title: 'Specify an AM receiver front end',
  intro: 'A broadcast AM radio must reject an image station at the top of its band. Work out the image, the Q the single tuned circuit needs, what that does to bandwidth, and how far the oscillator must tune.',
  refs: 'F17 F18 F15',
  gen: function gen(R, P) {
    var W = DEP.W,
      rf = P([1400, 1500, 1600, 1700]),
      f1 = P([530, 540, 550]),
      over = P([10, 15, 20]),
      want = P([10, 15, 20]),
      IF = 455;
    var img = rf + 2 * IF,
      rho = img / rf - rf / img,
      t = over + want,
      I = Math.pow(10, t / 20),
      q = Math.sqrt(I * I - 1) / rho,
      qc = Math.ceil(q),
      bw = rf / qc,
      lo1 = f1 + IF,
      lo2 = rf + IF,
      cr = Math.pow(lo2 / lo1, 2);
    return {
      given: [['Top station f_{RF}', rf, 'kHz'], ['Bottom of the band', f1, 'kHz'], ['Intermediate frequency', IF, 'kHz'], ['Image station is stronger by', over, 'dB'], ['Wanted signal must end up above the image by', want, 'dB']],
      steps: [DEP.step('Image frequency f_{img}', 'kHz', img, "f_{img} = f_{RF} + 2f_{IF} = ".concat(W(rf), " + ").concat(W(2 * IF), " = ").concat(W(img), " kHz"), {
        x: 1
      }), DEP.step('Frequency term ρ', '', rho, "\u03C1 = f_{img}/f_{RF} \u2212 f_{RF}/f_{img} = ".concat(W(img / rf), " \u2212 ").concat(W(rf / img), " = ").concat(W(rho))), DEP.step('Image rejection the preselector must give', 'dB', t, "The image starts ".concat(W(over), " dB stronger and the wanted signal must finish ").concat(W(want), " dB above it, so the circuit must supply ").concat(W(over), " + ").concat(W(want), " = ").concat(W(t), " dB"), {
        x: 1
      }), DEP.step('Preselector Q needed (exact value, not rounded up)', '', q, "IFRR = 10^{".concat(W(t), "/20} = ").concat(W(I), ", so Q = \u221A(IFRR\xB2 \u2212 1)/\u03C1 = \u221A(").concat(W(I), "\xB2 \u2212 1)/").concat(W(rho), " = ").concat(W(q))), DEP.step('3 dB bandwidth of the preselector at the top of the band, using Q rounded up to a whole number', 'kHz', bw, "Q = ".concat(qc, ". B = f_{RF}/Q = ").concat(W(rf), "/").concat(qc, " = ").concat(W(bw), " kHz. A 10 kHz AM channel needs at least 10 kHz, so ").concat(bw >= 10 ? 'the sidebands pass' : 'the sidebands would be cut')), DEP.step('Capacitance ratio C_{max}/C_{min} of the oscillator tuning over the whole band', '', cr, "f_{LO} runs from ".concat(W(lo1), " to ").concat(W(lo2), " kHz, a ratio of ").concat(W(lo2 / lo1), ". Capacitance varies as 1/f\xB2, so the ratio is ").concat(W(lo2 / lo1), "\xB2 = ").concat(W(cr)))]
    };
  }
}, {
  id: 'DS15',
  s: 'B3',
  bench: true,
  title: 'Fit a digital link into a narrower channel',
  intro: 'A radio link carries a fixed bit rate. Compare QPSK with 16-QAM for bandwidth and see what the saving costs in power.',
  refs: 'F43 F48',
  gen: function gen(R, P) {
    var W = DEP.W,
      fb = P([480, 640, 960, 1200, 1920]),
      es = P([18, 20, 22, 24]);
    var bq4 = fb / 2,
      bq16 = fb / 4,
      eb = es - toDB(4),
      eb2 = es - toDB(2),
      arg = Math.sqrt(0.8 * fromDB(eb)),
      ber16 = berTheory('16QAM', es),
      n16 = Math.log10(ber16),
      berq = berTheory('QPSK', es);
    return {
      given: [['Bit rate f_{b}', fb, 'kb/s'], ['E_{s}/N_{0} at the receiver for 16-QAM', es, 'dB']],
      steps: [DEP.step('QPSK symbol rate', 'kbaud', bq4, "k = 2, so f_{b}/k = ".concat(W(fb), "/2 = ").concat(W(bq4), " kbaud"), {
        x: 1
      }), DEP.step('QPSK null-to-null bandwidth', 'kHz', 2 * bq4, "2 \xD7 symbol rate = 2 \xD7 ".concat(W(bq4), " = ").concat(W(2 * bq4), " kHz"), {
        x: 1
      }), DEP.step('16-QAM null-to-null bandwidth', 'kHz', 2 * bq16, "k = 4: symbol rate ".concat(W(bq16), " kbaud, bandwidth 2 \xD7 ").concat(W(bq16), " = ").concat(W(2 * bq16), " kHz"), {
        x: 1
      }), DEP.step('Bandwidth saved by 16-QAM compared with QPSK', '%', 50, "(".concat(W(2 * bq4), " \u2212 ").concat(W(2 * bq16), ")/").concat(W(2 * bq4), " = 0.5 = 50 %"), {
        x: 1
      }), DEP.step('E_{b}/N_{0} for 16-QAM', 'dB', eb, "E_{b}/N_{0} = E_{s}/N_{0} \u2212 10 log 4 = ".concat(W(es), " \u2212 ").concat(W(toDB(4)), " = ").concat(W(eb), " dB")), DEP.step('16-QAM bit error rate, as the exponent n in BER = 10^{n} (accepted within ±0.3)', '', n16, ["BER \u2248 0.75 Q(\u221A(0.8 E_{b}/N_{0})); E_{b}/N_{0} = ".concat(W(fromDB(eb)), ", so the argument is ").concat(W(arg)), "BER = ".concat(ber16.toExponential(2), " = 10^{").concat(W(n16, 3), "}. For comparison QPSK at the same E_{s}/N_{0} gives ").concat(berq.toExponential(1), ": the saving in bandwidth is paid for in power")], {
        tol: .3,
        note: 'Accepted within ±0.3 (a factor of 2 in the error rate).'
      })]
    };
  }
}, {
  id: 'DS16',
  s: 'B4',
  bench: true,
  title: 'Link budget from the transmitter to Shannon',
  intro: 'Build the complete budget of a VHF link: path loss, received signal, receiver noise figure, noise power, signal-to-noise ratio and the capacity the channel could carry.',
  refs: 'F92 F36 F26 F41',
  gen: function gen(R, P) {
    var W = DEP.W,
      ps = P([20, 30, 40]),
      gt = P([3, 6, 9]),
      gr = P([0, 3]),
      d = P([10, 20, 40]),
      f = P([98.1, 150, 435]),
      B = P([25, 50, 200]),
      L = P([.5, 1, 1.5]),
      g2 = P([12, 15, 20]),
      nf2 = P([1, 1.5, 2]),
      nf3 = P([6, 8]);
    var l = 32.44 + 20 * Math.log10(d) + 20 * Math.log10(f),
      S = ps + gt + gr - l,
      F1 = fromDB(L),
      G1 = 1 / F1,
      F2 = fromDB(nf2),
      G2 = fromDB(g2),
      F3 = fromDB(nf3),
      F = F1 + (F2 - 1) / G1 + (F3 - 1) / (G1 * G2),
      nf = toDB(F),
      n0 = toDB(KB * 290 * B * 1e3 / 1e-3),
      snr = S - n0 - nf,
      c = B * Math.log2(1 + fromDB(snr));
    return {
      given: [['Transmitter power', ps, 'dBm'], ['Antenna gains G_{t} / G_{r}', "".concat(gt, " / ").concat(gr, " dBi"), ''], ['Distance', d, 'km'], ['Frequency', f, 'MHz'], ['Bandwidth', B, 'kHz'], ['Feed loss / LNA gain / LNA NF / mixer NF', "".concat(L, " / ").concat(g2, " / ").concat(nf2, " / ").concat(nf3, " dB"), '']],
      steps: [DEP.step('Free-space path loss', 'dB', l, "FSPL = 32.44 + 20 log(".concat(W(d), ") + 20 log(").concat(W(f), ") = ").concat(W(l), " dB")), DEP.step('Signal at the receive antenna', 'dBm', S, "S = P_{s} + G_{t} + G_{r} \u2212 FSPL = ".concat(W(ps), " + ").concat(W(gt), " + ").concat(W(gr), " \u2212 ").concat(W(l), " = ").concat(W(S), " dBm")), DEP.step('System noise figure', 'dB', nf, ["F_{1} = ".concat(W(F1), " (feed), G_{1} = ").concat(W(G1), "; F_{2} = ").concat(W(F2), ", G_{2} = ").concat(W(G2), "; F_{3} = ").concat(W(F3)), "F = F_{1} + (F_{2} \u2212 1)/G_{1} + (F_{3} \u2212 1)/(G_{1}G_{2}) = ".concat(W(F), ", so NF = ").concat(W(nf), " dB")]), DEP.step('Source noise power kTB at 290 K', 'dBm', n0, "N = 10 log(1.38 \xD7 10^{\u221223} \xD7 290 \xD7 ".concat(W(B * 1e3), "/1 mW) = ").concat(W(n0), " dBm")), DEP.step('Signal-to-noise ratio at the output', 'dB', snr, "SNR = S \u2212 N \u2212 NF = ".concat(W(S), " \u2212 (").concat(W(n0), ") \u2212 ").concat(W(nf), " = ").concat(W(snr), " dB")), DEP.step('Shannon capacity of the channel', 'kb/s', c, "S/N = ".concat(W(fromDB(snr)), ". C = B log_{2}(1 + S/N) = ").concat(W(B), " \xD7 ").concat(W(Math.log2(1 + fromDB(snr))), " = ").concat(W(c), " kb/s"))]
    };
  }
});
BD.sec.m1.design = ['DS13'];
BD.sec.m2.design = ['DS14'];
BD.sec.m3.design = ['DS15'];
BD.sec.m4.design = ['DS16'];
export var BD_TABS = [['scen', 'Scenarios'], ['chal', 'Challenges'], ['prac', 'Practice'], ['dsg', 'Design problem'], ['lim', 'Limits'], ['tf', 'True or false']];
