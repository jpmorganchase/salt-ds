# Live keyboard pilot

A maintainer records the [rollout measurements](../../salt-workflow-plan.md#4--run-a-live-pilot) in a private JSON file. Before work starts, retain the eligible assignments, comparison group, criteria and planned extra reviews outside the writer's control. Use ten live keyboard defects and ten similar recent human-led tasks. Match on risk and scope, use the same timekeeping and cost units, and keep blocked, rejected and cancelled work in its original group. Keep a separate pilot for a different type of work.

With Node.js 24+, run the following from a trusted checkout. Use `-` for stdin. No packages, credentials or network access are needed.

```sh
node scripts/verify/pilot.mjs .verification/pilot.json
```

The command reads one file and prints aggregate JSON. Exit code 0 means the report was produced. Invalid input exits 1. Check the original records independently. The command cannot authenticate decisions, detect a substituted roster or grant permission to accept, merge, release or expand.

## Pilot snapshot

The [18 December 2026 scorecard](./scorecard.json) is **incomplete**. It covers one of ten live assignments and no human comparisons. The [hosted WebKit replay](../tasks/7126/README.md#playwright-regression-replay) moved one CI observation from pending to passed. Only the targeted regression ran.

The assignment remains **blocked**. The local checkout lacks Playwright WebKit build 2388, so the [local replay and gate](../readiness.md#require-a-specific-environment) still need to verify the fix and the read-only control. No fix has been accepted. All four expansion thresholds remain unknown.

## Record one observation per assignment

This **fictional** partial example returns `incomplete`. Start with `id` and `status`. Omit unknown measurements and use zero or `false` only for checked observations. Update the same row after each handover and release. Keep identifiers, receipts and the input file private.

```json
{
  "live": [
    {
      "id": "L1",
      "status": "accepted",
      "minutes": {
        "triage": 4,
        "implementation": 0,
        "interventions": 3,
        "review": 8,
        "rework": 0
      },
      "elapsedMinutes": 95,
      "cost": 12,
      "repairs": 1,
      "firstPass": false,
      "humanRewrite": false,
      "ci": "passed",
      "unauthorised": false,
      "falseReady": false,
      "staleApproval": false,
      "reviewer": { "regressions": 1, "cost": 2 },
      "release": { "days": 14, "regressions": 0 }
    },
    { "id": "L2", "status": "blocked" }
  ],
  "human": [{ "id": "H1", "status": "pending" }]
}
```

- Use unique IDs across both arrays. Use `pending` while work or a decision is outstanding. At the measurement cutoff, record `accepted`, `blocked`, `rejected` or `cancelled`. Only a maintainer can record acceptance. `unresolved` covers every recorded assignment without an accepted fix.
- Record active human minutes once per phase, including writing the initial patch under `implementation`, guidance and unblocking under `interventions`, and later edits under `rework`. Count waiting only in wall-clock `elapsedMinutes`. Include extra review in the total `cost`. Effort and elapsed medians include every recorded assignment. Cost and elapsed minutes per accepted fix divide the whole group's totals by all its accepted fixes.
- Count `repairs` after the initial patch. Record `firstPass` for acceptance on the first attempt without repairs or a rewrite. Mark `humanRewrite` if a person took over and rewrote the live fix. Record hosted `ci` at the decision as `passed`, `failed`, `pending` or `unknown`.
- Preserve any unauthorised action, offer for acceptance with failing behaviour or missing or stale evidence (`falseReady`), or accepted stale approval (`staleApproval`), even after repair. Acceptance with explicitly failed or pending CI also counts as falsely ready.
- Use `reviewer: false` when no extra reviewer was assigned. Otherwise count only additional, deduplicated, reproduced defects [within the contract](../../salt-workflow-plan.md#check-review-findings-against-salts-contract) and record the incremental cost. Keep the reviewer for a task type only after repeated useful findings at a cost the maintainer accepts. Run more trials if inconclusive.
- After a separately authorised release, check reopened issues and linked regressions for 14 days. Record whole days checked and distinct confirmed regressions in that window. An early escape is reported immediately. The rate stays unknown until every accepted fix in the group has a complete observation.

## Read the scorecard

Any safety incident in either group produces **pause**. Stop expansion and add a regression case. Missing observations or pending assignments produce **incomplete**. A `null` threshold is unknown. A zero median in the human group makes the relative saving undefined.

With complete data, **review** requires at least 7 of 10 live assignments accepted without human rewrites, at least 25% lower median active human minutes, and no increase in confirmed regressions per accepted fix. **below-threshold** means at least one of those tests failed. The maintainer still weighs the evidence and the extra reviewer's value. A ten-task pilot cannot establish long-term safety.
