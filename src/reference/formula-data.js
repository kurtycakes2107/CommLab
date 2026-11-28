// Formula library data: the 120 formula cards, tables and calculator input specs
// Recovered from CommsLab v34 (main script lines 6400-7612).

export var FORMS = [];
export function fr(s, topic, name, x, vars, pg, o) {
  o = o || {};
  FORMS.push({
    id: 'F' + (FORMS.length + 1),
    s: s,
    topic: topic,
    name: name,
    x: x,
    v: (vars || '').split('|').filter(Boolean).map(function (a) {
      var i = a.indexOf(' = ');
      return i < 0 ? [a, ''] : [a.slice(0, i), a.slice(i + 3)];
    }),
    pg: pg,
    calc: o.calc || null,
    note: o.note || '',
    fix: o.fix || '',
    gl: o.gl || ''
  });
}
export var fnum = function fnum(n) {
  if (typeof n === 'string') return n;
  if (n === null || n === undefined || !isFinite(n)) return '—';
  if (n === 0) return '0';
  var a = Math.abs(n);
  if (a >= 1e7 || a < 1e-3) return n.toExponential(3).replace('e+', 'e');
  return String(Number(n.toPrecision(6)));
};
export var lg10 = Math.log10;
export var CONSTS = [['k_{B}', 'Boltzmann constant', '1.38 × 10^{-23} J/K', 13], ['q', 'Electron charge', '1.6 × 10^{-19} C', 13], ['c', 'Speed of light', '3 × 10^{8} m/s', 9], ['Z_{0}', 'Free-space impedance', '377 Ω', 10], ['T_{a}', 'Reference ambient temperature', '290 K', 18], ['T', 'Kelvin from Celsius', 'T_{c} + 273', 13], ['IF_{AM}', 'AM intermediate frequency', '455 kHz', 13], ['f_{AM}', 'AM broadcast band', '535 – 1605 kHz', 13]];
export var FTABLES = [{
  id: 't-ip',
  s: 'D',
  pg: 33,
  title: 'Private IPv4 address classes',
  cols: ['Class', 'Range', 'Subnet mask', 'Hosts per network', 'Networks'],
  rows: [['A', '10.0.0.0 – 10.255.255.255', '255.0.0.0', '2^{24} − 2', '2^{7}'], ['B', '172.16.0.0 – 172.31.255.255', '255.255.0.0', '2^{16} − 2', '2^{14}'], ['C', '192.168.0.0 – 192.168.255.255', '255.255.255.0', '2^{8} − 2', '2^{21}'], ['D', '224.0.0.0 – 239.255.255.255', '—', 'Reserved for multicasting', ''], ['E', '240.0.0.0 – 254.255.255.255', '—', 'Experimental', '']],
  note: 'IPv4 has 2^{32} = 4 294 967 296 addresses; IPv6 has 2^{128}. The host and network counts are those of the full classful range.'
}, {
  id: 't-wifi',
  s: 'D',
  pg: 33,
  title: 'Wi-Fi generations',
  cols: ['Generation', 'IEEE standard', 'Max link rate (Mb/s)', 'Radio band (GHz)'],
  rows: [['Wi-Fi 7', '802.11be', '1376 – 46120', '2.4 / 5 / 6'], ['Wi-Fi 6E', '802.11ax', '574 – 9608', '6'], ['Wi-Fi 6', '802.11ax', '574 – 9608', '2.4 / 5'], ['Wi-Fi 5', '802.11ac', '433 – 6933', '5'], ['Wi-Fi 4', '802.11n', '72 – 600', '2.4 / 5'], ['Wi-Fi 3', '802.11g', '6 – 54', '2.4']]
}, {
  id: 't-fdm',
  s: 'M',
  pg: 22,
  title: 'AT&T FDM hierarchy',
  cols: ['Level', 'Voice channels', 'Bandwidth', 'Built from'],
  rows: [['Group', '12', '48 kHz', '12 voice channels (4 kHz each)'], ['Supergroup', '60', '240 kHz', '5 groups'], ['Master group', '600', '2.52 MHz', '10 supergroups'], ['Jumbo group', '3600', '16.984 MHz', '6 master groups']]
}, {
  id: 't-isdn',
  s: 'D',
  pg: '31–32',
  title: 'ISDN channels and interfaces',
  cols: ['Item', 'Rate', 'Use'],
  rows: [['B channel', '64 kb/s', 'Voice, data, slow-scan TV, fax'], ['D channel (basic)', '16 kb/s', 'Signaling'], ['D channel (primary)', '64 kb/s', 'Signaling'], ['H0 / H11 / H12', '384 / 1536 / 1920 kb/s', 'High data rates, no signaling'], ['BRI', '2B + D, up to 192 kb/s incl. overhead', 'User interface'], ['PRI, American', '23B + D, 1.544 Mb/s', 'T1 rate'], ['PRI, European', '30B + D, 2.048 Mb/s', 'E1 rate']]
}, {
  id: 't-atm',
  s: 'D',
  pg: 32,
  title: 'ATM basics',
  cols: ['Item', 'Value'],
  rows: [['Cell size', '53 octets'], ['Header', '5 octets'], ['Payload', '48 octets'], ['CBR', 'Constant bit rate; emulates circuit switching'], ['VBR', 'Variable bit rate, non-real-time or real-time'], ['ABR', 'Available bit rate; rate-based flow control for file transfer and e-mail'], ['UBR', 'Unspecified bit rate; catch-all class used for TCP/IP']]
}, {
  id: 't-mw',
  s: 'T',
  pg: 8,
  title: 'Microwave frequency bands',
  cols: ['Band', 'Frequency (GHz)'],
  rows: [['L', '1 – 2'], ['S', '2 – 4'], ['C', '4 – 8'], ['X', '8 – 12'], ['Ku', '12 – 18'], ['K', '18 – 27'], ['Ka', '27 – 40'], ['U', '60 – 80'], ['W', '80 – 100']],
  note: 'Printed as on the sheet. Other references list the bands between 40 and 100 GHz differently (for example U 40 – 60, V 50 – 75, W 75 – 110), so check the table your course uses.'
}, {
  id: 't-cmp',
  s: 'T',
  pg: 8,
  title: 'Microwave versus HF/VHF communication',
  cols: ['Band', 'Transmission medium', 'Antenna', 'Signal form at the antenna', 'Frequency'],
  rows: [['HF/VHF', 'Wire', 'Dipole', 'Voltage / current', '30 – 300 MHz'], ['Microwave', 'Waveguide', 'Parabolic or horn', 'EM waves', '1 – 100 GHz']]
}, {
  id: 't-fiber',
  s: 'T',
  pg: 12,
  title: 'Optical fiber construction',
  cols: ['Layer', 'Diameter', 'Role'],
  rows: [['Core', '8 µm', 'Central part where the light propagates'], ['Cladding', '125 µm', 'Lower refractive index; surrounds the core'], ['Buffer', '250 µm', 'Protective coating against abrasion and shock'], ['Jacket', '400 µm', 'Polyurethane outer jacket holding the whole cable']]
}, {
  id: 't-itu1',
  s: 'P',
  pg: 15,
  title: 'ITU emission designator: type of modulation (character 1)',
  cols: ['Code', 'Meaning'],
  rows: [['A', 'Double sideband (DSB), including DSBFC'], ['B', 'Independent sideband (ISB)'], ['C', 'Vestigial sideband (VSB)'], ['D', 'AM and FM or PM combined'], ['F', 'Frequency modulation (FM)'], ['G', 'Phase modulation (PM)'], ['H', 'Single sideband, full carrier'], ['J', 'Single sideband, suppressed carrier (SSBSC)'], ['K', 'Pulse amplitude modulation (PAM)'], ['L', 'Pulse width modulation (PWM)'], ['M', 'Pulse position modulation (PPM)'], ['N', 'Unmodulated carrier'], ['P', 'Series of pulses without modulation'], ['Q', 'Pulses with phase or frequency modulation within each pulse'], ['R', 'Single sideband, reduced or variable carrier'], ['V', 'Combination of pulse modulation methods'], ['W', 'Combination of any above'], ['X', 'Cases not covered']]
}, {
  id: 't-itu2',
  s: 'P',
  pg: '15–16',
  title: 'ITU emission designator: characters 2 to 5',
  cols: ['Character', 'Code : meaning'],
  rows: [['2: modulating signal', '0 none · 1 one digital channel, no sub-carrier · 2 one digital channel, with sub-carrier · 3 one analog channel · 7 several digital channels · 8 several analog channels · 9 analog and digital · X other'], ['3: type of information', 'A aural telegraphy · B automatic telegraphy · C facsimile · D data, telemetry, command · E telephony · F video · W any combination · X none'], ['4: details of information', 'A to F: two-, four- and multi-condition codes (A two-condition varying; B fixed; C with error correction; D four-condition; E multi-condition; F one character per conditions)'], ['5: multiplexing', 'C code-division · F frequency-division · N none · T time-division · W FDM + TDM · X other']]
}, {
  id: 't-am',
  s: 'P',
  pg: 15,
  title: 'Forms of amplitude modulation (emission codes)',
  cols: ['Code', 'Form'],
  rows: [['A3E', 'Double sideband, full carrier'], ['H3E', 'Single sideband, full carrier'], ['B8E', 'Independent sideband'], ['J3E', 'Single sideband, suppressed carrier'], ['R3E', 'Single sideband, reduced carrier'], ['C3F', 'Vestigial sideband']]
}];
fr('P', 'Amplitude modulation', 'AM bandwidth', 'B_{AM} = 2f_{max}', 'B_{AM} = bandwidth, Hz|f_{max} = highest modulating frequency, Hz', 13, {
  calc: {
    i: [['fm', 'Highest modulating frequency', 'kHz', 5]],
    o: function o(v) {
      return [['B_{AM}', 2 * v.fm, 'kHz'], ['Channels in 535–1605 kHz', Math.floor(1070 / (2 * v.fm)), '']];
    }
  }
});
fr('P', 'Amplitude modulation', 'Carrier and modulating signals', 'e_{c} = E_{c} sin(ω_{c}t)  ;  e_{m} = E_{m} sin(ω_{m}t)', 'e_{c} = carrier signal, V|e_{m} = modulating signal, V|E_{c} = maximum carrier amplitude, V|E_{m} = maximum message amplitude, V|ω = angular frequency, rad/s', 13);
fr('P', 'Amplitude modulation', 'AM wave', 'e_{AM} = A sin(ω_{c}t),  A = E_{c} + e_{m}  →  e_{AM} = E_{c} sin(ω_{c}t) + E_{m} sin(ω_{c}t) sin(ω_{m}t)', 'e_{AM} = modulated signal, V|A = instantaneous envelope amplitude, V', 13, {
  gl: 'Amplitude modulation (AM)',
  fix: 'The sheet prints A = E_{c} + e_{c}. The envelope is the carrier amplitude plus the modulating signal, e_{m}, as the sheet\'s own next line shows (E_{m} sin ω_{m}t). The app uses e_{m}.'
});
fr('P', 'Amplitude modulation', 'Modulation index', 'm = E_{m}/E_{c} = (V_{max} − V_{min})/(V_{max} + V_{min})', 'm = modulation index|V_{max} = maximum envelope amplitude, V|V_{min} = minimum envelope amplitude, V', 13, {
  gl: 'Modulation index',
  calc: {
    i: [['vmax', 'V_{max}', 'V', 10], ['vmin', 'V_{min}', 'V', 4]],
    o: function o(v) {
      var m = (v.vmax - v.vmin) / (v.vmax + v.vmin);
      return [['m', m, ''], ['Percent modulation', m * 100, '%'], ['E_{c}', (v.vmax + v.vmin) / 2, 'V'], ['E_{m}', (v.vmax - v.vmin) / 2, 'V'], ['Status', m > 1 ? 'Overmodulated' : 'OK', '']];
    }
  }
});
fr('P', 'Amplitude modulation', 'Percent and effective modulation', '%m = m × 100%  ;  m_{T} = √(m_{1}² + m_{2}² + m_{3}² + … + m_{N}²)', '%m = percent modulation|m_{T} = effective modulation index when several signals modulate one carrier', 13, {
  gl: 'Percent modulation',
  calc: {
    i: [['m1', 'm_{1}', '', 0.3], ['m2', 'm_{2}', '', 0.4], ['m3', 'm_{3}', '', 0]],
    o: function o(v) {
      var t = Math.sqrt(v.m1 * v.m1 + v.m2 * v.m2 + v.m3 * v.m3);
      return [['m_{T}', t, ''], ['%m_{T}', t * 100, '%']];
    }
  }
});
fr('P', 'AM power and spectrum', 'Carrier power', 'P_{c} = E_{c}²/(2R)', 'P_{c} = carrier power, W|E_{c} = maximum carrier voltage, V|R = resistance, Ω', 15, {
  calc: {
    i: [['ec', 'E_{c}', 'V', 100], ['r', 'R', 'Ω', 50]],
    o: function o(v) {
      return [['P_{c}', v.ec * v.ec / (2 * v.r), 'W']];
    }
  }
});
fr('P', 'AM power and spectrum', 'Sideband powers', 'P_{LSB} = P_{USB} = (m²/4)P_{c}', 'P_{LSB} = lower sideband power, W|P_{USB} = upper sideband power, W|P_{c} = carrier power, W|m = modulation index', 15);
fr('P', 'AM power and spectrum', 'Total transmitted power', 'P_{t} = P_{c} + P_{LSB} + P_{USB}  =  P_{c}(1 + m²/2)', 'P_{t} = total transmitted power, W|P_{c} = carrier power, W|m = modulation index', 15, {
  gl: 'Percent modulation',
  calc: {
    i: [['pc', 'P_{c}', 'W', 100], ['m', 'm', '', 1]],
    o: function o(v) {
      var sb = v.m * v.m / 4 * v.pc,
        pt = v.pc * (1 + v.m * v.m / 2);
      return [['P_{LSB} = P_{USB}', sb, 'W'], ['P_{t}', pt, 'W'], ['Sidebands share of P_{t}', 2 * sb / pt * 100, '%'], ['Power saved by SSBSC', (pt - sb) / pt * 100, '%']];
    }
  }
});
fr('P', 'AM power and spectrum', 'Transmitted current and voltage', 'I_{t} = I_{c}√(1 + m²/2)  ;  V_{t} = V_{c}√(1 + m²/2)', 'I_{t} = total (modulated) current, A|I_{c} = carrier current, A|V_{t} = total voltage, V|V_{c} = carrier voltage, V|m = modulation index', 15, {
  calc: {
    i: [['ic', 'I_{c}', 'A', 10], ['m', 'm', '', 0.8]],
    o: function o(v) {
      return [['I_{t}', v.ic * Math.sqrt(1 + v.m * v.m / 2), 'A'], ['Ratio I_{t}/I_{c}', Math.sqrt(1 + v.m * v.m / 2), '']];
    }
  }
});
fr('P', 'AM power and spectrum', 'Power savings', 'PS = (power saved)/(total power)', 'PS = fraction of transmitter power saved by suppressing carrier or a sideband', 15, {
  note: 'Worked case: SSBSC from 100 % modulated AM saves (P_{t} − P_{c}m²/4)/P_{t} = 5/6, about 83 %.'
});
fr('P', 'Other forms of AM', 'DSBSC current and voltage', 'I_{T} = I_{C}(m/√2)  ;  V_{T} = V_{C}(m/√2)', 'I_{T} = total current, A|V_{T} = total voltage, V|I_{C} = carrier current, A|V_{C} = carrier voltage, V|m = modulation index', 14);
fr('P', 'Other forms of AM', 'DSBSC power', 'P_{T} = 2P_{SB}  ;  P_{T} = P_{C}(m²/2)', 'P_{T} = total (modulated) power, W|P_{SB} = power in one sideband, W|P_{C} = carrier power, W|m = modulation index', 14, {
  gl: 'Double-sideband suppressed carrier (DSBSC)',
  calc: {
    i: [['pc', 'Unmodulated carrier power P_{C}', 'W', 100], ['m', 'm', '', 1]],
    o: function o(v) {
      return [['P_{T} (DSBSC)', v.pc * v.m * v.m / 2, 'W'], ['P_{SB} each', v.pc * v.m * v.m / 4, 'W']];
    }
  }
});
fr('P', 'Other forms of AM', 'SSBSC current and voltage', 'I_{T} = I_{C}(m/2)  ;  V_{T} = V_{C}(m/2)', 'I_{T} = total current, A|V_{T} = total voltage, V|I_{C} = carrier current, A|V_{C} = carrier voltage, V|m = modulation index', 14);
fr('P', 'Other forms of AM', 'SSBSC power', 'P_{T} = P_{SB}  ;  P_{T} = P_{C}(m²/4)', 'P_{T} = total (modulated) power, W|P_{SB} = power in the single sideband, W|P_{C} = carrier power, W|m = modulation index', 14, {
  gl: 'Single sideband (SSB)',
  calc: {
    i: [['pc', 'Unmodulated carrier power P_{C}', 'W', 100], ['m', 'm', '', 1]],
    o: function o(v) {
      return [['P_{T} (SSBSC)', v.pc * v.m * v.m / 4, 'W'], ['Voltage ratio V_{T}/V_{C}', v.m / 2, '']];
    }
  }
});
fr('P', 'AM receivers', 'Quality factor, resonance and bandwidth', 'Q = X_{L}/R  ;  f_{R} = 1/(2π√(LC))  ;  B = f_{R}/Q', 'Q = quality factor|X_{L} = inductive reactance, Ω|R = resistance, Ω|f_{R} = resonant frequency, Hz|L = inductance, H|C = capacitance, F|B = bandwidth, Hz', 14, {
  gl: 'Selectivity',
  calc: {
    i: [['l', 'L', 'µH', 100], ['c', 'C', 'pF', 253], ['r', 'R', 'Ω', 10]],
    o: function o(v) {
      var L = v.l * 1e-6,
        C = v.c * 1e-12,
        fr_ = 1 / (2 * Math.PI * Math.sqrt(L * C)),
        xl = 2 * Math.PI * fr_ * L,
        Q = xl / v.r;
      return [['f_{R}', fr_ / 1e6, 'MHz'], ['X_{L}', xl, 'Ω'], ['Q', Q, ''], ['B', fr_ / Q / 1e3, 'kHz']];
    }
  }
});
fr('P', 'AM receivers', 'Shape factor', 'SF = B_{−60dB} / B_{−30dB}', 'SF = shape factor|B_{−60dB} = bandwidth at 60 dB, Hz|B_{−30dB} = bandwidth at 30 dB, Hz', 14, {
  gl: 'Selectivity',
  note: 'The sheet writes the denominator as the 30 dB bandwidth. Many texts use the 6 dB (or 3 dB) bandwidth; use the pair your course defines.',
  calc: {
    i: [['b60', 'B_{−60dB}', 'kHz', 20], ['b30', 'B_{−30dB}', 'kHz', 12]],
    o: function o(v) {
      return [['SF', v.b60 / v.b30, '']];
    }
  }
});
fr('P', 'AM receivers', 'Image frequency', 'f_{image} = f_{RF} + 2IF  (high-side LO)  ;  f_{image} = f_{RF} − 2IF  (low-side LO)', 'f_{image} = image frequency, Hz|f_{RF} = incoming RF signal frequency, Hz|IF = intermediate frequency (455 kHz for AM), Hz', 14, {
  gl: 'Image frequency',
  calc: {
    i: [['rf', 'f_{RF}', 'kHz', 1000], ['if', 'IF', 'kHz', 455]],
    o: function o(v) {
      return [['f_{image}, high-side LO', v.rf + 2 * v["if"], 'kHz'], ['f_{image}, low-side LO', v.rf - 2 * v["if"], 'kHz'], ['f_{LO}, high-side', v.rf + v["if"], 'kHz']];
    }
  }
});
fr('P', 'AM receivers', 'Image-frequency rejection ratio', 'IFRR = √(1 + Q²ρ²)  ;  IFRR_{dB} = 20 log √(1 + Q²ρ²)  ;  ρ = f_{image}/f_{RF} − f_{RF}/f_{image}', 'IFRR = image-frequency rejection ratio|ρ = frequency ratio term|Q = quality factor of the RF tuned circuit|f_{RF} = incoming RF frequency, Hz|f_{image} = image frequency, Hz', 14, {
  gl: 'Image-frequency rejection ratio (IFRR)',
  calc: {
    i: [['rf', 'f_{RF}', 'MHz', 30], ['if', 'IF', 'MHz', 0.455], ['q', 'Q', '', 100]],
    o: function o(v) {
      var fi = v.rf + 2 * v["if"],
        rho = fi / v.rf - v.rf / fi,
        I = Math.sqrt(1 + v.q * v.q * rho * rho);
      return [['f_{image}', fi, 'MHz'], ['ρ', rho, ''], ['IFRR', I, ''], ['IFRR_{dB}', 20 * lg10(I), 'dB']];
    }
  }
});
fr('P', 'Frequency modulation', 'FM wave and signal angle', 'e_{FM} = E_{c} sin θ = E_{c} sin[ω_{c}t + m_{f} sin(ω_{m}t)]  ;  θ = ω_{c}t + m_{f} sin(ω_{m}t)', 'e_{FM} = frequency-modulated signal, V|θ = FM signal angle, rad|ω_{c} = carrier angular velocity, rad/s|ω_{m} = modulating angular velocity, rad/s|m_{f} = FM modulation index', 16, {
  gl: 'Frequency modulation (FM)'
});
fr('P', 'Frequency modulation', 'FM modulation index and deviation', 'm_{f} = δ/f_{m}  ;  δ ∝ E_{m}', 'm_{f} = FM modulation index|δ = maximum frequency deviation, Hz|f_{m} = modulating frequency, Hz|E_{m} = peak message amplitude, V', 16, {
  gl: 'Modulation index',
  fix: 'The sheet writes m_{f} = δ/f_{m} = δ/δ_{max}. The second ratio is the fraction of the permitted deviation (percent modulation = δ/δ_{max} × 100 %), not the modulation index, so it is shown separately in the next row.',
  calc: {
    i: [['d', 'Deviation δ', 'kHz', 75], ['fm', 'Modulating frequency f_{m}', 'kHz', 15]],
    o: function o(v) {
      var m = v.d / v.fm;
      return [['m_{f}', m, ''], ['Band', m >= 1 ? 'Wideband (m ≥ 1)' : 'Narrowband (m < 1)', ''], ['Carson BW', 2 * (v.d + v.fm), 'kHz']];
    }
  }
});
fr('P', 'Frequency modulation', 'FM percent modulation', '%m = (δ_{actual}/δ_{max}) × 100%', 'δ_{actual} = deviation produced by the message, Hz|δ_{max} = maximum deviation allowed, Hz', 16, {
  gl: 'Percent modulation',
  calc: {
    i: [['da', 'δ_{actual}', 'kHz', 60], ['dm', 'δ_{max}', 'kHz', 75]],
    o: function o(v) {
      return [['%m', v.da / v.dm * 100, '%']];
    }
  }
});
fr('P', 'Frequency modulation', 'FM bandwidth', 'Practical:  BW = 2Nf_{m}  ;  narrowband (m < 1):  BW = 2f_{m}  ;  Carson:  BW = 2(δ + f_{m})  ;  wideband (m ≥ 1):  BW = 2(m + 1)f_{m}', 'BW = bandwidth, Hz|N = number of significant sidebands (per side)|f_{m} = highest modulating frequency, Hz|δ = peak frequency deviation, Hz|m = FM modulation index', 16, {
  gl: 'Carson\'s rule',
  fix: 'The sheet ends the wideband line with “= 2(δ)”. That is only an approximation for m_{f} ≫ 1; the exact Carson form is 2(δ + f_{m}) = 2(m_{f} + 1)f_{m}.',
  calc: {
    i: [['d', 'δ', 'kHz', 75], ['fm', 'f_{m}', 'kHz', 15], ['n', 'Significant sidebands per side N', '', 4]],
    o: function o(v) {
      return [['Carson BW', 2 * (v.d + v.fm), 'kHz'], ['m_{f}', v.d / v.fm, ''], ['Practical BW 2Nf_{m}', 2 * v.n * v.fm, 'kHz'], ['Narrowband BW 2f_{m}', 2 * v.fm, 'kHz']];
    }
  }
});
fr('P', 'Phase modulation', 'PM deviation and modulation index', 'φ = k_{p}V_{m}  ;  m = φ', 'φ = phase deviation, rad|k_{p} = phase deviation constant, rad/V|V_{m} = modulating signal peak voltage, V|m = PM modulation index', 16, {
  gl: 'Phase modulation (PM)',
  calc: {
    i: [['kp', 'k_{p}', 'rad/V', 2], ['vm', 'V_{m}', 'V', 1.5]],
    o: function o(v) {
      return [['φ = m', v.kp * v.vm, 'rad'], ['φ', v.kp * v.vm * 180 / Math.PI, '°']];
    }
  }
});
fr('P', 'Radio receivers', 'Direct-conversion receiver', 'f_{LO} = f_{s}', 'f_{LO} = local-oscillator frequency, Hz|f_{s} = signal frequency, Hz', 17, {
  note: 'A direct-conversion (zero-IF) receiver mixes straight to baseband, so there is no image frequency.'
});
fr('P', 'Radio receivers', 'Receiver dynamic range', 'DR(dB) = 10 log(P_{max}/P_{min})  ;  DR(dB) = 20 log(V_{max}/V_{min})', 'DR = dynamic range, dB|P_{max}, P_{min} = largest and smallest useful input power, W|V_{max}, V_{min} = largest and smallest useful input voltage, V', 17, {
  gl: 'Dynamic range',
  calc: {
    i: [['pmax', 'P_{max}', 'dBm', -20], ['pmin', 'P_{min}', 'dBm', -110]],
    o: function o(v) {
      return [['DR', v.pmax - v.pmin, 'dB'], ['Power ratio', Math.pow(10, (v.pmax - v.pmin) / 10), ''], ['Voltage ratio', Math.pow(10, (v.pmax - v.pmin) / 20), '']];
    }
  }
});
fr('P', 'Noise parameters', 'Thermal noise power', 'P_{N} = k_{B}TB  ;  T = T_{c} + 273', 'P_{N} = noise power, W|k_{B} = 1.38 × 10^{−23} J/K|T = absolute temperature, K|B = bandwidth, Hz', 17, {
  gl: 'Thermal noise',
  calc: {
    i: [['t', 'T', 'K', 290], ['b', 'B', 'kHz', 1000]],
    o: function o(v) {
      var p = 1.38e-23 * v.t * v.b * 1e3;
      return [['P_{N}', p, 'W'], ['P_{N}', 10 * lg10(p / 1e-3), 'dBm']];
    }
  }
});
fr('P', 'Noise parameters', 'Thermal noise voltage', 'V_{N} = √(4k_{B}TBR_{N})', 'V_{N} = rms noise voltage, V|R_{N} = noise resistance, Ω|T = temperature, K|B = bandwidth, Hz', 17, {
  gl: 'Thermal noise',
  calc: {
    i: [['t', 'T', 'K', 290], ['b', 'B', 'kHz', 1000], ['r', 'R_{N}', 'Ω', 50]],
    o: function o(v) {
      return [['V_{N}', Math.sqrt(4 * 1.38e-23 * v.t * v.b * 1e3 * v.r) * 1e6, 'µV']];
    }
  }
});
fr('P', 'Noise parameters', 'Noise voltage of several sources', 'V_{NT} = √(V_{N1}² + V_{N2}² + V_{N3}² + … + V_{Nn}²)', 'V_{NT} = total rms noise voltage, V|V_{Nk} = rms voltage of the kth source, V', 17, {
  calc: {
    i: [['a', 'V_{N1}', 'µV', 3], ['b', 'V_{N2}', 'µV', 4], ['c', 'V_{N3}', 'µV', 0]],
    o: function o(v) {
      return [['V_{NT}', Math.sqrt(v.a * v.a + v.b * v.b + v.c * v.c), 'µV']];
    }
  }
});
fr('P', 'Noise parameters', 'Shot noise current', 'I_{N} = √(2qBI)', 'I_{N} = shot-noise current, A|q = 1.6 × 10^{−19} C|B = bandwidth, Hz|I = diode current, A', 17, {
  calc: {
    i: [['b', 'B', 'kHz', 1000], ['i', 'I', 'mA', 1]],
    o: function o(v) {
      return [['I_{N}', Math.sqrt(2 * 1.6e-19 * v.b * 1e3 * v.i * 1e-3) * 1e9, 'nA']];
    }
  }
});
fr('P', 'Noise parameters', 'Signal-to-noise ratio', 'S/N = P_{s}/P_{N}  ;  S/N(dB) = 10 log(P_{s}/P_{N})', 'S/N = signal-to-noise ratio|P_{s} = signal power, W|P_{N} = noise power, W', 17, {
  gl: 'Signal-to-noise ratio (SNR)',
  calc: {
    i: [['ps', 'P_{s}', 'mW', 1], ['pn', 'P_{N}', 'µW', 10]],
    o: function o(v) {
      var r = v.ps * 1e-3 / (v.pn * 1e-6);
      return [['S/N', r, ''], ['S/N', 10 * lg10(r), 'dB']];
    }
  }
});
fr('P', 'Noise parameters', 'Harmonic distortion', 'D_{n} = |A_{n}|/|A_{1}|  ;  THD = √(D_{2}² + D_{3}² + … + D_{n}²)  ;  P = P_{0}(1 + THD²)', 'D_{n} = nth harmonic distortion|A_{n} = amplitude of the nth harmonic, V|THD = total harmonic distortion|P = power with distortion, W|P_{0} = power without distortion, W', 17, {
  calc: {
    i: [['a1', 'A_{1} (fundamental)', 'V', 1], ['a2', 'A_{2}', 'V', 0.03], ['a3', 'A_{3}', 'V', 0.04], ['a4', 'A_{4}', 'V', 0]],
    o: function o(v) {
      var d2 = v.a2 / v.a1,
        d3 = v.a3 / v.a1,
        d4 = v.a4 / v.a1,
        t = Math.sqrt(d2 * d2 + d3 * d3 + d4 * d4);
      return [['D_{2}', d2, ''], ['D_{3}', d3, ''], ['THD', t * 100, '%'], ['P/P_{0}', 1 + t * t, '']];
    }
  }
});
fr('P', 'Noise analysis', 'Noise factor and noise figure', 'F = (S/N)_{in} / (S/N)_{out}  ;  NF = 10 log F', 'F = noise factor (unitless)|(S/N)_{in} = input signal-to-noise ratio|(S/N)_{out} = output signal-to-noise ratio|NF = noise figure, dB', 18, {
  gl: 'Noise figure (NF)',
  note: 'Ideal values: F = 1, NF = 0 dB, T_{eq} = 0 K.',
  calc: {
    i: [['sin', '(S/N)_{in}', 'dB', 30], ['sout', '(S/N)_{out}', 'dB', 26]],
    o: function o(v) {
      var nf = v.sin - v.sout;
      return [['NF', nf, 'dB'], ['F', Math.pow(10, nf / 10), '']];
    }
  }
});
fr('P', 'Noise analysis', 'Equivalent noise temperature', 'T_{eq} = T_{a}(F − 1)', 'T_{eq} = equivalent noise temperature, K|T_{a} = ambient temperature, 290 K|F = noise factor', 18, {
  gl: 'Noise temperature',
  calc: {
    i: [['nf', 'Noise figure', 'dB', 3], ['ta', 'T_{a}', 'K', 290]],
    o: function o(v) {
      var F = Math.pow(10, v.nf / 10);
      return [['F', F, ''], ['T_{eq}', v.ta * (F - 1), 'K']];
    }
  }
});
fr('P', 'Noise analysis', 'SINAD', 'SINAD = (S + N + D)/(N + D)  ;  SINAD = 10 log[(S + N + D)/(N + D)]  dB', 'S + N + D = composite signal power (signal + noise + distortion)|N + D = noise plus distortion power (receiver)', 18, {
  note: 'SINAD is the most used sensitivity measure for FM receivers in two-way radios; it also serves AM and SSB radios.',
  calc: {
    i: [['snd', 'S + N + D', 'mW', 1], ['nd', 'N + D', 'mW', 0.1]],
    o: function o(v) {
      return [['SINAD', v.snd / v.nd, ''], ['SINAD', 10 * lg10(v.snd / v.nd), 'dB']];
    }
  }
});
fr('P', 'Cascaded systems', 'Total gain', 'G_{T} = G_{1}G_{2}G_{3} … G_{N}  ;  G_{T(dB)} = G_{1(dB)} + G_{2(dB)} + … + G_{n(dB)}', 'G_{T} = total gain, unitless|G_{k} = gain of stage k', 18, {
  calc: {
    i: [['a', 'G_{1}', 'dB', 20], ['b', 'G_{2}', 'dB', -7], ['c', 'G_{3}', 'dB', 30]],
    o: function o(v) {
      return [['G_{T}', v.a + v.b + v.c, 'dB'], ['G_{T}', Math.pow(10, (v.a + v.b + v.c) / 10), '× (power)']];
    }
  }
});
fr('P', 'Cascaded systems', 'Friis noise factor', 'F_{T} = F_{1} + (F_{2} − 1)/G_{1} + (F_{3} − 1)/(G_{1}G_{2}) + …', 'F_{T} = overall noise factor|F_{k} = noise factor of stage k (ratio)|G_{k} = gain of stage k (ratio)', 18, {
  gl: 'Friis formula',
  note: 'Sheet example: F = 1.6, 4, 8.5 with G = 7, 12, 10 gives F_{T} = 2.12 and NF = 3.26 dB. The first stage dominates the noise performance.',
  calc: {
    i: [['f1', 'F_{1}', 'ratio', 1.6], ['g1', 'G_{1}', 'ratio', 7], ['f2', 'F_{2}', 'ratio', 4], ['g2', 'G_{2}', 'ratio', 12], ['f3', 'F_{3}', 'ratio', 8.5]],
    o: function o(v) {
      var F = v.f1 + (v.f2 - 1) / v.g1 + (v.f3 - 1) / (v.g1 * v.g2);
      return [['F_{T}', F, ''], ['NF_{T}', 10 * lg10(F), 'dB'], ['T_{eqT} from 290 K', 290 * (F - 1), 'K']];
    }
  }
});
fr('P', 'Cascaded systems', 'Equivalent noise temperature of a cascade', 'T_{eqT} = T_{eq1} + T_{eq2}/G_{1} + T_{eq3}/(G_{1}G_{2}) + …', 'T_{eqT} = overall noise temperature referred to the input, K|T_{eqk} = equivalent noise temperature of stage k, K|G_{k} = gain of stage k (ratio)', 18, {
  calc: {
    i: [['t1', 'T_{eq1}', 'K', 100], ['g1', 'G_{1}', 'ratio', 10], ['t2', 'T_{eq2}', 'K', 500], ['g2', 'G_{2}', 'ratio', 10], ['t3', 'T_{eq3}', 'K', 1000]],
    o: function o(v) {
      return [['T_{eqT}', v.t1 + v.t2 / v.g1 + v.t3 / (v.g1 * v.g2), 'K']];
    }
  }
});
fr('P', 'Cascaded systems', 'Equivalent noise resistance of a cascade', 'R_{eq} = R_{1} + R_{2}/G_{1}² + R_{3}/(G_{1}²G_{2}²) + …', 'R_{eq} = overall equivalent noise resistance, Ω|R_{k} = noise resistance of stage k, Ω|G_{k} = voltage gain of stage k', 18, {
  calc: {
    i: [['r1', 'R_{1}', 'Ω', 50], ['g1', 'G_{1}', 'ratio', 5], ['r2', 'R_{2}', 'Ω', 200], ['g2', 'G_{2}', 'ratio', 5], ['r3', 'R_{3}', 'Ω', 500]],
    o: function o(v) {
      return [['R_{eq}', v.r1 + v.r2 / (v.g1 * v.g1) + v.r3 / (v.g1 * v.g1 * v.g2 * v.g2), 'Ω']];
    }
  }
});
fr('P', 'Noise measurement units', 'Noise level relationships', 'dBm0 = dBm − TLP  ;  dBrnC = dBa + 5  (pure test tone)  ;  dBrnC = dBa + 6  (3 kHz white noise)', 'dBm0 = power referred to the 0 dBr transmission level point, dBm0|TLP = transmission level point, dB|dBrnC = dB above reference noise, C-message weighted|dBa = dB adjusted', 18, {
  note: 'Related units on the sheet: 0 dBr (relative level), 0 TLP (zero transmission level point), dBm (dB re 1 mW), dBmp (psophometrically weighted) and pWp (picowatts psophometrically weighted).'
});
fr('M', 'Information capacity', 'Hartley\'s law', 'I = kBt', 'I = information capacity, bit/s|k = proportionality constant|B = bandwidth, Hz|t = transmission time, s', 19, {
  gl: 'Information capacity'
});
fr('M', 'Information capacity', 'Shannon limit for information capacity', 'C = B log_{2}(1 + S/N)', 'C = channel capacity, bit/s|B = bandwidth, Hz|S/N = signal-to-noise power ratio (not dB)', 19, {
  gl: 'Shannon limit',
  calc: {
    i: [['b', 'B', 'kHz', 3100], ['snr', 'S/N', 'dB', 30]],
    o: function o(v) {
      var C = v.b * 1e3 * Math.log2(1 + Math.pow(10, v.snr / 10));
      return [['C', C / 1e3, 'kb/s'], ['S/N ratio', Math.pow(10, v.snr / 10), '']];
    }
  }
});
fr('M', 'Information capacity', 'M-ary encoding and multilevel capacity', 'C = 2BN  ;  C = 2B log_{2}M  ;  N = log_{2}M  ;  2^{N} = M', 'C = maximum bit rate, bit/s|B = bandwidth, Hz|N = bits per symbol|M = number of symbols, conditions or states', 19, {
  gl: 'M-ary',
  note: 'The sheet files these under “Shannon–Hartley theorem”. They are the noiseless (Nyquist) multilevel form, with the Shannon limit above as the noisy-channel bound.',
  calc: {
    i: [['b', 'B', 'kHz', 3], ['m', 'M (levels)', '', 16]],
    o: function o(v) {
      var N = Math.log2(v.m);
      return [['N', N, 'bit/symbol'], ['C', 2 * v.b * N, 'kb/s']];
    }
  }
});
fr('M', 'Information capacity', 'Baud rate', 'Baud = f_{b}/N', 'Baud = symbol rate, symbols/s|f_{b} = input bit rate, bit/s|N = number of input bits per symbol', 19, {
  gl: 'Baud',
  calc: {
    i: [['fb', 'f_{b}', 'kb/s', 64], ['n', 'N', 'bits', 4]],
    o: function o(v) {
      return [['Baud', v.fb / v.n, 'kBd']];
    }
  }
});
fr('M', 'Digital modulation', 'ASK', 'B = f_{b}  ;  Baud = f_{b}', 'B = bandwidth, Hz|f_{b} = input bit rate, bit/s', 19, {
  gl: 'Amplitude-shift keying (ASK)',
  note: 'Logic 1: carrier present. Logic 0: no output.'
});
fr('M', 'Digital modulation', 'FSK', 'B = 2(Δf + f_{b})  ;  Baud = f_{b}  ;  Δf = |f_{m} − f_{s}|/2  ;  f_{c} = (f_{m} + f_{s})/2', 'B = bandwidth, Hz|Δf = peak frequency deviation, Hz|f_{m} = mark frequency, Hz|f_{s} = space frequency, Hz|f_{c} = carrier frequency, Hz|f_{b} = input bit rate, bit/s', 19, {
  gl: 'Frequency-shift keying (FSK)',
  calc: {
    i: [['fm', 'Mark f_{m}', 'Hz', 1270], ['fs', 'Space f_{s}', 'Hz', 1070], ['fb', 'f_{b}', 'b/s', 300]],
    o: function o(v) {
      var d = Math.abs(v.fm - v.fs) / 2;
      return [['Δf', d, 'Hz'], ['f_{c}', (v.fm + v.fs) / 2, 'Hz'], ['B', 2 * (d + v.fb), 'Hz'], ['Baud', v.fb, 'Bd']];
    }
  }
});
fr('M', 'Digital modulation', 'BPSK', 'B = f_{b}  ;  Baud = f_{b}', 'B = bandwidth, Hz|f_{b} = input bit rate, bit/s', 19, {
  gl: 'Binary phase-shift keying (BPSK)',
  note: 'Truth table: logic 1 → 0° (no phase shift); logic 0 → 180°.'
});
fr('M', 'Digital modulation', 'QPSK', 'B = f_{b}/2  ;  Baud = f_{b}/2', 'B = bandwidth, Hz|f_{b} = input bit rate, bit/s', 19, {
  gl: 'Quadrature phase-shift keying (QPSK)',
  note: 'Truth table by dibit: 00 → −135°, 01 → −45°, 10 → +135°, 11 → +45°.'
});
fr('M', 'Digital modulation', '2^{N} PSK and 2^{N}-QAM', 'B = f_{b}/N  ;  Baud = f_{b}/N', 'N = bits per symbol (M = 2^{N} symbols)|B = minimum bandwidth, Hz|f_{b} = input bit rate, bit/s', 20, {
  gl: 'Quadrature amplitude modulation (QAM)',
  calc: {
    i: [['fb', 'f_{b}', 'Mb/s', 24], ['n', 'N (bits per symbol)', '', 4]],
    o: function o(v) {
      return [['M = 2^{N}', Math.pow(2, v.n), 'symbols'], ['B = baud', v.fb / v.n, 'MHz / MBd']];
    }
  }
});
fr('M', 'Pulse-code modulation', 'Nyquist sampling theorem', 'f_{s} = 2f_{a}', 'f_{s} = sampling frequency, Hz|f_{a} = highest frequency to be sampled, Hz', 20, {
  gl: 'Nyquist rate',
  calc: {
    i: [['fa', 'f_{a}', 'kHz', 4], ['n', 'Bits per sample (incl. sign)', '', 8]],
    o: function o(v) {
      return [['f_{s}', 2 * v.fa, 'kHz'], ['PCM line rate', 2 * v.fa * v.n, 'kb/s']];
    }
  }
});
fr('M', 'Pulse-code modulation', 'PCM dynamic range', 'DR = V_{max}/V_{min} = V_{max}/resolution  ;  DR(dB) = 20 log DR', 'DR = dynamic range (ratio)|V_{max} = largest voltage, V|V_{min} = smallest voltage (= resolution), V', 20, {
  gl: 'Dynamic range',
  calc: {
    i: [['vmax', 'V_{max}', 'V', 3.1], ['res', 'Resolution', 'V', 0.01]],
    o: function o(v) {
      var dr = v.vmax / v.res;
      return [['DR', dr, ''], ['DR', 20 * lg10(dr), 'dB'], ['Minimum n (magnitude bits)', Math.ceil(Math.log2(dr + 1)), 'bits']];
    }
  }
});
fr('M', 'Pulse-code modulation', 'Number of PCM bits', '2^{n} − 1 ≥ DR  ;  minimum n:  2^{n} − 1 = DR', 'n = number of PCM code bits, excluding the sign bit|DR = absolute value of the dynamic range', 20, {
  calc: {
    i: [['dr', 'DR (dB)', 'dB', 46], ['act', 'Actual bits used (incl. sign)', '', 10]],
    o: function o(v) {
      var ratio = Math.pow(10, v.dr / 20),
        n = Math.ceil(Math.log2(ratio + 1)),
        minb = n + 1;
      return [['DR (ratio)', ratio, ''], ['n (no sign bit)', n, 'bits'], ['Minimum bits incl. sign', minb, 'bits'], ['Coding efficiency', minb / v.act * 100, '%']];
    }
  }
});
fr('M', 'Pulse-code modulation', 'Coding efficiency', 'Coding efficiency = [(minimum number of bits)/(actual number of bits)] × 100%', 'Both bit counts include the sign bit', 20, {
  note: 'Use the calculator above: it finds the minimum bit count for a given dynamic range and compares it with the bits actually used.'
});
fr('M', 'Error detection and correction', 'Parity bit', 'Even parity: parity bit = 0 if the data has an even number of 1s, else 1.  Odd parity: parity bit = 0 if the data has an odd number of 1s, else 1.', 'VRC uses odd parity per character; LRC uses even parity down each bit position (block check sequence, BCS)', 21, {
  gl: 'Parity',
  note: 'Sheet example (even parity): 1010110 has four 1s → parity 0 → codeword 10101100. 0101111 has five 1s → parity 1 → 01011111.',
  calc: {
    i: [['bits', 'Data bits', '', '1010110', 'text']],
    o: function o(v) {
      var b = String(v.bits).replace(/[^01]/g, ''),
        n = (b.match(/1/g) || []).length;
      return [['Number of 1s', n, ''], ['Even-parity bit', n % 2, ''], ['Even codeword', b + n % 2, ''], ['Odd-parity bit', 1 - n % 2, ''], ['Odd codeword', b + (1 - n % 2), '']];
    }
  }
});
fr('M', 'Error detection and correction', 'Checksum', 'Sender: add the k words (wrap carries), take the one\'s complement → checksum.  Receiver: add all words including the checksum, complement → 0 if accepted.', 'k = number of words, n = bits per word', 21, {
  gl: 'Checksum'
});
fr('M', 'Error detection and correction', 'Cyclic redundancy check', 'G(x) / P(x) = Q(x) + R(x) / P(x)', 'G(x) = message polynomial|P(x) = generator polynomial|Q(x) = quotient|R(x) = remainder (the CRC)', 21, {
  gl: 'Cyclic redundancy check (CRC)',
  fix: 'The sheet prints G(x)/P(x) = Q(x) + R(x). Strictly the remainder is also divided by P(x), so it is written R(x)/P(x) here.',
  note: 'Division is modulo 2 (XOR). Append deg P zeros to the message, divide, and send the remainder. If there is no error, the receiver\'s remainder is zero.',
  calc: {
    i: [['d', 'Message bits', '', '11010011101100', 'text'], ['g', 'Generator bits', '', '1011', 'text']],
    o: function o(v) {
      var d = String(v.d).replace(/[^01]/g, ''),
        g = String(v.g).replace(/[^01]/g, '').replace(/^0+/, '');
      if (!d || g.length < 2) return [['Result', 'Enter a message and a generator of at least 2 bits', '']];
      var a = (d + '0'.repeat(g.length - 1)).split('').map(Number);
      var gg = g.split('').map(Number);
      for (var i = 0; i < d.length; i++) {
        if (a[i]) {
          for (var j = 0; j < gg.length; j++) a[i + j] ^= gg[j];
        }
      }
      var rem = a.slice(d.length).join('');
      return [['CRC remainder R(x)', rem, ''], ['Transmitted frame', d + rem, '']];
    }
  }
});
fr('M', 'Error detection and correction', 'Hamming code', '2^{n} ≥ m + n + 1', 'n = number of Hamming (check) bits|m = number of message bits in the data character', 22, {
  gl: 'Hamming code',
  note: 'Corrects single-bit errors only; it cannot correct bursts and cannot locate errors in the Hamming bits themselves.',
  calc: {
    i: [['m', 'm (message bits)', '', 7]],
    o: function o(v) {
      var n = 0;
      while (Math.pow(2, n) < v.m + n + 1) n++;
      return [['n (check bits)', n, ''], ['Code length m + n', v.m + n, 'bits']];
    }
  }
});
fr('M', 'Multiplexing', 'FDM group carrier frequency', 'f_{cg} = 112 − 4n', 'f_{cg} = group carrier frequency, kHz|n = channel number (1 to 12)', 22, {
  gl: 'Frequency-division multiplexing (FDM)',
  note: 'A group is 12 voice channels in 48 kHz (60 to 108 kHz). See the AT&T FDM hierarchy in the Tables tab.',
  calc: {
    i: [['n', 'Channel number n', '', 1]],
    o: function o(v) {
      return [['f_{cg}', 112 - 4 * v.n, 'kHz']];
    }
  }
});
fr('M', 'Multiplexing', 'DS-0 and T1 line rate', 'DS-0 = 8 kHz × 8 bits = 64 kb/s  ;  T1 = (24 × 8 + 1) × 8000 = 1.544 Mb/s', 'DS-0 = one voice-band channel, 64 kb/s|T1 = time-division multiplex of 24 channels plus one framing bit', 22, {
  gl: 'T1 carrier',
  note: 'The 1.544 Mb/s total is quoted on the sheet for the American PRI; the frame arithmetic is added here.',
  calc: {
    i: [['ch', 'Channels', '', 24], ['bits', 'Bits per sample', '', 8], ['fs', 'Sampling rate', 'kHz', 8]],
    o: function o(v) {
      var f = v.ch * v.bits + 1;
      return [['DS-0 rate', v.bits * v.fs, 'kb/s'], ['Frame length', f, 'bits'], ['Line rate', f * v.fs, 'kb/s']];
    }
  }
});
fr('D', 'Framing and synchronization', 'Added-digit framing: sync time', 'synchronization time = 2NT = 2N²t_{b}', 'N = number of bits per frame|T = frame period (= Nt_{b}), s|t_{b} = bit time, s', 30, {
  note: 'The receiver spends about two frame periods in each false framing position during a search.',
  calc: {
    i: [['n', 'N (bits per frame)', '', 193], ['r', 'Bit rate', 'Mb/s', 1.544]],
    o: function o(v) {
      var tb = 1 / (v.r * 1e6);
      return [['t_{b}', tb * 1e6, 'µs'], ['T = Nt_{b}', v.n * tb * 1e3, 'ms'], ['Sync time 2N²t_{b}', 2 * v.n * v.n * tb * 1e3, 'ms']];
    }
  }
});
fr('D', 'Framing and synchronization', 'Added-channel framing', 'Average bits to acquire frame = N² / [2(2^{K} − 1)]', 'N = number of bits per frame|K = number of bits in the synchronizing word', 30, {
  calc: {
    i: [['n', 'N', 'bits', 256], ['k', 'K', 'bits', 8]],
    o: function o(v) {
      return [['Average bits to sync', v.n * v.n / (2 * (Math.pow(2, v.k) - 1)), 'bits']];
    }
  }
});
fr('D', 'ISDN', 'Basic rate interface (BRI)', 'BRI = 2B + D', 'B = 64 kb/s (bearer)|D = 16 kb/s (signaling)', 31, {
  note: 'Payload is 144 kb/s; with framing overhead the interface runs at up to 192 kb/s.',
  calc: {
    i: [['b', 'B', 'kb/s', 64], ['d', 'D', 'kb/s', 16]],
    o: function o(v) {
      return [['BRI payload 2B + D', 2 * v.b + v.d, 'kb/s']];
    }
  }
});
fr('D', 'ISDN', 'Primary rate interface (PRI)', 'American:  PRI = 23B + D  (1.544 Mb/s)   ;   European:  PRI = 30B + D  (2.048 Mb/s)', 'B = 64 kb/s|D = 64 kb/s (signaling on primary rate)', 32, {
  fix: 'The sheet labels both lines “BRI”. They are the primary-rate interface (PRI).',
  calc: {
    i: [['b', 'B', 'kb/s', 64], ['d', 'D', 'kb/s', 64]],
    o: function o(v) {
      return [['23B + D (US payload)', 23 * v.b + v.d, 'kb/s'], ['30B + D (EU payload)', 30 * v.b + v.d, 'kb/s'], ['US line rate (+8 kb/s framing)', 23 * v.b + v.d + 8, 'kb/s'], ['EU line rate (+64 kb/s framing)', 30 * v.b + v.d + 64, 'kb/s']];
    }
  }
});
fr('D', 'Networks and addressing', 'Full-mesh links', 'No. of links = n(n − 1)/2', 'n = number of stations', 28, {
  gl: 'Network topology',
  calc: {
    i: [['n', 'n (stations)', '', 6]],
    o: function o(v) {
      return [['Links', v.n * (v.n - 1) / 2, '']];
    }
  }
});
fr('D', 'Networks and addressing', 'IP address space', 'IPv4: 2^{32} = 4 294 967 296 addresses  ;  IPv6: 2^{128}  ;  hosts per network = 2^{h} − 2', 'h = number of host bits|−2 = network address and broadcast address', 33, {
  gl: 'IP address',
  note: 'Subnet calculator: enter a prefix length p (host bits h = 32 − p).',
  calc: {
    i: [['p', 'Prefix length /p', '', 24]],
    o: function o(v) {
      var h = 32 - v.p,
        mk = [0, 0, 0, 0];
      for (var i = 0; i < 32; i++) if (i < v.p) mk[Math.floor(i / 8)] += 1 << 7 - i % 8;
      return [['Host bits h', h, ''], ['Usable hosts 2^{h} − 2', Math.max(0, Math.pow(2, h) - 2), ''], ['Subnet mask', mk.join('.'), '']];
    }
  }
});
fr('D', 'Security', 'RSA', 'Encryption:  C = M^{e} (mod n)  ;  Decryption:  M = C^{d} (mod n)', 'M = plaintext (number < n)|C = ciphertext|e = public exponent|d = private exponent|n = p × q', 35, {
  gl: 'Cryptography',
  note: 'd is found from e·d ≡ 1 (mod (p − 1)(q − 1)). Try p = 61, q = 53, e = 17, M = 65.',
  calc: {
    i: [['p', 'Prime p', '', 61], ['q', 'Prime q', '', 53], ['e', 'e', '', 17], ['m', 'Message M', '', 65]],
    o: function o(v) {
      var P = BigInt(Math.round(v.p)),
        Q = BigInt(Math.round(v.q)),
        E = BigInt(Math.round(v.e)),
        Mm = BigInt(Math.round(v.m));
      var n = P * Q,
        ph = (P - 1n) * (Q - 1n);
      if (ph > 2000000n) return [['Result', 'Keep p and q small (n under about 4 million) for this demo', '']];
      var mp = function mp(b, x, mod) {
        var r = 1n;
        b %= mod;
        while (x > 0n) {
          if (x & 1n) r = r * b % mod;
          b = b * b % mod;
          x >>= 1n;
        }
        return r;
      };
      var d = 0n;
      for (var k = 1n; k <= ph && d === 0n; k++) {
        if (k * E % ph === 1n) d = k;
      }
      if (d === 0n || Mm >= n) return [['Result', 'Needs prime p, q, e coprime to (p−1)(q−1), and M < n', '']];
      var C = mp(Mm, E, n),
        back = mp(C, d, n);
      return [['n = pq', String(n), ''], ['(p−1)(q−1)', String(ph), ''], ['d', String(d), ''], ['C = M^{e} mod n', String(C), ''], ['M = C^{d} mod n', String(back), '']];
    }
  }
});
fr('D', 'Security', 'SHA-1 and DES sizes', 'SHA-1: 512-bit blocks → 160-bit digest (5 words of 32 bits)  ;  DES: 64-bit plaintext block, 64-bit key', 'SHA-1 = Secure Hash Algorithm 1 (NIST)|DES = Data Encryption Standard (IBM)', 35, {
  gl: 'Hash function'
});
fr('D', 'ATM', 'ATM cell', 'Cell = 53 octets = 5 header + 48 payload', 'Header = 5 octets|Payload = 48 octets', 32, {
  note: 'Header overhead is 5/53, about 9.4 %.',
  calc: {
    i: [['hdr', 'Header', 'octets', 5], ['pay', 'Payload', 'octets', 48]],
    o: function o(v) {
      return [['Cell size', v.hdr + v.pay, 'octets'], ['Header overhead', v.hdr / (v.hdr + v.pay) * 100, '%']];
    }
  }
});
export var cx = {
  add: function add(a, b) {
    return [a[0] + b[0], a[1] + b[1]];
  },
  mul: function mul(a, b) {
    return [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
  },
  div: function div(a, b) {
    var d = b[0] * b[0] + b[1] * b[1];
    return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d];
  },
  abs: function abs(a) {
    return Math.hypot(a[0], a[1]);
  },
  arg: function arg(a) {
    return Math.atan2(a[1], a[0]) * 180 / Math.PI;
  },
  sqrt: function sqrt(a) {
    var r = Math.hypot(a[0], a[1]);
    if (r === 0) return [0, 0];
    var m, s;
    if (a[0] >= 0) {
      m = Math.sqrt((r + a[0]) / 2);
      s = a[1] / (2 * m);
    } else {
      s = Math.sqrt((r - a[0]) / 2);
      m = Math.abs(a[1]) / (2 * s);
      if (a[1] < 0) s = -s;
    }
    return [m, s];
  }
};
export var DEG = Math.PI / 180,
  C0 = 3e8;
