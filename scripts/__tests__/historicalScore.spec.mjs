import { expect, it } from "vitest";
import { compare, score } from "../../test/historical/score.mjs";

function report(status, control = "passed") {
  const count = (type) =>
    [status, control].filter((value) => value === type).length;
  const failed = count("failed");
  return {
    success: failed === 0,
    exitCode: failed ? 1 : 0,
    numTotalTests: 2,
    numFailedTests: failed,
    numPassedTests: count("passed"),
    numPendingTests: count("skipped"),
    testResults: [
      {
        name: "/tmp/run/packages/core/src/demo.spec.ts",
        assertionResults: [
          { fullName: "target", status },
          { fullName: "adjacent", status: control },
        ],
      },
    ],
  };
}

function replay(
  candidate,
  parent = report("failed"),
  reference = report("passed"),
) {
  return compare("K1", (phase) => ({ parent, reference, candidate })[phase]);
}

it("counts repairs separately from controls and rejects incomplete fixes", () => {
  expect(replay(report("passed"))).toMatchObject({
    passed: true,
    targets: 1,
    controls: 1,
  });
  expect(replay(report("failed"))).toMatchObject({
    passed: false,
    unresolved: [expect.stringContaining("target")],
  });
  expect(replay(report("passed", "failed"))).toMatchObject({
    passed: false,
    regressions: [expect.stringContaining("adjacent")],
  });
});

it("requires a genuine baseline failure and a green reference", () => {
  expect(() => replay(report("passed"), report("passed"))).toThrow(
    /reproduced failure/,
  );
  expect(() =>
    replay(report("passed"), report("failed"), report("failed")),
  ).toThrow(/reference test/);
});

it("rejects skipped, renamed or duplicate assertions even if totals agree", () => {
  expect(() => replay(report("skipped"))).toThrow(/skipped/);
  for (const fullName of ["other", "adjacent"]) {
    const changed = report("passed");
    changed.testResults[0].assertionResults[0].fullName = fullName;
    expect(() => replay(changed)).toThrow(/Missing/);
  }
});

it("requires both date hosts even when only New York reproduces the failure", () => {
  const result = compare("D1", (phase, env) =>
    report(
      phase === "parent" && env === "America_New_York" ? "failed" : "passed",
    ),
  );
  expect(result).toMatchObject({ passed: true, targets: 1, controls: 3 });
});

it("rejects internally consistent reports for a different task", () => {
  expect(() =>
    score("K1", (phase) => report(phase === "parent" ? "failed" : "passed")),
  ).toThrow(/Unexpected baseline/);
});

it("rejects inconsistent totals and matching skips in only one report", () => {
  expect(() => replay({ ...report("passed"), numPassedTests: 0 })).toThrow(
    /pass count/,
  );
  expect(() => replay({ ...report("failed"), success: true })).toThrow(
    /suite result/,
  );
  expect(() =>
    replay(report("passed"), report("failed"), report("passed", "skipped")),
  ).toThrow(/reference test/);
});

it("rejects a successful JSON report when the process failed", () => {
  expect(() => replay({ ...report("passed"), exitCode: 1 })).toThrow(
    /process exit/,
  );
});
