# Finish Funnel

Size a parkrun finish funnel so Finish Tokens can be handed out in order during busy finish periods.

## Install

Visit [johnsy.com/finish-funnel/](https://www.johnsy.com/finish-funnel/) or install the userscript directly:

```bash
aube run build:userscript
```

Install `dist/finish-funnel.user.js` in Tampermonkey, Userscripts, or Violentmonkey.

On a parkrun event results page, click **Analyse finish funnel** to inject the **Finish Funnel panel** and **Finish funnel** column.

## Development

Requires [mise](https://mise.jdx.dev/) with [aube](https://github.com/endevco/aube) and [hk](https://hk.jdx.dev/) (see `mise.toml`). hk is pinned to 2.19.0 because mise currently rejects the 2.20.0 packslip, which is signed from `main` rather than a version tag. That pin, and the matching Renovate hold, are marked with a `TODO`. [glyptodont](https://github.com/johnsyweb/glyptodont) fails CI and `mise run cibuild` once a `TODO` is more than seven days old, so the pin is removed after mise can install current hk.

```bash
mise run setup
aube run dev          # landing page at http://localhost:5173
aube run build        # landing page + userscript bundle for deploy
aube run build:userscript
aube test
mise run check
```

Git hooks are managed by [hk](https://hk.jdx.dev/); `mise run setup` runs `hk install --mise`.

`mise run cibuild` runs the same gate as CI: frozen install, audit, overdue `TODO` check, typecheck, lint, format check, tests and build. `mise run todos` fails when a `TODO` is more than seven days old; it needs [Docker](https://docs.docker.com/get-docker/) and the full git history. Installs use aube's paranoid settings in [`aube-workspace.yaml`](aube-workspace.yaml) (see [ADR 0001](docs/adr/0001-aube-paranoid-package-manager.md)), so Chrome is not downloaded on install. Install it before regenerating the screenshot:

```bash
aube exec puppeteer browsers install chrome
```

## Landing page

The web build is a static landing page at [johnsy.com/finish-funnel/](https://www.johnsy.com/finish-funnel/) with install instructions, beta status, and privacy information — styled like the [parkrun Userscripts](https://www.johnsy.com/tampermonkey-parkrun/) microsite. The page's meta description is `LANDING_PAGE_DESCRIPTION` in `src/siteConstants.ts` (kept between 120 and 160 characters, separate from the userscript's `@description`). `public/sitemap.xml` is built into the site and listed by the [johnsy.com sitemap index](https://www.johnsy.com/sitemap-index.xml); keep it to the landing page only.

Install URL:

`https://raw.githubusercontent.com/johnsyweb/finish-funnel/refs/heads/main/finish-funnel.user.js`

Regenerate the reference screenshot after UI changes (requires a local build first):

```bash
aube run build:userscript
aube run screenshot
```

## Fixtures

Bundled results fixtures in `public/fixtures/` support tests and can be regenerated with `aube run build:fixtures` after fetching results HTML from parkrun.

## Model

- Finisher arrivals from published times (per-second, spread within each second)
- Unknown finishers estimated from neighbours
- Discrete token handover (default 15 tokens/min active volunteer); Finish Tokens volunteers rotate on token supply batch exhaustion
- **Site constraints** drive **model recommendation**; **Layout** pre-filled for simulation and manual tweaks
- Multi-lane layout, queue depth chart, batch markers, and per-finisher queue detail in the **Finish funnel column**

See `CONTEXT.md` for domain language.

## CI/CD

GitHub Actions runs lint (including the overdue `TODO` check), typecheck, format check, tests, and build on every push and pull request to `main`. Merges to `main` also:

- deploy the landing page (`dist/`) to GitHub Pages at `/finish-funnel/`
- sync `finish-funnel.user.js` to the repository root for raw GitHub install URLs

Dependencies are updated by [Renovate](https://docs.renovatebot.com/) using the shared [johnsyweb/renovate-config](https://github.com/johnsyweb/renovate-config) preset, with membership managed in [johnsyweb/github-infra](https://github.com/johnsyweb/github-infra). The `aube-lock` workflow regenerates `aube-lock.yaml` and runs `./script/cibuild` on Renovate branches (see [ADR 0002](docs/adr/0002-renovate-for-dependency-updates.md)). `main` requires green `renovate-verify`, `lint`, `typecheck`, `format-check`, `test` and `build` checks ([johnsyweb/github-infra](https://github.com/johnsyweb/github-infra) ruleset). `GITHUB_TOKEN` cannot bypass that ruleset on this user-owned account, so the `sync-userscript` job pushes over SSH with the write deploy key titled `semantic-release` (Actions secret `RELEASE_DEPLOY_KEY`). Keep only that write key, because every write deploy key inherits the bypass. Run `mise run update-deps` to bump within the ranges in `package.json` locally.

Enable **GitHub Pages** in the repository settings (source: GitHub Actions). Point `www.johnsy.com/finish-funnel/` at the Pages deployment when ready.

## Dependency audit

Dependencies are audited on every pull request and push to `main`, and weekly by the [`aube-audit`](.github/workflows/aube-audit.yml) workflow.

## License

[MIT](LICENSE)
