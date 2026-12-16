import { fileURLToPath } from "node:url";
import { preview } from "vite";
import type { TestProject } from "vitest/node";

declare module "vitest" {
  export interface ProvidedContext {
    baseUrl: string;
  }
}

const root = fileURLToPath(new URL("../..", import.meta.url));

export default async function setup(project: TestProject) {
  const server = await preview({ root, logLevel: "warn", preview: { host: "127.0.0.1" } });
  const baseUrl = server.resolvedUrls?.local[0];
  if (baseUrl === undefined) {
    await server.close();
    throw new Error("vite preview did not report a local URL");
  }
  project.provide("baseUrl", baseUrl);

  return async () => {
    await server.close();
  };
}
