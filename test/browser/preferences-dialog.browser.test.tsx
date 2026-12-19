import { composeStories } from "@storybook/react-vite";
import { afterEach, expect, it } from "vitest";
import { page, userEvent } from "vitest/browser";
import * as stories from "~stories/patterns/preferences-dialog/preferences-dialog.stories";
import { PreferencesDialog } from "../../site/src/examples/parent-child-layout/PreferencesDialog";
import { mouse } from "./pointer";
import { renderWithSalt } from "./render";

const { PreferencesDialog: WithActions } = composeStories(stories);
const button = (name: string) =>
  page.getByRole("button", { name, exact: true });
const open = () => button("Open Preferences Dialog").click();

afterEach(async () => {
  await page.viewport(1280, 1024);
});

it.each([
  ["Display", "Same window", PreferencesDialog],
  ["Grid", "Large", WithActions],
] as const)(
  "preserves focus in %s when the preferences layout expands and collapses",
  async (section, label, Example) => {
    await page.viewport(390, 844);
    await renderWithSalt(<Example />);
    await open();
    await button(section).click();
    const radio = page.getByRole("radio", { name: label });
    await radio.click();
    await expect.element(radio).toHaveFocus();
    await page.viewport(960, 844);
    await expect.element(button(section)).toBeVisible();
    await expect.element(radio).toHaveFocus();
    await page.viewport(390, 844);
    await expect.element(button("Back")).toBeVisible();
    await expect.element(radio).toHaveFocus();
    await expect.element(radio).toBeChecked();

    await button("Back").click();
    await expect.element(button(section)).toHaveFocus();
    await page.viewport(960, 844);
    await expect.element(radio).toBeVisible();
    await expect.element(button(section)).toHaveFocus();
  },
);

it.each(["Save", "Cancel"])(
  "keeps focus on %s when the button bar changes layout",
  async (action) => {
    await page.viewport(390, 844);
    await renderWithSalt(<WithActions />);
    await open();
    await button("General").click();
    await page.getByRole("radio", { name: "Vertical" }).click();
    await userEvent.tab();
    if (action === "Cancel") await userEvent.tab();
    await expect.element(button(action)).toHaveFocus();

    await page.viewport(960, 844);
    await expect.element(button("General")).toBeVisible();
    await expect.element(button(action)).toHaveFocus();
    await page.viewport(390, 844);
    await expect.element(button("Back")).toBeVisible();
    await expect.element(button(action)).toHaveFocus();
  },
);

it("focuses the selected category when resizing removes the Back button", async () => {
  await page.viewport(390, 844);
  await renderWithSalt(<WithActions />);
  await open();
  await button("Grid").click();
  const back = button("Back");
  await expect.element(back).toBeVisible();
  (back.element() as HTMLButtonElement).focus();
  await expect.element(back).toHaveFocus();
  await page.viewport(960, 844);
  await expect.element(button("Grid")).toHaveFocus();
});

it("keeps focus on the chosen discard action when the buttons reorder", async () => {
  await page.viewport(960, 844);
  await renderWithSalt(<WithActions />);
  await open();
  await button("General").click();
  await page.getByRole("radio", { name: "Vertical" }).click();
  await button("Cancel").click();
  await expect.element(button("Keep editing")).toHaveFocus();
  await userEvent.tab();
  const discard = button("Discard changes");
  await expect.element(discard).toHaveFocus();
  await page.viewport(390, 844);
  const actions = page.getByRole("dialog").getByRole("button");
  await expect.element(actions.first()).toHaveTextContent("Discard changes");
  await expect.element(discard).toHaveFocus();
  await userEvent.tab();
  await expect.element(button("Keep editing")).toHaveFocus();
  await page.viewport(960, 844);
  await expect.element(actions.first()).toHaveTextContent("Keep editing");
  await expect.element(button("Keep editing")).toHaveFocus();
});

it("keeps each section's live settings when switching sections and reopening", async () => {
  await page.viewport(1280, 900);
  await renderWithSalt(<PreferencesDialog />);
  await open();
  await button("Account").click();
  const email = page.getByRole("textbox", { name: "Email" });
  await email.fill("user@example.com");
  await button("Export").click();
  const suffix = page.getByRole("textbox", { name: "Suffix" });
  await expect.element(suffix).toHaveValue("");
  await expect
    .element(page.getByRole("combobox", { name: "Color profile" }))
    .toHaveTextContent("sRGB");
  await suffix.fill("-final");
  await button("Account").click();
  await expect.element(email).toHaveValue("user@example.com");
  await button("Close dialog").click();
  await expect.element(page.getByRole("dialog")).not.toBeInTheDocument();
  await open();
  await button("Export").click();
  await expect.element(suffix).toHaveValue("-final");
});

