# Architecture

How CommsLab is built, why, and what to keep in mind when changing it. Written for the person who will maintain it.

## 1. Overview

CommsLab is a **client-only React 18 single-page app**. There is no server, no API and no database: all content is bundled,
all state is in the browser (`localStorage`). It is plain JavaScript (ES modules, `React.createElement`, no JSX) built
with Vite 5.

```
index.html ──► src/main.js ──► src/all.js ──► 59 modules ──► App (src/app/app.js)
                  │                                           │
                  └─ styles/utilities.css, styles/theme.css   └─ hash routes #home, #m1 … #m19
```

* **Routing:** `location.hash` (`#m4`), parsed by `NV.fromHash` (src/nav/model.js). Moving to a route moves focus to the
  module heading and sets `document.title`. A "skip to content" link is the first tab stop.
* **State:** one `App`-level `useState(DEFAULTS)` is the shared **bench** (receiver, modulation, link budget) read by
  modules 1–4 and the labs. Everything else (progress, review, mock exam, reports, settings, navigation) is saved in
  `localStorage` by small stores (`RV`, `MK`, `AU`, `SY`, `ACC`, `LR`).
* **Rendering:** a module is built the first time it is opened, keeps its state when you leave it, and is frozen while it
  is hidden (`Section` in src/app/app.js, decision D9). Home alone is about 550 elements; v34 built all 19 modules at
  start (18,500 elements, 1,500 buttons).
* **Drawing:** scope, spectrum and constellation use `<canvas>` through `useCanvasLoop` (src/ui/primitives.js), which
  animates a canvas only while it is on or near the screen and draws a still frame under `prefers-reduced-motion`;
  diagrams and charts are SVG.
