import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import {
  appendFileSync,
  cpSync,
  globSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import path from "node:path";
import { isCI } from "ci-info";
import { version } from "react";
import { componentTestFiles } from "../test/browser/componentTests.mjs";
import { checkOutcome, traceComponents } from "./browserTrace.mjs";
import { issueReference } from "./componentReport.mjs";

function git(...args) {
  // A partial clone must not contact a remote to fill a missing baseline.
  return execFileSync("git", args, {
    encoding: "utf8",
    env: { ...process.env, GIT_NO_LAZY_FETCH: "1" },
  }).trim();
}

// Keep tests, stories, browser setup and dependencies constant. Only package
// sources come from the baseline. Relative imports must see the old code too.
function baseline(root, sha) {
  const archive = path.join(root, "source.tar");
  git(
    "archive",
    "--format=tar",
    "--output",
    archive,
    sha,
    "packages/*/src/*",
    ":(exclude)packages/*/src/__tests__/*",
  );
  execFileSync("tar", ["-xf", archive, "-C", root]);
  for (const entry of globSync([
    "package.json",
    "tsconfig*.json",
    "vitest.browser.config.mts",
    ".storybook",
    "test/browser",
    "packages/*/package.json",
    "packages/*/stories",
    "packages/*/src/__tests__/__e2e__",
  ])) {
    cpSync(entry, path.join(root, entry), { recursive: true });
  }
}

const [base, input, pattern, message, issue, ...extra] = process.argv.slice(2);
const file = path
  .relative(process.cwd(), input ?? "")
  .split(path.sep)
  .join("/");
if (
  !base ||
  !componentTestFiles().includes(file) ||
  !pattern?.trim() ||
  !message?.trim() ||
  extra.length
) {
  throw new Error(
    "Usage: yarn test:components:regression <base> <file.browser.test.tsx> <test pattern> <expected assertion text> [Jira key or Salt issue number]",
  );
}
assert.ok(
  !isCI,
  "Use CI=false for source comparisons. CI normally tests built packages.",
);
const reference = issueReference(issue);
const sha = git(
  "rev-parse",
  "--verify",
  "--end-of-options",
  `${base}^{commit}`,
);
const testHash = (testFile) =>
  createHash("sha256").update(readFileSync(testFile)).digest("hex");
const hash = testHash(file);
mkdirSync(".vitest", { recursive: true });
const dir = mkdtempSync(path.resolve(".vitest/r-"));
console.log("Regression evidence:", dir);
// Expose only this run, including partial traces when a comparison fails.
if (process.env.GITHUB_OUTPUT) {
  appendFileSync(
    process.env.GITHUB_OUTPUT,
    `evidence=${path.relative(process.cwd(), dir)}\n`,
  );
}
const root = path.join(dir, "source");
mkdirSync(root);
let before;
try {
  baseline(root, sha);
  assert.equal(testHash(path.join(root, file)), hash, "Baseline test changed");
  console.log(`Expecting assertion failure on ${sha.slice(0, 10)}`);
  const run = await traceComponents(
    file,
    pattern,
    path.join(dir, "before"),
    root,
  );
  before = checkOutcome(run, file, process.exitCode, message);
} finally {
  rmSync(root, { recursive: true, force: true });
}

// Only the requested assertion failure can clear Vitest's nonzero status.
process.exitCode = 0;
console.log("Matched the baseline assertion. Replaying the current source.");
assert.equal(testHash(file), hash, "Test changed between runs");
const run = await traceComponents(file, pattern, path.join(dir, "after"));
const after = checkOutcome(run, file, process.exitCode);
assert.equal(after.name, before.name, "Different tests ran");
assert.equal(testHash(file), hash, "Test changed during replay");
const summary = {
  issue: reference,
  base: sha,
  head: git("rev-parse", "HEAD"),
  dirty: Boolean(git("status", "--porcelain")),
  react: version,
  browser: process.env.TEST_BROWSER ?? "chromium",
  file,
  testSha256: hash,
  pattern,
  message,
  before,
  after,
};
const output = path.join(dir, "summary.json");
writeFileSync(output, `${JSON.stringify(summary, null, 2)}\n`);
console.log("Reproduced and fixed:", after.name, output);
