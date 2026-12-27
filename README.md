# CommsLab

**Explore. Simulate. Master.** An interactive Communications Engineering learning and simulation platform: lessons,
formula library with calculators and practice, a live receiver/modulation/link bench, 20 simulators, a mock exam and a
spaced-review system. It runs entirely in the browser; progress stays in the browser's `localStorage`.

It follows ECE 222, 313, 321 and 322 (USeP) and the textbooks of Tomasi and Frenzel. It is an **educational model**:
every simulator states its assumptions and limits in the app, and simplified models are labelled as such.

> **About this repository.** It was split out of `kurtycakes2107/desktop-tutorial` (the `commslab/` folder, with its history) on 2026-12-03 and now
> stands on its own: `vercel.json` (security headers and CSP) and `.github/workflows/ci.yml` live here, and the browser tests serve the app at `/`.
> In the personal site the same code is served at `/commslab/` by that repository's build, which is described in `docs/DEPLOYMENT.md` and
> `docs/ARCHITECTURE.md`. Two things still point at the parent repository: `tools/reference/make_fixtures.py` reads the validated P.838-3
> coefficients from its `link-planner/` (the generated `tests/fixtures/reference.json` is committed, so the tests do not need it), and the
> `scripts/build-commslab.mjs` that the site uses is not copied here. Changes made here are not copied back to the site automatically.

