import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { assertSameCandidate, candidateState, git } from "./sourceBaseline.mjs";
import { checkpoint, latest } from "./verify/checkpoints.mjs";
import { validateCriteria } from "./verify/criteria.mjs";
import { browserCheck } from "./verify/doctor.mjs";
import { checkDigest, sha256 } from "./verify/integrity.mjs";
import { checkInstalledReact } from "./verify/runtime.mjs";
import { logDirectory, replay, validate } from "./verify/taskReplay.mjs";

const limit = 3;
const nonempty = (s) => typeof s === "string" && s.trim().length > 0;
const cwd = process.cwd();

function start(input, previous) {
  const criteriaFile = path.resolve(input);
  const bytes = readFileSync(criteriaFile);
  const criteria = JSON.parse(bytes);
  validateCriteria(criteria);
  const { task, base, questions } = criteria;
  if (previous) {
    assert.equal(task, previous.task);
    assert.equal(base, previous.criteria.base, "Base changed");
    assert.notEqual(
      sha256(bytes),
      previous.criteriaDigest,
      "Criteria unchanged",
    );
  }
  const { head } = candidateState();
  assert.equal(git("merge-base", head, base).trim(), base, "Unrelated base");
  return checkpoint(
    { task, revision: previous?.revision ?? 0 },
    {
      version: 1,
      criteriaFile,
      criteriaDigest: sha256(bytes),
      criteria,
      worktree: cwd,
      phase: questions.length ? "awaiting human" : "reproducing",
      head,
      attempts: previous?.attempts ?? [],
      retries: previous?.retries ?? [],
    },
  );
}

async function run(state) {
  checkDigest(state.criteriaDigest, readFileSync(state.criteriaFile));
  const { head, dirty } = candidateState();
  const { base } = state.criteria;
  assert.ok(!dirty && head !== base, "Commit a clean candidate first");
  assert.equal(
    git("merge-base", head, base).trim(),
    base,
    "Unrelated candidate",
  );
  const attempts = [...state.attempts];
  const retries = [...state.retries];
  if (attempts.includes(head)) {
    assert.equal(head, attempts.at(-1), "Cannot return to an older candidate");
    // A tool failure or lost receipt can require another replay of the same
    // patch. Bound retries independently so a restart cannot buy more repairs.
    assert.ok(!retries.includes(head), "Replay retry exhausted");
    retries.push(head);
  } else {
    assert.ok(attempts.length < limit, "Repair budget exhausted");
    attempts.push(head);
  }
  // A missing browser or React version costs no candidate attempt.
  const { environment } = state.criteria;
  if (environment) {
    checkInstalledReact(environment);
    const check = await browserCheck(environment.browser);
    assert.equal(check.status, "pass", `${check.message}. ${check.remedy}`);
    assertSameCandidate({ head, dirty });
  }
  // Reserve this attempt before starting the replay. A pause or cancellation
  // during execution wins over a late result via the same revision check.
  const dir = logDirectory();
  const active = checkpoint(state, {
    phase: "running",
    attempts,
    retries,
    head,
    dir,
    replay: null,
    seal: null,
    error: null,
  });
  let result;
  try {
    result = replay(active, dir);
    checkDigest(active.criteriaDigest, readFileSync(active.criteriaFile));
  } catch (error) {
    process.exitCode = 1;
    return checkpoint(active, {
      phase: attempts.length === limit ? "blocked" : "repairing",
      error: error.message,
    });
  }
  return checkpoint(active, { phase: "replayed", replay: result });
}

