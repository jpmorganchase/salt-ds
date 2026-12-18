import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { parseArgs } from "node:util";
import { chromium } from "playwright";
import { browserLaunchOptions } from "../test/browser/launch.mjs";
import {
  assertSameCandidate,
  baselineSha,
  candidateState,
  extractPackageSources,
} from "./sourceBaseline.mjs";
import { capture } from "./visualCapture.mjs";
import { pixelDiff } from "./visualDiff.mjs";

const { values } = parseArgs({
  options: { base: { type: "string", default: "HEAD" } },
});
const base = baselineSha(values.base);
const candidate = candidateState();
mkdirSync(".verification/visual", { recursive: true });
const dir = mkdtempSync(".verification/visual/run-");
console.log(`Visual evidence for ${base} vs working tree: ${dir}`);
const source = path.resolve(dir, "source");
mkdirSync(source);
const browser = await chromium.launch(browserLaunchOptions("chromium", false));
try {
  extractPackageSources(source, base);
  const before = await capture(browser, source, path.join(dir, "before"));
  const after = await capture(browser, ".", path.join(dir, "after"));
  const changes = {};
  mkdirSync(path.join(dir, "diff"));
  for (const [name, image] of Object.entries(before)) {
    const { changedPixels, png } = pixelDiff(image, after[name]);
    changes[name] = changedPixels;
    writeFileSync(path.join(dir, "diff", `${name}.png`), png);
    console.log(`${name}: ${changedPixels} changed pixels`);
  }
  assertSameCandidate(candidate);
  const summary = {
    base,
    ...candidate,
    chromium: browser.version(),
    changedPixels: changes,
  };
  writeFileSync(
    path.join(dir, "summary.json"),
    `${JSON.stringify(summary, null, 2)}\n`,
  );
  if (Object.values(changes).some(Boolean)) process.exitCode = 1;
} finally {
  rmSync(source, { recursive: true, force: true });
  await browser.close();
}
