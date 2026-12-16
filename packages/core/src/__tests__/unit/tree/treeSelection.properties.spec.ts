import { createElement, type ReactElement } from "react";
import { expect, it } from "vitest";
import { buildTreeModel } from "../../../tree/treeModel";
import { normalizeTreeSelection } from "../../../tree/treeSelection";

// Each character is a level. Prefixes identify ancestors independently of
// the production tree model, including when a whole branch is disabled.
const paths = ["A", "AB", "ABC", "AD", "E", "EF"];
const subsets = Array.from({ length: 2 ** paths.length }, (_, mask) =>
  paths.filter((_, index) => mask & (1 << index)),
);

function expectedSelection(initial: string[], enabled: string[]) {
  const result = new Set(initial);
  for (const value of initial) {
    for (const path of enabled) {
      if (path.startsWith(value)) result.add(path);
    }
  }
  // Repeatedly add complete parents in display order, one generation at
  // a time, to model the order observed by onSelectionChange.
  while (true) {
    const completed = enabled.filter((parent) => {
      if (result.has(parent)) return false;
      const children = enabled.filter((path) => path.slice(0, -1) === parent);
      return children.length > 0 && children.every((path) => result.has(path));
    });
    if (!completed.length) return [...result];
    for (const parent of completed) result.add(parent);
  }
}

it("preserves ordered Tree selection for every selection and disabled subset of a nested forest", () => {
  for (const disabled of subsets) {
    const node = (value: string, ...children: ReactElement[]) =>
      createElement(
        "option",
        { key: value, value, disabled: disabled.includes(value) },
        ...children,
      );
    const model = buildTreeModel([
      node("A", node("AB", node("ABC")), node("AD")),
      node("E", node("EF")),
    ]);
    const enabled = paths.filter(
      (path) => !disabled.some((ancestor) => path.startsWith(ancestor)),
    );
    for (const subset of subsets) {
      // Start in reverse display order so an accidental sort is observable.
      const initial = [...subset].reverse();
      const expected = expectedSelection(initial, enabled);
      const message = `disabled=[${disabled}], selected=[${initial}]`;
      expect(normalizeTreeSelection(initial, model), message).toEqual(expected);
    }
  }
});
