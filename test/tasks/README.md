# Resume a Salt repair locally

Use Node.js 24 or later in the root of a Salt checkout with installed dependencies, local Git history and Chromium. `node scripts/verify/doctor.mjs` checks the environment. The runner works offline. It uses the same JSON and command line with a person, Copilot, Claude Code or another agent. It never contacts a tracker or starts a model.

## Try a handoff without editing the product

This [example](./toggle-button-group.json) compares a historical commit with the fix already on this branch. Use two separate sessions on the same machine with the same checkout. The first session can run in Copilot and the second in Claude Code, or vice versa. Each session needs terminal access. Use a fresh task key when repeating the exercise.

**First session**

```sh
node scripts/task.mjs start test/tasks/toggle-button-group.json
node scripts/task.mjs pause DEMO-902 1 "Check the committed fix. Tab should land on Zero after activation without focus."
```

**Second session**

Give the second agent just the task key and the status command. It should recover the note, test, expected failure and next command. Each mutation needs the current revision. Use the numbers below only on the first run.

```sh
node scripts/task.mjs status DEMO-902
node scripts/task.mjs resume DEMO-902 2
node scripts/task.mjs run DEMO-902 3
```

Check for `replayed` and inspect `replay.summary`. The old code leaves One as the tab stop. The same test on the new code selects Zero without moving focus, then Tab lands on Zero. Inspect the before and after ZIPs with `yarn playwright show-trace <trace.zip>`. A duplicate start and any command using the old revision must fail. Record client versions, interventions and whether the second session recovered without the first transcript.

## Run a new assignment

1. Use [the readiness criteria](../readiness.md) in a private file such as `.verification/criteria.json`. Use a local key, Jira key or numeric Salt issue number as a string. A maintainer owns the expected behaviour and unresolved questions. The assignment file must stay available to both sessions.
2. Run `node scripts/task.mjs start <criteria.json>`. Reproduce the failure, implement the fix and commit it. Run `node scripts/task.mjs status <key>` between sessions. The JSON includes the current revision, worktree, attempts, remaining candidate budget and, when applicable, the next command as arguments.
3. Run `node scripts/task.mjs run <key> <revision>` on a clean candidate. It reserves an attempt before running the fixed replay command. Browser cases use the exact Vitest title, including suite names separated by `>`. For a package unit case use a `.spec.ts` file under `src/__tests__` with a passing control in the same file. All its tests must run on both revisions. The runner keeps logs in the printed directory and returns nonzero on failure.
4. After a replay, run the printed verification command. For a component, a trusted operator [seals the local gate and replay](../readiness.md#seal-and-check) with the original criteria path. Attach that receipt using `node scripts/task.mjs attach <key> <revision> <record> <retained-digest>`. Status rechecks the evidence. Unit replays remain scoped evidence. The runner cannot accept a change, approve checks, push, open a PR or release.

## Recover or stop

- `pause <key> <revision> "<note>"` records the handoff. `resume <key> <revision>` requires the same commit. A linked worktree can take over a clean handoff. Keep uncommitted changes in their original worktree. Moving invalidates location-specific evidence.
- If a worker exits during replay, confirm it has stopped, use the recovery command from status, then resume. A concurrent pause or cancellation prevents late results from advancing the task. It does not kill a running process.
- After a maintainer resolves an open question or changes the criteria, update the original file and use `refresh <key> <revision>` while paused or awaiting a human. This drops old evidence and keeps the base, issue and budget. Use `cancel <key> <revision> "<reason>"` to end an assignment permanently.
- Each task allows one initial candidate and two repairs. A tool failure or lost evidence allows one repeat of the most recent commit. A third failed candidate blocks the task. A changed checkout or missing proof makes a previously successful status stale.

Checkpoints live under `salt-tasks/<key>` in Git's common directory. A fully written file is linked into the next revision only if that revision is unused. The filesystem must support hard links. Independent clones do not share ownership. This is local coordination among cooperating processes. Keep trusted criteria, receipts, decisions and the verifier under separate operator control when evaluating untrusted changes.
