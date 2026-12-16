import { request } from "node:http";
import { describe, expect, inject, it } from "vitest";

interface Result {
  status: number;
  body: string;
}

// Node's fetch() always sends Sec-Fetch-Mode: cors, so node:http is used to
// send the mode a browser sends.
function get(path: string, mode: string): Promise<Result> {
  return new Promise((resolve, reject) => {
    const req = request(new URL(path, inject("baseUrl")), {
      headers: { "sec-fetch-mode": mode },
    });
    req.on("response", (res) => {
      let body = "";
      res.setEncoding("utf8");
      res.on("data", (chunk: string) => (body += chunk));
      res.on("end", () => resolve({ status: res.statusCode ?? 0, body }));
      res.on("error", reject);
    });
    req.on("error", reject);
    req.end();
  });
}

const indexHtml = '<div id="root"></div>';

// navigate: a page opened from the address bar or reloaded.
// cors: a fetch() from the page.
describe.each(["navigate", "cors"])("Sec-Fetch-Mode: %s", (mode) => {
  it("serves index.html at /", async () => {
    const res = await get("/", mode);
    expect(res.status).toBe(200);
    expect(res.body).toContain(indexHtml);
  });

  it("serves index.html at the client route /items", async () => {
    const res = await get("/items", mode);
    expect(res.status).toBe(200);
    expect(res.body).toContain(indexHtml);
  });

  it("sends /api/hello to the Worker", async () => {
    const res = await get("/api/hello", mode);
    expect(res.status).toBe(200);
    expect(JSON.parse(res.body)).toEqual({ message: "Hello, world!" });
  });

  it("sends an unknown /api path to the Worker", async () => {
    const res = await get("/api/unknown", mode);
    expect(res.status).toBe(404);
    expect(JSON.parse(res.body)).toEqual({ error: "not found" });
  });

  it("serves a file under /api/docs/ from the assets", async () => {
    const res = await get("/api/docs/openapi.json", mode);
    expect(res.status).toBe(200);
    expect(JSON.parse(res.body)).toMatchObject({ openapi: "3.1.0" });
  });

  it("does not send a missing file under /api/docs/ to the Worker", async () => {
    const res = await get("/api/docs/missing.json", mode);
    expect(res.status).toBe(200);
    expect(res.body).toContain(indexHtml);
  });
});
