import assert from "node:assert/strict";
import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { inventory, sha256 } from "../../scripts/verify/integrity.mjs";
import { candidate, check, criteria, grade } from "./evidence.mjs";
import { replay } from "./replay.mjs";
import { snapshot } from "./snapshot.mjs";

function evaluate(id, dest, writers) {
  const frozen = criteria(id);
  const candidates = writers.map((repo) => candidate(id, repo));
  mkdirSync(dest);
  mkdirSync(".vitest", { recursive: true });
  const work = mkdtempSync(path.resolve(".vitest", "historical-"));
  let tests;
  function run(phase, output, revision, index) {
    const source = mkdtempSync(path.join(work, "phase-"));
    mkdirSync(output);
    snapshot(source, id, revision);
    if (phase === "candidate") {
      assert.deepEqual(
        candidate(id, writers[index], source),
        candidates[index],
        "Writer changed before replay",
      );
    }
    const hashes = replay(id, { phase, source, output });
    tests ??= hashes;
    assert.deepEqual(hashes, tests, "Frozen inputs differ between phases");
    rmSync(source, { recursive: true, force: true });
  }
  try {
    // The two controls are identical for every writer in this batch.
    const controls = path.join(dest, "1", "reports");
    mkdirSync(controls, { recursive: true });
    for (const phase of ["parent", "reference"]) {
      run(phase, path.join(controls, phase), frozen[phase]);
    }
    for (const [index, repo] of writers.entries()) {
      const dir = path.join(dest, String(index + 1));
      const reports = path.join(dir, "reports");
      if (index > 0) {
        mkdirSync(reports, { recursive: true });
        for (const phase of ["parent", "reference"]) {
          cpSync(path.join(controls, phase), path.join(reports, phase), {
            recursive: true,
          });
        }
      }
      run("candidate", path.join(reports, "candidate"), frozen.parent, index);
      const record = `${JSON.stringify(
        {
          criteria: frozen,
          candidate: candidates[index],
          tests,
          files: inventory(reports),
          result: grade(id, reports),
        },
        null,
        2,
      )}\n`;
      writeFileSync(path.join(dir, "record.json"), record, { flag: "wx" });
      report(id, repo, dir, sha256(record));
    }
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
}

function report(id, repo, dir, digest) {
  const result = check(id, repo, dir, digest);
  console.log(JSON.stringify({ dir, digest, ...result }));
  if (result.status !== "checks passed") process.exitCode = 1;
}

const [mode, id, output, ...args] = process.argv.slice(2);
if (mode === "run" && args.length) {
  evaluate(
    id,
    path.resolve(output),
    args.map((arg) => path.resolve(arg)),
  );
} else if (mode === "check" && args.length === 2) {
  report(id, path.resolve(args[0]), path.resolve(output), args[1]);
} else {
  throw new Error(
    "Usage: evaluate.mjs run <case> <new-output-dir> <writer>... | check <case> <run-dir> <writer> <digest>",
  );
}
