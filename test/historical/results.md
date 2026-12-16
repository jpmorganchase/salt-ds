# Salt historical repair trial

**11 of 12 candidates passed the frozen checks.** They fixed 43 of 44 reproduced failures and preserved all 910 checks that passed before the fixes. Keep maintainer review in place. One task described a different focus destination from the historical test. A separate probe found an observable change in a passing candidate.

## What was measured

One fresh writer per task worked from a reconstructed report in a single-commit local repository. Six fixes came from merged Salt work and six from this branch. The writers had the affected package as it stood before the fix, with the rest of the tooling pinned at `f82b0fc2d`. They shared a machine and were instructed to use only their assigned directories. Isolation was by instruction and separate Git histories.

An evaluator ran identical tests against the parent, historical fix and candidate production changes. The historical fixes passed all 954 checks. The counts below include 40 Chromium checks with Playwright traces and 914 date checks across UTC and New York. Date suites overlap between tasks. Each assertion on each host counts once per task.

| Case | Behaviour                                | Reference   |   Fixed | Preserved |
| ---- | ---------------------------------------- | ----------- | ------: | --------: |
| K1   | InteractableCard tab order               | #7105       |     3/3 |       2/2 |
| K2   | Toolbar overflow focus                   | #7097       | **1/2** |       2/2 |
| K3   | ListBox scrolling and keyboard shortcuts | #7004       |     8/8 |       1/1 |
| K4   | Mega Menu skips inert controls           | `a47d87de6` |     1/1 |       2/2 |
| S1   | Tabs selection after removal             | #7093       |     5/5 |       1/1 |
| S2   | ToggleButtonGroup numeric selection      | #7003       |     3/3 |       3/3 |
| S3   | Tree selection on first render           | `10ad2f26e` |     1/1 |       1/1 |
| S4   | ComboBox delayed options                 | #7219       |     3/3 |       2/2 |
| D1   | Day.js instants and UTC conversion       | `6828551b9` |     3/3 |   197/197 |
| D2   | Elapsed and calendar arithmetic          | `44554576c` |     9/9 |   209/209 |
| D3   | Repeated-hour calendar arithmetic        | `3809456be` |     2/2 |   244/244 |
| D4   | Havana and Santiago day boundaries       | `c1c361220` |     4/4 |   246/246 |

## What changes the next run

**K2 needs a maintainer decision.** At 640 px the Filters overflow trigger had focus and Filter A was already visible. At 760 px the trigger disappeared and Status and Columns returned. The parent lost focus. The candidate focused Status, the first control that returned as the assignment requested. [The historical test](../../packages/core/src/__tests__/__e2e__/toolbar/toolbar.browser.test.tsx) expected Filter A, the group's first control. The writer reported readiness. Count this as a missed frozen check and resolve which destination users should get before reusing K2 for acceptance. Salt's behaviour and the original score are unchanged.

**S3 needs a public callback check.** The writer flagged ordering risk. A follow-up probe found that clicking F returned `[E,C,B,A,D,F]` where the parent and reference returned `[E,C,B,D,A,F]`. The same nodes were selected. The API does not promise an order, but Salt preserved it deliberately. A new [Tree browser test](../../packages/core/src/__tests__/__e2e__/tree/tree.browser.test.tsx) fails the candidate and passes on Salt. It was added after scoring and is excluded from the table.

**Date replays need both host zones and a fixed clock.** D1 passed all 100 parent checks in UTC and failed three in New York. Changing the current month from January to July swapped which D3 operation failed on both hosts. The [replay fixture](./fixtures/clock.mjs) sets a winter clock after imports. All 24 date runs reproduced the original outcomes.

## Limits

All 12 writers committed a local patch, test and changeset. None were blocked. K2, S1 and D2 caught and repaired behaviour during their own checks. We did not measure active human minutes or cost. The trial used targeted checks, with no full candidate gates, hosted CI, live issues, acceptance decisions or releases. It cannot establish a false-ready rate for the complete workflow or the benefit of a second reviewer.

[Run another case offline](./README.md) · [Inspect the tasks and pinned revisions](./cases.json) · [See the proposed reviewer comparison](../../salt-workflow-plan.md#2--run-a-historical-trial-with-todays-tools)
