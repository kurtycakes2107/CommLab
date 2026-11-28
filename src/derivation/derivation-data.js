// Derivations (9), their steps, reasons and problem generators
// Recovered from CommsLab v34 (main script lines 54899-55963).
import { DG, DGP } from '../digital/digital-lab.js';
import { _createForOfIteratorHelper } from '../core/helpers.js';

export var DV = {};
DV.byId = function (item) {
  var m = {};
  item.steps.forEach(function (s) {
    m[s.id] = s;
  });
  return m;
};
DV.isDecoy = function (item, id) {
  return (item.decoys || []).some(function (d) {
    return d.id === id;
  });
};
DV.grade = function (item, picked) {
  var steps = DV.byId(item),
    pos = {};
  picked.forEach(function (id, i) {
    if (!(id in pos)) pos[id] = i;
  });
  var rows = picked.map(function (id, i) {
    if (DV.isDecoy(item, id)) return {
      id: id,
      status: 'decoy'
    };
    var s = steps[id];
    if (!s) return {
      id: id,
      status: 'unknown'
    };
    if (pos[id] !== i) return {
      id: id,
      status: 'repeat'
    };
    var absent = s.needs.filter(function (n) {
        return !(n in pos);
      }),
      later = s.needs.filter(function (n) {
        return n in pos && pos[n] > i;
      });
    return absent.length || later.length ? {
      id: id,
      status: 'early',
      absent: absent,
      later: later
    } : {
      id: id,
      status: 'ok'
    };
  });
  var missing = item.steps.map(function (s) {
    return s.id;
  }).filter(function (id) {
    return !(id in pos);
  });
  var ok = rows.filter(function (r) {
    return r.status === 'ok';
  }).length;
  return {
    rows: rows,
    missing: missing,
    ok: ok,
    total: item.steps.length,
    valid: missing.length === 0 && rows.length === item.steps.length && rows.every(function (r) {
      return r.status === 'ok';
    })
  };
};
DV.countOrders = function (item) {
  var n = item.steps.length,
    idx = {};
  item.steps.forEach(function (s, i) {
    idx[s.id] = i;
  });
  var need = item.steps.map(function (s) {
    return s.needs.reduce(function (m, x) {
      return m | 1 << idx[x];
    }, 0);
  });
  var f = new Array(1 << n).fill(0);
  f[0] = 1;
  for (var m = 0; m < 1 << n; m++) {
    if (!f[m]) continue;
    for (var i = 0; i < n; i++) if (!(m & 1 << i) && (need[i] & m) === need[i]) f[m | 1 << i] += f[m];
  }
  return f[(1 << n) - 1];
};
DV.wellFormed = function (item) {
  var ids = new Set(item.steps.map(function (s) {
    return s.id;
  }));
  if (ids.size !== item.steps.length) return 'duplicate step id';
  var _iterator16 = _createForOfIteratorHelper(item.decoys || []),
    _step16;
  try {
    for (_iterator16.s(); !(_step16 = _iterator16.n()).done;) {
      var d = _step16.value;
      if (ids.has(d.id)) return 'decoy shares an id with a step';
    }
  } catch (err) {
    _iterator16.e(err);
  } finally {
    _iterator16.f();
  }
  var _iterator17 = _createForOfIteratorHelper(item.steps),
    _step17;
  try {
    for (_iterator17.s(); !(_step17 = _iterator17.n()).done;) {
      var s = _step17.value;
      var _iterator18 = _createForOfIteratorHelper(s.needs),
        _step18;
      try {
        for (_iterator18.s(); !(_step18 = _iterator18.n()).done;) {
          var n = _step18.value;
          if (!ids.has(n)) return s.id + ' needs unknown ' + n;
          if (n === s.id) return s.id + ' needs itself';
        }
      } catch (err) {
        _iterator18.e(err);
      } finally {
        _iterator18.f();
      }
    }
  } catch (err) {
    _iterator17.e(err);
  } finally {
    _iterator17.f();
  }
  return DV.countOrders(item) > 0 ? '' : 'cycle in the dependencies';
};
DV.model = function (item) {
  return item.steps.map(function (s) {
    return s.id;
  });
};
DV.shuffle = function (arr, R) {
  var a = arr.slice();
  for (var i = a.length - 1; i > 0; i--) {
    var j = Math.floor(R() * (i + 1));
    var t = a[i];
    a[i] = a[j];
    a[j] = t;
  }
  return a;
};
DV.pool = function (item, R) {
  var ids = item.steps.map(function (s) {
    return s.id;
  }).concat((item.decoys || []).map(function (d) {
    return d.id;
  }));
  var a = DV.shuffle(ids, R),
    tries = 0;
  while (tries++ < 20 && a.slice(0, item.steps.length).join() === DV.model(item).join()) a = DV.shuffle(ids, R);
  return a;
};
DV.reasonOptions = function (item, R) {
  return DV.shuffle(item.steps.map(function (s) {
    return {
      id: s.id,
      why: s.why
    };
  }), R);
};
DV.gradeReasons = function (item, picks) {
  var rows = item.steps.map(function (s) {
    return {
      id: s.id,
      ok: picks[s.id] === s.id,
      given: picks[s.id] || null
    };
  });
  return {
    rows: rows,
    ok: rows.filter(function (r) {
      return r.ok;
    }).length,
    total: rows.length,
    valid: rows.every(function (r) {
      return r.ok;
    })
  };
};
export var DVD = [{
  id: 'thermal',
  title: 'Thermal noise power',
  topic: 'Noise',
  result: 'P_{n} = kTB',
  givens: 'A resistor R at absolute temperature T, looked at through a bandwidth B. k is Boltzmann’s constant.',
  source: 'Tomasi and Frenzel, thermal noise; the Johnson–Nyquist formula is the starting fact.',
  steps: [{
    id: 'a',
    t: 'A resistor R at temperature T has a mean-square open-circuit noise voltage over bandwidth B of:',
    f: 'v_{n}^{2} = 4kTRB',
    why: 'Johnson–Nyquist thermal noise, taken as the starting fact.',
    needs: []
  }, {
    id: 'b',
    t: 'Connect a load R_{L} equal to R, so that the load receives the most power the resistor can supply:',
    f: 'R_{L} = R',
    why: 'Maximum power transfer needs the load to match the source resistance.',
    needs: []
  }, {
    id: 'c',
    t: 'The resistor and the load divide the noise voltage equally, so the load sees:',
    f: 'v_{L} = v_{n}/2',
    why: 'Two equal resistances in series share the voltage equally.',
    needs: ['a', 'b']
  }, {
    id: 'd',
    t: 'The noise power in the load is the mean-square load voltage divided by the load resistance:',
    f: 'P = v_{L}^{2}/R_{L} = (v_{n}/2)^{2}/R',
    why: 'Power equals mean-square voltage over resistance.',
    needs: ['c']
  }, {
    id: 'e',
    t: 'Replace v_{n}^{2} using the first fact:',
    f: 'P = 4kTRB/(4R)',
    why: 'Substitute the Johnson–Nyquist expression.',
    needs: ['a', 'd']
  }, {
    id: 'f',
    t: 'R cancels, leaving the available noise power:',
    f: 'P_{n} = kTB',
    why: 'The result depends on temperature and bandwidth only, not on R.',
    needs: ['e']
  }],
  decoys: [{
    id: 'x1',
    t: 'The load sees the whole noise voltage, so:',
    f: 'P = v_{n}^{2}/R = 4kTB',
    why: 'Wrong: the resistor’s own resistance is in series with the load, so only half the voltage reaches it. This answer is four times too large.'
  }, {
    id: 'x2',
    t: 'Noise power grows with resistance, so a larger R gives more available power:',
    f: 'P_{n} ∝ R',
    why: 'Wrong: R cancels. The available noise power depends only on T and B.'
  }]
}, {
  id: 'ampower',
  title: 'Power in an AM wave',
  topic: 'Analog modulation',
  result: 'P_{t} = P_{c}(1 + m^{2}/2)',
  givens: 'A carrier of peak amplitude A_{c} modulated by one tone, modulation index m (0 to 1), across a resistance R.',
  source: 'Tomasi and Frenzel, amplitude modulation: power distribution.',
  steps: [{
    id: 'a',
    t: 'The AM wave, with modulation index m, is:',
    f: 'v(t) = A_{c}(1 + m cos ω_{m}t) cos ω_{c}t',
    why: 'The standard form of a tone-modulated AM wave.',
    needs: []
  }, {
    id: 'b',
    t: 'Expand the product with cos x cos y = ½[cos(x − y) + cos(x + y)]:',
    f: 'v(t) = A_{c} cos ω_{c}t + (mA_{c}/2) cos(ω_{c} − ω_{m})t + (mA_{c}/2) cos(ω_{c} + ω_{m})t',
    why: 'Product-to-sum identity: a carrier, a lower sideband and an upper sideband.',
    needs: ['a']
  }, {
    id: 'c',
    t: 'A sinusoid of peak value V across a resistance R carries the power:',
    f: 'P = V^{2}/(2R)',
    why: 'The mean of the squared sine is one half.',
    needs: []
  }, {
    id: 'd',
    t: 'The carrier power is:',
    f: 'P_{c} = A_{c}^{2}/(2R)',
    why: 'Apply the sinusoid power to the carrier term.',
    needs: ['b', 'c']
  }, {
    id: 'e',
    t: 'Each sideband has peak amplitude mA_{c}/2, so each carries:',
    f: 'P_{sb} = (mA_{c}/2)^{2}/(2R) = m^{2}P_{c}/4',
    why: 'The same power formula with the smaller amplitude.',
    needs: ['b', 'c', 'd']
  }, {
    id: 'f',
    t: 'Add the carrier and the two sidebands:',
    f: 'P_{t} = P_{c} + 2P_{sb} = P_{c}(1 + m^{2}/2)',
    why: 'Powers add because the three components are at different frequencies.',
    needs: ['d', 'e']
  }],
  decoys: [{
    id: 'x1',
    t: 'Each sideband has amplitude mA_{c}, so each carries:',
    f: 'P_{sb} = m^{2}P_{c}',
    why: 'Wrong: the product expands to sidebands of amplitude mA_{c}/2, a quarter of the power you wrote.'
  }, {
    id: 'x2',
    t: 'The total power is the carrier plus a term in the message level:',
    f: 'P_{t} = P_{c}(1 + m)',
    why: 'Wrong: sideband power depends on m^{2}, not on m.'
  }]
}, {
  id: 'carson',
  title: 'Carson’s rule for FM bandwidth',
  topic: 'Analog modulation',
  result: 'B ≈ 2(Δf + f_{m})',
  givens: 'A carrier frequency-modulated by one tone of frequency f_{m}, with peak frequency deviation Δf. This is a rule of thumb, not an exact result.',
  source: 'Tomasi and Frenzel, FM bandwidth; Bessel-function sidebands.',
  steps: [{
    id: 'a',
    t: 'The modulation index of a tone-modulated FM wave is the peak deviation over the message frequency:',
    f: 'β = Δf/f_{m}',
    why: 'Definition of the FM modulation index.',
    needs: []
  }, {
    id: 'b',
    t: 'The spectrum is a carrier with sidebands at f_{c} ± nf_{m}, whose amplitudes are Bessel functions:',
    f: 'J_{n}(β), n = 0, 1, 2, …',
    why: 'Bessel-function expansion of a sinusoidally phase-modulated carrier.',
    needs: ['a']
  }, {
    id: 'c',
    t: 'The amplitudes J_{n}(β) become small once n passes β + 1, so about β + 1 sideband pairs matter:',
    f: 'n_{max} ≈ β + 1',
    why: 'Rule of thumb from the Bessel tables: the first β + 1 sidebands each side hold about 97 % or more of the power.',
    needs: ['b']
  }, {
    id: 'd',
    t: 'The sidebands are f_{m} apart, so the bandwidth is twice the outermost significant sideband offset:',
    f: 'B ≈ 2(β + 1)f_{m}',
    why: 'Count the significant sideband pairs and multiply by their spacing.',
    needs: ['c']
  }, {
    id: 'e',
    t: 'Substitute β = Δf/f_{m}:',
    f: 'B ≈ 2(Δf/f_{m} + 1)f_{m} = 2(Δf + f_{m})',
    why: 'Replace β by its definition; f_{m} cancels in the first term.',
    needs: ['a', 'd']
  }],
  decoys: [{
    id: 'x1',
    t: 'Only the deviation matters, so:',
    f: 'B = 2Δf',
    why: 'Wrong in general: the message frequency still adds sidebands. It is a fair approximation only when β is large (wideband FM).'
  }, {
    id: 'x2',
    t: 'The sidebands are Δf apart, so:',
    f: 'B ≈ 2(β + 1)Δf',
    why: 'Wrong: the sidebands are spaced f_{m} apart, not Δf.'
  }]
}, {
  id: 'friisnf',
  title: 'Noise factor of cascaded stages (Friis)',
  topic: 'Noise',
  result: 'F = F_{1} + (F_{2} − 1)/G_{1} + (F_{3} − 1)/(G_{1}G_{2})',
  givens: 'Stages with power gains G_{1}, G_{2}, G_{3} (ratios) and noise factors F_{1}, F_{2}, F_{3} (ratios). The source is at the reference temperature T_{0}, so its noise is kT_{0}B.',
  source: 'Tomasi and Frenzel, noise factor and the Friis formula for cascaded amplifiers.',
  steps: [{
    id: 'a',
    t: 'The noise factor compares the signal-to-noise ratios at input and output. With source noise kT_{0}B and gain G, the output noise is:',
    f: 'N_{o} = F G kT_{0}B',
    why: 'F = (S_{i}/N_{i})/(S_{o}/N_{o}) with S_{o} = G S_{i}.',
    needs: []
  }, {
    id: 'b',
    t: 'The amplified source noise is G kT_{0}B, so the stage itself adds:',
    f: 'N_{add} = (F − 1)G kT_{0}B',
    why: 'Output noise minus the amplified input noise.',
    needs: ['a']
  }, {
    id: 'c',
    t: 'Stage 1 delivers:',
    f: 'N_{1} = F_{1}G_{1}kT_{0}B',
    why: 'The first fact applied to stage 1.',
    needs: ['a']
  }, {
    id: 'd',
    t: 'Stage 2 amplifies that noise and adds its own:',
    f: 'N_{2} = G_{2}N_{1} + (F_{2} − 1)G_{2}kT_{0}B',
    why: 'Amplified noise from stage 1 plus the noise stage 2 adds, using the added-noise result.',
    needs: ['b', 'c']
  }, {
    id: 'e',
    t: 'The pair has gain G_{1}G_{2}, so its noise factor is the output noise over G_{1}G_{2}kT_{0}B:',
    f: 'F = N_{2}/(G_{1}G_{2}kT_{0}B)',
    why: 'Apply the definition of noise factor to the whole pair.',
    needs: ['a', 'd']
  }, {
    id: 'f',
    t: 'Substitute N_{2} and cancel:',
    f: 'F = F_{1} + (F_{2} − 1)/G_{1}',
    why: 'G_{2}kT_{0}B cancels, and F_{1}G_{1}G_{2}/(G_{1}G_{2}) = F_{1}.',
    needs: ['d', 'e']
  }, {
    id: 'g',
    t: 'A third stage sees the first two as one block with gain G_{1}G_{2}, so its added noise is divided by that gain:',
    f: 'F = F_{1} + (F_{2} − 1)/G_{1} + (F_{3} − 1)/(G_{1}G_{2})',
    why: 'Treat stages 1 and 2 as one block and apply the two-stage result again.',
    needs: ['f']
  }],
  decoys: [{
    id: 'x1',
    t: 'Noise factors multiply along the chain:',
    f: 'F = F_{1}F_{2}F_{3}',
    why: 'Wrong: that ignores the gain ahead of each stage. A later stage matters less when the gain before it is high.'
  }, {
    id: 'x2',
    t: 'A stage’s added noise is divided by its own gain:',
    f: 'F = F_{1} + (F_{2} − 1)/G_{2} + (F_{3} − 1)/G_{3}',
    why: 'Wrong: it is divided by the gain of everything before it, G_{1} for stage 2 and G_{1}G_{2} for stage 3.'
  }]
}, {
  id: 'bpskber',
  title: 'Bit-error probability of BPSK',
  topic: 'Digital',
  result: 'P_{b} = Q(√(2E_{b}/N_{0}))',
  givens: 'Coherent BPSK in white Gaussian noise, equally likely bits, matched filter, decision threshold at zero. E_{b} is the energy per bit and N_{0} the one-sided noise density.',
  source: 'Proakis and Salehi, binary antipodal signalling; Tomasi and Frenzel, BPSK error performance.',
  steps: [{
    id: 'a',
    t: 'Each bit is sent as one of two antipodal signals, so the matched-filter decision sample is:',
    f: 'x = ±√E_{b}',
    why: 'Antipodal signalling with energy E_{b} per bit.',
    needs: []
  }, {
    id: 'b',
    t: 'White noise of one-sided density N_{0} adds a zero-mean Gaussian sample with variance:',
    f: 'σ^{2} = N_{0}/2',
    why: 'The noise variance per real sample at the matched-filter output is N_{0}/2.',
    needs: []
  }, {
    id: 'c',
    t: 'The receiver decides by the sign of the sample. When +√E_{b} was sent, an error needs the noise to push the sample below zero:',
    f: 'P_{b} = P(n < −√E_{b})',
    why: 'Threshold detector; the case for −√E_{b} is symmetrical.',
    needs: ['a']
  }, {
    id: 'd',
    t: 'A Gaussian variable falls more than x standard deviations below its mean with probability Q(x):',
    f: 'P_{b} = Q(√E_{b}/σ)',
    why: 'Definition of the Gaussian tail function Q.',
    needs: ['b', 'c']
  }, {
    id: 'e',
    t: 'Substitute σ = √(N_{0}/2):',
    f: 'P_{b} = Q(√(2E_{b}/N_{0}))',
    why: '√E_{b}/√(N_{0}/2) = √(2E_{b}/N_{0}).',
    needs: ['b', 'd']
  }],
  decoys: [{
    id: 'x1',
    t: 'The noise variance is the whole noise density:',
    f: 'σ^{2} = N_{0}',
    why: 'Wrong: the variance per real sample is N_{0}/2. Using N_{0} would cost 3 dB.'
  }, {
    id: 'x2',
    t: 'Hence:',
    f: 'P_{b} = Q(√(E_{b}/N_{0}))',
    why: 'Wrong: that is coherent FSK, 3 dB worse than BPSK. The ratio is √(2E_{b}/N_{0}).'
  }]
}, {
  id: 'sqnr',
  title: 'Signal-to-quantisation-noise ratio of PCM',
  topic: 'Digital',
  result: 'SQNR = 6.02n + 1.76 dB',
  givens: 'A uniform n-bit quantiser over −V_{max} to +V_{max}, with a full-scale sine wave at its input and a quantisation error that is uniform over one step.',
  source: 'Tomasi and Frenzel, pulse-code modulation: dynamic range and signal-to-quantisation-noise ratio.',
  steps: [{
    id: 'a',
    t: 'An n-bit quantiser has 2^{n} levels over a range of 2V_{max}, so the step is:',
    f: 'Δ = 2V_{max}/2^{n}',
    why: 'Divide the full range into 2^{n} equal steps.',
    needs: []
  }, {
    id: 'b',
    t: 'The error is uniform between −Δ/2 and +Δ/2, so its mean-square value is:',
    f: 'N_{q} = Δ^{2}/12',
    why: 'Variance of a uniform distribution of width Δ.',
    needs: ['a']
  }, {
    id: 'c',
    t: 'A sine wave of peak V_{max} has signal power:',
    f: 'S = V_{max}^{2}/2',
    why: 'The mean square of a sinusoid is half its peak squared.',
    needs: []
  }, {
    id: 'd',
    t: 'Their ratio is:',
    f: 'S/N_{q} = (V_{max}^{2}/2)/(Δ^{2}/12) = 6V_{max}^{2}/Δ^{2}',
    why: 'Divide and simplify.',
    needs: ['b', 'c']
  }, {
    id: 'e',
    t: 'Substitute Δ:',
    f: 'S/N_{q} = 6V_{max}^{2}·2^{2n}/(4V_{max}^{2}) = 1.5 × 2^{2n}',
    why: 'V_{max} cancels, and 6/4 = 1.5.',
    needs: ['a', 'd']
  }, {
    id: 'f',
    t: 'In decibels:',
    f: 'SQNR = 10 log(1.5) + 20n log(2) = 1.76 + 6.02n dB',
    why: '10 log 1.5 = 1.76 and 20 log 2 = 6.02.',
    needs: ['e']
  }],
  decoys: [{
    id: 'x1',
    t: 'The error spans −Δ to +Δ, so its mean-square value is:',
    f: 'N_{q} = Δ^{2}/3',
    why: 'Wrong: rounding to the nearest level keeps the error within ±Δ/2, which gives Δ^{2}/12.'
  }, {
    id: 'x2',
    t: 'In decibels:',
    f: 'SQNR = 10 log(1.5 × 2^{n}) = 1.76 + 3.01n dB',
    why: 'Wrong: the ratio holds 2^{2n}, because each extra bit halves the step and power goes as the square.'
  }]
}, {
  id: 'friislink',
  title: 'Free-space received power (Friis transmission equation)',
  topic: 'Propagation',
  result: 'P_{r} = P_{t}G_{t}G_{r}(λ/(4πd))^{2}',
  givens: 'Two antennas in free space, far apart (distance d much greater than the wavelength λ), aligned, matched, with no losses other than spreading.',
  source: 'Tomasi and Frenzel, free-space path loss.',
  steps: [{
    id: 'a',
    t: 'An isotropic transmitter of power P_{t} spreads it evenly over a sphere of radius d, so the power density is:',
    f: 'S = P_{t}/(4πd^{2})',
    why: 'The area of a sphere is 4πd^{2}.',
    needs: []
  }, {
    id: 'b',
    t: 'An antenna of gain G_{t} concentrates the power toward the receiver:',
    f: 'S = P_{t}G_{t}/(4πd^{2})',
    why: 'Gain is the power density in the chosen direction relative to an isotropic antenna.',
    needs: ['a']
  }, {
    id: 'c',
    t: 'A receiving antenna of gain G_{r} has an effective aperture:',
    f: 'A_{e} = G_{r}λ^{2}/(4π)',
    why: 'The standard relation between gain and effective aperture.',
    needs: []
  }, {
    id: 'd',
    t: 'The received power is the density times the aperture:',
    f: 'P_{r} = S A_{e}',
    why: 'Power captured = power per unit area × capture area.',
    needs: ['b', 'c']
  }, {
    id: 'e',
    t: 'Substitute and group the factors:',
    f: 'P_{r} = P_{t}G_{t}G_{r}(λ/(4πd))^{2}',
    why: 'Multiply the two expressions: the 4π factors combine into (4πd)^{2}.',
    needs: ['b', 'c', 'd']
  }],
  decoys: [{
    id: 'x1',
    t: 'The transmitter radiates into a hemisphere:',
    f: 'S = P_{t}/(2πd^{2})',
    why: 'Wrong for a free-space link: an isotropic source radiates over the whole sphere.'
  }, {
    id: 'x2',
    t: 'The effective aperture is:',
    f: 'A_{e} = G_{r}λ/(4π)',
    why: 'Wrong: an aperture is an area, so it goes as λ^{2}.'
  }]
}, {
  id: 'vswr',
  title: 'VSWR from the reflection coefficient',
  topic: 'Transmission lines',
  result: 'VSWR = (1 + |Γ|)/(1 − |Γ|)',
  givens: 'A lossless line with an incident wave of voltage V^{+} and a reflected wave set by the load reflection coefficient Γ. The load is at z = 0 and the line lies at z < 0; β is the phase constant of the line.',
  source: 'Tomasi and Frenzel, standing waves and reflection coefficient.',
  steps: [{
    id: 'a',
    t: 'On a lossless line the voltage is the incident wave plus the reflected wave:',
    f: 'V(z) = V^{+}(e^{−jβz} + Γe^{jβz})',
    why: 'Superposition of the forward and backward waves.',
    needs: []
  }, {
    id: 'b',
    t: 'Take the magnitude after factoring out the incident-wave phase:',
    f: '|V(z)| = |V^{+}| |1 + Γe^{j2βz}|',
    why: '|e^{−jβz}| = 1.',
    needs: ['a']
  }, {
    id: 'c',
    t: 'The magnitude |Γe^{j2βz}| = |Γ| stays fixed while its phase turns with z. When it lines up with 1, the voltage is largest:',
    f: 'V_{max} = |V^{+}|(1 + |Γ|)',
    why: 'Aligned phasors add their magnitudes.',
    needs: ['b']
  }, {
    id: 'd',
    t: 'When it points the opposite way, the voltage is smallest:',
    f: 'V_{min} = |V^{+}|(1 − |Γ|)',
    why: 'Opposed phasors subtract their magnitudes.',
    needs: ['b']
  }, {
    id: 'e',
    t: 'The standing-wave ratio is the ratio of the two:',
    f: 'VSWR = V_{max}/V_{min} = (1 + |Γ|)/(1 − |Γ|)',
    why: 'Definition of VSWR; |V^{+}| cancels.',
    needs: ['c', 'd']
  }],
  decoys: [{
    id: 'x1',
    t: 'The standing-wave ratio is the minimum over the maximum:',
    f: 'VSWR = (1 − |Γ|)/(1 + |Γ|)',
    why: 'Wrong: VSWR is at least 1, so it is the maximum over the minimum.'
  }, {
    id: 'x2',
    t: 'A total reflection should give the smallest possible ratio:',
    f: 'VSWR = 1/|Γ|',
    why: 'Wrong: a total reflection (|Γ| = 1) gives an infinite VSWR; a perfect match (Γ = 0) gives 1.'
  }]
}, {
  id: 'ebn0',
  title: 'E_{b}/N_{0} from the carrier-to-noise ratio',
  topic: 'Digital',
  result: 'E_{b}/N_{0} = (C/N)(B/f_{b})',
  givens: 'A digital link with carrier power C, noise power N in the bandwidth B, and bit rate f_{b}.',
  source: 'Tomasi and Frenzel, digital modulation: energy per bit and the carrier-to-noise ratio.',
  steps: [{
    id: 'a',
    t: 'The energy in one bit is the carrier power times the bit time T_{b} = 1/f_{b}:',
    f: 'E_{b} = C T_{b} = C/f_{b}',
    why: 'Energy = power × time.',
    needs: []
  }, {
    id: 'b',
    t: 'For white noise, the noise power in bandwidth B is the density times the bandwidth, so the density is:',
    f: 'N_{0} = N/B',
    why: 'N = N_{0}B for white noise.',
    needs: []
  }, {
    id: 'c',
    t: 'Divide the two:',
    f: 'E_{b}/N_{0} = (C/f_{b})/(N/B)',
    why: 'Substitute the two previous results.',
    needs: ['a', 'b']
  }, {
    id: 'd',
    t: 'Regroup the factors:',
    f: 'E_{b}/N_{0} = (C/N)(B/f_{b})',
    why: 'The ratio is the carrier-to-noise ratio times the bandwidth-to-bit-rate ratio.',
    needs: ['c']
  }, {
    id: 'e',
    t: 'In decibels:',
    f: 'E_{b}/N_{0} (dB) = C/N (dB) + 10 log(B/f_{b})',
    why: 'The logarithm of a product is a sum.',
    needs: ['d']
  }],
  decoys: [{
    id: 'x1',
    t: 'A higher bit rate means more bits per second, so:',
    f: 'E_{b}/N_{0} = (C/N)(f_{b}/B)',
    why: 'Wrong: a higher bit rate leaves less energy in each bit, so f_{b} belongs in the denominator.'
  }, {
    id: 'x2',
    t: 'The noise power is the density per bit:',
    f: 'N = N_{0}f_{b}',
    why: 'Wrong: noise power is density times bandwidth, N = N_{0}B.'
  }]
}];
export var DVP = {};
DVP.K = 1.380649e-23;
DVP.VARIANTS = {
  thermal: ['dbm', 'bw'],
  ampower: ['total', 'carrier', 'sideband'],
  carson: ['bw', 'dev'],
  friisnf: ['fwd', 'rev'],
  bpskber: ['ber', 'energy'],
  sqnr: ['sqnr', 'bits'],
  friislink: ['pr'],
  vswr: ['g2s', 's2g', 'rl'],
  ebn0: ['cn', 'n0']
};
DVP.pick = function (R, a) {
  return a[Math.floor(R() * a.length)];
};
DVP.F = function (x, d) {
  return DGP.fix(x, d);
};
DVP.sci = function (x) {
  return DGP.sci(x);
};
DVP.db = function (x) {
  return 10 * Math.log10(x);
};
DVP.fromDb = function (x) {
  return Math.pow(10, x / 10);
};
DVP.make = function (id, variant, R) {
  R = R || Math.random;
  var pick = function pick(a) {
      return DVP.pick(R, a);
    },
    F = DVP.F,
    db = DVP.db,
    fdb = DVP.fromDb,
    S = DVP.sci,
    k = DVP.K;
  var vs = DVP.VARIANTS[id];
  if (!vs) return null;
  if (!variant || vs.indexOf(variant) < 0) variant = pick(vs);
  var P = {
    id: id,
    variant: variant,
    text: '',
    fields: [],
    steps: []
  };
  var hz = function hz(x) {
    return x >= 1e6 ? F(x / 1e6, 3) + ' MHz' : x >= 1e3 ? F(x / 1e3, 3) + ' kHz' : F(x, 1) + ' Hz';
  };
  if (id === 'thermal') {
    var T = pick([77, 200, 250, 290, 300, 350, 400]),
      B = pick([1e3, 3e3, 10e3, 30e3, 200e3, 1e6, 6e6, 20e6]);
    P.meta = {
      T: T,
      B: B
    };
    if (variant === 'dbm') {
      var p = k * T * B,
        dm = db(p / 1e-3);
      P.text = 'A matched receiver input looks like a resistor at T = ' + T + ' K. Find the thermal noise power it delivers in a noise bandwidth B = ' + hz(B) + ', in dBm. (Use k = 1.38 × 10⁻²³ J/K; answer to about 0.1 dB.)';
      P.fields = [{
        id: 'p',
        label: 'Noise power',
        unit: 'dBm',
        ans: dm,
        kind: 'num',
        abs: 0.15
      }];
      P.steps = ['P_{n} = kTB = 1.38 × 10⁻²³ × ' + T + ' × ' + B + ' = ' + S(p) + ' W', 'In dBm: 10·log₁₀(' + S(p) + ' / 10⁻³) = ' + F(dm, 2) + ' dBm'];
    } else {
      var _dm = db(k * T * B / 1e-3);
      P.text = 'A receiver input at T = ' + T + ' K delivers a thermal noise power of ' + F(_dm, 2) + ' dBm. What noise bandwidth B, in kHz, does that correspond to? (k = 1.38 × 10⁻²³ J/K; answer to 2 %.)';
      P.fields = [{
        id: 'b',
        label: 'Bandwidth',
        unit: 'kHz',
        ans: B / 1e3,
        kind: 'num',
        rel: 0.03
      }];
      P.steps = ['P_{n} = 10^(' + F(_dm, 2) + '/10) × 10⁻³ W = ' + S(Math.pow(10, _dm / 10) * 1e-3) + ' W', 'B = P_{n}/(kT) = ' + S(Math.pow(10, _dm / 10) * 1e-3) + ' / (1.38 × 10⁻²³ × ' + T + ') = ' + F(B, 0) + ' Hz = ' + F(B / 1e3, 3) + ' kHz'];
    }
  } else if (id === 'ampower') {
    var m = pick([0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1]),
      Pc = pick([0.5, 1, 5, 10, 50, 100, 500, 1000]);
    P.meta = {
      m: m,
      Pc: Pc
    };
    var Pt = Pc * (1 + m * m / 2),
      Psb = m * m * Pc / 4;
    if (variant === 'total') {
      P.text = 'An AM transmitter has a carrier power of ' + Pc + ' W and is modulated by a single tone to a modulation index m = ' + m + '. What is the total transmitted power, in watts?';
      P.fields = [{
        id: 'p',
        label: 'Total power',
        unit: 'W',
        ans: Pt,
        kind: 'num',
        rel: 0.01
      }];
      P.steps = ['P_{t} = P_{c}(1 + m²/2) = ' + Pc + ' × (1 + ' + m + '²/2) = ' + Pc + ' × ' + F(1 + m * m / 2, 4), 'P_{t} = ' + F(Pt, 4) + ' W'];
    } else if (variant === 'carrier') {
      P.text = 'A single-tone AM transmitter radiates a total power of ' + F(Pt, 3) + ' W at a modulation index m = ' + m + '. What is its unmodulated carrier power, in watts?';
      P.fields = [{
        id: 'c',
        label: 'Carrier power',
        unit: 'W',
        ans: Pc,
        kind: 'num',
        rel: 0.01
      }];
      P.steps = ['P_{t} = P_{c}(1 + m²/2), so P_{c} = P_{t}/(1 + m²/2)', 'P_{c} = ' + F(Pt, 3) + ' / (1 + ' + m + '²/2) = ' + F(Pt, 3) + ' / ' + F(1 + m * m / 2, 4) + ' = ' + F(Pc, 3) + ' W'];
    } else {
      P.text = 'An AM transmitter has a carrier power of ' + Pc + ' W and a single-tone modulation index m = ' + m + '. How much power, in watts, is in the upper sideband alone?';
      P.fields = [{
        id: 's',
        label: 'Upper sideband power',
        unit: 'W',
        ans: Psb,
        kind: 'num',
        rel: 0.01
      }];
      P.steps = ['Each sideband carries m²P_{c}/4 (the two together carry m²P_{c}/2).', 'P_{usb} = ' + m + '² × ' + Pc + ' / 4 = ' + F(Psb, 5) + ' W'];
    }
  } else if (id === 'carson') {
    var pr = pick([[75, 15], [25, 3], [5, 2.5], [10, 5], [15, 5], [50, 10], [40, 4], [2.5, 1]]),
      df = pr[0],
      fm = pr[1];
    P.meta = {
      df: df,
      fm: fm
    };
    var _B2 = 2 * (df + fm);
    if (variant === 'bw') {
      P.text = 'A carrier is frequency-modulated by a ' + fm + ' kHz tone with a peak deviation of ' + df + ' kHz. Using Carson’s rule, what bandwidth, in kHz, does the FM signal need? (A rule of thumb that holds roughly 98 % of the power or more.)';
      P.fields = [{
        id: 'b',
        label: 'Bandwidth',
        unit: 'kHz',
        ans: _B2,
        kind: 'num',
        rel: 0.01
      }];
      P.steps = ['Carson: B ≈ 2(Δf + f_{m}) = 2 × (' + df + ' + ' + fm + ') = ' + F(_B2, 2) + ' kHz', '(Modulation index β = Δf/f_{m} = ' + F(df / fm, 2) + '.)'];
    } else {
      P.text = 'Carson’s rule gives an FM signal a bandwidth of ' + F(_B2, 2) + ' kHz when the modulating tone is ' + fm + ' kHz. What is the peak frequency deviation Δf, in kHz?';
      P.fields = [{
        id: 'd',
        label: 'Peak deviation',
        unit: 'kHz',
        ans: df,
        kind: 'num',
        rel: 0.01
      }];
      P.steps = ['B ≈ 2(Δf + f_{m}), so Δf = B/2 − f_{m}', 'Δf = ' + F(_B2, 2) + '/2 − ' + fm + ' = ' + F(df, 3) + ' kHz'];
    }
  } else if (id === 'friisnf') {
    var s1 = pick([[1, 12], [1.5, 15], [2, 20], [2.5, 25], [3, 10]]),
      s2 = pick([[6, -6], [7, -7], [8, 0], [9, 6], [5, 10]]),
      s3 = pick([[3, 25], [4, 30], [5, 20], [6, 35]]);
    var nf = [s1[0], s2[0], s3[0]],
      _g7 = [s1[1], s2[1], s3[1]],
      F_ = nf.map(fdb),
      G = _g7.map(fdb);
    P.meta = {
      nf: nf,
      g: _g7
    };
    var fwd = F_[0] + (F_[1] - 1) / G[0] + (F_[2] - 1) / (G[0] * G[1]),
      rev = F_[2] + (F_[1] - 1) / G[2] + (F_[0] - 1) / (G[2] * G[1]);
    var chain = 'Stage 1: NF = ' + nf[0] + ' dB, gain ' + _g7[0] + ' dB. Stage 2: NF = ' + nf[1] + ' dB, gain ' + _g7[1] + ' dB. Stage 3: NF = ' + nf[2] + ' dB, gain ' + _g7[2] + ' dB.';
    P.steps = ['Convert to ratios: F_{1} = ' + F(F_[0], 4) + ', F_{2} = ' + F(F_[1], 4) + ', F_{3} = ' + F(F_[2], 4) + '; G_{1} = ' + F(G[0], 4) + ', G_{2} = ' + F(G[1], 4) + ', G_{3} = ' + F(G[2], 4)];
    if (variant === 'fwd') {
      P.text = 'A receiver front end has three stages in this order. ' + chain + ' Find the overall noise figure, in dB.';
      P.fields = [{
        id: 'n',
        label: 'Noise figure',
        unit: 'dB',
        ans: db(fwd),
        kind: 'num',
        abs: 0.06
      }];
      P.steps.push('F = ' + F(F_[0], 4) + ' + (' + F(F_[1], 4) + ' − 1)/' + F(G[0], 4) + ' + (' + F(F_[2], 4) + ' − 1)/(' + F(G[0], 4) + ' × ' + F(G[1], 4) + ') = ' + F(fwd, 4), 'NF = 10·log₁₀(' + F(fwd, 4) + ') = ' + F(db(fwd), 3) + ' dB');
    } else {
      P.text = 'A receiver front end is built from three stages. ' + chain + ' Now put them in the reverse order (stage 3 first, stage 1 last). Find the overall noise figure, in dB.';
      P.fields = [{
        id: 'n',
        label: 'Noise figure',
        unit: 'dB',
        ans: db(rev),
        kind: 'num',
        abs: 0.06
      }];
      P.steps.push('Reverse order: the stages are 3, 2, 1 with gains G_{3}, G_{2}, G_{1}.', 'F = F_{3} + (F_{2} − 1)/G_{3} + (F_{1} − 1)/(G_{3}G_{2}) = ' + F(F_[2], 4) + ' + (' + F(F_[1], 4) + ' − 1)/' + F(G[2], 4) + ' + (' + F(F_[0], 4) + ' − 1)/(' + F(G[2], 4) + ' × ' + F(G[1], 4) + ') = ' + F(rev, 4), 'NF = ' + F(db(rev), 3) + ' dB. In the original order it was ' + F(db(fwd), 2) + ' dB: each stage’s added noise is divided by the gain ahead of it, so the order matters.');
    }
  } else if (id === 'bpskber') {
    var _T = pick([290, 500, 1000]),
      fb = pick([1200, 9600, 64000, 1e6]),
      gTarget = pick([4, 5, 6, 7, 8, 9, 10]);
    var N0 = k * _T;
    var S_ = fdb(gTarget) * N0 * fb;
    var sig = Number(S_.toPrecision(2)),
      Eb = sig / fb,
      _g8 = Eb / N0,
      pb = DG.berTheory('bpsk', _g8);
    P.meta = {
      T: _T,
      fb: fb,
      sig: sig,
      gTarget: gTarget
    };
    if (variant === 'energy') {
      P.text = 'A coherent BPSK receiver with a matched filter sees a signal power of ' + S(sig) + ' W at a bit rate of ' + (fb >= 1e6 ? F(fb / 1e6, 3) + ' Mbit/s' : fb >= 1e3 ? F(fb / 1e3, 3) + ' kbit/s' : fb + ' bit/s') + ', in white noise of density N_{0} = kT with T = ' + _T + ' K (k = 1.38 × 10⁻²³ J/K). Find the bit-error probability P_{b}. Type it as 1.2e-4 or 1.2 x 10^-4.';
      P.fields = [{
        id: 'p',
        label: 'Bit-error probability',
        ans: pb,
        kind: 'num',
        log: true,
        abs: 0.08
      }];
      P.steps = ['E_{b} = S/f_{b} = ' + S(sig) + ' / ' + fb + ' = ' + S(Eb) + ' J', 'N_{0} = kT = 1.38 × 10⁻²³ × ' + _T + ' = ' + S(N0) + ' W/Hz', 'E_{b}/N_{0} = ' + F(_g8, 3) + ' (' + F(db(_g8), 2) + ' dB)', 'P_{b} = Q(√(2E_{b}/N_{0})) = Q(' + F(Math.sqrt(2 * _g8), 3) + ') = ' + S(pb)];
    } else {
      var gd = pick([4, 5, 6, 7, 8, 9, 10, 11]),
        gg = fdb(gd),
        pbb = DG.berTheory('bpsk', gg);
      P.meta = {
        gd: gd
      };
      P.text = 'A coherent BPSK link has E_{b}/N_{0} = ' + gd + ' dB. What is the bit-error probability? Type it as 1.2e-4 or 1.2 x 10^-4.';
      P.fields = [{
        id: 'p',
        label: 'Bit-error probability',
        ans: pbb,
        kind: 'num',
        log: true,
        abs: 0.08
      }];
      P.steps = ['E_{b}/N_{0} = 10^(' + gd + '/10) = ' + F(gg, 3), 'P_{b} = Q(√(2 × ' + F(gg, 3) + ')) = Q(' + F(Math.sqrt(2 * gg), 3) + ') = ' + S(pbb)];
    }
  } else if (id === 'sqnr') {
    if (variant === 'sqnr') {
      var n = pick([8, 9, 10, 11, 12, 14, 16]),
        s = 6.02 * n + 1.76;
      P.meta = {
        n: n
      };
      P.text = 'A full-scale sine wave is digitised by a uniform ' + n + '-bit quantiser. What is the signal-to-quantisation-noise ratio, in dB?';
      P.fields = [{
        id: 's',
        label: 'SQNR',
        unit: 'dB',
        ans: s,
        kind: 'num',
        abs: 0.1
      }];
      P.steps = ['SQNR = 6.02n + 1.76 = 6.02 × ' + n + ' + 1.76 = ' + F(s, 2) + ' dB'];
    } else {
      var t = pick([40, 50, 55, 60, 66, 70, 72, 80, 90]),
        nr = (t - 1.76) / 6.02,
        _n11 = Math.ceil(nr);
      P.meta = {
        t: t
      };
      P.text = 'A full-scale sine wave must be digitised with a signal-to-quantisation-noise ratio of at least ' + t + ' dB by a uniform quantiser. What is the smallest whole number of bits n?';
      P.fields = [{
        id: 'n',
        label: 'Smallest n',
        unit: 'bits',
        ans: _n11,
        kind: 'num',
        abs: 0.01
      }];
      P.steps = ['6.02n + 1.76 ≥ ' + t + ', so n ≥ (' + t + ' − 1.76)/6.02 = ' + F(nr, 3), 'The smallest whole number is n = ' + _n11 + ' (' + F(6.02 * _n11 + 1.76, 2) + ' dB; with ' + (_n11 - 1) + ' bits only ' + F(6.02 * (_n11 - 1) + 1.76, 2) + ' dB).'];
    }
  } else if (id === 'friislink') {
    var f = pick([0.9, 1.8, 2.4, 5.8, 11, 12, 14, 20]),
      d = pick([1, 5, 10, 30, 50, 100, 400, 36000]),
      _Pt = pick([0.1, 1, 2, 10, 20, 100]),
      gt = pick([3, 10, 15, 20, 30, 40]),
      gr = pick([3, 10, 15, 20, 30, 40, 50]);
    P.meta = {
      f: f,
      d: d,
      Pt: _Pt,
      gt: gt,
      gr: gr
    };
    var lam = 3e8 / (f * 1e9),
      _pr = _Pt * fdb(gt) * fdb(gr) * Math.pow(lam / (4 * Math.PI * d * 1e3), 2),
      _dm2 = db(_pr / 1e-3);
    P.text = 'A free-space link has a transmit power of ' + _Pt + ' W, antenna gains of ' + gt + ' dBi (transmit) and ' + gr + ' dBi (receive), a carrier frequency of ' + f + ' GHz and a distance of ' + d + ' km. Taking c = 3 × 10⁸ m/s and no other losses, what is the received power, in dBm?';
    P.fields = [{
      id: 'p',
      label: 'Received power',
      unit: 'dBm',
      ans: _dm2,
      kind: 'num',
      abs: 0.15
    }];
    P.steps = ['λ = c/f = 3 × 10⁸ / (' + f + ' × 10⁹) = ' + F(lam, 4) + ' m', 'Free-space factor (λ/4πd)² = (' + F(lam, 4) + ' / (4π × ' + d * 1000 + '))² = ' + S(Math.pow(lam / (4 * Math.PI * d * 1e3), 2)), 'In dB: P_{t} = ' + F(db(_Pt * 1000), 2) + ' dBm; + G_{t} + G_{r} = +' + (gt + gr) + ' dB; path loss = ' + F(-db(Math.pow(lam / (4 * Math.PI * d * 1e3), 2)), 2) + ' dB', 'P_{r} = ' + F(db(_Pt * 1000), 2) + ' + ' + (gt + gr) + ' − ' + F(-db(Math.pow(lam / (4 * Math.PI * d * 1e3), 2)), 2) + ' = ' + F(_dm2, 2) + ' dBm'];
  } else if (id === 'vswr') {
    if (variant === 'g2s') {
      var _g9 = pick([0.05, 0.1, 0.2, 0.25, 1 / 3, 0.4, 0.5, 0.6, 0.75, 0.8]),
        _s2 = (1 + _g9) / (1 - _g9);
      P.meta = {
        g: _g9
      };
      P.text = 'A line has a load reflection coefficient of magnitude |Γ| = ' + F(_g9, 3) + '. What is the VSWR?';
      P.fields = [{
        id: 's',
        label: 'VSWR',
        ans: _s2,
        kind: 'num',
        rel: 0.01
      }];
      P.steps = ['VSWR = (1 + |Γ|)/(1 − |Γ|) = (1 + ' + F(_g9, 3) + ')/(1 − ' + F(_g9, 3) + ') = ' + F(_s2, 3)];
    } else if (variant === 's2g') {
      var _s3 = pick([1.2, 1.5, 2, 2.5, 3, 4, 5, 10]),
        _g10 = (_s3 - 1) / (_s3 + 1);
      P.meta = {
        s: _s3
      };
      P.text = 'A VSWR meter reads ' + _s3 + ':1 on a line. What is the magnitude of the load reflection coefficient |Γ|? (Answer to 3 decimals.)';
      P.fields = [{
        id: 'g',
        label: 'Magnitude |Γ|',
        ans: _g10,
        kind: 'num',
        abs: 0.004
      }];
      P.steps = ['VSWR = (1 + |Γ|)/(1 − |Γ|), so |Γ| = (VSWR − 1)/(VSWR + 1)', '|Γ| = (' + _s3 + ' − 1)/(' + _s3 + ' + 1) = ' + F(_g10, 4)];
    } else {
      var _s4 = pick([1.2, 1.5, 2, 2.5, 3, 4, 5, 10]),
        _g11 = (_s4 - 1) / (_s4 + 1),
        rl = -20 * Math.log10(_g11);
      P.meta = {
        s: _s4
      };
      P.text = 'A VSWR meter reads ' + _s4 + ':1 on a line. What is the return loss, in dB? (Return loss = −20·log₁₀|Γ|, a positive number.)';
      P.fields = [{
        id: 'r',
        label: 'Return loss',
        unit: 'dB',
        ans: rl,
        kind: 'num',
        abs: 0.1
      }];
      P.steps = ['|Γ| = (VSWR − 1)/(VSWR + 1) = (' + _s4 + ' − 1)/(' + _s4 + ' + 1) = ' + F(_g11, 4), 'RL = −20·log₁₀(' + F(_g11, 4) + ') = ' + F(rl, 2) + ' dB'];
    }
  } else if (id === 'ebn0') {
    var _fb2 = pick([9.6, 19.2, 64, 128, 256, 1024, 2048]),
      _B3 = pick([8, 16, 30, 100, 200, 500, 1000, 2000, 4000]);
    if (variant === 'cn') {
      var cn = pick([-3, 0, 2, 4, 6, 8, 10, 12, 14]),
        _e7 = cn + 10 * Math.log10(_B3 / _fb2);
      P.meta = {
        fb: _fb2,
        B: _B3,
        cn: cn
      };
      P.text = 'A digital link has a carrier-to-noise ratio C/N = ' + cn + ' dB in a noise bandwidth of ' + _B3 + ' kHz and a bit rate of ' + _fb2 + ' kbit/s. What is E_{b}/N_{0}, in dB?';
      P.fields = [{
        id: 'e',
        label: 'Eb/N0',
        unit: 'dB',
        ans: _e7,
        kind: 'num',
        abs: 0.1
      }];
      P.steps = ['E_{b}/N_{0} = (C/N)(B/f_{b}); in dB, E_{b}/N_{0} = C/N + 10·log₁₀(B/f_{b})', '10·log₁₀(' + _B3 + '/' + _fb2 + ') = ' + F(10 * Math.log10(_B3 / _fb2), 2) + ' dB', 'E_{b}/N_{0} = ' + cn + ' + (' + F(10 * Math.log10(_B3 / _fb2), 2) + ') = ' + F(_e7, 2) + ' dB'];
    } else {
      var c = pick([-130, -125, -120, -115, -110, -105]),
        n0 = pick([-174, -172, -170, -168]),
        fb2 = pick([1.2, 9.6, 64, 256, 2048]),
        _e8 = c - n0 - 10 * Math.log10(fb2 * 1e3);
      P.meta = {
        c: c,
        n0: n0,
        fb2: fb2
      };
      P.text = 'A receiver gets a carrier power C = ' + c + ' dBm in white noise of density N_{0} = ' + n0 + ' dBm/Hz. The bit rate is ' + fb2 + ' kbit/s. What is E_{b}/N_{0}, in dB?';
      P.fields = [{
        id: 'e',
        label: 'Eb/N0',
        unit: 'dB',
        ans: _e8,
        kind: 'num',
        abs: 0.1
      }];
      P.steps = ['E_{b} = C/f_{b} and N_{0} is given, so E_{b}/N_{0} = C/(N_{0} f_{b})', 'In dB: E_{b}/N_{0} = C − N_{0} − 10·log₁₀(f_{b})', '10·log₁₀(' + fb2 * 1000 + ') = ' + F(10 * Math.log10(fb2 * 1e3), 2) + ' dB', 'E_{b}/N_{0} = ' + c + ' − (' + n0 + ') − ' + F(10 * Math.log10(fb2 * 1e3), 2) + ' = ' + F(_e8, 2) + ' dB'];
    }
  }
  return P;
};
DVP.check = function (f, raw) {
  return DGP.check(f, raw);
};
DVP.show = function (f) {
  return DGP.show(f);
};
export var DV_TOP = [['order', 'Order the steps'], ['reasons', 'Match the reasons'], ['use', 'Use the result'], ['model', 'Read the derivation']];
export var dvPlain = function dvPlain(t) {
  return String(t).replace(/_\{([^}]*)\}/g, '$1').replace(/\^\{([^}]*)\}/g, '^$1');
};
export var dvSeed = function dvSeed() {
  return Math.floor(Math.random() * 2147483647) + 1;
};
