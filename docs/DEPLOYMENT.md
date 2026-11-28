# Deploying CommsLab to Vercel

CommsLab is a static site, so the free Hobby plan is enough. It lives in the `commslab/` folder of this repository, next to
the personal site, so it is deployed as a **second Vercel project** that uses `commslab/` as its *Root Directory*.

## What gets deployed

`npm run build` produces `dist/`:

| File | What |
|---|---|
| `index.html`, `assets/*` | the app (multi-file) |
| `commslab-offline.html` | the same app as one self-contained file; the in-app **Save an offline copy** button downloads it |

`vercel.json` (in `commslab/`) sets the build, the output folder and the security headers, including a strict
Content-Security-Policy. `npm run test:e2e` serves `dist/` with exactly those headers and checks that every route works.

## Create the project (once)

1. On https://vercel.com choose **Add New… → Project** and import this repository.
2. **Root Directory:** `commslab` (click *Edit* next to it). Vercel then reads `commslab/vercel.json`.
3. **Framework Preset:** Vite (detected). Leave **Build Command** and **Output Directory** alone; `vercel.json` sets
   `npm run build` and `dist`.
4. **Node.js version:** 20.x or 22.x (*Settings → General*).
5. No environment variables are needed. Click **Deploy**.
6. **Production branch:** the work is on a feature branch, so merge it into `main` first (or point the project at that branch
   while you review). Vercel also builds a preview for every pull request.

The name you choose becomes the address (`https://<name>.vercel.app`); a custom domain can be added under *Settings → Domains*.

## Check it after deploying

* Open the address; the app should show "Loading CommsLab…" and then the home page. Open a few modules.
* Module 14 → **Save an offline copy** should download about 2 MB; open the downloaded file with the network off.
* Browser developer tools → *Console* should show no errors (a blocked-font message is not expected on Vercel).
* `https://<name>.vercel.app/commslab-offline.html` should download rather than display.

## What does not work outside Claude

Device sync and account identity use the Claude artifact host (`window.claude`). On Vercel they are unavailable and the app
falls back to local-only storage in that browser; the progress file (module 14) moves progress between devices. Some of
the wording in modules 14 and the account menu still says "when this page is open in Claude" (see TODO.md).

## Updating

Push to the production branch. Run `npm run build && npm test && npm run test:e2e` first; CI (`.github/workflows/commslab.yml`)
runs the same, plus the v34 equivalence test.

## Linking from the personal site

Left as is on purpose (decision 2026-11-28): `src/content/projects/commlab.md` keeps describing the planned TypeScript
CommLab. Add a link to the deployed address there when you want to publish CommsLab.
