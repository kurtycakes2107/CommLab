# Validation report (engine 1.0.0 in sections 1-5; section 6 is engine 1.1.0, sections 7 and 8 engine 1.2.0, section 9 engine 1.3.0, section 10 engine 1.3.1, section 11 engine 1.3.2, section 12 engine 1.3.3, section 13 engine 1.3.4)

Every number below was produced by a command run on 2026-12-22 in the session that wrote this file, and can be reproduced with the command beside it. Nothing here is a statement about a physical measurement, a real device, a standards test house, or the deployed site. Results of the earlier (35.1.0) test suites are in `docs/VERIFICATION.md`.

## 1. Commands and results

| Command | Result |
|---|---|
| `npx vitest run` | 10 files, **104 tests passed** (46 before this work, plus 58 in `tests/engine/`) |
| `npx vitest run tests/engine` | 5 files, 58 tests: regression 17 (TEST 1–17), reference-cases 10, edge-cases 22, registry 3, selftest 6 |
| `node validation/scripts/run_engine_validation.mjs` | **38/38 cases passed, 0 failed, 0 skipped, 385 values compared**; writes `validation/results/engine-regression-latest.json` |
| `npm run build` | multi-file `dist/`, single file `dist-single/index.html` 2,199.18 kB (gzip 699.82 kB), offline copy 2.11 MB |
| `npm run test:e2e` | **27 of 27** checks passed (23 existing + 4 new: Link Lab path note and default numbers; 20 K source and 77 K feeder; Model information panels; the engine regression suite running in the page and exporting JSON) |
| `npm run test:equiv` | passed: 20 routes × 25 scripted steps identical across v34, the multi-file build and the single-file build, apart from the 9 masked changes and 1 tolerant route (unchanged list); additions are marked `data-added` and left out on the new side |

Equivalence history on this branch, in order: 1 pass (before the final class and text edits); 2 failures at module 19 (the report preview, a stale "No runs were added" snapshot; both runs on the unchanged-wait harness); harness wait lengthened from 0.5 s to 1.3 s per route for all three pages; then 2 passes in a row on the final source. Unmodified `main` passed 1 of 1 on the same machine with the old wait. The timing explanation (preview rebuilt on a timer) is supported by the code, by identical `localStorage` contents on every route in a logged run, and by the fix; it was not proven by a deliberate reproduction of the failure.

## 2. In-app and Node regression suite, by category

From `validation/results/engine-regression-latest.json` (also what module 16 shows and exports):

| Category | Cases | Values compared | Largest absolute error | Largest relative error (above the tolerance floor) |
|---|---|---|---|---|
| Analytical (hand-derived) | 16 | 81 | 1.62 (R03, a 3.46×10⁶ bit/s result; see note) | 2.0×10⁻⁵ (R02) |
| External (numpy, scipy, mpmath, scikit-rf) | 16 | 314 | 1.2×10⁻⁷ | 7.0×10⁻⁹ |
| Property (symmetry, monotonicity, round trips, seed reproducibility) | 3 | 50 | 2.8×10⁻¹⁴ | 2.9×10⁻¹⁵ |
| Boundary (matched, open, short, zero, ∞) | 6 | 24 | 2.8×10⁻¹⁴ | 2.8×10⁻¹⁶ |
| Regression (production `linkMath` against the reference) | 2 | 14 | 5.8×10⁻¹¹ | 5.0×10⁻¹⁶ |
| Internal consistency (two routes inside the engine) | 6 | 129 | 2.4×10⁻¹⁰ | 5.7×10⁻⁹ (I02, binomial sums with a log-gamma good to 1e-9) |
| Statistical simulation (seeded) | 5 | 14 | 3.07, a z-score against a limit of 4 (S02); the two coverage experiments report the excess of missed intervals over the nominal 50 in 1 000 (0 and 1; limit 23) | |
| Review (instructor) | 0 | 0 | NOT IMPLEMENTED (no review sign-off exists) | |

Note on the analytical row: its largest *absolute* error belongs to R03, Shannon capacity for 1 MHz at 10 dB, whose answer is 3.4594316 Mbit/s and whose expected value was written as 3,459,430 bit/s (six digits); the relative error is 4.7×10⁻⁷ against a tolerance of 10⁻⁶. R01, R02 and R12 are likewise compared with hand-derived values rounded to the digits in their titles (tolerances 5×10⁻⁴ dB, 5×10⁻³ dB, 10⁻⁴ relative), so their recorded errors are mostly rounding. Those tolerances are stated in the case definitions, not chosen after seeing the result.

Skipped cases are never counted as passed; the suite reports them separately and the in-page check requires zero.

## 3. Independent references

`validation/scripts/generate_reference_cases.py` was run with numpy 2.5.5, scipy 1.18.1, mpmath 1.4.1 and scikit-rf 2.3.0 (Python 3.13.18, run with `-I` in a throwaway virtual environment) and wrote `validation/reference_cases/engine-reference.json` (generated 2026-12-22 13:51:42 UTC). `validation/scripts/export_reference_js.mjs` copies it to `src/engine/reference-data.js`; a test fails if the two differ. The Python script never imports the JavaScript engine, and the JavaScript tests never recompute an expected value with the function under test.

What the references cover: erfc and Q (mpmath, 50 digits), BPSK/QPSK error probability, thermal noise, free-space loss, log-distance and two-ray, Shannon and its limits, six receiver cascades and the two Link Lab default cases (stage-by-stage noise power, not the Friis formula), nine reflection/line cases (scikit-rf), window coefficients and a tone spectrum (numpy/scipy), the Clopper–Pearson bound (scipy beta quantile), and superheterodyne plans.

## 4. Behaviour of the changed screens (browser, Chromium only)

