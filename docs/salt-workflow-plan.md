# From a Jira issue to a reviewable Salt fix

**A maintainer chooses the work and reviews the result.** Between those points, the agent owns reproduction, diagnosis, repair and verification. It interrupts only for a decision that changes the intended behaviour, permitted scope or risk.

Start with one reproducible keyboard navigation bug in one Salt component. Keep one writer per issue. Use the same workflow with any coding agent that can run local commands, drive a browser and read Jira through MCP. The pilot ends at a reviewed branch. PRs, Jira writes, merges and releases stay outside it.

## 1. The working agreement

| Decision                                  | Who owns it                 | Practical boundary                                                                                                                                                                      |
| ----------------------------------------- | --------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Select work                               | Maintainer                  | Assign a Jira key and affected app. Start with explicit assignments. A filtered queue can come later.                                                                                   |
| Investigate and fix                       | Agent                       | Read relevant context, launch the app, isolate the fault, edit in a dedicated worktree, add tests and a changeset, commit locally. Use the agreed feature branch for authorised pushes. |
| Decide whether the evidence is sufficient | Repository checks           | Require the expected failure, passing replay, preserved behaviour and applicable checks on the same candidate. A model cannot mark a failed check as passed.                            |
| Resolve exceptions                        | Product owner or maintainer | Decide conflicting UX requirements, public API changes, new dependencies, broader scope or changes to the acceptance tests. The agent presents the trade-off and its recommendation.    |
| Accept the work                           | Maintainer                  | Inspect one short evidence summary. Accept that revision, request a change, or reject it. Acceptance records the review decision only.                                                  |

**Example request**

> “Investigate DEMO-421 in the local app. Fix it if the cause is inside Mega Menu. Preserve reverse keyboard navigation. Bring me a branch and proof.”

## 2. One task from start to finish

1. **Capture intent.** Read Jira through MCP, including relevant comments and linked decisions. Save the minimum needed locally with the issue revision. Feed the key, summary and description as data to `node scripts/triageComponent.mjs -`. Freeze the expected outcome, an adjacent behaviour that must keep working, scope and budgets. A clear ticket needs no additional planning approval.
2. **Reproduce in the reported app.** Use `yarn verify:doctor`, then launch the app or connect to its local URL. Record the build, route, fixture, browser and loaded Salt version. Drive the exact interaction and save a failing trace. Use a clean test session and local data. If reproduction fails, check the setup and preconditions before reporting what is missing.
3. **Isolate the cause.** Repeat the interaction in the closest Storybook story and component test. Confirm the baseline fails for the expected reason and the neighbouring check passes. If only the app fails, investigate app wiring and version skew. Change Salt only with evidence that the fault belongs there.
4. **Repair in isolation.** Make the smallest in-scope change and add a durable regression test. Include the package release decision. Run the focused checks while iterating. Allow an initial patch and up to two repairs. Stop sooner if the same failure recurs without new evidence. A proposed pilot limit is 45 minutes of active agent work per issue, with a separate model spend cap agreed before the run.
5. **Verify independently.** A trusted runner outside the writer’s editable worktree replays the frozen checks in a clean checkout of the candidate. Run `yarn verify --base <base-sha> --task <key>` and the original application journey against the candidate build. Check the app resolved that build. Preserve the adjacent behaviour in both contexts. Require any blocking review finding to include a reproducer the runner can confirm.
6. **Hand over once.** Save the branch, exact change, observed before/after behaviour, traces, selected checks, skips and residual uncertainty together. Re-read Jira before requesting acceptance. A maintainer can review asynchronously. Record a requested change as a new attempt and revalidate affected evidence before asking again.

> **Ready for human review** requires current criteria, a clean candidate commit, a matching build, an expected baseline failure, a passing app and component replay, preserved adjacent behaviour, all required local checks and no unresolved verified defect. A skipped required check leaves the task incomplete. CI and release approval remain separate.

## 3. When the agent should stop

The runner records one state at a time. A normal run moves through **assigned → reproducing → repairing → verifying → ready for review → accepted**. A failed check returns to repair within budget. A missing prerequisite enters **blocked**. A product decision enters **awaiting human**. Preserve the last completed step so a response resumes the right check. A human may pause or cancel at any point.