it("saves across sections and discards edits only after confirmation", async () => {
  await page.viewport(1280, 900);
  await renderWithSalt(<WithActions />);
  await open();
  await button("Grid").click();
  const filters = page.getByRole("switch", { name: "Column filters" });
  await filters.click();
  await button("General").click();
  const vertical = page.getByRole("radio", { name: "Vertical" });
  await vertical.click();
  await button("Save").click();
  await expect.element(page.getByRole("dialog")).not.toBeInTheDocument();
  await open();
  await expect.element(vertical).toBeChecked();
  await button("Grid").click();
  await expect.element(filters).toBeChecked();
  await filters.click();
  await button("Cancel").click();
  await expect.element(button("Keep editing")).toHaveFocus();
  await expect
    .element(button("Keep editing"))
    .toHaveAccessibleDescription(
      /unsaved changes across all preference sections/,
    );
  await expect
    .element(page.getByRole("dialog"))
    .toHaveAccessibleName("Discard changes?");
  await button("Discard changes").click();
  await expect.element(page.getByRole("dialog")).not.toBeInTheDocument();
  await expect.element(button("Open Preferences Dialog")).toHaveFocus();
  await open();
  await expect.element(filters).toBeChecked();
});

it("closes immediately when preferences are untouched or changed back", async () => {
  await renderWithSalt(<WithActions />);
  await open();
  await button("Cancel").click();
  await expect.element(page.getByRole("dialog")).not.toBeInTheDocument();
  await open();
  const security = page.getByRole("combobox", { name: "Security type" });
  await security.click();
  await page.getByRole("option", { name: "Soft token" }).click();
  await security.click();
  await page.getByRole("option", { name: "Password" }).click();
  await userEvent.keyboard("{Escape}");
  await expect.element(page.getByRole("dialog")).not.toBeInTheDocument();
});

it.each(["Escape", "Cancel"])(
  "keeps the draft and returns focus to the current section after %s",
  async (dismissal) => {
    await renderWithSalt(<WithActions />);
    await open();
    await button("Grid").click();
    const filters = page.getByRole("switch", { name: "Column filters" });
    await filters.click();
    if (dismissal === "Escape") {
      await userEvent.keyboard("{Escape}");
    } else {
      await mouse.click({ x: 4, y: 4 });
      await expect.element(filters).toBeChecked();
      await button("Cancel").click();
    }
    await expect.element(button("Keep editing")).toHaveFocus();
    await userEvent.keyboard(dismissal === "Escape" ? "{Escape}" : "{Enter}");
    await expect
      .element(page.getByRole("heading", { name: "Grid" }))
      .toHaveFocus();
    await expect.element(filters).toBeChecked();
  },
);

it("returns focus to the selected category when keeping edits in the collapsed view", async () => {
  await page.viewport(390, 844);
  await renderWithSalt(<WithActions />);
  await open();
  await button("Grid").click();
  const filters = page.getByRole("switch", { name: "Column filters" });
  await filters.click();
  await button("Back").click();
  await button("Cancel").click();
  await expect.element(button("Keep editing")).toHaveFocus();
  await userEvent.keyboard("{Enter}");
  await expect.element(button("Grid")).toHaveFocus();
  await userEvent.keyboard("{Enter}");
  await expect.element(filters).toBeChecked();
});

it("returns to an invalid export width before saving from another section", async () => {
  await page.viewport(1280, 900);
  await renderWithSalt(<WithActions />);
  await open();
  await button("Export").click();
  const width = page.getByRole("spinbutton", { name: "Widget export width" });
  await width.fill("");
  await width.fill("-.");
  await expect.element(width).toHaveValue("");
  await width.fill(`0.${"1".repeat(101)}`);
  await expect.element(width).toHaveValue("");
  await button("General").click();
  await button("Save").click();
  await expect.element(width).toHaveFocus();
  await expect.element(width).toHaveAttribute("aria-invalid", "true");
  await expect
    .element(width)
    .toHaveAccessibleDescription(/whole number of pixels greater than zero/);

  await width.fill("0");
  await button("Save").click();
  await expect.element(width).toHaveFocus();
  await width.fill("640");
  await expect.element(width).toHaveAttribute("aria-invalid", "false");
  await button("Save").click();
  await expect.element(page.getByRole("dialog")).not.toBeInTheDocument();
  await open();
  await expect.element(width).toHaveValue("640");
});

it("moves focus to the settings heading and back to the selected category when collapsed", async () => {
  await page.viewport(390, 844);
  await renderWithSalt(<PreferencesDialog />);
  await open();
  await expect.element(button("Close dialog")).toHaveFocus();
  await userEvent.tab();
  await expect.element(button("Display")).toHaveFocus();
  await userEvent.tab();
  await expect.element(button("Account")).toHaveFocus();
  await userEvent.keyboard("{Enter}");
  await expect
    .element(page.getByRole("heading", { name: "Account" }))
    .toHaveFocus();
  await userEvent.tab({ shift: true });
  await expect.element(button("Back")).toHaveFocus();
  await userEvent.keyboard("{Enter}");
  await expect.element(button("Account")).toHaveFocus();
});

it("keeps focus on the category when the layout narrows during discard confirmation", async () => {
  await page.viewport(960, 844);
  await renderWithSalt(<WithActions />);
  await open();
  await button("Grid").click();
  const filters = page.getByRole("switch", { name: "Column filters" });
  await filters.click();
  await button("Grid").click();
  await button("Cancel").click();
  await expect.element(button("Keep editing")).toHaveFocus();
  await page.viewport(390, 844);
  await expect
    .element(page.getByRole("dialog").getByRole("button").first())
    .toHaveTextContent("Discard changes");
  await userEvent.keyboard("{Enter}");
  await expect.element(button("Grid")).toHaveFocus();
  await userEvent.keyboard("{Enter}");
  await expect.element(filters).toBeChecked();
});
