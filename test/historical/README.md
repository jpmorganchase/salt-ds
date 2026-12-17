# Salt historical repair trial

Use this offline exercise to measure whether a writer can reproduce and repair a known defect while preserving nearby behaviour. The evaluator owns the tests and the reference implementation. A passing score gives a maintainer evidence for one task. It grants no permissions or approval.

See the [first 12 repairs](./results.md), [paired reviewer experiment](./reviewer-comparison.md) and [three-way clean-clone comparison](./three-way/README.md) for results and limits.

## Prepare one assignment

From a trusted Salt checkout, use Node.js 24+, Git, tar, the local history named in [cases.json](./cases.json), a populated Yarn cache and a local Chromium installation. Run this command from the repository root.

```sh
work=$(node test/historical/prepare.mjs K1)
cat "$work/TASK.md"
```

The command prints a fresh directory on stdout. It installs the pinned dependencies from the cache with network access disabled for Yarn. Salt's tooling and other packages come from `f82b0fc2d`. The affected package's source, tests and available stories come from the parent of the historical fix. The command checks their Git tree IDs. It omits release notes, the workflow plan and the answer manifest.

Give the writer access only to this directory. It has one baseline commit on `main`, an `attempt` branch and no remote. Filesystem isolation is a host responsibility. In the trial, fresh agents shared a machine and were directed to use only their assigned repositories. They received task summaries separately. The CLI adds the same scenarios in `TASK.md`.

The writer reproduces the failure, adds a regression test, makes an initial patch with up to two repairs, adds a changeset and commits locally. Record its handover before exposing any evaluator results.

## Replay and check a committed repair

Run from a **separate trusted Salt checkout** with the pinned dependencies already installed. Use an isolated host with local test data and no credentials or external write access. The evaluator executes candidate production code. Separate Git histories and checksums provide no sandbox. The host must keep the evaluator, dependencies and retained digests outside the writer's control.

After the writer commits, choose an unused output directory. Substitute the path to the assigned repository if switching shells.

```sh
out=$(mktemp -d)
node test/historical/evaluate.mjs run K1 "$out/trial" "$work" > "$out/receipts.jsonl"
cat "$out/receipts.jsonl"
```

The evaluator uses three fresh source directories per case. It takes the parent and the reference implementation from Git and copies only changed production blobs from the writer onto the parent. It excludes the writer's tests and changesets. It rejects a dirty writer, a different starting package, changes outside scope and non-regular production files. Additional writer directories for the same case share the two control runs. The results under `trial/1`, `trial/2` and so on follow argument order.

Each phase uses identical test inputs. Chromium produces one trace per active test. Date runs cover UTC and New York with a fixed winter clock. Version 2 includes the Tree callback order control. The original [results](./results.md) retain their original score. K2 always reports `awaiting human` until the focus requirement is resolved, including when the candidate matches the reference.

Keep the receipt with the evaluator. Each line identifies a record by its SHA-256 digest. Recheck using **that retained value**, never a digest recomputed from the submitted record.

```sh
digest=$(node -p 'JSON.parse(require("node:fs").readFileSync(process.argv[1], "utf8").trim().split("\n")[0]).digest' "$out/receipts.jsonl")
node test/historical/evaluate.mjs check K1 "$out/trial/1" "$work" "$digest"
```

Both commands return zero only for `checks passed`. A failed comparison or pending decision returns a JSON result and exits nonzero. A missing receipt, interrupted process or integrity error invalidates the run. The checker re-reads Git state, criteria, frozen tooling and report contents, including traces, then recalculates the score. A historical result covers only the frozen checks. For a real component change use [the readiness checker](../readiness.md) with independently collected regression, verification and review evidence.

## Compare archived reports

Version 2 receipts bind the entire case manifest and evaluator. Recheck with the original trusted revision. The [S2b guidance pilot](../ablation/README.md) was added separately after the first 12 cases. For receipts created immediately before that addition the earlier manifest is available at `b802034b1`.

For version 1 archives, `node test/historical/score.mjs K1 scores/K1` compares named assertions, exits, counts and the baseline fingerprint. This diagnostic accepts arbitrary input reports and marks its output `verified: false`. Use the evaluator above to establish which candidate produced the results.
