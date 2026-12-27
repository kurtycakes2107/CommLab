# Changelog

Format: newest first. "v34" is the single-file build handed over from Claude Cowork (`legacy/commslab-v34.html`).

## Unreleased (BER validation): coherent BPSK/AWGN bit-error validation workspace, protocol and evidence (engine 1.4.0)

Everything here is **simulated or synthetic. No physical measurement has been made; gate G5 is NOT_RUN.** The account, the requirement status table and the numbers are in `docs/validation/VALIDATION_REPORT.md`.

### Added
* **Module 16, "BER validation" panel** (`src/tools/ber-validation-panel.js`, `src/engine/ber-validation.js`, `ber-records.js`, `hash.js`): a seeded, bit-level, fixed-N experiment for uncoded coherent BPSK in real AWGN with a constant phase offset. Per block the error count (zero-error blocks kept), one-sided Wald, Wilson and exact upper bounds with the z of the chosen confidence (never 1.96), the exact coverage of those bounds, N_detect and N_min, a log plot with a downward marker at the upper bound for every block with no error, export of every block at full precision (JSON, CSV) and re-import with a SHA-256 check. Runs in cancellable chunks on the main thread (not a Web Worker); an unseeded run records the seed it drew; a cancelled block is kept and not counted. An in-page comparison with the independent Python reference compares 231 values.
* **Independent references and frozen criteria** (`validation/reference/ber/`, `validation/cases/ber/`, `validation/reference_cases/ber-*`, `docs/validation/VALIDATION_PLAN.md`): each reference value comes from two or three routes (SciPy, 60-digit mpmath, a root finder on the binomial tail); the acceptance criteria T1–T12 were committed before any production comparison and never changed.
* **Comparison runner, case ledger, negative controls** (`validation/scripts/run_ber_validation.mjs`): 1,380 comparisons on the development set, 11 deliberately wrong implementations that must fail, results with checksums under `validation/results/ber/`. **Fault-injection harness** (`ber_fault_injection.mjs`): 37 faults added one at a time to a copy of the code, all detected (it found seven missing checks, which were added without loosening a tolerance).
* **Baseband/SDR acquisition protocol** (`src/engine/ber-protocol.js`, `validation/scripts/ber_protocol_cli.mjs`, `docs/validation/LAB_PROTOCOL.md`, `UNCERTAINTY_BUDGET.md`, `DATA_DICTIONARY.md`, four JSON Schemas in `validation/schemas/`): manifest freeze with a canonical digest and a person's sign-off, an importer that keeps excluded and missing blocks with reasons and verifies raw-file checksums, an uncertainty budget propagated by seeded Monte Carlo, and a PASS / FAIL / INCONCLUSIVE rule with gates. Exercised with SYNTHETIC data only; the evidence class of synthetic data can never become MEASURED_LAB.
* A registry entry (`ber-validation`, engine 1.4.0), a CI job `ber-validation` (quick and full tiers and the dry run), `ajv` as a development dependency for the schema tests.

### Findings (details in the report, section 8)
* The existing seeded Monte Carlo uses `mulberry32` (32-bit state), whose streams for some seed pairs are the same sequence shifted. **Not changed** (existing behaviour); the new engine uses independent hashed streams. ln P(K = 0) lost digits for phase offsets beyond 90°, `Math.cos` gave 6e−17 at 90°, and the reference generator itself had a tie defect in N_detect (corrected, fixtures regenerated, the first ones kept in git). My own decision rule measured dispersion around the wrong mean (corrected after three of my tests failed).

### The held-out set
Evaluated once: 386 comparisons PASS, 0 FAIL, and the run **exited 1** because two negative controls reported "missed" on equivalent mutants (sin φ = cos φ at 45°; a case at confidence 0.9999). The runner's control definitions were then corrected and the held-out set was **not** run again; no claim is made that the corrected runner exits 0 on it.

### Not done
* Gate G5 (a physical measurement): NOT_RUN; the prerequisites are in `docs/validation/LAB_PROTOCOL.md`.
* R02.7 is partial: the screen does not say that stopping at the first k errors has no fixed-N confidence.
* No Web Worker; correlated components in the uncertainty budget; the older Digital Lab BER tab and the Es/N0 shortcut are unchanged.

### Checks (revision 1a3db8e)
457 unit tests in 26 files (baseline 356 in 20), 38 browser checks (baseline 35), 7 data checks, 54/54 engine cases (626 values), the v34 equivalence run with no new mask.

## Unreleased (P1-4e): the four decisions on the P1-4c and P1-4d findings (engine 1.3.4; `lab-dt` and `lab-sa` 1.0.1)

You decided each of these when I asked; all four were the option I recommended.

### Changed
* **Microwave lab, gas table: the sentence is reworded, the table is not.** The assumption "Gaseous absorption uses a coarse table (about +/-40 %)" now reads "…departs from ITU-R P.676 (1013.25 hPa, 15 C, 7.5 g/m3) by -15 % to +58 % at its ten frequencies, and from a 12 g/m3 atmosphere by up to 41 %. It matches no single atmosphere, so replace it with the ITU-R P.676 value for a real design." No number on any screen changes. A test recomputes the −15 %, +58 % and 41 % from the P.676 reference values and checks that the sentence contains them and no longer says "about +/-40 %".
* **Microwave lab, Vigants form: kept, and the lab says what it is.** The multipath assumption now adds "It is a teaching rule, not the ITU-R P.530-17 method: it ignores the location and the antenna heights above sea level, and for the default factors it asks for a fade margin from about 17 dB below to 11 dB above the P.530-17 fade depth (compared for seven locations, 10 to 50 km, 6 and 11 GHz and 99.99 and 99.999 %). Use P.530-17 for a real design." A test recomputes the 17 and 11 from the comparison. The method and every number are unchanged.
* **Drive-test lab, radio-link failure: the one-second timer has the 1e-9 s tolerance of the time-to-trigger** (`oos >= 1 - 1e-9`). Before, at 180 km/h (0.1 s per sample) failure was declared one sample (0.1 s, 5 m) late because ten additions of 0.1 give 0.9999999999999999. The only runs that change are those where the sum of the sample times lands on 1 s within rounding, which among 30, 36, 45, 50, 60, 72, 90, 120 and 180 km/h is 180 km/h only. The test that asserted the late behaviour now asserts the fixed one and still shows (from the reference) what a timer without the tolerance does, and the two cases that the earlier tests compared against a floating-point reference are now compared with the exact one like all the others.
* **Drive-test lab, shadow field: documented, not changed.** The assumption now says "Its standard deviation is about 0.99 times the chosen value and no value exceeds 2.32 times it." The test measures 0.994 σ on 2.6 million points and a maximum of 2.315 σ, and checks the sentence.
* **Spectrum analyzer: the error function comes from the engine** (`erfc`, about 1e-15) instead of the Abramowitz and Stegun 7.1.26 fit from v34 (1.5e-7). The channel scenario's noise-dominated bins can differ from before by at most the bound given in P1-4d (1.1 dB, an upper bound; the real shift is the difference between the two erf functions, below 1.5e-7 of the channel power). The test now compares it with `scipy.special.erf` to 1e-12 and shows that the old fit would fail by more than 10⁵ times; the allowance for the old error is gone from the trace tests.
* The registry notes of `lab-mw`, `lab-dt` and `lab-sa` say "Found in P1-4d / fixed in P1-4e" where they said "found, not changed"; `lab-dt` and `lab-sa` are model version 1.0.1. Engine 1.3.4, last verified 2026-12-26.

