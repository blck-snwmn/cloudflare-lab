import { cloudflareTest } from "@cloudflare/vitest-plugin";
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
    ],
  },
});