* Link Lab default state: path note present; N = −133.98 dBm, NF = 4.81 dB, SNR in 47.4 dB, SNR out 42.6 dB at 290 K, agreeing with the reference to the printed digits. (The e2e check matches the printed text.)
* Source 20 K: the note states the "SNR in − NF" shortcut is 10.02 dB too optimistic and the true degradation is 14.83 dB.
* Feeder at 77 K, loss 1.5 dB: the note shows the added noise temperature and an effective noise figure between 0.3 and 1.5 dB, equal to the formula within the tolerance in the check.
* Model information: three panels, collapsed by default, containing class, equations, assumptions, validity range, known limitations, references and validation text.
* Module 16: the engine suite runs in the page, lists every case, labels the three unimplemented categories, and downloads a JSON record with 0 failed and 0 skipped.
* axe (WCAG 2 A/AA and best-practice rules) found no violation on any of the 20 routes after the additions.

## 5. What this report does not establish

* **Run on the final source:** the build, the full `vitest` suite (104), the e2e suite (27) and two equivalence runs were run after the last source edit (`selftest.js` wording and the `pr-2` class). Only documentation and the harness comment changed after them.
* **No real device, no other browser, no screen reader, no print or PDF output.** Visual quality of the new notes and panels was not inspected by a person; only their text and structure were tested.
* **No measurements.** Every "reference" is another piece of software or a hand derivation. No instrument, no field strength, no BER from hardware.
* **CODATA 2022 digits were not downloaded.** They were recalled and cross-checked by deriving μ₀, ε₀ and Z₀ from α⁻¹ and the exact SI constants; see `docs/KNOWN_LIMITATIONS.md`.
* **Coverage is partial:** the engine and the Link Lab chain are validated here. The oscilloscope/spectrum (module 3), Digital Communications Lab, Engineering and Specialty simulators and the Smith Chart Lab's own arithmetic are not part of this report; see `docs/VALIDATION_MATRIX.md`.
* **Data migration** is tested with script-driven and synthetic 35.1.0 data, not a real person's (`docs/DATA_MIGRATION.md`).
* **Performance** was not measured.

## 6. P1-2: the Smith chart, Bench receiver and BER, and Digital Lab now call the engine (engine 1.1.0)

Run on the final source of branch `upgrade/p1-2-engine-consolidation`, 2026-12-23.

| Command | Result |
|---|---|
| `npx vitest run` | 11 files, **138 tests passed** (104 before; 92 of them in `tests/engine/`, of which 22 are `consolidation.test.js`) |
| `node validation/scripts/run_engine_validation.mjs` | 38/38 cases, 385 values (unchanged: the in-app suite was not extended) |
| `npm run build` | multi-file `dist/`, single file 2,205.65 kB (gzip 701.89 kB) |
| `npm run test:e2e` | **31 of 31** |
| `npm run test:data` | 7 of 7 (the differential and downgrade checks need a 35.1.0 `dist/` and were not run) |
| `npm run test:equiv` | passed on the second run, with one new reasoned tolerance (below). First run failed on one pixel coordinate on module 17, 2.6×10⁻¹² px |
| `npm run perf` | ran; the counts it reports (elements, rAF callbacks, commits) are asserted by the e2e suite, which passed; times are reported only and were not compared with an earlier run |

**Old against new.** Before any change, 3,927 outputs of the app's own copies were recorded over dense grids (`tests/fixtures/legacy-formulas.json`, captured at `fa83a0e`, script `tests/engine/legacy-capture.mjs`). The new code against them:

| Function | Result |
|---|---|
| `SM.zToG`, `gToZ`, `alongG`, `zin`, `vswr`, `ml`, `qw` | identical to the last bit (every value) |
| `SM.rl` | identical; a |Γ| above 1 now gives NaN instead of a negative loss (1 case) |
| `SM.gammaFromSwr` | identical; VSWR below 1 now gives NaN (1 case; the slider starts at 1.05) |
| `SM.firstMin` | within 7.2×10⁻¹⁶ relative (now first maximum + ¼ λ, a different order of rounding) |
| `rxMath` | identical on valid input; LO ≤ 0 Hz or NaN now returns NaN with an `error` (28 values) |
| Bench `berTheory`, `units.js` erfc and Q | within 1.1×10⁻⁷ relative: the old 1.2×10⁻⁷ fit against the engine |
| `DG.erfc`, `Q`, `Qinv`, `gammaFor`, `berTheory` | within 1.2×10⁻¹¹ relative; negative Eb/N0 now NaN (2 cases) |

**Which side is right.** For x in [2, 3) the old `DG.erfc` (1 − erf) was off by up to 2.1×10⁻¹² against 50-digit mpmath; the engine is off by 2.7×10⁻¹⁶. That difference moved one plotted BER point on module 17 by 3×10⁻¹² px, which is why `tests/equivalence/run.mjs` now has `m17: abs 1e-10` in `TOLERANT` with that reason. Any difference above about 1.1×10⁻⁹ on that route still fails.

**Do the tests catch a wrong formula?** Three deliberate faults were put in and each failed the suite, then were removed: return loss −20 → −10 in the engine; DPSK exp(−γ) → exp(−γ/2); a VSWR formula pasted into `smith-chart.js`.

**New independent references** (`validation/scripts/generate_reference_cases.py`, 234 values): BER of 13 scheme/size combinations at 12 Eb/N0 values (mpmath, 50 digits), Q inverse (mpmath bisection), M-PSK and square M-QAM approximation against the exact symbol error rate over k (Craig integral and the exact QAM expression), the IF filter against `scipy.signal.butter`, image rejection against a numpy parallel-RLC solution.

**Speed.** `Q` is 5 to 10 times slower per call (fixed 300-term continued fraction). Heaviest screen use: one ISI error-rate point (1,024 calls) 0.22 ms → 1.2 ms. Measured in Node on this machine; not measured on a phone.

**Not established.** The M-ary BER formulas are compared with the symbol error rate over k, not with a bit-level simulation. The copies kept on purpose are counted, not checked against the engine (P1-2b). `tests/layout/` audits were not re-run (no markup changed; the equivalence run compares the DOM). The Smith chart's stub solver, load-from-minimum and chart geometry are unchanged and unverified.

## 7. P1-3: unit selectors on the formula calculators (engine 1.2.0)

Run on the final source of branch `upgrade/p1-3-quantity-calculators`, 2026-12-23.

