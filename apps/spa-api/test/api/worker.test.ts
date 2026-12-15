import { exports } from "cloudflare:workers";
import { describe, expect, it } from "vitest";
import { HANDLED_BY_HEADER, HANDLED_BY_WORKER, type Item } from "../../src/shared/api";

// The entry Worker's default export. cloudflare.config.ts names the entrypoint
// by path, so its type is not inferred and may be undefined.
const entry = exports.default;

function request(path: string, init?: RequestInit): Promise<Response> {
  if (entry === undefined) {
    throw new Error("the entry Worker has no default export");
  }
  return entry.fetch(new Request(new URL(path, "https://example.com"), init));
}

describe("API (in workerd)", () => {
  it("GET /api/hello greets the world by default", async () => {
    const res = await request("/api/hello");
    expect(res.status).toBe(200);
    expect(res.headers.get(HANDLED_BY_HEADER)).toBe(HANDLED_BY_WORKER);
    expect(await res.json()).toEqual({ message: "Hello, world!" });
  });

  it("GET /api/hello?name= greets that name", async () => {
    const res = await request("/api/hello?name=Snowman");
    expect(await res.json()).toEqual({ message: "Hello, Snowman!" });
  });

  it("GET /api/items lists items", async () => {
    const res = await request("/api/items");
    expect(res.status).toBe(200);
    const body: { items: Item[] } = await res.json();
    expect(body.items.length).toBeGreaterThan(0);
    for (const item of body.items) {
      expect(item).toEqual({ id: expect.any(Number), name: expect.any(String) });
    }
  });

  it("returns a JSON 404 for an unknown /api path", async () => {
    const res = await request("/api/unknown");
    expect(res.status).toBe(404);
    expect(await res.json()).toEqual({ error: "not found" });
  });

  it("returns 405 for a method other than GET", async () => {
    const res = await request("/api/hello", { method: "POST" });
    expect(res.status).toBe(405);
    expect(res.headers.get("allow")).toBe("GET");
  });
});