* **Styling:** two stylesheets. `src/styles/utilities.css` is a pre-compiled Tailwind subset (the classes the code uses,
  no runtime Tailwind), `src/styles/theme.css` holds the design tokens and component classes (`.panel`, `.btn`, `.mx-*`).
  The dark console look (#111418 background, cyan/green/amber accents, IBM Plex Sans + JetBrains Mono) is v34's and is preserved.

## 2. Two builds

| Build | Command | Output | Used for |
|---|---|---|---|
| Multi-file site | `vite build` | `dist/index.html` + `dist/assets/*` | The site: copied by the root build into `public/commslab/` (served at `/commslab/`), and development |
| Single file | `COMMSLAB_SINGLE=1 vite build` (`npm run build:single`) | `dist-single/index.html` | `file://`, e-mail, USB, and the offline copy |

`npm run build` runs both and `tools/assemble.mjs` copies the single file into the site as `dist/commslab-offline.html`.

### Served as a folder of the main site

The personal site (repository root) serves CommsLab at `/commslab/`. `scripts/build-commslab.mjs` runs `npm run build` here, copies
`dist/` to `public/commslab/` (git-ignored) and inserts `<base href="/commslab/">` (`tools/site-base.mjs`) so that `/commslab` without
the trailing slash also loads. Things that follow from this:

* paths in the app are **relative** (`base: './'`), so the same build works at `/`, at `/commslab/` and from `file://`;
* `history.pushState(null, '', '#m4')` and `fetch(new URL('commslab-offline.html', document.baseURI))` resolve against the `<base>`, which is
  why both keep working at `/commslab`;
* the site's `vercel.json` (not a file in `commslab/`) holds the headers, including the CSP; `tests/e2e` serves `dist/` under `/commslab/` with
  exactly those rules and the same `<base>` tag (`tests/lib/serve.mjs`).

### The `data-keep` contract

The in-app **Save an offline copy** (`syOfflineHtml`, src/sync/offline-sync.js) works by re-serialising the *running page*
from every element marked `data-keep` (metas, the icon link, the page-setup script, the inlined module script and
stylesheet). That is why:

* `index.html` marks its metas, icon and page-setup script `data-keep`;
* in the single-file build, `vite.config.js` adds `data-keep` to the module script and stylesheet *before* they are inlined;
* the multi-file build cannot re-serialise itself (its code is in separate files), so the button fetches
  `commslab-offline.html` instead (`syOfflineFetch`).

If you restructure `index.html` or the build, keep this contract; `npm run test:e2e` saves an offline copy from each build
and opens it with the network cut off.

## 3. Module map

Every module is a plain ES module; every top-level declaration is exported (production builds tree-shake what is unused).
`src/all.js` imports every module, so tests can load the whole app without rendering; `src/main.js` renders it.

| Module | Lines | What it holds |
|---|---:|---|
| `account/account.js` | 1164 | Account menu and settings |
| `app/app.js` | 2165 | App: side navigation, search palette, start-here guide, home view, shared bench state and routing |
| `bench/bench-data.js` | 1723 | Scenarios, challenges and practice problems for modules 1-4 |
| `bench/bench-depth.js` | 659 | Scenario, challenge and practice UI for modules 1-4 |
| `bench/block-diagram.js` | 343 | Module 1: block-diagram engine |
| `bench/link-lab.js` | 208 | Module 4: link budget and noise lab |
| `bench/modulation-panel.js` | 463 | Module 3: modulation panel and capacity chart |
| `bench/receiver.js` | 442 | Module 2: superheterodyne control deck |
| `bench/scope-spectrum.js` | 409 | Module 3: oscilloscope, spectrum analyser, constellation |
| `core/bench-defaults.js` | 46 | Default state of the live bench and the band-isolation helper |
| `core/bench-model.js` | 230 | Live-bench models: bands, superheterodyne, AM, FM, digital constellations, BER theory, link budget |
| `core/brand.js` | 15 | Product name, tagline and logo geometry |
| `core/helpers.js` | 25 | Babel runtime helpers that the recovered v34 code calls (_slicedToArray, _objectSpread, ...) |
| `core/react-hooks.js` | 10 | React hooks used throughout, destructured once |
| `core/units.js` | 75 | Physical constants, dB helpers, erfc/Q, Bessel J, number and unit formatting |
| `derivation/derivation-data.js` | 1070 | Derivations (9), their steps, reasons and problem generators |
| `derivation/derivation-lab.js` | 1056 | Module 18: derivation trainer and notes-review UI |
| `derivation/notes-review.js` | 858 | Notes-review items (true/false and formula questions) and their registration with the practice tables |
| `digital/digital-lab.js` | 3351 | Module 17: digital communications lab |
| `labs/das.js` | 830 | Engineering Lab: in-building DAS designer |
| `labs/drive-test.js` | 1059 | Engineering Lab: drive-test visualiser |
| `labs/fiber.js` | 861 | Engineering Lab: fibre-optic link budget |
| `labs/lab-content.js` | 800 | Engineering Lab simulator list, industry briefs, learning text, lab store |
| `labs/lab-hub.js` | 2762 | Module 9: Engineering Lab hub, UI adapters and diagrams |
| `labs/lab-models.js` | 1701 | Engineering Lab physics: DAS, microwave link, drive test, fibre, challenge checks |
| `labs/lab-ui.js` | 785 | Shared Engineering/Specialty lab widgets and simulator shell |
| `labs/microwave.js` | 1180 | Engineering Lab: microwave link designer |
| `labs/network-models.js` | 1734 | Engineering Lab models: telecom architecture, backhaul, data centre, TV broadcast, spectrum analyser, 5G latency |
| `learn/competencies.js` | 631 | Module 6: learning competencies |
| `learn/course-content.js` | 1033 | Tracks, lessons and the quiz-question pools |
| `learn/course-platform.js` | 1304 | Module 5: learning platform (progress store, dashboard, course, quiz bee) |
| `learn/glossary-data.js` | 271 | Glossary terms (251) and their index |
| `learn/glossary-drill.js` | 205 | Glossary drill |
| `learn/glossary.js` | 345 | Module 8: glossary |
| `nav/model.js` | 411 | Navigation model: categories, modules, hash routes, the go-to hook |
| `practice/figures.js` | 1175 | Antenna / waveguide / line figures and the "try these numbers" panel |
| `practice/practice-ui.js` | 1213 | Practice and design-problem UI, misconception and confusable-term widgets |
| `practice/problem-data.js` | 3549 | Practice-problem generators, worked solutions and design problems |
| `reference/formula-data.js` | 1204 | Formula library data: the 120 formula cards, tables and calculator input specs |
| `reference/formulas.js` | 652 | Module 7: formula library UI (cards, calculators, tables) |
| `reference/calc-units.js` | 47 | the calculators' unit selectors: which units an input offers, and typed text and unit → the number the formula takes (uses `Quantity`) |
| `report/lab-report.js` | 1718 | Module 19: lab report |
| `review/audit-data-sections.js` | 993 | Content-review register: sections 15-18 |
| `review/audit-data.js` | 3184 | Content-review register: glossary, competency, lesson and formula items |
| `review/content-review.js` | 1138 | Module 13: content review and reviewer sign-off |
| `review/mock-exam.js` | 1791 | Module 12: timed mock exam |
| `review/review-content.js` | 284 | Weak-spots review: enumerating, describing and regenerating reviewed items from every content table |
| `review/review-init.js` | 9 | Loads the saved weak-spots state once every content table has been built |
| `review/review-store.js` | 723 | Weak-spots review: spaced-repetition model and saved state |
| `review/spaced-review.js` | 1722 | Module 11: weak-spots review UI |
| `specialty/content.js` | 634 | Specialty simulator list, learning text and practice |
| `specialty/models.js` | 2908 | Specialty physics: satellite, telephony, radar, Wi-Fi/IoT, arrays/MIMO, OSPF, PON/DWDM, HF, VHF, EMC, crypto |
| `specialty/more-practice.js` | 1660 | Extra practice for the simulators: true/false, misconception and design items |
| `specialty/spec-lab.js` | 11 | Module 10: the Specialty lab page |
| `specialty/ui.js` | 4647 | Module 10: Specialty UI adapters and charts |
| `sync/offline-sync.js` | 1691 | Module 14: offline copy, progress file, device sync |
| `tools/answer-checker.js` | 1603 | Module 16: answer checker (second-route verification of every calculator) |
| `tools/smith-chart.js` | 1439 | Module 15: Smith chart lab |
| `ui/math-layout.js` | 372 | Typeset formulas: parser and renderer for the A_{b} / fraction / root notation |
| `ui/primitives.js` | 354 | Icon, readouts, sliders, knobs, canvas animation loop |

### The engine (`src/engine/`, new in 35.2.0)

Framework-independent pure functions: no React, no DOM, no module state, no global switches. A caller passes a constants set
(`PRECISE` or `TEXTBOOK`) explicitly. Bad input raises `EngineeringError` (code, quantity, suggestion), never a silent `NaN`; limits
(matched load, open, short) are returned as limits (`Infinity`, `null` phase), not as large finite numbers.

| Module | What it holds |
|---|---|
| `engine/constants.js` | 2019-SI exact constants, CODATA 2022 vacuum constants derived from α, the textbook set |
| `engine/quantity.js` | dimension-checked unit conversion (`convert`, `Quantity`, `compatibleUnits`; `DimensionError`), dB helpers, `EngineeringError` |
| `engine/noise.js` | kTB, noise factor/temperature, Friis cascade with passive stages at their physical temperature, SNR at any source temperature, the NF-subtraction error |
| `engine/propagation.js` | free space, log-distance, two-ray, extras, radio horizon, each returning applicability warnings |
| `engine/capacity.js` | Shannon capacity, fixed-power and fixed-SNR sweeps, limits, Eb/N0 and Es/N0 |
| `engine/analog.js`, `engine/digital.js` | AM power, Carson, superheterodyne plan, PCM; erfc, Q, BPSK/QPSK BER, Clopper–Pearson bound |
| `engine/special.js`, `engine/statistics.js` | log-gamma, log-beta, incomplete beta and its inverse; seeded generator, Gaussian draw, Monte Carlo BPSK, Clopper–Pearson, Wilson and Student t intervals (nothing in them calls `Math.random`) |
| `engine/dsp.js` | radix-2 FFT, periodic windows, coherent gain, ENBW, calibrated one-sided spectrum |
| `engine/rf.js` | Γ, VSWR, return and mismatch loss, line input impedance, quarter-wave transformer |
| `engine/registry.js` | the model registry (`docs/MODEL_REGISTRY.md`): class, equations, assumptions, limits, references, tests; the 10 engine models |
| `engine/registry-simulators.js` | the 29 simulator entries and `SCREENS`, the list of which entries each screen shows (`simScreen(id)` for modules 9 and 10) |
| `engine/selftest.js`, `engine/reference-data.js` | the regression suite shown in module 16, and the generated reference values (`validation/`) |
| `ui/model-info.js` | the collapsed "Model information" panel rendered from a registry entry, and `ScreenModels`, which renders the panels `SCREENS` lists for one screen (marked `data-added`) |
| `tools/engine-regression-panel.js` | the engine suite's panel in module 16 |

What uses the engine today: `linkMath` (the Link Lab chain), `src/core/units.js` (constants, erfc, Q), the Smith chart's reflection arithmetic, the Bench
receiver (`rxMath`, `berTheory`), the Digital Lab's Q and BER, and the formula calculators' unit selectors (`Quantity`). App-facing wrappers catch the engine's `EngineeringError` and return NaN, so a render never throws.
`tests/engine/consolidation.test.js` fails if one of those formulas is written out again outside `src/engine/`. Copies that are kept on purpose, and what is still
local, are in `docs/IMPLEMENTATION_STATUS.md`.

**Additions are marked `data-added="..."`.** The v34 equivalence test removes those elements on the new side and compares everything else
exactly, so a change to something v34 already had cannot hide behind a new feature. The additions have their own e2e checks.

Counts above are from the recovery; the `// Recovered from CommsLab v34 (main script lines a-b)` comment at the top of each
module says where it came from in the v34 file.

## 4. Decisions

**D1. The source was recovered, not rewritten.** v34 was Babel output with the JSX gone and every comment stripped.
`tools/migrate/` recovers modular source from it mechanically (TypeScript compiler API, identifier resolution by the type
checker, statement text copied verbatim). The only text changes are listed in `tools/migrate/patches.mjs` (a navigation hook
that `App` re-assigned across modules, and the tree-shaken icons). `legacy/commslab-v34.html` stays in the repository and
`npm run test:equiv` proves the new builds behave like it. *From now on `src/` is edited by hand; the tool refuses to overwrite it.*

**D2. No module may depend on import order.** ES modules can import each other in cycles (components refer to each other),
but a cycle must not change what happens at load time. Load-time uses ("eager": outside a function body, or in a callback run
immediately) and the original order of writes to shared tables (`DEP`, `AUD.items`, `SPEC_UI`, …) are the constraints. The
recovery refused any module layout where a module that must run after another could be reached from it by an import cycle.
Data and stores therefore sit *below* the UI that uses them (for example `learn/glossary-data.js` and
`reference/formula-data.js` are separate from their UI, and `review/review-store.js` from `review/review-content.js`).
`tests/modules.test.js` imports each module alone in a fresh process, and `tests/undefined-names.test.js` fails on a name that a module
uses without declaring or importing it (a forgotten import after moving code).
**Rule when adding code:** a data or model module must not import a UI module. If you need something from a UI module, move it down.

**D3. Plain JavaScript, `React.createElement`.** Converting 60,000 lines to JSX or TypeScript is possible later without
changing behaviour (see TODO); doing it during the recovery would have made the equivalence proof meaningless.

**D4. Icons are tree-shaken.** v34 shipped all 1,373 Lucide icons from a global; `src/ui/icons.js` is generated by
`tools/gen-icons.mjs` and contains the 109 the code names. After adding an icon name, run the tool; `npm test` fails if
a used name is missing or the file is stale.

**D5. One speed of light.** `C_LIGHT` (src/core/units.js). The practice problems deliberately keep the *course* convention
c = 3×10⁸ m/s (the answer checker tests course and CODATA constants separately).

**D6. Honest models.** Each simulator keeps its assumptions and limits next to the numbers (the *Assumptions* panels and
the `warn` lists its calculation returns). The link between the Link Lab SNR and the BER panel is a stated shortcut
(Es/N0 taken equal to SNR over B), and the note shows the actual offset.

**D7. Host-specific features are optional.** Device sync, account identity and file downloads use the Claude artifact host
(`window.claude.use('db' | 'user' | 'downloads')`). Outside Claude `syLive()` is false and the app falls back to local storage
and a normal browser download. Decision (2026-11-28): sync/accounts stay Claude-only.

**D8. Security posture.** No `innerHTML`, `eval`, network calls (apart from fonts and the offline-copy fetch) or cookies.
Imported progress files are validated field by field (key whitelists such as `^[FBCDLGXMISKUN]:…`, length and count caps).
Exported lab reports carry `default-src 'none'`. The site sends a strict Content-Security-Policy for `/commslab/` (in the **root** `vercel.json`);
styles need `'unsafe-inline'` for now, scripts are `'self'` plus the hash of the one inline page-setup script.

**D9. Modules are built on first visit and frozen while hidden.** (35.1.0) `Section` renders a module's content only once
its route has been opened, then keeps it: the `<section>` stays in the page with the `hidden` attribute, so everything the
module holds (inputs, open panels, a quiz in progress) survives leaving and coming back. While the module is hidden its
content sits inside a `React.memo` that ignores new props, so a change to the shared bench in module 2 does not re-render
the modules you have already visited; when you return it renders with the current state. A module's own state changes
still re-render it (a running mock-exam clock keeps ticking while you look something up in module 7).
Rules that follow when you add code:
* *A module cannot assume that another module is built.* Reach other modules through the navigation model (`go`,
  `commsShow` in src/nav/model.js) or shared state (the `s` bench, the `localStorage` stores), never through the DOM.
  The jump targets in `App` (`jump`, `cj`, `tj`, `fj`, `sj`) work because a module that mounts with one set runs its
  `useEffect([jump])` on mount, in the same commit as the route change (tests/e2e: "search jumps work on a module that has
  not been opened yet").
* *Mount-time work happens at the first visit,* not at page load: practice problems draw their random numbers then, and an
  expired mock-exam sitting that was saved by an earlier session is scored when module 12 is first opened.
* **`?mount=all`** (any build) restores the v34 way: every module built at start, none frozen. Use it to find out whether
  a problem comes from lazy mounting. tests/equivalence opens the new builds with it because the scripted session draws on
  `Math.random` in mount order.
* Anything that must run while a module is hidden has to live in `App` or in a store, not in the module.

**D10. Canvas loops are on-screen only; reduced motion draws still frames.** (35.1.0) `useCanvasLoop(draw, fps)` starts its
`requestAnimationFrame` chain when an `IntersectionObserver` reports the canvas within 120 px of the viewport and stops it
when it leaves, so hidden modules and canvases far down a page cost nothing. With `prefers-reduced-motion: reduce` (read
live, so it follows the setting) nothing animates: the canvas is drawn when it appears, after every render of its component
(a parameter changed) and when it is resized. Without `IntersectionObserver` the canvas counts as always on screen (the v34
behaviour). The drive test (module 9) pauses when its module is left.

**D11. The bench log is a store, not state.** (35.1.0) The "Live telemetry" console (module 4) used to be `App` state: a line
every 2 s and one per parameter change re-rendered the whole app. It is now a small store (src/core/bench-log.js,
`useBenchLog` = `useSyncExternalStore`), so only the console re-renders. Likewise the navigation context value is memoised and
its `go` is one stable function.

## 5. Where state lives (`localStorage`)

| Key | Owner | Holds |
|---|---|---|
| `comms-lms-v2` (and `comms-lms-v1`, read once for migration) | learn/course-content, learn/course-platform | lesson progress, XP, quiz bee |
| `comms-lab-v1` | labs/lab-content | Engineering Lab settings and challenge results |
| `comms-spec-v1` | specialty/ui | Specialty simulator settings and results |
| `comms-depth-v1` | practice/practice-ui | answers and settings of practice and design problems |
| `comms-review-v1` (`comms-review` is the legacy name) | review/review-store | spaced-repetition boxes |
| `comms-mock-v1` | review/mock-exam | mock-exam setup, history and the sitting in progress |
| `comms-audit-v1` (`comms-audit` is the legacy name) | review/content-review | reviewer sign-offs |
| `comms-report-v1` | report/lab-report | captured runs and notes for the lab report |
| `comms-sync-v1`, `comms-sync-backup-v1` | sync/offline-sync | device-sync metadata and a pre-sync backup |
| `comms-account-v1`, `comms-settings-v1` | account/account | display name and avatar, preferences |
| `comms-nav`, `comms-start-v1` | app/app | navigation collapsed/expanded, the start guide |
| `comms-nav-cats`, `comms-recent-v1` | nav/model | open navigation categories, recently opened modules |

The **progress file** (Module 14) is a JSON document marked `{ "app": "comms-progress", "v": 1, "stores": { ... } }` that bundles
the stores above; it is not itself a storage key.

Storing a new kind of data: add a versioned key (`comms-<thing>-v1`), validate on read like the existing `clean*` functions,
and include it in the progress-file export in src/sync/offline-sync.js.

## 6. How to add things

* **A calculator:** add a card to `FORMS` (reference/formula-data.js) with its `calc` inputs, give it a second, separately
  written route in `CK.make` (tools/answer-checker.js), and a case with an independently computed value in
  tests/physics.test.js. `npm test` runs the checker over 100,000+ random cases.
* **A simulator:** a model (pure functions, in labs/lab-models.js or specialty/models.js style), a UI adapter
  (`LAB_UI.x` / `SPEC_UI.x` with `def`, `scen`, `calc`, `controls`), an entry in `LAB_SIMS`/`SPEC_SIMS`, learning text
  and assumptions. Return a `warn` list from `calc` for every range or validity limit.
* **A module (route):** add it to `NV.mods` and a category in src/nav/model.js, render a `<Section id="mN">` in src/app/app.js,
  list the new file in src/all.js, and add the route to the lists in tests/e2e and tests/equivalence.
* **An icon:** use its Lucide name, then `node tools/gen-icons.mjs`.

## 7. Testing

The engine has its own suites in `tests/engine/` (17 independent regression tests, reference cases, edge cases, registry checks, the in-app suite, and `simulator-reference.test.js` for the nine simulators of modules 9 and 10 that P1-4b checked against `validation/reference_cases/simulator-reference.json`, `partial-simulator-reference.test.js` for the seven that P1-4c completed against `validation/reference_cases/partial-simulator-reference.json`, and `unchecked-parts-reference.test.js` for the drive run, analyzer trace, OSPF widest path, 4G and 5G comparison and the Vigants comparison that P1-4d added against `validation/reference_cases/unchecked-parts-reference.json`) and `validation/` (reference generation and results); see [VALIDATION_REPORT.md](VALIDATION_REPORT.md).

See [VERIFICATION.md](VERIFICATION.md). In short: unit tests for the numbers (Vitest), browser tests for behaviour (Playwright),
and an equivalence test against the untouched v34 file whose list of intended differences (`INTENDED`, `TOLERANT`, `V34_SOURCE_CHANGES` in
tests/equivalence/run.mjs) is the exact register of what is not the same as v34. `npm run perf` (tests/perf/measure.mjs)
reports element counts, animation frames, React commits and load times of a build; the browser tests assert the counts.