| Command | Result |
|---|---|
| `npx vitest run` | 13 files, **154 tests passed** (138 before; 8 in `tests/calc-units.test.js`, 8 in `tests/engine/quantity.test.js`) |
| `node validation/scripts/run_engine_validation.mjs` | 38/38 cases, 385 values (unchanged) |
| `npm run test:e2e` | **32 of 32** (31 + the unit-selector check) |
| `npm run test:equiv` | passed with no new mask or tolerance: 20 routes × 25 steps identical to v34 (additions are `data-added`) |
| `npm run test:data` | 7 of 7 (no stored data is written by this change) |

**What is established.** With no unit changed, the calculators read their inputs exactly as before (compared with the old logic written out in the test, on all 95 calculators, including outputs). For every input and every alternative unit (560 combinations) the converted value equals the hand conversion with SI factors written out again in the test, and so do the calculator outputs. The six temperature selectors are on absolute temperatures only. In the page: 0.005 MHz → "= 5 kHz", B = 10 kHz, 107 channels; 16.85 °C → 290 K; −300 °C refused with "below absolute zero". With all 95 calculators open at 320 px: 143 selectors, each at least 24 px tall and named, no page overflow, no axe violation.

**Not established.** That the unit printed beside each input is the one its formula uses (trusted; supported by the Answer Checker's second route). The v34 equivalence run was not checked to open a calculator on its scripted steps, so the default-state evidence for the calculators is the old-logic comparison above and the e2e check, not that run. Layout was checked in Chromium only, with the calculators' default values. Output units cannot be changed.


## 8. P1-4: a Model information panel on every simulator (engine 1.2.0, unchanged)

Run on the final source of branch `upgrade/p1-4-model-panels`, 2026-12-23.

| Command | Result |
|---|---|
| `npx vitest run` | 16 files, **176 tests passed** (154 before: 5 in `tests/smith-chart.test.js`, 13 in `tests/digital-lab.test.js`, 4 in `tests/engine/registry-simulators.test.js`) |
| `node validation/scripts/run_engine_validation.mjs` | 38/38 cases, 385 values (unchanged) |
| `npm run test:e2e` | **34 of 34** (32 + two Model information checks over 29 screens) |
| `npm run test:equiv` | passed with no new mask or tolerance: 20 routes × 25 steps identical to v34 (the panels are `data-added`) |
| `npm run test:data` | 7 of 7 (no stored data is written by this change) |

**What is established.**
* Every simulator in the two catalogues (9 + 11), the three bench modules, the Smith chart lab and the five Digital Lab pages has a registry entry, and each screen shows the entries `SCREENS` lists for it (collapsed, right ids, registry text when opened; e2e and `registry-simulators.test.js`). An entry that no screen shows fails the unit test.
* With every panel open at 320 px: no sideways overflow, summaries at least 24 px tall, no axe violation (WCAG 2 A/AA and best practice) inside the panels, on all 29 screens. Opening the panels first showed two real defects, both fixed: a long equation stretched the panel past the screen (grid column `auto`), and the scrolling equation box and variables table were not keyboard-reachable.
* The new independent tests: the Smith chart single-stub solver agrees with a scan of the line at 36 loads (both stub positions to 1×10⁻⁹ wavelength; each stub, short or open, gives y = 1 and Γ = 0 when checked by rotating Γ), the slotted-line construction and the maximum/minimum positions and impedances agree with a scan (24 + 12 cases); the raised cosine is 1 at 0 and 0 at every other whole symbol time, the eye is fully open on time, the measured SQNR approaches 6.02n + 1.76 dB from below (−1.0 dB at 2 bits, −0.5 at 4, −0.06 at 10, −0.02 at 12), a T1 frame is 193 bits and 1.544 Mbit/s, nine line codes decode to what was sent (five bit strings each, with long zero runs), HDB3 and B8ZS bound the zero run, and the Hamming (7,4) code corrects all 112 single errors.
* The entries' equations were compared with the model functions they describe; several were corrected before commit (for example the spectrum display's resolution and noise floor, the scope's AM and digital trace formulas, the microwave lab's multipath constant, the DAS source-power term, the drive-test shadowing description and the satellite rain-height wording).

**Found while writing the entries.**
* The module 3 Limits tab said the spectrum display has no resolution bandwidth or noise floor. The code draws one: span/160 and −84 dBm with a random factor of 0.7 to 1.3 per point and redraw (and the constellation and digital scope trace use unseeded random noise). The sentence was corrected in `src/bench/bench-data.js`. The equivalence run did not flag the change, so its scripted session does not open that tab (an inference from the run passing, not something the harness reports); the corrected sentence has not been compared with v34 and no test checks its wording.
* Three citations in the first draft of the entries named tests that check the engine's function rather than the simulator's own copy (VHF path loss, microwave free-space loss through the engine, the satellite/radar dish-gain consistency check); they were removed or narrowed to what the test covers.

**Not established.**
* The text of the 20 simulator entries is a condensation of what each simulator already printed on its screen plus the equations read from its code. It was not reviewed by an instructor, and the references are author and title only, not checked against the books.
* Nine simulators had no independent check (`lab-das`, `lab-dt`, `lab-tna`, `lab-bh`, `lab-dc`, `lab-sa`, `spec-wl`, `spec-ip`, `spec-sec`; closed in P1-4b, section 10), and six were checked in part (`lab-mw`, `lab-tv`, `lab-fo`, `spec-mimo`, `spec-opt`, `spec-vhf`; completed in P1-4c, section 11, together with `bench-block-diagram`). Their panels list what is still unchecked; a panel is a description, not a validation.
* The Derivation Trainer (module 18) and the 95 calculators have no panel (neither is a simulator with inputs and outputs of its own).
* No screen-reader test of the panels; Chromium only.

## 9. P1-5: a seeded Monte Carlo engine, exact confidence intervals, the statistical and internal-consistency categories (engine 1.3.0)

Run on the final source of branch `upgrade/p1-5-statistical-engine`, 2026-12-23.

