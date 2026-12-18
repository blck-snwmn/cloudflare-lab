# spa-api

One Worker that serves a static page and a JSON API together, using
[`run_worker_first`](https://developers.cloudflare.com/workers/static-assets/routing/single-page-application/#advanced-routing-control).

- `public/index.html` is served as a static asset. Paths with no matching file
  (for example `/about`) fall back to it (`notFoundHandling: "single-page-application"`).
- `GET /api/hello` is answered by the Worker in `src/index.ts`.

Without `runWorkerFirst: ["/api/*"]`, a browser that opens `/api/hello` directly
gets `index.html`: a navigation request matches the SPA fallback before the
Worker runs. `fetch()` calls still reach the Worker either way.

## Commands

```sh
pnpm install
pnpm run dev     # cf dev
pnpm test        # cf build, then browser tests against the build output
pnpm run deploy  # cf deploy (manual; CI does not deploy)
```
