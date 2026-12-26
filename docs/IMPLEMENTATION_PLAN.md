# Implementation plan

Order of work follows the brief: **P0** correctness and data preservation · **P1** model validity and numerical tests · **P2** UX and accessibility · **P3** instruments · **P4** labs and reports · **P5** RF and microwave · **P6** end-to-end communications simulation · **P7** interoperability, performance, documentation.

Status here is what exists on branch `upgrade/phase-1-foundation` (see `docs/IMPLEMENTATION_STATUS.md` for the line-by-line requirement table). "Done" means implemented **and** covered by a test that was run.

## Phase 0: audit and baseline: done
Baseline measured and recorded (`docs/ENGINEERING_AUDIT.md`); findings F-1…F-12; limitations, model registry and validation matrix written.

## Phase 1: engine, constants, regression suite, model information: done for the areas below, not for the whole product
| Item | State |
|---|---|
| Pure engine modules (`src/engine/`): constants, quantity/units, noise, propagation, capacity, analog, digital, DSP, RF | done, tested |
| 17 regression tests (TEST 1–17) and edge-case tests | done: `tests/engine/regression.test.js`, `edge-cases.test.js` |
| External reference generation (numpy, scipy, mpmath, scikit-rf) and generated JS fixture | done: `validation/` |
| In-app Verification (engine) panel, categories, JSON export, NOT IMPLEMENTED labelling | done in module 16 |
| Model registry and Model information panels | done: 39 registry entries (10 engine, 29 simulator screens) and a panel on every simulator screen (P1-4) |
| Link Lab: path-model note, feeder physical temperature, NF-shortcut note, capacity caption | done |
| Link Lab computed through the engine | done (`linkMath`) |
| Other production code computed through the engine | **partly done**: Smith chart arithmetic, Bench receiver relations and BER, Q function and Digital Lab BER (P1-2); the copies that are kept on purpose are counted by a test (P1-2b); scope/spectrum (module 3) is not (P3) |

## Next work, in order

