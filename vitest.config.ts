import { playwright } from "@vitest/browser-playwright";
import { defineConfig } from "vitest/config";
import { clickCallButton, navigate } from "./test/commands.ts";

export default defineConfig({
  test: {
    include: ["test/**/*.test.ts"],
    globalSetup: ["./test/global-setup.ts"],
    browser: {
      enabled: true,
      headless: true,
      provider: playwright(),
      instances: [{ browser: "chromium" }],
      commands: { clickCallButton, navigate },
    },
  },
});
