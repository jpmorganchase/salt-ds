import { createHash } from "node:crypto";
import { appendFileSync, mkdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

const events = ["intervention", "escaped-regression"];
const taskKey = (id) =>
  id?.trim() ? createHash("sha256").update(id.trim()).digest("hex") : null;

function append(dir, entry) {
  if (!validRow(entry)) throw new Error("Invalid verification history entry.");
  mkdirSync(dir, { recursive: true });
  const file = path.join(dir, "history.jsonl");
  appendFileSync(file, `${JSON.stringify(entry)}\n`, { mode: 0o600 });
}

// Keep a narrow projection separate from reports containing paths and logs.
export function recordRun(report, dir) {
  const { version, task, startedAt, durationMs, status, checks } = report;
  append(dir, {
    version,
    task: taskKey(task),
    startedAt,
    durationMs,
    status,
    checks: checks
      .filter((check) => check.status !== "skip")
      .map(({ id, status }) => ({ id, status })),
  });
}

function validRow(row) {
  if (row?.version !== 1) return false;
  if (row.task !== null && !/^[a-f0-9]{64}$/.test(row.task)) return false;
  if ("event" in row) return row.task && events.includes(row.event);
  return (
    typeof row.startedAt === "string" &&
    Number.isFinite(Date.parse(row.startedAt)) &&
    Number.isFinite(row.durationMs) &&
    row.durationMs >= 0 &&
    ["pass", "fail"].includes(row.status) &&
    Array.isArray(row.checks) &&
    row.checks.every(
      (check) =>
        typeof check?.id === "string" &&
        check.id.length > 0 &&
        (check.status === "pass" ||
          (row.status === "fail" && check.status === "fail")),
    )
  );
}

function history(dir) {
  let text;
  try {
    text = readFileSync(path.join(dir, "history.jsonl"), "utf8");
  } catch (error) {
    if (error.code === "ENOENT") return [];
    throw error;
  }
  if (!text) return [];
  return text
    .trimEnd()
    .split("\n")
    .map((line, index) => {
      try {
        const row = JSON.parse(line);
        if (validRow(row)) return row;
      } catch {
        // Parser errors can include private text from a damaged record.
      }
      throw new Error(`Invalid verification history.jsonl line ${index + 1}.`);
    });
}

const isAttempt = (row) => row.status === "fail" || row.checks?.length > 0;
const countPassed = (tasks) =>
  [...tasks.values()].filter((status) => status === "pass").length;

function summarize(rows) {
  const runs = rows
    .filter((row) => !row.event)
    .sort((a, b) => Date.parse(a.startedAt) - Date.parse(b.startedAt));
  const first = new Map();
  const byCheck = new Map();
  const durations = [];
  let untaggedRuns = 0;
  for (const run of runs) {
    if (!isAttempt(run)) continue;
    durations.push(run.durationMs);
    const { task } = run;
    if (!task) untaggedRuns++;
    else if (!first.has(task)) first.set(task, run.status);
    for (const { id, status } of run.checks) {
      const check = byCheck.get(id) ?? {
        attempts: 0,
        failures: 0,
        failedTasks: new Map(),
      };
      check.attempts++;
      if (status === "fail") check.failures++;
      // Count a recovery only when the same check later passes on the same task.
      if (task && (status === "fail" || check.failedTasks.has(task))) {
        check.failedTasks.set(task, status);
      }
      byCheck.set(id, check);
    }
  }
  const passed = countPassed(first);
  durations.sort((a, b) => a - b);
  const left = Math.floor((durations.length - 1) / 2);
  const right = Math.floor(durations.length / 2);
  const reported = (event) =>
    new Set(rows.filter((row) => row.event === event).map((row) => row.task))
      .size || null;
  return {
    runs: runs.length,
    noOpRuns: runs.length - durations.length,
    untaggedRuns,
    firstAttempt: {
      tasks: first.size,
      passed,
      passRate: first.size ? passed / first.size : null,
    },
    medianFeedbackMs: durations.length
      ? (durations[left] + durations[right]) / 2
      : null,
    reportedTasks: {
      intervention: reported("intervention"),
      escapedRegression: reported("escaped-regression"),
    },
    failedChecks: [...byCheck]
      .filter(([, check]) => check.failures)
      .sort(([, a], [, b]) => b.failures - a.failures)
      .map(([id, { attempts, failures, failedTasks }]) => ({
        id,
        attempts,
        failures,
        failedTasks: failedTasks.size,
        recoveredTasks: countPassed(failedTasks),
        review:
          failedTasks.size >= 2
            ? "Compare failures across tasks. If the cause repeats, add a regression test or enforce the constraint in the API or CI."
            : undefined,
      })),
  };
}

export function feedback(dir, args) {
  const { values } = parseArgs({
    args,
    options: { task: { type: "string" }, event: { type: "string" } },
  });
  const rows = history(dir);
  if (values.task !== undefined || values.event !== undefined) {
    const task = taskKey(values.task);
    if (!task || !events.includes(values.event)) {
      throw new Error(
        "Supply --task <id> --event intervention|escaped-regression.",
      );
    }
    if (!rows.some((row) => isAttempt(row) && row.task === task)) {
      throw new Error(
        "Run verification with this --task before reporting an event.",
      );
    }
    if (!rows.some((row) => row.task === task && row.event === values.event)) {
      const entry = { version: 1, task, event: values.event };
      append(dir, entry);
      rows.push(entry);
    }
  }
  return summarize(rows);
}

if (
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  const summary = feedback(
    path.resolve(".verification"),
    process.argv.slice(2),
  );
  console.log(JSON.stringify(summary, null, 2));
}
