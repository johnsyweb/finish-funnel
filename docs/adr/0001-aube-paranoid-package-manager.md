---
status: accepted
---

# aube with paranoid mode for package management

This repo used `package-lock.json` while its scripts, CI and hooks already ran through aube, and `mise.toml` tracked `aube = "latest"`. Installs had no cooling period and no explicit policy for lifecycle scripts.

## Decision

1. **aube as the sole npm package manager** — `aube-lock.yaml` replaces `package-lock.json`.
2. **`paranoid: true`** in `aube-workspace.yaml` — jailed builds, strict store integrity, and a seven-day minimum release age (aligned with Renovate; see ADR 0002).
3. **Explicit build approval** — lifecycle scripts run only when listed in `allowBuilds` (`esbuild`).
4. **Version pinning** — `aube` and `node` in `mise.toml`, matching `packageManager` in `package.json`, with `packageManagerStrictVersion: true`.
5. **Chrome is opt-in** — Puppeteer's download script is not approved, so installs stay light. Install Chrome explicitly (`aube exec puppeteer browsers install chrome`) before `aube run screenshot`.
6. **CVE audit in CI verify** — `aube audit --audit-level moderate --ignore-unfixable` via `./script/audit` and `./script/cibuild`.
7. **Frozen installs in CI** — `aube ci` instead of `aube install`.

## Considered options

**Keep `package-lock.json` (rejected)** — Renovate would regenerate a lockfile the project no longer uses.

**aube without paranoid mode (rejected)** — weaker protection against freshly published malicious packages and unreviewed lifecycle scripts.

## Consequences

- New dependencies with lifecycle scripts need an explicit `allowBuilds` entry before CI passes.
- Contributors install Chrome themselves when regenerating the screenshot.
