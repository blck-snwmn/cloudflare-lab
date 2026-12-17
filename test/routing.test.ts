import { describe, expect, inject, test } from "vitest";
import { commands } from "vitest/browser";

const base = inject("workerUrl");
const at = (path: string) => new URL(path, base).href;

describe("run_worker_first in a real browser", () => {
  test("/ serves the SPA and the button gets the API message", async () => {
    const root = await commands.navigate(at("/"));
    expect(root.body).toContain("SPA SHELL");
    expect(await commands.clickCallButton(at("/"))).toBe("hello from the worker");
  });

  test("navigating to /about serves the SPA (index.html)", async () => {
    const about = await commands.navigate(at("/about"));
    expect(about.status).toBe(200);
    expect(about.body).toContain("SPA SHELL");
  });

  test("navigating to /api/hello returns JSON from the Worker", async () => {
    const api = await commands.navigate(at("/api/hello"));
    expect(api.contentType).toContain("application/json");
    expect(JSON.parse(api.body)).toEqual({ message: "hello from the worker" });
  });

  test("navigating to an unknown /api path returns the Worker's 404 JSON", async () => {
    const api = await commands.navigate(at("/api/nope"));
    expect(api.status).toBe(404);
    expect(JSON.parse(api.body)).toEqual({ error: "not found" });
  });
});
