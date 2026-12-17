# ToggleButtonGroup review in Table Variants

**DEMO-910** tests a keyboard journey in the site's [Table Variants example](../../site/src/examples/table/Variants.tsx). The table has two controlled groups. Selecting a variant changes the table. Arrowing to a different option previews it without selecting it. After leaving the group, Shift+Tab should return to the active choice under Salt's [keyboard contract](../../site/docs/components/toggle-button/accessibility.mdx).

An independent reviewer tried this while changing the divider. A second run reproduced the finding and isolated it to leaving the group. The issue also occurred without touching Divider. The [component fix](https://github.com/jpmorganchase/salt-ds/commit/e94c6067e) restores the tab stop on exit. The earlier [DEMO-902 exercise](../tasks/README.md) covers activation without focus.

| Before · `999faf4a5`                                      | After · `b58ae5677`                            |
| --------------------------------------------------------- | ---------------------------------------------- |
| ![Secondary selected but focus on Tertiary](./before.png) | ![Secondary selected and focused](./after.png) |
| Shift+Tab focused **Tertiary**.                           | Shift+Tab focused **Secondary**.               |

These are historical Chromium captures from `probe Secondary ArrowRight`. The dotted outline indicates focus. Both runs kept the Secondary table style and Divider off. Generate fresh evidence for any decision.

## Try it from a clone

In a clean checkout with branch history, Git and Node.js 24+, run the following from the Salt root. This prints the exact commits, recipe and reviewer brief without installing packages or contacting a service.

```sh
node test/journeys/toggle.mjs plan
```

For browser work, use a prepared checkout with Salt dependencies, tar and Chrome or Chromium. A build warning alone is fine. Stop if dependencies or a browser are unavailable. You can still compare the source, contract and captures above.

```sh
node scripts/verify/doctor.mjs
node test/journeys/toggle.mjs run
```

The command bundles the same consumer against each commit's Salt sources. It starts a loopback server on a free port at `/table/variants`, restricts browser requests to that page and tears it down afterwards. The local shell mounts the real site example with a button before it. This covers the consumer interaction in isolation. A separate customer app or the full Next.js site still needs its own replay.

The first run activates Secondary without moving focus. Tab must reach Secondary. ArrowRight previews Tertiary. Tab reaches Divider and Shift+Tab should return to Secondary. Each phase records the selected values, focus, tab stops and table classes. The checker requires the precise historical failure and the corrected outcome.

## Request one independent review

Use one agent client throughout. For this assignment ask a fresh read-only reviewer in the same client, or an independent person, to work from the same commit in a clean checkout. Keep the writer's reasoning and results out of the brief. Allow writes to disposable evidence only.

> Review the Table Variants keyboard flow. Read the contract and run `node test/journeys/toggle.mjs plan`. Choose a probe from the brief. Try to break the fix. Return the tested commit, command, expected and observed behaviour, trace paths and any unanswered product question. Report zero verified findings when appropriate. Keep the source unchanged.

For example, this probe selects Secondary by keyboard, previews Tertiary, turns Divider off and reactivates Secondary without taking focus from Off, then presses Shift+Tab.

```sh
node test/journeys/toggle.mjs probe Secondary ArrowRight
```

The reviewer can choose Secondary or Tertiary and ArrowLeft or ArrowRight, including wraparound. For a new finding, the lead reruns the probe from a clean checkout, compares it with the contract and records a regression test for a confirmed defect. Keep other concerns separate. A self-run probe is useful for debugging. It cannot establish independent review.

## Check the evidence

Keep the printed SHA-256 separately. Each command writes a new `.verification/table-*/summary.json`, plus `before/` and `after/` directories containing `focus.png` and `trace.zip`. Use the paths and digests from that run.

```sh
node test/journeys/toggle.mjs check app <summary.json> <digest>
node test/journeys/toggle.mjs check probe <summary.json> <digest>
yarn playwright show-trace <path/to/trace.zip>
```

For a full component handover, start the [task](../tasks/table-variants.json) once and use the revision from status. The replay and local gate are separate from the two app runs.

```sh
node scripts/task.mjs start test/tasks/table-variants.json
node scripts/task.mjs run DEMO-910 1
node scripts/task.mjs status DEMO-910
```

Run the printed verification command. A trusted operator [seals and checks the component](../readiness.md#seal-and-check) with the absolute `criteriaFile` and the replay summary from status. After rechecking the two app receipts, include their respective `app` and `probe` objects in the operator's decision file alongside the component seal digest. The checker validates the evidence for each role again. Keep CI and verification approval pending until independently confirmed. The receipts bind bytes to a commit. The host and maintainer establish who performed the review.
