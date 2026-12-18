import { defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    name: "spa-api",
    compatibilityDate: "2026-12-01",
    entrypoint: "src/index.ts",
    assets: {
      notFoundHandling: "single-page-application",
      runWorkerFirst: ["/api/*"],
    },
  },
});
