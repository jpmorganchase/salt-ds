import { AdapterLuxon } from "@salt-ds/date-adapters/luxon";
import { expect, it } from "vitest";
import { page, userEvent } from "vitest/browser";
import { ControlledOpen } from "../../site/src/examples/date-picker/ControlledOpen";
import { RangeWithFormField } from "../../site/src/examples/date-picker/RangeWithFormField";
import { RangeWithInitialError } from "../../site/src/examples/date-picker/RangeWithInitialError";
import { RangeWithUnselectableDates } from "../../site/src/examples/date-picker/RangeWithUnselectableDates";
import { SingleWithUnselectableDates } from "../../site/src/examples/date-picker/SingleWithUnselectableDates";
import { renderWithSalt } from "./render";

async function openPicker() {
  await renderWithSalt(
    <>
      <ControlledOpen />
      <input
        aria-label="Notes"
        style={{ position: "fixed", top: 20, left: 20 }}
      />
    </>,
    { dateAdapter: new AdapterLuxon() },
  );
  const input = page.getByRole("textbox", { name: /Settlement date/ });
  await input.click();
  await userEvent.keyboard("{ArrowDown}");
  await expect.element(page.getByRole("dialog")).toBeVisible();
  return input;
}

it.each(["Apply", "Cancel", "Escape"])(
  "returns focus to the input after %s in the controlled date picker",
  async (action) => {
    const input = await openPicker();
    await userEvent.keyboard("{Enter}");
    if (action === "Escape") {
      await userEvent.keyboard("{Escape}");
    } else {
      await page
        .getByRole("button", { name: new RegExp(`^${action} `) })
        .click();
    }
    await expect.element(page.getByRole("dialog")).not.toBeInTheDocument();
    await expect.element(input).toHaveFocus();
    if (action === "Apply") {
      await expect.element(input).not.toHaveValue("");
    } else {
      await expect.element(input).toHaveValue("");
    }
  },
);

it("preserves focus on the control clicked outside the date picker", async () => {
  await openPicker();
  const next = page.getByLabelText("Notes");
  await next.click();
  await expect.element(page.getByRole("dialog")).not.toBeInTheDocument();
  await expect.element(next).toHaveFocus();
});

it("keeps the range correction visible when the calendar opens", async () => {
  await renderWithSalt(<RangeWithFormField />, {
    dateAdapter: new AdapterLuxon(),
  });
  const start = page.getByRole("textbox", { name: /start date/i });
  const end = page.getByRole("textbox", { name: /end date/i });
  await start.fill("14 Jun 2024");
  await end.fill("10 Jun 2024");
  await userEvent.keyboard("{Enter}");
  await expect.element(start).toHaveAttribute("aria-invalid", "true");
  await expect.element(end).not.toHaveAttribute("aria-invalid", "true");
  const correction = /start date on or before the end date/i;
  await expect.element(start).toHaveAccessibleDescription(correction);
  await userEvent.keyboard("{ArrowDown}");
  await expect
    .element(page.getByRole("dialog").getByText(correction))
    .toBeVisible();
});

it("identifies the invalid end date and keeps the valid start date after correction", async () => {
  await renderWithSalt(<RangeWithInitialError />, {
    dateAdapter: new AdapterLuxon(),
  });
  const start = page.getByRole("textbox", { name: /start date/i });
  const end = page.getByRole("textbox", { name: /end date/i });
  await expect.element(start).not.toHaveAttribute("aria-invalid", "true");
  await expect.element(end).toHaveAttribute("aria-invalid", "true");
  await expect.element(end).toHaveAccessibleDescription(/valid end date/i);
  await end.fill("14 Jun 2024");
  await userEvent.keyboard("{Enter}");
  await expect.element(end).not.toHaveAttribute("aria-invalid", "true");
  await expect.element(start).toHaveValue("10 Jun 2024");
});

it.each([
  ["single", SingleWithUnselectableDates],
  ["range", RangeWithUnselectableDates],
] as const)(
  "rejects Sunday and accepts the suggested weekday in the %s picker",
  async (_, Example) => {
    await renderWithSalt(<Example />, { dateAdapter: new AdapterLuxon() });
    const input = page.getByRole("textbox").first();
    await expect.element(input).toHaveAccessibleDescription(/10 Jun 2024/);
    await input.fill("09 Jun 2024");
    await userEvent.keyboard("{Enter}");
    await expect.element(input).toHaveAttribute("aria-invalid", "true");
    await input.fill("10 Jun 2024");
    await userEvent.keyboard("{Enter}");
    await expect.element(input).not.toHaveAttribute("aria-invalid", "true");
  },
);
