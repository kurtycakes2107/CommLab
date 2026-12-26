# Model registry

The machine-readable source is `src/engine/registry.js` (the engine models) and `src/engine/registry-simulators.js` (the simulator screens), rendered in the
app as **Model information** panels. `tests/engine/registry.test.js` fails if an entry is incomplete, uses an unknown class, or names a test or file that
does not exist; `tests/engine/registry-simulators.test.js` fails if a simulator in the app has no entry or an entry is shown nowhere. This page is the same
table in prose, plus what is still missing.

Classes used: Analytical · Numerical · Statistical · Empirical · Illustrative · Time-scaled visualization · Simplified educational approximation · Imported measurement data.
Engine version 1.3.4; every entry below was last verified 2026-12-26 (the date its tests last passed in the session that edited it).

## Registered (in `src/engine/`, tested against independent references)

| Id | Model | Class | Where used in the app |
|---|---|---|---|
| `noise-cascade` | kTB, noise factor, T_e, Friis cascade, passive stage at physical temperature, SNR at any source temperature, NF-subtraction shortcut error | Analytical | Link Lab (module 4) through `linkMath`; Model panel there |
| `path-free-space` | Free-space loss with applicability warnings (near field, far-field distance, ground-wave/sky-wave regime below 30 MHz) | Analytical | Link Lab path note |
| `path-log-distance` | Log-distance median loss; two-ray asymptote with crossover distance; free space plus entered extras; radio horizon | Empirical | engine only (no UI yet) |
| `capacity` | Shannon–Hartley with fixed-power and fixed-SNR sweeps, wideband limit, Eb/N0 limit, Eb/N0 and Es/N0 from SNR | Analytical | Link Lab capacity note |
| `rf-reflection` | Γ, VSWR, return and mismatch loss, rotation along a line, line input impedance (lossless or lossy), quarter-wave transformer, open/short/matched limits | Analytical | Smith Chart Lab (module 15) for those quantities; its single-stub solver and chart geometry are not in the engine |
| `superhet` | LO, image (also for a mistuned LO), mixing solutions, high/low injection, image rejection of one tuned circuit, idealised Butterworth IF filter response | Analytical | Bench receiver `rxMath` (module 2); the Bench worked solutions still carry their own arithmetic |
| `analog-am-fm-pcm` | AM power split (m ≤ 1), FM index and Carson, PCM rate and SQNR, aliasing | Analytical | engine only |
| `digital-ber` | erfc (10⁻¹⁵), Q and its inverse, BPSK/QPSK/coherent FSK/DPSK/non-coherent FSK error probability (exact), M-PSK and square M-QAM (nearest-neighbour approximation, measured against the exact symbol error rate), Clopper–Pearson upper bound on BER | Analytical (binary schemes), Approximation (M-ary) | Bench `berTheory`, Digital Lab Q and BER (module 17), `units.js` erfc/Q; the regression suite |
| `statistics-monte-carlo` | Seeded generator and Gaussian draw, simulated BPSK errors with exact (Clopper–Pearson) and Wilson intervals, Student t quantiles and intervals, bits needed for a target error count; log-beta and incomplete beta function (`special.js`) | Statistical | Digital Lab, Bit errors page: the simulated run and its exact interval and seed; `berUpperBound` (Bench) uses the same quantile |
| `dsp-spectrum` | Radix-2 FFT, six windows, coherent gain, ENBW, calibrated one-sided amplitude spectrum | Numerical | engine only; module 3 does not use it yet |
| `constants-units` | 2019-SI exact constants, CODATA 2022 vacuum constants, textbook set, dimension-checked conversion (`convert`, `Quantity`), dB helpers | Analytical | `src/core/units.js` takes its constants from here; the formula calculators' unit selectors (module 7) convert with `Quantity` |

"Engine only" means the function is tested and available but no screen calls it yet. Where a row names a screen, that screen calls the engine for the quantities listed; copies of the same formula in worked solutions, the Formula Library, the Answer Checker and lab text are kept on purpose and counted by `tests/engine/consolidation.test.js` (plan item P1-2b will check them against the engine).

## Registered simulator screens (`src/engine/registry-simulators.js`, 29 entries)

