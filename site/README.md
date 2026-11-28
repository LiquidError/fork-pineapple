# Fork Pineapple landing page

Astro site, one static page. `npm install` then `npm run dev` in `site/` serves it with hot reload at http://localhost:3105; `npm run build` writes the deployable folder to `site/dist/`.

Markup lives in `src/components/` (one file per section) and `src/partials/` (generated node graphs and marquees, from `.scratch/gen_window.py` and `.scratch/gen_sections.py`); styles in `src/styles/global.css`; behaviour in `src/scripts/site.js`.

This fork does not publish installers, so the page points at the GitHub source and README rather than at `/download/*`. The `/download/*` redirects in `vercel.json` remain for the day a release exists; they target this fork's GitHub Releases.

Icons and the social card come from `site/public/assets/fork-pineapple.png` via `npm run icons` in the repository root; the generated files are `fork-pineapple-icon.png`, `apple-touch-icon.png` and `og.png`.

Version text and OS floors: `src/lib/release.ts`, which reads the version from the repository's `package.json` at build time. The package name must stay `fork-pineapple` or the build stops with an explanation.

Hosted on Vercel with Root Directory `site`; `docs/site-hosting.md` is the setup and release checklist. Analytics is Vercel Web Analytics, mounted in `src/layouts/Base.astro`. Astro's own CLI telemetry is build-time only; set `ASTRO_TELEMETRY_DISABLED=1` in the Vercel environment to turn it off.
