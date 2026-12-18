import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import {
  closeSync,
  mkdirSync,
  mkdtempSync,
  openSync,
  readFileSync,
} from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { issueReference } from "../componentReport.mjs";
import { assertSameCandidate } from "../sourceBaseline.mjs";
import { checkDigest, inventory, sha256 } from "./integrity.mjs";
import { checkRuntime } from "./runtime.mjs";

const tool = (relative) => fileURLToPath(new URL(relative, import.meta.url));
const read = (file) => JSON.parse(readFileSync(file));
const fingerprint = (file) =>
  sha256(JSON.stringify(inventory(path.dirname(file))));

export function replay({ criteria, criteriaFile, head }, dir) {
  const { task, file, target, base, message } = criteria;
  const browser = file.endsWith(".browser.test.tsx");
  const output = path.join(dir, "output");
  const unit = path.join(dir, "unit");
  const args = browser
    ? [
        tool("../checkComponentRegression.mjs"),
        base,
        file,
        `^${RegExp.escape(target)}$`,
        message,
        task,
      ]
    : [tool("./unitReplay.mjs"), criteriaFile, unit];
  const fd = openSync(path.join(dir, "run.log"), "wx");
  try {
    // Use the replay's existing local output file protocol. Never run a
    // command from the issue, or pass results to a surrounding CI job.
    const run = spawnSync(process.execPath, args, {
      env: {
        ...process.env,
        ...(criteria.environment && {
          TEST_BROWSER: criteria.environment.browser,
        }),
        CI: "false",
        YARN_ENABLE_NETWORK: "0",
        GITHUB_OUTPUT: output,
      },
      stdio: ["ignore", fd, fd],
    });
    if (run.error) throw run.error;
    assert.equal(run.status, 0, "Replay failed. Inspect run.log.");
  } finally {
    closeSync(fd);
  }
  let result = unit;
  if (browser) {
    const value = readFileSync(output, "utf8").trim();
    assert.match(value, /^evidence=\.vitest[/\\]r-[\w-]+$/);
    result = path.resolve(value.slice("evidence=".length));
  }
  const summary = path.join(result, "summary.json");
  const data = read(summary);
  if (criteria.environment) checkRuntime(data, criteria.environment, "Replay");
  if (browser) assert.equal(data.issue, issueReference(task));
  else assert.equal(data.task, task);
  assert.equal(data.base, base);
  assert.equal(data.head, head);
  assert.equal(data.dirty, false);
  assert.equal(data.file, file);
  assert.equal(data.before.name, target);
  assert.equal(data.after.name, target);
  assert.equal(data.before.status, "failed");
  assert.equal(data.after.status, "passed");
  assertSameCandidate({ head, dirty: false });
  return { summary, digest: fingerprint(summary) };
}

export function validate(state) {
  checkDigest(state.criteriaDigest, readFileSync(state.criteriaFile));
  if (!state.replay) return;
  assertSameCandidate({ head: state.head, dirty: false });
  assert.equal(
    fingerprint(state.replay.summary),
    state.replay.digest,
    "Changed replay",
  );
  if (!state.seal) return;
  // Only a trusted operator can supply a retained receipt. Never forward
  // optional decision files or accept a writer's declared readiness.
  const { record, digest } = state.seal;
  const result = spawnSync(
    process.execPath,
    [tool("./readiness.mjs"), "check", state.criteriaFile, record, digest],
    { encoding: "utf8" },
  );
  if (result.error) throw result.error;
  assert.ok(
    result.status === 1 && result.stdout,
    result.stderr || "Readiness check failed",
  );
  const decision = JSON.parse(result.stdout);
  assert.equal(decision.status, "component verified");
  assert.equal(
    path.resolve(read(record).summaryFile),
    state.replay.summary,
    "Different replay",
  );
  return decision.pending;
}

export function logDirectory() {
  mkdirSync(".verification", { recursive: true });
  return mkdtempSync(path.resolve(".verification/task-"));
}
