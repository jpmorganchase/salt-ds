import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { expect, it } from "vitest";
import { checkChangesets } from "../verify/changesets.mjs";
import {
  browserRuns,
  plan,
  sourcePackages,
  verifyBrowserResults,
} from "../verify/plan.mjs";

function select(...changedFiles) {
  return plan({ base: "HEAD", changedFiles });
}

const menu = "packages/core/src/__tests__/__e2e__/mega-menu/mega-menu";
const keyboard = `${menu}-keyboard-navigation.browser.test.tsx`;

it("follows the Mega Menu trigger through package exports and stories to keyboard, axe and interaction tests", async () => {
  const result = await select(
    "packages/core/src/mega-menu/MegaMenuTrigger.tsx",
  );
  expect(result.browser).toBe("selected");
  expect(result.files).toEqual(
    expect.arrayContaining([
      keyboard,
      `${menu}-accessibility.browser.test.tsx`,
      `${menu}.browser.test.tsx`,
    ]),
  );
  expect(result.files.some((file) => file.includes("/tree/"))).toBe(false);
  expect(result.compatibility).toBe(true);
}, 60000);

it("keeps a direct browser test focused and skips browser work for unit-only edits", async () => {
  expect(await select(keyboard, "CONTRIBUTING.md")).toMatchObject({
    browser: "selected",
    files: [keyboard],
    compatibility: false,
    packages: [],
  });
  expect(
    await select("packages/core/src/__tests__/unit/tree/treeSelection.spec.ts"),
  ).toMatchObject({ browser: "skip", packages: [] });
});

it("widens mixed, removed, unknown, shared and baseless changes", async () => {
  for (const file of [
    "packages/core/src/mega-menu/removed.tsx",
    "test/browser/setup.ts",
    "packages/core/src/index.ts",
    "packages/theme/src/index.css",
    "some-new-tool",
  ]) {
    expect(await select(keyboard, file)).toMatchObject({
      browser: "all",
      compatibility: true,
    });
  }
  expect((await plan({ base: null, changedFiles: [] })).browser).toBe("all");
  expect((await plan({ base: "HEAD", changedFiles: [] }, true)).browser).toBe(
    "all",
  );
});

it("requires every browser file in full and fallback runs", async () => {
  const integration = "test/browser/integration.browser.test.tsx";
  for (const { files } of [
    await plan({ base: "HEAD", changedFiles: [] }, true),
    await plan({ base: null, changedFiles: [] }),
    await select(keyboard, "packages/core/src/mega-menu/MegaMenu.css"),
  ]) {
    expect(files).toEqual(expect.arrayContaining([keyboard, integration]));
    const report = {
      numPassedTests: files.length - 1,
      testResults: files
        .filter((file) => file !== keyboard)
        .map((file) => ({
          name: path.resolve(file),
          assertionResults: [{ status: "passed" }],
        })),
    };
    const validate = () => verifyBrowserResults(report, files);
    expect(validate).toThrow(keyboard);
    report.testResults.push({
      name: path.resolve(keyboard),
      assertionResults: [{ status: "skipped" }],
    });
    expect(validate).toThrow(keyboard);
    report.numPassedTests++;
    report.testResults.at(-1).assertionResults.push({ status: "passed" });
    expect(validate).not.toThrow();
  }
});

it("requires a release decision for each changed source package", async ({
  onTestFinished,
}) => {
  const packages = sourcePackages([
    "packages/lab/src/foo.ts",
    "packages/core/src/Button.css",
    keyboard,
    "packages/core/src/other.ts",
  ]);
  expect(packages).toEqual(["@salt-ds/core", "@salt-ds/lab"]);
  const root = mkdtempSync(path.join(tmpdir(), "salt-changesets-"));
  onTestFinished(() => rmSync(root, { recursive: true, force: true }));
  for (const name of packages) {
    const dir = path.join(root, "packages", name.split("/")[1]);
    mkdirSync(dir, { recursive: true });
    writeFileSync(path.join(dir, "package.json"), JSON.stringify({ name }));
  }
  mkdirSync(path.join(root, ".changeset"));
  const note = ".changeset/change.md";
  const entry = '---\n"@salt-ds/core": patch\n';
  const check = (contents, file = note) => {
    writeFileSync(path.join(root, file), contents);
    return checkChangesets(packages, [file], root);
  };
  const valid = `${entry}"@salt-ds/lab": none\n---\nUpdated Core and cleaned up Lab.`;
  await expect(check(valid, ".changeset/.ignored.md")).rejects.toThrow(
    /Missing changeset/,
  );
  await expect(check(`${entry}---\nUpdated.`)).rejects.toThrow(
    /Missing changeset for @salt-ds\/lab/,
  );
  await expect(check(`${entry}---\n`)).rejects.toThrow(/Missing summary/);
  await expect(check("Invalid")).rejects.toThrow();
  await expect(check(valid.replace("lab", "oops"))).rejects.toThrow(
    /Unknown package/,
  );
  await expect(check(valid)).resolves.toHaveLength(2);
});

it("rejects a missing or entirely skipped keyboard suite even alongside passing siblings", () => {
  const report = {
    numPassedTests: 1,
    testResults: [{ name: "other", assertionResults: [{ status: "passed" }] }],
  };
  expect(() => verifyBrowserResults(report, [keyboard])).toThrow(keyboard);
  report.testResults.push({
    name: keyboard,
    assertionResults: [{ status: "skipped" }],
  });
  expect(() => verifyBrowserResults(report, [keyboard])).toThrow(keyboard);
  report.testResults[1].assertionResults.push({ status: "passed" });
  expect(() => verifyBrowserResults(report, [keyboard])).not.toThrow();
});

it("bounds full local browser runs without dropping any shard", () => {
  for (const [count, shards] of [
    [72, 3],
    [73, 4],
    [172, 8],
    [241, 11],
  ]) {
    const files = Array.from({ length: count }, (_, i) => `suite-${i}`);
    const runs = browserRuns({ browser: "all", files });
    expect(runs).toHaveLength(shards);
    expect(Math.ceil(count / runs.length)).toBeLessThanOrEqual(24);
    expect(runs).toEqual(
      Array.from({ length: runs.length }, (_, i) => [
        `--shard=${i + 1}/${runs.length}`,
      ]),
    );
  }
});

it("checks the union of shards and keeps focused runs in one browser", () => {
  const files = [keyboard, "other", "integration"];
  expect(browserRuns({ browser: "selected", files })).toEqual([files]);
  expect(browserRuns({ browser: "all", files })).toEqual([
    ["--shard=1/3"],
    ["--shard=2/3"],
    ["--shard=3/3"],
  ]);
  expect(browserRuns({ browser: "all", files: [keyboard] })).toEqual([[]]);
  const reports = files.map((name) => ({
    numPassedTests: 1,
    testResults: [{ name, assertionResults: [{ status: "passed" }] }],
  }));
  expect(() => verifyBrowserResults(reports, files)).not.toThrow();
  expect(() => verifyBrowserResults(reports.slice(1), files)).toThrow(keyboard);
  reports[0].testResults[0].assertionResults[0].status = "skipped";
  reports[0].numPassedTests = 0;
  expect(() => verifyBrowserResults(reports, files)).toThrow(keyboard);
});
