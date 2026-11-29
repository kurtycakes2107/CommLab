# Deploying CommsLab

CommsLab is served by the personal site's Vercel project at **`/commslab/`**, the same way the Microwave Link Planner is served at
`/link-planner/`. There is no second Vercel project and nothing extra to set up: pushing to the production branch deploys both.

## How it gets there

1. Vercel runs the site's `npm run build` (repository root).
2. That starts with `scripts/build-planner.mjs` and `scripts/build-commslab.mjs`. The CommsLab script runs `npm ci` in
   `commslab/` (if needed) and `npm run build` there, which produces `commslab/dist/`:

   | File | What |
   |---|---|
   | `index.html`, `assets/*` | the app (multi-file) |
   | `commslab-offline.html` | the same app as one self-contained file; the in-app **Save an offline copy** button downloads it |

3. The script copies `commslab/dist/` to `public/commslab/` (git-ignored, generated) and inserts `<base href="/commslab/">` into
   its `index.html`, so both `/commslab` and `/commslab/` load (the same fix as for the planner).
4. `astro build` then publishes `public/` as part of the site.

The **headers** for CommsLab are in the **site's `vercel.json`**, not in `commslab/`:

| Path | Header |
|---|---|
| `/commslab/…` (everything except the offline file) | strict `Content-Security-Policy`: scripts `'self'` plus the hash of the one inline page-setup script; the only third-party host is Google Fonts |
| `/commslab/assets/…` | `Cache-Control: public, max-age=31536000, immutable` |
| `/commslab/commslab-offline` and `.html` | `Content-Disposition: attachment`, no CSP (it is a self-contained page meant to be saved). Both spellings are listed because the site uses `cleanUrls` |

If you ever change the inline script in `commslab/index.html`, the hash in `vercel.json` must change too; `npm run test:e2e` fails
until it does.

## Trying it locally

```bash
npm run build:commslab     # at the repository root: builds CommsLab into public/commslab/
npm run dev                # then open http://localhost:4321/commslab/index.html
```

The development server serves the files of `public/` but not a folder's `index.html` at the folder URL (the planner behaves the same), so use
the `…/index.html` form there. To see the exact URLs the visitors get, `/commslab/` and `/commslab`, build the whole site and preview it:

```bash
npm run build && npm run preview
```

Neither sends `vercel.json`'s headers, so the Content-Security-Policy is only exercised by CommsLab's browser tests
(`npm run test:e2e` in `commslab/`, which serve the build under `/commslab/` with the site's headers) and on Vercel.

## After deploying

```bash
npm run verify:deployment -- https://<your-site>.vercel.app
```

checks, among the other pages, that `/commslab/` and `/commslab/commslab-offline.html` are served. Then open
`https://<your-site>.vercel.app/commslab/` and:

* open a few modules; the browser console should show no errors (in particular no "Content Security Policy" messages);
* module 14 → **Save an offline copy** should download about 2 MB, and the downloaded file should open with the network off;
* `/commslab` without the trailing slash should also load.

I could not run these against Vercel itself from the development environment. The browser tests reproduce the headers and the
directory-index behaviour locally, but a first look at the live site is still worth doing.

## Using it somewhere else

`commslab/` is a self-contained app: `npm ci && npm run build` produces `dist/` (the site) and `dist-single/index.html` (one file).
Both use relative paths, so they work from any folder of any static host, and the single file works from `file://` or a USB stick.
On another host you would add your own headers; the CSP above is a good starting point.

## What does not work outside Claude

Device sync and account identity use the Claude artifact host (`window.claude`). On the site they are unavailable and the app
falls back to local-only storage in that browser; the progress file (module 14) moves progress between devices. Some wording in
module 14 and the account menu still says "when this page is open in Claude" (see [TODO.md](../TODO.md)).

## Linking from the rest of the site

Left as is on purpose (decision 2026-11-28): `src/content/projects/commlab.md` still describes the planned TypeScript CommLab and has
no link to the live app. When you want one, add a link to `/commslab/` there (always with the trailing slash) or give CommsLab a project
page like the planner's (`src/content/projects/microwave-link-planner.md`).
