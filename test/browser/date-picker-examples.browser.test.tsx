import { AdapterLuxon } from "@salt-ds/date-adapters/luxon";
import { expect, it } from "vitest";
import { page, userEvent } from "vitest/browser";
import { CustomParser } from "../../site/src/examples/date-input/CustomParser";
import { RangeControlled } from "../../site/src/examples/date-input/RangeControlled";
import { RangeWithLocale } from "../../site/src/examples/date-input/RangeWithLocale";
import { RangeWithTimezone } from "../../site/src/examples/date-input/RangeWithTimezone";
import { ControlledOpen } from "../../site/src/examples/date-picker/ControlledOpen";
import { RangeWithConfirmation } from "../../site/src/examples/date-picker/RangeWithConfirmation";
import { RangeWithCustomPanel } from "../../site/src/examples/date-picker/RangeWithCustomPanel";
import { RangeWithFormField } from "../../site/src/examples/date-picker/RangeWithFormField";
import { RangeWithInitialError } from "../../site/src/examples/date-picker/RangeWithInitialError";
import { RangeWithLocaleEsES } from "../../site/src/examples/date-picker/RangeWithLocaleEsES";
import { RangeWithMinMaxDate } from "../../site/src/examples/date-picker/RangeWithMinMaxDate";
import { RangeWithUnselectableDates } from "../../site/src/examples/date-picker/RangeWithUnselectableDates";
import { SingleWithCustomParser } from "../../site/src/examples/date-picker/SingleWithCustomParser";
import { SingleWithMinMaxDate } from "../../site/src/examples/date-picker/SingleWithMinMaxDate";
import { SingleWithUnselectableDates } from "../../site/src/examples/date-picker/SingleWithUnselectableDates";
import { MinMax } from "../../site/src/examples/localization-provider/MinMax";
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

it("returns to the end date when it opened the range confirmation calendar", async () => {
  await renderWithSalt(<RangeWithConfirmation />, {
    dateAdapter: new AdapterLuxon(),
  });
  const end = page.getByRole("textbox", { name: /end date/i });
  await end.click();
  await userEvent.keyboard("{ArrowDown}");
  await expect.element(page.getByRole("dialog")).toBeVisible();
  await userEvent.keyboard("{Escape}");
  await expect.element(page.getByRole("dialog")).not.toBeInTheDocument();
  await expect.element(end).toHaveFocus();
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
  ["Spanish locale", RangeWithLocaleEsES, "23 ago 2025", "25 ago 2025"],
  ["custom panel", RangeWithCustomPanel, "10 Jun 2024", "14 Jun 2024"],
  ["calendar limits", MinMax, "15 Jan 2026", "20 Feb 2026"],
  ["time zone", RangeWithTimezone, "10 Jun 2024", "14 Jun 2024"],
] as const)(
  "marks only the invalid date and preserves the other value in the %s example",
  async (_, Example, first, last) => {
    await renderWithSalt(<Example />, { dateAdapter: new AdapterLuxon() });
    const start = page.getByRole("textbox", { name: /start date/i });
    const end = page.getByRole("textbox", { name: /end date/i });
    await start.fill(first);
    await end.fill("bad date");
    await userEvent.keyboard("{Enter}");
    await expect.element(end).toHaveAttribute("aria-invalid", "true");
    await expect.element(end).toHaveAccessibleDescription(/end date/i);
    await expect.element(start).not.toHaveAttribute("aria-invalid", "true");

    await end.fill(last);
    await userEvent.keyboard("{Enter}");
    await expect.element(end).not.toHaveAttribute("aria-invalid", "true");
    await expect.element(start).toHaveValue(first);

    await start.fill("bad date");
    await userEvent.keyboard("{Enter}");
    await expect.element(start).toHaveAttribute("aria-invalid", "true");
    await expect.element(start).toHaveAccessibleDescription(/start date/i);
    await expect.element(end).not.toHaveAttribute("aria-invalid", "true");

    await start.fill(first);
    await userEvent.keyboard("{Enter}");
    await expect.element(start).not.toHaveAttribute("aria-invalid", "true");
    await expect.element(end).toHaveValue(last);
  },
);

it.each([
  ["controlled", RangeControlled, "24 Jan 2026", "20 Jan 2026"],
  ["time zone", RangeWithTimezone, "24 Jan 2026", "20 Jan 2026"],
  ["localized", RangeWithLocale, "24 ago 2026", "20 ago 2026"],
] as const)(
  "identifies a reversed reporting period in the %s date inputs and allows same-day ranges",
  async (_, Example, later, earlier) => {
    await renderWithSalt(<Example />, { dateAdapter: new AdapterLuxon() });
    const start = page.getByRole("textbox", { name: /start date/i });
    const end = page.getByRole("textbox", { name: /end date/i });
    await start.fill(later);
    await end.fill(earlier);
    await userEvent.keyboard("{Enter}");
    await expect.element(start).toHaveAttribute("aria-invalid", "true");
    await expect
      .element(start)
      .toHaveAccessibleDescription(/on or before the end date/i);
    await expect.element(end).not.toHaveAttribute("aria-invalid", "true");
    await start.fill(earlier);
    await userEvent.keyboard("{Enter}");
    await expect.element(start).not.toHaveAttribute("aria-invalid", "true");
    await expect.element(end).toHaveValue(earlier);
  },
);

