import { expect, it } from "vitest";
import { page, userEvent } from "vitest/browser";
import * as examples from "../../site/src/examples/input";
import { WithInput } from "../../site/src/examples/slider/WithInput";
import { renderWithSalt } from "./render";

it("gives each input an accessible name, including essential units", async () => {
  await renderWithSalt(
    Object.entries(examples).map(([name, Example]) => <Example key={name} />),
  );
  const inputs = page.getByRole("textbox");
  for (const input of inputs.elements()) {
    expect(input).toHaveAccessibleName(/\S/);
  }
  for (const name of [
    "Amount (USD)",
    "Discount (percent)",
    "Phone number (+1)",
  ]) {
    await expect
      .element(page.getByRole("textbox", { name, exact: true }))
      .toBeVisible();
  }
});

it("shows the default and custom markers for empty read-only fields", async () => {
  await renderWithSalt(<examples.EmptyReadonlyMarker />);
  await expect
    .element(page.getByRole("textbox", { name: "Middle name" }))
    .toHaveValue("—");
  await expect
    .element(page.getByRole("textbox", { name: "Phone number" }))
    .toHaveValue("Not provided");
});

it("returns focus after clearing and restoring the name and prevents edits when read-only", async () => {
  await renderWithSalt(<examples.ButtonAdornments />);
  const input = page.getByRole("textbox", { name: "Report name" });
  const clear = page.getByRole("button", { name: "Clear report name" });
  const restore = page.getByRole("button", { name: "Restore original name" });

  await input.click();
  await userEvent.tab();
  await expect.element(clear).toHaveFocus();
  await userEvent.keyboard("{Enter}");
  await expect.element(input).toHaveValue("");
  await expect.element(input).toHaveFocus();
  await userEvent.tab({ shift: true });
  await expect.element(restore).toHaveFocus();
  await userEvent.keyboard("{Enter}");
  await expect.element(input).toHaveValue("Quarterly report");
  await expect.element(input).toHaveFocus();

  await input.fill("Annual report");
  await page.getByRole("checkbox", { name: "Make read-only" }).click();
  await expect.element(input).toHaveAttribute("readonly");
  await expect.element(clear).toBeDisabled();
  await expect.element(restore).toBeDisabled();
});

it("updates the error state and feedback when the title changes", async () => {
  await renderWithSalt(<examples.Validation />);
  const input = page.getByRole("textbox", { name: /Report title/ });
  await expect.element(input).toHaveAttribute("aria-invalid", "true");
  await expect
    .element(input)
    .toHaveAccessibleDescription(/up to 30 characters/);
  await input.fill("Expenses");
  await expect.element(input).not.toHaveAttribute("aria-invalid", "true");
  await expect
    .element(input)
    .toHaveAccessibleDescription(/22 of 30 characters remaining/);
});

it("keeps the slider in sync with valid numbers and corrects edits on blur", async () => {
  await renderWithSalt(<WithInput />);
  const input = page.getByRole("spinbutton", { name: "Brightness level" });
  const slider = page.getByRole("slider", { name: "Adjust brightness" });
  await input.fill("-12");
  await expect.element(slider).toHaveAttribute("aria-valuenow", "-12");
  await input.fill("60");
  await expect.element(input).toHaveAttribute("aria-invalid", "true");
  await expect
    .element(input)
    .toHaveAccessibleDescription(/Enter a value from -50 to 50/);
  await expect.element(slider).toHaveAttribute("aria-valuenow", "-12");
  await userEvent.tab();
  await expect.element(input).toHaveValue("50");
  await expect.element(input).not.toHaveAttribute("aria-invalid", "true");
  await expect.element(slider).toHaveAttribute("aria-valuenow", "50");
  await userEvent.keyboard("{ArrowLeft}");
  await expect.element(input).toHaveValue("49");
  await input.fill("-");
  await userEvent.tab();
  await expect.element(input).toHaveValue("49");
});
