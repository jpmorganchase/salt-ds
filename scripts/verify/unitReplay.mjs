import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import {
  closeSync,
  cpSync,
  globSync,
  mkdirSync,
  mkdtempSync,
  openSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  assertSameCandidate,
  baselineSha,
  candidateState,
  extractPackageSources,
  git,
} from "../sourceBaseline.mjs";
import { hashFile } from "./integrity.mjs";

// A shared spec can reproduce several defects on the base. All must pass
// on the candidate, and the named control must already pass on the base.
export function unitOutcome(criteria, report, exitCode, file, before) {
  const { target, preserve, message } = criteria;
  assert.equal(exitCode, before ? 1 : 0, "Unexpected Vitest exit");
  assert.equal(report.success, !before);
  assert.equal(report.testResults.length, 1);
  const [suite] = report.testResults;
  assert.equal(path.resolve(suite.name), file);
  const tests = new Map();
  let failures = 0;
  for (const test of suite.assertionResults) {
    const name = [...test.ancestorTitles, test.title].join(" > ");
    assert.ok(!tests.has(name), `Duplicate test: ${name}`);
    assert.ok(
      ["passed", "failed"].includes(test.status),
      `Inactive test: ${name}`,
    );
    tests.set(name, test);
    if (test.status === "failed") failures++;
  }
  assert.equal(tests.size, report.numTotalTests);
  assert.equal(failures, report.numFailedTests);
  assert.equal(tests.size - failures, report.numPassedTests);
  assert.equal(failures > 0, before);
  assert.equal(tests.get(preserve)?.status, "passed", `Control: ${preserve}`);
  const test = tests.get(target);
  assert.equal(test?.status, before ? "failed" : "passed", `Target: ${target}`);
  if (before) {
    assert.equal(test.failureMessages.length, 1);
    const [failure] = test.failureMessages;
    assert.match(failure, /^AssertionError:/);
    assert.ok(
      failure.split(/\n\s+at /, 1)[0].includes(message),
      "Wrong assertion",
    );
  }
  return {
    name: target,
    status: test.status,
    failure: test.failureMessages[0],
    exitCode,
    tests: [...tests.keys()].sort(),
  };
}

function replay(criteriaFile, output) {
  const input = readFileSync(criteriaFile);
  const criteria = JSON.parse(input);
  const { task, base, file, target, preserve, message } = criteria;
  assert.ok(
    [task, base, file, target, preserve, message].every(
      (value) => typeof value === "string" && value.trim(),
    ),
    "Incomplete unit criteria",
  );
  assert.notEqual(target, preserve);
  assert.equal(
    criteria.preserveFile ?? file,
    file,
    "Use a control in the same unit spec",
  );
  assert.match(
    file,
    /^packages\/[\w-]+\/src\/__tests__\/(?:[\w-]+\/)*[\w.-]+\.spec\.ts$/,
  );
  assert.equal(baselineSha(base), base, "Use the full base SHA");
  const candidate = candidateState();
  assert.equal(candidate.dirty, false, "Dirty candidate");
  assert.notEqual(candidate.head, base, "Expected a repair after the base");
  assert.equal(git("merge-base", base, candidate.head).trim(), base);
  git("ls-files", "--error-unmatch", "--", file);
  const testSha256 = hashFile(file);
  const dir = path.resolve(output);
  mkdirSync(dir);

  function run(phase, cwd) {
    const testFile = path.join(cwd, file);
    const out = path.join(dir, phase);
    const results = path.join(out, "results.json");
    mkdirSync(out);
    assert.equal(hashFile(testFile), testSha256, "Changed unit spec");
    const log = openSync(path.join(out, "run.log"), "wx");
    let result;
    try {
      result = spawnSync(
        process.execPath,
        [
          path.resolve("node_modules/vitest/vitest.mjs"),
          "run",
          file,
          "--reporter=json",
          "--outputFile",
          results,
        ],
        { cwd, stdio: ["ignore", log, log], timeout: 180000 },
      );
    } finally {
      closeSync(log);
    }
    if (result.error) throw result.error;
    assert.equal(hashFile(testFile), testSha256, "Changed unit spec");
    return unitOutcome(
      criteria,
      JSON.parse(readFileSync(results)),
      result.status,
      testFile,
      phase === "before",
    );
  }

  // Use the same test tree and module resolution on both sides. Only
  // production sources come from the base commit.
  mkdirSync(".vitest", { recursive: true });
  const root = mkdtempSync(path.resolve(".vitest/unit-"));
  let before;
  try {
    extractPackageSources(root, base);
    for (const entry of globSync([
      "package.json",
      "tsconfig*.json",
      "vite.config.ts",
      "packages/*/package.json",
      `${file.split("/__tests__/")[0]}/__tests__`,
    ])) {
      cpSync(entry, path.join(root, entry), { recursive: true });
    }
    before = run("before", root);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
  const after = run("after", process.cwd());
  assert.deepEqual(after.tests, before.tests, "Different test inventories");
  assert.deepEqual(readFileSync(criteriaFile), input, "Changed criteria");
  assertSameCandidate(candidate);
  const summary = path.join(dir, "summary.json");
  writeFileSync(
    summary,
    `${JSON.stringify(
      {
        task,
        base,
        ...candidate,
        file,
        target,
        preserve,
        message,
        testSha256,
        before,
        after,
      },
      null,
      2,
    )}\n`,
    { flag: "wx" },
  );
  console.log(summary);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [criteria, dir, ...extra] = process.argv.slice(2);
  if (!criteria || !dir || extra.length)
    throw new Error(
      "Usage: node scripts/verify/unitReplay.mjs <criteria.json> <new-output-dir>",
    );
  replay(criteria, dir);
}