function command(argv) {
  const [action, key, revision, ...args] = argv;
  const lengths = new Map([
    ["start", 2],
    ["refresh", 3],
    ["status", 2],
    ["pause", 4],
    ["resume", 3],
    ["run", 3],
    ["attach", 5],
    ["cancel", 4],
  ]);
  assert.ok(
    lengths.get(action) === argv.length,
    "Usage: task.mjs start <criteria.json> | status <task> | pause|cancel <task> <revision> <reason> | resume|refresh|run <task> <revision> | attach <task> <revision> <record> <digest>",
  );
  assert.equal(
    git("rev-parse", "--show-prefix").trim(),
    "",
    "Run in the repository root",
  );
  if (action === "start") return start(key);
  const state = latest(key);
  if (action === "status") return state;
  assert.equal(
    revision,
    String(state.revision),
    "Stale revision. Read status.",
  );
  assert.notEqual(state.phase, "cancelled", "Task cancelled");
  if (action === "cancel") {
    assert.ok(nonempty(args[0]));
    return checkpoint(state, { phase: "cancelled", note: args[0] });
  }
  if (action === "refresh") {
    assert.equal(state.worktree, cwd, "Refresh from the original worktree");
    assert.ok(
      ["paused", "awaiting human"].includes(state.phase),
      "Pause before changing criteria",
    );
    return start(state.criteriaFile, state);
  }
  if (action === "resume") {
    assert.equal(state.phase, "paused", "Pause before resuming");
    const current = candidateState();
    assert.equal(
      current.head,
      state.pausedAt.head,
      "Resume on the paused commit",
    );
    if (state.worktree !== cwd)
      assert.ok(
        !state.pausedAt.dirty && !current.dirty,
        "Uncommitted work belongs to the original worktree",
      );
    checkDigest(state.criteriaDigest, readFileSync(state.criteriaFile));
    // Browser reports contain checkout-specific absolute paths.
    const moved = state.worktree !== cwd && state.replay;
    return checkpoint(state, {
      ...(moved ? { replay: null, seal: null } : {}),
      phase: moved ? "interrupted" : state.resumePhase,
      worktree: cwd,
      pausedAt: null,
      resumePhase: null,
    });
  }
  assert.equal(state.worktree, cwd, "Resume in this worktree first");
  assert.notEqual(state.phase, "paused", "Task paused");
  if (action === "pause") {
    assert.ok(nonempty(args[0]));
    return checkpoint(state, {
      phase: "paused",
      note: args[0],
      pausedAt: candidateState(),
      resumePhase: state.phase === "running" ? "interrupted" : state.phase,
    });
  }
  assert.ok(
    !["running", "blocked", "awaiting human"].includes(state.phase),
    "Task cannot advance",
  );
  if (action === "run") return run(state);
  assert.equal(state.phase, "replayed");
  assert.ok(
    state.criteria.file.endsWith(".browser.test.tsx"),
    "A component receipt requires a browser replay",
  );
  const seal = { record: path.resolve(args[0]), digest: args[1] };
  validate({ ...state, seal });
  return checkpoint(state, { phase: "component verified", seal });
}

function describe(state) {
  const { phase, task, revision } = state;
  const result = { ...state, remaining: limit - state.attempts.length };
  if (state.criteria.journey === "table-variants") {
    result.journeyPlan = ["node", "test/journeys/toggle.mjs", "plan"];
  }
  const invoke = (command, ...rest) => [
    "node",
    "scripts/task.mjs",
    command,
    task,
    String(revision),
    ...rest,
  ];
  if (
    ["paused", "cancelled", "blocked", "running", "awaiting human"].includes(
      phase,
    )
  ) {
    if (phase === "paused") result.next = invoke("resume");
    if (phase === "running")
      result.recovery = invoke("pause", "Interrupted replay");
    return result;
  }
  try {
    const pending = validate(state);
    if (pending) result.pending = pending;
  } catch (error) {
    result.phase = "stale";
    result.error = error.message;
    process.exitCode = 1;
    return result;
  }
  if (phase === "replayed") {
    result.next = state.criteria.environment
      ? ["node", "scripts/verify.mjs", "--criteria", state.criteriaFile]
      : [
          "node",
          "scripts/verify.mjs",
          "--base",
          state.criteria.base,
          "--task",
          task,
        ];
    if (!state.criteria.file.endsWith(".browser.test.tsx"))
      result.next.push("--unit");
  } else if (phase !== "component verified") {
    const { head, dirty } = candidateState();
    result.needsCommit =
      dirty || head === state.criteria.base || state.retries.includes(head);
    if (!result.needsCommit) result.next = invoke("run");
  }
  return result;
}

try {
  console.log(
    JSON.stringify(describe(await command(process.argv.slice(2))), null, 2),
  );
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