### Tests changed to match
* The averaged-sweep check of the analyzer trace was too strict once the old erf error stopped hiding a rare event: one point at 7.2 standard errors, which is the exponential tail of the noise (a mean of three draws of E has tail e^-x·(1 + x + x²/2); the chance of a point that far out is about 3 in 10⁵, and 67 points of that case have a signal more than 10⁵ times the noise). It now checks that every point is inside the exact support of 10·log₁₀(P + n·E) (between the noise-free power and the power plus 13.8 noise powers), that at most 4 of 401 points are beyond 4.5 standard errors and all on the high side, and the mean z² as before.
* **43 faults injected one at a time (41 caught at once; the other two after I corrected my own fault list):** the 39 of P1-4d except the one in the old erf constant, which no longer exists, plus five new ones (no timer tolerance, a tolerance of 0.2 s, an erf without its sign, an erf of 2x, and the old 1.5e-7 fit put back). One of the new faults, a tolerance of 0.1 s, looked missed and was equivalent: nine additions of 0.1 give 0.8999999999999999, which is below 0.9, so it behaves like the fixed code at every speed tested; with 0.2 s it is caught. One of the old ones had a pattern that no longer matched after the fix and was rewritten. All 43 are now caught, and the model files were restored from the commit each time (my first attempt restored them from `main` and lost an uncommitted edit, which I noticed and redid; the committed state was used from then on).

### Not changed (still open)
* The gas table itself, and the P.530-17 multipath method beside the Vigants form: both belong with the RF phase (P5).
* The shadow field: its standard deviation is 0.994 σ and it is bounded at 2.315 σ; the ±2.5 σ limit in the code never acts.
* The limit of 150 averages in the analyzer cannot be reached from the screen (the narrowest video bandwidth in the menu gives 100).
* The v34 equivalence run passed with no new mask. That means its 25 scripted steps do not reach the changed texts or values (I did not check which of the steps those would be), so the new behaviour is covered by the unit tests above and not by that run.

## Unreleased (P1-4d): independent checks for the parts the P1-4b and P1-4c panels listed as unchecked (engine 1.3.3)

### Added
* **`validation/scripts/generate_unchecked_parts_reference.py`** and its output `validation/reference_cases/unchecked-parts-reference.json` (about 1.1 MB). The script never reads the JavaScript. It needs numpy, scipy, networkx, mpmath, itur (ITU-Rpy 0.5.1) and astropy and runs in about 10 s. What it computes: the **drive test run** (serving cell, A3 handover events with the time-to-trigger counted per neighbour cell, radio-link failure after one second out of sync, re-establishment on the strongest cell, recovery at the threshold plus 3 dB, the locked cell, and the report with means, shares, handover and ping-pong counts and coverage holes) as a second implementation in numpy with exact fractions of a second for the timers, for 24 settings along the route, 15 crafted received-power sequences (noise of 0 to 6 dB, deep fades, ties exactly at the A3 offset) and 3 coverage maps; the **analyzer trace** for 15 settings as the exact mean and standard deviation of the log-detected noise at each of 401 points (two-pass `scipy.integrate.quad`, cross-checked in mpmath with 25 digits at 6 points per case), with the Gaussian resolution filter, the phase-noise skirt, the internal products and the power of a modulated channel; the automatic RBW for 19 spans, the automatic attenuation for 20 reference levels, the minimum sweep time and the erf table; the **OSPF widest path** and the bottleneck of every equal-cost path with networkx (all simple paths) for 4 reference bandwidths × 8 failure sets × 42 router pairs, 1,344 cases; the three rows of the **4G and 5G comparison** in exact fractions for 30 seeded parameter sets; and, for the microwave lab, the fade depth that **ITU-R P.530-17 gives through ITU-Rpy** for 84 combinations of seven locations, 10, 30 and 50 km, 6 and 11 GHz and 99.99 and 99.999 %.
* **`tests/engine/unchecked-parts-reference.test.js`** (27 tests), labelled LIBRARY, SECOND ROUTE, PROPERTY, FINDING. The statistical checks of the analyzer use a probability-integral-transform with a Kolmogorov–Smirnov test for single sweeps and z-scores for averaged ones; the shadowing field is checked as a property (repeatable, standard deviation within 3 % of σ, mean zero, bounded, independent between cells, smooth over 1 m, uncorrelated at 200 m). The P.530-17 test is a comparison of two published methods and says so.
* **The checks can fail.** Thirty-nine faults were injected one at a time, in the drive-test model (16: the A3 comparator, the timer not reset, the radio-link failure threshold and timer, the recovery margin, the re-establishment cell, the ping-pong window, the minimum hole length, the hole kinds, the share above the threshold, the sample spacing, the own-cell load, the interference load, the shadow limit, the coverage-map aggregation), the microwave margin (2), the analyzer (13: the phase-noise slope, minimum offset and threshold, the averaging limit, the automatic RBW and attenuation rules, the sweep-time formula, both peak thresholds, the channel width, the erf constant, the noise draw), the 4G and 5G comparison (3) and the OSPF path code (5). **Three were missed the first time** (the A3 comparator `>=` for `>`, because no sequence sat exactly at the offset; the 13 dB peak threshold lowered to 6 dB, because no trace had a peak between 6 and 13 dB; and the averaging limit, because no setting reached it). I added the three tie sequences, a near-threshold analyzer case (a 12.9 dB peak that must not be listed) and a test of the averaging limit, and all 39 are now caught. The source files were restored with `git checkout` after each.
* A registry test for the five entries: each names the new test file, still says it is not a comparison with measurements and lists what stays unchecked, the three findings are in the panel text, and the analyzer's limitations do not say it has no phase noise.

