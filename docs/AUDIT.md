# CommsLab v34: reconnaissance and functionality audit

Audit date: 2026-11-28 · Subject: `340d1646-commslab-v34.html` (SHA-256 `33ce4122…e709b6e136`, 3,074,180 bytes, unchanged)
Method: read-only. Nothing in the repository or the uploaded file was modified during the audit.

---------------------------------------------------------------------------------------------------

## Status of every finding after the first work session (2026-11-28)

The text below is the audit exactly as delivered, with two corrections marked inline (the P.838 interpolation figure and the
withdrawn finding m-7). This table says what has happened since.

| Finding | Status |
|---|---|
| C-1 no source of truth | **Resolved.** Modular source in `src/` (59 ES modules), tests, CI, history. `legacy/commslab-v34.html` kept untouched |
| M-1 C/N vs Es/N0 shortcut | **Disclosed** (behaviour unchanged, decision 5): a note beside the button shows B, R_s and the offset 10 log(B/R_s) |
| M-2 Claude-host features | **Kept Claude-only** (decision 4). Verified: the whole suite runs without the host; wording still says "Claude" (TODO) |
| M-3 render-everything, idle animation | **Resolved in 35.1.0.** Modules are built on first visit and frozen while hidden, canvases animate only on screen (reduced motion: still frames), the log no longer re-renders the app every 2 s; measurements in CHANGELOG.md |
| M-4 payload | **Partly resolved.** Single file 3.07 MB → 2.14 MB raw, 813 KB → 668 KB gzip; the multi-file site is 2.11 MB of JavaScript, 660 KB gzip (minified, 109 of 1,373 icons, libraries from npm instead of copied in). Content data is still in the main chunk (TODO) |
| M-5 Tailwind CDN | **Resolved.** The script is gone; a test checks that every utility class on screen has a rule |
| M-6 no tests or CI | **Resolved.** 31 unit tests, 13 browser tests, the v34 equivalence test, a path-filtered workflow |
| m-1 AudioContext double close | **Fixed** (e2e check) |
| m-2 scroll region, skip link | **Fixed** |
| m-3 empty table header | **Fixed** in the lab-hub table (the DAS table's header for passive systems was not seen empty by axe; TODO to review) |
| m-4 page title per module | **Fixed** |
| m-5 title/meta in `<body>` | **Fixed** |
| m-6 speed of light | **Fixed** in the dish-gain formulas (`C_LIGHT`); practice problems keep c = 3×10⁸ on purpose |
| m-7 ICNIRP edition | **Withdrawn** (already stated in the app) |
| m-8 unused function `buildRound` | Open (TODO) |
| m-9 print stylesheet | Open (TODO) |
| m-10 Google Fonts | Open (TODO: self-host; also tightens the CSP) |
| m-11 "Claude" in user-facing wording | Open, needs a wording decision |
| m-12 BER approximations at low SNR | Open, documented in VERIFICATION.md |

---------------------------------------------------------------------------------------------------

## 0. Read this first: what "the project" is

* The repository checked out in this session (`kurtycakes2107/desktop-tutorial`) is **your personal website** (Astro 7 + TypeScript) plus the **Microwave Link Planner** (`link-planner/`, Vite + TypeScript, with validation docs and its own CI).
* **At the time of the audit CommsLab was not in the repository.** It existed only as the one uploaded file (now `legacy/commslab-v34.html`), so there was no folder, build, test or git history to "take over".
* The site's project page `src/content/projects/commlab.md` describes a *different, planned* "CommLab" (TypeScript, Astro, status "In Development", BPSK/QPSK/8-PSK/16-QAM). It does not describe this app (React + Tailwind, 19 modules). It should be reconciled when CommsLab is published.

---------------------------------------------------------------------------------------------------

## 1. Summary of the existing website

CommsLab ("Explore. Simulate. Master.") is a single-page, client-only learning platform for undergraduate Electronics/Communications Engineering, aligned to four USeP courses (ECE 222, 313, 321, 322) and the textbooks of Tomasi and Frenzel. It combines:

| Area | Contents (counted from the running app) |
|---|---|
| Learn | 27 lessons in 4 tracks (P 5, M 6, D 7, T 9) · 66 learning competencies · 251 glossary terms with confusable-term drills · 9 derivations in the Derivation Trainer (order the steps, match each to its reason) |
| Practice | 120 formula cards (95 with live calculators, random-value practice problems and worked solutions) · 16 design problems · 288-question quiz/mock-exam pool + 36 true/false statements in the lab notes · spaced-repetition "Weak-spots review" · timed mock exam |
| Simulate | Live bench (4 linked modules: block diagram, superheterodyne receiver, scope + spectrum analyser, link-budget/noise) · Engineering Lab (9 simulators) · Specialty (11 simulators) · Smith Chart Lab · Digital Communications Lab |
| Verify | Answer Checker (second-route check of every calculator) · Content Review (568-item register against course decks/textbooks, with reviewer sign-off) |
| Record | Lab Report (capture runs → print / save as file) · Offline copy · progress file export/import · Account / device sync |

Visual identity: dark engineering console (`#111418` background, cyan/green/amber accents, IBM Plex Sans + JetBrains Mono), instrument-style readouts. Collapsible side navigation, search palette (`/`), hash routes `#m1…#m19`.

---------------------------------------------------------------------------------------------------

## 2. Current technical architecture

**It is a generated artefact, not a source tree.** The framework is React 18.3.1 (production UMD builds), but the JSX source is gone: the 2.6 MB main script is **Babel output** (`React.createElement(...)`, regenerator-runtime, ES5 helpers) with **all comments stripped**.

| Block in the HTML | Size | Notes |
|---|---:|---|
| `<head>` | — | only `charset` + `viewport` (see finding m-5) |
| `<style data-keep>` #1 | 16.7 KB | pre-compiled Tailwind-style utility subset (307 classes) |
| `<style data-keep>` #2 | 9.0 KB | hand-written theme: tokens, `.panel`, `.btn`, `.mx-*` maths layout… |
| React + ReactDOM (UMD, prod) | 143 KB | |
| Lucide v0.294 UMD | 291 KB | ships **1,373 icons; the app references 109** |
| `cdn.tailwindcss.com/3.4.17` | — | Play CDN, `async`, **not** `data-keep` |
| Main script | 2,613 KB / 64,241 lines | 1,873 top-level statements, 221 components, 162 helpers, **global scope** |
| Google Fonts `<link>` | — | IBM Plex Sans, JetBrains Mono |

Transfer size: 3.07 MB raw, **≈ 813 KB gzip**.

**Main-script organisation (global `var` namespaces):** `NV` navigation model · `LAB`, `SP`, `TVB`, `BHN`, `DCN`, `SAN`, `TNA` physics/engineering models · `LAB_UI`, `SPEC_UI` UI adapters (`def`, `scen`, `calc`, `controls`) · `SM` Smith chart · `DG*`/`DV*` digital + derivation generators · `CK`/`DEP`/`DGP`/`DVP` answer-checker & problem generators · `RV` (spaced review), `MK` (mock exam), `AU` (content-review sign-off), `SY` (sync/offline), `ACC` (account), `LR` (lab report) · data tables (`LESSONS`, `FORMS`, `GL`, `COMPS`, `AUD`, `EXTRA`…). Largest single item: the 568-row `AUD` register (2,674 lines).

**State:** one `App`-level `useState(DEFAULTS)` "bench" shared by modules 1–4 and the labs; everything else persists in `localStorage` (20 `comms-*` keys). Routing is `location.hash`; focus moves to the module heading on route change.

**Rendering model:** *all 19 modules are mounted at once* and hidden with the `hidden` attribute (`Section` component). Canvas (scope, spectrum, constellation) + ≈780 SVG nodes.

**Coupling worth knowing:** "Save an offline copy" re-serialises the live page from elements marked `data-keep`. Any restructuring must keep that contract or replace it. Device sync, account identity and file downloads use the **Claude artifact host API** (`window.claude.use('db' | 'user' | 'downloads')`).

**External dependencies:** only two: `cdn.tailwindcss.com` and `fonts.googleapis.com`. No APIs, no analytics, no network calls (`fetch/XHR/WebSocket/beacon`: 0).

**Compatibility:** syntax is transpiled to ES5, so JS is broadly compatible. CSS uses `max()`, `env(safe-area-inset-*)`, `:where()`, `backdrop-filter`, `:focus-visible` (all 2022+ browsers). **Only Chromium was tested** (Firefox/WebKit are not installed in this sandbox).

---------------------------------------------------------------------------------------------------

## 3. Evidence gathered (so the findings can be re-run)

| Test | Result |
|---|---|
| Console/page errors on load, all 19 routes × 2 viewports (1366×800, 390×844) | **0** (only the blocked CDN request in this sandbox) |
| Horizontal overflow at 390 px | **none** on any route |
| Random-walk interaction fuzz: ≈4,200 clicks + ≈280 controls driven to min/max/0/−1/1e9/empty | **1 error class** (m-1 below); **0** `NaN/Infinity/undefined` leaks |
| axe-core 4.10 (WCAG 2 A/AA, 2.1 AA, best-practice) on 20 routes | **3 findings** (m-2, m-3) |
| App's own Answer Checker (`CK.run`) | 95 calculators, 47,098 samples, **112,505 comparisons, 0 mismatches**, max rel. diff 1.7e-11 (CODATA mode 2.8e-3 < 1 % tolerance) |
| Independent verification (scipy/mpmath + textbook closed forms + this repo's P.838-3 code) | **42 of 43 pass**; 1 minor (m-6). *Five initial "failures" were mistakes in my own harness/reference (Erlang argument order, Earth radius 6371 vs 6378 km, one-way vs round-trip delay) and were corrected, not app defects.* |
| Idle CPU, desktop, visible module | 3–7 % of a core (23 % on the live scope); ≈300 `requestAnimationFrame` callbacks/s on **every** route |
| Time to usable UI | 0.9 s (desktop) · 2.7 s (4× CPU throttle) · 4.2 s (6× throttle) |
| DOM size | 29.7 k nodes, ≈1,500 buttons, 21 MB JS heap, constant across routes |
| Tab order / keyboard | correct; `/` opens search, focus moves into dialog, `Esc` closes |

### 3.1 Independent numerical verification (detail)

Verified against an independent implementation (not the app's code):

* `erfc` (Numerical-Recipes fit): max relative error 1.0e-7 on [−3, 8] · Bessel `J_n(x)` (n ≤ 25, x ≤ 40): 6.9e-16.
* BER theory for BPSK/QPSK/8-PSK/16-QAM/64-QAM: matches the textbook Gray-coded closed forms to 1e-7; 8-PSK vs exact-SER/3 within 3e-6 at Es/N0 10–28 dB.
* Friis cascade, FSPL, kTB, Shannon capacity (4 scenarios): exact. Superhet f_IF, image frequency, image-rejection ratio: exact. AM sideband/power/efficiency and FM Bessel lines + Carson: exact.
* Radar: Albersheim SNR (27-point grid), antenna gain, radar equation closes at Rmax, unambiguous range/velocity, radar horizon: exact.
* Telephony: Erlang B/C vs recursion: exact (B(10 E, 10 ch) = 0.2146 matches the published value).
* Microwave: P.838-3 k/α at the 22 table nodes vs the P.838-3 Gaussian-sum fit taken from `link-planner/src/core/p838.ts`: worst k error 0.033 %, α 0.006 % *(correction made later: this was measured at the nodes; between nodes the interpolated k can be 16 % off at 4.5 GHz, but specific attenuation γ_R = kR^α stays within 2.3 % from 6 GHz and 6.7 % between 4 and 6 GHz, about 0.04 dB/km there; see VERIFICATION.md)*. P.530 distance factor and 0.001–1 % scaling: exact.
* Satellite (GEO slant range with R = 6371 km, FSPL, delay = 2d/c labelled "up and down"), HF secant-law MUF, VHF radio horizon (4.122 √h), EMC far-field S with the stated 2.56 reflection factor, ICNIRP reference levels (1998 edition), ULA directivity/side-lobe, DVB-T2 32K timing, Smith-chart Γ and VSWR: all agree.

**Conclusion:** the numerical core is sound. The weaknesses are in disclosure of simplifications and in engineering of the delivery, not in the arithmetic.

---------------------------------------------------------------------------------------------------

## 4. Findings

### Critical
*Functional / correctness: none found.*
*Project risk (1):*

* **C-1 No source of truth.** The only copy is a 3 MB generated, comment-free, un-typed, un-tested single file with global-scope code and no version history. It can be edited in place, but every change costs far more than it should, and a mistake is easy to make and hard to see. Everything else in the roadmap depends on resolving this.

### Major
* **M-1 Undisclosed C/N ↔ Es/N0 shortcut ("Link noise to Link Lab SNR").** When on, the BER, constellation and sandbox use the link's SNR over the user-set noise bandwidth `B` *as if it were Es/N0*. That is exact only when `B` equals the symbol rate. At the defaults (B = 10 kHz, QPSK 64 kb/s → 32 kbaud) the offset is 10 log(B/Rs) = **−5 dB**; pressing "Set B to signal bandwidth" (B = 2·Rs) gives **+3 dB** the other way. Nothing in the UI says so (the Satellite lab, by contrast, converts correctly: Es/N0 = C/N0 − 10 log Rs). *This is the one place where a simplified model is presented without its assumption.*
* **M-2 Sync, account and downloads are bound to the Claude host runtime.** `window.claude.use('db'|'user'|'downloads')`. Outside Claude the code falls back gracefully (no crash), but device sync and accounts cannot work, and the UI wording ("when this page is open in Claude") is host-specific. Needs a deployment decision (see §7).
* **M-3 Render-everything architecture.** 19 modules always mounted (29.7 k DOM nodes, ~1,500 buttons); a 500 ms status timer updates `App` state every ~2 s (and on any bench change), which re-renders the whole tree; `useCanvasLoop` re-arms `requestAnimationFrame` every frame even when its canvas is hidden (≈300 callbacks/s at idle), with no `visibilitychange`, `IntersectionObserver` or reduced-motion handling for the canvases. Fine on a desktop, noticeable on low-end phones (4.2 s to a usable UI at 6× throttle) and a battery cost.
* **M-4 Payload.** 3.07 MB (813 KB gzip) up-front: 291 KB is the *entire* Lucide set for 109 icons (~90 % unused), and ~2.6 MB is one script that inlines all content data (lessons, glossary, 568-row register, question banks).
* **M-5 Runtime dependency on the Tailwind Play CDN.** Tailwind documents it as not for production; it is a third-party script with full page privileges, a flash-of-unstyled risk, and an offline failure mode. **It is nearly redundant:** building the used classes locally yields 308 utilities versus 307 already inlined: only `my-0 w-2 gap-0 gap-y-0 py-0 pl-1` are missing. The app renders correctly with the CDN blocked.
* **M-6 No automated tests or CI.** The in-app Answer Checker is excellent but only runs inside the browser. Nothing guards regressions in the physics, the data tables or the UI.

### Minor
* **m-1 Unhandled rejection on sound toggle** (module 2, "Speaker"). `useSpeaker` closes the `AudioContext` in both the effect cleanup and the `!on` branch; the second `ctx.close()` returns a rejected promise ("Cannot close a closed AudioContext") that the surrounding `try/catch` cannot catch. No user-visible effect; console noise and an uncaught-error report.
* **m-2 Keyboard access:** module 3's "AM envelope summary" is a scrollable region that cannot be reached by keyboard (axe: serious, WCAG 2.1.1). No "skip to content" link (WCAG 2.4.1).
* **m-3 Two empty `<th>` cells** (modules 9 and 10 tables).
* **m-4 `document.title` never changes** per module (WCAG 2.4.2 for single-page apps).
* **m-5 Invalid document structure:** `<title>` and 8 `<meta>` tags (description, Open Graph, theme-color, icon) sit inside `<body>`; `<head>` holds only charset and viewport. Browsers cope; social-preview crawlers and validators may not.
* **m-6 Inconsistent speed-of-light constant:** `3e8` in the satellite antenna-gain function and some generators vs `299 792 458` in radar/microwave/others. Effect ≤ 0.07 % (0.006 dB on a 14 GHz dish gain), but a single `C` constant is the right engineering practice.
* ~~**m-7 ICNIRP edition not stated.**~~ **Withdrawn.** The EMC simulator's *Assumptions* panel already says "ICNIRP 1998 reference levels … ICNIRP revised its guidelines in 2020 … check the standard that applies to your site". The audit looked only at the calculation and the lesson text.
* **m-8 One unused function** (`buildRound`). Dead code elsewhere: none found.
* **m-9 No print stylesheet** for the main app (the Lab Report export has its own).
* **m-10 Google Fonts** is a third-party request (privacy, offline); the "offline copy" omits the web fonts.
* **m-11 User-facing wording attributes judgement to "Claude"** (e.g. Content-Review notes: "correct as far as Claude can tell; a reviewer should confirm"; sync copy). Honest, but you should decide how provenance is worded on a public release.
* **m-12 Approximation range.** The 8-PSK and M-QAM BER formulas are high-SNR, nearest-neighbour approximations (the footer says so). They are accurate where used (Es/N0 ≥ ~10 dB) but poor at low SNR; there is no exact-SER alternative.

### Optional enhancements
Prerender/SSR for discoverability · installable PWA with a service worker (a true offline mode instead of re-serialising the DOM) · shareable-state links (also promised on your site's CommLab page) · per-lab "model scope / validation" pages like `link-planner/docs/MODEL-SCOPE.md` and `VALIDATION.md` · reuse the validated `link-planner/src/core` (P.838/P.530/P.676/P.837) inside the Microwave Link Designer instead of a 22-point interpolated table limited to 4–40 GHz · exact BER (Craig integral) for M-PSK/QAM · Firefox/Safari test matrix · content licensing review of material derived from course decks/textbooks before any public release.

### Strengths worth preserving
Zero runtime errors on load; accessibility far above typical (3 axe findings across 20 routes; focus management; live regions; reduced-motion CSS) · no `innerHTML`/`eval`/network/cookies; imported progress files are validated with key whitelists (`^[FBCDLGXMISKUN]:…`, length and count caps, so `__proto__` cannot pass); exported reports use a strict CSP (`default-src 'none'`) · all data local-only · candid content register (496 matched / 67 "needs a look" / 5 "not found", each with notes) · built-in cross-checking · almost no dead code.

---------------------------------------------------------------------------------------------------

## 5. Recommended improvements and proposed roadmap

Every phase ends with the previous phase's checks still green. Nothing starts without your approval.

**Phase 0: decisions** (§7).

**Phase 1: Safety net, no behaviour change.**
Commit the untouched v34 file as the baseline (hash recorded). Add `commslab/` docs: `README.md`, `ARCHITECTURE.md`, `CHANGELOG.md`, `TODO.md`. Turn this audit's scripts into a repeatable suite: (a) Node unit tests for the physics (the 43 checks), (b) Playwright smoke + golden-master snapshots of all 19 modules, (c) run `CK.run` in CI.

**Phase 2: Quick wins, small reviewable diffs** (m-1…m-6, M-5): fix the AudioContext double close; make the scroll region focusable; fix `<th>`; move title/meta into `<head>`; per-route title; skip link; one `C` constant; remove the Tailwind CDN and add the 6 utilities; state the ICNIRP edition. Add the M-1 disclosure (text) *or* the correct conversion (behaviour), whichever you choose.

**Phase 3: Source recovery and modularisation.** Split the main script mechanically (AST-driven) into ES modules: `data/`, `physics/`, `state/`, `ui/`, `modules/m01…m19`. Keep `React.createElement` first (no hand-rewrite), JSX conversion optional. Vite build that emits (a) a normal multi-file site and (b) a single-file build that preserves the `data-keep` offline contract. Golden-master tests gate every step.

**Phase 4: Performance.** (Lazy mounting and canvas pausing: done in 35.1.0. Lucide tree-shaking: done in 35.0.0. The rest is still open, see TODO.md.) Mount only the active module (lazy), pause canvas loops when hidden/off-screen/reduced-motion, tree-shake Lucide (−~280 KB raw), lazy-load content data, self-host fonts, re-measure on the same throttle profile.

**Phase 5: Engineering fidelity.** Es/N0↔C/N (M-1); per-lab model-scope + validation pages; reuse `link-planner` core where it is stronger; exact low-SNR BER; edition-stamped standards.

**Phase 6: Deployment and growth.** Decide sync backend; PWA; integrate with the personal site (`/lab` link, rewrite `commlab.md` honestly); new modules.

---------------------------------------------------------------------------------------------------

## 6. What I did not / could not verify

* Firefox and Safari behaviour (only Chromium available).
* Every possible interaction path: the fuzz is a seeded random walk, not exhaustive. Lessons, glossary and quiz **wording** correctness (568 content items) was not re-reviewed; the in-app register is the authority there and is explicitly pending reviewer sign-off.
* Real-device performance (CPU throttling only) and screen-reader testing (axe + keyboard only).
* Simulator modules not covered by an independent numeric check: DAS designer, drive-test visualiser, fibre budget details, backhaul/data-centre/TV network models, OSPF, PON/DWDM beyond splitter loss, crypto, MIMO capacity. They ran without errors and are covered by the in-app checker where applicable.
* Whether the standards values are the *current* editions of each Recommendation (P.838-3 and P.530 formulas match what this repo already validates).

---------------------------------------------------------------------------------------------------

## 7. Decisions needed from you

1. **Where should CommsLab live?** (a) `commslab/` in this repo, mirroring `link-planner/` (own `package.json`, CI path filter, docs) — recommended; (b) its own repository; (c) keep as one static file in `public/`.
2. **How deep a refactor?** (a) patch the single file in place; (b) modularise with Vite and keep a single-file build (recommended).
3. **What is the "current deployment environment"?** The Claude artifact host, the Vercel site, or something else? This decides what to do about M-2.
4. **Device sync / accounts:** keep Claude-only, replace with a real backend, or retire?
5. **M-1:** add the missing disclosure, or implement the exact Es/N0 conversion?
6. **The site's `commlab.md` page:** update to describe this app, or keep it for the planned TypeScript rebuild?

The checks behind this audit now live in the repository as tests (see VERIFICATION.md).
