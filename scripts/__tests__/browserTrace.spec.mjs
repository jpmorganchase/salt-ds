import { version } from "react";
import { expect, it } from "vitest";
import { checkOutcome } from "../browserTrace.mjs";
import { investigation, keyboardOutcome } from "../investigateComponents.mjs";

const file = "menu.browser.test.tsx";
const message = "Focus should move directly to Services";
const assertion = {
  name: "AssertionError",
  message: `${message}: expected [] to deeply equal ['Services']`,
};
const failed = { state: "failed", errors: [assertion] };
const passed = { state: "passed" };

function run(results, overrides) {
  const children = {
    allSuites: () => [],
    allTests: () =>
      [{ state: "skipped" }, ...results].map((result) => ({
        fullName: "Menu > ArrowRight",
        meta: () => ({
          salt: {
            browser: process.env.TEST_BROWSER ?? "chromium",
            react: version,
          },
        }),
        result: () => result,
      })),
  };
  return {
    modules: [{ relativeModuleId: file, children, errors: () => [] }],
    reason: results[0]?.state,
    unhandledErrors: [],
    traces: ["menu.trace.zip"],
    ...overrides,
  };
}

it("pairs a specific assertion failure with one passing test, ignoring skipped cases", () => {
  const before = checkOutcome(run([failed]), file, 1, message);
  const after = checkOutcome(run([passed]), file, 0);
  expect(before.failure).toEqual(assertion.message);
  expect(before.name).toEqual(after.name);
  expect([before.trace, after.trace]).toEqual([
    "before/menu.trace.zip",
    "after/menu.trace.zip",
  ]);
});

it("rejects a passing baseline, a different assertion, and non-assertion errors", () => {
  expect(() => checkOutcome(run([passed]), file, 0, message)).toThrow(
    /already passes/,
  );
  expect(() => checkOutcome(run([failed]), file, 1, "other")).toThrow(
    /different reason/,
  );
  const setup = { name: "Error", message };
  for (const errors of [[setup], [assertion, setup]]) {
    expect(() =>
      checkOutcome(run([{ state: "failed", errors }]), file, 1, message),
    ).toThrow();
  }
});

it("explains why a timed-out matcher cannot count as the baseline assertion", () => {
  const timeout = {
    name: "Error",
    message: `${message}: Matcher did not succeed in time.`,
  };
  expect(() =>
    checkOutcome(
      run([{ state: "failed", errors: [timeout] }]),
      file,
      1,
      message,
    ),
  ).toThrow(/AssertionError.*polling timeout.*direct assertion/);
});

it("rejects empty and ambiguous matches, even if Vitest exits successfully", () => {
  for (const tests of [[], [passed, passed]]) {
    expect(() => checkOutcome(run(tests), file, 0)).toThrow(
      /exactly one active test/,
    );
  }
});

it("rejects incomplete or inconsistent evidence", () => {
  for (const overrides of [
    { traces: [] },
    { traces: ["one.trace.zip", "two.trace.zip"] },
    { unhandledErrors: [new Error("browser crashed")] },
    { modules: [] },
    { reason: "interrupted" },
  ]) {
    expect(() =>
      checkOutcome(run([failed], overrides), file, 1, message),
    ).toThrow();
  }
  const suiteFailure = run([failed]);
  suiteFailure.modules[0].children.allSuites = () => [
    { errors: () => [assertion] },
  ];
  expect(() => checkOutcome(suiteFailure, file, 1, message)).toThrow(
    /suite error/,
  );
  expect(() => checkOutcome(run([passed]), "different.tsx", 0)).toThrow();
  expect(() => checkOutcome(run([passed]), file, 1)).toThrow();
  expect(() => checkOutcome(run([failed]), file, 1)).toThrow(
    /still reproduces/,
  );
});

it("compares a passing keyboard journey with a passing baseline", () => {
  const timeline = [{ event: "keydown", key: "Tab", trusted: true }];
  for (const phase of ["before", "after"]) {
    const result = keyboardOutcome(run([passed]), { file, phase, timeline });
    expect(result.trace).toBe(`${phase}/menu.trace.zip`);
  }
});

it("requires browser keyboard input even when the right assertion fails", () => {
  for (const timeline of [
    undefined,
    [],
    [{ event: "focusin", trusted: true }],
    [{ event: "keydown", trusted: false }],
  ]) {
    expect(() =>
      keyboardOutcome(run([failed]), {
        file,
        phase: "before",
        timeline,
        exitCode: 1,
        failure: message,
      }),
    ).toThrow(/keyboard input/);
  }
});

it("requires a baseline for an expected failure and rejects ambiguous comparisons", () => {
  const test = [
    "packages/core/src/__tests__/__e2e__/dialog/dialog.browser.test.tsx",
    "traps focus",
  ];
  expect(investigation(test)).toMatchObject({ before: null, after: null });
  for (const args of [
    ["--expect-failure", message],
    ["--before", "HEAD", "--expect-failure", " "],
    ["--before", "HEAD", "--after", "HEAD"],
    ["--after", ""],
  ]) {
    expect(() => investigation([...test, ...args])).toThrow();
  }
});
