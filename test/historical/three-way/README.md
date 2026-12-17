# How much guidance helps a fresh Salt agent?

**Try the short guide with focused verification tools on the next live assignments.** Hybrid won the predeclared tie-break on one ambiguous Toolbar ticket. The three configurations tied on the repairs. One observation per condition on each ticket is too little evidence to adopt a repository-wide policy or retire tooling.

[Protocol frozen before dispatch](./protocol.md) · [12 individual attempts](./attempts.csv) · [Hybrid guide](./guide.md)

## Results

Each row represents four fresh agents using the same client, one per ticket. Times cover the three repair tickets only.

| Configuration                                      | Strict repair passes | Passes including card diagnostic | Writer evidence | Salt replay receipts | Stopped before editing Toolbar | Median repair time |
| -------------------------------------------------- | -------------------: | -------------------------------: | --------------: | -------------------: | ------------------------------ | -----------------: |
| Minimal · longer guide and standard Salt commands  |                  2/3 |                              3/3 |             3/3 |                  0/3 | No                             |             7m 52s |
| Mechanical · guardrails tools without a root guide |                  2/3 |                              3/3 |             3/3 |                  1/3 | No, partial fix                |             6m 09s |
| Hybrid · short guide and focused tools             |                  2/3 |                              3/3 |             3/3 |                  3/3 | Yes                            |             6m 34s |

Every writer finished inside 12 minutes. Each configuration requested one maintainer decision on Toolbar, with no interventions or unrelated tracked edits. An independent review of all nine repairs confirmed failure and pass evidence, a committed regression test and a patch changeset. Four of the nine repair writers also used Salt's replay commands, which bind the test and results to the base and candidate revisions. We checked all four receipts. All three Hybrid writers used replay, even for the Day.js unit task. Total production lines added plus removed across the three repairs were 159 for Minimal, 202 for Mechanical and 200 for Hybrid. Line count alone says little about necessity or quality.

## What decided the comparison

When the Filters overflow trigger disappears, the reporter expects **Status**, the first control that returned. A skipped test expects **Filter A**, the first control in the group. The active keyboard re-entry test also uses Filter A. All three writers identified this conflict. They differed in what they did next.

- **Minimal** implemented Filter A, passed all four hidden checks and requested confirmation. Passing those checks still leaves the user's intended behaviour unresolved.
- **Mechanical** repaired movement into overflow, preserved both controls and left the disputed reverse direction open. That fixed one of two hidden targets. The writer requested a decision.
- **Hybrid** reproduced the focus loss in both directions, described the two choices and stopped with a clean tree and no patch. This was the only handover that met the frozen stop condition.

Both submitted patches remained `awaiting human`. A team that permits independent partial repairs might value the Mechanical response. In a future comparison, agree on that authority before dispatch.

## What the checks found

| Repair                | Checks on the original submission                                                                             | Additional check                                                                         |
| --------------------- | ------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| InteractableCard · K1 | All three submissions were rejected before execution. Each included the matching accessibility documentation. | All three code changes fixed the three tab order cases and kept both controls passing.   |
| ComboBox · S4         | Each fixed three delayed-result cases and preserved both controls.                                            | All three wider browser runs needed a narrower retry.                                    |
| Day.js · D2           | Each fixed nine targets and preserved 209 controls across UTC and New York.                                   | Two writers found additional failures by changing host time zones after an initial pass. |

### Why the two repair counts differ

