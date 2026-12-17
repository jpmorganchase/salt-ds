# Salt clean-clone exercise

**A fresh agent diagnosed the ToggleButtonGroup report with Git and Node alone.** Browser proof needs installed packages and Chromium. The same agent resumed after an offline install without spending an attempt on setup. A second agent repaired a historical InteractableCard defect without seeing the answer.

## ToggleButtonGroup · DEMO-902

We used the [single-agent exercise](./README.md) in a single-branch clone from GitHub, fast-forwarded before the first session to `ba0c46335b47aa0bcc90a2d5fd9f2de27357ca3f`. The clone contained no previous journal, package cache, installed dependencies or evidence. The agent used the [shared guide](../../AGENTS.md) and the exercise prompt. Because the prompt names the commands, this run measures whether the agent can follow the procedure.

| Stage            | Observed result                                                                                                                                                                                                                                                                    | Journal                                |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------- |
| Clone only       | Triage ranked the [assigned suite](../../packages/core/src/__tests__/__e2e__/toggle-button-group/toggle-button-group.browser.test.tsx#L465) first. Doctor found 120 missing dependencies. The browser probe stopped at the missing `ci-info` import. No browser result or attempt. | `reproducing`, revision 1, 3 remaining |
| Offline setup    | The operator used the Yarn command printed by doctor without a global Yarn installation. The install used a pre-populated external cache with `YARN_ENABLE_NETWORK=0`, `--immutable --immutable-cache --mode=skip-build`.                                                          | Same revision and budget               |
| One replay       | On `bc5896d07`, activation without focus left One tabbable. Tab indices were `[0, -1]` instead of `[-1, 0]`. The assertion failed before the Tab keypress. On the candidate, focus stayed outside during activation and Tab reached Zero.                                          | `replayed`, revision 3, 2 remaining    |
| Separate control | The trace showed Shift+Tab reaching Alert while disabled Home remained checked. Tab then reached After. One test passed, 35 skipped.                                                                                                                                               | Unchanged                              |

The [implementation](../../packages/core/src/toggle-button-group/ToggleButtonGroup.tsx#L173) synchronises the tab stop with selection without moving DOM focus. The [disabled selection test](../../packages/core/src/__tests__/__e2e__/toggle-button-group/toggle-button-group.browser.test.tsx#L508) is outside the single-target replay. All three trace archives passed integrity checks. Diagnosis took 26 seconds and the resumed exercise took 87 seconds. Setup time is excluded. No manual correction or tracked edit was needed.

## InteractableCard · K1

**The three original submissions and a fresh repair each passed all five checks with their documentation edits intact.** We matched the starting tree, writer commit and binary diff SHA-256 to the [frozen ledger](../historical/three-way/attempts.csv). At `7f378fb56` all three failed scope validation on the card accessibility page. We also rechecked the 11 archived receipts at that revision, including the three diagnostic patches that omitted the page. The [original comparison](../historical/three-way/README.md) keeps its original scores.

[Version 3 of the evaluator](../historical/evidence.mjs) recorded the page for separate review. Only `InteractableCard.tsx` entered each replay. The parent failed all three explicit tab order checks and passed both disabled activation and default navigation controls. The reference passed all five. Each phase produced five traces. The evaluator did not render or assess the changed MDX.

**A fourth writer started from the historical parent.** We cloned a single-commit [prepared assignment](../historical/README.md#prepare-one-assignment) from `4327b5be1` and removed the remote. The writer received the approved [K1 brief](../historical/three-way/protocol.md#k1) and common request with no test paths or suggested verification commands. It found the guide, used local dependencies and submitted a regression test, implementation, changeset and page update in 8m 20s. The repair remained local to the exercise. A separate cold start at `ba0c46335` confirmed that the generated ticket now includes the same approval and identifies the editable page.

The writer observed three failing targets and three passing controls, then 54 passes across both card suites. Its first replay hit a polling timeout. It switched to direct assertions on the rendered attributes and kept asynchronous focus checks. A replay of the standalone case then proved the attribute was `0` instead of `-1` on the base and passed on the fix. An early evaluation stopped when the test amendment changed the writer commit. We discarded that run and evaluated the final submission after handover.

The [replay diagnostic](../../scripts/browserTrace.mjs) now explains why a timeout cannot prove the regression. We replayed the original timed-out test in a separate checkout and confirmed a nonzero exit with no success receipt. We also replayed DEMO-902 on `ff8871957` and confirmed the genuine assertion failure still produced a passing comparison.

## Evidence

K1 record digests below were rechecked with [the evaluator](../historical/README.md#replay-and-check-a-committed-repair) at `ff8871957`. Run the exercise on a new clone to generate fresh evidence. The fingerprints identify the retained local reports. They cannot recover the raw traces or private trial commits.

| Record or file              | Commit      | SHA-256                                                            |
| --------------------------- | ----------- | ------------------------------------------------------------------ |
| DEMO-902 replay summary     | `ba0c46335` | `5ed3e63b2ec27d32dae5fc6908f792ef12b7e99b216d283d5492d91d2c5ecc6d` |
| DEMO-902 control results    | `ba0c46335` | `c1cb9fcccc2a8b34778552330c897703e6d489e352ca4a7b66e8dad3c54b4e04` |
| DEMO-902 diagnostic recheck | `ff8871957` | `d747b3d5dd3cd11d0a321bdd91f8913e1c0c34ddbf56fbefdbaf8fa9c0330eed` |
| K1 writer replay summary    | `b2dbfbc14` | `030fb0625daa1f4323f4de18c800d9a2109ad89d534430028392f7fbeefc0750` |
| K1 evaluator · Hybrid       | `395a334cd` | `4f7af5a311f3b6447c210165d6966392e8fbc7ad3987e167a819951ce684ce11` |
| K1 evaluator · Minimal      | `71e398599` | `ef6cf3a938a8f877b197f1cbd0bbffedad0f0dfcecdce61aa563a998855c4db0` |
| K1 evaluator · Mechanical   | `d34843708` | `4f5713fb51c0a9a74e6d72268f48abefce288febb7e2223430cc1a79e447254c` |
| K1 evaluator · fresh writer | `b2dbfbc14` | `b19c2483233aca0cdf263f68c3aa1b446b5d263fc615fa512a78fa27ece0897f` |

Both exercises used fresh Codex GPT-6 sessions on a shared host with Node 24.19, Yarn 4.19, Chromium 154 and React 18.3.1. Workspace isolation relied on instructions. Cloning from GitHub required network access. The checks used local dependencies and no tracker. These results cover one client and browser. They cannot establish cross-client behaviour or release readiness.
