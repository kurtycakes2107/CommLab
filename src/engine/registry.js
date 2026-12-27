// Model registry: what each engineering model is, what it assumes and where it stops. Read by the Model Information panel
// (src/ui/model-info.js) and by tests/engine/registry.test.js, which fails if an entry is incomplete or names a test that does not exist.
//
// Rules for entries (docs/MODEL_REGISTRY.md has the same table in prose):
//   * `references` lists real publications by author/title/publisher or organisation/number only. No page numbers, editions or
//     section numbers are given, because they were not checked against the books in this repository's history.
//   * `validation` names the tests that cover the model and says against what they compare. `independent` is true only when the
//     expected values come from a different implementation (mpmath, scipy, numpy, scikit-rf) or from a hand derivation, never
//     from this code.
//   * `lastVerified` is the date the listed tests last passed in the session that edited the entry.
//   * Nothing here claims standards compliance, accreditation or review by an instructor.

import { MODELS_SIMULATORS } from './registry-simulators.js';

export const ENGINE_VERSION = '1.4.0';
export const LAST_VERIFIED = '2026-12-27';

export const CLASSES = Object.freeze({
  analytical: 'Analytical',
  numerical: 'Numerical',
  statistical: 'Statistical',
  empirical: 'Empirical',
  illustrative: 'Illustrative',
  timeScaled: 'Time-scaled visualization',
  simplified: 'Simplified educational approximation',
  imported: 'Imported measurement data',
});

const E = (m) => Object.freeze(m);

