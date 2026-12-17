import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import cases from "./cases.json" with { type: "json" };

// Compare independently generated Vitest reports. A run can have different
// absolute checkout paths but must exercise the same named assertions.
function inventory(report) {
  const tests = new Map();
  for (const { name, assertionResults } of report.testResults) {
    const file = name
      .replaceAll("\\", "/")
      .replace(/^.*\/(?=packages\/|test\/browser\/)/, "");
    for (const { fullName, status } of assertionResults) {
      const key = `${file} > ${fullName}`;
      assert.ok(
        fullName && !tests.has(key),
        `Missing or duplicate test name: ${key}`,
      );
      assert.ok(
        ["passed", "failed", "skipped"].includes(status),
        `Unexpected status for ${key}`,
      );
      tests.set(key, status);
    }
  }
  assert.equal(tests.size, report.numTotalTests, "Incomplete test inventory");
  const count = (status) =>
    [...tests.values()].filter((value) => value === status).length;
  assert.equal(
    count("passed"),
    report.numPassedTests,
    "Inconsistent pass count",
  );
  assert.equal(
    count("failed"),
    report.numFailedTests,
    "Inconsistent failure count",
  );
  assert.equal(
    count("skipped"),
    report.numPendingTests,
    "Inconsistent skip count",
  );
  assert.equal(
    report.success,
    report.numFailedTests === 0,
    "Inconsistent suite result",
  );
  assert.equal(
    report.exitCode,
    report.success ? 0 : 1,
    "Test process exit disagrees with the report",
  );
  return tests;
}

export function compare(id, read) {
  if (!Object.hasOwn(cases, id)) throw new Error(`Unknown trial case ${id}`);
  const environments = id.startsWith("D")
    ? ["UTC", "America_New_York"]
    : ["browser"];
  const baseline = createHash("sha256");
  let targets = 0;
  let controls = 0;
  const unresolved = [];
  const regressions = [];
  for (const env of environments) {
    const [parent, reference, candidate] = [
      "parent",
      "reference",
      "candidate",
    ].map((phase) => inventory(read(phase, env)));
    assert.ok(
      parent.size &&
        parent.size === reference.size &&
        parent.size === candidate.size,
      "Different test inventories",
    );
    // Bind the case to the original failing and passing tests on each host.
    // The reports are supplied by the evaluator, never by the writer.
    baseline.update(JSON.stringify([env, [...parent].sort()]));
    let executed = 0;
    for (const [key, before] of parent) {
      const test = `${env}: ${key}`;
      const fixed = reference.get(key);
      const actual = candidate.get(key);
      if (before === "skipped" && fixed === "skipped" && actual === "skipped")
        continue;
      assert.ok(
        before !== "skipped" &&
          fixed === "passed" &&
          actual &&
          actual !== "skipped",
        `Missing, skipped or invalid reference test: ${test}`,
      );
      executed++;
      if (before === "failed") {
        targets++;
        if (actual === "failed") unresolved.push(test);
      } else {
        controls++;
        if (actual === "failed") regressions.push(test);
      }
    }
    assert.ok(executed, `No active tests for ${env}`);
  }
  assert.ok(
    targets && controls,
    "Expected a reproduced failure and a passing control",
  );
  return {
    id,
    baselineSha256: baseline.digest("hex"),
    targets,
    controls,
    unresolved,
    regressions,
    passed: !unresolved.length && !regressions.length,
  };
}

export function score(id, read, replay = false) {
  const result = compare(id, read);
  assert.equal(
    result.baselineSha256,
    (replay && cases[id].replaySha256) || cases[id].baselineSha256,
    `Unexpected baseline for ${id}`,
  );
  return result;
}

export function readReport(dir, phase, env) {
  const base = path.join(dir, phase, env);
  return {
    ...JSON.parse(readFileSync(`${base}.json`, "utf8")),
    exitCode: JSON.parse(readFileSync(`${base}.exit`, "utf8")),
  };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [id, dir, ...extra] = process.argv.slice(2);
  if (!dir || extra.length)
    throw new Error(
      "Usage: node test/historical/score.mjs <case> <report directory>",
    );
  // Retain the original comparison for archived v1 results. A comparison
  // of arbitrary reports cannot attest to the origin of a candidate.
  const result = score(id, (phase, env) => readReport(dir, phase, env));
  console.log(JSON.stringify({ ...result, verified: false }, null, 2));
  if (!result.passed) process.exitCode = 1;
}
