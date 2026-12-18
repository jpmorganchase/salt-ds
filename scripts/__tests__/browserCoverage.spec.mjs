import { existsSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { expect, it } from "vitest";
import {
  browserTestFiles,
  minimumReact,
} from "../../test/browser/componentTests.mjs";
import { checkBrowserCoverage } from "../verify/browserCoverage.mjs";

const [panels] = Object.keys(minimumReact);
const keyboard =
  "packages/core/src/__tests__/__e2e__/mega-menu/mega-menu-keyboard-navigation.browser.test.tsx";

const result = (name, status = "passed", react = 18) => ({
  success: true,
  numFailedTests: 0,
  numPassedTests: status === "passed" ? 1 : 0,
  testResults: [
    {
      name: path.resolve(name),
      assertionResults: [
        {
          status,
          meta: { salt: { browser: "chromium", react: `${react}.0.0` } },
        },
      ],
    },
  ],
});

function results(onTestFinished, entries) {
  const dir = mkdtempSync(path.join(tmpdir(), "salt-browser-coverage-"));
  onTestFinished(() => rmSync(dir, { recursive: true, force: true }));
  for (const [file, report] of Object.entries(entries)) {
    writeFileSync(path.join(dir, file), JSON.stringify(report));
  }
  return dir;
}

it("lists only browser files that exist, including React-gated suites", () => {
  const files = browserTestFiles();
  expect(files).toEqual([...files].sort());
  expect(files).toContain(keyboard);
  for (const file of Object.keys(minimumReact)) {
    expect(existsSync(file), file).toBe(true);
    expect(files).toContain(file);
  }
});

it("rejects a failed shard even when a test passed in every file", ({
  onTestFinished,
}) => {
  const dir = results(onTestFinished, {
    "react-18-shard-1.json": {
      ...result(keyboard),
      success: false,
      numFailedTests: 1,
    },
  });
  expect(() =>
    checkBrowserCoverage(dir, { react: [18], shards: 1, files: [keyboard] }),
  ).toThrow("Failed browser matrix result");
});

it("requires every file on every React version across the shards", ({
  onTestFinished,
}) => {
  const files = [keyboard, panels];
  const options = { react: [17, 18], shards: 2, files };
  const passing = {
    "react-17-shard-1.json": result(keyboard, "passed", 17),
    "react-17-shard-2.json": result(panels, "skipped"),
    "react-18-shard-1.json": result(keyboard),
    "react-18-shard-2.json": result(panels),
    "unrelated.json": {},
  };
  expect(() =>
    checkBrowserCoverage(results(onTestFinished, passing), options),
  ).not.toThrow();

  // Only the listed suite may skip itself, and only below its React version.
  const skipped = {
    ...passing,
    "react-18-shard-2.json": result(panels, "skipped"),
  };
  expect(() =>
    checkBrowserCoverage(results(onTestFinished, skipped), options),
  ).toThrow(`React 18: No browser tests passed in ${panels}`);
  const missing = {
    ...passing,
    "react-17-shard-1.json": result(panels, "passed", 17),
  };
  expect(() =>
    checkBrowserCoverage(results(onTestFinished, missing), options),
  ).toThrow(`React 17: No browser tests passed in ${keyboard}`);

  const { "react-18-shard-2.json": _, ...partial } = passing;
  expect(() =>
    checkBrowserCoverage(results(onTestFinished, partial), options),
  ).toThrow("Missing React 18 shard 2/2");
  expect(() =>
    checkBrowserCoverage(results(onTestFinished, passing), {
      ...options,
      react: [17],
    }),
  ).toThrow("Unexpected React 18 result");
});

it("rejects mislabeled shards even when another assertion ran on the right runtime", ({
  onTestFinished,
}) => {
  for (const salt of [
    undefined,
    { browser: "webkit", react: "18.3.1" },
    { browser: "chromium", react: "17.0.2" },
  ]) {
    const report = result(keyboard);
    report.testResults[0].assertionResults.push({
      status: "passed",
      meta: { salt },
    });
    report.numPassedTests++;
    const dir = results(onTestFinished, { "react-18-shard-1.json": report });
    expect(() =>
      checkBrowserCoverage(dir, { react: [18], shards: 1, files: [keyboard] }),
    ).toThrow(/requires (chromium|React 18)/);
  }
});

it("cannot cover a skipped file with an extra shard", ({ onTestFinished }) => {
  const dir = results(onTestFinished, {
    "react-18-shard-1.json": result(keyboard, "skipped"),
    "react-18-shard-2.json": result(panels),
    "react-18-shard-3.json": result(keyboard),
  });
  expect(() =>
    checkBrowserCoverage(dir, {
      react: [18],
      shards: 2,
      files: [keyboard, panels],
    }),
  ).toThrow("react-18-shard-3.json");
});

it("rejects zero or aliased result IDs even alongside valid results", ({
  onTestFinished,
}) => {
  for (const file of [
    "react-18-shard-0.json",
    "react-18-shard-01.json",
    "react-018-shard-1.json",
  ]) {
    const dir = results(onTestFinished, {
      "react-18-shard-1.json": result(keyboard),
      [file]: result(keyboard),
    });
    expect(() =>
      checkBrowserCoverage(dir, { react: [18], shards: 1, files: [keyboard] }),
    ).toThrow(file);
  }
});

it("requires distinct React versions and canonical positive matrix IDs", ({
  onTestFinished,
}) => {
  const dir = results(onTestFinished, {
    "react-18-shard-1.json": result(keyboard),
  });
  for (const react of [[], [18, 18], [0], ["018"]]) {
    expect(() =>
      checkBrowserCoverage(dir, { react, shards: 1, files: [keyboard] }),
    ).toThrow(/matrix/);
  }
  expect(() =>
    checkBrowserCoverage(dir, { react: [18], shards: "01", files: [keyboard] }),
  ).toThrow(/matrix/);
});
