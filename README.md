# cloudflare-lab

A repository for trying out Cloudflare Workers features. Each experiment gets its own app under `apps/`.

| App                          | What it tries                                                                                  |
| ---------------------------- | ---------------------------------------------------------------------------------------------- |
| [apps/spa-api](apps/spa-api) | Serve an SPA and an API from one Worker, routing the API to the Worker with `run_worker_first` |

## Requirements

- Node.js 26 and pnpm (the version is pinned by `packageManager`)
- Cloudflare settings live in each app's `cloudflare.config.ts`; the CLI is `cf`
- Linting with oxlint, formatting with oxfmt

```sh
pnpm install
pnpm run typegen      # Generate each app's .cloudflare/types (needed before lint and typecheck)
pnpm run lint
pnpm run typecheck
pnpm run fmt:check
pnpm run test
pnpm run deploy:dry-run
```

## Rules for every app

Library updates come from Renovate. So that an update PR can be judged by CI alone, every app follows these rules.

1. **Test the API inside workerd.** Use `cloudflareTest({ config: true })` from `@cloudflare/vitest-plugin` to run the Worker defined in `cloudflare.config.ts` as is (`vitest.api.config.ts`).
2. **Test serving behavior (routing between static assets and the Worker) after a build.** Serve the `vite build` output with `vite preview` (local workerd) and send HTTP requests to it (`vitest.routing.config.ts`). Asset routing is not reproduced inside Vitest.
3. **Run `deploy:dry-run` in CI.** It runs the deploy-time checks without credentials.
4. Each app's `package.json` provides `cf-typegen`, `typecheck`, `build`, `test` and `deploy:dry-run`. The root CI calls them with `pnpm -r`, so a new app is picked up by CI automatically.

## Dependency updates

- `renovate.json` extends `local>blck-snwmn/renovate-config` (lockfile maintenance stays disabled).
- `minimumReleaseAge` in `pnpm-workspace.yaml` keeps out versions published less than 7 days ago.
- GitHub Actions are pinned by SHA (checked by pinact and zizmor in `actions-security.yml`).

## Deployment

Production deploys are meant to go through Cloudflare Workers Builds (connect this repository in the dashboard). CI does not deploy.
