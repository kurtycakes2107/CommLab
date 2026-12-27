# BER validation plan: requirements, traceability and FROZEN acceptance criteria

Scope of this document: the coherent uncoded BPSK/AWGN bit-error and one-sided-confidence-bound validation specified in the manuscript
"CommsLab: when zero bit errors mislead in a coherent BPSK simulation" (research draft) and its Appendices A to C. The manuscript is a
**draft whose reference model was evaluated independently of the application**. Here its numbers are used as hypotheses and as a benchmark,
never as proof that the production code, an instrument or a deployed system passed.

**Freeze statement.** The criteria in sections 3 and 4 were written, and this file was committed, **before** any production output was
compared with any fixture (commit recorded in the validation report). A criterion is changed only with a dated entry in section 8 that says
why, and the old value is kept. No threshold is changed to make an implementation pass.

## 1. Definitions used throughout

| Term | Meaning here |
|---|---|
| Model verification | comparing calculations made under identical assumptions (code against an independent computation). Everything in gates G1 to G3. |
| Experimental validation | comparing predictions with observations of a real system. Gate G5. **Not performed.** |
| Evidence classes | `REFERENCE_NUMERICAL` (independent Python, mpmath), `APP_NUMERICAL` (the production engine), `SYNTHETIC_ACQUISITION` (rehearsal data from a simulator, labelled), `MEASURED_LAB` / `MEASURED_FIELD` (real instrument data; none exists) |
| Decision statuses | `PASS`, `FAIL`, `INCONCLUSIVE`, `NOT_RUN`, `NOT_APPLICABLE` |
| Bit-level simulation | each decision is a drawn bit, a drawn Gaussian, a decision and a count. A binomial draw of an error count is a different thing (the "fast adapter") and is never reported as a bit-level result. |
| Independent unit | one block of N independent decisions. Decisions inside a block are not resampled as if they were separate experiments. |

Model conventions (frozen): bipolar s = ±1, Eb = 1, γ = 10^(Eb/N0 dB / 10), real decision noise variance σ² = 1/(2γ) per real dimension,
y = s cos φ + n, decision +1 if y ≥ 0, p = ½ erfc(√γ cos φ) = Φ(−√(2γ) cos φ), φ in degrees. Scope: ideal, uncoded, coherent, perfect timing,
constant known phase, known noise variance, independent decisions, fixed N. Outside that scope none of the results below applies.

## 2. Requirement-to-test matrix

`Where` names the production code, `Test` the automated check, `Evidence` the class of the comparison. The status column is filled in by
the validation report from actual runs; this plan does not claim any of it.

