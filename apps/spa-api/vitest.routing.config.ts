import { defineConfig } from "vitest/config";

// Asset routing tests: the global setup serves the `vite build` output with
// `vite preview` (local workerd), and the tests send HTTP requests to it.
export default defineConfig({
  test: {
    include: ["test/routing/**/*.test.ts"],
    globalSetup: ["test/routing/global-setup.ts"],
  },
});
