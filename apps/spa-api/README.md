# spa-api

React の SPA（`/` と `/items` の 2 画面）と、Worker の API（`GET /api/hello`・`GET /api/items`）を 1 つの Worker で配る。`run_worker_first` の有無で、リクエストがどちらに届くかを確かめる。

## 2 つの設定

`cloudflare.config.ts` は Vite の mode で `runWorkerFirst` を切り替える。

| ビルド                           | `runWorkerFirst`             | 用途                                   |
| -------------------------------- | ---------------------------- | -------------------------------------- |
| `vite build`（mode: production） | `["/api/*", "!/api/docs/*"]` | デプロイする設定                       |
| `vite build --mode assets-first` | なし                         | テストで比べるためだけ。デプロイしない |

ビルド出力（`.cloudflare/output`）は 1 か所なので、ルーティングのテストは「片方をビルド → そのテストだけ実行」を順に 2 回やる。テストの前に、ビルド出力の `runWorkerFirst` が実行するテストの側と合っているかを確かめ、違えば止まる。

Worker が返すレスポンスにはすべて `x-handled-by: worker` を付けている。テストはこのヘッダーで、Worker を通ったかアセットだけで返ったかを見分ける。

## テストで確かめていること

`pnpm run test:api`（workerd の中）

- `/api/hello`・`/api/items` が JSON を返す
- 知らない `/api` のパスは JSON の 404、GET 以外は 405

`pnpm run test:routing`（`vite preview` を HTTP で叩く）

`Sec-Fetch-Mode: navigate` はアドレスバーで開いたとき・再読み込みしたとき、`cors` はページ内の `fetch()` のときにブラウザが付ける値。

| リクエスト                 | `["/api/*", "!/api/docs/*"]`    | 設定なし                             |
| -------------------------- | ------------------------------- | ------------------------------------ |
| `/items`（navigate）       | index.html（Worker を通らない） | index.html（Worker を通らない）      |
| `/items`（cors）           | index.html（Worker を通らない） | Worker が ASSETS に渡して index.html |
| `/api/hello`（navigate）   | Worker の JSON                  | **index.html**                       |
| `/api/hello`（cors）       | Worker の JSON                  | Worker の JSON                       |
| `/api/unknown`（navigate） | Worker の 404                   | **index.html（200）**                |
| `/api/unknown`（cors）     | Worker の 404                   | Worker の 404                        |
| `/api/docs/openapi.json`   | アセット（`!` で除外）          | アセット                             |
| `/api/docs/missing.json`   | index.html（Worker を通らない） | —                                    |

設定なしのときに navigate がアセットへ行くのは、互換性フラグ `assets_navigation_prefers_asset_serving`（2025-04-01 以降の compatibility date で既定）による。
https://developers.cloudflare.com/workers/configuration/compatibility-flags/
