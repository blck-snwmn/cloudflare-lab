import { defineConfig } from "vitest/config";

// Asset routing tests run against `vite preview` (local workerd) over HTTP.
// Each project needs the build output of its own variant, so the package
// scripts build a variant and then run only that project:
//
//   vite build                     && vitest run --project worker-first
//   vite build --mode assets-first && vitest run --project assets-first
//
// The global setup refuses to run against the other variant's output.
export default defineConfig({
  test: {
    projects: [
      {
        test: {
          name: "worker-first",
          include: ["test/routing/worker-first.test.ts"],
          globalSetup: ["test/routing/global-setup.ts"],
        },
      },
      {
        test: {
          name: "assets-first",
          include: ["test/routing/assets-first.test.ts"],
          globalSetup: ["test/routing/global-setup.ts"],
        },
      },
    ],
  },
});
