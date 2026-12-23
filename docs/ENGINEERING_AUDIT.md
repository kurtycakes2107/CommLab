# Engineering audit (baseline for the 35.2 upgrade)

Audit date 2026-12-22 · Repository `kurtycakes2107/CommLab`, `main` at `cfca523` (35.1.0 plus the physics audit fixes and the undefined-name test) · Work branch `upgrade/phase-1-foundation`.

This audit adds to `docs/AUDIT.md` (the 2026-11-28 reconnaissance of the original v34 file). It records what was **inspected or run in
the session that wrote it**, what was found, and, separately, what was **not** audited. Anything not listed under "Audited" has not
been looked at for this document and must not be read as sound.

## 1. Baseline (measured, 2026-12-22, before any change)

| Check | Result |
|---|---|
| `npm run build` (multi-file `dist/`, single file `dist-single/index.html`, offline copy) | success; single file 2,132.20 kB (gzip 673.72 kB) |
| `npm test` (Vitest) | 5 files, **46 tests** passed |
| `npm run test:e2e` (Playwright, Chromium) | **23 of 23** checks passed |
| `npm run test:equiv` (v34 against both new builds, 20 routes × 25 steps) | passed at 35.1.0 (re-run for each change below) |
| Stack | React 18.3.1 (`createElement`, no JSX), Vite 5.4.21, vite-plugin-singlefile, Vitest 2.1.9, Playwright 1.63.0; no TypeScript; 65,118 lines in `src/`; hosted on Vercel (`vercel.json`) |

