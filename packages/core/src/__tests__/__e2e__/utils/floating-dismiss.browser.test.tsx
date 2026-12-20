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
import { expect, it, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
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
    inside.element().focus();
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
