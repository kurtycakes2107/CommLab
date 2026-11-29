# TODO

Known issues and planned work, most valuable first. "Engineering" items change numbers or models and must come with a test
and an updated assumptions text.

## Performance (next up)
1. **Mount only the active module.** All 19 modules (about 18,600 elements, 1,500 buttons) are mounted and hidden; 2.8 s to a
   usable UI at 6× CPU throttle (v34: 4.2 s; 0.6 s unthrottled on the desktop test machine). Render the active module lazily
   and keep the module's state when it is left.
2. **Pause canvas loops** when their canvas is hidden, off-screen or the tab is hidden, and honour `prefers-reduced-motion`
   (`useCanvasLoop` re-arms `requestAnimationFrame` every frame, about 300 callbacks a second at idle).
3. **Split content out of the main chunk** (lessons, glossary, the 568-row register, question banks) and load it on demand.
4. **Self-host the fonts** (IBM Plex Sans, JetBrains Mono): removes the Google Fonts request, lets the offline copy keep its
   fonts and removes two third-party hosts from the CSP.
5. Idle re-render: the 500 ms status timer updates `App` state about every 2 s, re-rendering the whole tree.

## Engineering
* **Es/N0 from link SNR (decision 5 chose disclosure only).** If wanted later: offer the exact conversion
  Es/N0 = SNR + 10 log(B/R_s) as an option, keep the simple link as the default, and update the challenges that depend on it.
* **Rain coefficients:** replace the 22-point table interpolation by the P.838-3 formula (the coefficients are in
  `../link-planner/src/core/p838.ts`, validated there), which also removes the 4–40 GHz limit. Error today: γ_R within 2.3 %
  from 6 GHz and 6.7 % in 4–6 GHz.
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
