import {
  ComboBox,
  Dropdown,
  Menu,
  MenuItem,
  MenuPanel,
  MenuTrigger,
  Option,
  Tooltip,
} from "@salt-ds/core";
import { createRef } from "react";
import { expect, it, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { mouse, supportsTouch, touch } from "~browser-test-utils/pointer";
import { renderWithSalt } from "~browser-test-utils/render";

it("closes a focused Tooltip once on outside press and again after a new keyboard interaction", async () => {
  const onOpenChange = vi.fn();
  await renderWithSalt(
    <>
      <Tooltip content="Details" onOpenChange={onOpenChange}>
        <button type="button">More</button>
      </Tooltip>
      <input aria-label="Outside" />
    </>,
  );
  const tooltip = page.getByRole("tooltip");
  await userEvent.tab();
  await expect.element(tooltip).toBeVisible();
  await page.getByRole("textbox").click();
  await expect.element(tooltip).not.toBeInTheDocument();

  await userEvent.tab({ shift: true });
  await expect.element(tooltip).toBeVisible();
  await userEvent.tab();
  await expect.element(tooltip).not.toBeInTheDocument();
  expect(onOpenChange.mock.calls).toEqual([[true], [false], [true], [false]]);
});

it("requests close once when a held outside press moves focus on click and again on a later Tab", async () => {
  const onOpenChange = vi.fn();
  const input = createRef<HTMLInputElement>();
  await renderWithSalt(
    <>
      <button
        type="button"
        onMouseDown={(event) => event.preventDefault()}
        onClick={() => input.current?.focus()}
      >
        Move focus
      </button>
      <input ref={input} aria-label="Outside" />
      <ComboBox open onOpenChange={onOpenChange}>
        <Option value="Red" />
      </ComboBox>
    </>,
  );
  const inside = page.getByRole("combobox");
  const outside = page.getByRole("textbox");
  await userEvent.tab();
  await userEvent.tab();
  await userEvent.tab();
  await expect.element(inside).toHaveFocus();
  onOpenChange.mockClear();

  const { left, top, width, height } = page
    .getByRole("button", { name: "Move focus" })
    .element()
    .getBoundingClientRect();
  await mouse.down({ x: left + width / 2, y: top + height / 2 });
  await new Promise(requestAnimationFrame);
  await expect.element(inside).toHaveFocus();
  expect(onOpenChange).toHaveBeenCalledOnce();
  await mouse.up();
  await expect.element(outside).toHaveFocus();
  await userEvent.keyboard("x");
  await expect.element(outside).toHaveValue("x");
  expect(onOpenChange.mock.calls.map(([open]) => open)).toEqual([false]);

  await userEvent.tab();
  await expect.element(inside).toHaveFocus();
  await userEvent.tab({ shift: true });
  await expect.element(outside).toHaveFocus();
  await expect
    .poll(() => onOpenChange.mock.calls.map(([open]) => open))
    .toEqual([false, false]);
});

it.runIf(supportsTouch)(
  "requests close once when an outside tap moves focus on release",
  async () => {
    const onOpenChange = vi.fn();
    await renderWithSalt(
      <>
        <input aria-label="Outside" />
        <ComboBox open onOpenChange={onOpenChange}>
          <Option value="Red" />
        </ComboBox>
      </>,
    );
    const inside = page.getByRole("combobox");
    await userEvent.tab();
    await userEvent.tab();
    await expect.element(inside).toHaveFocus();
    onOpenChange.mockClear();
    const outside = page.getByRole("textbox");
    const { left, top, width, height } = outside
      .element()
      .getBoundingClientRect();
    await touch.start({ x: left + width / 2, y: top + height / 2 });
    // Keep the finger down past the task that dispatched pointerdown.
    await new Promise(requestAnimationFrame);
    expect(onOpenChange).toHaveBeenCalledOnce();
    await touch.end();
    await expect.element(outside).toHaveFocus();
    await userEvent.keyboard("x");
    await expect.element(outside).toHaveValue("x");
    expect(onOpenChange.mock.calls.map(([open]) => open)).toEqual([false]);
  },
);

it.each(["ComboBox", "Dropdown", "Menu"])(
  "requests close once when an outside press moves focus out of a controlled %s",
  async (component) => {
    const onOpenChange = vi.fn();
    const Control = component === "ComboBox" ? ComboBox : Dropdown;
    await renderWithSalt(
      <>
        <input aria-label="Outside" />
        {component === "Menu" ? (
          <Menu open onOpenChange={onOpenChange}>
            <MenuTrigger>
              <button type="button">Actions</button>
            </MenuTrigger>
            <MenuPanel>
              <MenuItem>Copy</MenuItem>
            </MenuPanel>
          </Menu>
        ) : (
          <Control open onOpenChange={onOpenChange}>
            <Option value="Red" />
          </Control>
        )}
      </>,
    );
    const inside = page.getByRole(
      component === "Menu" ? "menuitem" : "combobox",
    );
    await expect.element(inside).toBeVisible();
    if (component === "Menu") {
      await inside.hover();
    } else {
      await userEvent.tab();
      await userEvent.tab();
    }
    await expect.element(inside).toHaveFocus();
    onOpenChange.mockClear();

    const outside = page.getByRole("textbox");
    await outside.click();
    await expect.element(outside).toHaveFocus();
    await outside.click();
    expect(onOpenChange.mock.calls.map(([open]) => open)).toEqual([
      false,
      false,
    ]);
  },
);