it.each([
  ["single", SingleWithMinMaxDate],
  ["range", RangeWithMinMaxDate],
] as const)(
  "uses inclusive date limits with a Spanish locale in the %s picker",
  async (_, Example) => {
    await renderWithSalt(<Example />, {
      dateAdapter: new AdapterLuxon(),
      dateLocale: "es-ES",
    });
    const input = page.getByRole("textbox").first();
    await expect
      .element(input)
      .toHaveAccessibleDescription(/15 ene 2030.*15 ene 2031/);
    for (const [date, invalid] of [
      ["14 ene 2030", true],
      ["15 ene 2030", false],
      ["16 ene 2031", true],
      ["15 ene 2031", false],
    ] as const) {
      await input.fill(date);
      await userEvent.keyboard("{Enter}");
      if (invalid) {
        await expect.element(input).toHaveAttribute("aria-invalid", "true");
      } else {
        await expect.element(input).not.toHaveAttribute("aria-invalid", "true");
      }
    }
  },
);

it("shows an available month and keeps the last complete limits when either date is cleared", async () => {
  await renderWithSalt(<MinMax />);
  const start = page.getByRole("textbox", { name: /start date/i });
  const end = page.getByRole("textbox", { name: /end date/i });
  const first = page.getByRole("button", { name: "Tuesday 02 February 2027" });
  const before = page.getByRole("button", { name: "Monday 01 February 2027" });
  await end.fill("01 Apr 2027");
  await start.fill("02 Feb 2027");
  await userEvent.keyboard("{Enter}");
  await expect.element(first).toBeVisible();
  await end.fill("");
  await userEvent.keyboard("{Enter}");
  await expect.element(start).not.toHaveAttribute("aria-invalid", "true");
  await expect.element(before).toHaveAttribute("aria-disabled", "true");
  await expect.element(first).not.toHaveAttribute("aria-disabled", "true");

  await end.fill("01 Apr 2027");
  await start.fill("");
  await userEvent.keyboard("{Enter}");
  await expect.element(end).not.toHaveAttribute("aria-invalid", "true");
  await expect.element(before).toHaveAttribute("aria-disabled", "true");
});

it.each([
  ["start", "20 Jan 2026"],
  ["end", "10 Jan 2026"],
])(
  "clears the selected day only when a valid %s date excludes it",
  async (limit, excluded) => {
    await renderWithSalt(<MinMax />);
    const field = page.getByRole("textbox", {
      name: new RegExp(`${limit} date`, "i"),
    });
    const day = page.getByRole("button", { name: /15 January 2026/ });
    await day.click();
    for (const value of ["", "invalid", "15 Jan 2026"]) {
      await field.fill(value);
      await userEvent.keyboard("{Enter}");
      await expect.element(day).toHaveAccessibleName(/selected/);
      await expect.element(day).toHaveAttribute("tabindex", "0");
    }

    await field.fill(excluded);
    await userEvent.tab();
    await expect.element(day).toHaveAttribute("aria-disabled", "true");
    await expect.element(day).not.toHaveAccessibleName(/selected/);
    await expect.element(day).toHaveAttribute("tabindex", "-1");
    const tabbableDays = page
      .getByRole("button", { name: /\d{2} January 2026/ })
      .elements()
      .filter((button) => button.tabIndex === 0);
    expect(tabbableDays).toHaveLength(1);
    expect(tabbableDays[0]).not.toHaveAttribute("aria-disabled", "true");

    await field.fill("15 Jan 2026");
    await userEvent.keyboard("{Enter}");
    await expect.element(day).not.toHaveAccessibleName(/selected/);
  },
);

it.each([
  ["input", CustomParser],
  ["picker", SingleWithCustomParser],
] as const)(
  "rejects oversized offsets and applies a signed offset in the date %s",
  async (_, Example) => {
    await renderWithSalt(<Example />, { dateAdapter: new AdapterLuxon() });
    const field = page.getByRole("textbox");
    await field.fill("+9999999999");
    await userEvent.keyboard("{Enter}");
    await expect.element(field).toHaveAttribute("aria-invalid", "true");
    await field.fill("10 Jun 2024");
    await userEvent.keyboard("{Enter}");
    await field.fill("+7");
    await userEvent.keyboard("{Enter}");
    await expect.element(field).toHaveValue("17 Jun 2024");
    await expect.element(field).not.toHaveAttribute("aria-invalid", "true");
  },
);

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
