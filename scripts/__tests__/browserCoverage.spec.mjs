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

const result = (name, status = "passed") => ({
  numPassedTests: status === "passed" ? 1 : 0,
  testResults: [{ name: path.resolve(name), assertionResults: [{ status }] }],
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

it("requires every file on every React version across the shards", ({
  onTestFinished,
}) => {
  const files = [keyboard, panels];
  const options = { react: [17, 18], shards: 2, files };
  const passing = {
    "react-17-shard-1.json": result(keyboard),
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
  const missing = { ...passing, "react-17-shard-1.json": result(panels) };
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
