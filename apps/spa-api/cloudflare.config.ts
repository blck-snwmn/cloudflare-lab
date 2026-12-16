import { defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    name: "cloudflare-lab-spa-api",
    compatibilityDate: "2026-12-16",
    entrypoint: "src/worker/index.ts",
    assets: {
      notFoundHandling: "single-page-application",
      runWorkerFirst: ["/api/*", "!/api/docs/*"],
    },
  },
});