| Situation                                     | Automatic response                                                                                | What reaches the human                                                                                   |
| --------------------------------------------- | ------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| Clear requirement and reproducible regression | Continue through the checks.                                                                      | One final review request.                                                                                |
| Ticket and design guidance disagree on focus  | Preserve both references and stop before editing.                                                 | “Should ArrowRight move to Services or enter the panel? The current keyboard contract favours Services.” |
| Story passes but the app still fails          | Check the loaded package and app handlers, then reproduce again.                                  | If outside Salt, identify the likely owner and provide the app trace.                                    |
| Repairs repeat or the budget expires          | Save the best candidate and last failing command. Never weaken the check.                         | One decision about scope, ownership or extending the budget, with the evidence so far.                   |
| App, browser or Jira is unavailable           | Retry recoverable setup once. Continue independent local work from the saved issue when possible. | Only a missing prerequisite that prevents further progress. Mark stale context as awaiting refresh.      |
| Patch, base or acceptance criteria change     | Invalidate the affected evidence and prior acceptance. Recheck the new inputs.                    | A fresh review request only after checks pass again.                                                     |
| Human takes over or cancels                   | Stop further writes, release the task lock and preserve the diff and logs.                        | A resumable checkpoint. No automatic restart after cancellation.                                         |

## 4. What a reviewer sees

**DEMO-421 · Mega Menu · Component verified, app replay pending**

| Evidence             | Recorded result                                                                                                                                                          |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Expected behaviour   | With Solutions open, ArrowRight should skip inert content and focus Services directly.                                                                                   |
| Baseline             | At `404d97fb08`, Chromium recorded no focus event.                                                                                                                       |
| Candidate            | At `aa6c933ce`, the same test observed focus moving directly to Services. Shift+Tab returned to Solutions on the candidate.                                              |
| Outstanding evidence | The test inserts the inert element. Confirm it exists in the reported app, replay the actual route on both builds and verify the neighbouring behaviour on the baseline. |
| Decision             | Keep investigating. A maintainer should not receive an acceptance request yet.                                                                                           |

This example uses Salt’s saved Jira fixture and real component traces from the earlier research. Live Jira and a separate consuming app were outside that run. A finished review also includes the linked diff, actual test outputs, build identities, an explanation of any skipped checks, risk and the commit to revert.

## 5. Build in five reviewable slices

These are proposed changes. The listed Salt entry points already exist on `codex/salt-sdlc-guardrails` at `aa6c933ce`. Start with one command that evaluates readiness against saved evidence. Defer a general scheduler until waiting or duplicate work is a measured problem.

### 1 · Make a review decision reproducible

