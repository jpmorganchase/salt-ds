import { expect, it } from "vitest";
import { page } from "vitest/browser";
import {
  GroupedWithMultipleColumns,
  WithControls,
} from "../../site/src/examples/form-field";
import { renderWithSalt } from "./render";

it("names the mailing address group and keeps individual field labels", async () => {
  await renderWithSalt(<GroupedWithMultipleColumns />);
  const address = page.getByRole("group", { name: "Mailing address" });
  await expect
    .element(address.getByRole("textbox", { name: "City" }))
    .toHaveValue("Chicago");
  await expect
    .element(address.getByRole("textbox", { name: "ZIP code" }))
    .toHaveValue("60601");
});

it("preserves the default assignment when adding another", async () => {
  await renderWithSalt(<WithControls />);
  const assignments = page.getByRole("group", { name: "Assignment" });
  const loan = assignments.getByRole("checkbox", { name: /loan/ });
  const escrow = assignments.getByRole("checkbox", {
    name: "Escrow arrangement",
  });
  await expect.element(loan).toBeChecked();
  await expect.element(escrow).not.toBeChecked();
  await escrow.click();
  await expect.element(escrow).toBeChecked();
  await expect.element(loan).toBeChecked();
});

it("clears each choice group's error independently", async () => {
  await renderWithSalt(<WithControls />);
  const owner = page.getByRole("radiogroup", { name: "Deal owner" });
  const fees = page.getByRole("group", { name: "Fee type" });
  await expect.element(owner).toHaveAttribute("aria-invalid", "true");
  await expect
    .element(owner)
    .toHaveAccessibleDescription("Choose a deal owner.");
  await owner.getByRole("radio", { name: "Subsidiary" }).click();
  await expect.element(owner).not.toHaveAttribute("aria-invalid", "true");
  await expect.element(fees).toHaveAttribute("aria-invalid", "true");
  await expect
    .element(fees)
    .toHaveAccessibleDescription("Select at least one fee type.");
  await fees.getByRole("checkbox", { name: "Retainer fee" }).click();
  await expect.element(fees).not.toHaveAttribute("aria-invalid", "true");
});
