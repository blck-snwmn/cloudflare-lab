import { request } from "node:http";
import { inject } from "vitest";

/**
 * `navigate` is what a browser sends when the address bar is used (direct
 * open or reload). `cors` is what `fetch()` from the page sends.
 */
export type FetchMode = "navigate" | "cors";

export interface RoutedResponse {
  status: number;
  contentType: string;
  body: string;
}

/**
 * Sends a GET with exactly the Sec-Fetch-Mode given. Node's `fetch()` sets
 * Sec-Fetch-Mode to `cors` itself and ignores a value passed in `headers`, so
 * this uses `node:http`, which sends headers as they are.
 */
export function get(path: string, mode: FetchMode): Promise<RoutedResponse> {
  const url = new URL(path, inject("baseUrl"));
  return new Promise((resolve, reject) => {
    const req = request(url, { method: "GET", headers: { "sec-fetch-mode": mode } }, (res) => {
      const chunks: Buffer[] = [];
      res.on("data", (chunk: Buffer) => chunks.push(chunk));
      res.on("error", reject);
      res.on("end", () => {
        resolve({
          status: res.statusCode ?? 0,
          contentType: res.headers["content-type"] ?? "",
          body: Buffer.concat(chunks).toString("utf8"),
        });
      });
    });
    req.on("error", reject);
    req.end();
  });
}

/** The SPA shell, served by the asset layer. The Worker never returns HTML. */
export function isIndexHtml(response: RoutedResponse): boolean {
  return response.contentType.startsWith("text/html") && response.body.includes('<div id="root">');
}