### Changed
* The panels of **`lab-dt`, `lab-sa`, `spec-ip`, `lab-tna` and `lab-mw`** name the new checks, drop the items they no longer list as unchecked (the drive run and report, the shadow field, the analyzer's phase noise, automatic rules and peak thresholds, the widest path, the 4G and 5G comparison) and keep the rest (the handover and radio-link-failure rules themselves, the 0.75 and 5.55, the interference model, noise figures and intercept points against an instrument, the cost rule against vendor behaviour, OSPF areas, LSAs and timers, the equal-sharing statement, the 4G and 5G presets, the Vigants form against measurements).
* **The analyzer's registry limitation no longer says "No phase noise"**: the model has a fixed skirt (−100 dBc/Hz at 10 kHz, 20 dB per decade, floor −145 dBc/Hz, nothing closer than 1 kHz) and the lab's own assumptions already said so. It now lists the second harmonic as well as the third-order products.
* The P1-4b registry test accepts lines that name the second test file as well as `simulator-reference.test.js`.
* Engine 1.3.3 (registry content only; no model code changed), last verified 2026-12-25.

### Found (not changed)
* **No arithmetic error was found in the drive-test run and report, the analyzer's trace, widest path, equal-cost warnings or the 4G and 5G comparison.** The analyzer's trace noise matches the exact log-exponential statistics, including the −2.507 dB bias of a noise-only bin and the averaging of 1/N.
* **The drive-test lab's one-second radio-link-failure timer fires one sample late at 180 km/h.** The out-of-sync time is a sum of 0.1 s steps; ten additions give 0.9999999999999999, so `oos >= 1` is false for one more sample (0.1 s, 5 m at that speed). The time-to-trigger comparison has a 1e-9 tolerance and this one has none. At 30, 36, 45, 50, 60, 72, 90 and 120 km/h the sums are exact. Two of the test cases show it (a route case at 180 km/h with a 40 dB hole and a crafted sequence), and the test asserts the late behaviour, so a fix will fail it and say why.
* **The shadow-fading field is flatter than a Gaussian and its ±2.5 σ limit never acts.** It is a value noise normalised as (n − 0.5)/0.216 with n between 0 and 1, so it is bounded by 2.315 σ; its standard deviation is about 0.99 σ and its kurtosis about 2.2 (3 for a Gaussian).
* **The analyzer's error function is the Abramowitz and Stegun 7.1.26 approximation, with an absolute error up to 1.5e-7.** The power shown for a modulated channel can therefore be off by up to about 1e-8 (300 kHz RBW) to 1e-7 (3 MHz RBW) of the channel power, which is 0.3 of the noise power in both reference settings: up to 1.1 dB in a noise-dominated bin (an upper bound, not a measured error). The limit of 150 averages cannot be reached from the screen, because the narrowest video bandwidth in the menu (0.01 × RBW) gives 100.
* **The Vigants fade margin of the microwave lab is not the P.530-17 method and does not depend on the place.** For the default factors (A = 1, B = 0.25) it differs from the P.530-17 fade depth (ITU-Rpy 0.5.1) by −16.8 to +11.4 dB, mean +0.4 dB, over the 84 combinations (−10.6 to +10.7 dB at 10 km, −16.8 to +10.0 dB at 50 km); 44 of the 84 are within 3 dB. At 30 km, 6 GHz and 99.99 % P.530-17 gives 13.9 dB at Denver, 20.7 to 22.6 dB at Taipei, Munich, Manila and Kansas, 25.3 dB at Singapore and 38.9 dB at Dubai, and the lab gives 23.9 dB at all seven. The other two terrain and climate pairs move the lab's margin by +9.0 dB and −9.0 dB. This is a characterisation, not a validation of either method; I did not read the Recommendation itself, so the P.530-17 numbers are ITU-Rpy's implementation of it.
* The earlier P1-4c finding is unchanged: the gas table is −15 % to +58 % from ITU-R P.676 while the lab says "about ±40 %". The decision on the table is still open.

## Unreleased (P1-4c): independent checks for the simulators that had only a partial check (engine 1.3.2)

### Added
* **`validation/scripts/generate_partial_simulator_reference.py`** and its output `validation/reference_cases/partial-simulator-reference.json` (about 600 KB). The script never reads the JavaScript. It needs numpy, scipy, mpmath, **itur** (ITU-Rpy 0.5.1, a separate implementation of ITU-R P.676) and astropy; it runs in about 20 s and gives the same file on a second run apart from the timestamp. The expected values come from: itur (gaseous absorption, line by line); the Fresnel integral from scipy and mpmath (knife-edge loss); `scipy.signal` (third-order Butterworth, cosine window) and `numpy.hamming`; numpy `slogdet` of I + (SNR/N_t)·H·Hᴴ for explicit channel draws; Telatar's exact Laguerre-polynomial formula with `scipy.special.eval_genlaguerre` and `quad` for the i.i.d. Rayleigh capacity (itself checked in the script against 200,000 numpy draws and against the 1 × 1 closed form e^(1/ρ)·E₁(1/ρ)/ln 2); a closed-form double sum for the array directivity (checked in the script against `quad`); exact fractions for the DVB-T2 timing and bit rate; linear-power arithmetic in mpmath for the fibre, PON, DWDM, microwave and VHF budgets; and closed-form roots instead of the app's bisections for the TV coverage radius and the VHF range.
* **`tests/engine/partial-simulator-reference.test.js`** (47 tests), labelled LIBRARY, DERIVED, SECOND ROUTE, PROPERTY or RECALLED (a number written from memory, used only as a loose cross-check). What it covers: `lab-tv` DVB-T2 carrier counts, guard intervals, code rates and pilot spacings (recalled, not looked up), timing and bit rate for 200 settings, the Shannon-limit property of the required C/N, Okumura-Hata for 150 settings, and the link budget and radius for 102 settings including both ends of the 0.1 to 300 km range; `lab-fo` the budget for 120 links and the splitter loss from 1:1 to 1:128; `spec-opt` the PON budget and the DWDM OSNR for 100 settings each and the derived 58 dB and 2488.32 Mbit/s; `spec-mimo` the weights, the pattern, beam width, side lobes, directivity and grating-lobe warning for 60 arrays, the capacity of 44 explicit channel sets, Telatar's formula for 12 antenna and SNR combinations from 20,000 of the app's own draws, the 200-draw display value, the channel correlation structure and the normal generator; `lab-mw` the gas table against itur, the knife-edge loss against the Fresnel integral, the geometry constants, the whole link budget for 80 hops on flat and ridge terrain, the rain fade-margin inversion and the outage identities; `spec-vhf` the path loss, range and breakpoint for 100 links; `bench-block-diagram` every number on every block for 11 states, to the precision it is displayed with.
* **The checks can fail.** Sixty-three faults were injected one at a time, in the TV (15), fibre (6), PON/DWDM (7), array and MIMO (10), microwave (12), VHF (6) and block-diagram (7) models (examples: the elementary period 7/(7·BW) for 7/(8·BW), overhead counted twice, a Hata constant of 26.0 for 26.16, the receive gain added instead of subtracted, a PP5 pilot density of 0.012 for 0.021, a 16K extended carrier count of 13631 for 13921, a splitter excess slope of 0.3, the design margin added, a splice loss of 0.2 dB, a span limit that rounds, a phase step of π for 2π, a directivity without the factor 2, a beam width at −6 dB, the SNR not divided over the transmit antennas, a squared correlation, gas interpolated in f instead of log f, a knife-edge constant of 6.0, ν without √2, the multipath distance squared, a reversed rain bisection, the smaller of free-space and plane-earth loss, a VHF horizon of 3.7, the image block showing the IF, a transmit LO above the RF). **All 63 were caught.** One was first reported missed only because my search pattern also matched a second function in the same file and the fault went into the wrong place; with a unique pattern the new tests caught it. The model files were restored with `git checkout` after each run and `git status` showed only the new and edited files.
* Two registry tests: the seven entries name the new test file at least twice, say they are not comparisons with measurements and list what stays unchecked; no simulator entry is left `independent: false` and the panel keeps its "not independent" wording for one that is added without a check.

### Changed
* **`lab-tv`, `lab-fo`, `spec-opt`, `spec-mimo` and `bench-block-diagram` are now `independent: true`** (they were "not independent" because their checks were partial), and the panels of `lab-mw` and `spec-vhf` now list the parts that had no check. Every panel starts the note with "These tests check that the code implements the equations listed above … They are not comparisons with measurements" and then says what stays unchecked. `lab-tv` and `spec-mimo` gained limitation lines (the required C/N is a fitted gap; the beam width is read on a 0.25° grid and the capacity has a sampling error); the gas bullet of `lab-mw` states the measured departure from P.676.
* The validation line of every independent panel now names ITU-Rpy beside the earlier libraries.
* The end-to-end check that opens a model panel now opens `lab-fo` and asserts the new text; before it opened `lab-fo` to show the "not independent" wording, which no entry uses any more (a unit test keeps the wording in `src/ui/model-info.js`).
* Engine 1.3.2 (registry content only; no model code changed), last verified 2026-12-24.

### Found (not changed)
* **The microwave lab's gas-absorption table departs from ITU-R P.676 more than the lab says.** The lab states "about ±40 %". Against P.676 line by line (itur 0.5.1, 1013.25 hPa, 15 °C, 7.5 g/m³) the ten table values are −1 %, −15 %, +20 %, +22 %, −8 %, −2 %, +12 %, **+49 %**, **+58 %** and +14 % at 4, 10, 15, 18, 20, 23, 26, 30, 35 and 40 GHz; against 12 g/m³ they are between 41 % low (20 GHz) and +4.5 % (35 GHz), so the table matches no single atmosphere. Over a 10 km path at 30 GHz the table gives 1.4 dB where P.676 gives 0.94 dB. The test records this (the frequencies beyond ±40 % are exactly 30 and 35 GHz), so a corrected table will fail it and force the documents to be updated. The sentence on the lab screen is unchanged; replacing the table with values computed from P.676, or rewording the sentence, is a decision for the owner.
* **The single knife-edge formula (ITU-R P.526) is within 0.123 dB of the exact Fresnel-integral loss** at 16 values of ν from −0.78 to 20 (largest at ν = 5, where it is low); the formula itself is coded exactly. I did not look up the accuracy the Recommendation states for it.
* **The MIMO capacity shown is a 200-draw mean with a sampling error that is not displayed**: the sampling error is about 0.05 to 0.12 bit/s/Hz (1 to 2 %). For 4 × 2 at 10 dB the fixed-seed estimate is 0.14 bit/s/Hz below the exact 6.27 (2.1 standard errors). This is the open "sampling interval" item, now with numbers.
* **The beam width is read on a 0.25° grid, so it reads too wide by up to 0.5°**: by 0.467° in the worst of the 23 test arrays that have a measurable beam (12 elements, cosine taper, 0.75 λ spacing, a 7.53° beam read as 8.0°, 6.2 %; the largest relative overstatement is 6.3 %, 16 elements). The side-lobe level is read on the same grid and is at most 0.02 dB below the level on a finer grid.
* **DVB-T2 bit rate and required C/N use the app's own parameters.** The overhead is the pilot fraction (rounded to three decimals, which changes the rate by under 0.043 %) plus 0.35 %, 0.19 % and 0.7 % that are not from the standard; the required C/N is the Shannon bound plus 0.8 + 0.18·(bits per cell − 1) dB, a fitted gap, not the DVB-T2 guidelines' table; the urban case uses the small/medium-city mobile-antenna correction at every frequency. The default setting gives 40.19 Mbit/s; the 40.2 Mbit/s quoted for the UK multiplex mode is from memory.
* Rounded constants checked against derived values, all small: 77.2 dBµV/m (derived 77.219), the TV horizon 4.12 (4.1218), the VHF horizon 3.57 (3.5696), the OSNR 58 dB (57.961), the Fresnel constant 17.314 (17.3145), the location factors (within 5·10⁻⁴), −174 dBm/Hz (k·T0 −173.975), and the 2488 Mbit/s PON share (line rate 2488.32).
* The values recalled and not looked up (labelled in the tests): the EN 302 755 carrier counts, guard intervals, code rates and pilot spacings, the GPON class limits, the 40.2 Mbit/s figure. The IEEE 802.3 optic table, the fibre attenuations, the required-OSNR table and the video bit rates are not checked.

## Unreleased (P1-4b): an independent check for each of the nine simulators that had none (engine 1.3.1)

### Added
* **`validation/scripts/generate_simulator_reference.py`** and its output `validation/reference_cases/simulator-reference.json` (about 300 KB). The script never reads the JavaScript. It computes the expected values with networkx (shortest paths, all simple paths, max flow), sympy and Python integers (primes, multiplicative order, discrete logarithm, modular powers), exact fractions (telecom latency and capacity, LoRa timing, battery life, collision probabilities), constants derived from c, π and the Boltzmann constant (free-space loss, thermal noise), numerical integration with mpmath (the Gaussian-filter noise bandwidth 1.06447 and the log-detector bias −2.507 dB), a numpy FFT of a quadratic and a cubic nonlinearity (harmonic and intermodulation levels), and exact integer geometry on the exact binary values of the inputs (the DAS wall-crossing coverage grid).
* **`tests/engine/simulator-reference.test.js`** (63 tests). Each check says what kind of evidence it is: LIBRARY, DERIVED, SECOND ROUTE (the documented equation worked another way) or PROPERTY. What it covers: `lab-das` branch budgets for four designs and the coverage grid at two resolutions; `lab-dt` path loss, noise, throughput, hole shape, SINR and RSRQ; `lab-tna` all 90 latency combinations and 40 capacity sets; `lab-bh` 68 routing cases against networkx, conservation of traffic, the ring capacity needed and the Vigants–Barnett arithmetic; `lab-dc` collision probabilities by exact counting and by seeded simulation, 11 designs, bisection against a max flow; `lab-sa` the two filter constants, the noise level at 48 settings and the distortion laws; `spec-wl` free-space equality, 108 LoRa packets and five battery calculations; `spec-ip` 3,600 reachable router pairs (632 with more than one equal-cost path; 96 more cut off by failures) under 22 failure sets and 4 reference bandwidths, and the widest path by brute force; `spec-sec` every prime up to 5000, 200 modular powers and 17 Diffie–Hellman exchanges.
* **The checks can fail.** Twenty-three faults were injected one at a time (a riser length off by one floor, a splitter excess of 0.6 dB, wall tests that count touching rays, an efficiency of 0.8 for 0.75, a slot of 1.0 for 1.5, the longer way round a ring, a collision loop one short, a noise bandwidth of 1.0, a 32 ms low-data-rate threshold, cost rounded instead of floored, a modular power testing the wrong bit, and others); every one made at least one test fail, and the files were restored from git.
* Two registry tests: the nine entries name the new test file, say they are not comparisons with measurements and list what stays unchecked; every test file any entry names exists.

### Changed
* **The nine entries (`lab-das`, `lab-dt`, `lab-tna`, `lab-bh`, `lab-dc`, `lab-sa`, `spec-wl`, `spec-ip`, `spec-sec`) are now `independent: true`.** Their panels list the checks and start the note with "These tests check that the code implements the equations listed above … They are not comparisons with measurements", then say "Not checked: …". The sentence "No test compares this model's numbers with an independent calculation" is gone from the registry; the test that pinned the nine now expects none.
* The validation line of every independent panel now names networkx and sympy beside the earlier libraries.
* The end-to-end check that opens a model panel now opens `lab-das` (independent, names the new tests, lists what is unchecked) and `lab-fo` (still only partly checked, says so); before it opened `lab-das` to show the absence of a check.
* Engine 1.3.1 (registry content only; no model code changed), last verified 2026-12-24.

### Found (not changed)
* **No error in any of the nine models was found.** The first run of the new tests had two failures, both mistakes in my reference or test (Python rounds 22.5 to 22 where the app's `Math.round` gives 23, which changes the grid width at 2 m resolution for a 45 m floor; and a count of latency cases I had guessed). Both were fixed on the reference side.
* **The data-centre bisection bandwidth for an odd number of leaves is not what a whole-leaf max flow gives.** Seven leaves with 1 200 Gbit/s of servers and four 100 Gbit/s uplinks each: the lab shows 1 400 Gbit/s (n/2 × min(down, up)); the max flow between halves of 3 and 4 whole leaves is 1 200. The lab's figure is the server-level bisection (one leaf's servers split between the halves). It is a definition, not a coding error, so it is unchanged and recorded as unchecked; even leaf counts agree with the max flow exactly.
* The quoted values 128.1 + 37.6·log₁₀ R (TR 36.942, 2 GHz, 15 m), 56.576 ms and 5.47 kbit/s (LoRa SF7, 125 kHz, 20 bytes) and the LoRa SNR column were **recalled, not checked** against the specification or data sheet in this environment; the tests label them so.

## Unreleased (P1-5): a seeded Monte Carlo engine, exact confidence intervals, and the statistical and internal-consistency checks (engine 1.3.0)

### Added
* **`src/engine/statistics.js`**: a seeded generator (`makeRng`, the same mulberry32 the Digital Lab used, so a seed gives the same numbers as before) and Gaussian draw; `simulateBpskBer` (antipodal signalling in Gaussian noise, counts decision errors, returns the exact and Wilson intervals, the formula value and whether it falls inside); `clopperPearson` (exact two-sided interval), `wilsonInterval`, `studentTQuantile`, `meanInterval`, `bitsForErrors`. Nothing in it calls `Math.random`.
* **`src/engine/special.js`**: log-gamma, a log-beta that does not cancel at large arguments, the regularised incomplete beta function and its inverse. The log-beta matters: the plain subtraction of log-gamma values was off by 1e-3 at 10¹² and made the first version of the intervals 3e-7 wrong at 10⁹ bits.
* **The in-app regression suite grows from 38 to 54 cases and two categories leave "NOT IMPLEMENTED"**: *statistical* (S01 to S05: the uniform and Gaussian generators, simulated BPSK error counts against Q(√(2Eb/N0)), and two coverage experiments of 1 000 repeated runs each for the exact interval and the Student t interval) and *internal consistency* (I01 to I06: the same probability by different routes, the interval limits against direct summation of the binomial, Shannon capacity by its inverse, reflection power balance, noise by two routes). Also four external cases (X13 to X16: intervals, Student t and the incomplete beta against scipy and mpmath) and a seed-reproducibility property (P02). Every seed is fixed and named in the case, so a run gives the same numbers every time. "Instructor review" is the only category still not implemented.
* **The Digital Lab's simulated bit-error run now also shows the exact (Clopper–Pearson) interval and the seed** (`data-added="mc-exact-interval"`). The Wilson line stays. A second run uses the next seed; the same seed and bit count give the same result.
* `tests/engine/statistics.test.js` (36 tests): closed forms, refusals, the Digital Lab against 61 recorded runs from before the change, many-seed z-score and coverage experiments, and checks that those experiments can fail (an 80 % interval presented as 95 % and a formula 1 dB wrong are both rejected). `tests/engine/legacy-capture-mc.mjs` and `tests/fixtures/legacy-montecarlo.json` hold what the lab's own functions returned before.
* Reference data: scipy and mpmath values for two-sided intervals (14 + 6 large-count cases up to 10¹² bits), Wilson (50 digits), Student t (26), the incomplete beta (10) and ln B (12), in `validation/reference_cases/engine-reference.json`. Existing reference values are unchanged.
* One registry entry (`statistics-monte-carlo`, class Statistical), shown on the Digital Lab's Bit errors page.
* One e2e check: a simulated run in the page shows both intervals and the seed, and the error count equals what the engine returns for that seed.

### Changed
* `DG.rng`, `DG.gauss`, `DG.mcBpsk` and `DG.bitsFor` in the Digital Lab call the engine. For every captured seed the random sequences and error counts are identical to before; the Wilson bounds differ by at most 4e-5 relative because z is now 1.959964 and not the rounded 1.96. A missing or non-numeric seed still means seed 1.
* `berUpperBound` (used by the Bench) now takes the quantile of Beta(k + 1, n − k) through the new module instead of summing log-gamma terms. It agrees with scipy to 1e-7 for all seven reference rows (the old sum was off by up to 6e-7 at 10⁹ bits and 4e-4 at 10¹², measured against scipy). The zero-error case uses `−expm1` and keeps full precision at large n.
* The Engine regression panel no longer says "It is deterministic (no random seed)": it says that the statistical cases use fixed seeds.
* Engine 1.3.0; `digital-ber` 1.2.0.

### Found (not changed)
* **The documents said the Digital Lab's Monte Carlo had no confidence interval; it already showed a Wilson interval.** What was missing was an implementation in the engine, an exact interval and any test of either. Corrected in `ENGINEERING_AUDIT.md` and `VALIDATION_MATRIX.md`.
* **Wilson undercovers when few errors are expected.** At 6 dB with 200 bits (about 0.5 errors per run) the 95 % Wilson interval missed the formula value 89 times in 1 000 runs and the exact interval 13 (`tests/engine/statistics.test.js`). The Digital Lab shows both and keeps Wilson as the main line.
* **The upper confidence limit for a few errors in more than about 10⁹ bits is accurate to about 1e-6, not to machine precision** (1 − x in a double). The lower limit and the zero-error limit are exact to 1e-12 at every size tested.
* The MIMO capacity estimate (120 to 200 draws, fixed seed) and the Rayleigh draws of the other simulators still do not use this module and show no sampling error.

## Unreleased (P1-4): a Model information panel on every simulator

### Added
* **29 registry entries for the simulator screens** (`src/engine/registry-simulators.js`, concatenated onto the 10 engine entries): the Block diagram engine, Superheterodyne control deck, Oscilloscope and constellation, Spectrum display, Smith chart lab, four Digital Lab pages (pulse shaping and eye, line codes, PCM and TDM, error coding), the 9 Communications Engineering Lab simulators and the 11 Specialty Fields simulators. Each has class, equations, variables, assumptions, validity, approximations, limits, references (author and title only) and a validation record that says whether any independent check exists.
* **The panels appear on 29 screens**: below the bench tabs of modules 1 to 3, under the assumptions box of module 15, under each Digital Lab page, and on the "Simulator" tab of each of the 20 simulators (`SimShell`). They are collapsed `<details>` marked `data-added`, so the v34 equivalence run ignores them. Module 3 also shows the existing AM/FM/PCM and digital BER entries.
* `tests/engine/registry-simulators.test.js`: every simulator in `LAB_SIMS` and `SPEC_SIMS` has exactly one entry of its own, every screen lists registered ids, every entry is shown somewhere, and the nine entries with no independent check are pinned by name.
* Two e2e checks: all 29 screens show their panels (collapsed, right ids, registry text when opened, "not independent" wording where it applies), and with every panel open at 320 px nothing overflows, each summary is at least 24 px tall and axe finds no violation.
* `tests/smith-chart.test.js` (5): the single-stub solver for 36 loads, both stub types, the slotted-line construction and the quarter-wave positions, each against an independent scan of the line. `tests/digital-lab.test.js` (13): raised cosine and the Nyquist criterion, eye opening, 6.02n + 1.76 dB, μ-law inverse, T1 frame, a round trip of every line code, AMI, HDB3, B8ZS and Manchester rules, all 112 single errors of the Hamming (7,4) code.

### Changed
* **Model information panels** no longer let a long equation stretch the panel past a 320 px screen (the grid column is now `minmax(0, 1fr)`); the equations and the variables table scroll inside the panel and can be reached with the keyboard (`tabindex`, labelled groups). This also applies to the three panels of the Link Lab.
* **The module 3 Limits tab was wrong and is corrected.** It said "Neither display includes the analyzer's own resolution bandwidth or noise floor." The code draws a display resolution of span/160 and a noise floor of −84 dBm with a random factor, and the constellation and the digital scope trace use unseeded random noise. The tab now says so (the only changed existing sentence; it is inside a closed tab).
* `docs/VERIFICATION.md`: the BER statement "accurate above about Es/N0 = 10 dB" replaced by the measured ratios; stale test counts corrected.

### Found (not changed)
* **Nine simulators have no independent check** (IBS-DAS, drive test, telecom network architecture, backhaul, data centre, RF spectrum analyzer, Wi-Fi and IoT, OSPF, crypto). Their panels say so. Closing the gap needs a reference for each and is not done here.
* The MIMO capacity estimate (120 to 200 draws, fixed seed) shows no sampling error.
* Measured SQNR of a full-scale sine is about 1 dB below 6.02n + 1.76 at 2 bits, 0.5 dB at 4 bits and under 0.1 dB from 10 bits; the lab's text quotes the formula without saying so (not changed).

## Unreleased (P1-3): unit selectors on the formula calculators (engine 1.2.0)

### Added
* **A unit selector beside 143 of the 229 calculator inputs** in the Formula Library (module 7): the ones whose unit the engine knows (kHz, GHz, Ω, mm, km, V, W, K, °, b/s ...). Type the number in another unit of the same dimension and the calculator converts it into the unit its formula uses; a line under the field shows the conversion ("0.005 MHz = 5 kHz"). The default is the unit written beside the input, and a field left in it is used exactly as before. Outputs are in the units printed beside them, as before. "Reset values" puts the units back. The choice is not stored. New elements are marked `data-added`.
* Engine 1.2.0: `Quantity` (a value with its unit; `to`, `valueIn`; refuses another dimension, unknown units, NaN and temperatures below absolute zero), `compatibleUnits`, `canonicalUnit`; a conductance dimension (S, mS, µS) and the course spellings of bit rate (b/s, kb/s, Mb/s, Gb/s) in the unit table.
* Tests: `tests/engine/quantity.test.js` (every unit against SI definitions written out again, all in-dimension pairs, temperature), `tests/calc-units.test.js` (default state identical to the old logic on all 95 calculators; 560 input and unit combinations against hand conversion; the six temperature inputs pinned; which inputs get no selector pinned), and an e2e check (conversion in the page, then all 95 calculators open at 320 px: 143 selectors, each at least 24 px tall and named, no overflow, axe clean). Three deliberate faults (a wrong MHz factor, a selector that is ignored, the dimension check removed) were each caught.

### Found (not changed)
* A field left in its own unit is not validated, so a negative temperature in kelvin or a negative length is still accepted and computed (v34 behaviour).
* Whether the unit written beside each input is the unit its formula really uses is trusted. The selector tests check the conversion, not that label; the Answer Checker's second route is the evidence for it.

## Unreleased (P1-2): one implementation of each formula (engine 1.1.0)

### Changed
* **The Smith chart, the Bench receiver and BER, and the Digital Lab call the engine** instead of their own copies: `SM.zToG/gToZ/vswr/gammaFromSwr/rl/ml/alongG/zin/qw/firstMin` (`src/tools/smith-chart.js`), `rxMath` and `berTheory` (`src/core/bench-model.js`), `erfc` and `Q` (`src/core/units.js`), `DG.erfc/Q/Qinv/berTheory` (`src/digital/digital-lab.js`). Three `erfc` implementations (one with a 1.2×10⁻⁷ error) and four BER copies are now one. The wrappers catch the engine's `EngineeringError` and return NaN, so a screen never throws while drawing; the Smith chart keeps its own limit policy (open circuit, |Γ| = 1).
* **Bench BER and `Q` changed by up to 1.1×10⁻⁷ relative** (the old fit against the exact value). **The Digital Lab's `erfc` between 2 and 3 is now accurate**: the old `1 − erf(x)` lost up to 2×10⁻¹² there; the engine is 2.7×10⁻¹⁶ against 50-digit mpmath. One plotted point on module 17 moves by about 3×10⁻¹² px; the equivalence run has one tolerance for that (`m17`, with the reason).
* **Invalid input now gives NaN instead of a plausible number** in four places that the screens cannot reach today: return loss for |Γ| > 1, |Γ| from VSWR < 1, the Bench receiver with LO ≤ 0 Hz (it also returns an `error`), Digital Lab BER for negative Eb/N0.

### Added
* Engine 1.1.0: `berAwgn` (BPSK, QPSK, coherent and non-coherent FSK, DPSK exact; M-PSK and square M-QAM nearest-neighbour approximations), `qinv`, `returnLossDb`, `mismatchLossDb`, `gammaAlongLine`, `imageFrequency`, `imageRejection`, `butterworthAttenuationDb`. Registry entries `rf-reflection`, `superhet` and `digital-ber` updated, with the measured error of the M-ary approximations (16-QAM 16 % high at 0 dB Eb/N0, 1 % at 8 dB; 64-QAM 35 % at 0 dB, 1.5 % at 12 dB).
* 234 new independent reference values (mpmath, scipy, numpy) and 34 new tests: `tests/engine/consolidation.test.js` compares the app with 3,927 outputs of its old code (`tests/fixtures/legacy-formulas.json`, captured before the change by `tests/engine/legacy-capture.mjs`) and fails if one of the consolidated formulas is written out again outside `src/engine/`; it also counts the copies that are kept on purpose. Three deliberate faults were each caught.

### Found (not changed)
* The documentation said the M-ary approximations are accurate above Es/N0 = 10 dB. For 64-QAM that is not so (8.5 % high at Eb/N0 = 8 dB). `docs/KNOWN_LIMITATIONS.md` now carries the measured values.
* `Q` is 5 to 10 times slower per call than the old copies (fixed 300-term continued fraction); the heaviest screen use went from 0.22 ms to 1.2 ms. Left as is; in TODO.
* Copies of VSWR, return/mismatch loss and image rejection remain in the Formula Library, Answer Checker, worked solutions, lab and practice text. They are counted, not yet checked against the engine (plan item P1-2b).

## Unreleased (P0-3): data-preservation tests

### Added
* `npm run test:data` (`tests/data/run.mjs`, also in CI): loads user data written by the 35.1.0 build into the current build and checks 7 things (9 with `OLD_DIST` pointing at a 35.1.0 `dist/`): all 20 routes open with no uncaught error and no stored value changed; the data is shown (learner, XP, sign-offs, report runs, profile); a new action adds to the stored data without touching the rest; the old `comms-lms-v1` key still migrates; the progress file round trip into an empty browser gives equal stores, keeps the replaced data in `comms-sync-backup-v1`, and "Restore the earlier copy" puts it back; damaged values (six kinds, in all 16 keys at once) never raise an uncaught error; and, against 35.1.0 itself, the same scripted session ends with identical stored data and data written by this build is read the same way by both.
* Fixtures `tests/fixtures/userdata-*.json` and their generators `tests/data/make-fixture.mjs` and `make-dense.mjs`. The data is **written by the 35.1.0 build under a script, plus synthetic fills**; it is not a real person's. `docs/DATA_MIGRATION.md` lists what is real, what is synthetic and what is not covered.
* A negative control: the suite failed five checks on a copy of the build that resets XP at start-up.

### Found (not changed)
* A damaged value in a progress store is overwritten the next time that store is saved, with no copy kept, and the review schedule is replaced at start-up. Same on 35.1.0 and on this build. Logged in `docs/KNOWN_LIMITATIONS.md` and `TODO.md`; no storage code was changed.
* The first differential run was not repeatable: random numbers drawn by canvas animations depend on frame timing. The check now runs with reduced motion and refuses to compare unless this build reproduces its own result.

## Unreleased (Phase 2): layout, keyboard and contrast, measured

### Fixed
* **Modules 9 and 10 widened the whole page on phones** by 107 to 201 px (at 414 down to 320 px wide): a visually hidden "Open" table-header label (added in 35.1.0 for screen readers) sat outside the table's scroller. Its cell is now its containing block.
* **Module 14 widened the page by 1 px at 320 px**: the file input and paste box now shrink with their column.
* **Buttons, fields and selects had a boundary of 1.3:1** against the background (WCAG 1.4.11 asks 3:1); empty fields had no other visible edge. New token `--line-strong` (#636e7a: 3.57:1 on the page, 3.06:1 on the lightest surface) is used for their borders. Fields with an inline border are covered by one interim attribute rule.
* The Phase 1 "Model class" badge set its size inline at 11 px (the readability layer only raises class-based sizes); now 12 px.

### Added
* `tests/layout/` (`audit.mjs`, `focus-audit.mjs`, `contrast-audit.mjs`) and five e2e checks: no page overflow and no target under 24 px at 320, 375, 768, 1024 and 1440 px on all 20 routes; every Tab stop has a visible focus indicator; control contrast; text at least 12 px; (the axe check is unchanged). Before the fixes the same audit found the overflow above and 294 controls under 3:1 on module 7.
* `docs/DESIGN_SYSTEM.md`: tokens with computed contrast, rules, keyboard map, what is not done.

### Not changed
Navigation, home page and visual identity. No measured defect called for a restructure.

## Unreleased (35.2.0 in progress): calculation engine, Link Lab noise and path clarity, engine regression suite

Phase 0 and 1 of the upgrade brief. Nothing existing was removed or renamed; everything added is marked `data-added` and the v34
equivalence test (20 routes × 25 steps) still passes with an unchanged list of intended differences. Not pushed, not released.

### Added
* **`src/engine/`**: framework-free engine (constants, dimension-checked units, noise cascade, propagation, capacity, analog, digital, DSP, RF, registry, self-test). See `docs/ARCHITECTURE.md`.
* **Link Lab**: a *feeder physical temperature* slider (default 290 K, so default numbers do not move); a path-model note ("ideal free space between isotropic antennas, not a coverage prediction", with applicability warnings); a note on `SNR in − SNR out = 10·log(1+T_e/T)` and how far "SNR in − NF" is off when the source is not 290 K; a note under the capacity chart saying what it holds fixed and that capacity is a limit, not throughput; an alert instead of wrong numbers when a setting cannot be calculated; three collapsed **Model information** panels (class, equations, assumptions, validity, limitations, references, validation).
* **Module 16**: "Engine regression suite": 38 cases in five implemented categories, run in the page, with JSON export; the three categories without cases are labelled NOT IMPLEMENTED.
* **Tests**: `tests/engine/` (17 independent regression tests, reference cases, edge cases, registry, self-test) and four browser checks; `validation/` generates references with numpy, scipy, mpmath and scikit-rf. Suite totals: 104 unit tests, 27 browser checks.
* **Docs**: `ENGINEERING_AUDIT`, `IMPLEMENTATION_PLAN`, `IMPLEMENTATION_STATUS`, `MODEL_REGISTRY`, `VALIDATION_MATRIX`, `VALIDATION_REPORT`, `KNOWN_LIMITATIONS` in `docs/`.

### Changed
* `linkMath` (`src/core/bench-model.js`) computes noise through the engine's cascade; all previous output fields are kept and the default numbers are identical. A feeder at a temperature other than 290 K now has noise factor `1 + (T_p/T0)(L−1)` instead of `L`. The result gains `Tsys`, `degradationDb`, `nfShortcutErrorDb`, `feedT`, `path` and, for impossible inputs, `error`.
* `src/core/units.js` takes c, k, T0 and Z0 from `src/engine/constants.js`. Z0 is `μ0·c` from CODATA 2022 (376.730313411 Ω; 35.1.0 had 376.730313668 Ω, and v34 used 377 Ω); the equivalence harness substitutes the same literal for v34's 377 in the EMC lab, as it substituted the 35.1.0 value before.
* `tests/equivalence/run.mjs` leaves `[data-added]` elements out of the comparison on the new builds, and waits 1 s instead of 0.2 s before each route's DOM snapshot, for all three pages. Module 19 builds its report preview on a timer; at the old 0.5 s total the snapshot held the empty preview in 2 of 3 runs on one machine (never in v34), and with the longer wait it matched in 2 of 2. The run takes about 20 s longer.

### Not changed
* The Es/N0 shortcut (decision 5), the Bench's own `erfc`, Smith chart arithmetic, `rxMath`, scope/spectrum and the Digital Lab: still their own copies; see `docs/IMPLEMENTATION_STATUS.md`.

## Earlier, unreleased (on top of 35.1.0): physics audit fixes, undefined-name test

### Added
* **`tests/undefined-names.test.js`** reads every module in `src/` and fails on a name that is used but declared or imported
  nowhere. That is the mistake that stays invisible until a screen is opened ("NrDo is not defined" in the Derivation Trainer, found
  in a refactor of this code base): the build and the import-only test do not see it. The scanner is `tests/lib/undefined-names.mjs`
  (a small scope analysis on the parser that ships with Vite, no new dependency). The test has its own cases for the scanner, a
  control that removes one used import from a real module and expects it to be found, and a list of the browser globals the app
  uses; a new browser API in `src/` fails the test until it is added to that list.


Model corrections from an external audit patch, applied without its Es/N0 change (see "Not changed"). All numbers below were
recomputed independently of the code (numpy, the published P.838-3 table, the definitions of the constants).

### Changed
* **Rain specific attenuation uses the ITU-R P.838-3 Gaussian-sum formula** for k and α (same coefficients as
  `link-planner/src/core/p838.ts`) instead of interpolating a 22-point table. Before, γ_R was within 2.3 % of the Recommendation
  from 6 GHz and within 6.7 % between 4 and 6 GHz, and any frequency below 4 GHz was treated as 4 GHz; now the formula holds from 1 to
  1000 GHz (outside that the frequency is held at the limit). The old table stays in `LAB.mw.T` only as a cross-check: the formula
  agrees with its 22 published values to 0.1 % in k and α, both polarisations. The Microwave lab's assumption and limit text and its
  "outside 4-40 GHz" warning were reworded: the coefficients are defined over the wider range, the ITU-R P.530 method is stated to 40 GHz.
  Specialty satellite rain attenuation uses the same function, so it changes in the same way.
* **AM above 100 % modulation (m > 1) reports the power of the clipped envelope.** v34 showed P_t = P_c(1 + m²/2) and η = m²/(2 + m²),
  which only hold for m ≤ 1. Now P_c is the square of the clipped envelope's mean over 2R, P_t its mean square over 2R, each sideband the
  fundamental of f_m, η = 2 P_sb / P_t, and the remainder is shown as splatter power. For V_c = 1 V, V_m = 1.5 V into 50 Ω: P_t 20.90 mW
  (v34: 21.25 mW), P_c 11.84 mW (10.00 mW), each sideband 4.46 mW (5.63 mW), η 42.7 % (52.9 %). For m ≤ 1 nothing changes.
* **One set of constants for the simulators**, derived from the definitions in `core/units.js`: free-space loss 20 log(4π·10⁹/c) =
  32.4478 dB for MHz and km (92.4478 dB for GHz and km) where the code used 32.44, 32.45 and 92.45 in different places; the thermal
  noise density kT₀ = −173.975 dBm/Hz in the EMC interference check (was −174); the free-space impedance 376.73 Ω in the EMC field
  strength (was 377). Shifts are at most 0.008 dB, 0.025 dB and 0.07 % respectively.
* **EMC simulator wording:** "Co-boresighted carriers / antennas" with a hint that only antennas in the same main beam may be summed,
  a warning when more than one is summed (the default is 3) that says so, and the limit is labelled "ICNIRP 1998" with a pointer to
  the 2020 note in the assumptions.

### Not changed
* **Es/N0 from link SNR** stays as decided (disclosure only). The patch also changed it to the exact Es/N0 = SNR + 10 log(B/R_s) in the
  Bench panel, but the challenge checks (`src/bench/bench-data.js`) and the module 3 sandbox (`src/learn/course-content.js`) keep the
  old formula, so with the link tied the panel and the challenge would disagree by 3 dB at the challenge's own settings. See TODO.
* **Practice problems and worked solutions keep the textbook constants** (92.45, 32.44, −174 dBm/Hz, 377 Ω), as they keep c = 3×10⁸.

### Tests
* The rain test checks the formula against the 25 reference frequencies (4-40 GHz) and the 22 published table values, and
  spot-checks 2 GHz. New tests: the clipped AM power split, the constants against their definitions, the field strength with η₀.
* The v34 equivalence test runs v34 with the 11 lines changed that carry the rounded constants (free-space loss in the bench, microwave,
  DAS, satellite, VHF and EMC calculations, kT₀ and η₀ in the EMC one; `V34_SOURCE_CHANGES` in `tests/equivalence/run.mjs`), and stops
  if any of them no longer matches exactly once. A 0.008 dB shift flips the last digit of some value on almost every route (capacity,
  detector level, bars, a point of a plot saved in the lab report), so masking each place would hide more than it explains; with
  the constants changed, the new builds are compared with v34 exactly as before. The rain, AM and EMC-wording changes do not show on
  any default route and are covered by the unit tests.

## 35.1.0 (2026-12-07): modules are built when opened, idle is idle, reduced motion

Performance work. No calculation, model or text changed. Numbers are from `npm run perf` (390×844 phone viewport, web fonts
blocked, headless Chromium on the development machine; time to a usable UI is the median of 3 loads; CPU throttle by the
browser's own emulation): 35.0.0 → 35.1.0.

| Measured (phone viewport, headless Chromium) | 35.0.0 | 35.1.0 |
|---|---:|---:|
| Home: elements / buttons | 18,562 / 1,534 | 474 / 49 |
| Home: JavaScript heap | 29.7 MB | 5.4 MB |
| Time to a usable Home, CPU 1× / 4× / 6× | 454 / 1,920 / 3,028 ms | 149 / 431 / 669 ms |
| Time to a usable module 3 (scope), same | 484 / 2,107 / 3,167 ms | 232 / 695 / 981 ms |
| Time to a usable module 7 (formulas, the largest), same | 585 / 2,481 / 3,764 ms | 313 / 1,241 / 2,017 ms |
| Time to a usable module 13, same | 454 / 1,807 / 2,842 ms | 155 / 491 / 734 ms |
| Idle on Home: animation frames per second | 299 | 0 |
| Idle on Home: React commits per minute | 30 | 0 |
| Idle on Home: CPU | 3.2 % | 0 % |
| Idle in module 3 (scope and spectrum on screen): frames per second | 299 | 120 |
| Idle in module 3: CPU | 46.8 % | 44.3 % |
| First open from Home at 4× CPU: modules 5 / 9 / 13 / 17 | 369 / 346 / 464 / 348 ms | 119 / 120 / 130 / 129 ms |
| First open from Home at 4× CPU: module 3 | 664 ms | 316 ms |
| First open from Home at 4× CPU: module 7 / module 8 | 698 / 884 ms | 820 / 616 ms |
| After opening all 19 modules: elements / buttons | 18,198 / 1,489 | 18,188 / 1,488 |

Both columns come from the same script on the same machine, run one after the other. Times move by 10 to 15 % between runs of
the same build (35.0.0 measured twice gave 513 and 454 ms for Home at 1×), so only differences much larger than that mean
anything; the counts (elements, frames, commits) are stable. Two results are not improvements: module 3 still draws its two
canvases 60 times a second and uses about the same CPU (45 %, drawing in software; a phone with a GPU will differ and no real
device was measured), and module 7 opens no faster the first time, because it now does at that moment the work it did at start.

### Changed
* **A module is built the first time you open it** and keeps its state when you leave it. v34 and 35.0.0 built all 19 at start
  and hid 18 of them with the `hidden` attribute. Home now holds 474 elements instead of 18,562 (and 49 buttons instead of 1,534).
* **A module you left is frozen** while the bench changes elsewhere: moving a slider in module 2 no longer re-renders the
  modules you have visited. When you come back it shows the current state (tests/e2e checks both).
* **Canvas animations (scope, spectrum, constellation, receiver) run only while the canvas is on or near the screen.**
  v34 kept every canvas in a `requestAnimationFrame` loop all the time, about 300 callbacks a second at idle on Home.
* **`prefers-reduced-motion`:** nothing animates. Each canvas is drawn as a still frame when it appears and again whenever a
  control changes it or it is resized; the setting is followed live. (v34 ignored it for canvases.)
* **No re-render of the whole app every 2 seconds.** The status log in module 4 ("Live telemetry") was `App` state, so each
  line re-rendered everything; it is now a small store and only the console re-renders. The navigation context value is memoised.
* **The drive test (module 9) pauses when you leave the module** instead of running on in the hidden page.
* **`?mount=all`** (add it to the address) restores the v34 way of mounting, to tell whether a problem comes from lazy mounting.

### Tests
* 10 new browser checks (23 in all): Home builds no module and stays under an element budget; a deep link builds only its own
  module; every module opens by deep link on a fresh load; a module keeps its state; a left module is frozen (zero DOM changes
  while the bench changes) and current on return; search jumps (lesson, formula, term, competency) on a module that has not
  been opened show the same page as when every module is built; Home is idle (no animation frame, no React commit) and module 4 re-renders only its
  console; canvases stop when hidden or off screen and resume; the drive test pauses; reduced motion (no loop, canvases still
  drawn and following the controls, live switching). 5 new unit tests for the log store. `npm run perf` reports the numbers above.
* The v34 equivalence test now opens the new builds with `?mount=all` and removes `IntersectionObserver` from all three pages:
  the scripted session draws on `Math.random` in mount order and canvas frames depend on timing, so those two changes cannot be
  compared like for like. With them off the result is unchanged: 20 routes × 25 steps identical to v34 apart from the same 9 masked changes.
  The test also waits for a `fetch` the page has started before it reads the page after each step. Module 14 of the multi-file
  build fetches its offline copy (about 85 ms, the pause was about 60 ms), so the result depended on the speed of the machine and
  the job failed once on CI with the same source that passed on the next run; with the copy delayed by 400 ms the old wait fails and the new one passes.

### Differences you can notice
* Practice problems and other mount-time random choices are drawn when a module is first opened, not at page load.
* An expired mock-exam sitting saved by an earlier session is scored when module 12 is first opened, not at page load.
* A module you have visited but are not looking at is not updated until you open it again (it is up to date when you do).
* A visited module stays in the page, as every module did before, so after visiting all 19 the page is as large as 35.0.0's
  from the start; only the open module is re-rendered.

### Not changed (see TODO.md)
The JavaScript is still one chunk (2.1 MB, 660 KB gzip: content data is still bundled), web fonts still come from Google
Fonts, and the Formula table, the Glossary and the Mock exam still take 0.6 to 0.8 s to open for the first time at 4× CPU
throttle: the work they did at start now happens when they are first opened.

## 35.0.0 (2026-11-28): modular source, tests, Vercel-ready

CommsLab moves into this repository as `commslab/`. The behaviour of v34 is preserved (see "Proof" below); the changes
below are the complete list of differences.

### Proof that nothing else changed
`npm run test:equiv` runs the same seeded, clock-frozen session (20 routes × 25 scripted clicks and control changes) on the
v34 file, the new multi-file build and the new single-file build, and compares the rendered DOM and page text. The only
differences are the ones listed under "Changed" and "Fixed" (each is a masked entry in `INTENDED`/`TOLERANT`).

### Added
* **Modular source:** 59 ES modules in `src/`, recovered mechanically from the v34 script (`tools/migrate/`, see
  docs/ARCHITECTURE.md), built with Vite 5.
* **Two builds:** a multi-file site (`dist/`, for Vercel) and a single self-contained file (`dist-single/index.html`).
* **Tests:** 31 unit tests (engineering checks against scipy/mpmath, the validated P.838-3 fit and closed forms; content
  inventory; the in-app answer checker; every module importable alone), 13 browser tests, and the v34 equivalence test.
* **CI:** `.github/workflows/commslab.yml`, running only when `commslab/` changes.
* **Served at `/commslab/` by the main site**, like the link planner: `scripts/build-commslab.mjs` builds it into `public/commslab/` as part of `npm run build`,
  and the site's `vercel.json` carries its strict Content-Security-Policy, asset caching and the offline-file download header. The browser tests serve
  the build exactly that way (`/commslab/`, `/commslab`, the clean URL of the offline file).
* **Skip-to-content link** (first tab stop) and a **page title per module**.
* **Documentation:** README, ARCHITECTURE, VERIFICATION, DEPLOYMENT, AUDIT, TODO.

### Changed
* The **Es/N0 note** under "Link noise to Link Lab SNR" (module 3, digital) states that the link SNR is used as Es/N0 and shows
  the offset 10 log(B/R_s) (5.1 dB at the default settings). The calculation is unchanged.
* **Dish gain** in the satellite and microwave labs uses c = 299 792 458 m/s (v34's satellite lab used 3×10⁸: up to 0.006 dB
  different). Displayed satellite figures can move in the last digit.
* **"Save an offline copy"** now also works on the multi-file site: it downloads `commslab-offline.html` (v34's method, which
  re-serialises the running page, would have produced a 1.8 KB file without the app there). On the single-file build it works as before.
* **Smaller:** page 3.07 MB → 2.14 MB (single file) and 813 KB → 668 KB gzip; the 1,373-icon library is replaced by the 109
  icons used; React and Lucide come from npm. Time to a usable UI at 6× CPU throttle: 4.2 s → 2.8 s (unthrottled 0.9 s → 0.6 s).
* `<title>` and the description, Open Graph, theme-color and icon tags are in `<head>` (in v34 they were in `<body>`).
* The Tailwind Play CDN script is removed. The app never needed it: the inlined utility CSS covers every class on screen
  (a test checks this), and it made the page depend on a third-party script.
* The host-specific `claude:viewport-fit-sides` meta tag is dropped.

### Fixed
* Switching the speaker off in module 2 raised an uncaught `InvalidStateError: Cannot close a closed AudioContext`.
* The AM/FM summary pane in module 3 could not be reached with the keyboard (WCAG 2.1.1).
* An empty `<th>` over the Open buttons in the Engineering Lab and Specialty directory (axe: empty-table-header).
* `document.title` never changed from module to module (WCAG 2.4.2); no way to bypass the navigation (WCAG 2.4.1).

### Known, not changed (see TODO.md)
All 19 modules are still mounted at once; content data is still in the main chunk; web fonts still come from Google Fonts;
sync and accounts remain Claude-only; rain coefficients are interpolated from a 22-point table (γ_R within 6.7 %, usually
within 0.1 %); 67 content items "need a look" and 5 are "not found" in the v34 content-review register.

## 34 (v34, Claude Cowork): baseline
Single-file build, 19 modules, 27 lessons, 120 formula cards, 251 glossary terms, 20 simulators. Kept untouched in
`legacy/commslab-v34.html` (SHA-256 `33ce412210a57ef2dc0ea292580f6f9371f42ff50ce9be082cea34a709b6e136`).
