import { type AriaAnnouncer, AriaAnnouncerContext } from "@salt-ds/core";
import { expect, it, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { QuantityForm } from "../../site/src/examples/number-input/QuantityForm";
import { renderWithSalt } from "./render";

const error = "Enter a whole number from 1 to 100.";

it.each(["+57", "57."])(
  "submits %s consistently with Enter and Save",
  async (text) => {
    await renderWithSalt(<QuantityForm />);
    const quantity = page.getByRole("spinbutton", { name: /Quantity/ });
    const status = page.getByRole("status");
    await quantity.fill(text);
    await userEvent.keyboard("{Enter}");
    await expect.element(status).toHaveTextContent("Saved quantity: 57");
    await userEvent.tab();
    await expect.element(quantity).toHaveValue("57");
    await expect.element(status).toHaveTextContent("Saved quantity: 57");
    await quantity.fill("1");
    await expect.element(status).toBeEmptyDOMElement();
    await quantity.fill(text);
    await page.getByRole("button", { name: "Save" }).click();
    await expect.element(status).toHaveTextContent("Saved quantity: 57");
  },
);

it("rejects incomplete and long fractional quantities without losing the draft", async () => {
  await renderWithSalt(<QuantityForm />);
  const quantity = page.getByRole("spinbutton", { name: /Quantity/ });
  for (const draft of ["-", `1.${"2".repeat(101)}`]) {
    await quantity.fill(draft);
    await userEvent.keyboard("{Enter}");
    await expect.element(quantity).toHaveValue(draft);
    await expect.element(quantity).toHaveAccessibleDescription(error);
    await userEvent.tab();
    await expect.element(quantity).toHaveAttribute("aria-invalid", "true");
    await expect.element(page.getByRole("status")).toBeEmptyDOMElement();
  }
});

it("returns focus after rendering the error and announces it only if focus stays in the field", async () => {
  const announce = vi.fn<AriaAnnouncer["announce"]>();
  await renderWithSalt(
    <AriaAnnouncerContext.Provider value={{ announce }}>
      <QuantityForm />
    </AriaAnnouncerContext.Provider>,
  );
  const quantity = page.getByRole("spinbutton", { name: /Quantity/ });
  const input = quantity.element();
  const onFocus = vi.fn(() => {
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAccessibleDescription(error);
  });
  input.addEventListener("focus", onFocus, { once: true });
  await page.getByRole("button", { name: "Save" }).click();
  await expect.element(quantity).toHaveFocus();
  expect(onFocus).toHaveBeenCalledOnce();
  expect(announce).not.toHaveBeenCalled();
  await quantity.fill("+1.5");
  await userEvent.keyboard("{Enter}");
  await expect.element(quantity).toHaveAccessibleDescription(error);
  await userEvent.tab();
  await expect.element(quantity).toHaveValue("1.5");
  await expect.element(quantity).toHaveAttribute("aria-invalid", "true");
  await expect.element(quantity).toHaveAccessibleDescription(error);
  expect(announce.mock.calls.map(([message]) => message)).toEqual([error]);
  await quantity.fill("12");
  await expect.element(quantity).not.toHaveAttribute("aria-invalid", "true");
});

it("keeps a small decimal editable after the quantity loses focus", async () => {
  await renderWithSalt(<QuantityForm />);
  const quantity = page.getByRole("spinbutton", { name: /Quantity/ });
  await quantity.fill("0.0000001");
  await userEvent.keyboard("{Enter}");
  await userEvent.tab();
  await expect.element(quantity).toHaveAccessibleDescription(error);
  await quantity.click();
  await userEvent.keyboard("{Control>}a{/Control}{ArrowRight}{Backspace}");
  expect(quantity.element()).toHaveValue("0.000000");
});