| ID | Requirement | Where | Test / runner section | Evidence |
|---|---|---|---|---|
| R01.1 | Theoretical p for the 4 original, 21 extended and 80 grid cases agrees with SciPy erfc, SciPy ndtr and 60-digit mpmath | `berBpskPhase` | `tests/engine/ber-validation.test.js`; runner `theory` | REFERENCE_NUMERICAL vs APP_NUMERICAL |
| R01.2 | Deep tails keep a finite log-probability; no silent underflow to 0 | `lnBerBpskPhase` | same, cases with p < 1e-300 | same |
| R01.3 | ±phase symmetry; p(0°) < p(30°); p(90°) = ½ exactly; p(180°) near 1; 0 < p ≤ 1 where representable; period 360° | `cosDeg`, `berBpskPhase` | unit tests | PROPERTY |
| R01.4 | E[K] = Np; P(K=0) = exp(N log1p(−p)) with no underflow loss in the log | `expectedErrors`, `lnProbZeroErrors` | runner `theory` | REFERENCE_NUMERICAL |
| R01.5 | p(10 dB, 0°) ≈ 3.872e−6 | `berBpskPhase` | unit test | LIBRARY |
| R01.6 | Invalid inputs (NaN, ±Infinity, strings with units, radians where degrees are required, N < 1, non-integer N, k > N, confidence outside (0,1), percentages) are rejected, never turned into a number | all checks | unit tests (development); held-out `malformed` list | PROPERTY |
| R01.7 | For SUPPLIED bits and noise, every sign decision and the error count equal the reference exactly | `decideBlock` | 10 fixtures × 1000 symbols + 4 hand-made tie/no-noise fixtures | REFERENCE_NUMERICAL |
| R01.8 | Original Appendix A: 4 SNR values, 100 blocks × 100,000 bit-level decisions: pooled error count inside the reference exact binomial prediction interval; empty-block fraction of 100,000 binomial block draws within 0.006 of P(K=0) | `runBlocks`, `makeBinomialSampler` | runner `appendix_a` (full sweep) | APP_NUMERICAL vs REFERENCE_NUMERICAL |
| R01.9 | 21 extended cells, 100 blocks × 100,000 bit-level decisions each: pooled count and number of empty blocks inside their prediction intervals; dispersion inside its interval where Np ≥ 100 | `runBlocks`, `summariseRun` | runner `extended_simulation` (full sweep) | same |
| R01.10 | Block streams are independent: a stream seeded for block b shares no draws with block b+1; the former mulberry32 overlap hazard is demonstrated and not present | `makeStream` | unit tests | PROPERTY |
| R02.1 | One-sided Wald, Wilson and exact upper bounds agree with the references for 87 development (k, N, confidence) rows, z = Φ⁻¹(C) (never 1.96) | `waldUpper`, `wilsonUpper`, `exactUpper` | unit tests; runner `upper_bounds` | REFERENCE_NUMERICAL |
| R02.2 | k = 0: exact bound = −expm1(ln α / N) = 2.9957e−5 at N = 100,000, 95 %; Wald bound 0 is flagged as a failure of the approximation | `exactUpper`, `upperBounds` | unit tests | REFERENCE_NUMERICAL |
| R02.3 | The exact bound by beta quantile and by bisection on the binomial tail agree to 1e−9 (relative) | `exactUpper`, `exactUpperByTail` | unit tests; runner | PROPERTY |
| R02.4 | Exact coverage of the three bounds for the 21 cells agrees with the reference to 1e−9; exact coverage ≥ 0.95 up to 1e−9; Wald and Wilson coverage are reported even where they are low; mass beyond the summed support is reported | `coverageOfBounds` | unit tests; runner `coverage` | REFERENCE_NUMERICAL |
| R02.5 | N_min (zero-count upper bound ≤ target; 299,572 for 1e−5 at 95 %) and N_detect (21 cells and the table) equal the reference integers; neighbours verified | `nMinZeroCount`, `nDetect` | unit tests; runner `sizing` | REFERENCE_NUMERICAL |
| R02.6 | Edge definitions: k = 0, k = N, p = 0 (N_detect infeasible), p = 1 (N_detect 1), α bounds | all | unit tests | PROPERTY |
| R02.7 | No fixed-N confidence is attached to error-triggered stopping; a duplicated or bursty record shows the failure of the iid assumption | `burstySequenceExample`; UI wording | unit test; e2e | PROPERTY |
| R02.8 | Negative controls fail the comparator: 3 dB noise-scaling error, wrong phase factor (cos² or sin), a zero count used as an exact BER, two-sided z = 1.96, omitting empty blocks, a simulated count presented as measured | runner `negative_controls` | runner (full) | NEGATIVE_CONTROL |
| R03.1 | A fixed-N experiment screen with controls for Eb/N0, phase, N, number of blocks and seed; shows theory p, k/N per block, E[K], P(K=0), the three bounds with their coverage, N_min and N_detect; a log plot where a zero count is a downward marker at its upper limit labelled k/N and no small BER point is invented | UI | e2e | APP |
| R03.2 | Export of every block (including zero-error blocks) with seed, N, noise convention, phase and all bounds at full precision; an exported file re-imports to an identical analysis | UI + `ber-records.js` | e2e + unit | APP_NUMERICAL |
| R03.3 | Chunked, cancel-safe, bounded run; progress shows real counts; repeat with a seed gives the same counts; an unseeded run records the seed it drew; the denominator is the exact number of decisions evaluated; a cancelled block is kept and not counted | `runBlocks` | unit tests; e2e | PROPERTY |
| R04.1 | Frozen acquisition manifest with canonical digest, sign-off field, planned counts and criteria | `ber-protocol.js` | unit tests | PROTOCOL |
| R04.2 | Versioned raw-data schema; importer rejects length/alignment mismatches, keeps raw files and checksums, keeps excluded and missing rows with reasons | `ber-protocol.js` | unit tests with synthetic fixtures (missing blocks, zero errors, deliberate errors, correlated errors) | SYNTHETIC_ACQUISITION |
| R04.3 | Uncertainty budget and the predicted-p interval; probabilistic comparison with dispersion allowed; guard-band decision PASS / FAIL / INCONCLUSIVE | `ber-protocol.js`, `UNCERTAINTY_BUDGET.md` | unit tests | SYNTHETIC_ACQUISITION |
| R04.4 | A physical acquisition is **NOT_RUN** with the exact missing prerequisites | `LAB_PROTOCOL.md`, report | report | NOT_RUN |

