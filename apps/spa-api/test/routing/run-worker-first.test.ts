// cloudflare.config.ts: runWorkerFirst: ["/api/*", "!/api/docs/*"]
// The Worker answers with JSON only, and the asset layer serves index.html
// (SPA fallback) or files from public/, so the body shows which one answered.
import { describe, expect, it } from "vitest";
import { type FetchMode, get, isIndexHtml } from "./request";

const modes: FetchMode[] = ["navigate", "cors"];

describe.each(modes)("Sec-Fetch-Mode: %s", (mode) => {
  it("serves index.html at /", async () => {
    const res = await get("/", mode);
    expect(res.status).toBe(200);
    expect(isIndexHtml(res)).toBe(true);
  });

  it("serves index.html for a client route (direct open and reload)", async () => {
    const res = await get("/items", mode);
    expect(res.status).toBe(200);
    expect(isIndexHtml(res)).toBe(true);
  });

  it("sends /api/hello to the Worker", async () => {
    const res = await get("/api/hello", mode);
    expect(res.status).toBe(200);
    expect(res.contentType).toBe("application/json");
    expect(JSON.parse(res.body)).toEqual({ message: "Hello, world!" });
  });

  it("returns the Worker's 404 for an unknown /api path, not index.html", async () => {
    const res = await get("/api/unknown", mode);
    expect(res.status).toBe(404);
    expect(JSON.parse(res.body)).toEqual({ error: "not found" });
  });

  it("serves a file under the excluded /api/docs/* from assets", async () => {
    const res = await get("/api/docs/openapi.json", mode);
    expect(res.status).toBe(200);
    expect(JSON.parse(res.body)).toMatchObject({ openapi: "3.1.0" });
  });

  it("serves index.html, not the Worker's 404, for a missing file under /api/docs/*", async () => {
    const res = await get("/api/docs/missing.json", mode);
    expect(res.status).toBe(200);
    expect(isIndexHtml(res)).toBe(true);
  });
});
