# Validation report (engine 1.0.0, branch `upgrade/phase-1-foundation`)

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
| External (numpy, scipy, mpmath, scikit-rf) | 12 | 222 | 1.2×10⁻⁷ | 2.4×10⁻⁸ |
| Property (symmetry, monotonicity, round trips) | 2 | 44 | 2.8×10⁻¹⁴ | 2.9×10⁻¹⁵ |
| Boundary (matched, open, short, zero, ∞) | 6 | 24 | 2.8×10⁻¹⁴ | 2.8×10⁻¹⁶ |
| Regression (production `linkMath` against the reference) | 2 | 14 | 5.8×10⁻¹¹ | 5.0×10⁻¹⁶ |
| Internal consistency | 0 | 0 | NOT IMPLEMENTED | |
| Statistical simulation | 0 | 0 | NOT IMPLEMENTED (no Monte Carlo engine) | |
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