## 3. FROZEN numerical acceptance criteria (comparisons of the production code with the references)

Let eps = 2.220446049250313e−16. Every tolerance below is justified by the rounding of the inputs or by the precision the manuscript states.

| ID | Quantity | Rule |
|---|---|---|
| T1 | theory p, every case | \|p_app − p_ref\| ≤ 1e−13 against SciPy erfc, SciPy ndtr and mpmath (the manuscript's criterion) |
| T2 | ln p where p_ref > 0 in the log domain | \|ln p_app − ln p_ref\| ≤ 1e−12 + 8·eps·x², x = √γ cos φ (the rounding of γ and x moves ln p by about 6·eps·x²) |
| T3 | ln P(K=0) | \|Δ\| ≤ (1e−12 + 8·eps·x²)·max(1, \|ln P0_ref\|) |
| T4 | E[K] = Np | relative ≤ 1e−12 plus the effect of T2 on p |
| T5 | Wald and Wilson bounds | relative ≤ 1e−12 |
| T6 | exact bound, beta route and tail route, against mpmath | relative ≤ 1e−9 each; and the two routes against each other ≤ 1e−9 (the manuscript's 1e−9) |
| T7 | coverage of the three bounds | absolute ≤ 1e−9 against the 60-digit sum; exact coverage ≥ 0.95 − 1e−9 |
| T8 | coverage thresholds j (smallest error count whose bound reaches p) | equal exactly |
| T9 | N_detect, N_min | equal exactly; neighbours satisfy the inequality as stated |
| T10 | sign decisions, error counts of supplied fixtures | equal exactly, every element |
| T11 | malformed inputs | rejected with an `EngineeringError` (code recorded); a number returned is a FAIL |
| T12 | repeated run with the same seed | identical counts, independent of chunk size |

## 4. FROZEN statistical rules (seeded bit-level simulations)

* Each cell runs `blocks` = 100 independent blocks of N = 100,000 decisions. The seed schedule is in the manifest (`master_seed`); block b of a
  cell uses an independent stream (SplitMix64 hash of seed, block, stream tag → xoshiro128**). The reference NumPy seed (2027) is recorded; the
  production streams cannot reproduce NumPy's bit stream, so simulated counts are compared **in distribution**, never against specific counts.
* **Family-wise handling.** Every statistical test planned in a manifest (pooled count, empty-block count per cell, dispersion where Np ≥ 100,
  the four Appendix A pooled counts) is counted; each is run at per-test level 1 − 0.01/m, so the chance that a correct implementation fails any
  of them is at most 1 %. (The four Appendix A pooled counts are in fact tested against the manuscript's own 99.9 % interval, which is narrower than the per-test level, so they are the more demanding rule.) The per-test level and m are stored in the reference file. This is stated rather than tuned.
* A run is **never repeated or resampled until it passes.** The seed in the manifest is run once; a failure is a FAIL and is investigated.
* Statistical tests may not be evidence of correctness for a cell whose expected pooled error count is tiny (e.g. 12 dB, 0°: 0.09 expected
  errors in 1e7 decisions). The report states each cell's expected pooled count, and a pass there means only "no contradiction".
* **Do not require non-zero errors.** An empty simulation is a legitimate outcome; empty blocks are retained and counted.
* Empty-block fraction (Appendix A): |fraction of 100,000 binomial draws equal to 0 − P0| < 0.006 (the manuscript's rule), with the binomial
  adapter reported separately from the bit-level result.

## 5. Held-out design

`manifest-heldout.json` (frozen digest in `validation/cases/ber/SHA256SUMS`) holds cells not on the development grid (8.5 dB/22.5°, 9.5 dB/10°,
11.5 dB/45°, 5 dB/0°), a repeated control (10 dB/0° with a different seed schedule), 48 further theory points (including 89.9°, 90.1°, 179.9°),
six boundary and interior bound rows (including N = 299,572 and 299,571), two bit fixtures and 19 malformed inputs. It is evaluated **once**, on
a frozen revision, after development ends. If a held-out case is used to change code, it becomes development evidence, is kept and labelled,
and is replaced by a new case before any generalisation claim.

## 6. Gates

| Gate | Definition | Needs |
|---|---|---|
| G0 | baseline recorded; reproducible original failures diagnosed | git revision, versions, install, unit tests, build |
| G1 | original and extended references reproduced, invariants checked | `validation/reference/ber/` run with assertions on; extended output equals the manuscript's replay; fixtures cross-checked by three routes |
| G2 | production engine within the frozen criteria on the development set; negative controls fail as expected; held-out evaluated once | runner results |
| G3 | validation UI, real exports/imports, replay of the analysis from archived inputs, integration and browser tests | e2e + unit |
| G4 | acquisition protocol, manifest, synthetic rehearsal and uncertainty pipeline ready | docs + analyzer + synthetic fixtures |
| G5 | physical observations evaluated | real authorised data from a calibrated setup. **NOT_RUN.** |

G1 to G4 do not imply G5. Build success is not model verification.

## 7. Limits stated up front

* The simulator is an ideal real-channel model; it does not model pulse shaping, oversampling, filtering, timing or carrier recovery, AGC, quantisation, fading, coding or interference.
* A simulated upper bound is not a statement about any physical receiver's BER.
* Zero observed errors is not zero BER, and a 95 % bound is a statement about the procedure, not a posterior probability for this run.
* Box-Muller on 53-bit uniforms cannot produce a noise sample above 8.57σ; the simulator cannot represent error probabilities below about 1e−17.

## 8. Change log of this plan

| Date | Change | Reason |
|---|---|---|
| (initial) | criteria T1–T12 and statistical rules frozen | committed before any production comparison |
| 2026-12-27 | **No criterion changed.** The reference generator was corrected and ALL four fixture files regenerated (development and held-out), new digests in `FIXTURE_SHA256SUMS`. The first fixtures stay in git (commit a026d70) | The first comparison run showed the reference had computed alpha as `1 - c` in a double before converting it to a decimal, so exact ties such as N_detect at p = 0.9, confidence 0.9 (alpha = 1 - p) came out one too high; the generator now uses the decimal confidence and decides ties with exact rational arithmetic and marks them `exact_tie`. The held-out fixtures were regenerated by the same corrected script; none of their values was compared with a production result before this |
| 2026-12-27 | No criterion changed. The applicability of negative control NC8 (empty blocks omitted) was defined AFTER the first full run, which showed 2 misses in cells where the effect was 3 % and below the width of the prediction interval; it is now decided analytically from the reference values (expected wrong estimate beyond the interval) and the excluded cells are listed in the control's detail | the first full run reported NC8 caught 6 of 8; the two misses were cells where the comparator has no statistical power against that particular mistake, which is a property of the test, not a defect found |
| 2026-12-27 | No criterion changed. Three checks ADDED after fault injection (first run of `ber_fault_injection.mjs`, kept in `validation/results/ber/fault-injection/run1-20-mutants-3-survivors.json`) left three of 20 mutants alive: M12 (`lnProbZeroErrors(N, p)` was never compared with the reference on its own, only through the BPSK wrapper; a runner row and a unit test with the unchanged T3 tolerance now do), M19 (the seed that a run records was not checked; the runner's completeness row and a unit test now do), M14 (noise stream wired to the bit stream: the effect on error counts is statistically invisible, so it cannot be caught by a count test; a regression-anchor test with exact counts now guards the wiring and is labelled as a regression guard, not as evidence of correctness) | the survivors showed holes in the checks, not defects in the engine; the second run is stored next to the first |
| 2026-12-27 | No criterion changed; test-level assertions (not T1–T12) were corrected | an exact equality on cos(phi) was stricter than the 1-ulp that two correct libraries give (relaxed to 4.5e-16); a periodicity check added to a non-representable sum (77.7 + 360) was wrong in the test input, not in the code |
| 2026-12-27 | No criterion changed. Four checks ADDED to the protocol/records/hash tests after the first run of the 17 mutants of those modules (`run1-protocol-records-hash-17-mutants-4-survivors.json`) left four alive: P04 and P05 (the allowance in the acceptance zone and the shape of the zone were not separated by any test: a case with a −0.35 dB shift is now PASS with the 0.3 dB allowance and FAIL without it), P09 (the two-sided exact interval was only checked against the same module: it is now checked by direct binomial summation), R01 (the raw digest did not cover every input: a test now changes each input in turn). The second run (`run2-protocol-records-hash-17-mutants-0-survivors.json`) caught 17 of 17 with the control quiet | the fault-injection rule: a survivor is a missing check, never a reason to loosen a tolerance |
| 2026-12-27 | No criterion changed. **A design flaw of my own acquisition decision rule was corrected** (found by my own unit tests: three failed). The block-to-block dispersion was measured around the MODEL mean, so a real offset (a true 1 dB loss) was reported as correlated errors; it is now measured around the OBSERVED mean with B − 1 degrees of freedom. The burst generator of the synthetic acquisitions had the wrong mean (a burst must start with probability p/L per decision) and was corrected. A kind `extra_flips` was added for a binomial FAIL case, because the same added count in every block (`extra_errors`) is correctly under-dispersed and INCONCLUSIVE | the tests were right and the module was wrong; no expected value was edited |
| 2026-12-27 | No criterion changed. `MIN_SIMULABLE_P` was declared and documented but never used; `simulabilityWarning(ebn0Db, phaseDeg)` now exists and `runBlocks` returns it in `warnings` (a probability below about 1e-17 cannot be simulated with Box–Muller normals), with a test | an unused safeguard is not a safeguard |
| 2026-12-27 | No criterion changed. The in-page comparison with the independent reference (`src/engine/ber-reference-data.js`, generated from the frozen fixtures by `validation/scripts/export_ber_reference_compact.mjs`, source digest recorded in the file) compares 231 values: 21 extended cells × 9 quantities, 12 bounds, 6 N_min targets. My first test expected 229 (a miscount of mine) and was corrected | the count in the test must be the count of the design |
| 2026-12-27 | No criterion changed. `require_independence_check` (default false) added to the decision rule, and a PASS now carries the caveat "independence of the errors is ASSUMED, not verified" wherever fewer than 100 errors per block make the dispersion test impossible; the dry run showed bursty errors passing at 8 dB and 10 dB for that reason | a limitation that changes how far a PASS can be trusted must be stated on the result, and a manifest must be able to forbid it |
| 2026-12-27 | **Held-out set evaluated once, at revision 1016851 (the runner as it was before this row). No criterion changed.** All 386 applicable comparisons PASS, 0 FAIL, 4 NOT_APPLICABLE (dispersion where Np < 100); the run exited 1 because two negative controls reported MISSED: NC2b (sin φ instead of cos φ) in 6 of 23 cells and NC5 (confidence + 0.02) in 1 of 4 cases. By construction these are equivalent mutants that only the held-out set contains: the six cells are at φ = 45°, where sin φ = cos φ, and the case is at confidence 0.9999, which the control cannot raise. The control definitions (not the production code, not a criterion) were changed after seeing this: a cell or case where the wrong code equals the right code is decided from the angle or the confidence alone and listed in the control's detail, as for NC4 and NC8; a control with no applicable case (NC3 and NC4 had none in the held-out set and were reported as caught in 0 of 0) is now reported NOT EXERCISED, never as caught. **The held-out set was not re-run.** Its committed result is the run as it happened (exit 1); the changed runner has been exercised only on the development set (11/11 controls caught), so no claim is made that the changed runner exits 0 on the held-out set. The description is in `validation/results/ber/HELDOUT_EVALUATION.md` | a held-out set may be evaluated once per frozen revision; a change informed by it makes it development evidence |