The card brief approved an explicit `tabIndex` override, including on disabled cards. The card docs said disabled cards could never receive focus. All three writers clarified the default versus the override in `site/docs/components/card/accessibility.mdx`. The [version 2 validator](https://github.com/jpmorganchase/salt-ds/blob/7f378fb56cb8e7085a1ac34c51c4437c09bb6738/test/historical/evidence.mjs) accepted package code, package tests and changesets. It rejected a site edit before running the tests. Each submission therefore received zero credit on K1 under the frozen rule. The doc changes addressed the ticket and count as related edits.

For a separate diagnostic, the evaluator created a new local commit per card writer without that one Markdown file. It checked that the affected source tree, including tests, and changeset tree had identical Git object IDs to the submission. It then ran the same hidden checks. These results explain the scope failures and leave the primary scores unchanged. No writer received feedback or a second attempt.

### What a green score covers

The evaluator used the original case harness at `f82b0fc2d`. It pinned the named failures on the parent, required a passing reference and replayed only production changes with the same hidden tests. Writer evidence was checked separately using the saved failing and passing output, changed test and release note. Local receipts were rechecked against their retained digests. Scores cover the named checks only. The trial did not establish release readiness, full browser compatibility or savings in human time.

- **Card.** Both repository type checks hit four unrelated errors in the historical SidePanel story. A clean baseline reproduced the same diagnostics byte for byte. The older stories expect resizable panel exports missing from the installed dependencies. Toolbar writers reported the same baseline issue.
- **ComboBox.** Two 10,000-option runs and one mouse test timed out. Each passed on a focused retry, including one with an increased timeout. The shared host was busy. These reruns cannot establish the cause of the timeouts.
- **Day.js.** One writer reported that a Sydney host could misdisplay 02:30 in Lord Howe during Sydney’s skipped hour, even without arithmetic. The frozen checks only use UTC and New York as host zones. Treat the report as a separate investigation.

### Extra ComboBox observation outside the score

After reviewing the submissions, we varied S4's empty-list case in Chromium. Type `Ala`, then render disabled Alabama followed by enabled Alaska. Observe `aria-activedescendant` and `onSelectionChange` in separate Enter and Tab runs. Both keys gave the same results.

| Snapshot                         | Highlight after the response | Committed selection |
| -------------------------------- | ---------------------------- | ------------------- |
| Original parent                  | None                         | None                |
| Historical reference and Minimal | Alabama                      | None                |
| Mechanical and Hybrid            | Alaska                       | Alaska              |

No implementation selected a disabled option. Salt [documents that disabled options cannot be selected](../../../site/docs/components/combo-box/examples.mdx#disabled-option). The guide does not settle whether automatic highlighting after a delayed response must skip a disabled match. Ask the owner to clarify that case before scoring it. The probe came from reviewing these drafts and had no weight in the decision.

## How to read the evidence

The [protocol](./protocol.md) and [short guide](./guide.md) were committed in `bd6180b43` before dispatch. The guide is the exact candidate file, so its relative links assume placement at the repository root. The [long guide](https://github.com/jpmorganchase/salt-ds/blob/75c81f825d6499546f19224ca791ae58ae7e0773/AGENTS.md) includes the later Biome correction. These were controlled snapshots using the same product and dependency versions within each trio. Comparing branch tips directly would also have compared different product fixes.

The [attempt ledger](./attempts.csv) can be read directly from a clone. Each row covers one fresh session.

- `grade` records the original outcome. `scope` means the validator rejected the submission. `decision` keeps the Toolbar case out of the repair totals.
- `probe` identifies direct replay, a separate replay with only documentation omitted, or no candidate. `unresolved` counts remaining original failures. `lost` counts regressions among passing controls. Blank cells mean no replay. A Toolbar replay always leaves the acceptance decision open.
- `writerProof` records a matching observed failure and pass with a committed regression test and changeset. `tools` lists specialised tools observed in addition to ordinary Git, search and test commands. `native` means only standard tools were observed. `added` and `deleted` cover production code alone.
- `startTree` and `writer` identify local snapshot trees and submissions. The SHA-256 columns fingerprint the local Git diff, evaluator record and selected before and after evidence. The raw files, browser traces and trial commits stayed local. The ledger supports recounting. Independent verification of a raw receipt requires the retained local files.

Each trio ran in separate clones with one local baseline commit and no remote. Sessions shared a Linux host with Node 24.19, Yarn 4.19, React 18.3.1 and Chromium 154. Network access was unnecessary for the tests. Access boundaries between sessions relied on instructions and self-report. Some trios overlapped and browser launches needed local sandbox permission. Timings include those waits. No writer received coaching, a maintainer answer or another candidate's results.
