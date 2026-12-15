import { bindings, defineConfig } from "cf/config";

/**
 * Routing variants for the same Worker.
 *
 * - default (production, test, development): the Worker runs first for `/api/*`,
 *   except `/api/docs/*`, which stays with the static assets.
 * - `assets-first`: `runWorkerFirst` is not set, so assets are matched first.
 *   This mode is only built in CI to pin down how routing behaves without the
 *   setting. It is never deployed.
 */
export const WORKER_FIRST_PATTERNS = ["/api/*", "!/api/docs/*"];

export default defineConfig(({ mode }) => ({
  worker: {
    name: "cloudflare-lab-spa-api",
    compatibilityDate: "2026-12-01",
    entrypoint: "src/worker/index.ts",
    observability: {
      enabled: true,
    },
    env: {
      ASSETS: bindings.assets(),
    },
    assets: {
      notFoundHandling: "single-page-application",
      ...(mode === "assets-first" ? {} : { runWorkerFirst: WORKER_FIRST_PATTERNS }),
    },
  },
}));
