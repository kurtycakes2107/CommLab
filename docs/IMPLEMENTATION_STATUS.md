# Implementation status and continuation notes

State of branch `upgrade/phase-1-foundation` (from `main` at `cfca523`), 2026-12-22. **Nothing is pushed, merged, deployed or released.** Evidence for each "tested" claim is in `docs/VALIDATION_REPORT.md`.

Status words: **Implemented and tested** · **Implemented but unverified** · **Partially implemented** · **Blocked** · **Deferred** · **Not started**.

## Requirement status

| Area (brief section) | Status | Evidence / what is missing |
|---|---|---|
| Phase 0: inspect, baseline, audit | Implemented and tested | baseline numbers measured; `ENGINEERING_AUDIT.md`. Not audited: scope/spectrum, Digital Lab, 20 simulators, layout at 10 widths, screen readers |
| Required documents, Phase 0 set (audit, plan, registry, matrix, limitations) | Implemented | five files in `docs/` |
| Required documents, later set (MATHEMATICAL_MODELS, USER/INSTRUCTOR/DEVELOPER guides, DATA_MIGRATION) | Not started | |
| Engine: constants, units, dB, noise, propagation, capacity, analog, digital, DSP, RF | Implemented and tested | 141 engine tests (22 of them compare the app with its old arithmetic), 54 in-app cases against numpy/scipy/mpmath/scikit-rf, hand derivations, seeded statistical experiments and internal-consistency checks |
| 17 independent regression tests (TEST 1–17) | Implemented and tested | `tests/engine/regression.test.js` |
| External numerical validation | Implemented and tested for the engine | `validation/`; real library output only; CODATA 2022 digits not downloaded |
| Link Lab computed by the engine | Implemented and tested | `linkMath`; regression cases G01/G02; v34 equivalence unchanged |
| Link Lab propagation interpretation (1.010 MHz / 800 km) | Implemented and tested | note on screen; e2e check; the number itself unchanged |
| Passive attenuator at physical temperature; NF-subtraction caveat | Implemented and tested | engine, slider, notes; 20 K and 77 K cases |
| Shannon sweep modes (fixed power vs fixed SNR) and capacity limits | Partially implemented | engine has the modes and limits (tested); the chart shows only the fixed-power curve and says so; no UI to choose the other mode |
| Model information panels with class badges | Implemented and tested | P1-4, plus the BER validation entry. 40 registry entries (11 engine, 29 simulator screens); 29 screens and the module 16 BER validation panel show their panels (modules 1–3, 9, 10, 15, Digital Lab pages, plus the 3 in the Link Lab); `tests/engine/registry-simulators.test.js` and two e2e checks (opened at 320 px: no overflow, no axe violation). Not covered: the Derivation Trainer (not a simulator), the 95 calculators |
| Independent validation of the simulators behind those panels | Partially implemented | Every one of the 29 simulator entries now has an independent check, and none is marked "not independent". P1-4b closed the nine that had none (`tests/engine/simulator-reference.test.js`, 63 tests) and P1-4c the five that were checked only in part plus the unchecked parts of `lab-mw` and `spec-vhf` (`tests/engine/partial-simulator-reference.test.js`, 48 tests; values from itur, Fresnel integrals, numpy determinants, Telatar's exact formula, scipy windows, exact fractions and closed-form roots), and P1-4d the parts those panels still listed (`tests/engine/unchecked-parts-reference.test.js`, 28 tests: the drive-test run and report, the analyzer's trace statistics and rules, the OSPF widest path, the 4G and 5G comparison, and the Vigants margin against ITU-R P.530-17 as a comparison of two methods). These checks verify the code against the equations in each panel and identities the model must obey, **not** against measurements, and each panel lists what it does not cover. Open: what the panels still list as unchecked (the handover and radio-link-failure rules themselves, analyzer noise figures and phase-noise numbers against an instrument, the OSPF cost rule against vendor behaviour, the 4G and 5G presets, the Vigants form against measurements), the gas table (up to +58 % from ITU-R P.676 at 7.5 g/m³), the undisplayed sampling error of the MIMO capacity, and the P1-4d findings that P1-4e documented rather than changed (the shadow limit that never acts; the Vigants margin up to 17 dB from P.530-17, now stated in the lab text). P1-4e fixed the 1 s radio-link-failure timer (one sample late at 180 km/h) and the analyzer's 1.5e-7 error function. Table: `docs/MODEL_REGISTRY.md` |
| Verification Center with categories | Partially implemented | module 16 panel with 8 categories: 7 have cases (54 cases, 626 values); instructor review is shown as NOT IMPLEMENTED; skipped never counted as passed. The internal-consistency cases catch an edit that breaks one route, not a mistake both routes share. Not a full "center" for the whole app |
| Smith chart arithmetic, Bench receiver (`rxMath`) and BER, `units.js` erfc/Q, Digital Lab Q and BER computed by the engine | Implemented and tested | P1-2. 3,927 outputs of the old copies were captured before the change (`tests/fixtures/legacy-formulas.json`); the new code matches them to the last bit except where listed in `tests/engine/consolidation.test.js` (erfc accuracy, invalid inputs); `npm run test:equiv` unchanged apart from one reasoned tolerance on module 17. The Smith chart's single-stub solver, load-from-minimum construction and chart geometry stay local (no engine function or reference yet) |
| BER validation workspace (module 16): model, one-sided bounds, exact coverage, seeded bit-level experiment, exports/imports | Implemented and tested | `docs/validation/VALIDATION_REPORT.md`; references independent of the app; development 1,365 PASS / 15 N/A / 0 FAIL; 11 negative controls caught; 37 injected faults detected; held-out set run once (exit 1 on two equivalent-mutant controls, not repeated) |
| BER acquisition protocol: manifest freeze, importer, uncertainty budget, decision rule | Implemented and tested with SYNTHETIC data only | `LAB_PROTOCOL.md`; no instrument, no data |
| BER physical measurement (gate G5) | **NOT_RUN** | prerequisites in `LAB_PROTOCOL.md` section 2 |
| BER: R02.7 screen sentence about stopping at the first k errors | Partially implemented | the dispersion gate and the bursty-record example are tested; the screen does not say it |
| Scope/spectrum (module 3) computed by the engine | Not started | phase P3 |
| Copies of the same formulas kept on purpose (Formula Library, Answer Checker, worked solutions, lab and practice text) | Partially implemented | Text matches of the formulas for VSWR (3), return loss (4), mismatch loss (4) and image rejection (5) outside the engine are counted per file in `consolidation.test.js`, so a new one fails the test; none is checked against the engine yet (P1-2b). The Answer Checker is meant to be an independent second route |
| Unit selectors on the formula calculators | Implemented and tested | P1-3. 143 of 229 inputs (those whose unit the engine knows) get a selector; the value is converted into the formula's own unit with `Quantity`. Outputs are not converted. 560 input/unit combinations checked against hand-written SI factors; all 95 calculators open at 320 px checked for size, name and overflow. Selector choices are not stored |
| Statistical engine (seeded Monte Carlo, confidence intervals) | Implemented and tested | P1-5. `src/engine/statistics.js` and `special.js`; intervals and quantiles against scipy and 50-digit mpmath (lower limits to 1e-12 up to 10¹² bits, upper limits to 1e-9 up to 10⁸ and to 2e-6 beyond); 36 tests in `tests/engine/statistics.test.js` including many-seed and coverage experiments and checks that those can fail. Only antipodal signalling in Gaussian noise is simulated; the MIMO and fading simulators do not use it |
| Data preservation / backward-compatible migration | Implemented and tested | no storage-handling code changed; `npm run test:data` (9 checks; 7 without a 35.1.0 build): data written by 35.1.0 opens, displays, is not altered, round-trips through the progress file with backup and restore, legacy `comms-lms-v1` migrates, damaged values do not crash, and 35.1.0 reads this build's data identically. Fixtures are **script-driven plus synthetic**, not a real person's; sync with the server, other browsers, two tabs and real users' data are not covered (`docs/DATA_MIGRATION.md`) |
| Unreadable stored data is overwritten without a copy | Not started | pre-existing in 35.1.0 and this build; the review schedule is replaced at start-up. Fix: keep the raw text under a separate key first (TODO) |
| Phase 2: responsive layout audit at 10 widths | Implemented and tested | `tests/layout/audit.mjs`; found and fixed page overflow on modules 9, 10 (up to 201 px) and 14 (1 px); e2e asserts 5 widths × 20 routes. Chromium only, default state of each route (open tabs and dialogs not swept) |
| Phase 2: keyboard and focus | Implemented and tested | every Tab stop has a visible indicator on 20 routes (report preview frame excepted); keyboard map in `DESIGN_SYSTEM.md`. No screen-reader test; focus order judged from DOM order only |
| Phase 2: contrast and text size | Implemented and tested | `--line-strong` for control borders (was 1.3:1, now above 3:1); 12 px text check |
| Phase 2: design system document | Partially implemented | `docs/DESIGN_SYSTEM.md` describes the existing tokens with computed contrast; no new token system, no theme switch, no `prefers-contrast` |
| Phase 2: navigation and home restructure | Not started | no measured defect; needs an owner decision |
| Phase 3: oscilloscope and spectrum analyser | Not started | the calibrated engine functions exist (`dsp.js`) but nothing uses them |
| Phase 4: labs and reports (workbook, export with assumptions) | Not started | |
| Phase 5: RF/microwave (S-parameters, matching, stubs, filters) | Not started | reflection/line functions exist in the engine; no S-parameter code |
| Phase 6: end-to-end communications simulation | Not started | |
| Phase 7: interoperability, performance, remaining guides | Not started | |
| Deployment / publishing | Deferred by the brief | requires explicit authorisation; the live site could not be reached from the sandbox |

