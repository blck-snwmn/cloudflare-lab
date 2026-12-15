import { request } from "node:http";
import { inject } from "vitest";
import { HANDLED_BY_HEADER } from "../../src/shared/api";

/**
 * `navigate` is what a browser sends when the address bar is used (direct
 * open or reload). `cors` is what `fetch()` from the page sends.
 */
export type FetchMode = "navigate" | "cors";

export interface RoutedResponse {
  status: number;
  contentType: string;
  /** Whether the Worker produced the response (it sets x-handled-by). */
  handledByWorker: boolean;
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
          handledByWorker: res.headers[HANDLED_BY_HEADER] !== undefined,
          body: Buffer.concat(chunks).toString("utf8"),
        });
      });
    });
    req.on("error", reject);
    req.end();
  });
}

export function isIndexHtml(response: RoutedResponse): boolean {
  return response.contentType.startsWith("text/html") && response.body.includes('<div id="root">');
}
