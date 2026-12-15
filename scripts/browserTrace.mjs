import assert from "node:assert/strict";
import { mkdirSync, readdirSync } from "node:fs";
import path from "node:path";
import { isCI } from "ci-info";
import { version } from "react";
import { startVitest } from "vitest/node";

export async function traceComponents(
  file,
  testNamePattern,
  tracesDir,
  root = process.cwd(),
) {
  mkdirSync(tracesDir, { recursive: true });
  const report = path.join(tracesDir, "results.json");
  // A baseline snapshot shares this checkout's dependencies and writes its
  // trace outside the disposable source directory.
  const viteOverrides =
    root === process.cwd()
      ? undefined
      : {
          server: {
            fs: { allow: [root, path.resolve("node_modules"), tracesDir] },
          },
        };
  console.log(
    `Tracing ${file} with React ${version} against ${isCI ? "built packages" : "workspace source"}`,
  );
  let outcome;
  const reporter = {
    onTestRunEnd(modules, unhandledErrors, reason) {
      outcome = { modules, unhandledErrors, reason };
    },
  };
  const ctx = await startVitest(
    "test",
    [path.resolve(root, file)],
    {
      root,
      config: path.resolve(root, "vitest.browser.config.mts"),
      watch: false,
      run: true,
      testNamePattern,
      browser: { headless: true, trace: { mode: "on", tracesDir } },
      reporters: ["default", "json", reporter],
      outputFile: { json: report },
    },
    viteOverrides,
  );
  await ctx.close();

  const traces = readdirSync(tracesDir).filter((name) =>
    name.endsWith(".trace.zip"),
  );
  return { traces, report, ...outcome };
}

export function checkOutcome(
  { modules, unhandledErrors, reason, traces },
  file,
  exitCode,
  expectedFailure,
) {
  assert.ok(modules, "Vitest did not finish");
  assert.equal(modules.length, 1, "Expected exactly one browser test file");
  const [mod] = modules;
  assert.equal(mod.relativeModuleId, file);
  assert.equal(unhandledErrors.length, 0, "Unhandled browser error");
  for (const suite of [mod, ...mod.children.allSuites()]) {
    assert.equal(suite.errors().length, 0, "Module or suite error");
  }
  const tests = [...mod.children.allTests()].filter(
    (t) => t.result().state !== "skipped",
  );
  assert.equal(tests.length, 1, "Select exactly one active test");
  const [test] = tests;
  const { state: status, errors = [] } = test.result();
  if (expectedFailure) {
    assert.equal(status, "failed", "Baseline already passes or did not run");
    assert.equal(exitCode, 1);
    assert.equal(errors.length, 1);
    assert.equal(errors[0].name, "AssertionError");
    assert.ok(
      errors[0].message.includes(expectedFailure),
      "Baseline failed for a different reason",
    );
  } else {
    assert.equal(status, "passed", "The regression still reproduces");
    assert.equal(errors.length, 0);
    assert.equal(exitCode, 0);
  }
  assert.equal(reason, status, "Test run interrupted or inconsistent");
  assert.equal(traces.length, 1, "Expected one Playwright trace");
  return {
    name: test.fullName,
    status,
    failure: errors[0]?.message,
    trace: `${expectedFailure ? "before" : "after"}/${traces[0]}`,
  };
}
