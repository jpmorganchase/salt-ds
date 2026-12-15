import type { TreeModel } from "./treeModel";

/** Expand an uncontrolled multiselect without waiting for another render. */
export function normalizeTreeSelection(
  selection: readonly string[],
  model: TreeModel,
): string[] {
  const selected = new Set(selection);
  const visited = new Set<string>();

  function addDescendants(value: string) {
    const children = model.childrenOf.get(value);
    if (!children || visited.has(value)) return;
    visited.add(value);
    for (const child of children) {
      if (model.nodes.get(child)?.disabled) continue;
      selected.add(child);
      addDescendants(child);
    }
  }

  for (const value of selection) addDescendants(value);

  // buildTreeModel inserts childrenOf entries in postorder. Track when each
  // parent becomes complete to keep the order returned by onSelectionChange:
  // all direct parents first, then parents that depend on those, and so on.
  const inferredAt = new Map<string, number>();
  const levels: string[][] = [];
  for (const [parent, children] of model.childrenOf) {
    if (selected.has(parent) || model.nodes.get(parent)?.disabled) continue;

    let level = 0;
    for (const child of children) {
      if (model.nodes.get(child)?.disabled) continue;
      const childLevel = selected.has(child) ? 0 : inferredAt.get(child);
      if (childLevel === undefined) {
        level = 0;
        break;
      }
      level = Math.max(level, childLevel + 1);
    }

    if (level > 0) {
      inferredAt.set(parent, level);
      levels[level - 1] ??= [];
      levels[level - 1].push(parent);
    }
  }

  return [...selected, ...levels.flat()];
}
