# TODO

Known issues and planned work, most valuable first. "Engineering" items change numbers or models and must come with a test
and an updated assumptions text.

## Performance (next up)
Done in 35.1.0 (CHANGELOG.md): modules are built on first visit and frozen while hidden, canvas loops run only on screen and
draw still frames under reduced motion, the log no longer re-renders the app every 2 s.

1. **Split content out of the main chunk** (lessons, glossary, the 568-row register, question banks) and load it on demand.
   The chunk is still 2.1 MB (660 KB gzip); every visitor downloads and parses all of it before the first screen.
2. **Self-host the fonts** (IBM Plex Sans, JetBrains Mono): removes the Google Fonts request, lets the offline copy keep its
   fonts and removes two third-party hosts from the CSP.
3. **Open the heavy modules faster.** At 4× CPU throttle the first open takes 0.8 s for the Formula table (module 7, about 8,600
   elements), 0.7 s for the Glossary (module 8, 5,400 elements, 863 buttons) and 0.6 s for the Mock exam (module 12), a page of
   only 138 elements: its time is in `_gwords` (`src/practice/problem-data.js`), which the glossary drill runs over the
   definitions again for every question. Caching each entry's word set is the first thing to try. For the two long lists, page
   them or render only the rows on screen.
4. **Cheaper scope and spectrum.** Module 3's two canvases use about 45 % of a core at idle in headless (software) rendering
   (44 % in 35.1.0, 47 % in 35.0.0: only the other canvases stopped). The grid could be drawn once into an offscreen layer and
   the trace redrawn at a lower rate when nothing changes. Measure on a real phone first.
5. **A switch for animation.** Reduced motion follows the system setting only; settings has "smooth scrolling" but nothing for canvases.
6. **Unload modules you have not used for a while** if memory on small phones turns out to matter (their state would have to be saved first).

## Upgrade programme (phases 2-7 of the brief)
Order and exit criteria: `docs/IMPLEMENTATION_PLAN.md`. State: `docs/IMPLEMENTATION_STATUS.md`. Next three: **P1-2b** (below); in the RF phase (P5) replace the microwave gas table with values from ITU-R P.676 and add the ITU-R P.530-17 multipath method beside the Vigants form with a user-entered geoclimatic factor (P1-4e only reworded the lab text for both); and, if wanted, rescale the drive-test shadow field to a Gaussian (its standard deviation is 0.99 σ, bounded at 2.315 σ; P1-4e documented it and left it); read the beam width by interpolation instead of on a 0.25° grid; and keep a copy of any unreadable stored value under a separate key before the app replaces it (`docs/DATA_MIGRATION.md`, observed behaviour 1 and 2), then re-run `npm run test:data`. Also: **P1-2b** check the kept copies of VSWR, return/mismatch loss and image rejection (Formula Library, Answer Checker, worked solutions, lab and practice text) against the engine; give the MIMO capacity estimate a sampling interval with `meanInterval` (it reports the mean of 120 to 200 fixed-seed draws only); use `simulateBpskBer`-style seeded runs in the end-to-end simulator (P6); an upper-limit algorithm that keeps full precision beyond 10⁹ bits (sum the binomial terms for small k); a faster `erfc` for large x (fewer continued-fraction terms, validated against the same references); output unit selectors on the calculators (inputs only today); decibel units (dBm, dBW, W) in the same selector; an engine single-stub match function so the Smith chart's stub solver can move too (P5).

## Design system follow-ups
* Move the 63 inline `border: 1px solid var(--line)` styles in 17 files to a class, then delete the interim `input[style*="var(--line)"]` rule in `theme.css`.
* Give the report preview frame a visible focus indicator on the frame itself.
* Add `prefers-contrast` and forced-colours rules; check right-to-left and the printed page.
* Decide with the owner whether the navigation and home page should be restructured (nothing measured calls for it).

