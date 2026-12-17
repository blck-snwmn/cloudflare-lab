import type { TestProject } from "vitest/node";
import { createTestHarness } from "wrangler";

declare module "vitest" {
  export interface ProvidedContext {
    workerUrl: string;
  }
}

// Starts the Worker (assets included) on a local port with the wrangler
// test harness and hands the URL to the browser tests.
export default async function setup(project: TestProject) {
  const configPath = process.env.WRANGLER_CONFIG ?? "./wrangler.jsonc";
  console.log(`[global-setup] using ${configPath}`);
  const server = createTestHarness({ workers: [{ configPath }] });
  const { url } = await server.listen();
  console.log(`[global-setup] worker listening at ${url.href}`);
  project.provide("workerUrl", url.href);
  return async () => {
    await server.close();
  };
}
