import assert from "node:assert/strict";
import {
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
import path from "node:path";
import { isCI } from "ci-info";
import { version } from "react";
import { startVitest } from "vitest/node";
import { checkRuntime } from "./verify/runtime.mjs";

export async function traceComponents(
  file,
  testNamePattern,
  tracesDir,
  root = process.cwd(),
  recordKeyboard = undefined,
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
    // Vitest's JSON reporter prefers the stack, which omits the error
    // name and message in WebKit. Keep both on the failing test itself.
    onTestCaseResult(test) {
      const { state, errors } = test.result();
      if (state === "failed" && errors.length === 1) {
        const [{ name, message }] = errors;
        test.meta().saltFailure = { name, message };
      }
    },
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
      ...(recordKeyboard && {
        setupFiles: ["./test/browser/setup.ts", "./test/browser/keyboard.ts"],
      }),
      browser: {
        headless: true,
        trace: { mode: "on", tracesDir },
        ...(recordKeyboard && { commands: { recordKeyboard } }),
      },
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

export async function captureTrace(file, testNamePattern, issue) {
  // A short directory avoids overflowing the attachment filename limit. Use a
  // fresh one per run so a stale trace can never satisfy a missing test.
  mkdirSync(".vitest", { recursive: true });
  const tracesDir = mkdtempSync(path.resolve(".vitest/t-"));
  const { traces, report } = await traceComponents(
    file,
    testNamePattern,
    tracesDir,
  );
  if (!process.exitCode) {
    const { numPassedTests } = JSON.parse(readFileSync(report, "utf8"));
    if (!numPassedTests) {
      throw new Error(
        "No browser tests ran. Check the file and test name pattern.",
      );
    }
    // Playwright normalizes names, so two different titles can overwrite a trace.
    if (traces.length !== numPassedTests) {
      throw new Error(
        `Expected ${numPassedTests} traces, found ${traces.length} in ${tracesDir}`,
      );
    }
  }
  if (issue && traces.length) {
    writeFileSync(
      path.join(tracesDir, "issue.json"),
      `${JSON.stringify({ issue, file }, null, 2)}\n`,
    );
  }
  if (traces.length) {
    console.log(`Captured ${traces.length} trace(s) in ${tracesDir}`);
    console.log(
      `yarn playwright show-trace "${path.join(tracesDir, traces[0])}"`,
    );
  }
}

export function checkOutcome(
  { modules, unhandledErrors, reason, traces },
  file,
  exitCode,
  expectedFailure,
  phase = expectedFailure ? "before" : "after",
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
    assert.equal(
      errors[0].name,
      "AssertionError",
      `Expected a baseline AssertionError, received ${errors[0].name}. A setup error or polling timeout cannot prove a regression. Once the UI settles, use a direct assertion on the observed value with a distinctive message.`,
    );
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
  checkRuntime(
    test.meta().salt,
    { browser: process.env.TEST_BROWSER ?? "chromium", react: version },
    phase,
  );
  return {
    name: test.fullName,
    status,
    failure: errors[0]?.message,
    trace: `${phase}/${traces[0]}`,
  };
}
