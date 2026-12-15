// Build: `vite build --mode assets-first` (runWorkerFirst not set).
// The compatibility date is after 2025-04-01, so the
// assets_navigation_prefers_asset_serving flag is on by default:
// https://developers.cloudflare.com/workers/configuration/compatibility-flags/
import { describe, expect, it } from "vitest";
import { get, isIndexHtml } from "./request";

describe("runWorkerFirst not set", () => {
  describe("navigation requests (Sec-Fetch-Mode: navigate) go to assets", () => {
    it("serves index.html for a client route (direct open and reload)", async () => {
      const res = await get("/items", "navigate");
      expect(res.status).toBe(200);
      expect(isIndexHtml(res)).toBe(true);
      expect(res.handledByWorker).toBe(false);
    });

    it("serves index.html for /api/hello instead of calling the Worker", async () => {
      const res = await get("/api/hello", "navigate");
      expect(res.status).toBe(200);
      expect(isIndexHtml(res)).toBe(true);
      expect(res.handledByWorker).toBe(false);
    });

    it("serves index.html with 200 for an unknown /api path instead of 404", async () => {
      const res = await get("/api/unknown", "navigate");
      expect(res.status).toBe(200);
      expect(isIndexHtml(res)).toBe(true);
      expect(res.handledByWorker).toBe(false);
    });
  });

  describe("other requests (Sec-Fetch-Mode: cors) with no matching asset go to the Worker", () => {
    it("sends /api/hello to the Worker", async () => {
      const res = await get("/api/hello", "cors");
      expect(res.status).toBe(200);
      expect(res.handledByWorker).toBe(true);
      expect(JSON.parse(res.body)).toEqual({ message: "Hello, world!" });
    });

    it("returns 404 from the Worker for an unknown /api path", async () => {
      const res = await get("/api/unknown", "cors");
      expect(res.status).toBe(404);
      expect(res.handledByWorker).toBe(true);
    });

    it("lets the Worker hand a client route back to the SPA fallback", async () => {
      const res = await get("/items", "cors");
      expect(res.status).toBe(200);
      expect(isIndexHtml(res)).toBe(true);
      expect(res.handledByWorker).toBe(true);
    });
  });

  it("serves an existing static file from assets", async () => {
    const res = await get("/api/docs/openapi.json", "cors");
    expect(res.status).toBe(200);
    expect(res.handledByWorker).toBe(false);
  });
});
