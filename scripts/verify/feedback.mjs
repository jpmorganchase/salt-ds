import { spawnSync } from "node:child_process";
import {
  appendFileSync,
  mkdirSync,
  readFileSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { sha256 } from "./integrity.mjs";

const events = ["intervention", "escaped-regression", "review-finding"];
const key = (id) => (id?.trim() ? sha256(id.trim()) : null);
const isHash = (id) => typeof id === "string" && /^[a-f0-9]{64}$/.test(id);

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
    task: key(task),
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
  if (row.task !== null && !isHash(row.task)) return false;
  if ("event" in row) {
    if (!row.task || ("cause" in row && !isHash(row.cause))) return false;
    const fields = Object.keys(row).length;
    if (row.event === "resolved") {
      return (
        fields === 6 &&
        isHash(row.cause) &&
        isHash(row.digest) &&
        typeof row.head === "string" &&
        /^[a-f0-9]{40}$/.test(row.head)
      );
    }
    return (
      events.includes(row.event) &&
      (row.event !== "review-finding" || row.cause) &&
      fields === (row.cause ? 4 : 3)
    );
  }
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

function causeStatus(group) {
  if (!group.open.size) return "resolved";
  return group.tasks.size >= 2 || group.escapes.size
    ? "actionable"
    : "watching";
}

// Replay in append order. Retain prior tasks so a recurrence reopens a resolved cause.
function applyRow({ attempts, seen, causes }, row) {
  const { task, event, cause } = row;
  if (!event) {
    if (task && isAttempt(row)) attempts.add(task);
    return true;
  }
  if (!attempts.has(task)) {
    throw new Error(
      "Run verification with this --task before reporting an event.",
    );
  }
  const group = causes.get(cause);
  if (event === "resolved") {
    if (
      !group ||
      causeStatus(group) !== "actionable" ||
      !group.open.has(task)
    ) {
      throw new Error(
        "Evidence must match an open task for an actionable cause.",
      );
    }
    if (group.resolutions.has(row.digest)) {
      throw new Error("Evidence already used for this cause.");
    }
    group.open.clear();
    group.resolutions.add(row.digest);
    return true;
  }
  const id = `${task}:${event}:${cause}`;
  if (seen.has(id)) return false;
  seen.add(id);
  if (cause) {
    const current = group ?? {
      tasks: new Set(),
      open: new Set(),
      escapes: new Set(),
      resolutions: new Set(),
    };
    current.tasks.add(task);
    current.open.add(task);
    if (event === "escaped-regression") current.escapes.add(task);
    causes.set(cause, current);
  }
  return true;
}

function history(dir, state) {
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
        if (validRow(row)) {
          applyRow(state, row);
          return row;
        }
      } catch {
        // Parser errors can include private text from a damaged record.
      }
      throw new Error(`Invalid verification history.jsonl line ${index + 1}.`);
    });
}

const isAttempt = (row) => row.status === "fail" || row.checks?.length > 0;
const countPassed = (tasks) =>
  [...tasks.values()].filter((status) => status === "pass").length;

function summarize(rows, causes) {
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
    causes: [...causes].map(([cause, group]) => ({
      id: cause.slice(0, 12),
      status: causeStatus(group),
      tasks: group.tasks.size,
      openTasks: group.open.size,
      escapes: group.escapes.size,
      resolutions: group.resolutions.size,
    })),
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

function resolution(cause, { resolve, seal, digest }) {
  // Never supply external decisions. Readiness rechecks the current checkout
  // and exits 1 when the component is verified but external gates are pending.
  const checker = fileURLToPath(new URL("./readiness.mjs", import.meta.url));
  const result = spawnSync(
    process.execPath,
    [checker, "check", resolve, seal, digest],
    { encoding: "utf8" },
  );
  const proof =
    result.status === 1 && result.stdout && JSON.parse(result.stdout);
  if (
    proof?.status !== "component verified" ||
    !proof.pending?.includes("ci")
  ) {
    throw new Error("Could not recheck current component evidence.");
  }
  return {
    version: 1,
    event: "resolved",
    cause,
    task: key(proof.task),
    head: proof.head,
    digest,
  };
}

function observation(args, causes) {
  const string = { type: "string" };
  const { values, tokens } = parseArgs({
    args,
    tokens: true,
    options: {
      task: string,
      event: string,
      cause: string,
      resolve: string,
      seal: string,
      digest: string,
    },
  });
  if (tokens.length !== Object.keys(values).length) {
    throw new Error("Repeated feedback options are not supported.");
  }
  const cause = key(values.cause);
  const { task, event, resolve, seal, digest } = values;
  if (resolve !== undefined || seal !== undefined || digest !== undefined) {
    if (
      task !== undefined ||
      event !== undefined ||
      !cause ||
      !resolve ||
      !seal ||
      !isHash(digest)
    ) {
      throw new Error(
        "Supply --cause <label> --resolve <criteria> --seal <record> --digest <digest>.",
      );
    }
    const group = causes.get(cause);
    if (!group || causeStatus(group) !== "actionable") {
      throw new Error("Resolution requires an actionable cause.");
    }
    return resolution(cause, values);
  }
  const entry = { version: 1, task: key(task), event };
  if (values.cause !== undefined) entry.cause = cause;
  if (!validRow(entry)) {
    throw new Error(
      "Supply --task <id> --event intervention|escaped-regression|review-finding [--cause <label>] (required for review-finding).",
    );
  }
  return entry;
}

export function feedback(dir, args) {
  const state = { attempts: new Set(), seen: new Set(), causes: new Map() };
  if (!args.length) return summarize(history(dir, state), state.causes);

  // Resolution can spend seconds rechecking evidence. A second observation
  // must not be cleared unseen or append a second resolution for the same work.
  mkdirSync(dir, { recursive: true });
  const lock = path.join(dir, "feedback.lock");
  writeFileSync(lock, String(process.pid), { flag: "wx", mode: 0o600 });
  try {
    const rows = history(dir, state);
    const entry = observation(args, state.causes);
    if (applyRow(state, entry)) {
      append(dir, entry);
      rows.push(entry);
    }
    return summarize(rows, state.causes);
  } finally {
    unlinkSync(lock);
  }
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
