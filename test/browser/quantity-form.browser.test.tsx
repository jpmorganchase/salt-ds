import { type AriaAnnouncer, AriaAnnouncerContext } from "@salt-ds/core";
import { expect, it, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { QuantityForm } from "../../site/src/examples/number-input/QuantityForm";
import { renderWithSalt } from "./render";

const error = "Enter a whole number from 1 to 100.";

it.each(["+57", "57.", "57.000"])(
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

it.each(["0.99999999999999999", "100.000000000000001"])(
  "rejects %s before rounding on Enter and Save",
  async (draft) => {
    await renderWithSalt(<QuantityForm />);
    const quantity = page.getByRole("spinbutton", { name: /Quantity/ });
    const status = page.getByRole("status");
    await quantity.fill(draft);
    await userEvent.keyboard("{Enter}");
    await expect.element(quantity).toHaveAccessibleDescription(error);
    await expect.element(status).toBeEmptyDOMElement();

    await quantity.fill("1");
    await quantity.fill(draft);
    await page.getByRole("button", { name: "Save" }).click();
    await expect.element(quantity).toHaveValue(draft);
    await expect.element(quantity).toHaveAccessibleDescription(error);
    await expect.element(status).toBeEmptyDOMElement();
  },
);

it("rejects incomplete and long fractional quantities without losing the draft", async () => {
  await renderWithSalt(<QuantityForm />);
  const quantity = page.getByRole("spinbutton", { name: /Quantity/ });
  const smallFraction = `0.${"0".repeat(100)}1`;
  for (const draft of ["-", smallFraction]) {
    await quantity.fill(draft);
    await userEvent.keyboard("{Enter}");
    await expect.element(quantity).toHaveAccessibleDescription(error);
    await userEvent.tab();
    await expect.element(quantity).toHaveValue(draft);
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