| Command | Result |
|---|---|
| `npx vitest run` | 17 files, **212 tests passed** (176 before: 36 in `tests/engine/statistics.test.js`) |
| `node validation/scripts/run_engine_validation.mjs` | **54/54 cases, 626 values** (38 and 385 before: X13–X16, S01–S05, P02, I01–I06) |
| `npm run test:e2e` | **35 of 35** (34 + the Digital Lab Monte Carlo display) |
| `npm run test:equiv` | passed with no new mask or tolerance: 20 routes × 25 steps identical to v34 (the added line is `data-added`) |
| `npm run test:data` | 7 of 7 (no stored data is written by this change) |

**What is established.**
* The Digital Lab's random sequences, Gaussian draws and simulated error counts are bit-for-bit what they were before the change, for 8 seeds and 61 recorded runs (`tests/fixtures/legacy-montecarlo.json`, captured from the commit before the change). The Wilson bounds differ by at most 4e-5 relative, because z is now 1.959964 and not 1.96.
* Intervals and quantiles against independent software: the exact two-sided interval at 14 points (n up to 10⁷) to 3.5e-12 relative and at 6 large-count points (n up to 10¹²) to 1e-12 for the lower limit and zero errors, 1e-9 at n = 10⁸ and 2e-6 at 10¹⁰ to 10¹² for the upper limit; Wilson at 50 digits to 8e-16; Student t at 26 points to 1.1e-14; the incomplete beta function at 10 points to 2.7e-12; ln B at 12 points, up to 10¹², to rounding. scipy was itself checked against an explicit 40-digit sum of the binomial terms for the large cases (it agreed to 1e-15); that check is not kept in the repository.
* The generators pass seeded statistical tests: uniform mean, variance and lag-1 correlation, Gaussian mean, variance and tail fractions (S01, S02), and simulated BPSK error counts at 0, 4 and 8 dB agree with Q(√(2Eb/N0)) (S03; largest z 1.2). Over 40 seeds the z-scores of the Gaussian tail fraction and the uniform mean have mean near 0 and spread near 1.
* The 95 % exact interval missed the formula value 26 times in 1 000 independent 200-bit runs at 3 dB (the binomial limit at 99.9 % for a true 5 % rate is 73), and the 95 % Student t interval 51 times in 1 000 samples of 8 normal values. Both tests can fail: an 80 % interval presented as 95 % misses 145 times (limit 73); a formula 1 dB off is rejected by all three error-count points.
* The internal-consistency cases hold: one probability reached by 7 routes at 7 values of Eb/N0; the interval limits satisfy their defining binomial equations by direct summation at 9 (k, n) pairs; Shannon capacity and its inverse at 6 spectral efficiencies; reflection power balance and λ/2 periodicity at 6 loads; noise power and noise figure by two routes.

**Found while writing it.**
* **The first version of the intervals was wrong in the seventh digit at 10⁹ bits and the third at 10¹².** Plain subtraction of log-gamma values cancels; the fix is a log-beta that uses the Stirling series for the difference (`lbeta`, compared at 50 digits). The Bench's `berUpperBound` had the same defect (6e-7 at 10⁹, 4e-4 at 10¹² against scipy) and now shares the corrected code.
* **A reference I wrote myself was the inaccurate one.** The Python expression for zero errors, 1 − 0.025^(1/n), is off by 1.4e-5 at n = 10¹²; scipy and the engine's closed form (−expm1) agree with 50-digit mpmath. The large-count reference uses mpmath for that case.
* My own test of the SER identity failed first: 1 − (1 − p)² loses precision at p ≈ 10⁻¹⁰, so the expected value, not the engine, was wrong. The test now uses the expm1 form.
* **The documents were wrong about the Digital Lab.** They said its Monte Carlo had no confidence interval; it showed a Wilson interval. Corrected.
* Wilson undercovers at few expected errors (89 misses in 1 000 runs at 6 dB and 200 bits against 13 for the exact interval); it also missed 55 of 1 000 in the 3 dB experiment, which is close to the nominal 50.
* The S02 tail count at x = 1 has z = −3.07 for seed 202, which was fixed before any run; six other seeds (looked at as a diagnostic, not used to choose) show no bias and the 40-seed test in the unit suite passes. The case was not re-seeded.

**Not established.**
* Only antipodal signalling in Gaussian noise is simulated; nothing here validates a filter, a timing loop, fading or coding, and the MIMO capacity estimate still has no sampling interval.
* The upper limit for a few errors beyond 10⁹ bits is good to about 1e-6, not to machine precision.
* A test of a random procedure can bound the chance of missing a fault, not exclude it; the fixed seeds make each run reproducible, which is not the same as having sampled many seeds in the in-app suite (the unit suite does that for the generators).
* The internal-consistency cases would not catch a mistake that both routes share.
* The generator is a 32-bit mulberry32: fine for these experiments, not for anything that needs a long period or independence between streams started from nearby seeds beyond what the tests show.

## 10. P1-4b: an independent check for each of the nine simulators that had none (engine 1.3.1)

Run on the final source of branch `upgrade/p1-4b-independent-checks`, 2026-12-24.

| Command | Result |
|---|---|
| `npx vitest run` | 18 files, **277 tests passed** (212 before: 63 in `tests/engine/simulator-reference.test.js`, 2 in `tests/engine/registry-simulators.test.js`) |
| `python3 validation/scripts/generate_simulator_reference.py` | writes `validation/reference_cases/simulator-reference.json` in about 2 s (numpy 2.5.5, scipy 1.18.1, mpmath 1.4.1, networkx 3.7, sympy 1.14.0) |
| `node validation/scripts/run_engine_validation.mjs` | **54/54 cases, 626 values**, unchanged (no engine numerics changed) |
| `npm run test:e2e` | **35 of 35** (the model-panel check now opens `lab-das` and `lab-fo`) |
| `npm run test:data` | 7 of 7 |
| `npm run test:equiv` | passed with no new mask or tolerance: 20 routes × 25 steps identical to v34 (9 masked changes and 2 tolerant routes as before; 2 fewer uncaught errors than v34 from the AudioContext fix); the new panel text is `data-added` |
| 23 injected faults, one at a time, new tests only | **23 of 23 caught**; the model files were restored with `git checkout` and `git status` showed only the new files |

