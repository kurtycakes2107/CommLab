# Changelog

Format: newest first. "v34" is the single-file build handed over from Claude Cowork (`legacy/commslab-v34.html`).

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
