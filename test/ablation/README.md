# Does the writer need the extra guidance?

For ToggleButtonGroup, start with the **brief alone**. In this small trial all nine writers produced the same fix. Supplying two additional documentation pages bought no extra passing checks. Keep the public docs and the keyboard regression tests. Try a different, less explicit task before changing guidance elsewhere.

## Inspect the pilot from a clone

From the Salt root with Node.js 24+ and Git history, run this offline.

```sh
node test/ablation/pilot/check.mjs
```

The command checks the archived [scorecard](./pilot/scorecard.json) and [plan](./pilot/plan.json), reconstructs the common submission from Git and recalculates the recommendation. The archive contains no private chats, raw browser reports or traces. Only the original evaluator can recheck those files.

| Material given to each writer            | TASK.md bytes | All 36 checks passed | Regressions |
| ---------------------------------------- | ------------: | -------------------: | ----------: |
| Repair brief                             |           427 |                  3/3 |           0 |
| Brief plus keyboard section              |         2,121 |                  3/3 |           0 |
| Brief plus accessibility and usage pages |         5,204 |                  3/3 |           0 |

**What was tested.** [S2b](../historical/cases.json) replays [the Table Variants defect](../journeys/README.md) at the component boundary. In Chromium on React 18.3.1 the parent failed both re-entry assertions. The reference and every submission restored the selected tab stop and the first enabled fallback for a disabled selection, including the consumer blur callback. All kept the other 34 checks green. The evaluator captured 396 traces across the parent, reference and nine submissions.

**Limits.** The brief already names the expected focus target. Nine fresh contexts used the same agent on a shared host, with access limited by instructions and checked by writer self-report. Each reported opening only the four files supplied. All nine files matched the reference minus a comment. This gives one distinct solution to one task. The score measures browser behaviour, with no claim about general code quality, model comparison, time saved or statistical significance.

## Run a new comparison

Use one client for the whole trial. Keep model, tools, time budget and read permissions constant. Vary only the material in `TASK.md`. Avoid testing changes to safety or approval requirements.

1. In a trusted checkout, create a private trial outside the repository. Preparation needs only Git, Node.js 24+ and the branch history. Retain the printed plan digest independently before starting any writer. It binds the source, prompts, assignments, decision rule and checker.

   ```sh
   trial="$(mktemp -d)/trial"
   plan=$(node test/ablation/run.mjs prepare "$trial")
   echo "$plan"
   ```

2. Give each of nine **fresh** sessions only its own directory under `$trial/packets/01` through `09`. The private plan shuffles the three conditions within each block of three. Keep it, other packets, Git history, tools with outside access and the answer key out of reach. Use the same request each time.

   > Read TASK.md and the supplied files. Edit only ToggleButtonGroup.tsx. Work only in this directory without Git, network, other agents or test runs. Report what you opened and any outside information seen.

3. Collect all submissions before sharing any scores. Review the access record for each slot. In the evaluator's `$trial/audit.json`, replace each `pending` with `clean` only after checking it. Record leaks as `leak`. Missing or compromised sessions invalidate the comparison. Keep unsuccessful attempts. An unchanged submission still gets graded.

4. Review the submitted code before executing it. Use an isolated host with local data, no credentials or external writes, Salt dependencies already installed, tar and Chrome or Chromium. Hashes do not isolate untrusted code. Run from the same trusted revision with the retained plan digest.

   ```sh
   node test/ablation/run.mjs run "$trial" "$plan"
   ```

   This creates fresh source trees with the [historical harness](../historical/README.md), runs the two controls, then substitutes only each submitted component. Each run gets identical hidden tests. The scorer checks the named test inventory, pinned failures, exits and passing controls before joining results to guidance levels. A missing result, changed input or interrupted run invalidates the trial. Use a fresh directory for a new comparison.

5. Retain the returned `digest` separately as `score`. Recompute the score from the retained submissions, reports and traces without launching Chromium.

   ```sh
   node test/ablation/run.mjs check "$trial" "$plan" "$score"
   ```

**Decision.** Exclude a condition if any previously passing check regressed or fewer than two of its three attempts passed every check. Prefer the most complete passes, then the shortest prompt in bytes. With no qualifying condition the result is `inconclusive`. A successful command means the comparison completed. It never changes a rule, approves a candidate or grants permission to ship.

For earlier raw evidence use the checkout that generated it. The pilot used the evaluator in `2a78d8662`. The later version starts the operator audit at `pending` and rejects links before reading submissions.