**What is established.** For each of the nine, the values come from software or arithmetic the app does not use; the kind of evidence is named per test.
* **lab-das:** the 1 m free-space term agrees with 20·log₁₀(4π f / c) to 0.003 dB (the rounding of 27.55); splitter loss is an ideal power split plus 0.5 dB, with the power balance over 1:2 to 1:64; branch powers for passive, balanced passive, hybrid and active designs match a second route (linear milliwatts) to 1e-9 dB; the coverage grid (percentage covered, mean, minimum, maximum, hole cells) matches an exact-integer wall-crossing implementation at 1 m and 2 m resolution for four designs, and the "wall test counts touching rays" fault is caught, so the grids do contain touching rays.
* **lab-dt:** the macro-urban path loss, the 35 m minimum, noise per resource element against k·T0 (the model's −174 is 0.025 dB below), throughput at the six channel widths, the smoothstep hole, and SINR, RSRQ and RSSI from linear powers for six cell mixes; an unloaded cell without noise gives RSRQ = −3.01 dB.
* **lab-tna:** all 90 latency combinations (every delay part) and 40 capacity sets in exact fractions; the NR slot against the numerology; 5 µs/km is within 3 % of a silica group index of 1.468 and the round trip is never below the fibre round trip over the kilometres the model uses.
* **lab-bh:** routes, isolated sites, hop counts, link loads and carried traffic against networkx for 17 failures × protection on and off × two traffic levels (68 cases); no link carries more than its capacity after reduction; the ring capacity needed and its worst failure; Vigants–Barnett unavailability for five parameter sets with the ring directions found by networkx; ×10 per 10 dB, d³ and linear in f.
* **lab-dc:** collision probabilities by exact integer counting (70 pairs) and by seeded simulation inside a 99.9 % exact interval (3 cases); 11 designs in exact fractions; the bisection bandwidth equals a networkx max flow for even leaf counts (24 sweep points and the designs); k³/4 hosts for three tiers; the optic chosen is the shortest that covers the distance.
* **lab-sa:** 1.0645 is √(π / (4 ln 2)) = 1.06447 by integration; 2.51 dB is −γ·10/ln 10 = −2.507 dB by integration; the displayed noise level is within 0.03 dB (the sum of three roundings) of k·T0 + 10·log₁₀(1.06447·RBW) + NF + attenuation − 2.507 over 48 settings; second-harmonic and third-order products match an FFT of a quadratic and a cubic nonlinearity, in the analyzer and in the amplifier scenario.
* **spec-wl:** equal to free-space loss at n = 2 to 0.003 dB over 25 cases; the range inverts the forward model; 108 LoRa packets (symbol time, payload symbols, low-data-rate flag, time on air, bit rate) in exact fractions; sensitivity within 0.03 dB of k·T0 + NF + required SNR; the duty-cycle gap, packets per day, average current and battery life for five sensors.
* **spec-ip:** total cost and the complete set of equal-cost paths for 3,600 reachable router pairs (632 of them with more than one path; 96 more cut off by failures) over 4 reference bandwidths and 22 failure sets, against networkx; the widest path against a brute-force search of every loop-free path; the interface cost rule at 36 combinations.
* **spec-sec:** primality of every n up to 5000 against a sieve and 20 larger probes against sympy; 200 modular powers against Python `pow`; 17 Diffie–Hellman exchanges (public values, keys, generator order, eavesdropper steps) against sympy `n_order` and `discrete_log`, including composite moduli and poor generators; search-time arithmetic in exact fractions; products stay below 2⁵³ for every modulus the page allows (up to 999983).

**Found while writing it.**
* **No error in any of the nine models was found.** The two failures on the first run were mine: Python's `round` sends 22.5 to 22 where the app's `Math.round` gives 23 (the DAS grid is 23 columns wide at 2 m for a 45 m floor), so the reference now rounds halves up as the app does; and I had guessed the number of latency cases.
* **Bisection bandwidth for an odd number of leaves** is half a leaf above the whole-leaf max flow (7 leaves: 1 400 against 1 200 Gbit/s). The lab's figure is a server-level bisection, so this is a definition and not a coding error; it is recorded as unchecked.

**Not established.**
* **None of these is a comparison with measurements.** The references work from the equations and modelling choices the registry lists, which I also read in the code. A wrong choice shared by both (a cable-loss law, a spectral efficiency, the 0.75 and 5.55 of the drive-test throughput, a Vigants–Barnett factor) would pass. Each panel's "Not checked" line lists what is open.
* Recalled, not looked up: the 128.1 + 37.6·log₁₀ R form of TR 36.942 at 2 GHz and 15 m, the LoRa SF7 packet at 56.576 ms and 5.47 kbit/s, and the −7.5 dB to −20 dB SNR column. NIST SP 800-57 strengths and the IEEE 802.3 optic reaches are not checked.
* The drive-test run (handover with time-to-trigger, radio-link failure, report), the analyzer's detectors, phase noise and automatic rules, OSPF behaviour beyond equal-cost shortest paths, and the 4G and 5G comparison function have no independent check.
* Odd leaf counts for the data-centre bisection (above).

## 11. P1-4c: independent checks for the simulators that had only a partial check (engine 1.3.2)

Run on the final source of branch `upgrade/p1-4c-remaining-checks`, 2026-12-24.

| Command | Result |
|---|---|
| `npx vitest run` | 19 files, **326 tests passed** (277 before: 47 in `tests/engine/partial-simulator-reference.test.js`, 2 in `tests/engine/registry-simulators.test.js`) |
| `python3 validation/scripts/generate_partial_simulator_reference.py` | writes `validation/reference_cases/partial-simulator-reference.json` (about 600 KB) in about 20 s; two runs differ only in `generated_utc` (numpy, scipy, mpmath, itur 0.5.1, astropy) |
| `node validation/scripts/run_engine_validation.mjs` | **54/54 cases, 626 values**, unchanged (no engine numerics changed) |
| `npm run test:e2e` | **35 of 35** (the model-panel check now opens `lab-fo` and asserts the new text) |
| `npm run test:data` | 7 of 7 |
| `npm run test:equiv` | passed with no new mask or tolerance (no model code changed) |
| 63 injected faults, one at a time, new tests only | **63 of 63 caught**; the model files were restored with `git checkout` and `git status` showed only the new and edited files |

**What is established.** The kind of evidence is named per test (LIBRARY, DERIVED, SECOND ROUTE, PROPERTY; RECALLED for a number written from memory).
* **lab-tv:** timing (elementary period, useful and guard time, carrier spacing) and bit rate in exact fractions for 200 settings; the required C/N never below the Shannon limit for the bits per cell; Okumura-Hata for 150 settings; the link budget and coverage radius for 102 settings, the radius from a closed form instead of the bisection (both ends of the 0.1 to 300 km range are hit); 77.2, 4.12, −174 and the four location factors against values derived from the impedance of free space, the earth radius, the normal distribution and k·T0.
* **lab-fo:** received power at nominal and maximum launch, margin, longest span and verdict for 120 links in linear milliwatts; splitter loss from 1:1 to 1:128 above the ideal split.
* **spec-opt:** PON loss, class margin, reach, split limit and per-user share for 100 settings; DWDM span loss, OSNR, span limit, reach and capacity for 100 settings; the 58 dB of the OSNR rule (derived 57.96) and 2488 Mbit/s (line rate 2488.32).
* **spec-mimo:** weights against numpy and scipy windows; pattern, beam direction, beam width, side lobes and the grating-lobe warning for 60 arrays; directivity against a closed-form double sum (3·10⁻⁷, itself checked against scipy `quad`); capacity of 44 explicit channels against numpy `slogdet`; Telatar's exact i.i.d. Rayleigh capacity for 12 antenna and SNR combinations against 20,000 of the app's own draws (within 4.5 standard errors); the 200-draw display value; channel covariance E[H·Hᴴ]/N_t = R_r and E[Hᴴ·H]/N_r = R_t; the Box-Muller generator by a Kolmogorov-Smirnov test.
* **lab-mw:** gas table against itur; knife-edge loss against the exact Fresnel integral (within 0.123 dB) and the ITU-R P.526 closed form (to 10⁻¹²); the Fresnel-zone and earth-bulge constants (17.314, 12.742) against values derived from c and the earth radius; the complete budget for 80 hops on flat and ridge terrain in mpmath; the rain fade-margin inversion; availability and downtime identities.
* **spec-vhf:** path loss, maximum loss, range (closed form in each branch), radio horizon, limiting factor, level and margin, breakpoint, for 100 links; the horizon 3.57 against √(2·6371/1000) = 3.5696.
* **bench-block-diagram:** every number on every block for 11 states (image frequency and rejection, injection side, IF bandwidth, mistune loss, free-space loss, recovered index, deviation, volume, RF gain and the rest), to the precision it is displayed with; the Butterworth mistune against scipy and the image rejection against mpmath.

**Found while writing it.**
* **No arithmetic error was found in any of the seven models.** The first run of the new tests had 12 failures, all mistakes in my tests (a rolling-terrain bound that assumed the base height was a minimum, and a unit conversion that made baseband frequencies MHz instead of kHz); both were fixed in the tests.
* **The gas table of the microwave lab departs from ITU-R P.676** by −1 %, −15 %, +20 %, +22 %, −8 %, −2 %, +12 %, **+49 %**, **+58 %** and +14 % at 4, 10, 15, 18, 20, 23, 26, 30, 35 and 40 GHz at 1013.25 hPa, 15 °C and 7.5 g/m³ (itur 0.5.1), and between 41 % low (20 GHz) and +4.5 % (35 GHz) against 12 g/m³. The lab's text says "about ±40 %". Not changed; recorded in KNOWN_LIMITATIONS.md and in the panel.
* **Knife-edge:** the closed form is within 0.123 dB of the exact Fresnel loss (largest at ν = 5).
* **MIMO sampling error:** the 200-draw capacity has a sampling error of about 0.05 to 0.12 bit/s/Hz (1 to 2 %); for 4 × 2 at 10 dB it is 6.131 against the exact 6.273 bit/s/Hz (2.1 standard errors low).
* **Beam width on a 0.25° grid** overstates by up to 0.467° in the 23 test arrays with a measurable beam (12 elements, cosine taper, 0.75 λ spacing: 7.53° read as 8.0°, 6.2 %; the largest relative overstatement is 6.3 %), bounded by 0.5°; the side-lobe level is at most 0.02 dB below the level on a finer grid.
* **DVB-T2:** the default setting gives 40.19 Mbit/s; the 40.2 Mbit/s of the UK multiplex mode is from memory. The pilot densities are rounded to three decimals (bit rate off by under 0.043 %).
* Rounded constants: 77.2 (derived 77.219), 4.12 (4.1218), 3.57 (3.5696), 58 dB (57.961), 17.314 (17.3145), −174 dBm/Hz (−173.975), 2488 (2488.32), the location factors (within 5·10⁻⁴).

**Not established.**
* **None of these is a comparison with measurements.** The references work from the equations and modelling choices the registry lists, which I also read in the code. A wrong choice shared by both (the Hata correction at every frequency, the required-C/N gap, the 0.35, 0.19 and 0.7 % overheads, a connector loss of 0.5 dB, the 40·log₁₀ d plane-earth form) would pass.
* Recalled, not looked up: the EN 302 755 carrier counts, guard intervals, code rates and pilot spacings, the GPON class limits (B+ 13 to 28 dB, C+ 17 to 32 dB), the required-OSNR table, the 40.2 Mbit/s figure and the standard IFs of 455 kHz and 10.7 MHz. The IEEE 802.3 optic table, the fibre attenuations and the video bit rates are not checked.
* The Vigants multipath form is checked for arithmetic only and was not compared with ITU-R P.530-17; the rolling terrain, the modulation threshold SNRs, and the drawing and layout of the block diagram are not checked.
* Correlated MIMO capacity has no closed form: it is compared with a 400,000-draw simulation from a separate script, not with theory.
* The "Not checked" lists of the nine P1-4b panels (drive-test handover run, analyzer detectors and phase noise, OSPF beyond equal-cost paths, the 4G and 5G comparison) are unchanged.

## 12. P1-4d: independent checks for the parts the P1-4b and P1-4c panels listed as unchecked (engine 1.3.3)

Run on the final source of branch `upgrade/p1-4d-unchecked-parts`, 2026-12-25.

| Command | Result |
|---|---|
| `npx vitest run` | 20 files, **354 tests passed** (326 before: 27 in `tests/engine/unchecked-parts-reference.test.js`, 1 in `tests/engine/registry-simulators.test.js`) |
| `python3 validation/scripts/generate_unchecked_parts_reference.py` | writes `validation/reference_cases/unchecked-parts-reference.json` (1,078 KB) in about 10 s; two runs are identical apart from `generated_utc` (numpy, scipy, networkx, mpmath, itur 0.5.1, astropy) |
| `node validation/scripts/run_engine_validation.mjs` | **54/54 cases, 626 values**, unchanged (no engine numerics changed) |
| `npm run build` | multi-file `dist/`, single file `dist-single/index.html` 2,314.44 kB (gzip 738.86 kB), offline copy 2.22 MB |
| `npm run test:e2e` | **35 of 35** |
| `npm run test:data` | 7 of 7 |
| `npm run test:equiv` | passed with no new mask or tolerance (20 routes × 25 scripted steps identical across v34, the multi-file and the single-file build, apart from the 9 masked changes and 2 tolerant routes; no model code changed) |
| 39 injected faults, one at a time, new tests only | **39 of 39 caught** in the final run (36 on the first run; the other three after I added tests, below); the model files were restored with `git checkout` and `git status` showed only the new and edited files |

**What is established.** The kind of evidence is named per test (LIBRARY, SECOND ROUTE, PROPERTY; FINDING where a test asserts something the code does that I think it should not).
* **lab-dt, the drive run:** the serving cell at every sample, every handover, re-establishment and radio-link-failure event (sample, kind, from and to cell), samples every 29th at full precision and the whole report (means, minima, maxima, shares above the thresholds, handover and ping-pong counts, holes with kind, serving and dominant cell) against a second implementation in numpy with exact fractions of a second for the timers, for 24 settings along the route and 15 crafted received-power sequences (noise 0 to 6 dB, deep fades, a locked cell, a tie exactly at the A3 offset, a neighbour 1 mdB above it); three coverage maps; the shadowing field as a property.
* **lab-sa, the trace:** at each of 401 points the mean and standard deviation of 10·log₁₀(P + n·E), with E exponentially distributed, by two-pass numerical integration (6 points per case re-done in mpmath at 25 digits), for 15 settings; single sweeps by a probability-integral-transform and a Kolmogorov–Smirnov test (limit 1.95/√401), averaged sweeps by z-scores (|y − mean| below 4.5 standard errors, mean z² between 0.6 and 1.5); the −2.507 dB bias of noise-only bins; phase-noise skirt, Gaussian filter, internal products and the power of a 5 MHz channel; the automatic RBW (19 spans), the automatic attenuation (20 reference levels), the minimum sweep time, the warnings and derived values; the peak list rule restated independently; the number of averages and its limit; `erfx` against `scipy.special.erf` (largest error 1.5e-7).
* **spec-ip:** the widest-path bandwidth and the bottleneck of every equal-cost path against networkx (all simple paths) for 4 reference bandwidths × 8 failure sets × 42 pairs (1,344 cases), including unreachable pairs and the equal-cost and slower-path warnings.
* **lab-tna:** the three rows of the 4G and 5G comparison in exact fractions for 30 seeded parameter sets (the presets are used, not the sliders), and that moving the user plane to the edge lowers the one-way latency of 5G and that the 5G radio part is not above the 4G one.
* **lab-mw (a comparison, not a check):** the lab's required fade margin recomputed from 10·log₁₀(6e-7·A·B·f·d³ ÷ unavailability) for all 84 combinations and the three terrain and climate pairs; the P.530-17 fade depth from ITU-Rpy 0.5.1 (inverted by a root finder; the first six inversions were checked to return the requested percentage to 1e-6 relative) grows with distance, frequency and availability at each of the seven locations.

**Found while writing it.**
* **No arithmetic error was found** in the drive-test run and report, the analyzer's trace, the widest path or the 4G and 5G comparison. The first runs of my tests had failures that were all mistakes in the tests (a log of an exponential noise is not Gaussian, a variance computed as m₂ − m₁² lost every digit where a signal dominates, a bound that had no peak to test, a 0/0 in an allowance).
* **The one-second radio-link-failure timer fires one sample late at 180 km/h** (ten additions of 0.1 give 0.9999999999999999; the time-to-trigger test has a 1e-9 tolerance, this one has none); at 30, 36, 45, 50, 60, 72, 90 and 120 km/h the sums are exact. Both test cases that show it assert the late behaviour.
* **The shadowing field never exceeds 2.315 σ** (value noise normalised by 0.216 and shifted by 0.5), so the ±2.5 σ limit in the code never acts; its standard deviation is about 0.99 σ and its kurtosis about 2.2.
* **`erfx` has the full 1.5e-7 error of the Abramowitz and Stegun approximation.** The modulated-channel power can be off by up to about 1e-8 to 1e-7 of the channel power, which is 0.3 of the noise power in the two channel settings: up to 1.1 dB in a noise-dominated bin (an upper bound; the test allows for it). The limit of 150 averages cannot be reached from the screen (the narrowest video bandwidth gives 100).
* **The analyzer's registry limitation said "No phase noise"**, which the model and the lab's own assumptions contradict; corrected.
* **Vigants against ITU-R P.530-17 (ITU-Rpy):** −16.8 to +11.4 dB, mean +0.4 dB, for the default factors over the 84 combinations (44 within 3 dB); the other two terrain and climate pairs are 9.0 dB above and below the default, so they sit at +9.4 dB (−7.7 to +20.5) and −8.6 dB (−25.8 to +2.4) on average; at 30 km, 6 GHz and 99.99 % P.530-17 gives 13.9 dB at Denver and 38.9 dB at Dubai (25 dB apart) and the lab 23.9 dB at all seven.
* **Faults the first run missed** (the A3 comparator `>=` for `>`; the 13 dB peak threshold lowered to 6 dB; the averaging limit lowered): no sequence sat exactly at the offset, no trace had a peak between 6 and 13 dB, and no setting reached the limit. I added three tie sequences, an analyzer case with a 12.9 dB peak (rbw 30 kHz, attenuation 0 dB, 0.1 × RBW video bandwidth) that must not be listed, and a test of the averaging limit; all three faults are now caught.

**Not established.**
* **None of these is a comparison with measurements.** The references work from the equations and modelling choices the registry lists. A wrong choice shared by both (the A3 offset and time-to-trigger values, the one-second out-of-sync rule and 3 dB recovery, the 0.75 and 5.55, the interference model, the analyzer's noise figures, intercept points and phase-noise numbers, the OSPF cost rule, the 4G and 5G presets) would pass.
* The P.530-17 numbers are ITU-Rpy's implementation of the Recommendation; I did not read the Recommendation.
* Equal sharing of traffic over equal-cost paths, OSPF areas, LSAs and timers, and the lab-bh, lab-dc, lab-das, spec-wl and spec-sec model choices (ring independence, proportional reduction, odd-leaf bisection, the tables) are unchanged from the earlier "Not established" lists.

## 13. P1-4e: the four decisions on the P1-4c and P1-4d findings (engine 1.3.4)

Run on the final source of branch `upgrade/p1-4e-findings`, 2026-12-26.

| Command | Result |
|---|---|
| `npx vitest run` | 20 files, **356 tests passed** (354 before: one test of the gas-table sentence in `partial-simulator-reference.test.js`, one of the Vigants sentence in `unchecked-parts-reference.test.js`; the shadowing and erf tests changed in place) |
| `node validation/scripts/run_engine_validation.mjs` | **54/54 cases, 626 values**, unchanged |
| `npm run build` | multi-file `dist/`, single file `dist-single/index.html` 2,315.38 kB (gzip 739.32 kB), offline copy 2.22 MB |
| `npm run test:e2e` | **35 of 35** |
| `npm run test:data` | 7 of 7 |
| `npm run test:equiv` | passed with no new mask or tolerance. Its 25 scripted steps therefore do not reach the changed texts or values (I did not check which steps those would be); the new behaviour is covered by the unit tests |
| 43 injected faults, one at a time | **43 of 43 caught** (41 on the first run; the other two after I rewrote one fault whose pattern no longer matched and replaced one equivalent fault, below); the model files were restored with `git checkout` from the committed fix each time |

**What changed, and the evidence for each.**
* **Radio-link-failure timer.** `oos >= 1` became `oos >= 1 - 1e-9`. At 180 km/h the app now agrees with the exact-fraction reference in both the route case (40 dB hole, threshold −3 dB) and the crafted sequence, where a timer without the tolerance is one sample late in the same reference. The faults "no tolerance" and "tolerance of 0.2 s" are caught; "0.1 s" is an equivalent fault (nine additions of 0.1 give 0.8999999999999999, below 0.9), which is why I used 0.2 s.
* **Analyzer error function.** `erfx` agrees with `scipy.special.erf` to better than 1e-12 on 201 points from −5 to 5 (the reference is rounded to 13 digits); the Abramowitz and Stegun fit it replaces has its largest error on the same points between 5e-8 and 1.5e-7 and would fail the test by more than 10⁵ times (the test contains that fit and shows it). The faults "no sign for negative arguments", "argument doubled" and "the old fit put back" are caught.
* **Lab texts.** The gas sentence (−15 % to +58 % at 7.5 g/m³, up to 41 % from 12 g/m³), the Vigants sentence (about 17 dB below to 11 dB above P.530-17) and the shadowing sentence (about 0.99 σ, no value above 2.32 σ) are each checked against the data they quote; the shadowing figures come from 2.6 million points (0.994 σ, maximum 2.315 σ).

**Found while doing it.**
* After the erf was exact, one point of the "fm" case sat 7.2 standard errors above the exact mean (a high-SNR bin whose three noise draws were all large: the tail of a sum of three exponentials, about 3 in 10⁵ per point). The old test had passed only because the erf allowance happened to cover it. The averaged-sweep check now uses the exact support, a count of at most 4 points beyond 4.5 standard errors (all on the high side) and the mean z², instead of a hard 4.5-standard-error bound at every point.
* The shadowing spread settles at 0.993 to 0.994 σ on 2.6 to 11.6 million points (the 0.992 I had written earlier came from a smaller probe); the lab text and the notes say "about 0.99".
* My first fault-injection run of this branch restored the model files from `main` and discarded an uncommitted edit; I noticed at once (the diff showed a fault still applied), restored the files and re-applied the edit, committed the fix, and ran the faults against the commit.

**Not established.**
* None of this is a comparison with measurements; the handover and radio-link-failure rules, the analyzer's noise and phase-noise numbers, and the 4G/5G presets are still the lab's own.
* The gas table is unchanged (only its description), and the Vigants form is unchanged (only its description); P.530-17 itself is ITU-Rpy's implementation, not the Recommendation text.
* The equivalence run does not exercise the changed texts, the channel scenario or a 180 km/h drive.

## 14. BER validation (coherent BPSK in AWGN): see `docs/validation/VALIDATION_REPORT.md`

A separate report covers the BER validation workspace, its frozen criteria, the comparison with independent references, the negative controls, the injected faults, the held-out evaluation (run once, exit 1, explained) and the synthetic rehearsal of the acquisition protocol. **No physical measurement was made; gate G5 is NOT_RUN.** Engine 1.4.0.
