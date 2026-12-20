import { expect, it } from "vitest";
import { page, userEvent } from "vitest/browser";
import { DisabledSelectionGroup } from "../../site/src/examples/card/DisabledSelectionGroup";
import { InteractableCardExample } from "../../site/src/examples/card/InteractableCardExample";
import { SelectionGroup } from "../../site/src/examples/card/SelectionGroup";
import { CustomValue } from "../../site/src/examples/dropdown/CustomValue";
import { ObjectValues } from "../../site/src/examples/dropdown/ObjectValues";
import { Placeholder } from "../../site/src/examples/dropdown/Placeholder";
import { ToggleButtonGroupAppearance } from "../../site/src/examples/toggle-button/ToggleButtonGroupAppearance";
import { ToggleButtonGroupSentiment } from "../../site/src/examples/toggle-button/ToggleButtonGroupSentiment";
import { renderWithSalt } from "./render";

it("keeps dropdown labels when a color or city is selected", async () => {
  await renderWithSalt(
    <>
      <Placeholder />
      <ObjectValues />
    </>,
  );
  const color = page.getByRole("combobox", { name: "Color" });
  const city = page.getByRole("combobox", { name: "City" });
  await expect.element(color).toHaveTextContent("Choose a color");
  await color.click();
  await page.getByRole("option", { name: "Black" }).click();
  await expect.element(color).toHaveTextContent("Black");
  await expect.element(color).not.toHaveTextContent("Choose a color");
  await city.click();
  await page.getByRole("option", { name: "Tokyo" }).click();
  await expect.element(city).toHaveTextContent("Tokyo");
});

it("keeps the dropdown label and selections when showing a count", async () => {
  await renderWithSalt(<CustomValue />);
  const dropdown = page.getByRole("combobox");
  await expect.element(dropdown).toHaveAccessibleName("Colors");
  await dropdown.click();
  const black = page.getByRole("option", { name: "Black" });
  const green = page.getByRole("option", { name: "Green" });
  await black.click();
  await expect.element(dropdown).toHaveTextContent("Black");
  await green.click();
  await expect.element(dropdown).toHaveTextContent("2 colors selected");
  await expect.element(dropdown).toHaveAccessibleName("Colors");
  await expect.element(page.getByText("Colors", { exact: true })).toBeVisible();
  await expect.element(black).toHaveAttribute("aria-selected", "true");
  await expect.element(green).toHaveAttribute("aria-selected", "true");
  await green.click();
  await expect.element(dropdown).toHaveTextContent("Black");
});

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
