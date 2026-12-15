import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { preview } from "vite";
import type { TestProject } from "vitest/node";
import { WORKER_FIRST_PATTERNS } from "../../cloudflare.config";

declare module "vitest" {
  export interface ProvidedContext {
    baseUrl: string;
  }
}

const root = fileURLToPath(new URL("../..", import.meta.url));
const workerConfigPath = `${root}.cloudflare/output/v1/workers/default/worker.config.json`;

interface BuiltWorkerConfig {
  assets?: { runWorkerFirst?: unknown };
}

async function readRunWorkerFirst(): Promise<unknown> {
  const raw = await readFile(workerConfigPath, "utf8");
  const config: BuiltWorkerConfig = JSON.parse(raw);
  return config.assets?.runWorkerFirst;
}

export default async function setup(project: TestProject) {
  const variant = project.name;
  const runWorkerFirst = await readRunWorkerFirst();
  const expected = variant === "worker-first" ? WORKER_FIRST_PATTERNS : undefined;
  if (JSON.stringify(runWorkerFirst) !== JSON.stringify(expected)) {
    throw new Error(
      `Build output has runWorkerFirst=${JSON.stringify(runWorkerFirst)}, ` +
        `but the "${variant}" tests need ${JSON.stringify(expected)}. ` +
        `Build the matching variant first (see vitest.routing.config.ts).`,
    );
  }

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
