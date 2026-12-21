import { composeStories } from "@storybook/react-vite";
import { expect, it } from "vitest";
import { page, userEvent } from "vitest/browser";
import * as dialogs from "~stories/dialog/dialog.stories";
import { Success as BannerSuccess } from "../../site/src/examples/banner/Success";
import { Default as DefaultDialog } from "../../site/src/examples/dialog/Default";
import { PreventAccidentalDismissal } from "../../site/src/examples/dialog/PreventAccidentalDismissal";
import { Announced } from "../../site/src/examples/system-status/Announced";
import { Interactive } from "../../site/src/examples/system-status/Interactive";
import { Placement } from "../../site/src/examples/system-status/Placement";
import { Success as ToastSuccess } from "../../site/src/examples/toast/Success";
import { renderWithSalt } from "./render";

const { MandatoryAction } = composeStories(dialogs);

it("keeps focus and follows the new dialog action order after resizing", async () => {
  await page.viewport(1280, 1024);
  await renderWithSalt(<DefaultDialog />);
  await page.getByRole("button", { name: "Open default dialog" }).click();
  const dialog = page.getByRole("dialog");
  const cancel = dialog.getByRole("button", { name: "Cancel" });
  const privacy = dialog.getByRole("button", { name: "My privacy settings" });
  const first = dialog.getByRole("button").first();
  (cancel.element() as HTMLButtonElement).focus();

  await page.viewport(390, 844);
  await expect.element(first).toHaveTextContent("Accept");
  await expect.element(cancel).toHaveFocus();
  await userEvent.tab();
  await expect.element(privacy).toHaveFocus();

  await page.viewport(1280, 1024);
  await expect.element(first).toHaveTextContent("My privacy settings");
  await expect.element(privacy).toHaveFocus();
  await userEvent.tab();
  await expect.element(cancel).toHaveFocus();
});

it.each([
  ["site", PreventAccidentalDismissal],
  ["Storybook", MandatoryAction],
] as const)(
  "describes the transaction and keeps focus on Cancel when the %s alert resizes",
  async (_, Example) => {
    await page.viewport(1280, 1024);
    await renderWithSalt(<Example />);
    const trigger = page.getByRole("button", { name: "Delete transaction" });
    await trigger.click();
    const alert = page.getByRole("alertdialog", {
      name: "Delete transaction?",
    });
    await expect
      .element(alert)
      .toHaveAccessibleDescription(
        "This will permanently delete transaction 1428.",
      );
    const cancel = alert.getByRole("button", { name: "Cancel" });
    const firstAction = alert.getByRole("button").first();
    await expect.element(cancel).toHaveFocus();
    await page.viewport(390, 844);
    await expect.element(firstAction).toHaveTextContent("Delete");
    await expect.element(cancel).toHaveFocus();
    await page.viewport(1280, 1024);
    await expect.element(firstAction).toHaveTextContent("Cancel");
    await expect.element(cancel).toHaveFocus();
    await userEvent.keyboard("{Escape}");
    await expect.element(trigger).toHaveFocus();
  },
);

it.each([
  { name: "banner", Example: BannerSuccess, message: "contact details" },
  { name: "toast", Example: ToastSuccess, message: "File uploaded" },
  { name: "system status", Example: Announced, message: "running slower" },
])(
  "keeps one polite region mounted across $name updates",
  async ({ name, Example, message }) => {
    const { container } = await renderWithSalt(<Example />);
    const trigger = page.getByRole("button", { name: `Show ${name}` });
    const region = page.getByRole("status").element();
    expect(region).toBeEmptyDOMElement();

    await userEvent.tab();
    await expect.element(trigger).toHaveFocus();
    for (let attempt = 0; attempt < 2; attempt++) {
      await userEvent.keyboard("{Enter}");
      await expect.element(trigger).toHaveFocus();
      expect(region.textContent).toContain(message);
      expect(
        container.querySelectorAll('[role="status"], [role="alert"]'),
      ).toHaveLength(1);

      await userEvent.tab();
      await expect
        .element(page.getByRole("button", { name: `Dismiss ${name}` }))
        .toHaveFocus();
      await userEvent.keyboard("{Enter}");
      await expect.element(trigger).toHaveFocus();
      expect(page.getByRole("status").element()).toBe(region);
      expect(region).toBeEmptyDOMElement();
    }
  },
);

it("shows and hides service details without moving focus", async () => {
  await renderWithSalt(<Interactive />);
  const action = page.getByRole("button", { name: "View status" });
  const details = page.getByText(/Payment history/);
  await userEvent.tab();
  await expect.element(action).toHaveFocus();
  await expect.element(action).toHaveAttribute("aria-expanded", "false");
  await expect.element(details).not.toBeVisible();
  await userEvent.keyboard("{Enter}");
  await expect.element(details).toBeVisible();
  const hide = page.getByRole("button", { name: "Hide status" });
  await expect.element(hide).toHaveFocus();
  await expect.element(hide).toHaveAttribute("aria-expanded", "true");
  await userEvent.keyboard("{Enter}");
  await expect.element(action).toHaveFocus();
  await expect.element(details).not.toBeVisible();
});

it("moves focus to the page heading when the initial system status is dismissed", async () => {
  await renderWithSalt(<Placement />);
  const status = page.getByRole("region", { name: "System status" });
  await expect.element(status).toBeVisible();
  await userEvent.tab();
  await expect
    .element(page.getByRole("button", { name: "Dismiss system status" }))
    .toHaveFocus();
  await userEvent.keyboard("{Enter}");
  await expect.element(status).not.toBeInTheDocument();
  await expect
    .element(page.getByRole("heading", { name: "Payment activity" }))
    .toHaveFocus();
});
