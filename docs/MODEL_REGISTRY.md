# Model registry

The machine-readable source is `src/engine/registry.js` (rendered in the app as **Model information** panels; `tests/engine/registry.test.js`
fails if an entry is incomplete, uses an unknown class, or names a test or file that does not exist). This page is the same table in prose, plus the
models that are **not yet** in the registry.

Classes used: Analytical · Numerical · Statistical · Empirical · Illustrative · Time-scaled visualization · Simplified educational approximation · Imported measurement data.
Engine version 1.2.0; every entry below was last verified 2026-12-23 (the date its tests last passed in the session that edited it).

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
| `dsp-spectrum` | Radix-2 FFT, six windows, coherent gain, ENBW, calibrated one-sided amplitude spectrum | Numerical | engine only; module 3 does not use it yet |
| `constants-units` | 2019-SI exact constants, CODATA 2022 vacuum constants, textbook set, dimension-checked conversion (`convert`, `Quantity`), dB helpers | Analytical | `src/core/units.js` takes its constants from here; the formula calculators' unit selectors (module 7) convert with `Quantity` |

"Engine only" means the function is tested and available but no screen calls it yet. Where a row names a screen, that screen calls the engine for the quantities listed; copies of the same formula in worked solutions, the Formula Library, the Answer Checker and lab text are kept on purpose and counted by `tests/engine/consolidation.test.js` (plan item P1-2b will check them against the engine).

## Present in the app but not yet in the registry

These have a model statement inside their own module (the `Assump` boxes and lab text) but no registry entry, version or validation
record in the format above: Bench receiver, AM/FM/digital panels, scope and spectrum (module 3), Engineering Lab (9), Specialty (11),
Smith Chart Lab, Digital Communications Lab, Derivation Trainer, the 95 calculators.

## Rules for an entry

* References are author and title (or organisation and number) only. No page numbers, editions or section numbers are given unless checked against the book.
* `validation.independent` is true only if the expected values come from another implementation or from a hand derivation, never from the code under test.
* No entry claims standards compliance, accreditation, instructor review or endorsement.
* Changing a model changes its entry, its assumptions text and its test in the same commit.
