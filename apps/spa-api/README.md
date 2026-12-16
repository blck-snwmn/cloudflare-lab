# spa-api

React の SPA（`/` と `/items` の 2 画面）と、Worker の API（`GET /api/hello`・`GET /api/items`）を 1 つの Worker で配る。`run_worker_first` で API へのリクエストを Worker に先に回す。

```ts
// cloudflare.config.ts
assets: {
  notFoundHandling: "single-page-application",
  runWorkerFirst: ["/api/*", "!/api/docs/*"],
},
```

`/api/docs/*` は除外しているので、`public/api/docs/openapi.json` は静的ファイルとしてそのまま配られる。

## テストで確かめていること

`pnpm run test:api`（`@cloudflare/vitest-plugin` で workerd の中から叩く）

- `/api/hello`・`/api/items` が JSON を返す
- 知らない `/api` のパスは JSON の 404、GET 以外は 405

`pnpm run test:routing`（`vite build` の出力を `vite preview` で立て、HTTP で叩く）

`Sec-Fetch-Mode: navigate`（アドレスバーで開いた・再読み込みした）と `cors`（ページ内の `fetch()`）の両方で、次が同じになることを確かめる。Worker は JSON しか返さないので、本文でどちらが返したかが分かる。

| リクエスト               | 返るもの                             |
| ------------------------ | ------------------------------------ |
| `/`、`/items`            | index.html                           |
| `/api/hello`             | Worker の JSON                       |
| `/api/unknown`           | Worker の 404                        |
| `/api/docs/openapi.json` | 静的ファイル                         |
| `/api/docs/missing.json` | index.html（Worker の 404 ではない） |

Node の `fetch()` は `Sec-Fetch-Mode` を `cors` に固定するので、テストは `node:http` で送っている。
