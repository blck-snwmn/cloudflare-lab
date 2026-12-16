import { preview } from "vite";
import type { TestProject } from "vitest/node";

declare module "vitest" {
  export interface ProvidedContext {
    baseUrl: string;
  }
}

// Serves the `vite build` output in local workerd, with the same asset
// routing as a deploy.
export default async function setup(project: TestProject) {
  const server = await preview();
  const baseUrl = server.resolvedUrls?.local[0];
  if (baseUrl === undefined) {
    await server.close();
    throw new Error("vite preview reported no local URL");
  }
  project.provide("baseUrl", baseUrl);
  return () => server.close();
}