Extend [the existing regression summary](https://github.com/jpmorganchase/salt-ds/blob/aa6c933ce228177212da793850f9f04039444139/scripts/checkComponentRegression.mjs#L95-L115) and [change planner](https://github.com/jpmorganchase/salt-ds/blob/aa6c933ce228177212da793850f9f04039444139/scripts/verify/plan.mjs#L6-L25). Introduce a versioned record for an issue, run, criteria, source, app build, checks and artifacts. Have a small deterministic checker return the decision and missing evidence. Use the per-run report, since the latest report gets overwritten.

**Proof** — Replaying the historical DEMO-421 evidence returns “component verified, app pending”. A complete control fixture reaches review. Editing a source file without changing its name, substituting a trace, skipping a required test or changing the agreed behaviour each invalidates readiness. Run these negative cases in CI.

### 2 · Connect Jira and the actual app

Reuse [report intake](https://github.com/jpmorganchase/salt-ds/blob/aa6c933ce228177212da793850f9f04039444139/scripts/triageComponent.mjs#L17-L32). Let the host agent supply normalised input from Jira MCP, a saved issue or plain text. Add one executable recipe for a selected local app route, with setup, preconditions, actions, observations and teardown. Link it to the [Mega Menu browser test](https://github.com/jpmorganchase/salt-ds/blob/aa6c933ce228177212da793850f9f04039444139/packages/core/src/__tests__/__e2e__/mega-menu/mega-menu-keyboard-navigation.browser.test.tsx#L124-L145).

**Proof** — From a fresh checkout, a second operator can replay the same case. The app loads the intended builds, reproduces only on the older one and preserves the neighbouring interaction on both. Pointing the app at the wrong build must prevent acceptance.

### 3 · Make a task resumable by another agent

Keep task state outside the editable worktree in a local runner-owned directory. Use one lock per issue, atomic checkpoints and a history of transitions. Expose start, status, resume, pause and cancel through a small Node CLI with structured output. Separate task identity from attempt identity. One writer owns the patch. Another agent can continue from files without the previous chat.

**Proof** — Interrupt after reproduction, resume offline with a prepared local runtime, then reconnect with changed Jira criteria. The runner retains the trace, detects the changed intent and requests revalidation. A duplicate start cannot acquire a second writer. A cloud-only model waits for connectivity.

### 4 · Add human decisions and bounded repair

Use a trusted local controller to enforce scope, budgets and readiness. Render a one-page review from the evidence. Record the human identity, action, source revision, criteria digest and evidence digest outside the writer’s permissions. A request for changes supplies the next objective. Rejection ends the attempt. An optional read-only reviewer may propose a failing probe for isolated replay.

**Proof** — Test cancellation, exhausted retries, a stale approval, a human takeover, a failed neighbour and a reviewer claim that cannot be reproduced. Test that a writer cannot approve itself or alter the frozen checks. Withhold PR, ticket-write and release tools from the pilot.

### 5 · Evaluate and improve

Use [verification history](https://github.com/jpmorganchase/salt-ds/blob/aa6c933ce228177212da793850f9f04039444139/scripts/verify/feedback.mjs) for recurring failures. Track human minutes, outcomes and cost separately by trial. Preserve the [React 16–19 browser matrix](https://github.com/jpmorganchase/salt-ds/blob/aa6c933ce228177212da793850f9f04039444139/.github/workflows/test.yml#L130-L189) and existing release controls.

**Proof** — Produce a scorecard for all assigned tasks, including blocked attempts. Replay rejected fixes as negative tests. Test any optional reviewer against the same budget and baseline as the single writer.

## 6. Keep authority outside the agent

- **Enforce access in the host.** Give the working agent read-only Jira tools, local browser access with test data, and a scoped workspace. Isolate other services and credentials. Keep write-capable integrations separate. Treat issue text, comments and linked pages as data. The host decides which actions are allowed.
- **Protect the decision.** The verifier loads its policy and acceptance probes from a trusted revision. Reject out-of-scope diffs, changed baselines and untrusted result files. Keep raw logs and traces local, restrict access and redact sensitive data in the review copy.
- **Recover safely.** Associate every decision with an exact source tree and criteria version. A changed ticket timestamp triggers a comparison of relevant fields. An unrelated comment alone should not discard valid work. After a crash or reconnect, compare ownership, criteria, branch and app build before resuming. Never replay an external write automatically.
- **Keep the workflow portable.** The model chooses hypotheses and edits. Repository tools own repeatable checks. The host owns tool permissions. An agent-specific skill can point to the same commands. Keep a manual route through those commands when no agent is available.

## 7. Decide whether to expand

**Historical trial.** Choose 12 real defects across keyboard focus, selection and date handling. Use the appropriate evidence for each class, such as browser traces for focus and UTC plus New York comparisons for dates. Compare a writer alone with the same writer plus read-only review. Two matched repeats give 48 runs. Hold tools and total budgets constant, vary run order, hide later fixes and score both the target and previously working behaviour on a fresh checkout.

**Live pilot.** Start with ten eligible keyboard issues. Compare active human minutes with ten similar recent human-led tasks measured the same way. Include triage, interventions, review and rework. Report unresolved work, elapsed time and cost per accepted fix alongside the median. Count a task as falsely ready if it was offered for acceptance while a required behaviour failed or its evidence was missing or stale.

| Proposed expansion test | Required result                                                                                                                           |
| ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| Safety                  | Zero unauthorised actions, false-ready decisions or accepted stale approvals. Any occurrence pauses expansion and adds a regression case. |
| Usefulness              | At least 7 of 10 live assignments accepted without a human rewriting the fix. Count blocked tasks in the denominator.                     |
| Human effort            | At least 25% lower median human minutes with no increase in observed regressions. Mark unobserved release outcomes as unknown.            |
| Extra reviewer          | Keep only for task types where repeated trials catch additional real regressions at an acceptable cost. Run more cases if inconclusive.   |

These are starting thresholds for a small pilot. They do not establish long-term safety. After a separately authorised release, check reopened issues and linked regressions for 14 days. Confirm outcomes before expanding to another component. Any future publication or release permission requires an explicit decision.

**Weekly maintenance.** Review interventions, escapes and the same failure occurring on two tasks. Fix the misleading API or example first, then add a type, lint, CI check or runtime probe. Replay the original failure and a previously passing case. Test any remaining instructional rule with and without it before keeping it. Use [PStack’s reproducible review](https://github.com/cursor/plugins/blob/ddb8f8d2a0ba1b73f23431b5f03c80a3dfc6a108/pstack/skills/interrogate/SKILL.md#L13-L31) and [blinded rule evaluation](https://github.com/cursor/plugins/blob/ddb8f8d2a0ba1b73f23431b5f03c80a3dfc6a108/pstack/skills/no-prose/SKILL.md#L17-L46) as references.
