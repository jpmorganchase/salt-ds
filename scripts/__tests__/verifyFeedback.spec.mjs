import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, expect, it } from "vitest";
import { feedback as getFeedback, recordRun } from "../verify/feedback.mjs";

let cwd;
let dir;
beforeEach(() => {
  cwd = mkdtempSync(path.join(tmpdir(), "salt-feedback-"));
  dir = path.join(cwd, ".verification");
});
afterEach(() => rmSync(cwd, { recursive: true, force: true }));

function feedback(...args) {
  return getFeedback(dir, args);
}

function run(task, minute, durationMs, outcomes) {
  recordRun(
    {
      version: 1,
      task,
      startedAt: new Date(minute * 60000).toISOString(),
      durationMs,
      status: Object.values(outcomes).includes("fail") ? "fail" : "pass",
      changedFiles: ["PRIVATE.tsx"],
      checks: Object.entries(outcomes).map(([id, status]) => ({
        id,
        status,
        log: "PRIVATE assertion",
      })),
    },
    dir,
  );
}

it("leaves unobserved metrics unknown on a cold start and omits skipped-only runs", () => {
  expect(feedback()).toMatchObject({
    runs: 0,
    firstAttempt: { tasks: 0, passRate: null },
    reportedTasks: { intervention: null, escapedRegression: null },
    medianFeedbackMs: null,
    failedChecks: [],
  });
  run("DEMO-1", 1, 20, { browser: "skip" });
  run(undefined, 2, 50, { browser: "fail" });
  expect(feedback()).toMatchObject({
    runs: 2,
    noOpRuns: 1,
    untaggedRuns: 1,
    firstAttempt: { tasks: 0, passRate: null },
    medianFeedbackMs: 50,
    failedChecks: [{ id: "browser", failures: 1, failedTasks: 0 }],
  });
});

it("groups by task and start time, distinguishing retries from recurring failures", () => {
  run("DEMO-1", 3, 120, { browser: "pass", lint: "skip" });
  run("DEMO-1", 1, 50, { browser: "fail", lint: "fail" });
  run("DEMO-1", 2, 90, { browser: "fail", lint: "skip" });
  run("DEMO-2", 4, 60, { lint: "pass", browser: "pass" });
  const summary = feedback();
  expect(summary.firstAttempt).toEqual({ tasks: 2, passed: 1, passRate: 0.5 });
  expect(summary.medianFeedbackMs).toBe(75);
  expect(summary.failedChecks).toEqual([
    {
      id: "browser",
      attempts: 4,
      failures: 2,
      failedTasks: 1,
      recoveredTasks: 1,
    },
    { id: "lint", attempts: 2, failures: 1, failedTasks: 1, recoveredTasks: 0 },
  ]);
  run("DEMO-3", 5, 55, { browser: "fail" });
  expect(feedback().failedChecks[0]).toMatchObject({
    failedTasks: 2,
    recoveredTasks: 1,
    review: expect.stringContaining("regression test"),
  });
});

it("counts only explicitly reported tasks and retains no task labels, paths or logs", () => {
  run("PRIVATE-1", 1, 50, { browser: "pass" });
  const observe = (event) => feedback("--task", "PRIVATE-1", "--event", event);
  expect(() =>
    feedback("--task", "unknown", "--event", "intervention"),
  ).toThrow(/Run verification/);
  expect(() => observe("unsupported")).toThrow(/Supply/);
  observe("intervention");
  expect(observe("intervention").reportedTasks).toEqual({
    intervention: 1,
    escapedRegression: null,
  });
  observe("escaped-regression");
  expect(feedback().reportedTasks).toEqual({
    intervention: 1,
    escapedRegression: 1,
  });
  expect(readFileSync(path.join(dir, "history.jsonl"), "utf8")).not.toContain(
    "PRIVATE",
  );
});

it("rejects malformed history instead of reporting partial statistics", () => {
  run("DEMO-1", 1, 50, { lint: "pass" });
  expect(() => run("DEMO-2", 2, -1, { lint: "pass" })).toThrow(/Invalid/);
  expect(feedback().runs).toBe(1);
  writeFileSync(path.join(dir, "history.jsonl"), "{", { flag: "a" });
  expect(() => feedback()).toThrow(/history.jsonl line 2/);
});
