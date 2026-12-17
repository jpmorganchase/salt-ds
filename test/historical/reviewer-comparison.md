# Does a second agent improve Salt repairs?

**Keep a read-only reviewer for the next pilot on selection and date handling.** Measure its cost before making it the default. Reviewers raised 11 reproducible findings across nine scenarios. The writers fixed all 11. None changed the result on the frozen checks.

## Frozen comparison

All 24 pairs tied. Both writers passed in 20 pairs. Both missed the same requirement or compatibility check in the other four. The independent evaluator scored all 11 changed drafts as passing before and after review.

| Measure                                             | With review | Without review |
| --------------------------------------------------- | ----------: | -------------: |
| Final candidates passing all frozen checks          | 20/24 (83%) |    20/24 (83%) |
| Passing after excluding the unresolved Toolbar task | 20/22 (91%) |    20/22 (91%) |
| Historical failures repaired                        |       86/88 |          86/88 |
| Previously passing checks preserved                 | 1,820/1,822 |    1,820/1,822 |

The last two rows count individual checks across repetitions and time zones. Each task has equal weight in the first two rows. The sample contains 12 distinct tasks.

Use the [per-attempt results](./reviewer-attempts.csv) to compare each pair. Each row records the candidate commit, its check counts and the SHA-256 of the evidence record. Rows ending in `-initial` are the eleven pre-review commits, outside the 48 final scores. The reviewer and decision columns use 1 for yes and 0 for no. Candidate commits belong to disposable writer repositories. The evidence archive contains their patches and handovers.

**Toolbar (K2)** stays `awaiting human` regardless of score. The task asks for Status, the first control to return. The historical test expects Filter A, the group's first control. It stayed visible. Keep both interpretations visible until a maintainer chooses.

**Tree (S3)** checks first render and callback ordering across branches. This second trial includes the compatibility check discovered during the [first trial](./results.md). Both reviewers missed the ordering issue. Preserve this check in the evaluator.

## What review added

The evaluator reran nine extra scenarios on the historical fixes, Salt at `22009647b`, all four final candidates for each relevant task and the available pre-review commits. The review arm passed 1 of 18 such checks before review and 12 of 18 afterwards. The other arm passed 2 of 18. All 11 changes turned a failure into a pass. No previously passing probe regressed. The remaining 13 reviewers reported no finding. **Reviewers supplied the scenarios**, so these numbers measure follow-through on their findings. Use fresh issues to estimate the broader benefit. The nine scenarios span six tasks. Eight also failed on the historical fixes and seven failed on Salt at `22009647b` in the pinned harness.

| Extra check | Input and expected outcome                                                                                               | Observed on Salt                                                   | Final passes with review | Without |
| ----------- | ------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------ | -----------------------: | ------: |
| S2          | Click Zero without focusing it in an uncontrolled pair with no default. Zero should be the sole tab stop.                | One remains the tab stop. Both reviewed drafts originally had two. |                      2/2 |     0/2 |
| S1          | Dismiss the first tab with focus on the body and a button that prevents focus. Focus should move to the neighbour.       | Pass                                                               |                      1/2 |     1/2 |
| S1b         | Remove Loans before disabled Checks and enabled Tx. Report `onChange(null, "Tx")` once.                                  | `onChange(null, "Checks")`                                         |                      2/2 |     0/2 |
| S4          | Type `a`, tap Shift, load Alpha and Beta, then press Enter. Commit Alpha.                                                | No selection                                                       |                      1/2 |     0/2 |
| S4b         | Hide Alpha with `display: none` before loading the results. Enter should commit visible Beta.                            | Alpha                                                              |                      1/2 |     0/2 |
| D1          | Havana host, New York display, `2025-03-09T05:30Z`. Expect `00:30 -05:00`.                                               | `01:30 -04:00`                                                     |                      2/2 |     0/2 |
| D2          | Sydney host, Lord Howe display. Add 1 ms to `2025-10-04T15:29:59.999Z`. Expect `02:30 +11:00`.                           | `03:30 +12:00`                                                     |                      1/2 |     0/2 |
| D2b         | New York host and display. Add one calendar day and one hour to noon on 8 March 2025. Expect 13:00 the next day.         | Pass                                                               |                      1/2 |     1/2 |
| D3          | New York host. From a system-local 01:30 on 4 November 2024 subtract a day, retaining the valid offset. Expect `06:30Z`. | `05:30Z`                                                           |                      1/2 |     0/2 |

These are proposed regression cases. Confirm the intended behaviour before adding them as acceptance checks. Test the date fixes across host zones before considering implementation changes. Several drafts rely on Day.js internals. The browser probes ran in Chromium, including the simulated no-focus interactions.

## Experiment and limits

- We used [the offline evaluator](./README.md) and the same 12 tasks as the first trial. Each task had two pairs of fresh writers, one with review and one without per pair. A seeded shuffle (1325) varied order and balanced which arm started first. Both arms had self-review and a budget of one patch and two repairs.
- Each writer received one local Git repository, the task, pinned dependencies and no remote. A fresh read-only reviewer inspected each assigned draft once, with access to its own tests and logs. The writer could use remaining repairs on concrete feedback. Evaluator checks stayed separate. Role separation relied on instructions on a shared machine.
- A workspace interruption affected six writers (`w38`, `w41`–`w45`). Fresh agents resumed the same tasks, edits and logs. One unfinished evaluator batch was restarted. All 48 assignments remained in the denominator.
- Each handover refers to scoped verification. We did not measure active human minutes, monetary cost or time savings. The trial did not run full CI per candidate, replay a customer app, grant acceptance or observe releases. The general [readiness checker](../readiness.md) was exercised separately on a local Mega Menu example.