This folder is version 35. It was recovered from the single-file CommsLab v34 (built with Claude Cowork), whose source
had been lost; see [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for how, and [CHANGELOG.md](CHANGELOG.md) for what changed.

## What is in it

| Area | Modules |
|---|---|
| Learn and understand | 5 Learning Platform (27 lessons, quiz bee) · 6 Learning Competencies (66) · 8 Glossary (251 terms) · 18 Derivation Trainer (9 derivations) |
| Simulation labs | 1 Block Diagram Engine · 2 Superheterodyne Control Deck · 3 Oscilloscope and Spectrum Analyzer · 4 Link Budget and Noise Lab · 9 Engineering Lab (9 simulators) · 10 Specialty (11 simulators) · 15 Smith Chart Lab · 17 Digital Communications Lab · 19 Lab Report |
| Engineering references | 7 Formula Library (120 cards, 95 calculators) · 13 Content Review (568-item register against the course sources) · 16 Answer Checker |
| Practice and assessment | 11 Weak-spots review (spaced repetition) · 12 Mock Exam |
| Settings and data | 14 Offline copy, progress file, device sync |

## Run it

Needs Node.js 20 or newer.

```bash
npm ci
```

```bash
npm run dev
```

Then open the address Vite prints (normally http://localhost:5173).

| Command | What it does |
|---|---|
| `npm run dev` | Development server with live reload |
| `npm run build` | Builds `dist/` (the multi-file site that Vercel serves, plus `commslab-offline.html`) and `dist-single/index.html` (the single self-contained file) |
| `npm run preview` | Serves `dist/` locally |
| `npm test` | Unit tests: engineering checks against independent references, the engine regression suite, content inventory, the in-app answer checker, module isolation |
| `npm run test:e2e` | Browser tests (needs `npm run build` first and Chromium: `npx playwright install chromium`): 20 routes, offline-copy round trip, accessibility (axe), keyboard, modules built on first visit and frozen while hidden, idle and canvas-animation behaviour, reduced motion, and the app served at `/commslab/` with the site's headers and Content-Security-Policy |
| `npm run test:data` | Loads user data written by the 35.1.0 build into the current build (needs `npm run build` first): shown, not altered, progress-file round trip with backup and restore, legacy key, damaged values. `OLD_DIST=/path/to/35.1.0/dist` adds a differential and a downgrade check. The data is script-driven plus synthetic, not a real person's: `docs/DATA_MIGRATION.md`. |
| `npm run test:equiv` | Runs the same scripted session on the untouched v34 file and on both new builds and fails on any unexplained difference (about 3 minutes) |
| `npm run perf` | Measures a build (default `dist/`) on a phone-sized viewport: elements, buttons, canvases, animation frames and React commits at idle, time to a usable UI at 1×/4×/6× CPU throttle, and time to open each heavy module (about 10 minutes) |

### BER validation (module 16, "BER validation" panel)

A seeded, bit-level experiment for **uncoded coherent BPSK in real AWGN** (a fixed number of decisions per block, error count of every block including empty ones, one-sided Wald, Wilson and exact upper bounds, the exact coverage of those bounds, N_detect and N_min), and the protocol for a later baseband/SDR measurement. **Everything it produces is simulated or synthetic. No measurement has been made.** The plan, the frozen pass criteria, the protocol, the data dictionary and the report are in `docs/validation/` (`VALIDATION_PLAN.md`, `LAB_PROTOCOL.md`, `DATA_DICTIONARY.md`, `UNCERTAINTY_BUDGET.md`, `VALIDATION_REPORT.md`).

| Command | What it does |
|---|---|
| `node validation/scripts/run_ber_validation.mjs --set development --tier quick` | Every deterministic comparison with the independent Python references, the numeric negative controls and the case ledger (about 1 s). Writes `ledger.json/csv`, `negative_controls.json`, `run.json`, `SHA256SUMS` to `validation/results/ber/<run-id>/`. Exit 1 on any FAIL |
| `node validation/scripts/run_ber_validation.mjs --set development --tier full` | Adds the seeded bit-level simulations (4 Appendix A cells and 21 extended cells, 100 blocks of 100,000 decisions each; about 30 s) |
| `node validation/scripts/run_ber_validation.mjs --set heldout --tier full --require-clean` | The held-out set. **Run once per frozen revision**, on a clean tree; never rerun to make it pass |
| `node validation/scripts/ber_fault_injection.mjs` | Injects 37 faults one at a time into a copy of the BER modules (the working tree is never changed) and checks that the tests and the runner catch each one (about 10 minutes) |
| `node validation/scripts/ber_protocol_cli.mjs dryrun --out DIR` | Sends SYNTHETIC acquisitions through freeze, import, uncertainty and decision, to show every outcome class |
| `node validation/scripts/ber_protocol_cli.mjs freeze\|verify\|analyze ...` | The commands for a real campaign (see `docs/validation/LAB_PROTOCOL.md`) |
| `python validation/reference/ber/generate_ber_fixtures.py MANIFEST REFERENCE_OUT BITS_OUT` | Regenerates the independent reference fixtures of one set, for example `validation/cases/ber/manifest-development.json validation/reference_cases/ber-reference-development.json validation/reference_cases/ber-bit-fixtures-development.json` (Python 3.12, numpy 2.3.5, scipy 1.17.0, mpmath 1.4.1; imports nothing from the application). Compare the new files with `validation/cases/ber/FIXTURE_SHA256SUMS` before using them |

## Two builds from one source

* **`dist/`** is a normal static site (index.html + assets). The main site's build copies it to `/commslab/`; it also works from any folder of any static host.
* **`dist-single/index.html`** is one self-contained file (about 2 MB) that works from `file://`, can be e-mailed or put
  on a USB stick, and needs no internet apart from optional web fonts. It is also what the in-app **Save an offline copy**
  button hands out on the web site (as `commslab-offline.html`).

## Deploying

CommsLab is served at `/commslab/` by the personal site's Vercel project (`npm run build` at the repository root builds it, like the
link planner), with its Content-Security-Policy in the site's `vercel.json`. See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md). Device sync and
accounts need the Claude artifact host and are unavailable elsewhere; the app falls back to local-only storage.

## Where things are

| Path | What |
|---|---|
| `src/` | The application: ES modules grouped by feature (map in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)); `src/engine/` is the framework-free calculation engine |
| `tests/` | `physics.test.js`, `content.test.js`, `modules.test.js`, `undefined-names.test.js`, `calc-units.test.js`, `engine/` (Vitest) · `e2e/` and `equivalence/` (Playwright) · `fixtures/` (reference values) |
| `legacy/commslab-v34.html` | The untouched original, kept as provenance and as the golden master. Do not edit |
| `tools/site-base.mjs` | The `<base>` tag fix used when the build is served as a folder of the site |
| `tools/migrate/` | The one-off tool that recovered `src/` from the v34 file (kept as a record; it will not overwrite `src/`) |
| `tools/reference/` | Regenerates the reference fixtures (needs scipy and mpmath) |
| `validation/` | Independent reference generation (Python: numpy, scipy, mpmath, scikit-rf), the generated cases, and the results of the last run |
| `docs/` | Architecture, audits, model registry, validation matrix and report, known limitations, implementation plan and status, deployment, verification |
| [TODO.md](TODO.md) | Known issues and planned work |

## Engineering honesty

Technical accuracy comes before features. Numerical results are checked three ways (see [docs/VERIFICATION.md](docs/VERIFICATION.md)),
simplified models carry their assumptions in the interface, and content that has not been checked against the course
sources is labelled in the Content Review module (67 items "needs a look", 5 "not found" as of the v34 register). Do not
present a simplified model as a full implementation, and do not loosen a test tolerance to make a test pass.
