import { cloudflareTest } from "@cloudflare/vitest-plugin";
import { defineConfig } from "vitest/config";

// API tests run inside workerd with the Worker defined by cloudflare.config.ts.
export default defineConfig({
  plugins: [cloudflareTest({ config: true })],
  test: {
    include: ["test/api/**/*.test.ts"],
  },
});
