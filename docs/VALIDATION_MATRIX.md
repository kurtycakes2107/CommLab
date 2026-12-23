# Validation matrix

What is checked, against what, and how independent the check is. Status words: **independent** (expected values from other software or a hand derivation), **second route** (a separately written implementation in this project, which can share a wrong textbook formula), **internal** (the code compared with itself or with its previous behaviour), **none**.

| Model / area | Check | Against | Independence | Cases | Notes |
|---|---|---|---|---|---|
| Thermal noise kTB | `engine regression` R01, X04 | hand derivation; mpmath | independent | 7 | −133.975 dBm at 290 K, 10 kHz |
| Free-space loss | R02, X05 | hand; mpmath | independent | 8 | 100.052 dB at 2.4 GHz, 1 km |
| Two-ray, log-distance | X07 | mpmath | independent | 5 | arithmetic of the formulas; no field data |
| Shannon capacity and limits | R03, X06 | hand; mpmath | independent | 6 | |
| Receiver cascade, passive stages, 20 K and 77 K feeders | X08, G01, G02 | stage-by-stage noise-power computation in mpmath (not the Friis formula) | independent | 8 | G01/G02 run the production `linkMath` |
| Reflection, VSWR, RL, ML, line transform (lossless, lossy) | R07–R09, R15, X09, B01, B02, P01 | hand; scikit-rf 2.3.0 | independent | 9 loads + limits | 50 Ω and 75 Ω; open to reactive loads |
| Quarter-wave transformer | R09 | hand | independent | 1 | |
| Superheterodyne plan | R06, X12 | hand; root solving | independent | 8 | includes a negative image and an impossible low-side LO |
| AM power, Carson, PCM | R04, R05, R13, B06 | hand | independent | 4 | |
| BPSK/QPSK error probability, Q, erfc | R11, R12, X01–X03 | hand; mpmath 50 digits | independent | 36 values | erfc to 10⁻¹² relative over x = −1.5…26 |
| Q inverse; BER of BPSK, QPSK, coherent FSK, DPSK, non-coherent FSK, 8/16-PSK, 4/16/64-QAM | `reference-cases.test.js` | mpmath 50 digits; 300-step bisection for Q inverse | independent for the arithmetic; the formulas are textbook closed forms | 156 + 12 values | tolerance 10⁻¹² relative; the M-ary formulas are approximations, see the next row |
| M-PSK and M-QAM approximation against exact symbol error rate over k | `reference-cases.test.js` | mpmath: Craig integral (M-PSK), exact square-QAM SER | independent | 32 values | PSK within 0.3 %; 16-QAM 16 % high at 0 dB Eb/N0, 1 % at 8 dB; 64-QAM 35 % high at 0 dB, 1.5 % at 12 dB. Compared with SER/k, not with a bit-level simulation |
| IF filter response and image rejection of one tuned circuit | `reference-cases.test.js` | scipy `butter` + `freqs`; numpy parallel RLC impedance | independent | 28 + 6 | the Butterworth shape is a model of a filter, not a measured one |
| BER upper bound | X11 | scipy `beta.ppf` | independent | 7 | zero errors never means BER = 0 |
| FFT, windows, tone amplitude, one-sided scaling | R14, X10, vitest | numpy `fft`, scipy `windows` | independent | 6 windows | amplitude exact on-bin; flat-top, Kaiser leakage documented |
| Constants and conversions | R16, vitest edge cases | definitions; published CODATA digits (recalled) | independent for the exact ones; CODATA 2022 digits **not downloaded** | | see `src/engine/constants.js` |
| 95 formula calculators | Answer Checker (module 16) | second route | second route | 112,505 comparisons (35.1.0) | shares textbook formulas with the first route |
| Unit selectors on the calculators | `tests/calc-units.test.js`, `tests/engine/quantity.test.js` | SI and international definitions written out again in the tests | independent for the factors | 560 input and unit combinations; every unit of the table | checks that the conversion is right, not that the unit written beside each input is the one its formula really uses (that rests on the Answer Checker's second route) |
| Bench: AM clipped power, rain P.838-3, constants | `tests/physics.test.js` | scipy/numpy, ITU coefficient fit | independent | 24 tests | 35.1.0 and physics audit |
| Bench receiver, FM, link budget (old form) | `tests/physics.test.js` | textbook closed forms written again in the test | second route | | the receiver relations and BER theory now come from the engine (rows above); these tests still pass unchanged |
| Link Lab production function | G01/G02 | mpmath cascade | independent | 14 values | new |
| Radar, telephony, satellite, HF, VHF, EMC, arrays, DVB-T2 | `tests/physics.test.js` | closed forms; mpmath (Erlang) | second route / independent for Erlang | | |
| Smith Chart Lab (`SM`): single-stub solver, slotted line, quarter-wave positions | `tests/smith-chart.test.js` | a scan of the line written in the test (only the engine's rotation, itself compared with scikit-rf, and plain arithmetic) | independent | 36 loads × 2 stub types; 24 slotted-line cases; 12 loads | P1-4 |
| Smith Chart Lab (`SM`) | `tests/physics.test.js` (Γ, VSWR); engine rows above; `consolidation.test.js` | scikit-rf for the engine functions it calls | independent for Γ, VSWR, RL, ML, rotation, λ/4; closed forms for the rest | 9 loads + 3,927 old outputs | single-stub solver, load-from-minimum, slotted line and chart geometry not independently verified |
| Digital Communications Lab (17) | Q and BER through the engine rows above; `consolidation.test.js` | mpmath | independent for Q and BER | | the rest (eye, ISI, line codes, PCM, coding, Monte Carlo) is not audited; Monte Carlo has no confidence intervals |
| Digital Communications Lab (17): raised cosine, eye opening, μ-law, SQNR, T1 frame, line codes, Hamming (7,4) | `tests/digital-lab.test.js` | textbook definitions and properties written in the test (Nyquist criterion, 6.02n + 1.76 dB, 24 × 8 + 1 bits, round trips, 112 single errors, 21p²) | independent | 13 tests | P1-4; not covered: the closed-form line-code spectra, the 1,024-pattern ISI error rate, the Monte Carlo (no confidence interval)
| Oscilloscope and spectrum display (3) | `tests/physics.test.js` (AM sidebands and power, FM Bessel lines, Carson, constellation energy) | scipy Bessel; closed forms | independent for the formulas they share with the displays | | the drawn waveform, time compression, display resolution (span/160) and the random noise floor are not compared with anything; see `docs/KNOWN_LIMITATIONS.md` |
| Engineering Lab (9), Specialty (10 and 11): 20 simulators | partly (above) | | independent for rain, free-space loss, slant range, Erlang, Albersheim and radar closure, secant-law MUF, VHF horizon, ICNIRP levels, array directivity; none for the other 9 | | per-simulator table in `docs/MODEL_REGISTRY.md`; each panel states its own coverage; `tests/engine/registry-simulators.test.js` pins the nine with none |
| Rendering of the app | e2e (34 checks), axe on 20 routes and on every opened Model information panel at 320 px, v34 equivalence | the original v34 behaviour | behavioural | | additions are exempt from equivalence (`data-added`) and covered by e2e |
| Categories not implemented | internal consistency (engine), statistical simulation, instructor review | | — | 0 | shown as NOT IMPLEMENTED in the app |
