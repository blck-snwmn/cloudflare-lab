# spa-api

Serves a React SPA (two screens, `/` and `/items`) and a Worker API (`GET /api/hello` and `GET /api/items`) from one Worker. `run_worker_first` sends API requests to the Worker before the static assets are matched.

```ts
// cloudflare.config.ts
assets: {
  notFoundHandling: "single-page-application",
  runWorkerFirst: ["/api/*", "!/api/docs/*"],
},
```

`/api/docs/*` is excluded, so `public/api/docs/openapi.json` is served as a static file.

## What the tests check

`pnpm run test:api` (requests from inside workerd via `@cloudflare/vitest-plugin`)

- `/api/hello` and `/api/items` return JSON
- An unknown `/api` path returns a JSON 404, and methods other than GET return 405

`pnpm run test:routing` (serves the `vite build` output with `vite preview` and sends HTTP requests)

Each case is checked with both `Sec-Fetch-Mode: navigate` (opened from the address bar or reloaded) and `cors` (a `fetch()` from the page), and the result is the same for both. The Worker only returns JSON, so the body shows which side answered.

| Request                  | Response                          |
| ------------------------ | --------------------------------- |
| `/`, `/items`            | index.html                        |
| `/api/hello`             | JSON from the Worker              |
| `/api/unknown`           | 404 from the Worker               |
| `/api/docs/openapi.json` | Static file                       |
| `/api/docs/missing.json` | index.html (not the Worker's 404) |

Node's `fetch()` always sends `Sec-Fetch-Mode: cors`, so the tests send requests with `node:http`.
