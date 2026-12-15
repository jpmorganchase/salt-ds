import { expect, it } from "vitest";
import { page, userEvent } from "vitest/browser";
import { Success as BannerSuccess } from "../../site/src/examples/banner/Success";
import { Success as ToastSuccess } from "../../site/src/examples/toast/Success";
import { renderWithSalt } from "./render";

it.each([
  { name: "banner", Example: BannerSuccess, message: "contact details" },
  { name: "toast", Example: ToastSuccess, message: "File uploaded" },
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
