import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { baselineSha, git } from "../../scripts/sourceBaseline.mjs";
import {
  checkDigest,
  hashFile,
  inventory,
  sha256,
} from "../../scripts/verify/integrity.mjs";
import cases from "./cases.json" with { type: "json" };
import { readReport, score } from "./score.mjs";
import { harness, packageName, packagePaths } from "./snapshot.mjs";

// Only committed production blobs enter the replay. Never check out a writer's
// runner, tests, links or Git configuration in the evaluator's source tree.
export function candidate(id, repo, source) {
  assert.ok(Object.hasOwn(cases, id), "Unknown case");
  const parent = baselineSha(`${cases[id].fix}^`);
  const local = (...args) => git("-C", repo, ...args);
  const revision = (ref) => local("rev-parse", "--verify", ref).trim();
  const base = revision("refs/heads/main");
  const head = revision("HEAD");
  assert.equal(
    local("status", "--porcelain", "--untracked-files=all"),
    "",
    "Dirty writer",
  );
  assert.equal(
    local("merge-base", base, head).trim(),
    base,
    "Unrelated candidate",
  );
  for (const file of packagePaths(id, parent)) {
    assert.equal(
      revision(`${base}:${file}`),
      git("rev-parse", `${parent}:${file}`).trim(),
      "Wrong starting tree",
    );
  }
  const prefix = `packages/${packageName(id)}/src/`;
  const files = local("diff", "--no-renames", "--name-only", "-z", base, head)
    .split("\0")
    .filter(Boolean);
  const production = [];
  const unscoredDocs = [];
  for (const file of files) {
    if (
      file.startsWith(`${prefix}__tests__/`) ||
      /^\.changeset\/[^/]+\.md$/.test(file)
    )
      continue;
    // Only edits to a named, existing page qualify. The commit binds its
    // contents for review, but no writer MDX enters the test environment.
    if (cases[id].unscoredDocs?.includes(file)) {
      const original = git("ls-tree", parent, "--", file);
      assert.ok(
        original.startsWith("100644 blob ") &&
          local("ls-tree", base, "--", file) === original,
        `Wrong starting page: ${file}`,
      );
      assert.ok(
        local("ls-tree", head, "--", file).startsWith("100644 blob "),
        `Expected regular file: ${file}`,
      );
      unscoredDocs.push(file);
      continue;
    }
    assert.ok(
      file.startsWith(prefix) &&
        /^[\w./-]+\.(tsx?|css)$/.test(file) &&
        !file.split("/").includes(".."),
      `Outside the trial scope: ${file}`,
    );
    const entry = local("ls-tree", head, "--", file);
    assert.ok(
      !entry || entry.startsWith("100644 blob "),
      `Expected regular file: ${file}`,
    );
    production.push(file);
    if (!source) continue;
    const dest = path.join(source, file);
    if (!entry) {
      rmSync(dest);
    } else {
      const blob = execFileSync(
        "git",
        ["-C", repo, "cat-file", "blob", `${head}:${file}`],
        { env: { ...process.env, GIT_NO_LAZY_FETCH: "1" } },
      );
      mkdirSync(path.dirname(dest), { recursive: true });
      writeFileSync(dest, blob);
      checkDigest(sha256(blob), readFileSync(dest));
    }
  }
  assert.ok(production.length, "Missing production change");
  return { base, head, production, unscoredDocs };
}

export function criteria(id) {
  const spec = cases[id];
  assert.ok(Object.hasOwn(cases, id), "Unknown case");
  const inputs = [
    "test/historical/cases.json",
    "test/historical/snapshot.mjs",
    "test/historical/replay.mjs",
    "test/historical/score.mjs",
    "test/historical/evaluate.mjs",
    "test/historical/evidence.mjs",
    "scripts/verify/integrity.mjs",
    "scripts/verify/runtime.mjs",
    "scripts/sourceBaseline.mjs",
    "scripts/browserTrace.mjs",
    "test/historical/fixtures/treeInitial.tsx",
    "test/historical/date.config.mjs",
    "test/historical/fixtures/clock.mjs",
    "yarn.lock",
  ];
  return {
    version: 3,
    id,
    harness,
    parent: baselineSha(`${spec.fix}^`),
    reference: spec.fix,
    inputs: Object.fromEntries(inputs.map((file) => [file, hashFile(file)])),
  };
}

export function grade(id, dir) {
  const result = score(id, (phase, env) => readReport(dir, phase, env), true);
  const decision = cases[id].decision;
  return {
    ...result,
    status: decision
      ? "awaiting human"
      : result.passed
        ? "checks passed"
        : "failed",
    ...(decision && { decision }),
  };
}

// The trusted evaluator supplies the digest out of band. Recompute identity
// and the score from the current checkout before handing anything over.
export function check(id, repo, dir, digest) {
  const bytes = readFileSync(path.join(dir, "record.json"));
  checkDigest(digest, bytes);
  const record = JSON.parse(bytes);
  assert.deepEqual(record.criteria, criteria(id), "Changed criteria");
  assert.deepEqual(record.candidate, candidate(id, repo), "Changed candidate");
  const reports = path.join(dir, "reports");
  assert.deepEqual(inventory(reports), record.files, "Changed evidence");
  const result = grade(id, reports);
  assert.deepEqual(result, record.result, "Changed score");
  return { ...result, unscoredDocs: record.candidate.unscoredDocs };
}
