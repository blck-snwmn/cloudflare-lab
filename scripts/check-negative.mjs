// Reads the JSON report of the negative-control run (no run_worker_first)
// and checks that exactly the /api navigation tests failed.
import { readFileSync } from "node:fs";

const report = JSON.parse(readFileSync("negative-result.json", "utf8"));
const results = report.testResults.flatMap((file) => file.assertionResults);
for (const r of results) {
  console.log(`${r.status.padEnd(7)} ${r.title}`);
  for (const m of r.failureMessages ?? []) console.log(`        ${m.split("\n")[0]}`);
}

const expectedFailures = new Set([
  "navigating to /api/hello returns JSON from the Worker",
  "navigating to an unknown /api path returns the Worker's 404 JSON",
]);
const failed = new Set(results.filter((r) => r.status === "failed").map((r) => r.title));
const passed = new Set(results.filter((r) => r.status === "passed").map((r) => r.title));

const ok =
  results.length === 4 &&
  [...expectedFailures].every((t) => failed.has(t)) &&
  failed.size === expectedFailures.size &&
  passed.size === results.length - failed.size;

if (!ok) {
  console.error("Negative control did not fail the way it should.");
  process.exit(1);
}
console.log("Negative control failed as expected: without run_worker_first, /api navigations get index.html.");
