import { chromium, type Browser } from "playwright";
import { afterAll, beforeAll, expect, inject, it } from "vitest";

let browser: Browser;

beforeAll(async () => {
  browser = await chromium.launch();
});

afterAll(async () => {
  await browser.close();
});

// Opens the built app in Chromium, so a React or Vite update that breaks
// rendering fails here even when the build and the type check pass.
it.each([
  ["/", { message: "Hello, world!" }],
  ["/items", { items: ["Workers", "Static Assets", "run_worker_first"] }],
])("renders %s with the API response", async (path, expected) => {
  const page = await browser.newPage();
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(error.message));

  await page.goto(new URL(path, inject("baseUrl")).href);
  const body = await page.locator("pre").filter({ hasNotText: "Loading..." }).textContent();

  expect(JSON.parse(body ?? "")).toEqual(expected);
  expect(errors).toEqual([]);
  await page.close();
});
