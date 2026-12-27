# BER validation report: coherent uncoded BPSK in AWGN, empty blocks and one-sided confidence bounds

**Branch `upgrade/ber-validation`, from `upgrade/p1-4e-findings` (ff2f8ae). Nothing is pushed, merged, deployed or released.**

**No physical measurement was made. Gate G5 is NOT_RUN.** Everything below is a comparison of code with independent calculations (model verification), or a rehearsal with synthetic data. None of it says anything about a real receiver, instrument or channel. The numbers in the tables are copied by `validation/scripts/make_ber_report_tables.mjs` from the committed result directories; none was typed by hand.

Status words: **Implemented and tested** · **Implemented but unverified** · **Partially implemented** · **Blocked** · **Deferred** · **Not started** · **NOT_RUN** (a gate that needs data that does not exist).

## 1. Result in one paragraph

On the development set, 1,365 of 1,380 comparisons pass, 15 are not applicable (a dispersion test needs at least 100 expected errors per block; fewer exist in those 15 cells), none fails, and all 11 negative controls (a deliberately wrong implementation) are caught. The 37 faults injected one at a time into the BER modules are all detected, with the control quiet. The held-out set was evaluated once: 386 applicable comparisons pass, none fails, and **the run exited 1** because two negative controls reported "missed" on equivalent mutants that only the held-out set contains (a 45° cell where sin φ = cos φ, and a case at confidence 0.9999); the runner's control definitions were then corrected and the held-out set was **not** run again (section 7). The in-app workspace, the exports and imports, the baseband/SDR protocol, the importer, the uncertainty budget and the decision rule are implemented and tested with synthetic data only. The experiment itself (G5) has not been run, and this report makes no claim about it.

## 2. Provenance

| Item | Value |
|---|---|
| Starting point | `upgrade/p1-4e-findings` at `ff2f8ae` (356 unit tests in 20 files, 35 browser checks, 7 data checks, 54 engine cases / 626 values, equivalence passing) |
| References and frozen manifests committed | `a026d70` (the manuscript's two scripts unmodified and checksummed; the generator; development and held-out manifests; fixtures; no production code) |
| **Plan with the acceptance criteria T1–T12 frozen** | `bd244dd`, committed before any production output was compared with any fixture. The criteria were never changed; section 8 of the plan lists every other change with its reason |
| Production engine | `e55e0a5` onward (`src/engine/ber-validation.js`, `ber-records.js`, `ber-protocol.js`, `hash.js`, `ber-reference-*.js`; `src/tools/ber-validation-panel.js`) |
| Development evidence | revision `6cce51d`, clean tree, Node v22.23.5, linux x64 |
| Held-out evidence | revision `1016851`, clean tree, run once |
| Verification chain below | revision `1a3db8e` (the commit before the one that adds this report; the report commit changes only documents and one generated JSON file) |
| Reference stack | Python 3.12.3, numpy 2.3.5, scipy 1.17.0, mpmath 1.4.1 (60 digits); recorded in every `run.json` |

Disclosure: while the plan was being drafted I ran a few existing production functions to see the size of ordinary rounding error before fixing the tolerances. Those runs were not kept as evidence. The functions this task adds (`ber-validation.js` and the rest) did not exist before the freeze commit, so no output of the new code could have informed a criterion.

## 3. Gates

| Gate | Status | Evidence |
|---|---|---|
| G0 baseline and reproducible original failures | **Implemented and tested** | the numbers in section 2 (starting point); the manuscript's two scripts run with assertions on (exit 0; the extended output equals the manuscript's printed replay: `validation/reference/ber/`) |
| G1 references reproduced and cross-checked | **Implemented and tested** | every reference value is produced by at least two routes (NumPy/SciPy, 60-digit mpmath, a root finder on the binomial tail itself) and the generator stops if they disagree; digests in `validation/cases/ber/FIXTURE_SHA256SUMS`, verified by the runner (exit 2 on a mismatch) |
| G2 production engine within the frozen criteria; negative controls; held-out once | **Implemented and tested, with one disclosed exception** | development: 0 FAIL, controls 11/11 caught. Held-out: 0 FAIL but the run exited 1 (two equivalent-mutant controls, section 7) and was not repeated |
| G3 validation UI, exports/imports, integration and browser tests | **Implemented and tested** | 457 unit tests, 38 browser checks including three new ones (a seeded run with real counts, an unseeded run and Cancel, the in-page comparison with the reference at 320 px and axe) |
| G4 acquisition protocol, manifest, synthetic rehearsal, uncertainty pipeline | **Implemented and tested with SYNTHETIC data only** | `docs/validation/LAB_PROTOCOL.md`, `ber-protocol.js`, `ber_protocol_cli.mjs dryrun`; seven synthetic acquisitions exercise PASS, FAIL, INCONCLUSIVE |
| **G5 physical observations** | **NOT_RUN** | no hardware, no capture, no instrument, no calibration certificate, no operator exists in this project. The exact prerequisites are in `LAB_PROTOCOL.md` section 2. Nothing in this report is MEASURED_LAB |

## 4. Requirement status