## Engineering
* **BER validation follow-ups (G5 and beyond).** Physical measurements (gate G5) need a transmit/receive pair or a baseband loopback with an adjustable noise source, calibrated power and noise instruments, and a named operator and reviewer: see the prerequisites table in `docs/validation/LAB_PROTOCOL.md`. Software items left: run the simulator in a Web Worker so a long run does not share the main thread; correlated components in the uncertainty budget; a coded-BER and a QPSK/QAM version of the same protocol; a longer-memory generator cross-check (a test against a second independent PRNG family); promote the held-out set to development evidence after any change that it informs and write a new held-out set.
* **Es/N0 from link SNR (decision 5 chose disclosure only).** If wanted later: offer the exact conversion
  Es/N0 = SNR + 10 log(B/R_s) as an option, keep the simple link as the default, and update the challenges that depend on it.
  An external audit patch made it the default in the Bench panel only; that was not applied because `BD.ctx` in
  `src/bench/bench-data.js` (challenge checks and their solvers) and the module 3 sandbox in `src/learn/course-content.js` would then
  disagree with the panel (at the challenge "lowest P_s for BER 10⁻⁶" by 3 dB: −58.0 dBm on screen against −55.0 dBm in the check), and
  with it on at the default settings (B = 10 kHz against 32 to 64 kbaud) the displayed Es/N0 drops by 5 dB (QPSK) to 8 dB (BPSK).
  Any version has to change all three together and update `tests/e2e` (the note's wording) and the equivalence masks.
* **Rain beyond the lab:** the P.838-3 formula is in (see CHANGELOG); the path-reduction and percentage-scaling steps of
  ITU-R P.530 are still the ones stated to about 40 GHz and 60 km, and rain rate is an input (use ITU-R P.837 for a site).
* **Reuse `link-planner/src/core`** (P.838, P.530, P.676, P.837, validated against 821 measured links) inside the Microwave
  Link Designer instead of its own simplified model, and add the same kind of model-scope and validation pages
  (`link-planner/docs/MODEL-SCOPE.md`, `VALIDATION.md`) for each simulator.
* **Independent checks for the simulators not yet covered:** DAS, drive test, fibre budget, backhaul, data centre, TV
  beyond DVB-T2 timing, OSPF, PON/DWDM, MIMO capacity, Wi-Fi/LoRa tables (see docs/VERIFICATION.md).
* **BER at low SNR:** exact symbol-error formulas for M-PSK and M-QAM (the Craig integral) alongside the high-SNR forms.
* The practice problems use c = 3×10⁸ m/s (course convention); consider showing which constant a problem used.

## Quality and maintainability
* Convert `React.createElement` to JSX, then add types (TypeScript or JSDoc); remove the Babel helper functions
  (`_slicedToArray`, `_objectSpread`, `_regeneratorRuntime`…) in favour of native syntax. The equivalence test makes this safe.
* Add ESLint and Prettier; delete the unused function `buildRound` (src/learn/course-content.js).
* The DAS table can render an empty `<th>` for passive systems (review).
* Add a print stylesheet for the main app (the Lab Report export has its own).
* Tighten the CSP: styles currently need `'unsafe-inline'` (inline `style` attributes); scripts are already `'self'` plus one hash.
* Test in Firefox and Safari (only Chromium is exercised), on real phones, and with a screen reader.

## Host and deployment
* **Device sync and accounts are Claude-only** (decision 2026-11-28). Outside Claude they are unavailable and the app is
  local-only. Revisit if a backend is ever wanted. The wording in modules 14 and the account menu still says "when this page is
  open in Claude"; decide how that should read on the public site.
* **After the first deploy,** look at the live `/commslab/` (checklist in docs/DEPLOYMENT.md): the header and clean-URL behaviour was
  reproduced locally, not on Vercel itself.
* Link to `/commslab/` from the personal site. `src/content/projects/commlab.md` still describes the planned TypeScript CommLab and has no
  link (decision 2026-11-28); add one, or a project page like the planner's, when you want it public.
* Optional later: a service worker for a true offline mode (instead of the downloaded file), shareable links that restore a
  simulation setup, prerendering for search engines.

## Content
* The Content Review register (module 13) is awaiting reviewer sign-off: 67 items "need a look" and 5 are "not found".
  Some notes say "as far as Claude can tell"; reword for the public site once reviewed.
* Before public release, review the licensing of material derived from the course decks and textbooks (Tomasi, Frenzel,
  the "PADAYON ENGINEER" sheet, "The ECE Handbook").
