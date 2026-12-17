import type { BrowserCommand } from "vitest/node";

// Each command opens a fresh tab in the same Playwright BrowserContext as the
// test runner, so the Worker's page is a real top-level navigation.

export const clickCallButton: BrowserCommand<[url: string], string> = async (ctx, url) => {
  const page = await ctx.context.newPage();
  try {
    await page.goto(url);
    await page.click("#call");
    await page.locator("#result").filter({ hasText: /.+/ }).waitFor({ timeout: 5000 });
    return (await page.locator("#result").textContent()) ?? "";
  } finally {
    await page.close();
  }
};

export const navigate: BrowserCommand<
  [url: string],
  { status: number; contentType: string; body: string }
> = async (ctx, url) => {
  const page = await ctx.context.newPage();
  try {
    const response = await page.goto(url);
    if (!response) throw new Error(`no response for ${url}`);
    return {
      status: response.status(),
      contentType: response.headers()["content-type"] ?? "",
      body: await response.text(),
    };
  } finally {
    await page.close();
  }
};

declare module "vitest/browser" {
  interface BrowserCommands {
    clickCallButton: (url: string) => Promise<string>;
    navigate: (url: string) => Promise<{ status: number; contentType: string; body: string }>;
  }
}
