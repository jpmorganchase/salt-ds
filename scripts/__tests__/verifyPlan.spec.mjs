import { expect, it } from "vitest";
import { changedNotes, checkChangesets } from "../verify/changesets.mjs";
import { plan, sourcePackages } from "../verify/plan.mjs";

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

it("requires a release decision for each changed source package", () => {
  const packages = sourcePackages([
    "packages/lab/src/foo.ts",
    "packages/core/src/Button.css",
    keyboard,
    "packages/core/src/other.ts",
  ]);
  expect(packages).toEqual(["@salt-ds/core", "@salt-ds/lab"]);
  expect(
    changedNotes([
      ".changeset/README.md",
      ".changeset/deleted.md",
      "packages/core/README.md",
    ]),
  ).toEqual([]);
  const note = ".changeset/change.md";
  const entry = '---\n"@salt-ds/core": patch\n';
  expect(() =>
    checkChangesets(packages, [note], () => `${entry}---\nUpdated.`),
  ).toThrow(/Missing changeset for @salt-ds\/lab/);
  expect(() =>
    checkChangesets(packages, [note], () => `${entry}---\n`),
  ).toThrow(/Missing summary/);
  expect(() => checkChangesets(packages, [note], () => "Invalid")).toThrow();
  expect(
    checkChangesets(
      packages,
      [note],
      () =>
        `${entry}"@salt-ds/lab": none\n---\nUpdated Core and cleaned up Lab.`,
    ),
  ).toHaveLength(2);
});
