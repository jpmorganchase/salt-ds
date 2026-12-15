import { createElement, type ReactElement } from "react";
import { describe, expect, it } from "vitest";
import { buildTreeModel } from "../../../tree/treeModel";
import { normalizeTreeSelection } from "../../../tree/treeSelection";

function node(value: string, children: ReactElement[] = [], disabled = false) {
  return createElement("option", { key: value, value, disabled }, ...children);
}

describe("normalizeTreeSelection", () => {
  it("selects every ancestor of a lone leaf in one pass", () => {
    const model = buildTreeModel(node("A", [node("B", [node("C")])]));
    expect(normalizeTreeSelection(["C"], model)).toEqual(["C", "B", "A"]);
  });

  it("preserves selection order across branches of different depths", () => {
    const model = buildTreeModel([
      node("A", [node("B", [node("C")])]),
      node("D", [node("E")]),
    ]);
    expect(normalizeTreeSelection(["E", "C"], model)).toEqual([
      "E",
      "C",
      "B",
      "D",
      "A",
    ]);
  });

  it("preserves explicit disabled values but skips disabled branches", () => {
    const model = buildTreeModel([
      node("A", [node("B", [node("C")], true), node("D")]),
      node("E", [node("F", [], true)]),
    ]);
    expect(normalizeTreeSelection(["A"], model)).toEqual(["A", "D"]);
    expect(normalizeTreeSelection(["B", "D"], model)).toEqual(["B", "D", "A"]);
  });

  it("reaches a stable selection for generated forests", () => {
    for (let seed = 1; seed <= 128; seed++) {
      let state = seed;
      function random() {
        state = (state * 16807) % 2147483647;
        return state / 2147483647;
      }
      let id = 0;
      function branch(depth: number): ReactElement {
        const value = String(id++);
        const count = depth ? Math.floor(random() * 4) : 0;
        const children = Array.from({ length: count }, () => branch(depth - 1));
        return node(value, children, random() < 0.2);
      }
      const model = buildTreeModel([branch(5), branch(4)]);
      const initial = Array.from(model.nodes.keys()).filter(
        () => random() < 0.3,
      );
      const result = normalizeTreeSelection(initial, model);
      const message = `seed ${seed}`;
      expect(normalizeTreeSelection(result, model), message).toEqual(result);
      expect(result.slice(0, initial.length), message).toEqual(initial);
      const selected = new Set(result);
      for (const [value, meta] of model.nodes) {
        if (meta.disabled) {
          expect(selected.has(value), message).toBe(initial.includes(value));
          continue;
        }
        const enabled = model.childrenOf
          .get(value)
          ?.filter((child) => !model.nodes.get(child)?.disabled);
        if (enabled?.length) {
          expect(selected.has(value), message).toBe(
            enabled.every((child) => selected.has(child)),
          );
        }
      }
    }
  });
});
