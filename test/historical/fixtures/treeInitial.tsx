import { Tree, TreeNode } from "@salt-ds/core";
import type { ReactNode } from "react";
import { expect, it } from "vitest";
import { page } from "vitest/browser";
import { renderWithSalt } from "~browser-test-utils/render";

function readItems(root: Element) {
  return Array.from(root.querySelectorAll('[role="treeitem"]'), (item) => ({
    checked: item.getAttribute("aria-checked"),
    disabled: item.getAttribute("aria-disabled") === "true",
    level: Number(item.getAttribute("aria-level")),
  }));
}

async function mount(
  defaultSelected: string[],
  defaultExpanded: string[],
  children: ReactNode,
) {
  // Capture the first committed DOM via the public Tree ref. A later read
  // alone can miss an initial selection repaired by a subsequent render.
  let initial: ReturnType<typeof readItems> | undefined;
  await renderWithSalt(
    <Tree
      ref={(tree) => {
        if (tree) initial ??= readItems(tree);
      }}
      aria-label="Files"
      multiselect
      defaultSelected={defaultSelected}
      defaultExpanded={defaultExpanded}
    >
      {children}
    </Tree>,
  );
  const current = () =>
    readItems(page.getByRole("tree", { name: "Files" }).element());
  return { initial, current };
}

it("checks all eligible ancestors of a default leaf on the first render", async () => {
  const { initial, current } = await mount(
    ["summary"],
    ["office", "team", "reports"],
    <TreeNode value="office" label="Office">
      <TreeNode value="team" label="Team">
        <TreeNode value="reports" label="Reports">
          <TreeNode value="summary" label="Summary" />
        </TreeNode>
        <TreeNode value="locked" label="Locked" disabled />
      </TreeNode>
    </TreeNode>,
  );
  const expected = [
    { level: 1, checked: "true", disabled: false },
    { level: 2, checked: "true", disabled: false },
    { level: 3, checked: "true", disabled: false },
    { level: 4, checked: "true", disabled: false },
    { level: 3, checked: "false", disabled: true },
  ];
  expect(current()).toEqual(expected);
  expect(initial, "First committed treeitem states").toEqual(expected);
});

it("keeps partial siblings mixed and ignores disabled siblings", async () => {
  const { initial, current } = await mount(
    ["alpha"],
    ["folder"],
    <TreeNode value="folder" label="Folder">
      <TreeNode value="alpha" label="Alpha" />
      <TreeNode value="beta" label="Beta" />
      <TreeNode value="locked" label="Locked" disabled />
    </TreeNode>,
  );
  const partial = [
    { level: 1, checked: "mixed", disabled: false },
    { level: 2, checked: "true", disabled: false },
    { level: 2, checked: "false", disabled: false },
    { level: 2, checked: "false", disabled: true },
  ];
  expect(initial).toEqual(partial);
  expect(current()).toEqual(partial);
  await page.getByText("Beta", { exact: true }).click();
  expect(current()).toEqual([
    { level: 1, checked: "true", disabled: false },
    { level: 2, checked: "true", disabled: false },
    { level: 2, checked: "true", disabled: false },
    { level: 2, checked: "false", disabled: true },
  ]);
});

it("reports inferred parents in selection order across branches of different depths", async () => {
  const selections: string[][] = [];
  await renderWithSalt(
    <Tree
      aria-label="Files"
      multiselect
      defaultSelected={["E", "C"]}
      defaultExpanded={["A", "B", "D"]}
      onSelectionChange={(_, values) => selections.push([...values])}
    >
      <TreeNode value="A" label="A">
        <TreeNode value="B" label="B">
          <TreeNode value="C" label="C" />
        </TreeNode>
      </TreeNode>
      <TreeNode value="D" label="D">
        <TreeNode value="E" label="E" />
      </TreeNode>
      <TreeNode value="F" label="F" />
    </Tree>,
  );

  await page.getByText("F", { exact: true }).click();
  expect(selections).toEqual([["E", "C", "B", "D", "A", "F"]]);
});
