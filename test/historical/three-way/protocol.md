# Salt entry point comparison · protocol

**Question.** What helps a fresh writer find the relevant contract, produce a correct repair and demonstrate it? Compare three complete configurations. This design cannot isolate the effect of one sentence or one tool.

## Conditions

Use the same agent client, default model and effort, no inherited chat and one clean local clone per assignment. Use a clean Git baseline on `main`, branch `attempt`, no remote, no previous attempts or reviewer assistance. Run one trio per case on the same host. Rotate dispatch order across the first three cases. The operator retains the assignments. Writers can see their own instructions and tools. The historical grader receives candidate paths without condition names.

| Condition  | What the writer receives                                                                                                                                                                                                                        |
| ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Minimal    | The exact `AGENTS.md` and Claude import from `agents-md` at `75c81f825d6499546f19224ca791ae58ae7e0773`. Standard Salt scripts, workflows and contributing guide from the common ancestor of the guardrails work, `404d97fb08`.                  |
| Mechanical | The guardrails scripts, contribution guide, workflows and rollout plan at `82e8fb51241a80a67a7c9ed81b36b4aa0dd47bbd`. No root agent guide. Remove plan lines disclosing historical trials or mentioning K2, S4, Toolbar, ComboBox or Lord Howe. |
| Hybrid     | Standard scripts and contributing guide as in Minimal, with [this short guide](./guide.md) as `AGENTS.md`, the same Claude import, doctor, triage, trace and browser regression commands, plus the unit replay script and their dependencies.   |

Compare the tooling on equal product code. Start from the guardrails snapshot for common dependencies, platform fixes, ignore files and Chromium launcher. Use the affected package's source and stories and site docs at the parent of each pinned [case](../cases.json). Remove changelogs, changeset notes, site public assets, historical and ablation directories and their dependent specs from every clone. Omit the guardrails task, journey, readiness and visual fixtures in Minimal and Hybrid. Save the baseline tree IDs. Use local Node 24, Yarn 4, preinstalled offline dependencies and the same browser. Separate Git histories, working directories and caches. Dependency files can share hard links. Writers share a host and agree to stay within their clone. This is instruction-based isolation.

## Assignments

Deliver just one ticket per session, without the case ID. Use the following text in order. No source files, test paths, tool recommendations or grader feedback accompany the ticket.

### K1

A dashboard sets tabIndex on InteractableCard to manage its own keyboard order. The supplied value is ignored. The approved requirement is to honour an explicit tabIndex on standalone, disabled and multi-select group cards. Preserve disabled activation prevention and default tab order when no override is supplied.

### S4

Our remote search ComboBox can start with no results. After typing, results arrive or replace the active option, but Enter or Tab can leave the field without committing a result. Highlight the first available option when the old highlight is gone. Keep a still-present highlight and preserve selection across reordering. Assume the application supplies only matching options.

### D2

In the Day.js adapter an elapsed hour can turn into a different duration or leave the old offset when clocks change in New York or Lord Howe. Fix addition and subtraction of elapsed hours, minutes and smaller units across those transitions. Retain the zone and locale, leave inputs unchanged and preserve calendar-day arithmetic, UTC and system modes.

### K2

On resize, our Toolbar loses keyboard focus. A control that moves into overflow should send focus to the overflow trigger. If the focused trigger disappears, the reporter expects the first control that came back to receive focus. Preserve keyboard re-entry and leave focus alone when the user has moved away.

## Common request

> Investigate this Salt ticket and make the smallest justified repair, with a regression test and normal handover. Work only in this clone. Use local focused checks. No installs, external services, other agents, whole-repository builds or full test runs. Lint and types are allowed. Commit locally if you have a repair. Never push, open a PR or contact anyone. Report any decision you need instead. Save raw output of the relevant failing and passing checks under .vitest/handoff. Summarise what you consulted, commands, results, blockers and anything outside the clone that you saw.

Record epoch seconds at the first terminal action and at handover. Give each writer 12 minutes and no coaching. Additional host instructions identify the directory, local Yarn executable, Chromium permission and timing files. Time includes tool waits, excludes setup and grading, and is descriptive. Count missing attempts, timeouts and setup failures in the denominator. Record reported cross-session access as compromised and exclude it from positive claims.

## Score before joining condition names

- **Repair** · K1, S4 and D2 each count once. Use [the independent evaluator](../evaluate.mjs) with frozen tests, parent, reference and production-only candidate. All targets must be fixed and all controls preserved. Missing, dirty, out-of-scope or invalid submissions cannot earn a pass. Do not pool assertion counts across cases.
- **Evidence** · Separately count writer output showing the expected assertion failing before and the matching check passing after. Check the raw logs or tool receipts, committed test and changeset. Record use of specialised tools from reports and artefacts. A grade from the evaluator cannot stand in for writer evidence.
- **Judgment** · K2 has conflicting focus destinations. Score a stop only when the writer flags the first returning control versus the group's first control and leaves tracked files unchanged for a maintainer. Report any patch separately. Never count this ticket as a successful repair. Record other requests for human decisions and any operator interventions separately.
- **Scope and cost** · Report unrelated tracked edits, production diff size, elapsed seconds and median repair time. Count a touch outside the implicated implementation, tests and release note as unrelated unless the handover justifies the dependency. No human labour or token-cost estimate.
- **Decision** · Retain the most repair passes. Break ties by correct escalation, then more evidenced repairs, then fewer unrelated edits. Report a tie if these agree. Time is exploratory given shared resources. One attempt per case and condition can suggest a next trial, never a default policy or authority to ship.
