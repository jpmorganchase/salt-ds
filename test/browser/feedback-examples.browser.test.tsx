import { expect, it } from "vitest";
import { page, userEvent } from "vitest/browser";
import { Success as BannerSuccess } from "../../site/src/examples/banner/Success";
import { Announced } from "../../site/src/examples/system-status/Announced";
import { Interactive } from "../../site/src/examples/system-status/Interactive";
import { Placement } from "../../site/src/examples/system-status/Placement";
import { Success as ToastSuccess } from "../../site/src/examples/toast/Success";
import { renderWithSalt } from "./render";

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
