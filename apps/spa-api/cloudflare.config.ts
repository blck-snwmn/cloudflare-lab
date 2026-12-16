import { defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    name: "cloudflare-lab-spa-api",
    compatibilityDate: "2026-12-01",
    entrypoint: "src/worker/index.ts",
    observability: {
      enabled: true,
    },
    assets: {
      notFoundHandling: "single-page-application",
      // The Worker runs first for the API. /api/docs/* stays with the static
      // assets, so the OpenAPI file in public/api/docs is served as is.
      runWorkerFirst: ["/api/*", "!/api/docs/*"],
    },
  },
});
