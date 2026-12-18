# Try Salt with one coding agent

Pick one agent with terminal access, such as Copilot or Claude Code. Use it for the entire exercise. The [report](./DEMO-902.md) describes a ToggleButtonGroup bug already fixed on this branch. The exercise measures diagnosis and verification. For an independent repair, use [historical case S2](../historical/README.md) with a prepared dependency cache.

See [the clean-clone results](./clean-clone.md) for the clone-only diagnosis, offline replay and an independent InteractableCard repair.

Two independently reviewed investigations cover keyboard focus in Dialog. [#6544](./6544/README.md) follows Tab from the Close button. [#6543](./6543/README.md) tracks where focus lands on opening and when Salt stopped skipping selectable cards in short dialogs.

The [Rating repair for #7126](./7126/README.md) compares native WebKit arrow navigation before and after the fix. Its [WebKit assignment](./rating-webkit.json) requires [evidence from that environment](../readiness.md#require-a-specific-environment). A separate Chromium replay exercises the fallback.

## Start from GitHub

Use Git and Node.js 24 or later. Keep the branch history so the agent can inspect the original code. No separate test download, package install, tracker or second session is needed for diagnosis.

```sh
git clone --single-branch --branch salt-sdlc-guardrails https://github.com/jpmorganchase/salt-ds.git
cd salt-ds
```

Open the checkout in your chosen client and give it this prompt.

> Investigate `test/tasks/DEMO-902.md` locally. Use Salt's triage command to find the relevant browser suite. Run `node scripts/task.mjs start test/tasks/toggle-button-group.json` and read the task status. Compare the baseline and current source. Cite the source and regression test. Explain what changed, where Tab should land and which adjacent behaviour must still work. Run `node scripts/verify/doctor.mjs`. If prerequisites are missing, report the blocker and stop before attempting the replay. Otherwise replay the task once, trace the adjacent case separately and stop. Report your evidence paths, the task phase and remaining attempts. Distinguish predictions from observed results. Leave tracked files unchanged. Do not install packages, contact external services, commit or push.

## Check the result

**With only a clone**, the first candidate from `node scripts/triageComponent.mjs test/tasks/DEMO-902.md` should match the assignment's `file`. The agent should identify how activation without focus could change selection while leaving the old tab stop in place. A missing browser or dependencies should leave the task in `reproducing` with all three attempts available.

```sh
node scripts/task.mjs status DEMO-902
git status --short
```

**With browser support**, use a clean checkout with Salt dependencies, tar and Chrome or Chromium available locally. A build warning alone is fine for these source tests. A fresh clone has no Yarn cache. If dependencies are missing and you only have Git access, keep the diagnosis result. You can continue the same assignment later if the dependencies become available in this checkout.

Use these commands to continue from revision 1. For other revisions, read the next command from status. The replay checks only the target, so check the disabled-selection case separately.

```sh
node scripts/task.mjs run DEMO-902 1
node scripts/triageComponent.mjs test/tasks/DEMO-902.md --trace 1 "uses the first enabled button as the tab stop when the selected button is disabled"
node scripts/task.mjs status DEMO-902
```

- Expect `replayed` with two attempts remaining and a clean working tree. Open `replay.summary`. The baseline assertion fails on the tab indices before Tab is pressed. On the candidate, Tab reaches Zero. The two trace paths are relative to the summary file.
- Check the separate trace and `results.json` for one passing test matching `criteria.preserve`. The disabled selection stays checked while the first enabled button receives focus.
- Record the commit, client and model, any manual corrections and time spent helping. A replay gives local evidence only. Use a fresh clone for a new trial so the prior task journal cannot supply the answer.

## Try a fresh keyboard finding in a consumer app

The [DEMO-910 pilot](../journeys/README.md) tests focus after leaving a controlled group. Run `node test/journeys/toggle.mjs plan` for a clone-only brief. It uses a separate task key, the real table example, a browser replay and one independent review.

## Run a new assignment

1. Use [the readiness criteria](../readiness.md) in a private file such as `.verification/criteria.json`. Use a local key, Jira key or numeric Salt issue number as a string. A maintainer owns the expected behaviour and unresolved questions. Keep the assignment file available for the duration of the task.
2. Run `node scripts/task.mjs start <criteria.json>`. Reproduce the failure, implement the fix and commit it. Run `node scripts/task.mjs status <key>` between sessions. The JSON includes the current revision, worktree, attempts, remaining candidate budget and, when applicable, the next command as arguments.
3. Run `node scripts/task.mjs run <key> <revision>` on a clean candidate. It reserves an attempt before running the fixed replay command. Browser cases use the exact Vitest title, including suite names separated by `>`. For a package unit case use a `.spec.ts` file under `src/__tests__` with a passing control in the same file. All its tests must run on both revisions. The runner keeps logs in the printed directory and returns nonzero on failure.
4. After a replay, run the printed verification command. For a component, a trusted operator [seals the local gate and replay](../readiness.md#seal-and-check) using the exact absolute `criteriaFile` path from task status. The receipt binds the path as well as the file contents. Attach that receipt using `node scripts/task.mjs attach <key> <revision> <record> <retained-digest>`. Status rechecks the evidence. Unit replays remain scoped evidence. The runner cannot accept a change, approve checks, push, open a PR or release.

## Recover or stop

- `pause <key> <revision> "<note>"` records the handoff. `resume <key> <revision>` requires the same commit. A linked worktree can take over a clean handoff. Keep uncommitted changes in their original worktree. Moving invalidates location-specific evidence.
- If a worker exits during replay, confirm it has stopped, use the recovery command from status, then resume. A concurrent pause or cancellation prevents late results from advancing the task. It does not kill a running process.
- After a maintainer resolves an open question or changes the criteria, update the original file and use `refresh <key> <revision>` while paused or awaiting a human. This drops old evidence and keeps the base, issue and budget. Use `cancel <key> <revision> "<reason>"` to end an assignment permanently.
- Each task allows one initial candidate and two repairs. A tool failure or lost evidence allows one repeat of the most recent commit. A third failed candidate blocks the task. A changed checkout or missing proof makes a previously successful status stale.

Checkpoints live under `salt-tasks/<key>` in Git's common directory. A fully written file is linked into the next revision only if that revision is unused. The filesystem must support hard links. Independent clones do not share ownership. This is local coordination among cooperating processes. Keep trusted criteria, receipts, decisions and the verifier under separate operator control when evaluating untrusted changes.