## What uses the engine today

* `src/core/bench-model.js` `linkMath`: kTB, Friis cascade (feeder as passive stage), SNR, free-space loss, capacity inputs.
* `src/core/units.js`: `C_LIGHT`, `KB`, `T0`, `ETA0` come from `src/engine/constants.js`; `erfc` and `Q` are the engine's (the 1.2×10⁻⁷ fit is gone).
* `src/tools/smith-chart.js` `SM.zToG/gToZ/vswr/gammaFromSwr/rl/ml/alongG/zin/qw/firstMin`: reflection, VSWR, losses, rotation along a line, quarter-wave transformer, first voltage maximum.
* `src/core/bench-model.js` `rxMath` (IF, image frequency, image rejection, IF filter response) and `berTheory` (BPSK, QPSK, 8-PSK, 16-QAM, 64-QAM).
* `src/reference/formulas.js` `FCalc` through `src/reference/calc-units.js`: the unit selectors convert with `Quantity`.
* `src/digital/digital-lab.js` `DG.erfc/Q/Qinv/berTheory` (and so `gammaFor`, the BER curves, the ISI and coding screens that call them).
* Module 16 panel and the Link Lab notes and model panels.

Everything else computes with its own code (and its own tests): the copies that are kept on purpose (see the table above), the Smith chart's single-stub solver, load-from-minimum construction and chart geometry (`SM.c`, `yOf`, `stub`, `stubY`, `loadFromMin`, `rCircle`, `xCircle`; since P1-4 checked against an independent scan of the line in `tests/smith-chart.test.js`), the Digital Lab's pulse, line-code, PCM and Hamming code (checked in `tests/digital-lab.test.js`), and spectrum code in module 3.

## How to continue

1. `cd` into the repo, `git checkout upgrade/phase-1-foundation`, `npm ci`, `npm run build`.
2. Check the baseline: `npx vitest run` (356), `npm run test:e2e` (35), `npm run test:data` (7), `npm run test:equiv` (about 3 minutes).
3. References: needs Python with numpy, scipy, mpmath, scikit-rf: `python3 -I validation/scripts/generate_reference_cases.py`, then `node validation/scripts/export_reference_js.mjs`, then `node validation/scripts/run_engine_validation.mjs`.
4. Work the table in `docs/IMPLEMENTATION_PLAN.md` from P1-5 (P0-3, P1-2, P1-3 and P1-4 are done). Rules for every change: add the test first; additions carry `data-added`; a changed existing text needs an `INTENDED` mask with a reason; no hard-coded outputs; no claim without a run.
5. Do not push, open a PR or deploy without the owner's go-ahead.

## Decisions on record
Es/N0 shortcut: disclosure only, behaviour unchanged (decision 5). Accounts and sync: Claude artifact host only. Hosting: Vercel (not deployed by this work).