| ID | Requirement (short) | Status | Evidence and what is missing |
|---|---|---|---|
| R01.1 | theory p for 4 original, 21 extended and 80 grid cases against SciPy erfc, ndtr, mpmath | Implemented and tested | 105 development rows PASS (T1); the held-out theory points PASS |
| R01.2 | deep tails keep a finite log-probability | Implemented and tested | 80 rows PASS (T2) |
| R01.3 | symmetry, p(90°) = ½, period 360°, 0 < p ≤ 1 | Implemented and tested | unit tests |
| R01.4 | E[K], P(K=0) with no underflow loss | Implemented and tested | T3 (105 + 41 rows) and T4 (101 rows) PASS |
| R01.5 | p(10 dB, 0°) ≈ 3.872e−6 | Implemented and tested | unit test |
| R01.6 | invalid inputs rejected, never turned into a number | Implemented and tested | unit tests for the development inputs; the runner's 19 held-out malformed inputs (T11) were all rejected |
| R01.7 | supplied bits and noise give identical decisions and counts | Implemented and tested | 14 fixtures, every element equal (T10) |
| R01.8 | Appendix A: 4 SNR values, pooled count inside the exact 99.9 % interval; empty fraction within 0.006 | Implemented and tested, with a disclosure | pooled counts come from bit-level simulation (table below). The empty-block fraction is computed from 100,000 AGGREGATE binomial draws (the manuscript's definition), labelled as such and **not** a bit-level result; the bit-level empty-block counts are reported for the 21 extended cells |
| R01.9 | 21 extended cells: pooled count, empty blocks, dispersion where Np ≥ 100 | Implemented and tested | 21 + 21 + 6 PASS, 15 not applicable |
| R01.10 | block streams independent; the mulberry32 hazard demonstrated, not present | Implemented and tested | unit test shows two neighbouring seeds of mulberry32 are the same sequence shifted; the new streams (SplitMix64-hashed xoshiro128**) share no words |
| R02.1 | one-sided Wald, Wilson, exact bounds, z = Φ⁻¹(C) | Implemented and tested | 87 rows × 4 quantities (z, Wald, Wilson, exact by beta quantile) PASS |
| R02.2 | k = 0 exact bound; Wald zero flagged | Implemented and tested | 2.9957e−5 at N = 100,000, 95 % |
| R02.3 | beta route and tail route agree | Implemented and tested | 87 rows × 2 quantities (tail route; beta against tail) PASS |
| R02.4 | exact coverage of the three bounds in 21 cells | Implemented and tested | 21 × (3 coverages + 3 thresholds + 3 other) PASS |
| R02.5 | N_detect, N_min | Implemented and tested | 51 N_detect rows, 21 N_detect neighbour checks, 18 N_min rows and 18 N_min neighbour checks, all equal exactly; N_min = 299,572 |
| R02.6 | edge definitions | Implemented and tested | unit tests |
| R02.7 | no fixed-N confidence for error-triggered stopping; a duplicated or bursty record shows the failure of the iid assumption | **Partially implemented** | the bursty/duplicated-record example and the dispersion gate are tested; the screen says N and the number of blocks are fixed before the run so the bounds hold for that design, but it has **no sentence about stopping at the first k errors** and there is no browser check of one. Open |
| R02.8 | negative controls | Implemented and tested on development; exit 1 on held-out (section 7) | development 11/11 caught; held-out 9/11, the two missed being equivalent mutants |
| R03.1 | fixed-N experiment screen with the stated outputs and a log plot with downward markers for zero counts | Implemented and tested | module 16 panel; browser checks |
| R03.2 | export of every block; re-import gives the identical analysis | Implemented and tested | unit and browser tests; tamper detection by SHA-256; a record not labelled SIMULATED is refused |
| R03.3 | chunked, cancel-safe, bounded; same seed same counts; unseeded run records its seed; cancelled block kept and not counted | Implemented and tested | unit and browser tests. **Not a Web Worker**: the runner yields between chunks on the main thread |
| R04.1 | frozen manifest with canonical digest and sign-off | Implemented and tested | a MEASUREMENT manifest cannot be frozen without named instruments, calibration identifiers and a person's sign-off |
| R04.2 | raw schema, importer, excluded and missing rows kept with reasons | Implemented and tested with SYNTHETIC data | JSON Schemas checked with ajv against real files and broken copies |
| R04.3 | uncertainty budget and guard-band decision | Implemented and tested with SYNTHETIC data | budget values in the dry-run manifest are labelled illustrative; correlated components are not supported |
| R04.4 | physical acquisition | **NOT_RUN** | prerequisites listed in `LAB_PROTOCOL.md` |


## 5. Commands run and their exit codes

Run in `/home/user/commlab`, Node v22.23.5, on the revisions named. All exit codes are as printed by the shell.

| Command | Revision | Exit | Result |
|---|---|---|---|
| `npx vitest run` | `1a3db8e` | 0 | 26 files, 457 tests passed (baseline 20 files, 356 tests) |
| `npm run build` | `1a3db8e` | 0 | multi-file, single-file and offline builds |
| `npm run test:e2e` | `1a3db8e` | 0 | 38 checks passed (baseline 35, plus 3 new BER checks) |
| `npm run test:data` | `1a3db8e` | 0 | 7 checks passed |
| `node validation/scripts/run_engine_validation.mjs` | `1a3db8e` | 0 | 54/54 cases, 626 values compared (unchanged) |
| `npm run test:equiv` | `1a3db8e` | 0 | 20 routes × 25 scripted steps identical across v34, the multi-file build and the single-file build (no new mask) |
| `git diff --check` | `1a3db8e` | 0 | |
| `node validation/scripts/run_ber_validation.mjs --set development --tier quick --require-clean` | `6cce51d` | 0 | 1,284 PASS; 8/8 controls caught |
| `node validation/scripts/run_ber_validation.mjs --set development --tier full --require-clean` | `6cce51d` | 0 | 1,365 PASS, 15 N/A, 0 FAIL; 11/11 controls caught (about 18 s) |
| `node validation/scripts/run_ber_validation.mjs --set heldout --tier full --require-clean` | `1016851` | **1** | 386 PASS, 4 N/A, 0 FAIL; 9/11 controls caught (section 7). Run once |
| `node validation/scripts/ber_fault_injection.mjs` | `6cce51d` tree | 0 | 37 of 37 faults detected, control `CONTROL_OK` |
| `node validation/scripts/ber_protocol_cli.mjs dryrun --out DIR` | `1a3db8e` tree | 0 | seven synthetic acquisitions (section 6) |

The browser checks, the schema test and the CI job (`.github/workflows/ci.yml`, job `ber-validation`) run the quick and full tiers and the dry run on every pull request; fault injection and the held-out set are not in CI (the first takes about ten minutes; the second is run once per frozen revision).

## 6. Synthetic rehearsal of the acquisition protocol (evidence class SYNTHETIC_ACQUISITION)

These acquisitions were generated by software from `ber-protocol.js`. They exercise the freeze, the importer, the uncertainty budget and the decision rule. They are not measurements.

| Synthetic acquisition | Decision | Why |
|---|---|---|
| data drawn from the model itself | PASS in all four configurations, never FAIL (ten seeds in the unit tests: false alarms bounded by α) | |
| a 1 dB implementation loss | FAIL in all four | interval and zone disjoint |
| 1 dB better than the ideal model | FAIL in all four | the Eb/N0 estimate must be checked |
| independent extra bit flips (1 %) | FAIL | |
| bursty errors (bursts of 40) | INCONCLUSIVE where the dispersion test can be made (at 6 dB); **PASS at 8 dB and 10 dB** where it cannot (fewer than 100 errors per block), carrying the caveat that independence is assumed; a manifest can require the check (`require_independence_check`) and then those become INCONCLUSIVE | a real limit of the method |
| a quarter of the blocks missing | INCONCLUSIVE | missing-data gate |
| no errors at all | an interval only, never a BER of zero; FAIL against the zone (the zero-error interval is far below it) | |

## 7. The held-out evaluation and its exit code 1

The held-out set (cells off the development grid, a repeat of the 10 dB cell with another seed, 48 further theory points, boundary bound rows, two bit fixtures, 19 malformed inputs) was run once at `1016851`: **386 PASS, 0 FAIL, 4 not applicable, and exit 1.** The exit code came from two negative controls that the runner counted as missed: NC2b (sin φ in place of cos φ) in 6 of 23 cells, and NC5 (confidence + 0.02) in 1 of 4 cases. The six cells are at φ = 45°, where sin φ = cos φ, and the case is at confidence 0.9999, which the control cannot exceed: in both the wrong code equals the right code, so no comparator could tell them apart. NC3 and NC4 had no applicable case in that set (0 of 0) and the runner of that revision stored them as caught; they were not exercised.

I then changed the runner's control definitions (not the production code, not a criterion T1–T12): equivalent cases are decided from the angle or the confidence alone and listed in the control's detail; a control with no applicable case is reported as not exercised. The plan's own rule says a held-out set that informs a change becomes development evidence, so **I did not run it again, and I do not claim that the changed runner exits 0 on it.** The committed held-out run is as it happened. `validation/results/ber/HELDOUT_EVALUATION.md` has the same account.

## 8. Findings

Defects and design problems found while doing this work. Each was reproduced by a test that failed first (or by a first comparison run), then fixed; nothing was fixed by moving a threshold.

| # | Finding | Where found | What was done |
|---|---|---|---|
| 1 | The existing seeded Monte Carlo (`src/engine/statistics.js`, used by the Digital Lab BER tab) draws from `mulberry32` (32-bit state): two seeds that differ by a multiple of its increment give the same sequence shifted, so blocks seeded that way are not independent. It is untouched (existing behaviour, out of this task's scope) | R01.10 unit test | the new engine uses SplitMix64-hashed xoshiro128** streams per (seed, block, tag); the hazard is demonstrated in a test. The old Digital Lab tab keeps `mulberry32` and should not be used for multi-block independence claims; listed in `TODO.md` |
| 2 | ln P(K = 0) for a phase offset beyond 90° (p within 1e−8 of 1) lost digits when computed through a rounded p: q = 1 − p = 2e−8 keeps only 8 digits, which moves N ln q by 5e−4 at N = 10⁵ | T3 comparison with the 60-digit reference | computed from the complement q = ½ erfc(−x) (`lnProbZeroErrorsBpsk`) |
| 3 | Wilson upper bound at k = N returned a value just below 1 | first comparison | returns 1 |
| 4 | a `−0` appeared in a log-probability | first comparison | normalised |
| 5 | `Math.cos(φ·π/180)` is 6e−17 instead of 0 at 90°, so p(90°) was not exactly ½, and a shifted angle (φ + 360°) gave a different cosine | property and periodicity tests | `cosDeg` reduces the angle by exact symmetries and returns exact 0, ±1 at multiples of 90° |
| 6 | The reference generator computed α as `1 − c` in a double before converting to a decimal, so exact ties in N_detect (for example p = 0.9) were wrong | first comparison showed the disagreement; the application was right | generator corrected with exact decimal arithmetic, all four fixture files regenerated; the first fixtures remain in git (`a026d70`); change-log row in the plan |
| 7 | My acquisition decision rule measured the block dispersion around the model mean, so a real implementation loss was reported as correlated errors | three of my own unit tests failed | now measured around the observed mean with B − 1 degrees of freedom; the burst generator's mean was also wrong and was corrected |
| 8 | `MIN_SIMULABLE_P` was declared and documented but not used | review | `simulabilityWarning` and a `warnings` field, with a test |
| 9 | Three of 20 injected faults survived the first run (a direct `ln P(K=0)` comparison was missing, the recorded seed was not checked, and a noise stream sharing the bit stream is statistically invisible); four of 17 protocol faults survived | fault injection | checks added without changing any tolerance (a labelled regression-anchor test fixes exact per-block counts for three seeds, because the shared-stream fault cannot be seen statistically); second runs 20/20 and 17/17, and the final run 37/37 |
| 10 | the independence of errors cannot be tested below about 100 errors per block, and bursty data then PASS | synthetic dry run | the caveat is printed with the result and a manifest can forbid it (`require_independence_check`) |
| 11 | negative controls that hold for the development set can be vacuous or equivalent in another set | held-out run | section 7 |

## 9. Limitations

* **Ideal model only.** Uncoded coherent BPSK, real AWGN of known variance, perfect timing, a constant known phase, independent decisions, fixed N. Nothing here covers filtering, ISI, timing and carrier recovery, quantisation, fading, coding or interference.
* **Simulated bounds are not statements about a physical receiver.** A zero count is not a BER of zero; a 95 % bound describes the procedure, not this run.
* **Statistical tests have limited power.** In cells with fewer than about one expected error per run (12 dB, 0°: 0.09 expected errors in 10⁷ decisions) a pass means only "no contradiction". The 3 dB noise error is detectable in all 21 cells; smaller errors are not claimed to be.
* **The family-wise rule** (1 % over all tests, Bonferroni) was fixed in advance; with 52 development tests a correct implementation still has a small chance of a failure on a given seed set, and a failure would have been investigated, not rerun until green.
* **The run is on the main thread** (cooperative chunks, cancellable). A Web Worker is not implemented.
* **Uncertainty budget:** components are assumed independent; there is no timing, filtering or ISI term; the acceptance-zone quantiles come from 20,000 seeded draws (a few tenths of a percent of noise). The dry-run budget values are illustrative, not instrument figures.
* **R02.7 is partial** (section 4).
* **The software cannot verify that an instrument existed or was calibrated.** MEASURED_LAB means "declared with the required traceability and every check the software can make passed".
* **The in-page comparison** covers 231 values (21 cells × 9 quantities, 12 bounds, 6 sizes) from the development reference only; the held-out reference is not shipped in the app.
* The Es/N0 shortcut in the Bench is unchanged (decision 5: disclosure only), and the older Digital Lab BER tab is unchanged.

## 10. What a physical experiment needs (gate G5)

1. A transmit and receive path (an SDR pair, or a baseband loopback with an adjustable noise source) that sends a stored bit pattern and stores hard decisions.
2. A way to set **and measure** Eb/N0 (signal power, and noise power in a known equivalent noise bandwidth), with calibrated instruments and certificate identifiers.
3. A way to set or measure the carrier phase offset, or to state a residual.
4. Named instruments with calibration validity dates, and a named operator and reviewer for the sign-off.
5. Disk space for the raw captures and their SHA-256 values.
6. Any radiated transmission authorised, or a cabled or shielded loopback.

Then follow `docs/validation/LAB_PROTOCOL.md`: fill in the manifest, freeze it before looking at data, acquire all blocks (zero-error blocks are data), exclude only by a rule in the manifest, import with the CLI, read the decisions. Until that is done, G5 stays NOT_RUN.

## 11. Evidence tables (generated)

Regenerate with `node validation/scripts/make_ber_report_tables.mjs`. The "Appendix A" and "extended grid" tables below are the manuscript-ready results, each row traceable to a seed, a ledger row and a run directory; the "Exit" column and the control counts are exactly those of the runs listed in section 5.

### Runs (every row of every table below comes from these committed directories)

Exit codes are those printed by the commands in the run log of the report; the runners of the first revisions did not store the code in `run.json`, so the column is derived from the counts (FAIL = 0 and no missed control gives 0).

| Run directory | Revision | Set / tier | Clean tree | Comparisons | PASS | FAIL | N/A | Negative controls caught | Missed | Not exercised | Exit |
|---|---|---|---|---|---|---|---|---|---|---|---|
| `20261227T072729Z-10168515-heldout-full` | `1016851` | heldout / full | yes | 390 | 386 | 0 | 4 | 9 of 11 | 2 | n/a (not recorded by that runner) | 1 |
| `20261227T073019Z-6cce51d4-development-full` | `6cce51d` | development / full | yes | 1380 | 1365 | 0 | 15 | 11 of 11 | 0 | 0 | 0 |
| `20261227T073019Z-6cce51d4-development-quick` | `6cce51d` | development / quick | yes | 1284 | 1284 | 0 | 0 | 8 of 8 | 0 | 0 | 0 |

### Comparisons by requirement and criterion (development, full tier, `6cce51d`)

| Requirement | Criterion | Quantity | Rows | PASS | N/A | FAIL |
|---|---|---|---|---|---|---|
| R01.1 | T1 | p | 105 | 105 | 0 | 0 |
| R01.2 | T2 | ln p | 80 | 80 | 0 | 0 |
| R01.4 | T3 | ln P(K=0) from p alone, lnProbZeroErrors(N, p) | 41 | 41 | 0 | 0 |
| R01.4 | T3 | ln P(K=0) | 105 | 105 | 0 | 0 |
| R01.4 | T4 | E[K] = N p | 80 | 80 | 0 | 0 |
| R01.4 | T4 | E[K] | 21 | 21 | 0 | 0 |
| R01.7 | T10 | error count | 14 | 14 | 0 | 0 |
| R01.7 | T10 | sign decisions (every element) | 14 | 14 | 0 | 0 |
| R01.8 | statistical (manuscript Appendix A) | empty-block fraction of 100,000 AGGREGATE binomial draws (not bit-level) | 4 | 4 | 0 | 0 |
| R01.8 | statistical (manuscript Appendix A) | pooled errors in 100 blocks x 100,000 bit-level decisions | 4 | 4 | 0 | 0 |
| R01.9 | statistical (family-wise, VALIDATION_PLAN section 4) | blocks with zero errors (all retained) | 21 | 21 | 0 | 0 |
| R01.9 | statistical (family-wise, VALIDATION_PLAN section 4) | dispersion of block counts (independence check) | 6 | 6 | 0 | 0 |
| R01.9 | statistical (family-wise, VALIDATION_PLAN section 4) | dispersion of block counts | 15 | 0 | 15 | 0 |
| R01.9 | statistical (family-wise, VALIDATION_PLAN section 4) | pooled errors | 21 | 21 | 0 | 0 |
| R02.1 | T5 | Wald upper bound | 87 | 87 | 0 | 0 |
| R02.1 | T5 | Wilson upper bound | 87 | 87 | 0 | 0 |
| R02.1 | T5 | z (one-sided) | 87 | 87 | 0 | 0 |
| R02.1 | T6 | exact upper bound (beta quantile) | 87 | 87 | 0 | 0 |
| R02.2 | T5 | zero errors at positive p: Wald bound is 0 and flagged; theoretical p > 0 | 2 | 2 | 0 | 0 |
| R02.2 | T6 | exact upper bound after zero errors | 2 | 2 | 0 | 0 |
| R02.3 | T6 | beta route vs tail route | 87 | 87 | 0 | 0 |
| R02.3 | T6 | exact upper bound (bisection on the binomial tail) | 87 | 87 | 0 | 0 |
| R02.3 | T7 | exact coverage, series vs incomplete beta | 21 | 21 | 0 | 0 |
| R02.4 | T7 | coverage of the one-sided exact bound | 21 | 21 | 0 | 0 |
| R02.4 | T7 | coverage of the one-sided wald bound | 21 | 21 | 0 | 0 |
| R02.4 | T7 | coverage of the one-sided wilson bound | 21 | 21 | 0 | 0 |
| R02.4 | T7 | exact coverage >= 0.95 | 21 | 21 | 0 | 0 |
| R02.4 | T7 | probability mass beyond the summed support | 21 | 21 | 0 | 0 |
| R02.4 | T8 | smallest error count whose exact bound reaches p | 21 | 21 | 0 | 0 |
| R02.4 | T8 | smallest error count whose wald bound reaches p | 21 | 21 | 0 | 0 |
| R02.4 | T8 | smallest error count whose wilson bound reaches p | 21 | 21 | 0 | 0 |
| R02.5 | T9 | N_detect neighbours verified | 21 | 21 | 0 | 0 |
| R02.5 | T9 | N_detect | 51 | 51 | 0 | 0 |
| R02.5 | T9 | N_min (zero-count upper bound <= target) | 18 | 18 | 0 | 0 |
| R02.5 | T9 | N_min neighbours | 18 | 18 | 0 | 0 |
| R03.2 | completeness | all planned blocks retained (empty ones included), each with N decisions; totals consistent; the seed used is the manifest seed and is recorded as given | 25 | 25 | 0 | 0 |
| R03.3 | T12 | same seed, same count; any chunk size | 1 | 1 | 0 | 0 |

### Largest residual-to-tolerance ratios (a ratio of 1 would be the tolerance; development, full tier)

| Criterion and quantity | Case | Residual | Ratio |
|---|---|---|---|
| statistical (manuscript Appendix A) empty-block fraction of 100,000 AGGREGATE binomial draws (not bit-level) | ORIG-10dB | 0.002117 | 0.353 |
| T2 ln p | TH-40dB-60deg | 1.364e-12 | 0.251 |
| T3 ln P(K=0) | TH-12dB-60deg | 2.075e-11 | 0.0844 |
| T4 E[K] = N p | TH-30dB-60deg | 5.402e-119 | 0.0465 |
| T4 E[K] | EXT-6dB-0deg | 1.384e-11 | 0.0289 |
| T6 beta route vs tail route | UB-k50000-N100000-c0.95 | 4.401e-12 | 0.00876 |
| T6 exact upper bound (bisection on the binomial tail) | UB-k50000-N100000-c0.95 | 4.388e-12 | 0.00873 |
| T5 Wilson upper bound | UB-k0-N100000-c0.99 | 1.491e-19 | 0.00275 |
| T1 p | TH-12dB-120deg | 2.220e-16 | 0.00222 |
| T5 z (one-sided) | UB-k0-N100000-c0.99 | 3.109e-15 | 0.00134 |
| T6 exact upper bound (beta quantile) | UB-k1-N100000-c0.95 | 5.010e-17 | 0.00106 |
| T5 Wald upper bound | UB-k1-N10-c0.99 | 3.331e-16 | 0.00104 |

### Manuscript Appendix A: 4 SNR values, 100 blocks of 100,000 bit-level decisions each (development, full tier)

Intervals: the exact binomial 99.9 % prediction interval for the pooled count; empty fractions come from 100,000 AGGREGATE binomial draws (the adapter; not a bit-level result) and are compared within the manuscript's 0.006.

| Eb/N0 (dB) | Theory p | Decisions | Expected errors | Observed errors | Observed BER | 99.9 % interval of the count | Inside | Empty fraction (aggregate draws) vs theory P(K=0) | Seed |
|---|---|---|---|---|---|---|---|---|---|
| 0 | 0.07865 | 10,000,000 | 786496 | 785,203 | 0.07852 | [783,696, 789,298] | PASS | 0 vs 0 (PASS) | 20270000 |
| 4 | 0.0125 | 10,000,000 | 125008 | 125,087 | 0.01251 | [123,854, 126,166] | PASS | 0 vs 0 (PASS) | 20270001 |
| 8 | 1.909e-4 | 10,000,000 | 1909.08 | 1,882 | 1.882e-4 | [1,767, 2,054] | PASS | 0 vs 5.107e-9 (PASS) | 20270002 |
| 10 | 3.872e-6 | 10,000,000 | 38.7211 | 37 | 3.700e-6 | [20, 61] | PASS | 0.6768 vs 0.6789 (PASS) | 20270003 |

### Extended grid: 21 cells, 100 blocks of 100,000 bit-level decisions each (development, full tier)

| Eb/N0 (dB) | φ (°) | p | Expected errors | Observed | Deviation (σ) | Empty blocks | Dispersion statistic [interval] | Decisions (pooled / empty / dispersion) |
|---|---|---|---|---|---|---|---|---|
| 6 | 0 | 0.002388 | 23882.9 | 23,877 | -0.0383 | 0 | 83.78 [55.63, 161.5] (df 100) | PASS / PASS / PASS |
| 6 | 15 | 0.003209 | 32094.4 | 32,483 | 2.17 | 0 | 109.3 [55.63, 161.5] (df 100) | PASS / PASS / PASS |
| 6 | 30 | 0.007269 | 72690.1 | 73,218 | 1.97 | 0 | 105 [55.63, 161.5] (df 100) | PASS / PASS / PASS |
| 7 | 0 | 7.727e-4 | 7726.75 | 7,671 | -0.634 | 0 | not applicable (Np < 100) | PASS / PASS / NOT_APPLICABLE |
| 7 | 15 | 0.001114 | 11135.4 | 11,198 | 0.594 | 0 | 102.8 [55.63, 161.5] (df 100) | PASS / PASS / PASS |
| 7 | 30 | 0.003055 | 30546 | 30,668 | 0.699 | 0 | 93.13 [55.63, 161.5] (df 100) | PASS / PASS / PASS |
| 8 | 0 | 1.909e-4 | 1909.08 | 1,931 | 0.502 | 0 | not applicable (Np < 100) | PASS / PASS / NOT_APPLICABLE |
| 8 | 15 | 3.003e-4 | 3003.47 | 2,996 | -0.136 | 0 | not applicable (Np < 100) | PASS / PASS / NOT_APPLICABLE |
| 8 | 30 | 0.001048 | 10475.1 | 10,468 | -0.0696 | 0 | 126.7 [55.63, 161.5] (df 100) | PASS / PASS / PASS |
| 9 | 0 | 3.363e-5 | 336.272 | 325 | -0.615 | 9 | not applicable (Np < 100) | PASS / PASS / NOT_APPLICABLE |
| 9 | 15 | 5.906e-5 | 590.631 | 580 | -0.437 | 0 | not applicable (Np < 100) | PASS / PASS / NOT_APPLICABLE |
| 9 | 30 | 2.784e-4 | 2784.3 | 2,723 | -1.16 | 0 | not applicable (Np < 100) | PASS / PASS / NOT_APPLICABLE |
| 10 | 0 | 3.872e-6 | 38.7211 | 37 | -0.277 | 69 | not applicable (Np < 100) | PASS / PASS / NOT_APPLICABLE |
| 10 | 15 | 7.810e-6 | 78.1025 | 69 | -1.03 | 49 | not applicable (Np < 100) | PASS / PASS / NOT_APPLICABLE |
| 10 | 30 | 5.376e-5 | 537.556 | 535 | -0.11 | 1 | not applicable (Np < 100) | PASS / PASS / NOT_APPLICABLE |
| 11 | 0 | 2.613e-7 | 2.61307 | 2 | -0.379 | 98 | not applicable (Np < 100) | PASS / PASS / NOT_APPLICABLE |
| 11 | 15 | 6.272e-7 | 6.27214 | 8 | 0.69 | 92 | not applicable (Np < 100) | PASS / PASS / NOT_APPLICABLE |
| 11 | 30 | 6.946e-6 | 69.4608 | 68 | -0.175 | 53 | not applicable (Np < 100) | PASS / PASS / NOT_APPLICABLE |
| 12 | 0 | 9.006e-9 | 0.0900601 | 0 | -0.3 | 100 | not applicable (Np < 100) | PASS / PASS / NOT_APPLICABLE |
| 12 | 15 | 2.690e-8 | 0.26904 | 0 | -0.519 | 100 | not applicable (Np < 100) | PASS / PASS / NOT_APPLICABLE |
| 12 | 30 | 5.418e-7 | 5.4185 | 6 | 0.25 | 94 | not applicable (Np < 100) | PASS / PASS / NOT_APPLICABLE |

### Held-out set, evaluated once (`1016851`; see HELDOUT_EVALUATION.md)

| Cell | Eb/N0 (dB) | φ (°) | p | Expected errors | Observed | Deviation (σ) | Empty blocks | Pooled / empty / dispersion |
|---|---|---|---|---|---|---|---|---|
| HO-EXT-8p5dB-22p5deg | 8.5 | 22.5 | 2.541e-4 | 2540.92 | 2,480 | -1.21 | 0 | PASS / PASS / NOT_APPLICABLE |
| HO-EXT-9p5dB-10deg | 9.5 | 10 | 1.606e-5 | 160.644 | 139 | -1.71 | 27 | PASS / PASS / NOT_APPLICABLE |
| HO-EXT-11p5dB-45deg | 11.5 | 45 | 8.551e-5 | 855.105 | 843 | -0.414 | 0 | PASS / PASS / NOT_APPLICABLE |
| HO-EXT-5dB-0deg | 5 | 0 | 0.005954 | 59538.7 | 59,212 | -1.34 | 0 | PASS / PASS / PASS |
| HO-EXT-10dB-0deg-repeat | 10 | 0 | 3.872e-6 | 38.7211 | 47 | 1.33 | 64 | PASS / PASS / NOT_APPLICABLE |

### Negative controls (heldout, full, `1016851`)

| Control | What the wrong implementation does | Caught / applicable cases | Result |
|---|---|---|---|
| NC1a | 3 dB noise-scaling error: p computed at Eb/N0 - 3 dB, compared with T1 | 25 / 25 | caught |
| NC2a | wrong phase factor: cos^2(phi) instead of cos(phi) in the erfc argument | 23 / 23 | caught |
| NC2b | wrong phase factor: sin(phi) instead of cos(phi) | 17 / 23 | MISSED |
| NC3 | a zero error count taken as an exact BER of 0 (compared with the theoretical p > 0 of the stress cells) | 0 / 0 | NOT EXERCISED: no applicable case in this set (the runner of that revision stored it as caught; read it as not exercised) |
| NC4 | two-sided z = 1.96 used for a one-sided 95 % Wald bound | 0 / 0 (1 row(s) excluded as equivalent: the Wald bound is clamped to 1 for either z, so no comparator could tell the two apart) | NOT EXERCISED: no applicable case in this set (the runner of that revision stored it as caught; read it as not exercised) |
| NC5 | wrong confidence level: the exact bound at confidence + 0.02 | 3 / 4 | MISSED |
| NC6 | one corrupted noise sample forcing one decision to flip: the exact comparator must report exactly that one mismatch in every fixture | 2 / 2 | caught |
| NC7 | wrong tie convention (sign(0) = -1): the tie fixture must fail | 1 / 1 | caught |
| NC1b | 3 dB noise-scaling error in the SIMULATION (Eb/N0 - 3 dB), pooled count tested against the correct interval, first three cells with >= 1000 expected pooled errors | 2 / 2 | caught |
| NC2c | wrong phase factor in the SIMULATION (phi' with cos phi' = cos^2 phi), same cells that have a phase offset | 1 / 1 | caught |
| NC8 | empty blocks omitted: the BER from the non-empty blocks only, tested against the pooled interval, in the simulated cells where the effect is larger than the interval | 1 / 1 (not applicable (listed, not hidden): HO-EXT-8p5dB-22p5deg: no empty block was observed, so the wrong estimator equals the right one | HO-EXT-9p5dB-10deg: the wrong estimate's expectation 201.0 lies inside the interval [120,204] (effect 25.1 %) | HO-EXT-11p5dB-45deg: no empty block was observed, so the wrong estimator equals the right one | HO-EXT-5dB-0deg: no empty block was observed, so the wrong estimator equals the right one) | caught |

### Negative controls (development, full, `6cce51d`)

| Control | What the wrong implementation does | Caught / applicable cases | Result |
|---|---|---|---|
| NC1a | 3 dB noise-scaling error: p computed at Eb/N0 - 3 dB, compared with T1 | 51 / 51 | caught |
| NC2a | wrong phase factor: cos^2(phi) instead of cos(phi) in the erfc argument | 38 / 38 | caught |
| NC2b | wrong phase factor: sin(phi) instead of cos(phi) | 38 / 38 | caught |
| NC3 | a zero error count taken as an exact BER of 0 (compared with the theoretical p > 0 of the stress cells) | 2 / 2 | caught |
| NC4 | two-sided z = 1.96 used for a one-sided 95 % Wald bound | 20 / 20 (1 row(s) excluded as equivalent: the Wald bound is clamped to 1 for either z, so no comparator could tell the two apart) | caught |
| NC5 | wrong confidence level: the exact bound at confidence + 0.02 | 63 / 63 | caught |
| NC6 | one corrupted noise sample forcing one decision to flip: the exact comparator must report exactly that one mismatch in every fixture | 10 / 10 | caught |
| NC7 | wrong tie convention (sign(0) = -1): the tie fixture must fail | 1 / 1 | caught |
| NC1b | 3 dB noise-scaling error in the SIMULATION (Eb/N0 - 3 dB), pooled count tested against the correct interval, first three cells with >= 1000 expected pooled errors | 3 / 3 | caught |
| NC2c | wrong phase factor in the SIMULATION (phi' with cos phi' = cos^2 phi), same cells that have a phase offset | 2 / 2 | caught |
| NC8 | empty blocks omitted: the BER from the non-empty blocks only, tested against the pooled interval, in the simulated cells where the effect is larger than the interval | 6 / 6 (not applicable (listed, not hidden): EXT-6dB-0deg: no empty block was observed, so the wrong estimator equals the right one | EXT-6dB-15deg: no empty block was observed, so the wrong estimator equals the right one | EXT-6dB-30deg: no empty block was observed, so the wrong estimator equals the right one | EXT-7dB-0deg: no empty block was observed, so the wrong estimator equals the right one | EXT-7dB-15deg: no empty block was observed, so the wrong estimator equals the right one | EXT-7dB-30deg: no empty block was observed, so the wrong estimator equals the right one | EXT-8dB-0deg: no empty block was observed, so the wrong estimator equals the right one | EXT-8dB-15deg: no empty block was observed, so the wrong estimator equals the right one | EXT-8dB-30deg: no empty block was observed, so the wrong estimator equals the right one | EXT-9dB-0deg: the wrong estimate's expectation 348.3 lies inside the interval [270,407] (effect 3.6 %) | EXT-9dB-15deg: no empty block was observed, so the wrong estimator equals the right one | EXT-9dB-30deg: no empty block was observed, so the wrong estimator equals the right one | EXT-10dB-30deg: the wrong estimate's expectation 540.1 lies inside the interval [453,626] (effect 0.5 %) | EXT-12dB-0deg: every block was empty, the wrong estimator is undefined | EXT-12dB-15deg: every block was empty, the wrong estimator is undefined) | caught |

### Fault injection (faults added one at a time to a copy of the code; the working tree is never modified)

| File | Faults | Detected | Survived | Control |
|---|---|---|---|---|
| `run1-20-mutants-3-survivors.json` | 20 | 17 | M12, M14, M19 | CONTROL_OK |
| `run1-protocol-records-hash-17-mutants-4-survivors.json` | 17 | 13 | P04, P05, P09, R01 | CONTROL_OK |
| `run2-20-mutants-0-survivors.json` | 20 | 20 | none | CONTROL_OK |
| `run2-protocol-records-hash-17-mutants-0-survivors.json` | 17 | 17 | none | CONTROL_OK |
| `run3-final-37-mutants-0-survivors-at-6cce51d.json` | 37 | 37 | none | CONTROL_OK |


## 12. Files

| Path | Role |
|---|---|
| `docs/validation/VALIDATION_PLAN.md` | requirements, FROZEN criteria T1–T12, statistical rules, held-out design, gates, change log |
| `docs/validation/LAB_PROTOCOL.md`, `UNCERTAINTY_BUDGET.md`, `DATA_DICTIONARY.md` | the protocol, the budget method, the field definitions |
| `validation/reference/ber/` | the manuscript's scripts (unmodified), the independent generator, replay logs |
| `validation/cases/ber/`, `validation/reference_cases/ber-*` | frozen manifests, reference values, bit fixtures, digests |
| `validation/scripts/` | `run_ber_validation.mjs`, `ber_fault_injection.mjs`, `ber_protocol_cli.mjs`, `make_ber_report_tables.mjs`, `export_ber_reference_compact.mjs` |
| `validation/schemas/` | JSON Schemas of the manifest, raw acquisition, run record and ledger row |
| `validation/protocol/` | the dry-run manifest and the measurement template (which cannot be frozen until filled in) |
| `validation/results/ber/` | run directories (ledger, controls, simulations, checksums), the held-out note, fault-injection results |
| `src/engine/ber-*.js`, `hash.js`, `src/tools/ber-validation-panel.js` | the production code |
