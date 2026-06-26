# Deployment

This project is deployed as a static site to **GitHub Pages** via the GitHub Actions workflow at `.github/workflows/deploy.yml`. Every push to `main` runs the same verify-then-deploy pipeline; pull requests run verify only.

## Hosting environment

- **Platform:** GitHub Pages (project site)
- **URL:** When deployed, the site is served at the URL shown in the Actions log under the `deploy` job (`https://<user>.github.io/<repo>/` by default, or the user-site root if hosting at the user account).
- **Custom domain:** Not configured. The default GitHub Pages URL is the public surface. To later add a custom domain, follow GitHub's instructions and update `VITE_BASE` to `/`.

## Pre-deployment checklist

Before merging to `main`, verify locally:

- [ ] `npm run typecheck` — no errors
- [ ] `npm run lint` — no errors
- [ ] `npm test` — all tests pass
- [ ] `npm run build` — produces `dist/`
- [ ] `npm run check-links` — zero broken references in `dist/`
- [ ] `npm run preview` — the production build loads and the game runs locally

The CI pipeline runs all of the above on every PR; the deploy stage only runs on `main`.

## Deployment steps

Deploys are automatic:

1. Merge a PR to `main` (or push directly).
2. GitHub Actions runs the **Build, Verify, Deploy** workflow (`deploy.yml`).
3. The `verify` job runs typecheck → lint → test → build → linkinator. A failure at any step blocks deploy.
4. The `deploy` job publishes `dist/` to GitHub Pages using `actions/deploy-pages`.

Manual deploys go through the same workflow via **Actions → Build, Verify, Deploy → Run workflow**.

## Post-deployment verification

After the `deploy` job completes:

1. Visit the URL shown in the Actions log.
2. **Smoke test:** confirm the title screen renders, audio initializes on first interaction, the game starts on key/tap, and a quick round runs to game over without console errors.
3. **Devtools check:** Network tab shows all assets returning 200; no 4xx/5xx; the bundle loads in under 2 seconds on a typical connection.
4. **Mobile check:** open the same URL on a phone (or DevTools mobile emulator) and verify swipe controls and responsive scaling work.

## Rollback procedure

GitHub Pages keeps prior deployments. To roll back:

1. Identify the last known-good commit on `main`.
2. Either revert the offending commit with `git revert <sha>` (recommended; keeps history linear and re-runs the pipeline) **or** re-run the workflow on the last good commit via **Actions → Build, Verify, Deploy → Run workflow** with the older ref selected.
3. Confirm the smoke test passes on the rolled-back deployment.

## Domain & DNS

No custom domain configured. The site is served at the default GitHub Pages URL for the repository. To add a custom domain later: configure DNS at the registrar, add the domain in **Settings → Pages**, create a `CNAME` file in `public/`, and set `VITE_BASE=/` (already the default).
