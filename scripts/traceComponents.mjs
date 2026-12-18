import { existsSync } from "node:fs";
import { captureTrace } from "./browserTrace.mjs";

const [file, testNamePattern, ...extra] = process.argv.slice(2);
if (!file?.endsWith(".browser.test.tsx") || !existsSync(file) || extra.length) {
  throw new Error(
    "Usage: yarn test:components:trace <file.browser.test.tsx> [test name pattern]",
  );
}

await captureTrace(file, testNamePattern);
