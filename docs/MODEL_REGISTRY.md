# Model registry

The machine-readable source is `src/engine/registry.js` (the engine models) and `src/engine/registry-simulators.js` (the simulator screens), rendered in the
app as **Model information** panels. `tests/engine/registry.test.js` fails if an entry is incomplete, uses an unknown class, or names a test or file that
does not exist; `tests/engine/registry-simulators.test.js` fails if a simulator in the app has no entry or an entry is shown nowhere. This page is the same
table in prose, plus what is still missing.

Classes used: Analytical · Numerical · Statistical · Empirical · Illustrative · Time-scaled visualization · Simplified educational approximation · Imported measurement data.
Engine version 1.3.0; every entry below was last verified 2026-12-23 (the date its tests last passed in the session that edited it).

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
| `bench-block-diagram` | Block diagram engine (1) | Illustrative | no | the drawing; the numbers on the blocks come from models that have their own tests |
| `bench-receiver` | Superheterodyne control deck (2) | Simplified | yes: f_IF, image, IFRR | the third-order IF response, the preselector curve as drawn, the audio indication |
| `bench-scope` | Oscilloscope and constellation (3) | Time-scaled | yes: AM/FM power and line formulas, constellation energy | the drawn waveform and its time compression; the random noise (unseeded) |
| `bench-spectrum` | Spectrum display (3) | Simplified | yes: AM sidebands, FM Bessel lines, Carson | the display resolution (span/160) and the −84 dBm random noise floor, which are drawing conventions |
| `analog-am-fm-pcm`, `digital-ber` | AM/FM/digital panel (3) | existing entries | yes | see their entries |
| `smith-chart` | Smith chart lab (15) | Analytical | yes: stub solver, slotted line and quarter-wave positions against a scan of the line (`tests/smith-chart.test.js`) | the drawing of the chart |
| `digital-pulse-shaping` | Digital Lab: pulse shaping and eye | Numerical | yes: Nyquist criterion, raised-cosine formula | the 1,024-pattern error rate with ISI |
| `digital-line-codes` | Digital Lab: line codes | Analytical | yes: every code decodes to what was sent; AMI/HDB3/B8ZS/Manchester rules | the closed-form power spectra |
| `digital-pcm-tdm` | Digital Lab: PCM and TDM | Numerical | yes: 6.02n + 1.76 (below it by a stated, shrinking amount), μ-law inverse, T1 frame | the segmented G.711 curve is not modelled |
| `digital-hamming` | Digital Lab: error coding | Analytical | yes: all 112 single errors corrected, minimum distance 3, word error 21p² | the coded-BER curve against E_b/N₀ |
| `lab-das` | IBS-DAS Designer (9) | Simplified | **no** | everything |
| `lab-mw` | Microwave Link Designer (9) | Empirical | yes: rain (P.838-3, P.530), free-space loss | gas absorption, Vigants multipath, knife-edge, the budget arithmetic |
| `lab-dt` | Drive Test Visualizer (9) | Simplified | **no** | everything; the log is synthetic |
| `lab-tna` | Telecom Network Architecture (9) | Simplified | **no** | everything |
| `lab-bh` | Microwave Backhaul Network (9) | Simplified | **no** | everything |
| `lab-dc` | Data Center Network (9) | Simplified | **no** | everything |
| `lab-tv` | TV Broadcasting System (9) | Empirical | **no** (only the DVB-T2 timing table is compared with the specification's values) | bit rate, Hata coverage, shadowing margin |
| `lab-fo` | Fiber Optic Link Budget (9) | Simplified | **no** (only the splitter-loss lower bound) | the budget arithmetic |
| `lab-sa` | RF Spectrum Analyzer (9) | Simplified | **no** | everything |
| `spec-sat` | Satellite Link Designer (10) | Analytical | yes: slant range, free-space loss, delay, rain coefficients | rain-height relation, DVB-S2 threshold table, combined E_s/N₀ |
| `spec-tel` | Telephony Traffic Calculator (10) | Analytical | yes: Erlang B and C against exact arithmetic | none known |
| `spec-rad` | Radar Range Explorer (10) | Analytical | yes: Albersheim and radar-equation closure | Albersheim itself is an approximation |
| `spec-wl` | Wi-Fi and IoT Link Planner (10) | Simplified | **no** | everything |
| `spec-mimo` | Array and MIMO Lab (10) | Statistical | **no** (array pattern only: 10 log N, −12.8 dB side lobe) | the capacity estimate; its sampling error is not displayed |
| `spec-ip` | OSPF Path Explorer (10) | Simplified | **no** | everything |
| `spec-opt` | PON and DWDM Planner (10) | Simplified | **no** (only the splitter-loss lower bound) | OSNR and budget arithmetic |
| `spec-hf` | HF Skywave Planner (10) | Simplified | yes: secant-law MUF | FOT and skip distance (follow from the same geometry) |
| `spec-vhf` | VHF/UHF Coverage Planner (10) | Simplified | yes: radio horizon only | this simulator's own path-loss function, the range search, clutter term |
| `spec-emc` | RF Exposure and EMC Checker (10) | Analytical | yes: power density, ICNIRP 1998 levels | the co-site interference arithmetic; later ICNIRP editions are not modelled |
| `spec-sec` | Crypto Strength Lab (10) | Simplified | **no** | everything |

Nine simulators have no independent check at all (`lab-das`, `lab-dt`, `lab-tna`, `lab-bh`, `lab-dc`, `lab-sa`, `spec-wl`, `spec-ip`, `spec-sec`); their panels say
so in the validation line, with the shared sentence "No test compares this model's numbers with an independent calculation", and a test pins that list so closing
the gap shows up as a change here. `docs/VERIFICATION.md` lists what each of these would need.

## Present in the app but not in the registry

* **Derivation Trainer** (module 18) is a step-by-step derivation exercise, not a simulator with inputs and outputs; it has no model entry.
* **The 95 calculators** (Formula Library) compute one formula each; their formulas are the ones in `docs/VALIDATION_REPORT.md` section 6 and the kept copies counted in `tests/engine/consolidation.test.js`. They have no per-calculator entry.
* **Worked solutions, practice generators and the Answer Checker** carry their own copies of some formulas (counted and listed in the same test); they are not simulators.

## Rules for an entry

* References are author and title (or organisation and number) only. No page numbers, editions or section numbers are given unless checked against the book.
* `validation.independent` is true only if the expected values come from another implementation or from a hand derivation, never from the code under test.
* No entry claims standards compliance, accreditation, instructor review or endorsement.
* Changing a model changes its entry, its assumptions text and its test in the same commit.