Each screen below shows its panels (collapsed) at the end of the simulator: modules 1 to 3 below the bench tabs, module 15 under the assumptions box,
the Digital Lab under each page, and the 20 simulators of modules 9 and 10 under the simulator on the "Simulator" tab (`SimShell`).
"Independent" means the listed tests compare with values that do not come from this code (hand derivations, mpmath, scipy, scikit-rf, a specification's
published values, a property proved on paper); the last column says what is **not** covered.

| Id | Screen | Class | Independent check | Not covered by an independent check |
|---|---|---|---|---|
| `bench-block-diagram` | Block diagram engine (1) | Illustrative | yes (P1-4c): every number on every block for 11 states against an independent calculation (image rejection, Butterworth by scipy, free-space loss from c) | the drawing and layout, the text of the equations, the band table (recalled, not looked up), the IF filter is a model |
| `bench-receiver` | Superheterodyne control deck (2) | Simplified | yes: f_IF, image, IFRR | the third-order IF response, the preselector curve as drawn, the audio indication |
| `bench-scope` | Oscilloscope and constellation (3) | Time-scaled | yes: AM/FM power and line formulas, constellation energy | the drawn waveform and its time compression; the random noise (unseeded) |
| `bench-spectrum` | Spectrum display (3) | Simplified | yes: AM sidebands, FM Bessel lines, Carson | the display resolution (span/160) and the −84 dBm random noise floor, which are drawing conventions |
| `analog-am-fm-pcm`, `digital-ber` | AM/FM/digital panel (3) | existing entries | yes | see their entries |
| `smith-chart` | Smith chart lab (15) | Analytical | yes: stub solver, slotted line and quarter-wave positions against a scan of the line (`tests/smith-chart.test.js`) | the drawing of the chart |
| `digital-pulse-shaping` | Digital Lab: pulse shaping and eye | Numerical | yes: Nyquist criterion, raised-cosine formula | the 1,024-pattern error rate with ISI |
| `digital-line-codes` | Digital Lab: line codes | Analytical | yes: every code decodes to what was sent; AMI/HDB3/B8ZS/Manchester rules | the closed-form power spectra |
| `digital-pcm-tdm` | Digital Lab: PCM and TDM | Numerical | yes: 6.02n + 1.76 (below it by a stated, shrinking amount), μ-law inverse, T1 frame | the segmented G.711 curve is not modelled |
| `digital-hamming` | Digital Lab: error coding | Analytical | yes: all 112 single errors corrected, minimum distance 3, word error 21p² | the coded-BER curve against E_b/N₀ |
| `lab-das` | IBS-DAS Designer (9) | Simplified | yes (equations and geometry, not measurements): free-space term from c and π, linear-power splitter and branch budgets, coverage grid against exact integer geometry, reach | cable data and the √f scaling, the 0.5 dB excess loss, exponent and wall losses against measurements, the floor plan, the optical limits |
| `lab-mw` | Microwave Link Designer (9) | Empirical | yes: rain (P.838-3, P.530), free-space loss; since P1-4c the gas table (itur, P.676), the knife edge (Fresnel integral), geometry constants, and the budget arithmetic on flat and ridge terrain | the Vigants form against measurements, the generated rolling terrain, modulation thresholds. **Found:** the gas table is −15 % to +58 % from P.676 at 7.5 g/m³ (the lab text said about ±40 % and now gives the figures, P1-4e). **Compared in P1-4d:** the Vigants margin differs from ITU-R P.530-17 (ITU-Rpy) by −17 to +11 dB for the default factors (a characterisation, not a validation; the lab text now says so, P1-4e) |
| `lab-dt` | Drive Test Visualizer (9) | Simplified | yes (equations, not measurements): path loss, noise from k·T0, throughput, hole shape, SINR and RSRQ from linear powers, the −3.01 dB RSRQ limit; since P1-4d the whole drive run and report (24 settings and 15 crafted sequences against a second implementation) and the shadow field | the handover and radio-link-failure rules themselves, the 0.75 factor and 5.55 cap, the TR 36.942 text; the log is synthetic. **Found in P1-4d:** the 1 s radio-link-failure timer fired one sample late at 180 km/h (fixed in P1-4e, model 1.0.1); the ±2.5 σ shadow limit never acts (documented in the lab text) |
| `lab-tna` | Telecom Network Architecture (9) | Simplified | yes: every latency part in exact fractions, NR numerology, fibre delay against c/n, capacity and bottleneck | node delays, the spectral efficiencies, the 4G and 5G presets, the distances (the 4G and 5G comparison rows are checked since P1-4d) |
| `lab-bh` | Microwave Backhaul Network (9) | Simplified | yes: routes, isolation and loads against networkx, conservation, the ring capacity needed, Vigants–Barnett arithmetic and scaling | the constant and the A, B factors against ITU-R P.530, independence of the two ring directions, the proportional-reduction rule |
| `lab-dc` | Data Center Network (9) | Simplified | yes: ECMP collision by exact counting and by seeded simulation, the oversubscription arithmetic, bisection against a networkx max flow (even leaf counts), k³/4 hosts, optic selection | bisection for odd leaf counts, the optic reach table against IEEE 802.3, uniform traffic, ideal hashing |
| `lab-tv` | TV Broadcasting System (9) | Empirical | yes (P1-4c): timing and bit rate in exact fractions, Hata, link budget and radius (closed form), constants derived from c, the earth radius and the normal distribution; carrier counts and pilot spacings recalled, not looked up | Hata against measurements, the fixed overhead fractions, the required C/N (a fitted gap above Shannon), video bit rates |
| `lab-fo` | Fiber Optic Link Budget (9) | Simplified | yes (P1-4c): the budget in linear power for 120 links, the longest span, the splitter form | fibre attenuations, the transceiver table (IEEE 802.3), real splitter datasheets |
| `lab-sa` | RF Spectrum Analyzer (9) | Simplified | yes: 1.0645 and 2.51 dB by numerical integration, noise level from k·T0, harmonic and intermodulation laws by FFT, sweep-time scaling; since P1-4d the trace statistics (exact log-detected noise, phase-noise skirt, Gaussian filter, channel power), the automatic RBW and attenuation rules, k = 2.5, the peak rule and the `erfx` accuracy | the noise figures, the intercept points, the mixer limit and the phase-noise numbers against an instrument, the scenarios. **Found in P1-4d:** `erfx` was accurate to 1.5e-7 only (fixed in P1-4e: the engine's erfc, model 1.0.1) |
| `spec-sat` | Satellite Link Designer (10) | Analytical | yes: slant range, free-space loss, delay, rain coefficients | rain-height relation, DVB-S2 threshold table, combined E_s/N₀ |
| `spec-tel` | Telephony Traffic Calculator (10) | Analytical | yes: Erlang B and C against exact arithmetic | none known |
| `spec-rad` | Radar Range Explorer (10) | Analytical | yes: Albersheim and radar-equation closure | Albersheim itself is an approximation |
| `spec-wl` | Wi-Fi and IoT Link Planner (10) | Simplified | yes: free-space equality, range round trip, LoRa timing and bit rate in exact fractions, sensitivity from k·T0, duty-cycle and battery arithmetic | the Wi-Fi, Bluetooth and Zigbee tables, exponents and wall losses, the fade margin, LoRa variants, battery self-discharge |
| `spec-mimo` | Array and MIMO Lab (10) | Statistical | yes (P1-4c): weights, pattern, directivity and grating lobes for 60 arrays; capacity against numpy determinants and Telatar's exact formula; channel statistics | the correlated-channel model against measurements. **Found:** the displayed 200-draw capacity has a sampling error of 0.05 to 0.12 bit/s/Hz that is not shown; the beam width reads up to 0.5° wide |
| `spec-ip` | OSPF Path Explorer (10) | Simplified | yes: cost and the equal-cost paths of every pair against networkx, widest path by brute force, the cost rule; since P1-4d the widest path and the bottleneck of every equal-cost path for 1,344 pair and failure cases, and the warnings | the teaching topology, vendor cost behaviour, areas, LSAs, timers, convergence, equal sharing of traffic |
| `spec-opt` | PON and DWDM Planner (10) | Simplified | yes (P1-4c): PON and DWDM arithmetic for 100 settings each, the derived 58 dB and 2488.32 Mbit/s | the class limits and required-OSNR table (recalled, not looked up), 0.5 dB per connector and 0.1 dB per splice |
| `spec-hf` | HF Skywave Planner (10) | Simplified | yes: secant-law MUF | FOT and skip distance (follow from the same geometry) |
| `spec-vhf` | VHF/UHF Coverage Planner (10) | Simplified | yes: radio horizon; since P1-4c the path-loss function, the range (closed form), level and margin, the breakpoint | the clutter values and the plane-earth form against measurements |
| `spec-emc` | RF Exposure and EMC Checker (10) | Analytical | yes: power density, ICNIRP 1998 levels | the co-site interference arithmetic; later ICNIRP editions are not modelled |
| `spec-sec` | Crypto Strength Lab (10) | Simplified | yes: primes, modular exponentiation and Diffie–Hellman against sympy and Python, search-time arithmetic exact | the strength table and the NIST rows against the standards, the average-half-space model, random passwords; toy sizes only |

Every simulator now has an independent check and none is marked "not independent" (P1-4b closed the last nine, P1-4d then checked the parts that five of them and `lab-mw` had listed as unchecked: `lab-das`, `lab-dt`, `lab-tna`, `lab-bh`, `lab-dc`, `lab-sa`, `spec-wl`, `spec-ip`, `spec-sec`; P1-4c completed the five that were partial, `bench-block-diagram`, `lab-tv`, `lab-fo`, `spec-mimo`, `spec-opt`, and the parts of `lab-mw` and `spec-vhf` that had none). `tests/engine/registry-simulators.test.js` pins that no entry is left `independent: false`; the panel keeps its wording for one that is added without a check.

For the sixteen closed in P1-4b and P1-4c the checks verify that the code implements the equations printed in the panel and satisfies identities the model must obey. They are **not** comparisons with measurements, and each of those panels says so in its first sentence under Validation. `validation/scripts/generate_simulator_reference.py` (P1-4b) and `validation/scripts/generate_partial_simulator_reference.py` (P1-4c) compute the expected values without reading the JavaScript, in four ways: with a library the app does not use (networkx, sympy, Python integers, a numpy FFT and determinants, mpmath, scipy Fresnel integrals, Laguerre polynomials and windows, itur for ITU-R P.676), from constants (c, π, h, the Boltzmann constant, the earth radius), as the same documented equation worked another way (linear power, exact fractions, a closed-form root), or as a property the model must satisfy. `validation/scripts/generate_unchecked_parts_reference.py` (P1-4d) adds networkx for the OSPF paths, scipy and mpmath integrals for the analyzer trace statistics, numpy and exact fractions for the drive run, and ITU-Rpy for the P.530-17 comparison. `tests/engine/simulator-reference.test.js`, `tests/engine/partial-simulator-reference.test.js` and `tests/engine/unchecked-parts-reference.test.js` label each check LIBRARY, DERIVED, SECOND ROUTE or PROPERTY (the second also RECALLED, for a number written from memory and used only as a loose cross-check). `tests/engine/registry-simulators.test.js` checks that these entries name their file, say they are not measurements and list what stays unchecked, and that every test file any entry names exists.

## Present in the app but not in the registry

* **Derivation Trainer** (module 18) is a step-by-step derivation exercise, not a simulator with inputs and outputs; it has no model entry.
* **The 95 calculators** (Formula Library) compute one formula each; their formulas are the ones in `docs/VALIDATION_REPORT.md` section 6 and the kept copies counted in `tests/engine/consolidation.test.js`. They have no per-calculator entry.
* **Worked solutions, practice generators and the Answer Checker** carry their own copies of some formulas (counted and listed in the same test); they are not simulators.

## Rules for an entry

* References are author and title (or organisation and number) only. No page numbers, editions or section numbers are given unless checked against the book.
* `validation.independent` is true only if the expected values come from another implementation or from a hand derivation, never from the code under test.
* No entry claims standards compliance, accreditation, instructor review or endorsement.
* Changing a model changes its entry, its assumptions text and its test in the same commit.
