import { playwright } from "@vitest/browser-playwright";
import { defineConfig } from "vitest/config";
import type { BrowserCommand } from "vitest/node";

export interface NavigationResult {
  status: number;
  contentType: string;
  body: string;
}

// Tests in browser mode run inside an iframe, so they cannot navigate the
// top-level page themselves. This command opens a new tab and navigates it,
// which makes Chromium send a real navigation request (Sec-Fetch-Mode: navigate).
// That header is what decides whether assets or the Worker answer a request.
const navigate: BrowserCommand<[url: string]> = async (ctx, url): Promise<NavigationResult> => {
  const page = await ctx.context.newPage();
  try {
    const response = await page.goto(url);
    if (!response) {
      throw new Error(`No response for ${url}`);
    }
    return {
      status: response.status(),
      contentType: response.headers()["content-type"] ?? "",
      body: await response.text(),
    };
  } finally {
    await page.close();
  }
};

export default defineConfig({
  test: {
    globalSetup: ["./test/global-setup.ts"],
    browser: {
      enabled: true,
      headless: true,
      provider: playwright(),
      instances: [{ browser: "chromium" }],
      commands: { navigate },
    },
  },
});
