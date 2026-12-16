# cloudflare-lab

Cloudflare Workers の機能を試すためのリポジトリ。`apps/` の下に、試すことごとに 1 つずつアプリを置く。

| アプリ                       | 試すこと                                                                       |
| ---------------------------- | ------------------------------------------------------------------------------ |
| [apps/spa-api](apps/spa-api) | SPA と API を 1 つの Worker で配り、`run_worker_first` で API を Worker に回す |

## 前提

- Node.js 26、pnpm（`packageManager` で版を固定）
- Cloudflare の設定は各アプリの `cloudflare.config.ts`、CLI は `cf`
- lint は oxlint、整形は oxfmt

```sh
pnpm install
pnpm run typegen      # 各アプリの .cloudflare/types を生成（lint と typecheck の前に必要）
pnpm run lint
pnpm run typecheck
pnpm run fmt:check
pnpm run test
pnpm run deploy:dry-run
```

## アプリ共通のルール

ライブラリの更新は Renovate が出す。更新 PR を CI だけで判断できるよう、どのアプリも次を守る。

1. **API は workerd の中でテストする。** `@cloudflare/vitest-plugin` の `cloudflareTest({ config: true })` で、`cloudflare.config.ts` の Worker をそのまま動かす（`vitest.api.config.ts`）。
2. **配信のふるまい（静的アセットと Worker の振り分け）はビルドしてから確かめる。** `vite build` の出力を `vite preview`（ローカルの workerd）で立て、HTTP で叩く（`vitest.routing.config.ts`）。Vitest の中ではアセットの振り分けが再現されないため。
3. **`deploy:dry-run` を CI で通す。** 認証情報なしで、デプロイ時の検査までを確かめる。
4. 各アプリの `package.json` に `cf-typegen`・`typecheck`・`build`・`test`・`deploy:dry-run` を置く。ルートの CI は `pnpm -r` でそれらを順に呼ぶので、アプリを足せば CI にも入る。

## 依存の更新

- `renovate.json` は `local>blck-snwmn/renovate-config` を継承する（lockfile maintenance は無効のまま）。
- `pnpm-workspace.yaml` の `minimumReleaseAge` で、公開から 7 日たっていない版は入れない。
- GitHub Actions は SHA で固定する（`actions-security.yml` の pinact と zizmor で確認）。

## デプロイ

本番のデプロイは Cloudflare の Workers Builds（ダッシュボードでこのリポジトリをつなぐ）を想定している。CI からはデプロイしない。
