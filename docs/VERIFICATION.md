# How the engineering is verified

An educational engineering platform is only as good as its numbers. Correctness is checked in three layers that fail in
different ways. `npm test` runs layers 1 and 2; `npm run test:e2e` and `npm run test:equiv` run layer 3 (`npm run perf` reports timings).

## Layer 1: the in-app Answer Checker (module 16)

Every one of the 95 calculators in the formula library has a **second, separately written route** (`CK.make` in
`src/tools/answer-checker.js`). The checker draws random inputs from the same generators the practice problems use and compares
both routes. `tests/content.test.js` runs it on every `npm test`: 47,098 samples, 112,505 comparisons, zero mismatches, largest
relative difference 1.7e-11 with the course constants and 2.8e-3 (tolerance 1e-2) with CODATA constants.

*Limit:* both routes were written inside this project, so a mistake copied into both (a wrong textbook formula) would pass.
That is what layer 2 is for.

## Layer 2: independent references (`tests/physics.test.js`)

References that share no code with the app:

| Reference | Used for |
|---|---|
| scipy `erfc`, `jv` (Bessel J), mpmath exact Erlang B/C, in `tests/fixtures/reference.json` (`tools/reference/make_fixtures.py`) | erfc and Q, FM line amplitudes, Erlang B and C |
| ITU-R P.838-3 Gaussian-sum coefficient fit, taken from `../link-planner/src/core/p838.ts` (validated there against measured links) | rain specific attenuation k, α |
| Closed forms written out again in the test from textbook definitions | BER of BPSK/QPSK/8-PSK/16-QAM/64-QAM, Friis cascade, FSPL, kTB, Shannon, superheterodyne image/IRR, AM power and efficiency, Carson, Albersheim, radar range equation, unambiguous range/velocity, radio horizon, slant range and delay, HF secant law, EMC power density and ICNIRP-1998 levels, array directivity, Smith-chart Γ/VSWR, ITU-R P.530 distance factor and time-percentage scaling |
| Published values | B(10 E, 10 channels) = 0.2146 · BPSK needs 9.6 dB for 10⁻⁵ · DVB-T2 32K/8 MHz: 27,841 carriers, Tu = 3584 µs |

Also tested: one speed of light across labs, unit-energy constellations, the content inventory (lessons, formulas, glossary,
register counts), and that every module imports on its own.

**Not independently verified yet** (they run, and the answer checker covers what it can): DAS designer, drive-test
visualiser, fibre budget details, backhaul, data-centre and TV models beyond DVB-T2 timing, OSPF paths, PON/DWDM beyond
splitter loss, crypto strength, MIMO capacity, Wi-Fi/LoRa link tables, spectrum-analyser display model.

## Layer 3: behaviour (`tests/e2e`, `tests/equivalence`)

* **e2e** (Playwright, Chromium): all 20 routes render; the offline copy saved from each build is the complete app and boots
  with no network; axe finds no WCAG 2 A/AA or best-practice violation on any route; skip link, page titles; the app served at `/commslab/`
  with the main site's `vercel.json` headers and the `<base>` tag: every route, the offline-copy download and the speaker raise no CSP violation, `/commslab` without the slash loads, the offline file is a download without the CSP; the Es/N0 note; no on-screen utility class without a CSS rule.
  Performance behaviour (35.1.0): Home builds no module and stays under an element budget; a deep link builds only its own module;
  a module keeps its state when left and is frozen (zero DOM mutations) while the bench changes elsewhere, yet is up to date on return;
  search jumps (lesson, formula, term, competency) on a module that has not been opened show the same page as when every module is built;
  Home is idle (no animation frames, no React commits) and module 4 re-renders only its console; canvas loops stop when their module is hidden or the
  canvas is off screen and resume; the drive test pauses when left; under `prefers-reduced-motion` nothing animates, the canvases are
  still drawn, follow the controls, and follow the setting when it is changed live.
* **equivalence**: the untouched v34 file, the multi-file build and the single-file build run the same seeded, clock-frozen
  session (20 routes × 25 scripted clicks and control changes). Any difference not listed in `INTENDED`/`TOLERANT` fails, and `V34_SOURCE_CHANGES` lists the lines of v34 itself that are changed before it runs (one: the bench's free-space constant) so that a correction that moves numbers everywhere is compared exactly rather than masked.
  Two performance changes alter *when* things run (not what is computed) and would make a scripted session depend on timing, so
  they are switched off for this comparison: the new builds are opened with `?mount=all` (every module built at start, as in v34)
  and `IntersectionObserver` is removed from all three pages (every canvas animates, as in v34). The changes themselves are
  covered by the e2e checks above. Each step also waits, in real time, for any `fetch` the page has started: the multi-file build
  fetches its offline copy when "Save an offline copy" is pressed (v34 and the single-file build make it in memory), which takes
  about 85 ms at normal speed, and the pause after a step is about 60 ms, so the page text read after that step depended on how
  fast the machine was (it failed once on CI). With the copy delayed by 400 ms the old wait fails at that step and the new one passes.
* **perf** (`npm run perf`): reports, not asserts, load times; the counts behind the e2e budgets (elements, frames, commits) are printed next to them.

## Known model limits (stated in the app where they matter)

| Limit | Size / where |
|---|---|
| Rain k and α use the P.838-3 formula from 1 to 1000 GHz; the ITU-R P.530 rain method is stated to about 40 GHz and 60 km | the lab warns outside 4-40 GHz and 60 km; the formula equals the fit to 1e-12 at the 25 reference frequencies and the published table to 0.1 % at its 22 nodes. Test: `microwave: ITU-R rain model` |
| BER of 8-PSK and M-QAM are nearest-neighbour, Gray-coded, high-SNR approximations | accurate above about Es/N0 = 10 dB; no exact low-SNR form |
| "Link noise to Link Lab SNR" sets Es/N0 = link SNR over B | exact only when B = symbol rate; the panel shows the offset 10 log(B/R_s) |
| Radar: Albersheim's SNR, non-fluctuating target (Swerling 0), non-coherent integration | stated in the radar assumptions; valid for 0.1 ≤ Pd ≤ 0.9, 10⁻⁷ ≤ Pfa ≤ 10⁻³ |
| EMC: ICNIRP 1998 reference levels, worst-case ground reflection 2.56, co-located sectors added | stated in the EMC assumptions, with the 2020 revision noted |
| Earth radius 6371 km (mean), k = 4/3 | slant range, horizon |
| Practice problems use c = 3×10⁸ m/s, 92.45 / 32.44 for free-space loss, −174 dBm/Hz and 377 Ω (course convention) | the simulators use 299 792 458 m/s, 20 log(4π·10⁹/c) = 32.4478 dB, −173.975 dBm/Hz and 376.73 Ω (differences up to 0.03 dB) |
| AM above 100 % modulation: power taken from 512 samples of one cycle of the clipped envelope; "splatter" is what remains after the carrier and the two first sidebands | the total power is exact for the sampled envelope; the harmonics of f_m are not resolved individually beyond the 8 listed |

When you change a model, change its assumptions text and its test in the same commit.

## Regenerating the reference fixtures

```bash
python3 -m pip install numpy scipy mpmath
python3 tools/reference/make_fixtures.py
```

The JSON is committed, so the tests need neither Python nor scipy.