| Id | Priority | Task | Done when |
|---|---|---|---|
| P0-3 | P0 | **Done.** Test that loads 35.1.0 `localStorage` data into the new build and checks it round-trips, plus a backup/restore check for `comms-sync-backup-v1` | `tests/data/run.mjs`, fixtures from the 35.1.0 build (script-driven, plus synthetic fills); `docs/DATA_MIGRATION.md` |
| P1-2 | P1 | **Done.** `SM.vswr/rl/ml/…`, `rxMath`, `berTheory`, `units.js` erfc/Q and the Digital Lab's Q and BER call the engine; their copies are deleted; the v34 equivalence run is the guard | no duplicate formulas; equivalence and engine suites pass (`tests/engine/consolidation.test.js`, `npm run test:equiv`) |
| P1-2b | P1 | Check the copies that are kept on purpose (Formula Library, Answer Checker, worked solutions, lab and practice text; counted in `consolidation.test.js`) against the engine in a test, or generate them from it | a test fails when one of them disagrees with the engine |
| P1-3 | P1 | **Done.** Engine `Quantity` used by the calculators' unit selectors (143 of 229 inputs; outputs are not converted) | calculator unit tests (`tests/calc-units.test.js`, `tests/engine/quantity.test.js`, one e2e check) |
| P1-4 | P1 | **Done.** Model panels for every simulator: registry entries for the bench receiver, block diagram, scope, spectrum, Smith chart, four more Digital Lab pages and all 20 simulators of modules 9 and 10 | `tests/engine/registry-simulators.test.js` (every simulator has an entry, every entry is shown); two e2e checks (29 screens show their panels; opened at 320 px with no overflow and no axe violation) |
| P1-4b | P1 | **Done.** An independent check for each of the nine simulators that had none: networkx for the OSPF and backhaul routing and the data-centre bisection, sympy and Python integers for the security arithmetic, exact fractions for the telecom latency and capacity, derived constants (c, π, k·T0, the Gaussian-filter and log-detector constants by integration) for the analyzer and link planners, an FFT for the distortion laws, exact integer geometry for the DAS coverage grid | `tests/engine/simulator-reference.test.js` (63 tests; 23 deliberately injected faults all caught); `validation/scripts/generate_simulator_reference.py`; the registry panels of the nine |
| P1-4c | P1 | **Done.** Independent checks for the five simulator entries that were checked only in part (`lab-tv`, `lab-fo`, `spec-opt`, `spec-mimo`, `bench-block-diagram`) and for the parts of `lab-mw` and `spec-vhf` that had none: itur (ITU-R P.676) for the gas table, the Fresnel integral for the knife edge, numpy determinants and Telatar's exact formula for the MIMO capacity, numpy and scipy windows and a closed-form directivity for the array, exact fractions for the DVB-T2 timing and bit rate, closed-form roots for the TV radius and the VHF range, linear-power arithmetic for the optical and microwave budgets, and a number-by-number check of what each block of the block diagram shows. | `tests/engine/partial-simulator-reference.test.js` (47 tests; 63 deliberately injected faults all caught); `validation/scripts/generate_partial_simulator_reference.py`; the registry panels of the seven. Found: the gas table is up to +58 % from P.676 at 7.5 g/m³ (the lab says about ±40 %), the displayed MIMO capacity has a sampling error of 0.05 to 0.12 bit/s/Hz, the beam width reads up to 0.5° wide |
| P1-4d | P1 | **Done.** Independent checks for the parts the P1-4b and P1-4c panels listed as unchecked: the drive-test run and report (numpy and exact fractions, 24 settings and 15 crafted sequences), the analyzer's trace statistics and automatic rules (exact log-detected noise by numerical integration, mpmath cross-check), the OSPF widest path and equal-cost bottlenecks (networkx, 1,344 cases), the 4G and 5G comparison (exact fractions), and the Vigants margin against ITU-R P.530-17 through ITU-Rpy as a comparison of two methods | `tests/engine/unchecked-parts-reference.test.js` (27 tests; 39 deliberately injected faults all caught, three of them only after tests were added); `validation/scripts/generate_unchecked_parts_reference.py`; the registry panels of five entries |
| P1-4e | P1 | **Done.** The four owner decisions on the P1-4c and P1-4d findings, applied: the gas-table sentence reworded to state the departure from ITU-R P.676 (table unchanged); the lab text says the Vigants form is a teaching rule and gives its difference from P.530-17; the 1 s radio-link-failure timer gets the 1e-9 s tolerance of the time-to-trigger (the shadow field is documented, not changed); the analyzer's erf comes from the engine's erfc instead of the 1.5e-7 fit | `tests/engine/unchecked-parts-reference.test.js` flipped from the old behaviour to the fixed one (28 tests; 43 deliberately injected faults all caught); the lab texts are pinned to the data in `partial-simulator-reference.test.js` (48) and `unchecked-parts-reference.test.js`; v34 equivalence passes with the masks listed in `CHANGELOG.md`; models `lab-dt` and `lab-sa` 1.0.1 |
| P1-5 | P1 | **Done.** `statistics.js` and `special.js`: seeded generator, Monte Carlo BPSK, exact (Clopper–Pearson) and Wilson intervals, Student t; Digital Lab calls it and shows the exact interval and the seed; 16 new in-app cases make the statistical and internal-consistency categories real | `tests/engine/statistics.test.js`, in-app cases X13–X16, S01–S05, P02, I01–I06; one e2e check |
| P2 | P2 | **Done in part** (branch `upgrade/phase-2-ux`): layout, keyboard, contrast and text-size audits with fixes and e2e checks, `DESIGN_SYSTEM.md`. **Open:** navigation and home restructure (owner decision), `prefers-contrast`, RTL and print audits, sweeping open tabs and dialogs, screen-reader testing | axe plus layout tests at 320, 375, 768, 1024, 1440 px (met for default route states) |
| P3 | P3 | Oscilloscope and spectrum analyser rewrite on `dsp.js`: calibrated dBm, RBW/ENBW, windows, markers, averaging, trigger modes | validation against numpy tone and noise cases |
| P4 | P4 | Lab workbook and report exports with assumptions, model ids, engine version and checksum | export round-trip test |
| P5 | P5 | RF: S-parameters, Smith-chart matching, stubs, filters, microwave link planning | scikit-rf comparisons |
| P6 | P6 | End-to-end digital chain (source, coding, mapping, shaping, channel, receiver, BER with confidence) | BER curves against theory with error bars |
| P7 | P7 | Interoperability (CSV/JSON/Touchstone), performance budgets with the engine, developer/instructor/user guides, migration notes | docs complete and linked |

Dependencies: P1-2 before P3/P5 (one implementation of each formula); P1-5 before P6; P0-3 (done) before any change to stored data.

## Rules that stay in force
No deployment or publishing without explicit authorisation; no fabricated measurements, citations or approvals; no hard-coded outputs; no control that does nothing; additions are marked `data-added` so the v34 equivalence test keeps proving that nothing existing moved.
