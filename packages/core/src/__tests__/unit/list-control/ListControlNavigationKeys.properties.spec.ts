import { expect, it } from "vitest";
import {
  getComboBoxNavigationTarget,
  getListControlNavigationTarget,
  isListControlNavigationKey,
  isModifiedListControlNavigationKey,
  type ListControlNavigationGetters,
} from "../../../list-control/ListControlNavigationKeys";
import { ListControlRegistry } from "../../../list-control/ListControlRegistry";

const keys = [
  "Home",
  "End",
  "ArrowDown",
  "ArrowUp",
  "PageDown",
  "PageUp",
] as const;

it("reserves browser shortcuts for every combination of navigation modifiers", () => {
  for (const key of [...keys, "Tab", "Enter", "ArrowLeft", "a"]) {
    const navigation = keys.some((candidate) => candidate === key);
    expect(isListControlNavigationKey(key), key).toBe(navigation);
    for (let mask = 0; mask < 8; mask++) {
      const event = {
        key,
        altKey: Boolean(mask & 1),
        ctrlKey: Boolean(mask & 2),
        metaKey: Boolean(mask & 4),
      };
      const altArrow = mask === 1 && (key === "ArrowDown" || key === "ArrowUp");
      expect(
        isModifiedListControlNavigationKey(event),
        JSON.stringify(event),
      ).toBe(navigation && mask !== 0 && !altArrow);
    }
  }
});

it("navigates the remaining options from every active position before a registry rebuild", () => {
  const ids = ["a", "b", "c", "d", "e", "f"];
  // One page moves two rows in this fixed-height list.
  const page = 2;
  for (let mask = 0; mask < 2 ** ids.length; mask++) {
    const registry = new ListControlRegistry<string>();
    const remove = ids.map((id) =>
      registry.register({ id, value: id, disabled: false }, {
        id,
      } as HTMLElement),
    );
    for (const [i, unregister] of remove.entries()) {
      if (mask & (1 << i)) unregister();
    }
    const remaining = ids.filter((_, i) => !(mask & (1 << i)));
    const getters: ListControlNavigationGetters<string> = {
      getFirstOption: () => registry.getAt(0),
      getLastOption: () => registry.getAt(registry.length - 1),
      getOptionBefore: ({ id }) => registry.getAt(registry.indexOfId(id) - 1),
      getOptionAfter: ({ id }) => registry.getAt(registry.indexOfId(id) + 1),
      getOptionPageAbove: ({ id }) =>
        registry.getAt(Math.max(0, registry.indexOfId(id) - page)),
      getOptionPageBelow: ({ id }) =>
        registry.getAt(
          Math.min(registry.length - 1, registry.indexOfId(id) + page),
        ),
    };

    // Compare against a compact list with no gaps. A missing active option
    // starts ComboBox at the end on upward movement, ListBox at the start.
    const last = remaining.length - 1;
    for (let i = -1; i <= last; i++) {
      const active = i < 0 ? undefined : registry.findById(remaining[i])?.data;
      const list = {
        Home: 0,
        End: last,
        ArrowDown: Math.min(last, i + 1),
        ArrowUp: Math.max(0, i - 1),
        PageDown: Math.min(last, Math.max(0, i) + page),
        PageUp: Math.max(0, i - page),
      };
      const combo = {
        ...list,
        ArrowDown: i + 1,
        ArrowUp: i < 0 ? last : i - 1,
        PageUp: Math.max(0, (i < 0 ? last : i) - page),
      };
      for (const key of keys) {
        const message = `remaining=[${remaining}], active=${remaining[i]}, key=${key}`;
        expect(
          getListControlNavigationTarget(key, active, getters)?.data.id,
          message,
        ).toBe(remaining[list[key]]);
        expect(
          getComboBoxNavigationTarget(key, active, getters)?.data.id,
          message,
        ).toBe(remaining[combo[key]]);
      }
    }
  }
});
