# cloudflare-lab

Throwaway probe on this branch: checks with Vitest browser mode (Playwright,
Chromium) that `run_worker_first: ["/api/*"]` lets one Worker serve an SPA and
an API. The Worker is started with wrangler's `createTestHarness`, and custom
browser commands open its URL in a real browser tab.

- `pnpm test`: with `run_worker_first` (expected to pass)
- `pnpm test:negative`: same tests without `run_worker_first` (the `/api`
  navigation tests are expected to fail; checked by `scripts/check-negative.mjs`)