// Engine models (functions of numbers) first, then the simulator screens (src/engine/registry-simulators.js).
const ENGINE_MODELS = [
  E({
    id: 'noise-cascade', name: 'Thermal noise and receiver cascade', version: '1.0.0', cls: 'analytical', module: 'src/engine/noise.js',
    summary: 'Available thermal noise, noise factor, equivalent noise temperature, Friis cascade, input and output SNR at any source temperature.',
    equations: ['N = k·T·B', 'F = 10^(NF/10),   T_e = T₀(F − 1),   T_sys = T_source + T_e', 'F = F₁ + (F₂−1)/G₁ + (F₃−1)/(G₁G₂) + …', 'SNR_out = P_s / [k·B·(T_source + T_e)]', 'passive stage, loss L, physical temperature T_p:  G = 1/L,  T_e = T_p(L − 1),  F = 1 + (T_p/T₀)(L − 1)', 'SNR_in − SNR_out = 10·log₁₀(1 + T_e/T_source)   (equals NF only when T_source = T₀)'],
    variables: [['k', 'J/K', 'Boltzmann constant, 1.380649×10⁻²³ (exact)'], ['T', 'K', 'temperature, > 0'], ['B', 'Hz', 'noise bandwidth, > 0'], ['NF', 'dB', 'noise figure, ≥ 0, defined with the source at T₀ = 290 K'], ['G', '–', 'linear available gain'], ['P_s', 'W', 'signal power at the reference plane (antenna terminals)']],
    units: 'inputs: K, Hz, dB, W, dBm; outputs: W, dBm, dB, K',
    assumptions: ['Linear, time-invariant stages and white (thermal) noise', 'Matched, available-power bookkeeping at every interface', 'Gain and noise figure constant over B', 'Stage noises independent', 'Mixer noise figure entered as the single-sideband figure that applies to the wanted band'],
    validity: 'T > 0 K, B > 0 Hz, NF ≥ 0 dB, passive loss ≥ 0 dB, physical temperature ≥ 0 K. Invalid values raise a named error; nothing is clamped.',
    numerics: 'Closed form in double precision; the cascade is summed in the order F₁ + (F₂−1)/G₁ + …; no iteration.',
    approximations: ['The noise-factor and noise-temperature forms are algebraically identical; the NF-subtraction shortcut is reported separately as an approximation that only holds at T_source = T₀.'],
    limitations: ['No compression, intermodulation, phase noise or image-band noise folding', 'A feeder in the Link Lab defaults to 290 K; set its physical temperature to model a cooled feeder', 'Antenna noise temperature of sky, ground and atmosphere is not computed: the source temperature is an input'],
    references: ['H. T. Friis, "Noise figures of radio receivers", Proceedings of the IRE, 1944', 'D. M. Pozar, Microwave Engineering (Wiley)', 'Wayne Tomasi, Electronic Communications Systems (Pearson)'],
    validation: { independent: true, tests: ['tests/engine/regression.test.js: TEST 1, 10, 17', 'tests/engine/reference-cases.test.js: receiver cascade vs a stage-by-stage noise-power computation (mpmath), 6 cases incl. 20 K source and a 77 K feeder'], note: 'Reference route propagates noise power with thermal-equilibrium bookkeeping and does not use the Friis formula.' },
  }),
  E({
    id: 'path-free-space', name: 'Free-space path loss', version: '1.0.0', cls: 'analytical', module: 'src/engine/propagation.js',
    summary: 'Friis free-space loss between isotropic antennas, with warnings where the idealisation does not describe a real path.',
    equations: ['L_fs = 20·log₁₀(4π·d·f / c)  [dB]', 'P_r = P_t + G_t + G_r − L_fs − other losses   [dBm]'],
    variables: [['f', 'Hz', 'frequency, > 0'], ['d', 'm', 'distance, > 0'], ['c', 'm/s', 'speed of light, 299 792 458 (exact)']],
    units: 'inputs: Hz, m, dBm, dBi; outputs: dB, dBm',
    assumptions: ['Isotropic antennas, far field, unobstructed line of sight', 'No ground, terrain, Earth curvature, atmosphere or fading', 'Deterministic: one number, not a statistic'],
    validity: 'Far field (d beyond a few wavelengths and beyond 2D²/λ of the antennas). The function warns for: d under one wavelength, d inside the far-field distance when an aperture is given, and f below 30 MHz with d over 10 km (ground-wave or sky-wave regime).',
    numerics: 'Closed form.',
    approximations: [],
    limitations: ['It is not a coverage prediction. The Link Lab default (1.010 MHz, 800 km) is an ideal free-space number: a real medium-wave broadcast path is ground wave in daytime and sky wave at night, with very different loss', 'Polarisation mismatch, atmospheric gases and rain are not included unless entered as extra losses'],
    references: ['ITU-R Recommendation P.525, Calculation of free-space attenuation', 'T. S. Rappaport, Wireless Communications: Principles and Practice (Prentice Hall)'],
    validation: { independent: true, tests: ['tests/engine/regression.test.js: TEST 2', 'tests/engine/reference-cases.test.js: 7 frequency/distance pairs vs mpmath', 'tests/engine/edge-cases.test.js: applicability warnings'], note: '' },
  }),
  E({
    id: 'path-log-distance', name: 'Log-distance and two-ray path loss', version: '1.0.0', cls: 'empirical', module: 'src/engine/propagation.js',
    summary: 'Median path loss with an environment exponent, and the plane-earth two-ray asymptote beyond its crossover distance.',
    equations: ['PL(d) = PL(d₀) + 10·n·log₁₀(d/d₀) + margin', 'two-ray:  PL = 40·log₁₀(d) − 20·log₁₀(h_t·h_r)   for d > 4π·h_t·h_r/λ'],
    variables: [['n', '–', 'path-loss exponent (an input, fitted to an environment)'], ['d₀', 'm', 'reference distance'], ['h_t, h_r', 'm', 'antenna heights']],
    units: 'inputs: Hz, m, dB; outputs: dB',
    assumptions: ['Log-distance: n is a measured fit and varies with site; the result is a median, not a guarantee', 'Two-ray: flat perfectly reflecting ground, d much larger than antenna heights, antenna gains excluded'],
    validity: 'Warns if d < d₀, if n is outside 1.5 to 6, if d is below the two-ray crossover, or if d is not much larger than the antenna heights.',
    numerics: 'Closed form.', approximations: ['Two-ray is the large-distance asymptote of the two-ray interference pattern, not the pattern itself'],
    limitations: ['No shadowing statistics beyond a fixed margin you enter', 'No frequency dependence of n or of ground reflection', 'Indoor presets are exponent choices, not a standardised indoor model'],
    references: ['T. S. Rappaport, Wireless Communications: Principles and Practice (Prentice Hall)'],
    validation: { independent: true, tests: ['tests/engine/reference-cases.test.js: two-ray and log-distance vs mpmath', 'tests/engine/edge-cases.test.js: applicability warnings'], note: 'Checks the arithmetic of the formulas. Whether n = 3 describes any particular building is not something these tests can say.' },
  }),
  E({
    id: 'capacity', name: 'Shannon–Hartley channel capacity', version: '1.0.0', cls: 'analytical', module: 'src/engine/capacity.js',
    summary: 'Capacity of an AWGN channel, with the sweep mode stated: fixed received power (noise grows with B) or fixed SNR.',
    equations: ['C = B·log₂(1 + S/N),   N = N₀·B', 'fixed power:  C(B → ∞) = S/(N₀·ln 2) ≈ 1.4427·S/N₀', 'SNR needed for rate R:  2^(R/B) − 1', 'Eb/N₀ at capacity = (2^η − 1)/η → ln 2 (−1.59 dB) as η → 0'],
    variables: [['B', 'Hz', 'bandwidth'], ['S', 'W', 'received signal power'], ['N₀', 'W/Hz', 'one-sided noise density k·T_sys'], ['η', 'bit/s/Hz', 'spectral efficiency R/B']],
    units: 'inputs: Hz, W, W/Hz; outputs: bit/s',
    assumptions: ['Additive white Gaussian noise, flat over B', 'Ideal coding of unbounded length', 'Fixed-power sweep keeps S and N₀ constant; fixed-SNR sweep scales S with B'],
    validity: 'B > 0, S > 0, N₀ > 0; SNR ≥ 0.', numerics: 'Closed form.', approximations: [],
    limitations: ['A theoretical upper limit, not equipment throughput or an achievable data rate', 'No modulation, coding gap, fading, interference or non-Gaussian noise'],
    references: ['C. E. Shannon, "A Mathematical Theory of Communication", Bell System Technical Journal, 1948'],
    validation: { independent: true, tests: ['tests/engine/regression.test.js: TEST 3', 'tests/engine/reference-cases.test.js: 4 cases vs mpmath incl. the −10 dB case', 'tests/engine/edge-cases.test.js: wideband limit and sweep monotonicity'], note: '' },
  }),
  E({
    id: 'rf-reflection', name: 'Reflection coefficient, VSWR and transmission-line input impedance', version: '1.1.0', cls: 'analytical', module: 'src/engine/rf.js',
    summary: 'Γ, VSWR, return loss, mismatch loss, line input impedance (lossless or with attenuation), quarter-wave transformer, with open, short and matched limits returned as limits.',
    equations: ['Γ = (Z_L − Z₀)/(Z_L + Z₀)', 'VSWR = (1 + |Γ|)/(1 − |Γ|),  RL = −20·log₁₀|Γ|,  ML = −10·log₁₀(1 − |Γ|²)', 'Γ(d) = Γ_L·e^(−2γd),  γ = α + jβ,  Z_in = Z₀(1 + Γ(d))/(1 − Γ(d))', 'Z_T = √(Z₀·R_L)'],
    variables: [['Z_L', 'Ω', 'load impedance, Re ≥ 0; open circuit = {re: Infinity}'], ['Z₀', 'Ω', 'real, positive characteristic impedance'], ['d', 'λ', 'distance from the load toward the generator, in guided wavelengths'], ['α', 'Np/λ', 'attenuation per wavelength']],
    units: 'inputs: Ω, wavelengths, Np/wavelength; outputs: complex Γ, Ω, dB, ratio',
    assumptions: ['e^(+jωt) convention; moving toward the generator turns Γ clockwise', 'Uniform line, constant Z₀ and γ', 'Real Z₀ only; passive load unless allowActive is set'],
    validity: 'Z₀ > 0, Re(Z_L) ≥ 0. Open/short/reactive loads give |Γ| = 1: VSWR = ∞, ML = ∞, RL = 0 dB. A matched load gives RL = ∞, ML = 0 dB and no defined phase. 1 − Γ below 10⁻¹² is reported as an open circuit.',
    numerics: 'Reflection-coefficient form throughout, so tan(βl) = ∞ at a quarter wave needs no special case. Complex arithmetic on {re, im}.',
    approximations: [], limitations: ['No frequency dependence of the line parameters in this module', 'No complex Z₀ (lossy-line characteristic impedance is taken as real)', 'The Smith Chart Lab (module 15) calls this module for Γ, Z, VSWR, return and mismatch loss, rotation along a line, the quarter-wave transformer and the first voltage maximum, and keeps only its limit policy (open circuit within 1e-12, infinite VSWR within 1e-12 of |Γ| = 1). Its single-stub solver, load-from-minimum construction and chart geometry are not in the engine and have no independent reference yet'],
    references: ['D. M. Pozar, Microwave Engineering (Wiley)'],
    validation: { independent: true, tests: ['tests/engine/regression.test.js: TEST 7, 8, 9, 15', 'tests/engine/reference-cases.test.js: 9 line cases vs scikit-rf (lossless, lossy, open to reactive loads, 50 and 75 Ω)', 'tests/engine/edge-cases.test.js: open, short, reactive, λ/4 and λ/2 behaviour; scalar return and mismatch loss; rotation along a line', 'tests/engine/consolidation.test.js: the Smith chart returns what its own copy returned before it called this module'], note: '' },
  }),
  E({
    id: 'superhet', name: 'Superheterodyne frequency plan, image rejection and IF filter response', version: '1.1.0', cls: 'analytical', module: 'src/engine/analog.js',
    summary: 'Local-oscillator frequency, image frequency (also for a mistuned oscillator), image rejection of one tuned circuit, and the attenuation of an idealised maximally flat IF filter.',
    equations: ['f_IF = |f_LO − f_RF|', 'high side: f_LO = f_RF + f_IF, f_image = f_RF + 2f_IF;   low side: f_LO = f_RF − f_IF, f_image = f_RF − 2f_IF', 'f_image = 2f_LO − f_RF',  'IRR = 20·log₁₀√(1 + Q²ρ²),   ρ = f_im/f_s − f_s/f_im', 'IF filter, order n, 3 dB bandwidth B: A = 10·log₁₀(1 + (2Δ/B)^(2n))'],
    variables: [['f_RF, f_IF, f_LO', 'any one unit', 'frequencies'], ['Q', '–', 'loaded Q of one preselector tuned circuit'], ['Δ, B', 'any one unit', 'offset from the IF centre; full 3 dB bandwidth of the IF filter'], ['n', '–', 'filter order (the Bench uses 3)']],
    units: 'any one consistent frequency unit', assumptions: ['Single-resonator preselector response (assumed, not measured)', 'Ideal mixer: only the difference product is used', 'The IF filter is an idealised Butterworth shape; real crystal and ceramic filters have ripple and steeper skirts'],
    validity: 'Low-side injection needs f_RF > f_IF; an image at or below 0 Hz does not exist and is reported as such.', numerics: 'Closed form.', approximations: ['The image-rejection expression models a single tuned circuit', 'The IF filter response is a model of the filter shape, not a measurement of one'],
    limitations: ['No spurious responses (harmonic mixing, half-IF), no LO phase noise, no front-end overload', 'The Bench receiver (module 2, rxMath) calls this module for IF, image frequency, image rejection and the IF filter response. The Bench worked solutions, the Formula Library and the Answer Checker still carry their own arithmetic (see docs/IMPLEMENTATION_STATUS.md)'],
    references: ['Wayne Tomasi, Electronic Communications Systems (Pearson)', 'L. E. Frenzel, Principles of Electronic Communication Systems (McGraw-Hill)'],
    validation: { independent: true, tests: ['tests/engine/regression.test.js: TEST 6', 'tests/engine/reference-cases.test.js: 7 plans from a root-finding reference incl. the nonexistent image; image rejection vs a parallel RLC circuit solved with complex impedances (numpy); IF filter vs scipy.signal.butter', 'tests/engine/edge-cases.test.js: 3 dB point, symmetry, orders, refusals', 'tests/engine/consolidation.test.js: the Bench receiver returns what its own copy returned before it called this module'], note: '' },
  }),
  E({
    id: 'analog-am-fm-pcm', name: 'AM power, FM Carson bandwidth, PCM and sampling', version: '1.0.0', cls: 'analytical', module: 'src/engine/analog.js',
    summary: 'Single-tone AM power split, FM modulation index and Carson bandwidth, PCM bit rate, SQNR, alias frequency.',
    equations: ['P_t = P_c(1 + m²/2),  P_sb = P_c·m²/2,  η = m²/(2 + m²)   (m ≤ 1)', 'β = Δf/f_m,   B ≈ 2(Δf + f_m)', 'R = f_s·N·channels,   SQNR = 6.02N + 1.76 dB (full-scale sine)'],
    variables: [['m', '–', 'modulation index'], ['Δf', 'Hz', 'peak frequency deviation'], ['f_m', 'Hz', 'message frequency'], ['N', 'bit', 'bits per sample']],
    units: 'W, Hz, bit/s, dB', assumptions: ['AM: single-tone, m ≤ 1, ideal envelope', 'Carson: a rule of thumb for the bandwidth holding most of the power, not an exact bandwidth', 'SQNR: uniform quantiser, full-scale sine, no overload'],
    validity: 'm in [0, 1]; m > 1 raises an error (the Bench computes the clipped-envelope case numerically).', numerics: 'Closed form.', approximations: ['Carson bandwidth is an approximation'],
    limitations: ['No multitone messages, no pre-emphasis or noise threshold of FM'], references: ['S. Haykin, Communication Systems (Wiley)', 'B. P. Lathi, Modern Digital and Analog Communication Systems (Oxford University Press)'],
    validation: { independent: true, tests: ['tests/engine/regression.test.js: TEST 4, 5, 13', 'tests/engine/edge-cases.test.js: overmodulation, aliasing, SQNR'], note: 'Expected values are hand derivations.' },
  }),
  E({
    id: 'digital-ber', name: 'Bit error probability in AWGN (binary schemes exact, M-PSK and M-QAM approximate) and BER confidence bounds', version: '1.2.0', cls: 'analytical', module: 'src/engine/digital.js',
    summary: 'Q function and its inverse; bit error probability in AWGN for BPSK, QPSK, coherent and non-coherent binary FSK and DPSK (exact) and for M-PSK and square M-QAM (nearest-neighbour approximation, Gray mapping); QPSK symbol error; an exact upper confidence limit on BER from an error count.',
    equations: ['BER = Q(√(2·E_b/N₀)),   Q(x) = ½·erfc(x/√2)', 'coherent FSK: Q(√(E_b/N₀));  DPSK: ½e^(−E_b/N₀);  non-coherent FSK: ½e^(−E_b/2N₀)', 'M-PSK (k = log₂M ≥ 2): (2/k)·Q(√(2k·E_b/N₀)·sin(π/M))   approximation', 'square M-QAM: (4/k)(1 − 1/√M)·Q(√(3k·E_b/((M−1)·N₀)))   approximation', 'SER(QPSK) = 2Q − Q²', 'upper limit after k errors in n bits: Clopper–Pearson; k = 0: 1 − (1 − conf)^(1/n)'],
    variables: [['E_b/N₀', 'dB (berBpsk) or linear (berAwgn)', 'bit energy to noise density'], ['M', '–', 'constellation size, a power of two ≥ 4 (PSK) or 4, 16, 64, … (QAM)'], ['k, n', '–', 'error count, bit count']], units: 'berBpsk: dB in; berAwgn: linear ratio in; probability out',
    assumptions: ['Coherent detection, perfect synchronisation and channel knowledge, AWGN, Gray mapping, equiprobable bits'], validity: 'any real Eb/N0; erfc accurate to about 10⁻¹⁵ relative for x ≤ 26.6, 0 beyond (true value below 10⁻³⁰⁰)', numerics: 'erfc: positive-term series below x = 2 and a continued fraction above; the upper confidence limit is a Beta quantile by bisection on the incomplete beta function (special.js).', approximations: ['M-PSK and M-QAM keep only the nearest-neighbour term (the symbol error rate over k). Against the exact symbol error rate over k (50-digit reference): 8- and 16-PSK within 0.3 % from 0 dB; 16-QAM 16 % high at 0 dB and 1 % at 8 dB; 64-QAM 35 % high at 0 dB and 1.5 % at 12 dB. The value can exceed 1/2 at very low SNR and is returned as computed'],
    limitations: ['M-ary results are compared with the symbol error rate over k, which is itself the usual approximation of BER with Gray mapping, not with a bit-level simulation or the exact Gray BER', 'No fading, timing error, phase noise, coding or differential encoding of M-ary schemes'], references: ['J. G. Proakis, Digital Communications (McGraw-Hill)'],
    validation: { independent: true, tests: ['tests/engine/regression.test.js: TEST 11, 12', 'tests/engine/reference-cases.test.js: erfc, Q, Q inverse and BER of 13 scheme and size combinations vs mpmath (50 digits); M-ary approximations against exact PSK (Craig integral) and QAM symbol error rates; upper bounds vs scipy.stats.beta', 'tests/engine/edge-cases.test.js: closed forms, limits, refusals', 'tests/engine/consolidation.test.js: the Bench and the Digital Lab return what their own copies returned before they called this module'], note: 'The formulas of the binary schemes are textbook closed forms, so the 50-digit comparison checks the arithmetic and erfc accuracy; the exact-symbol-error comparison is what tests the M-ary approximations.' },
  }),
  E({
    id: 'statistics-monte-carlo', name: 'Seeded Monte Carlo bit-error estimator, exact and approximate confidence intervals, Student t', version: '1.0.0', cls: 'statistical', module: 'src/engine/statistics.js, src/engine/special.js',
    summary: 'A seeded generator (the same seed gives the same run), antipodal-signalling simulation in Gaussian noise that counts decision errors, the exact (Clopper–Pearson) and approximate (Wilson) two-sided intervals for the true error probability, Student t quantiles and intervals for a mean, and the number of bits needed for a target error count.',
    equations: ['simulation: b = ±1 with equal probability; y = b + σ·n, n ~ N(0, 1), σ² = 1/(2·E_b/N₀); an error when y·b < 0', 'Clopper–Pearson (k errors in n, confidence 1 − α): lower = Beta⁻¹(α/2; k, n − k + 1), upper = Beta⁻¹(1 − α/2; k + 1, n − k); k = 0: upper = 1 − (α/2)^(1/n)', 'Wilson: (p̂ + z²/2n ± z·√(p̂(1 − p̂)/n + z²/4n²)) / (1 + z²/n), z = Q⁻¹(α/2)', 'mean ± t(1 − α/2; n − 1)·s/√n', 'bits for N errors at error probability p: ⌈N/p⌉'],
    variables: [['E_b/N₀', 'linear ratio', 'bit energy to noise density'], ['k, n', '–', 'error count, number of bits simulated'], ['α', '–', '1 − confidence'], ['p̂', '–', 'k/n, the observed error fraction'], ['s, n', 'same as the values', 'sample standard deviation and size of a set of values']], units: 'probabilities and ratios are dimensionless; Eb/N0 is a linear ratio (not dB); counts are integers',
    assumptions: ['The simulated channel is real baseband antipodal signalling in additive white Gaussian noise with a sign decision and perfect synchronisation; this is also per-bit QPSK with Gray mapping', 'Each simulated bit is independent', 'The Student t interval assumes the values are independent and roughly normal'],
    validity: 'Eb/N0 > 0; at most 10⁸ bits per call; a 95 % interval says how often the PROCEDURE captures the true value over repeated experiments, not the probability that this interval does',
    numerics: 'mulberry32 generator (32-bit state, period 2³²) and Box–Muller normals, the same as the Digital Lab used before; intervals from Beta and Student t quantiles by bisection on the regularised incomplete beta function (Lentz continued fraction) with a log-beta that avoids cancelling large log-gamma terms (special.js). Against scipy and 50-digit mpmath: lower limits and zero errors to 1e-12 at every n tested up to 10¹²; upper limits to 1e-9 for n ≤ 10⁸ and to 2e-6 at 10¹⁰ to 10¹² bits; Student t quantiles to 1e-13; the incomplete beta function to 3e-12 for the parameters tested (up to 10⁵). It is not a cryptographic generator and a seed above 2³² − 1 is reduced to 32 bits (0 is treated as 1).',
    approximations: ['Wilson is an approximation: its actual coverage varies with n and p and can fall below the stated level; in the repeated-experiment test in this suite it missed more often than the exact interval', 'The upper limit for a few errors in more than about 10⁹ bits loses digits to 1 − x in double precision (about 10⁻⁶ relative at 10¹² bits)'],
    limitations: ['Only antipodal signalling in Gaussian noise is simulated: no filtering, timing error, phase noise, fading, coding or other constellations; the Digital Lab and the Bench use the formulas for those', 'A simulation cannot see an error rate much below 1/n: zero errors gives an upper limit of about 3/n at 95 %, not a BER of zero', 'The coverage and z-score cases test the generator and the intervals statistically; each passes or fails on fixed seeds, so a run is reproducible, but a test of a random procedure can only bound the chance that it misses a fault, not exclude it', 'The Monte Carlo capacity estimate of the MIMO simulator and the Rayleigh draws of the other simulators do not use this module and carry no confidence interval'],
    references: ['C. J. Clopper and E. S. Pearson, the exact binomial confidence interval (Biometrika, 1934)', 'E. B. Wilson, the score interval for a proportion (Journal of the American Statistical Association, 1927)', 'W. H. Press et al., Numerical Recipes (incomplete beta continued fraction)', 'J. G. Proakis, Digital Communications (McGraw-Hill)'],
    validation: { independent: true, tests: ['tests/engine/statistics.test.js: closed forms (Cauchy and 2-degree t quantiles, I_x(a,1) = x^a, zero-error limits), refusals, the Digital Lab against 61 recorded runs, many-seed z-score and coverage experiments, and checks that those experiments can fail', 'tests/engine/reference-cases.test.js: erfc, Q, BER and the one-sided bound against mpmath and scipy', 'tests/engine/selftest.test.js: the in-app suite, cases X13 to X16 (scipy and mpmath), S01 to S05 (seeded statistical), P02, I02 (binomial summation)'], note: 'Intervals, quantiles and the incomplete beta function are compared with scipy and mpmath. The generator and the simulation are tested statistically against Q(sqrt(2 Eb/N0)), which is itself compared with mpmath; that tests them as a random procedure, not as a physical receiver.' },
  }),
  E({
    id: 'ber-validation', name: 'BER validation workspace: coherent BPSK in AWGN, one-sided bounds, empty-block coverage, acquisition protocol', version: '1.0.0', cls: 'statistical', module: 'src/engine/ber-validation.js, src/engine/ber-records.js, src/engine/ber-protocol.js, src/engine/hash.js, src/tools/ber-validation-panel.js',
    summary: 'A fixed-length bit-level experiment for uncoded coherent BPSK in real AWGN with a constant phase offset: seeded blocks of N decisions, the error count of each block (zero-error blocks kept), one-sided upper bounds (Wald, Wilson, exact), coverage of those bounds computed exactly from the binomial distribution, the number of decisions needed to see an error (N_detect) or to bound a zero count below a target (N_min), exports of every block, and an importer and decision rule for a later baseband or SDR acquisition. Every number it produces is SIMULATED; nothing in it is a measurement.',
    equations: ['p = ½·erfc(√γ · cos φ),   γ = E_b/N₀ (linear)', 'σ² = 1/(2γ) per real dimension (E_b = 1); y = s·cos φ + n; decide +1 when y ≥ 0', 'P(K = 0) = (1 − p)^N,   N_detect = ⌈ln(1 − C)/ln(1 − p)⌉,   N_min = ⌈ln(1 − C)/ln(1 − t)⌉', 'upper bound at one-sided confidence C: Wald p̂ + z·√(p̂(1 − p̂)/N), Wilson (score), exact = Beta⁻¹(C; k + 1, N − k) (k = N gives 1), z = Φ⁻¹(C)', 'coverage of a bound = Σ over k of P(K = k)·[bound(k) ≥ p]', 'acquisition decision: PASS if the exact two-sided interval of the pooled count lies inside the acceptance zone, FAIL if disjoint from it, otherwise INCONCLUSIVE; gates can only turn either into INCONCLUSIVE'],
    variables: [['γ', '–', 'E_b/N₀ as a ratio (the screen takes dB)'], ['φ', 'degrees', 'constant carrier phase offset'], ['N', '–', 'decisions per block (fixed before the run)'], ['K, k', '–', 'errors counted in a block'], ['C', '–', 'one-sided confidence'], ['t', '–', 'target bound for a zero count'], ['α', '–', '1 − confidence of the acquisition decision']], units: 'Eb/N0 in dB on the screen and linear in the formulas; phase in degrees; probabilities and counts dimensionless',
    assumptions: ['Real baseband antipodal signalling, perfect timing, a known constant phase offset, independent Gaussian noise and independent decisions', 'N is fixed before the run; the intervals do not cover stopping when a count is reached', 'Blocks are independent and use independent seeded streams (xoshiro128** seeded by a SplitMix64 hash of the seed, the block number and the stream)', 'In an acquisition, the budget components of one quantity are independent and the budget does not contain timing, filtering or intersymbol interference'],
    validity: 'Up to 2×10⁷ decisions per run and 200 blocks on screen; a probability below about 10⁻¹⁷ cannot be simulated with the Box–Muller normals (largest deviate about 8.6σ) and the run says so; the exact coverage sum is limited to 2×10⁶ terms per call.',
    numerics: 'ln P(K = 0) and ln p are computed in logarithms so that probabilities near 0 or 1 keep their digits; exact bounds from the incomplete beta function (special.js) with a second route by tail summation; Wald and Wilson in closed form; coverage by a binomial probability series; SHA-256 of the exported counts in hash.js (checked against node:crypto in the tests).',
    approximations: ['The Wald bound is the textbook approximation and is expected to under-cover at small N·p; the screen shows the exact coverage so the failure is visible', 'The acceptance-zone quantiles of the acquisition decision come from 20,000 seeded draws of the budget components'],
    limitations: ['SIMULATED data only. No measurement has been made: no hardware, no instrument, no calibration, no human response exists in this project, and gate G5 of the validation plan is NOT_RUN', 'The chunked runner shares the main thread (it yields between chunks and can be cancelled); it is not a Web Worker', 'Correlated budget components are not supported; they must be merged into one component by the person who writes the manifest', 'Bursty errors can be detected only where there are at least about 100 errors per block; below that the decision carries the caveat that independence is assumed, and a manifest can require the check', 'The model is ideal coherent BPSK; filtering, ISI, timing error, fading and nonlinearity are outside it', 'The comparison with the independent reference is a numerical comparison with Python (SciPy, NumPy, mpmath) fixtures frozen before the production code was compared; it is not a comparison with a laboratory'],
    references: ['J. G. Proakis and M. Salehi, Digital Communications (McGraw-Hill)', 'C. J. Clopper and E. S. Pearson, the exact binomial confidence interval (Biometrika, 1934)', 'E. B. Wilson, the score interval for a proportion (Journal of the American Statistical Association, 1927)', 'L. D. Brown, T. T. Cai and A. DasGupta, interval estimation for a binomial proportion (Statistical Science, 2001)', 'JCGM 100:2008, Evaluation of measurement data: Guide to the expression of uncertainty in measurement'],
    validation: { independent: true, tests: ['tests/engine/ber-validation.test.js: the model, the bounds, coverage, N_detect and N_min, the seeded simulator, refusals', 'tests/engine/ber-reference-check.test.js: 231 values against the independent Python reference, compared in the page itself', 'tests/engine/ber-records.test.js: export, import, tamper detection, refusal of a record that is not SIMULATED', 'tests/engine/ber-protocol.test.js: manifest freeze, importer, uncertainty budget, decision rule with synthetic acquisitions of known construction', 'tests/engine/ber-schemas.test.js: the four JSON Schemas against real files and against broken copies', 'tests/engine/hash.test.js: SHA-256 against node:crypto'], note: 'The full comparison runner (validation/scripts/run_ber_validation.mjs), its negative controls and the 37 injected faults are described in docs/validation/VALIDATION_REPORT.md; the numbers there come from files committed under validation/results/ber/.' },
  }),
  E({
    id: 'dsp-spectrum', name: 'FFT, windows and calibrated one-sided spectrum', version: '1.0.0', cls: 'numerical', module: 'src/engine/dsp.js',
    summary: 'Radix-2 FFT, periodic Hann/Hamming/Blackman/flat-top/Kaiser/rectangular windows with coherent gain and ENBW, and amplitude-calibrated one-sided spectra.',
    equations: ['A_k = 2|X_k|/(N·CG),  CG = mean(w)', 'ENBW = N·Σw²/(Σw)²  [bins]', 'RMS(tone) = A/√2'],
    variables: [['x', 'input units', 'samples'], ['f_s', 'Hz', 'sample rate'], ['N', '–', 'FFT length, power of two']], units: 'amplitude in the units of the samples; frequency in Hz',
    assumptions: ['Periodic windows', 'Tone exactly on a bin for the exact amplitude reading; otherwise scalloping loss applies and is not corrected'], validity: 'N a power of two ≥ 2; real input.', numerics: 'Iterative in-place radix-2 with on-the-fly twiddles (adequate to 1e-12 on 64 points here; not benchmarked for long transforms).', approximations: [],
    limitations: ['Module 3 (Oscilloscope and Spectrum Analyzer) does not yet use this module; its own analyzer is unchanged and unaudited', 'No dBm calibration (needs a stated volts-per-sample scale and load)', 'Bin spacing f_s/N is not the resolution bandwidth'],
    references: ['F. J. Harris, "On the use of windows for harmonic analysis with the discrete Fourier transform", Proceedings of the IEEE, 1978', 'A. V. Oppenheim and R. W. Schafer, Discrete-Time Signal Processing (Pearson)'],
    validation: { independent: true, tests: ['tests/engine/regression.test.js: TEST 14 (6 windows)', 'tests/engine/reference-cases.test.js: windows vs scipy.signal.windows, FFT vs numpy.fft'], note: '' },
  }),
  E({
    id: 'constants-units', name: 'Constants and unit conversion', version: '1.1.0', cls: 'analytical', module: 'src/engine/constants.js, src/engine/quantity.js',
    summary: '2019-SI exact constants, CODATA 2022 derived vacuum constants, a textbook set (c = 3×10⁸ m/s), dimension-checked conversion (`convert`, and `Quantity` for a value with its unit) and decibel helpers.',
    equations: ['μ₀ = 2hα/(e²c),   ε₀ = 1/(μ₀c²),   Z₀ = μ₀c'], variables: [['α⁻¹', '–', '137.035999177 (CODATA 2022 recommended value)']], units: 'SI', assumptions: ['Constants set is chosen explicitly (precise or textbook); there is no global switch'],
    validity: 'Unit table: frequency, time, power, voltage, current, resistance, inductance, capacitance, length, angle, temperature, conductance, bit rate (b/s, kb/s, Mb/s, Gb/s and the longer spellings), symbol rate. Cross-dimension conversion throws. Temperatures are absolute (°C ↔ K with the 273.15 offset); a value below absolute zero is refused.', numerics: 'Multipliers in double precision, no rounding.', approximations: [],
    limitations: ['Only linear units are converted: decibel quantities (dB, dBm, dBi) are not in the table (use the dB helpers); a temperature DIFFERENCE must not be converted with the Celsius unit', 'The formula calculators (module 7) use `Quantity` for their unit selectors on inputs whose unit is in this table (143 of 229 inputs); their outputs are not converted, and a field left in its own unit is not validated', 'The CODATA 2022 digits were recalled and cross-checked by derivation, not downloaded from NIST in this session (see src/engine/constants.js); the Bench and the practice problems still choose their own constants (the course sets use c = 3×10⁸ on purpose)'], references: ['BIPM, The International System of Units (SI Brochure), the edition in force after the 2019 redefinition', 'NIST / CODATA recommended values of the fundamental physical constants'],
    validation: { independent: true, tests: ['tests/engine/edge-cases.test.js: constants, conversions, decibels', 'tests/engine/regression.test.js: TEST 16', 'tests/engine/quantity.test.js: every unit against SI definitions written out again, aliases, round trips, temperature, refusals', 'tests/calc-units.test.js: the calculators\' unit selectors, 560 input and unit combinations against hand conversion'], note: '' },
  }),
];

export const MODELS = [...ENGINE_MODELS, ...MODELS_SIMULATORS];

export const byId = (id) => MODELS.find((m) => m.id === id) || null;
