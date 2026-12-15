// Build: `vite build` (runWorkerFirst: ["/api/*", "!/api/docs/*"]).
import { describe, expect, it } from "vitest";
import { type FetchMode, get, isIndexHtml } from "./request";

const modes: FetchMode[] = ["navigate", "cors"];

describe("runWorkerFirst: ['/api/*', '!/api/docs/*']", () => {
  describe.each(modes)("Sec-Fetch-Mode: %s", (mode) => {
    it("serves index.html at /", async () => {
      const res = await get("/", mode);
      expect(res.status).toBe(200);
      expect(isIndexHtml(res)).toBe(true);
      expect(res.handledByWorker).toBe(false);
    });

    it("serves index.html for a client route (direct open and reload)", async () => {
      const res = await get("/items", mode);
      expect(res.status).toBe(200);
      expect(isIndexHtml(res)).toBe(true);
      // Paths outside the patterns never reach the Worker: with a pattern list,
      // the SPA fallback answers them, whatever Sec-Fetch-Mode is.
      expect(res.handledByWorker).toBe(false);
    });

    it("sends /api/hello to the Worker", async () => {
      const res = await get("/api/hello", mode);
      expect(res.status).toBe(200);
      expect(res.handledByWorker).toBe(true);
      expect(JSON.parse(res.body)).toEqual({ message: "Hello, world!" });
    });

    it("returns 404 from the Worker for an unknown /api path, not index.html", async () => {
      const res = await get("/api/unknown", mode);
      expect(res.status).toBe(404);
      expect(res.handledByWorker).toBe(true);
      expect(JSON.parse(res.body)).toEqual({ error: "not found" });
    });

    it("serves a static file under the excluded /api/docs/* from assets", async () => {
      const res = await get("/api/docs/openapi.json", mode);
      expect(res.status).toBe(200);
      expect(res.handledByWorker).toBe(false);
      expect(JSON.parse(res.body)).toMatchObject({ openapi: "3.1.0" });
    });

    it("falls back to index.html for a missing file under /api/docs/*, without the Worker", async () => {
      const res = await get("/api/docs/missing.json", mode);
      expect(res.status).toBe(200);
      expect(isIndexHtml(res)).toBe(true);
      expect(res.handledByWorker).toBe(false);
    });
  });
});
