import { createTestServer } from "@cloudflare/test-server";
import type { TestProject } from "vitest/node";

declare module "vitest" {
  export interface ProvidedContext {
    baseUrl: string;
  }
}

// Runs in Node.js. Starts the Build Output that `cf build` wrote to
// .cloudflare/output, including its static assets and asset routing.
export default async function setup(project: TestProject) {
  const server = createTestServer({ workers: [{ projectDir: "./" }] });
  const { url } = await server.listen();
  project.provide("baseUrl", url.href);

  return async () => {
    await server.close();
  };
}
