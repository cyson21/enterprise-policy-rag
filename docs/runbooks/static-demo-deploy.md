# Static Demo Deploy Runbook

Date: 2026-05-23

## Goal

Deploy a public read-only portfolio demo without API keys, Docker, PostgreSQL, or a backend process.

The static demo uses the same React UI, but `VITE_DEMO_MODE=static` makes the frontend use deterministic fake-provider fixtures instead of calling `/api`.

## Production URL

Public static demo · [Deployment runs](https://github.com/cyson21/enterprise-policy-rag/actions/workflows/pages.yml?query=branch%3Amain)

The GitHub Pages workflow builds the static demo under `/enterprise-policy-rag/`. Pull requests run the build and browser smoke, while pushes to `main` publish the checked `web/dist` artifact to the `github-pages` environment.

## Local Build

From the repository root:

```bash
node scripts/run-web-task.mjs build:static
```

Output:

```text
web/dist
```

## Static Smoke

Run the headless browser smoke after the static build:

```bash
node scripts/smoke-static-demo.mjs
```

This script serves `web/dist`, opens the Operations route in headless Chrome, checks key Korean demo labels, and fails if the page requests `/api`.

Expected result:

```text
static demo smoke passed
```

## Local Preview

```bash
node scripts/run-web-task.mjs preview:static
```

Open:

```text
http://127.0.0.1:4173/?route=operations
```

The top bar should show `공개 데모` and `fake 제공자`.

## Verify a deployment

1. Check the latest `main` run in [GitHub Actions](https://github.com/cyson21/enterprise-policy-rag/actions/workflows/pages.yml?query=branch%3Amain).
2. Open the demo home and Operations without signing in. Reload Operations and confirm that its content and assets still load.
3. Confirm in the browser network panel that the demo makes no `/api` requests.

To roll back a broken demo, revert the faulty change through a PR and verify the new Pages deployment.

The repository's `vercel.json` disables Vercel Git deployments on branches that include that configuration.

Before exposing a backend, review the [production hardening checklist](production-hardening-checklist.md).
