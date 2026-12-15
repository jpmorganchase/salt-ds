import { existsSync, mkdirSync, mkdtempSync, readFileSync } from "node:fs";
import path from "node:path";
import { traceComponents } from "./browserTrace.mjs";

const [file, testNamePattern, ...extra] = process.argv.slice(2);
if (!file?.endsWith(".browser.test.tsx") || !existsSync(file) || extra.length) {
  throw new Error(
    "Usage: yarn test:components:trace <file.browser.test.tsx> [test name pattern]",
  );
}

// A short directory avoids overflowing the attachment filename limit. Use a
// fresh one per run so a stale trace can never satisfy a missing test.
mkdirSync(".vitest", { recursive: true });
const tracesDir = mkdtempSync(path.resolve(".vitest/t-"));
const { traces, report } = await traceComponents(
  file,
  testNamePattern,
  tracesDir,
);
if (!process.exitCode) {
  const { numPassedTests } = JSON.parse(readFileSync(report, "utf8"));
  if (!numPassedTests) {
    throw new Error(
      "No browser tests ran. Check the file and test name pattern.",
    );
  }
  // Playwright normalizes names, so two different titles can overwrite a trace.
  if (traces.length !== numPassedTests) {
    throw new Error(
      `Expected ${numPassedTests} traces, found ${traces.length} in ${tracesDir}`,
    );
  }
}
if (traces.length) {
  console.log(`Captured ${traces.length} trace(s) in ${tracesDir}`);
  console.log(
    `yarn playwright show-trace "${path.join(tracesDir, traces[0])}"`,
  );
}
