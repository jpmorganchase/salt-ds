import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import {
  linkSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import path from "node:path";
import { issueReference } from "../componentReport.mjs";
import { git } from "../sourceBaseline.mjs";

// One journal per issue across all worktrees. Never use an unvalidated
// tracker string as a path, or trust a lock local to one working tree.
function journal(task) {
  assert.ok(typeof task === "string" && issueReference(task), "Invalid task");
  const root = git(
    "rev-parse",
    "--path-format=absolute",
    "--git-common-dir",
  ).trim();
  return path.join(root, "salt-tasks", task);
}

export function latest(task) {
  const dir = journal(task);
  const revision = Math.max(
    ...readdirSync(dir)
      .filter((name) => /^\d+\.json$/.test(name))
      .map((name) => Number.parseInt(name, 10)),
  );
  const state = JSON.parse(readFileSync(path.join(dir, `${revision}.json`)));
  assert.equal(state.version, 1);
  assert.equal(state.task, task);
  assert.equal(state.revision, revision);
  return state;
}

// Publish the fully written next revision only if it does not already exist.
// A crash may leave a private temp file, never a partial checkpoint or a lock
// that another process has to break. Racing writers cannot overwrite a winner.
export function checkpoint(state, update) {
  const dir = journal(state.task);
  mkdirSync(dir, { recursive: true, mode: 0o700 });
  const next = {
    ...state,
    ...update,
    revision: state.revision + 1,
    updatedAt: new Date().toISOString(),
  };
  const tmp = path.join(dir, `${randomUUID()}.tmp`);
  writeFileSync(tmp, `${JSON.stringify(next, null, 2)}\n`, {
    flag: "wx",
    mode: 0o600,
    flush: true,
  });
  try {
    linkSync(tmp, path.join(dir, `${next.revision}.json`));
  } catch (error) {
    if (error.code !== "EEXIST") throw error;
    throw new Error("Task already started or revision changed. Read status.");
  } finally {
    unlinkSync(tmp);
  }
  return next;
}
