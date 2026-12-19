import { commands } from "vitest/browser";
import { expect, inject, test } from "vitest";
import type { NavigationResult } from "../vitest.config";

declare module "vitest/browser" {
  interface BrowserCommands {
    navigate: (url: string) => Promise<NavigationResult>;
  }
}

const open = (path: string) => commands.navigate(new URL(path, inject("baseUrl")).href);

test("a path with no file falls back to index.html", async () => {
  const result = await open("/about");

  expect(result.status).toBe(200);
  expect(result.contentType).toContain("text/html");
  expect(result.body).toContain("<h1>spa-api</h1>");
});

test("navigating to /api/hello reaches the Worker", async () => {
  const result = await open("/api/hello");

  expect(result.status).toBe(200);
  expect(result.contentType).toContain("application/json");
  expect(JSON.parse(result.body)).toEqual({ message: "Hello from the Worker" });
});