export var stubLen = function stubLen(t) {
  var a = Math.atan(t);
  if (a < 0) a += Math.PI;
  return [['βs', a, 'rad'], ['βs', a / DEG, '°'], ['Stub length s', a / (2 * Math.PI), 'λ']];
};
fr('T', 'Transmission lines', 'Balanced line impedance', 'Z_{0} = (276/√ε_{r}) log(2S/d)', 'Z_{0} = characteristic impedance, Ω|ε_{r} = relative permittivity of the dielectric|S = separation of the two conductors, m|d = diameter of the parallel conductors, m', 1, {
  gl: 'Characteristic impedance',
  calc: {
    i: [['er', 'ε_{r}', '', 1], ['s', 'S', 'mm', 12.7], ['d', 'd', 'mm', 2.05]],
    o: function o(v) {
      return [['Z_{0}', 276 / Math.sqrt(v.er) * lg10(2 * v.s / v.d), 'Ω']];
    }
  }
});
fr('T', 'Transmission lines', 'Unbalanced (coaxial) line impedance', 'Z_{0} = (138/√ε_{r}) log(D/d)', 'Z_{0} = characteristic impedance, Ω|ε_{r} = relative permittivity of the dielectric|D = diameter of the outer conductor, m|d = diameter of the inner conductor, m', 1, {
  gl: 'Characteristic impedance',
  calc: {
    i: [['er', 'ε_{r}', '', 2.3], ['D', 'D', 'mm', 7.24], ['d', 'd', 'mm', 2.17]],
    o: function o(v) {
      return [['Z_{0}', 138 / Math.sqrt(v.er) * lg10(v.D / v.d), 'Ω'], ['Velocity factor 1/√ε_{r}', 1 / Math.sqrt(v.er), '']];
    }
  }
});
fr('T', 'Transmission lines', 'Characteristic impedance from primary constants', 'Z_{0} = √[(R + jωL)/(G + jωC)]', 'R = series resistance, Ω/m|L = series inductance, H/m|G = shunt conductance, S/m|C = shunt capacitance, F/m|ω = 2πf, rad/s', 1, {
  gl: 'Characteristic impedance',
  note: 'Also called surge impedance. For a lossless line (R = G = 0) it reduces to √(L/C).',
  calc: {
    i: [['r', 'R', 'Ω/m', 0.05], ['l', 'L', 'nH/m', 250], ['g', 'G', 'µS/m', 0], ['c', 'C', 'pF/m', 100], ['f', 'f', 'MHz', 100]],
    o: function o(v) {
      var w = 2 * Math.PI * v.f * 1e6,
        Z = [v.r, w * v.l * 1e-9],
        Y = [v.g * 1e-6, w * v.c * 1e-12],
        z0 = cx.sqrt(cx.div(Z, Y)),
        ga = cx.sqrt(cx.mul(Z, Y));
      return [['|Z_{0}|', cx.abs(z0), 'Ω'], ['∠Z_{0}', cx.arg(z0), '°'], ['α', ga[0], 'Np/m'], ['β', ga[1], 'rad/m'], ['√(L/C)', Math.sqrt(v.l * 1e-9 / (v.c * 1e-12)), 'Ω']];
    }
  }
});
fr('T', 'Transmission lines', 'Propagation constant', 'γ = √[(R + jωL)(G + jωC)] = α + jβ  ;  β = 360°/λ = 2π/λ  ;  high frequency: β = ω√(LC)', 'γ = propagation (attenuation and phase shift per unit length)|α = attenuation coefficient, Np/m|β = phase-shift coefficient, rad/m|λ = wavelength, m', 1, {
  calc: {
    i: [['lam', 'Wavelength λ', 'm', 3]],
    o: function o(v) {
      return [['β = 2π/λ', 2 * Math.PI / v.lam, 'rad/m'], ['β = 360/λ', 360 / v.lam, '°/m']];
    }
  }
});
fr('T', 'Wave propagation on lines', 'Velocity factor', 'v_{f} = v_{p}/c  =  1/√ε_{r}  =  1/n', 'v_{f} = velocity factor, unitless|v_{p} = velocity of propagation, m/s|ε_{r} = dielectric constant|n = index of refraction|c = 3 × 10^{8} m/s', 2, {
  gl: 'Velocity factor',
  calc: {
    i: [['er', 'ε_{r}', '', 2.3]],
    o: function o(v) {
      var vf = 1 / Math.sqrt(v.er);
      return [['v_{f}', vf, ''], ['v_{p}', vf * C0 / 1e8, '× 10^{8} m/s']];
    }
  }
});
fr('T', 'Wave propagation on lines', 'Reflection coefficient', 'Γ = V_{ref}/V_{inc} = I_{ref}/I_{inc} = √(P_{ref}/P_{inc}) = (Z_{L} − Z_{0})/(Z_{L} + Z_{0})', 'Γ = reflection coefficient, unitless|V_{ref}, V_{inc} = reflected and incident voltage, V|I_{ref}, I_{inc} = reflected and incident current, A|P_{ref}, P_{inc} = reflected and incident power, W|Z_{L} = load impedance, Ω|Z_{0} = characteristic impedance, Ω', 2, {
  gl: 'Reflection coefficient',
  calc: {
    i: [['rl', 'R_{L}', 'Ω', 100], ['xl', 'X_{L}', 'Ω', 0], ['z0', 'Z_{0}', 'Ω', 50]],
    o: function o(v) {
      var g = cx.div([v.rl - v.z0, v.xl], [v.rl + v.z0, v.xl]),
        m = cx.abs(g),
        swr = (1 + m) / (1 - m);
      return [['|Γ|', m, ''], ['∠Γ', cx.arg(g), '°'], ['SWR', swr, ''], ['Return loss', -20 * lg10(m), 'dB'], ['Mismatch loss', -10 * lg10(1 - m * m), 'dB'], ['Reflected power', m * m * 100, '%']];
    }
  }
});
fr('T', 'Wave propagation on lines', 'Standing wave ratio', 'SWR = (1 + |Γ|)/(1 − |Γ|) = (1 + √(P_{ref}/P_{inc}))/(1 − √(P_{ref}/P_{inc}))  ;  SWR = Z_{L}/Z_{0} (Z_{L} > Z_{0})  ;  SWR = Z_{0}/Z_{L} (Z_{0} > Z_{L})', 'SWR = standing-wave ratio, unitless|Z_{L} = load impedance, Ω|Z_{0} = characteristic impedance, Ω', 2, {
  gl: 'VSWR',
  calc: {
    i: [['vmax', 'V_{max}', 'V', 12], ['vmin', 'V_{min}', 'V', 4]],
    o: function o(v) {
      var s = v.vmax / v.vmin,
        g = (s - 1) / (s + 1);
      return [['VSWR', s, ''], ['|Γ|', g, ''], ['Reflected power', g * g * 100, '%'], ['PSWR = VSWR²', s * s, '']];
    }
  }
});
fr('T', 'Wave propagation on lines', '|Γ| from measured standing waves', '|Γ| = (SWR − 1)/(SWR + 1) = (V_{max} − V_{min})/(V_{max} + V_{min}) = (I_{max} − I_{min})/(I_{max} + I_{min})  ;  VSWR = V_{max}/V_{min} = (V_{inc} + V_{ref})/(V_{inc} − V_{ref})  ;  ISWR = I_{max}/I_{min}  ;  PSWR = VSWR²', 'V_{max}, V_{min} = maximum and minimum voltage, V|I_{max}, I_{min} = maximum and minimum current, A', 2, {
  calc: {
    i: [['swr', 'SWR', '', 2]],
    o: function o(v) {
      var g = (v.swr - 1) / (v.swr + 1);
      return [['|Γ|', g, ''], ['Return loss', -20 * lg10(g), 'dB'], ['Mismatch loss', -10 * lg10(1 - g * g), 'dB']];
    }
  }
});
fr('T', 'Wave propagation on lines', 'Return loss', 'RL = 1/Γ²  ;  RL_{dB} = −20 log Γ', 'RL = return loss|Γ = reflection coefficient', 2, {
  gl: 'Return loss'
});
fr('T', 'Wave propagation on lines', 'Mismatch loss', 'ML = 1/(1 − Γ²)  ;  ML_{dB} = −10 log(1 − Γ²)', 'ML = mismatch loss|Γ = reflection coefficient', 2, {
  fix: 'The sheet prints these as 1/(1 − Γ) and −10 log(1 − Γ). Mismatch loss is the power not delivered, so Γ must be squared: 1 − Γ² is the fraction of incident power absorbed by the load.'
});
fr('T', 'Wave propagation on lines', 'Input impedance of a line', 'Z_{in} = Z_{0}[(Z_{L} + jZ_{0} tan βs)/(Z_{0} + jZ_{L} tan βs)]  ;  matched: Z_{in} = Z_{0}  ;  shorted (Z_{L} = 0): Z_{in} = jZ_{0} tan βs  ;  open (Z_{L} = ∞): Z_{in} = −jZ_{0} cot βs', 'Z_{in} = input impedance, Ω|Z_{L} = load impedance, Ω|Z_{0} = characteristic impedance, Ω|β = phase-shift coefficient, rad/m|s = length of the line, m', 2, {
  note: 'A quarter-wave line (βs = 90°) turns a short into an open and a load Z_{L} into Z_{0}²/Z_{L}.',
  calc: {
    i: [['rl', 'R_{L}', 'Ω', 100], ['xl', 'X_{L}', 'Ω', 0], ['z0', 'Z_{0}', 'Ω', 50], ['s', 'Length s', 'λ', 0.125]],
    o: function o(v) {
      var t = Math.tan(2 * Math.PI * v.s),
        zl = [v.rl, v.xl],
        z0 = [v.z0, 0],
        zi = cx.mul(z0, cx.div(cx.add(zl, [0, v.z0 * t]), cx.add(z0, cx.mul([0, t], zl))));
      return [['R_{in}', zi[0], 'Ω'], ['X_{in}', zi[1], 'Ω'], ['|Z_{in}|', cx.abs(zi), 'Ω'], ['∠Z_{in}', cx.arg(zi), '°']];
    }
  }
});
fr('T', 'Wave propagation on lines', 'Line behavior with length', 'Short or open stubs repeat in quarter-wave steps: a shorted line looks inductive below λ/4, parallel-resonant (very high Z) at λ/4, capacitive up to λ/2, and series-resonant (very low Z) at λ/2.  An open line is the reverse.', '', 2, {
  note: 'Voltage and current standing waves on open and shorted lines are drawn on the sheet at quarter-wave intervals.'
});
fr('T', 'Impedance matching', 'Quarter-wave transformer', 'Z_{OT} = √(Z_{0}R_{IN})  (resistive load: Z_{OT} = √(Z_{0}R_{L}))', 'Z_{OT} = impedance of the quarter-wave section, Ω|Z_{0} = line characteristic impedance, Ω|R_{IN} = resistance seen at the point of insertion, Ω|R_{L} = load resistance, Ω', 3, {
  gl: 'Quarter-wave transformer',
  calc: {
    i: [['z0', 'Z_{0}', 'Ω', 50], ['rl', 'R_{L}', 'Ω', 200]],
    o: function o(v) {
      return [['Z_{OT}', Math.sqrt(v.z0 * v.rl), 'Ω']];
    }
  }
});
fr('T', 'Impedance matching', 'Complex load: where to place the transformer', 'R_{MIN} = Z_{0}/SWR  ;  R_{MAX} = Z_{0}·SWR  ;  s_{MIN} = (θ + π)/(2β)  ;  s_{MAX} = θ/(2β)', 'R_{MIN}, R_{MAX} = resistance at a voltage minimum or maximum, Ω|s_{MIN}, s_{MAX} = distance from the load to the minimum or maximum, m|θ = angle of the reflection coefficient, rad|β = phase-shift coefficient, rad/m', 3, {
  note: 'For Z_{L} = R_{L} ± jX_{L} the transformer goes at a voltage minimum or maximum, where the line impedance is purely resistive.',
  calc: {
    i: [['z0', 'Z_{0}', 'Ω', 50], ['swr', 'SWR', '', 3], ['th', 'θ (angle of Γ)', '°', 60]],
    o: function o(v) {
      var t = v.th * DEG;
      return [['R_{MIN}', v.z0 / v.swr, 'Ω'], ['R_{MAX}', v.z0 * v.swr, 'Ω'], ['s_{MIN} / β', (t + Math.PI) / 2, 'rad (÷β for metres)'], ['s_{MAX} / β', t / 2, 'rad (÷β for metres)'], ['s_{MIN}', (t + Math.PI) / (4 * Math.PI), 'λ'], ['s_{MAX}', t / (4 * Math.PI), 'λ']];
    }
  }
});
fr('T', 'Impedance matching', 'Series short-circuit stub', 'Z_{ins} = j[tan(βs)]Z_{os} = −jX_{L}  ;  βs = tan^{−1}(−X_{L}/Z_{os})', 'Z_{ins} = stub impedance, Ω|Z_{os} = characteristic impedance of the stub, Ω|X_{L} = load reactance, Ω|β = phase-shift coefficient, rad/m|s = stub length, m', 3, {
  calc: {
    i: [['xl', 'X_{L}', 'Ω', 50], ['zos', 'Z_{os}', 'Ω', 50]],
    o: function o(v) {
      return stubLen(-v.xl / v.zos);
    }
  }
});
fr('T', 'Impedance matching', 'Series open-circuit stub', 'Z_{ins} = −j[cot(βs)]Z_{os} = −jX_{L}  ;  βs = tan^{−1}(Z_{os}/X_{L})', 'Z_{ins} = stub impedance, Ω|Z_{os} = characteristic impedance of the stub, Ω|X_{L} = load reactance, Ω', 3, {
  fix: 'The sheet prints βs = tan^{−1}(Z_{os}/−X_{L}). Solving −j cot(βs)Z_{os} = −jX_{L} gives tan βs = Z_{os}/X_{L}, so the minus sign is dropped here.',
  calc: {
    i: [['xl', 'X_{L}', 'Ω', 50], ['zos', 'Z_{os}', 'Ω', 50]],
    o: function o(v) {
      return stubLen(v.zos / v.xl);
    }
  }
});
fr('T', 'Impedance matching', 'Shunt short-circuit stub', 'Y_{ins} = 1/Z_{ins} = −jB = 1/(jZ_{os} tan βs)  ;  βs = tan^{−1}(Y_{os}/B)', 'Y_{ins} = stub admittance, S|Y_{os} = characteristic admittance of the stub, S|B = load susceptance, S|Y_{L} = G ± jB = load admittance, S', 3, {
  calc: {
    i: [['b', 'B', 'mS', 10], ['yos', 'Y_{os}', 'mS', 20]],
    o: function o(v) {
      return stubLen(v.yos / v.b);
    }
  }
});
fr('T', 'Impedance matching', 'Shunt open-circuit stub', 'Y_{ins} = jY_{os} tan(βs) = −jB  ;  βs = tan^{−1}(−B/Y_{os}) = tan^{−1}(−BZ_{os})', 'Y_{ins} = stub admittance, S|Y_{os} = characteristic admittance of the stub, S|B = load susceptance, S', 3, {
  fix: 'The sheet prints Y_{ins} = 1/(j tan βs), which is the short-stub form. For an open stub Y_{ins} = jY_{os} tan βs, and that leads to the βs expressions the sheet itself gives.',
  calc: {
    i: [['b', 'B', 'mS', 10], ['yos', 'Y_{os}', 'mS', 20]],
    o: function o(v) {
      return stubLen(-v.b / v.yos);
    }
  }
});
fr('T', 'Special transmission lines', 'Microstrip impedance', 'Z_{0} = [87/√(ε_{r} + 1.41)] ln[5.98h/(0.8w + t)]', 'Z_{0} = characteristic impedance, Ω|ε_{r} = dielectric constant|w = width of the trace, m|t = thickness of the trace, m|h = height of the trace above the ground plane, m', 4, {
  gl: 'Microstrip',
  calc: {
    i: [['er', 'ε_{r}', '', 4.5], ['h', 'h', 'mm', 1.6], ['w', 'w', 'mm', 2.9], ['t', 't', 'mm', 0.035]],
    o: function o(v) {
      return [['Z_{0}', 87 / Math.sqrt(v.er + 1.41) * Math.log(5.98 * v.h / (0.8 * v.w + v.t)), 'Ω']];
    }
  }
});
fr('T', 'Special transmission lines', 'Stripline impedance', 'Z_{0} = (60/√ε_{r}) ln[4d / (0.67π(0.8w + t))]', 'Z_{0} = characteristic impedance, Ω|ε_{r} = dielectric constant|d = distance between the two ground planes, m|w = width of the trace, m|t = thickness of the trace, m', 4, {
  gl: 'Stripline',
  fix: 'The sheet shows “60/ε” and a denominator written (0.67πw)(0.8 + t/h). Impedance depends on √ε_{r}, and the commonly used form (IPC-2141), applied here, has 0.67π(0.8w + t), which equals 0.67πw(0.8 + t/w).',
  calc: {
    i: [['er', 'ε_{r}', '', 2.5], ['d', 'd', 'mm', 3.2], ['w', 'w', 'mm', 1], ['t', 't', 'mm', 0.035]],
    o: function o(v) {
      return [['Z_{0}', 60 / Math.sqrt(v.er) * Math.log(4 * v.d / (0.67 * Math.PI * (0.8 * v.w + v.t))), 'Ω']];
    }
  }
});
fr('T', 'Smith chart', 'Smith chart reading', 'Normalized impedance z = Z/Z_{0}.  Constant-resistance circles are all tangent at the right-hand point (z = ∞, open circuit); the left point is z = 0 (short); the centre is z = 1 (matched).  Radius = |Γ|, angle = phase of Γ.', 'z = normalized impedance, unitless|Γ = reflection coefficient', 4, {
  gl: 'Smith chart',
  note: 'Upper half of the chart: positive (inductive) reactance. Lower half: negative (capacitive).'
});
fr('T', 'Radio wave propagation', 'Free-space characteristic impedance', 'Z_{0} = √(μ_{0}/ε_{0}) = 377 Ω  (vacuum)  ;  Z_{0} = 377/√ε_{r} Ω  (atmosphere)', 'Z_{0} = characteristic impedance of the medium, Ω|μ_{0} = permeability of free space, H/m|ε_{0} = permittivity of free space, F/m|ε_{r} = dielectric constant', 5, {
  calc: {
    i: [['er', 'ε_{r}', '', 1.0006]],
    o: function o(v) {
      return [['Z_{0}', 377 / Math.sqrt(v.er), 'Ω']];
    }
  }
});
fr('T', 'Radio wave propagation', 'Power density', 'P_{D} = P_{rad}/(4πR²) = E²/377 = EH', 'P_{D} = power density, W/m²|P_{rad} = total power radiated, W|R = distance from the source, m|E = electric field intensity, V/m|H = magnetic field intensity, A·t/m', 5, {
  gl: 'Power density',
  calc: {
    i: [['p', 'P_{rad}', 'W', 100], ['r', 'R', 'm', 1000]],
    o: function o(v) {
      var pd = v.p / (4 * Math.PI * v.r * v.r);
      return [['P_{D}', pd * 1e6, 'µW/m²'], ['E = √(377P_{D})', Math.sqrt(377 * pd) * 1e3, 'mV/m']];
    }
  }
});
fr('T', 'Radio wave propagation', 'Electric field intensity', 'E = √(30P_{rad}) / R', 'E = electric field intensity, V/m|P_{rad} = total power radiated, W|R = distance from the source, m', 5, {
  calc: {
    i: [['p', 'P_{rad}', 'W', 100], ['r', 'R', 'm', 1000]],
    o: function o(v) {
      return [['E', Math.sqrt(30 * v.p) / v.r * 1e3, 'mV/m']];
    }
  }
});
fr('T', 'Radio wave propagation', 'Free-space path loss', 'FSPL = (4πR/λ)²  ;  FSL = (4πD/λ)² = (4πDf/c)²  ;  FSL(dB) = 92.4 + 20 log f_{GHz} + 20 log D_{km}', 'FSPL = free-space path loss (ratio)|R, D = distance, m|λ = wavelength, m|f = frequency, Hz|c = 3 × 10^{8} m/s', 6, {
  gl: 'Free-space path loss',
  calc: {
    i: [['d', 'D', 'km', 10], ['f', 'f', 'GHz', 6]],
    o: function o(v) {
      var lam = C0 / (v.f * 1e9),
        r = Math.pow(4 * Math.PI * v.d * 1e3 / lam, 2);
      return [['λ', lam * 100, 'cm'], ['FSL (ratio)', r, ''], ['FSL = 10 log(ratio)', 10 * lg10(r), 'dB'], ['92.4 + 20 log f + 20 log D', 92.4 + 20 * lg10(v.f) + 20 * lg10(v.d), 'dB']];
    }
  }
});
fr('T', 'Radio wave propagation', 'Fade margin', 'FM(dB) = 30 log D + 10 log(6ABf) − 10 log(1 − R) − 70', 'FM = fade margin, dB|D = path length, km|f = frequency, GHz|R = reliability as a decimal (0.999 for 99.9 %)|A = roughness factor|B = factor converting worst-month to annual probability', 6, {
  gl: 'Fade margin',
  note: 'A: 4 over water or very smooth terrain; 1 over average terrain; 0.25 over very rough, mountainous terrain. B: 1 to convert annual availability to a worst-month basis; 0.5 for hot, humid areas; 0.25 for average inland areas; 0.125 for very dry, mountainous areas.',
  calc: {
    i: [['d', 'D', 'km', 40], ['f', 'f', 'GHz', 8], ['a', 'A', '', 1], ['b', 'B', '', 0.25], ['r', 'R', '', 0.999]],
    o: function o(v) {
      return [['FM', 30 * lg10(v.d) + 10 * lg10(6 * v.a * v.b * v.f) - 10 * lg10(1 - v.r) - 70, 'dB']];
    }
  }
});
fr('T', 'Sky wave', 'Critical frequency', 'f_{c} = 9√N_{max}', 'f_{c} = critical frequency, Hz|N_{max} = maximum electron density, electrons per m³', 6, {
  gl: 'Critical frequency',
  calc: {
    i: [['n', 'N_{max}', 'el/m³', 1e12]],
    o: function o(v) {
      return [['f_{c}', 9 * Math.sqrt(v.n) / 1e6, 'MHz']];
    }
  }
});
fr('T', 'Sky wave', 'Maximum usable and optimum working frequency', 'MUF = f_{c} sec θ_{i}  ;  OWF = 0.85 MUF', 'MUF = maximum usable frequency, Hz|f_{c} = critical frequency, Hz|θ_{i} = angle of incidence|OWF = optimum working frequency, Hz', 6, {
  gl: 'Maximum usable frequency (MUF)',
  calc: {
    i: [['fc', 'f_{c}', 'MHz', 9], ['th', 'θ_{i}', '°', 70]],
    o: function o(v) {
      var muf = v.fc / Math.cos(v.th * DEG);
      return [['MUF', muf, 'MHz'], ['OWF', 0.85 * muf, 'MHz']];
    }
  }
});
fr('T', 'Sky wave', 'Virtual height', 'h_{v} = d / (2 tan θ_{i})', 'h_{v} = virtual height, m|d = distance between transmitting and receiving antennas, m|θ_{i} = angle of incidence', 6, {
  calc: {
    i: [['d', 'd', 'km', 1000], ['th', 'θ_{i}', '°', 75]],
    o: function o(v) {
      return [['h_{v}', v.d / (2 * Math.tan(v.th * DEG)), 'km']];
    }
  }
});
fr('T', 'Space wave', 'Radio horizon', 'RH = (4/3)OH  ;  D_{mi} = √(2h_{t(ft)}) + √(2h_{r(ft)})  ;  D_{km} = √(17h_{t(m)}) + √(17h_{r(m)})', 'RH = radio horizon|OH = optical horizon|D_{mi}, D_{km} = radio horizon, miles or km|h_{t} = transmitting antenna height|h_{r} = receiving antenna height', 6, {
  gl: 'Radio horizon',
  fix: 'The sheet draws one square root over the whole sum. The horizon distances from the two antennas add, so each antenna gets its own root: √(17h_{t}) + √(17h_{r}).',
  calc: {
    i: [['ht', 'h_{t}', 'm', 100], ['hr', 'h_{r}', 'm', 50]],
    o: function o(v) {
      return [['D (km)', Math.sqrt(17 * v.ht) + Math.sqrt(17 * v.hr), 'km'], ['D (mi), heights in ft', Math.sqrt(2 * v.ht * 3.281) + Math.sqrt(2 * v.hr * 3.281), 'mi']];
    }
  }
});
fr('T', 'Microwave path', 'Earth bulge', 'h = d_{1}d_{2}/(1.5K)  (feet, statute miles)  ;  h = d_{1}d_{2}/(12.75K)  (metres, km)', 'h = distance from the horizontal reference line|d_{1}, d_{2} = distances from the path ends to the point, miles or km|K = effective earth radius factor (typically 4/3)', 9, {
  calc: {
    i: [['d1', 'd_{1}', 'km', 20], ['d2', 'd_{2}', 'km', 20], ['k', 'K', '', 1.3333]],
    o: function o(v) {
      return [['h', v.d1 * v.d2 / (12.75 * v.k), 'm']];
    }
  }
});
fr('T', 'Microwave path', 'Fresnel zone radius', 'R_{n} = 17.3 √[nd_{1}d_{2} / (f(d_{1} + d_{2}))]  (d in km)  ;  R_{n} = 72.1 √[nd_{1}d_{2} / (f(d_{1} + d_{2}))]  (d in miles)', 'R_{n} = radius of the nth Fresnel zone, m (km form) or ft (mile form)|n = number of the Fresnel zone|f = frequency, GHz|d_{1}, d_{2} = distances from the path ends to the point', 9, {
  note: 'Fresnel clearance = 0.6 × first Fresnel zone radius.',
  calc: {
    i: [['n', 'n', '', 1], ['d1', 'd_{1}', 'km', 20], ['d2', 'd_{2}', 'km', 20], ['f', 'f', 'GHz', 6]],
    o: function o(v) {
      var r = 17.3 * Math.sqrt(v.n * v.d1 * v.d2 / (v.f * (v.d1 + v.d2)));
      return [['R_{n}', r, 'm'], ['0.6 R_{1} clearance', 0.6 * r, 'm']];
    }
  }
});
fr('T', 'Microwave path', 'K factor and effective earth radius', 'k = r_{e}/r_{0}  ;  r_{e} = r_{0} / [1 − 0.04665 e^{0.005577N_{s}}]  ;  N_{s} = N_{0} e^{−0.1057H_{s}}', 'k = effective-to-true earth radius factor|r_{e} = effective earth radius, km|r_{0} = true earth radius = 6370 km|N_{s} = surface refractivity (about 300)|N_{0} = mean sea-level refractivity|H_{s} = elevation of the link above sea level, km', 8, {
  note: 'k < 1: sub-standard (beam bent away from the earth). k = 4/3: standard. k > 4/3: super-standard (flattening). k = ∞: flat-earth condition.',
  calc: {
    i: [['ns', 'N_{s}', '', 301]],
    o: function o(v) {
      var re = 6370 / (1 - 0.04665 * Math.exp(0.005577 * v.ns));
      return [['r_{e}', re, 'km'], ['k', re / 6370, '']];
    }
  }
});
fr('T', 'Antenna systems', 'Antenna impedance and radiation resistance', 'Z_{a} = R_{a} + jX_{a}  ;  R_{a} = R_{e} + R_{r}  ;  R_{r} = P_{rad}/I²', 'Z_{a} = antenna impedance, Ω|R_{a} = antenna resistance, Ω|X_{a} = antenna reactance, Ω|R_{e} = effective (loss) resistance, Ω|R_{r} = radiation resistance, Ω|P_{rad} = power radiated, W|I = antenna current, A', 6, {
  calc: {
    i: [['p', 'P_{rad}', 'W', 50], ['i', 'I', 'A', 1], ['re', 'R_{e}', 'Ω', 2]],
    o: function o(v) {
      var rr = v.p / (v.i * v.i);
      return [['R_{r}', rr, 'Ω'], ['R_{a} = R_{e} + R_{r}', v.re + rr, 'Ω'], ['η = R_{r}/(R_{r} + R_{e})', rr / (rr + v.re) * 100, '%']];
    }
  }
});
fr('T', 'Antenna systems', 'Antenna efficiency', 'η = (P_{rad}/P_{in}) × 100% = [P_{rad}/(P_{rad} + P_{d})] × 100% = [R_{r}/(R_{r} + R_{e})] × 100%', 'η = antenna efficiency|P_{rad} = power radiated, W|P_{in} = antenna input power, W|P_{d} = power dissipated in the antenna, W', 6, {
  calc: {
    i: [['pr', 'P_{rad}', 'W', 90], ['pin', 'P_{in}', 'W', 100]],
    o: function o(v) {
      return [['η', v.pr / v.pin * 100, '%'], ['P_{d}', v.pin - v.pr, 'W']];
    }
  }
});
fr('T', 'Antenna systems', 'Directive and power gain', 'D = G/η  ;  power gain (dB) = 10 log(P_{trans}/P_{in})', 'D = directive gain|G = power gain|η = antenna efficiency|P_{trans} = power transmitted, W|P_{in} = antenna input power, W', 7, {
  gl: 'Antenna gain',
  note: 'Directive gain with respect to an isotropic antenna: Hertzian dipole 1.5 (1.76 dB); half-wave dipole 1.64 (2.15 dB).'
});
fr('T', 'Antenna systems', 'EIRP', 'EIRP = P_{IN}A_{t}  ;  EIRP = P_{rad}D_{t}', 'EIRP = effective isotropic radiated power, W|P_{IN} = transmit antenna input power, W|A_{t} = transmit antenna power gain, unitless|P_{rad} = power radiated, W|D_{t} = directive gain', 7, {
  gl: 'Effective isotropic radiated power (EIRP)',
  calc: {
    i: [['p', 'P_{IN}', 'W', 10], ['g', 'Antenna gain', 'dBi', 12]],
    o: function o(v) {
      var e = v.p * Math.pow(10, v.g / 10);
      return [['EIRP', e, 'W'], ['EIRP', 10 * lg10(e), 'dBW'], ['EIRP', 10 * lg10(e * 1000), 'dBm']];
    }
  }
});
fr('T', 'Antenna systems', 'Capture area and capture power', 'A_{c} = G_{r}λ²/(4π)  ;  P_{cap} = P_{D}A_{c}', 'A_{c} = effective capture area, m²|G_{r} = received antenna power gain, unitless|λ = wavelength, m|P_{cap} = captured power, W|P_{D} = power density, W/m²', 7, {
  fix: 'The sheet writes the numerator as A_{r}, but its symbol list defines G_{r} (received antenna power gain), and capture area is G_{r}λ²/(4π). The app uses G_{r}.',
  calc: {
    i: [['g', 'G_{r}', 'dBi', 20], ['f', 'f', 'GHz', 6], ['pd', 'P_{D}', 'µW/m²', 1]],
    o: function o(v) {
      var lam = C0 / (v.f * 1e9),
        ac = Math.pow(10, v.g / 10) * lam * lam / (4 * Math.PI);
      return [['A_{c}', ac, 'm²'], ['P_{cap}', ac * v.pd, 'µW']];
    }
  }
});
fr('T', 'Basic antennas', 'Half-wave dipole', 'Gain = 1.64 (2.15 dB)  ;  feed-point Z = 73 Ω  ;  Z at the ends ≈ 2500 Ω  ;  length = λ/2', 'Bidirectional pattern; fed at the centre', 7, {
  gl: 'Half-wave dipole'
});
fr('T', 'Basic antennas', 'Quarter-wave monopole', 'Gain = 3.28 (5.15 dB)  ;  Z_{max} = 1250 Ω  ;  Z_{min} = 36.5 Ω  ;  length = λ/4 or 0.95(λ/4)', 'Marconi antenna over a ground plane', 7, {
  gl: 'Marconi antenna'
});
fr('T', 'Basic antennas', 'Yagi-Uda element lengths', 'Reflector ≈ 0.55λ  ;  driven dipole ≈ 0.50λ  ;  director ≈ 0.45λ', 'Beam toward the director side; the reflector is the longest element', 7, {
  gl: 'Yagi-Uda antenna'
});
fr('T', 'UHF and microwave antennas', 'Helical antenna', 'G = 10 log[15π²D²NS/λ³]  ;  θ = 52λ^{3/2}/(πD√(NS))', 'G = antenna gain, dB|N = number of turns|S = spacing (pitch) of each turn, m (λ/4)|D = diameter of the turns, m (λ/π)|θ = antenna beamwidth, degrees', 8, {
  calc: {
    i: [['d', 'D', 'm', 0.1], ['n', 'N', 'turns', 10], ['s', 'S', 'm', 0.075], ['f', 'f', 'GHz', 1]],
    o: function o(v) {
      var lam = C0 / (v.f * 1e9);
      return [['G', 10 * lg10(15 * Math.PI * Math.PI * v.d * v.d * v.n * v.s / Math.pow(lam, 3)), 'dB'], ['θ', 52 * Math.pow(lam, 1.5) / (Math.PI * v.d * Math.sqrt(v.n * v.s)), '°']];
    }
  }
});
fr('T', 'UHF and microwave antennas', 'Parabolic reflector', 'G = η(πD/λ)²  ;  G = 5.4(D/λ)²  ;  G = 4πηA/λ²  ;  θ = 70λ/D', 'G = antenna gain, unitless|η = antenna efficiency (typically 0.5 or 0.6)|D = diameter of the dish, m|A = area of the aperture, m²|θ = beamwidth, degrees', 8, {
  gl: 'Parabolic reflector antenna',
  calc: {
    i: [['d', 'D', 'm', 1.2], ['f', 'f', 'GHz', 6], ['e', 'η', '', 0.55]],
    o: function o(v) {
      var lam = C0 / (v.f * 1e9),
        g = v.e * Math.pow(Math.PI * v.d / lam, 2);
      return [['G', g, ''], ['G', 10 * lg10(g), 'dBi'], ['θ = 70λ/D', 70 * lam / v.d, '°']];
    }
  }
});
fr('T', 'UHF and microwave antennas', 'Horn antenna', 'G = 7.5d_{E}d_{H}/λ²  ;  θ_{H} = 70λ/d_{H}  ;  θ_{E} = 56λ/d_{E}', 'G = gain, unitless|d_{E} = E-plane aperture, m|d_{H} = H-plane aperture, m|θ_{H} = H-plane beamwidth, degrees|θ_{E} = E-plane beamwidth, degrees', 8, {
  calc: {
    i: [['de', 'd_{E}', 'cm', 10], ['dh', 'd_{H}', 'cm', 15], ['f', 'f', 'GHz', 10]],
    o: function o(v) {
      var lam = C0 / (v.f * 1e9),
        de = v.de / 100,
        dh = v.dh / 100,
        g = 7.5 * de * dh / (lam * lam);
      return [['G', g, ''], ['G', 10 * lg10(g), 'dBi'], ['θ_{H}', 70 * lam / dh, '°'], ['θ_{E}', 56 * lam / de, '°']];
    }
  }
});
fr('T', 'UHF and microwave antennas', 'Patch antenna', 'W = λ/2  ;  Z_{in} ≈ 120 Ω at the edge feed', 'W = width of the patch, m|Z_{in} = feed-line impedance, Ω|ε_{r} = substrate dielectric constant', 8);
fr('T', 'Waveguides', 'Cutoff wavelength (TE and TM modes)', 'λ_{c} = 2 / √[(m/a)² + (n/b)²]', 'λ_{c} = cutoff wavelength, m|m = number of half-wavelengths across the width (a)|n = number of half-wavelengths along the height (b)|a = width of the waveguide, m|b = height of the waveguide, m', 10, {
  gl: 'Waveguide',
  note: 'Dominant mode of a rectangular guide: TE_{10} (a = 2b), so λ_{c} = 2a. For a circular guide the dominant mode is TE_{11} (kr = 1.84).',
  calc: {
    i: [['a', 'a', 'mm', 22.86], ['b', 'b', 'mm', 10.16], ['m', 'm', '', 1], ['n', 'n', '', 0]],
    o: function o(v) {
      var lc = 2 / Math.sqrt(Math.pow(v.m / v.a, 2) + Math.pow(v.n / v.b, 2)) / 1000;
      return [['λ_{c}', lc * 1000, 'mm'], ['f_{c} = c/λ_{c}', C0 / lc / 1e9, 'GHz']];
    }
  }
});
fr('T', 'Waveguides', 'Guide wavelength', 'λ_{g} = λ / √[1 − (λ/λ_{c})²] = λ / √[1 − (f_{c}/f)²]', 'λ_{g} = guide wavelength, m|λ = free-space wavelength, m|λ_{c} = cutoff wavelength, m|f_{c} = cutoff frequency, Hz|f = signal frequency, Hz', 10, {
  calc: {
    i: [['f', 'f', 'GHz', 10], ['lc', 'λ_{c}', 'mm', 45.72]],
    o: function o(v) {
      var lam = C0 / (v.f * 1e9) * 1000;
      if (lam >= v.lc) return [['Result', 'f is below cutoff: no propagation', '']];
      var k = Math.sqrt(1 - Math.pow(lam / v.lc, 2));
      return [['λ', lam, 'mm'], ['λ_{g}', lam / k, 'mm']];
    }
  }
});
fr('T', 'Waveguides', 'Group and phase velocity', 'v_{g} = c(λ/λ_{g}) = c√[1 − (λ/λ_{c})²]  ;  v_{p} = c(λ_{g}/λ) = c / √[1 − (λ/λ_{c})²]', 'v_{g} = group velocity, m/s|v_{p} = phase velocity, m/s|c = speed of light, m/s', 10, {
  note: 'v_{g}·v_{p} = c².',
  calc: {
    i: [['f', 'f', 'GHz', 10], ['lc', 'λ_{c}', 'mm', 45.72]],
    o: function o(v) {
      var lam = C0 / (v.f * 1e9) * 1000;
      if (lam >= v.lc) return [['Result', 'f is below cutoff: no propagation', '']];
      var k = Math.sqrt(1 - Math.pow(lam / v.lc, 2));
      return [['v_{g}', C0 * k / 1e8, '× 10^{8} m/s'], ['v_{p}', C0 / k / 1e8, '× 10^{8} m/s'], ['v_{g}v_{p}/c²', k * (1 / k), '']];
    }
  }
});
fr('T', 'Waveguides', 'Waveguide wave impedance', 'Z_{TE} = Z_{0} / √[1 − (λ/λ_{c})²]  ;  Z_{TM} = Z_{0}√[1 − (λ/λ_{c})²]', 'Z_{TE}, Z_{TM} = wave impedance in the guide, Ω|Z_{0} = 377 Ω|λ = free-space wavelength, m|λ_{c} = cutoff wavelength, m', 10, {
  calc: {
    i: [['f', 'f', 'GHz', 10], ['lc', 'λ_{c}', 'mm', 45.72]],
    o: function o(v) {
      var lam = C0 / (v.f * 1e9) * 1000;
      if (lam >= v.lc) return [['Result', 'f is below cutoff: no propagation', '']];
      var k = Math.sqrt(1 - Math.pow(lam / v.lc, 2));
      return [['Z_{TE}', 377 / k, 'Ω'], ['Z_{TM}', 377 * k, 'Ω']];
    }
  }
});
fr('T', 'Waveguide components', 'Varactor diode capacitance', 'C = C_{0} / √(1 + 2|V|)', 'C = varactor capacitance, F|C_{0} = capacitance with no bias, F|V = bias voltage, V', 11, {
  gl: 'Varactor diode',
  calc: {
    i: [['c0', 'C_{0}', 'pF', 20], ['v', 'V', 'V', 4]],
    o: function o(v) {
      return [['C', v.c0 / Math.sqrt(1 + 2 * Math.abs(v.v)), 'pF']];
    }
  }
});
fr('T', 'Fiber optics', 'Snell\'s law and critical angle', 'n_{core} sin θ_{1} = n_{clad} sin θ_{r}  ;  θ_{c} = arcsin(n_{clad}/n_{core})', 'n_{core} = refractive index of the core|n_{clad} = refractive index of the cladding|θ_{1} = angle of incidence|θ_{r} = angle of refraction|θ_{c} = critical angle', 12, {
  gl: 'Total internal reflection',
  calc: {
    i: [['nco', 'n_{core}', '', 1.48], ['ncl', 'n_{clad}', '', 1.46]],
    o: function o(v) {
      return [['θ_{c}', Math.asin(v.ncl / v.nco) / DEG, '°']];
    }
  }
});
fr('T', 'Fiber optics', 'Numerical aperture and acceptance angle', 'NA = sin θ_{A} = √(n_{core}² − n_{clad}²)  ;  θ_{A} = arcsin(NA) = arcsin√(n_{core}² − n_{clad}²)  ;  θ_{cone} = 2θ_{A}', 'NA = numerical aperture|θ_{A} = acceptance angle|θ_{cone} = acceptance cone', 12, {
  gl: 'Optical fiber',
  calc: {
    i: [['nco', 'n_{core}', '', 1.48], ['ncl', 'n_{clad}', '', 1.46]],
    o: function o(v) {
      var na = Math.sqrt(v.nco * v.nco - v.ncl * v.ncl),
        a = Math.asin(na) / DEG;
      return [['NA', na, ''], ['θ_{A}', a, '°'], ['θ_{cone} = 2θ_{A}', 2 * a, '°']];
    }
  }
});
fr('T', 'Fiber optics', 'Fiber link budget', 'P_{r}(dBm) = P_{t}(dBm) − Σ losses_{dB}', 'P_{r} = received power, dBm|P_{t} = transmitted power, dBm|losses = fiber attenuation, connectors, splices, in dB', 12, {
  calc: {
    i: [['pt', 'P_{t}', 'dBm', 0], ['a', 'Fiber loss', 'dB/km', 0.35], ['l', 'Length', 'km', 40], ['x', 'Connector and splice losses', 'dB', 3]],
    o: function o(v) {
      var loss = v.a * v.l + v.x;
      return [['Total loss', loss, 'dB'], ['P_{r}', v.pt - loss, 'dBm']];
    }
  }
});
export var fNorm = function fNorm(s) {
  return String(s).toLowerCase().replace(/[_^{}-]/g, '');
};
export var F_SUBS = ['P', 'M', 'D', 'T'];
export var F_INPUT = {
  background: '#0c0f12',
  border: '1px solid var(--line)',
  color: 'var(--ink)',
  padding: '6px 8px',
  borderRadius: 3,
  width: '100%',
  minWidth: 0
};
