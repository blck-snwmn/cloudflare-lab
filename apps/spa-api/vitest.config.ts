import { cloudflare } from "@cloudflare/vite-plugin";
import { cloudflareTest } from "@cloudflare/vitest-plugin";
import { playwright } from "@vitest/browser-playwright";
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    projects: [
      {
        plugins: [cloudflareTest({ config: true })],
        test: { name: "api", include: ["test/api/**/*.test.ts"] },
      },
      {
        test: {
          name: "routing",
          include: ["test/routing/**/*.test.ts"],
          globalSetup: ["test/routing/global-setup.ts"],
        },
      },
      {
        plugins: [cloudflare()],
        test: {
          name: "browser",
          include: ["test/browser/**/*.test.ts"],
          browser: {
            enabled: true,
            provider: playwright(),
            instances: [{ browser: "chromium" }],
          },
        },
      },
    ],
  },
});
