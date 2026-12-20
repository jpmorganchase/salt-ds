import { AdapterLuxon } from "@salt-ds/date-adapters/luxon";
import {
  DatePicker,
  DatePickerOverlay,
  DatePickerRangeGridPanel,
  DatePickerRangeInput,
  DatePickerSingleGridPanel,
  DatePickerSingleInput,
  DatePickerTrigger,
} from "@salt-ds/date-components";
import MockDate from "mockdate";
import { afterEach, expect, it, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { renderWithSalt } from "~browser-test-utils/render";

afterEach(async () => {
  MockDate.reset();
  await page.viewport(1280, 1024);
});

it.each([
  ["single", 1, "July"],
  ["range", 2, "June"],
] as const)(
  "keeps the focused day when the %s grid shows fewer months",
  async (variant, count, firstMonth) => {
    MockDate.set(new Date(2024, 4, 6));
    await page.viewport(1180, 900);
    const dateAdapter = new AdapterLuxon();
    const onVisibleMonthChange = vi.fn();
    const Grid =
      variant === "single"
        ? DatePickerSingleGridPanel
        : DatePickerRangeGridPanel;
    await renderWithSalt(
      <DatePicker selectionVariant={variant}>
        <DatePickerTrigger>
          {variant === "single" ? (
            <DatePickerSingleInput />
          ) : (
            <DatePickerRangeInput />
          )}
        </DatePickerTrigger>
        <DatePickerOverlay>
          <Grid
            numberOfVisibleMonths={{ xs: count, md: 3 }}
            onVisibleMonthChange={onVisibleMonthChange}
          />
        </DatePickerOverlay>
      </DatePicker>,
      { dateAdapter },
    );
    await page.getByRole("textbox").first().click();
    await userEvent.keyboard("{ArrowDown}");
    await expect
      .element(page.getByRole("button", { name: "Monday 06 May 2024" }))
      .toHaveFocus();
    await userEvent.keyboard("{PageDown}{PageDown}");
    const day = page.getByRole("button", { name: "Saturday 06 July 2024" });
    await expect.element(day).toHaveFocus();
    expect(onVisibleMonthChange).not.toHaveBeenCalled();

    await page.viewport(390, 900);
    await expect
      .element(page.getByRole("application", { name: `${firstMonth} 2024` }))
      .toBeInTheDocument();
    await expect.element(day).toHaveFocus();
    expect(onVisibleMonthChange).toHaveBeenCalledOnce();
    expect(onVisibleMonthChange).toHaveBeenCalledWith(null, expect.anything());
    await userEvent.keyboard("{ArrowRight}");
    await expect
      .element(page.getByRole("button", { name: "Sunday 07 July 2024" }))
      .toHaveFocus();
  },
);