Content counts, from `tests/content.test.js` and the loaded modules: 27 lessons, 66 learning competencies, 120 formula cards of which
**95 have calculators**, 251 glossary terms, 9 derivations, **16 design problems** (12 multi-step ones that the Answer Checker covers, plus 4
bench-model ones), 288 quiz questions, 9 Engineering Lab and 11 Specialty simulators, 19 modules, a 568-row content-review register.
(The brief's "12 multistep design problems" is the checked subset.)

Persistent data (browser `localStorage` keys found in `src/`): `comms-lms-v2` (learning platform; `comms-lms-v1` is read for migration),
`comms-review-v1`, `comms-mock-v1`, `comms-report-v1`, `comms-lab-v1`, `comms-spec-v1`, `comms-depth-v1`, `comms-audit-v1`,
`comms-sync-v1`, `comms-sync-backup-v1`, `comms-settings-v1`, `comms-start-v1`, `comms-recent-v1`, `comms-nav-cats`, `comms-account-v1`.
**This upgrade touches none of the code that reads or writes them** (see section 5).

## 2. What was audited, and how

| Area | How | Outcome |
|---|---|---|
| Link budget and receiver noise (`src/core/bench-model.js` `linkMath`) | read; compared with an independent noise-power computation (mpmath) for the default state at 290 K and 20 K | arithmetic correct; findings F-1, F-2, F-3 |
| Capacity chart (`CapChart`) | read | arithmetic and asymptote correct (`S/(N₀ ln 2)` with N₀ = k(T+T_e)); finding F-4 |
| Superheterodyne relations (`rxMath`) | read and checked against the 1010 / 455 kHz case and an independent root-finder | correct; negative image handled (`ρ = 0` when the image is ≤ 0) |
| Reflection, VSWR, return and mismatch loss, line transform (`SM` in `src/tools/smith-chart.js`) | read; existing tests; the same cases re-run through the new engine against scikit-rf | singularities handled (open, short, matched); not independently re-verified module-wide |
| erfc, Q, BER of BPSK/QPSK | read; engine re-derivation against mpmath | Bench `erfc` is a 1.2×10⁻⁷ relative-error fit: adequate for display (F-6) |
| Constants | `grep` for 32.44, 92.45, −174, 377, 3e8, 1.38e-23, 299792458, 290 outside `src/engine` | duplicated in 14 modules (F-5); most are course-convention text and problems on purpose |
| Persistence keys | `grep` | listed above |

**Not audited in this session** (no claim is made about them): the oscilloscope and spectrum analyser display model (module 3) and its
FFT/normalisation; the analog modulation panel beyond AM power (previous session) and Carson; the Digital Communications Lab (module 17)
including its FFT and pulse shaping; the nine Engineering Lab and eleven Specialty simulators; the formula calculators' unit handling beyond
what the Answer Checker covers; report export formats; the offline/sync code; responsive layout at the 10 viewport widths; keyboard and
screen-reader behaviour beyond the automated axe check; real-device performance.

## 3. Findings

Severity: **Critical** wrong engineering result presented as right; **High** a correct number presented so that it misleads, or a model that is wrong in a common case; **Medium** an unstated assumption or missing check that can mislead; **Low** polish or accuracy margin.
Status: *fixed* means changed and tested in this upgrade; *open* means not changed.

| Id | Sev | Finding | Status |
|---|---|---|---|
| F-1 | High | The Link Lab's default (1.010 MHz, 800 km, 0 dBm, 2 dBi + 2 dBi → −86.6 dBm) is correct **ideal free-space** arithmetic but nothing said so, and "Attenuation: free-space + feed" invites reading it as an AM broadcast prediction. At 1 MHz over 800 km real paths are ground wave or sky wave. | *fixed*: path-model note with the applicability warning, from `src/engine/propagation.js`; the number is unchanged |
| F-2 | High | The feeder was a stage with NF = loss, which is true only for a feeder at 290 K. A cooled or hot feeder could not be modelled, and the table showed "NF" for a stage whose noise is `T_p(L−1)`. | *fixed*: `feedT` (default 290 K, so default numbers are unchanged), passive-stage model in `src/engine/noise.js`, note shows the effective NF |
| F-3 | Medium | Nothing explained why `SNR_out ≠ SNR_in − NF` when the source is not at 290 K (the 20 K scenario is in the slider range). The code itself was right (`SNR_out = S/[kB(T+T_e)]`). | *fixed*: note shows the degradation `10 log(1+T_e/T)` and the shortcut's error (10.02 dB at 20 K for the default receiver) |
| F-4 | Medium | The capacity chart does not say what it holds fixed (received power and noise density, with `N = N₀B`), and does not say capacity is a limit, not a data rate. | *fixed*: note under the chart |
| F-5 | Medium | Physical constants and rounded dB constants are repeated in 14 modules. Some are deliberately textbook (practice problems, glossary, derivations). Shared simulators use `src/core/units.js`, now fed by `src/engine/constants.js`. | *open* for the other modules; `ETA0` and the rest now have one definition |
| F-6 | Low | `erfc` in `src/core/units.js` is the 1.2×10⁻⁷ relative-error fit. Fine for the Bench; the engine has a 10⁻¹⁵ implementation used for tests and the BER bound. | *open* (Bench keeps the fit; the engine is the reference) |
| F-7 | Low | A matched load printed "−0 dB" mismatch loss in the first draft of the new engine (`-10·log10(1)` is −0). Caught by a test before use. | *fixed* |
| F-8 | Low | `1 − Γ` of 10⁻¹⁶ (an ideal short seen through a quarter wave) gave an impedance of `−50 + j1.6×10¹⁶ Ω`: rounding noise in the real part. Caught by a test. | *fixed*: reported as an open circuit below 10⁻¹² |
| F-9 | Medium | Es/N0 shortcut ("Link noise to Link Lab SNR") treats link SNR over B as Es/N0; exact only when B = R_s. Disclosed beside the button (decision 5). | *open by decision*; see `TODO.md` |
| F-10 | Medium | The spectrum analyser (module 3) is not calibrated: no stated window, ENBW, RBW or dBm reference. Not audited here; the new `src/engine/dsp.js` is the intended basis. | *open* (Phase 3) |
| F-11 | Medium | No dimension checking at the calculator level (units are handled per card). The new `src/engine/quantity.js` refuses cross-dimension conversion but is not yet used by the calculators. | *open* |
| F-12 | Medium | Verification of the 9 Engineering Lab, 11 Specialty and Digital Lab simulators relies on the author's own tests; several have no independent reference (`docs/VERIFICATION.md`). | *open* |

No Critical finding was identified among the areas audited. That is a statement about those areas only.

## 4. Mathematical risk by area (for ordering later work)

| Area | Risk | Why |
|---|---|---|
| Spectrum analyser, oscilloscope (module 3) | high | not audited; normalisation and resolution claims unchecked |
| Digital Communications Lab (module 17) | high | 3,351 lines, own FFT and shaping, not audited; BER by Monte Carlo had a Wilson interval (the first version of this line said none) but no exact interval, no test, and no engine implementation (added in P1-5) |
| Engineering Lab, Specialty simulators | medium | 20 simulators, partial independent checks |
| Smith chart | medium | existing tests; own complex arithmetic; matching solutions not re-verified |
| Bench receiver, AM, FM | low to medium | closed forms with tests; clipped-AM and rain fixed in 35.1.0 |
| Link Lab | low after this upgrade | independent reference now compares the production function |

## 5. Data preservation assessment

* The upgrade changes `src/core/bench-model.js` (`linkMath` result gains fields; none removed or renamed), `src/core/bench-defaults.js` (`feedT: 290` added), `src/core/units.js` (constants imported), `src/bench/link-lab.js`, `src/tools/answer-checker.js` (one panel added) and `src/all.js`, plus new files. `git diff main --stat -- src` shows no change to `src/review/review-store.js`, `src/learn/course-*.js`, `src/report/lab-report.js`, `src/sync/offline-sync.js`, `src/account/account.js`, `src/nav/model.js` or `src/practice/practice-ui.js`: the code that reads and writes the keys above.
* A saved bench state without `feedT` behaves as 290 K (`linkMath` default), which is the old behaviour.
* **Done (P0-3):** `npm run test:data` loads data written by the 35.1.0 build into the current build and checks display, preservation, the progress-file round trip with backup and restore, legacy migration, damaged values, and (with `OLD_DIST`) a differential and a downgrade run against 35.1.0 itself. The data is script-driven plus synthetic fills, **not a real person's**; see `docs/DATA_MIGRATION.md` for what is and is not covered, including two pre-existing behaviours that lose unreadable data.

## 6. Performance note (measured)

Single-file build size grew from 2,132.20 kB (gzip 673.72 kB) to 2,199.18 kB (gzip 699.82 kB): +67 kB raw, +26 kB gzip, for the engine, registry, reference data and panels. `npm run perf`
has not been re-run for this change; no load-time or runtime performance claim is made.
