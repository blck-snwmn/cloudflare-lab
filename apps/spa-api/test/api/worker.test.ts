import { exports } from "cloudflare:workers";
import { expect, it } from "vitest";

async function get(path: string): Promise<Response> {
  // The type of the default export is not inferred from the entrypoint path
  // in cloudflare.config.ts, so it may be undefined.
  const worker = exports.default;
  if (worker === undefined) {
    throw new Error("the Worker has no default export");
  }
  return worker.fetch(new Request(new URL(path, "https://example.com")));
}

it("GET /api/hello returns a greeting", async () => {
  const res = await get("/api/hello");
  expect(res.status).toBe(200);
  expect(await res.json()).toEqual({ message: "Hello, world!" });
});

it("GET /api/items returns the items", async () => {
  const res = await get("/api/items");
  expect(res.status).toBe(200);
  expect(await res.json()).toEqual({ items: ["Workers", "Static Assets", "run_worker_first"] });
});

it("returns a JSON 404 for an unknown /api path", async () => {
  const res = await get("/api/unknown");
  expect(res.status).toBe(404);
  expect(await res.json()).toEqual({ error: "not found" });
});
