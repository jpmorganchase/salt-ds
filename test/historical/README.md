# Salt historical repair trial

Use this offline exercise to measure whether a writer can reproduce and repair a known defect while preserving nearby behaviour. The evaluator owns the tests and the reference implementation. A passing score gives a maintainer evidence for one task. It grants no permissions or approval.

## Prepare one assignment

From a trusted Salt checkout, use Node.js 24+, Git, tar, the local history named in [cases.json](./cases.json), a populated Yarn cache and a local Chromium installation. Run this command from the repository root.

```sh
work=$(node test/historical/prepare.mjs K1)
cat "$work/TASK.md"
```

The command prints a fresh directory on stdout. It installs the pinned dependencies from the cache with network access disabled for Yarn. Salt's tooling and other packages come from `f82b0fc2d`. The affected package's source, tests and available stories come from the parent of the historical fix. The command checks their Git tree IDs. It omits release notes, the workflow plan and the answer manifest.

Give the writer access only to this directory. It has one baseline commit on `main`, an `attempt` branch and no remote. Filesystem isolation is a host responsibility. In the trial, fresh agents shared a machine and were directed to use only their assigned repositories. They received task summaries separately. The CLI adds the same scenarios in `TASK.md`.

The writer reproduces the failure, adds a regression test, makes an initial patch with up to two repairs, adds a changeset and commits locally. Record its handover before exposing any evaluator results.

## Evaluate independently

Run in a disposable environment with test data. Keep credentials and external write access out of it. Use the same frozen tests and dependencies for three runs.

| Report directory | Production source                                          |
| ---------------- | ---------------------------------------------------------- |
| `parent`         | Parent of the recorded fix                                 |
| `reference`      | Recorded fix                                               |
| `candidate`      | Parent plus only the writer's committed production changes |

For a new run, prepare a clean copy for each phase. Replace only production sources under the affected package's `src`. Exclude the writer's tests, configuration and scripts. Verify the selected test file hashes match across runs. Save the process exit status, the candidate commit and the artifacts outside the writer's directory.

- **Keyboard and selection** — Use the test file from the recorded fix and the pattern in the manifest. Run `node scripts/traceComponents.mjs <file> <pattern>`. Retain each Playwright trace. Copy the run's `results.json` to `browser.json` in its phase directory. For S3, copy [the public Tree fixture](./fixtures/treeInitial.tsx) to `test/browser/treeInitial.browser.test.tsx` in all three copies and run both tests. It checks the first committed DOM before a later render can hide a failure.
- **Dates** — Use the recorded fix's `calendar.properties.spec.ts` and `dayjs.spec.ts` from `packages/date-adapters/src/__tests__`. Copy `test/historical/date.config.mjs` and `test/historical/fixtures/clock.mjs` from the evaluator into each copy. Run Vitest with `--config test/historical/date.config.mjs --reporter=json` under both `TZ=UTC` and `TZ=America/New_York`. Save `UTC.json` and `America_New_York.json` in each phase directory.

Keep the numeric process exit code beside each report, replacing the `.json` extension with `.exit`. For example, `candidate/browser.exit` contains `0` for a successful candidate. A process failure with green assertions invalidates that result.

Score the three sets of reports from the trusted checkout. For example, from the extracted trial evidence, `scores/K1` contains all three directories.

```sh
node test/historical/score.mjs K1 /path/to/scores/K1
```

A nonzero exit means the candidate missed a target, broke a control or the evidence was incomparable. The scorer checks named assertions, counts, reference results and the recorded baseline fingerprint. It ignores tests skipped in all three reports by the browser filter. The fingerprint binds the original names and outcomes to a case. The evaluator remains responsible for source identity, the reason for each failure and the integrity of the artifacts.
