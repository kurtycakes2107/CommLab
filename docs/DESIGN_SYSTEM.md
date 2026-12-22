# Design system

The design system is the CSS in `src/styles/theme.css` (tokens and component rules) and `src/styles/utilities.css` (the pre-compiled utility classes the recovered v34 code uses). This page records what is in them, what was measured on 2026-12-22, and the rules for adding to them. It describes the system as it is; it does not propose a new look. The dark instrument-panel identity is unchanged.

## Tokens (`:root` in `theme.css`)

| Token | Value | Use | Contrast as text on `--bg` / `--panel` / `--panel2` / inset `#0c0f12` |
|---|---|---|---|
| `--bg` | `#111418` | page | |
| `--panel`, `--panel2` | `#181c21`, `#1e2329` | cards, controls | |
| `--ink` | `#d9dfe5` | body text | 13.75 / 12.74 / 11.78 / 14.31 |
| `--dim` | `#9aa5b1` | secondary text | 7.38 / 6.84 / 6.32 / 7.68 |
| `--green` | `#3ddc84` | on, good | 10.35 / 9.59 / 8.86 / 10.77 |
| `--amber` | `#ffb020` | caution | 10.10 / 9.36 / 8.65 / 10.51 |
| `--cyan` | `#38d0e8` | focus, links, accent | 9.99 / 9.26 / 8.55 / 10.39 |
| `--red` | `#ff5d5d` | error, bad | 6.13 / 5.69 / 5.25 / 6.38 |
| `--line` | `#2b323a` | panel borders, dividers | 1.42 against `--bg`: decoration only, never the sole boundary of a control |
| `--line-strong` (new) | `#636e7a` | borders of buttons, fields, selects | 3.57 against `--bg`, 3.06 against `--panel2` |
| `--mono`, `--sans` | JetBrains Mono, IBM Plex Sans (fallbacks listed) | numbers and labels; text | |

Every text token is at least 5.25:1 on every surface it is used on (WCAG AA is 4.5:1). The ratios are computed from the hex values with the WCAG 2.x relative-luminance formula, not copied from a tool.

## Rules (each is checked by a test, see below)

* **Text is at least 12 px** (sub- and superscripts excepted). The v32 readability layer in `theme.css` forces every `text-[9px]` to `text-[11px]` class to 12 px and `.lab` is 12 px; inline `fontSize` values bypass it (the Phase 1 model-class badge used 11 and is fixed). The check runs on all 20 routes at 375 px.
* **Targets are at least 24 × 24 px** (WCAG 2.2, 2.5.8); in practice 28 px or more on desktop and 40 px for `.btn`, navigation rows and breadcrumbs on narrow or coarse-pointer screens.
* **A control's boundary reaches 3:1** against what is behind it (WCAG 1.4.11): `.btn`, `.nvcrumb`, fields, selects and textareas use `--line-strong`. Exceptions, by design: full-width disclosure rows (identified by text and chevron) and the browser's own file picker.
* **Focus is visible**: a 2 px cyan outline with 2 px offset on every focusable element (`:focus-visible`); the report preview frame is the one measured exception (the browser focuses the document inside it).
* **The page never scrolls sideways.** Wide content (tables, plots) scrolls inside its own container with `overflow-x-auto`; a visually hidden label inside a table cell makes that cell its containing block (`th:has(>.sr-only)`).
* **No utility class without a rule.** An e2e check fails on any class used on screen that has no rule. Reuse classes that exist (`pr-2`, `px-3`, `text-[12px]`, ...); add a rule to `theme.css` only with a reason.
* **Additions are marked `data-added`** so the v34 equivalence test can leave them out and compare everything else exactly.

## Keyboard map (read from the source, 2026-12-22)

| Keys | Where | Effect |
|---|---|---|
| `Tab` / `Shift+Tab` | everywhere | skip link, header, navigation, content, in that order; after a route change, focus starts in the content |
| `Ctrl+K` / `Cmd+K`, or `/` outside a field | anywhere | opens search |
| `↑` `↓`, `Enter`, `Esc`, `Ctrl+Home`, `Tab` | search | move through results, open one, close, jump to the first, keep focus inside the dialog |
| `↑` `→` / `↓` `←` | knobs and sliders | one step up / down (10 steps with `Shift`) |
| `PageUp` / `PageDown` | knobs | a tenth of the range up / down |
| `←` `→` | tab strips in labs and the account menu | previous / next tab |
| `Esc` | menus and dialogs | close |
| `Enter` | derivation trainer, digital lab quiz fields | check the answer |

## What is not done

No redesign of navigation or the home page was made: no measured defect called for one, and it would change what users know. No dark/light theme switch, no `prefers-contrast` or forced-colours layer, no right-to-left check, no printed-page layout audit. Inline styles that set `border: 1px solid var(--line)` on form fields (63 inline occurrences in 17 files, some on panels) are overridden by one interim rule instead of being moved to classes (`TODO.md`). Colour is not the only carrier of meaning in the parts checked (the model class is written in words); this was not audited elsewhere.

## Tests

`tests/layout/audit.mjs` (page width and target size, 20 routes × 10 widths), `focus-audit.mjs` (Tab stops and focus indicators), `contrast-audit.mjs` (rendered control contrast); the e2e suite runs them at 320, 375, 768, 1024 and 1440 px, plus a 12 px text check and the existing axe check.
