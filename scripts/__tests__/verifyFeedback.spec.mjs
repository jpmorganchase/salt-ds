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
    causes: [],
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

it("opens one follow-up for a confirmed cause across distinct tasks, even after recovery", () => {
  const report = (task, event = "review-finding", cause = "PRIVATE-focus") =>
    feedback("--task", task, "--event", event, "--cause", cause);
  run("PRIVATE-1", 1, 50, { browser: "fail" });
  run("PRIVATE-1", 2, 40, { browser: "pass" });
  run("PRIVATE-2", 3, 70, { browser: "fail" });
  expect(feedback().causes).toEqual([]);
  report("PRIVATE-1");
  report("PRIVATE-1");
  const [cause] = report("PRIVATE-1", "intervention").causes;
  expect(cause).toEqual({
    id: expect.stringMatching(/^[a-f0-9]{12}$/),
    status: "watching",
    tasks: 1,
    openTasks: 1,
    escapes: 0,
    resolutions: 0,
  });
  report("PRIVATE-2", "escaped-regression", "PRIVATE-keyboard");
  const summary = report("PRIVATE-2");
  expect(summary.causes).toEqual([
    { ...cause, status: "actionable", tasks: 2, openTasks: 2 },
    { ...cause, id: expect.any(String), status: "actionable", escapes: 1 },
  ]);
  expect(summary.causes[1].id).not.toBe(cause.id);
  expect(summary.failedChecks[0].recoveredTasks).toBe(1);
  const history = readFileSync(path.join(dir, "history.jsonl"), "utf8");
  expect(history.trim().split("\n")).toHaveLength(7);
  expect(history + JSON.stringify(summary)).not.toContain("PRIVATE");
});

it("requires explicit observations, real attempts and complete resolution arguments", () => {
  run("DEMO-1", 1, 50, { browser: "skip" });
  const finding = ["--task", "DEMO-1", "--event", "review-finding"];
  const cause = ["--cause", "focus"];
  expect(() => feedback(...finding, ...cause)).toThrow(/Run verification/);
  run("DEMO-1", 2, 50, { browser: "pass" });
  expect(() => feedback(...finding)).toThrow(/Supply/);
  expect(() => feedback(...finding, "--cause", " ")).toThrow(/Supply/);
  expect(() => feedback(...finding, ...cause, ...cause)).toThrow(/Repeat/);
  expect(() => feedback(...cause)).toThrow(/Supply/);
  expect(() => feedback(...cause, "--resolve", "criteria")).toThrow(/Supply/);
  expect(() => feedback(...finding, ...cause, "--seal", "seal")).toThrow(
    /Supply/,
  );
  expect(() =>
    feedback("--task", "DEMO-1", "--event", "resolved", ...cause),
  ).toThrow(/Supply/);
  expect(feedback(...finding, ...cause).causes[0].status).toBe("watching");
  expect(() =>
    feedback(
      ...cause,
      "--resolve",
      "criteria",
      "--seal",
      "seal",
      "--digest",
      "a".repeat(64),
    ),
  ).toThrow(/actionable/);
});

it.each([
  { event: "review-finding" },
  { event: "intervention", cause: "PRIVATE" },
  { event: "review-finding", cause: "b".repeat(64), notes: "PRIVATE" },
  { event: "escaped-regression", cause: "b".repeat(64), task: "a".repeat(64) },
  { event: "resolved", cause: "b".repeat(64) },
  {
    event: "resolved",
    cause: "b".repeat(64),
    digest: "c".repeat(64),
    head: "d".repeat(40),
  },
])(
  "rejects malformed or unbound event %# without echoing private fields",
  (event) => {
    run("DEMO-1", 1, 50, { lint: "pass" });
    const file = path.join(dir, "history.jsonl");
    const { task } = JSON.parse(readFileSync(file, "utf8"));
    const row = { version: 1, task, ...event };
    writeFileSync(file, JSON.stringify(row), {
      flag: "a",
    });
    expect(() => feedback()).toThrow(
      /^Invalid verification history.jsonl line 2\.$/,
    );
  },
);

it("rejects malformed history instead of reporting partial statistics", () => {
  run("DEMO-1", 1, 50, { lint: "pass" });
  expect(() => run("DEMO-2", 2, -1, { lint: "pass" })).toThrow(/Invalid/);
  expect(feedback().runs).toBe(1);
  writeFileSync(path.join(dir, "history.jsonl"), "{", { flag: "a" });
  expect(() => feedback()).toThrow(/history.jsonl line 2/);
});

it("prevents concurrent observers from resolving the same history snapshot", () => {
  run("DEMO-1", 1, 50, { browser: "pass" });
  const lock = path.join(dir, "feedback.lock");
  writeFileSync(lock, "");
  const note = () =>
    feedback(
      "--task",
      "DEMO-1",
      "--event",
      "review-finding",
      "--cause",
      "focus",
    );
  expect(note).toThrow(/feedback.lock/);
  expect(feedback().causes).toEqual([]);
  rmSync(lock);
  expect(() => feedback("--cause", "bad")).toThrow(/Supply/);
  expect(note().causes).toHaveLength(1);
});
