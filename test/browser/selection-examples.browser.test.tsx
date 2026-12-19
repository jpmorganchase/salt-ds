import { expect, it } from "vitest";
import { page, userEvent } from "vitest/browser";
import { DisabledSelectionGroup } from "../../site/src/examples/card/DisabledSelectionGroup";
import { InteractableCardExample } from "../../site/src/examples/card/InteractableCardExample";
import { SelectionGroup } from "../../site/src/examples/card/SelectionGroup";
import { ToggleButtonGroupAppearance } from "../../site/src/examples/toggle-button/ToggleButtonGroupAppearance";
import { ToggleButtonGroupSentiment } from "../../site/src/examples/toggle-button/ToggleButtonGroupSentiment";
import { renderWithSalt } from "./render";

it("moves the visible payment indicator with the selected card", async () => {
  await renderWithSalt(<SelectionGroup />);
  const methods = page.getByRole("radiogroup", { name: "Payment method" });
  const credit = methods.getByRole("radio", { name: /credit card/i });
  const wire = methods.getByRole("radio", { name: /bank wire/i });
  const indicator = ".saltRadioButtonIcon-checked";
  await credit.click();
  await expect.element(credit).toBeChecked();
  expect(credit.element().querySelector(indicator)).toBeVisible();
  await userEvent.keyboard("{ArrowRight}");
  await expect.element(wire).toHaveFocus();
  await expect.element(wire).toBeChecked();
  expect(wire.element().querySelector(indicator)).toBeVisible();
  expect(credit.element().querySelector(indicator)).toBeNull();
});

it("keeps the selected payment method visible when the group is disabled", async () => {
  await renderWithSalt(<DisabledSelectionGroup />);
  const credit = page.getByRole("radio", { name: /credit card/i });
  await expect.element(credit).toHaveAttribute("aria-disabled", "true");
  await expect.element(credit).toBeChecked();
  expect(
    credit.element().querySelector(".saltRadioButtonIcon-checked"),
  ).toBeVisible();
});

it("shows and hides the product list from the keyboard", async () => {
  await renderWithSalt(<InteractableCardExample />);
  const card = page.getByRole("button", {
    name: /sustainable investing products/i,
  });
  await userEvent.tab();
  await expect.element(card).toHaveFocus();
  await userEvent.keyboard("{Enter}");
  await expect.element(card).toHaveAttribute("aria-expanded", "true");
  const list = page.getByRole("list");
  await expect.element(list).toBeVisible();
  await userEvent.keyboard(" ");
  await expect.element(card).toHaveAttribute("aria-expanded", "false");
  await expect.element(list).not.toBeInTheDocument();
});

it("gives each choice a distinct visible name within its toggle group", async () => {
  await renderWithSalt(
    <>
      <ToggleButtonGroupAppearance />
      <ToggleButtonGroupSentiment />
    </>,
  );
  const groups = page.getByRole("radiogroup").all();
  expect(groups).toHaveLength(4);
  for (const group of groups) {
    const options = group.getByRole("radio").elements();
    const labels = options.map((option) => option.textContent?.trim());
    expect(new Set(labels).size).toBe(options.length);
    for (const option of options) {
      expect(option).toHaveAccessibleName(option.textContent?.trim());
    }
  }
});
