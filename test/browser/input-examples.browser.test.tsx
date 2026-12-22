import { type AriaAnnouncer, AriaAnnouncerContext } from "@salt-ds/core";
import { expect, it, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import * as examples from "../../site/src/examples/input";
import { ButtonAdornments as NumberButtonAdornments } from "../../site/src/examples/number-input/ButtonAdornments";
import { FormattingSuffixPrefix } from "../../site/src/examples/number-input/FormattingSuffixPrefix";
import { WithChangeEvents } from "../../site/src/examples/range-slider/WithChangeEvents";
import { WithFormField as RangeWithFormField } from "../../site/src/examples/range-slider/WithFormField";
import { WithInput as RangeWithInput } from "../../site/src/examples/range-slider/WithInput";
import { WithFormField } from "../../site/src/examples/slider/WithFormField";
import { WithInput } from "../../site/src/examples/slider/WithInput";
import { act, renderWithSalt } from "./render";

it("gives each input an accessible name, including essential units", async () => {
  await renderWithSalt(
    Object.entries(examples).map(([name, Example]) => <Example key={name} />),
  );
  const inputs = page.getByRole("textbox");
  for (const input of inputs.elements()) {
    expect(input).toHaveAccessibleName(/\S/);
  }
  for (const name of [
    "Amount (USD)",
    "Discount (percent)",
    "Phone number (+1)",
  ]) {
    await expect
      .element(page.getByRole("textbox", { name, exact: true }))
      .toBeVisible();
  }
});

it("shows the default and custom markers for empty read-only fields", async () => {
  await renderWithSalt(<examples.EmptyReadonlyMarker />);
  for (const [name, marker] of [
    ["Middle name", "—"],
    ["Phone number", "Not provided"],
  ]) {
    const field = page.getByRole("textbox", { name });
    await expect.element(field).toHaveAttribute("readonly");
    const input = field.element() as HTMLInputElement;
    const displayed = input.matches(":placeholder-shown")
      ? input.placeholder
      : input.value;
    expect(displayed, name).toBe(marker);
  }
});

it("returns focus after clearing and restoring the name and prevents edits when read-only", async () => {
  await renderWithSalt(<examples.ButtonAdornments />);
  const input = page.getByRole("textbox", { name: "Report name" });
  const clear = page.getByRole("button", { name: "Clear report name" });
  const restore = page.getByRole("button", { name: "Restore original name" });

  await input.click();
  await userEvent.tab();
  await expect.element(clear).toHaveFocus();
  await userEvent.keyboard("{Enter}");
  await expect.element(input).toHaveValue("");
  await expect.element(input).toHaveFocus();
  await userEvent.tab({ shift: true });
  await expect.element(restore).toHaveFocus();
  await userEvent.keyboard("{Enter}");
  await expect.element(input).toHaveValue("Quarterly report");
  await expect.element(input).toHaveFocus();

  await input.fill("Annual report");
  await page.getByRole("checkbox", { name: "Make read-only" }).click();
  await expect.element(input).toHaveAttribute("readonly");
  await expect.element(clear).toBeDisabled();
  await expect.element(restore).toBeDisabled();
});

it("updates the error state and feedback when the title changes", async () => {
  await renderWithSalt(<examples.Validation />);
  const input = page.getByRole("textbox", { name: /Report title/ });
  await expect.element(input).toHaveAttribute("aria-invalid", "true");
  await expect
    .element(input)
    .toHaveAccessibleDescription(/up to 30 characters/);
  await input.fill("Expenses");
  await expect.element(input).not.toHaveAttribute("aria-invalid", "true");
  await expect
    .element(input)
    .toHaveAccessibleDescription(/22 of 30 characters remaining/);
});

it.each([
  ["Discount (percent)", "0.0000001%", "0.0000001"],
  ["Price (USD)", "$0.0000001", "$0.000000"],
])(
  "keeps small decimals editable after formatting %s",
  async (name, formatted, edited) => {
    await renderWithSalt(<FormattingSuffixPrefix />);
    const input = page.getByRole("spinbutton", { name });
    await input.fill("0.0000001");
    await userEvent.tab();
    await expect.element(input).toHaveValue(formatted);
    await input.click();
    // End sets a spinbutton to its maximum, so move the caret with ArrowRight.
    await userEvent.keyboard(`{ArrowRight>${formatted.length}/}{Backspace}`);
    await expect.element(input).toHaveValue(edited);
  },
);

it("adds price changes to the live value and only copies it on Sync", async () => {
  vi.useFakeTimers({ toFake: ["setInterval", "clearInterval"] });
  const random = vi.spyOn(Math, "random").mockReturnValue(0.75);
  try {
    await renderWithSalt(<NumberButtonAdornments />);
    const input = page.getByRole("spinbutton", { name: /with sync adornment/ });
    await act(() => {
      vi.advanceTimersByTime(500);
    });
    await expect.element(page.getByText("Live value 15.25")).toBeVisible();
    await expect.element(input).toHaveValue("14.75");
    await page.getByRole("button", { name: /Sync Number input/ }).click();
    await expect.element(input).toHaveValue("15.25");
  } finally {
    random.mockRestore();
    vi.useRealTimers();
  }
});

it("labels sliders and both ends of each range with a measure and unit", async () => {
  await renderWithSalt(
    <>
      <WithFormField />
      <RangeWithFormField />
    </>,
  );
  for (const name of ["Discount (percent)", "Price (USD)"]) {
    await expect
      .element(page.getByRole("slider", { name, exact: true }))
      .toBeVisible();
  }
  for (const name of ["Margin range (percent)", "Price range (USD)"]) {
    expect(
      page.getByRole("slider", { name, exact: true }).elements(),
    ).toHaveLength(2);
  }
});

it("keeps the slider in sync with valid numbers and corrects edits on blur", async () => {
  await renderWithSalt(<WithInput />);
  const input = page.getByRole("spinbutton", { name: "Brightness level" });
  const slider = page.getByRole("slider", { name: "Adjust brightness" });
  await input.fill("-12");
  await expect.element(slider).toHaveAttribute("aria-valuenow", "-12");
  await input.fill("60");
  await expect.element(input).toHaveAttribute("aria-invalid", "true");
  await expect
    .element(input)
    .toHaveAccessibleDescription(/Enter a value from -50 to 50/);
  await expect.element(slider).toHaveAttribute("aria-valuenow", "-12");
  await userEvent.tab();
  await expect.element(input).toHaveValue("50");
  await expect.element(input).not.toHaveAttribute("aria-invalid", "true");
  await expect.element(slider).toHaveAttribute("aria-valuenow", "50");
  await userEvent.keyboard("{ArrowLeft}");
  await expect.element(input).toHaveValue("49");
  for (const draft of ["", "-"]) {
    await input.fill(draft);
    await expect.element(input).not.toHaveAttribute("aria-valuenow");
    await userEvent.tab();
    await expect.element(input).toHaveValue("49");
    await expect.element(slider).toHaveAttribute("aria-valuenow", "49");
  }
  await userEvent.keyboard("{ArrowRight}");
  await expect.element(input).toHaveValue("50");
});

it("announces each brightness correction once when focus leaves both controls", async () => {
  const announce = vi.fn<AriaAnnouncer["announce"]>();
  await renderWithSalt(
    <AriaAnnouncerContext.Provider value={{ announce }}>
      <button type="button">Previous field</button>
      <WithInput />
    </AriaAnnouncerContext.Provider>,
  );
  const input = page.getByRole("spinbutton", { name: "Brightness level" });
  const previous = page.getByRole("button", { name: "Previous field" });
  await input.fill("50");
  await userEvent.tab({ shift: true });
  expect(announce).not.toHaveBeenCalled();

  await input.fill("60");
  await userEvent.tab({ shift: true });
  await expect.element(previous).toHaveFocus();
  await expect.element(input).toHaveValue("50");
  expect(announce.mock.calls.map(([message]) => message)).toEqual([
    "Brightness adjusted from 60 to 50.",
  ]);
});

it("labels both range slider thumbs and distinguishes the two ends", async () => {
  await renderWithSalt(<WithChangeEvents />);
  const thumbs = page.getByRole("slider", { name: "Discount range (percent)" });
  expect(thumbs.elements()).toHaveLength(2);
  await expect.element(thumbs.first()).toHaveAccessibleDescription(/leading/);
  await expect.element(thumbs.last()).toHaveAccessibleDescription(/trailing/);
  await userEvent.tab();
  await userEvent.keyboard("{ArrowRight}");
  await expect.element(page.getByText("Preview 1% to 50%")).toBeVisible();
  await expect.element(page.getByText("Applied 1% to 50%")).toBeVisible();
});

it("starts each range input at its thumb value and keeps invalid edits visible", async () => {
  await renderWithSalt(<RangeWithInput />);
  const minimum = page.getByRole("spinbutton", { name: /Minimum/ });
  const maximum = page.getByRole("spinbutton", { name: /Maximum/ });
  const thumbs = page.getByRole("slider");
  await expect.element(minimum).toHaveValue("-10");
  await expect.element(thumbs.first()).toHaveAttribute("aria-valuenow", "-10");
  await expect.element(maximum).toHaveValue("20");
  await expect.element(thumbs.last()).toHaveAttribute("aria-valuenow", "20");
  await maximum.fill(`1.5${"0".repeat(100)}`);
  await userEvent.tab();
  await expect.element(maximum).toHaveValue("1.5");
  await expect.element(maximum).toHaveAccessibleDescription(/whole number/);
  await expect.element(thumbs.last()).toHaveAttribute("aria-valuenow", "20");
  await maximum.fill("60");
  await userEvent.tab();
  await expect.element(maximum).toHaveValue("60");
  await expect.element(maximum).toHaveAttribute("aria-invalid", "true");
  await expect.element(minimum).not.toHaveAttribute("aria-invalid", "true");
  await expect.element(thumbs.last()).toHaveAttribute("aria-valuenow", "20");
  await maximum.fill("-15");
  await userEvent.tab();
  await expect.element(minimum).toHaveAccessibleDescription(/no higher than/);
  await expect.element(thumbs.first()).toHaveAttribute("aria-valuenow", "-10");
  await minimum.fill("-20");
  await expect.element(thumbs.first()).toHaveAttribute("aria-valuenow", "-20");
  await expect.element(thumbs.last()).toHaveAttribute("aria-valuenow", "-15");
});

it("keeps invalid range entries editable without moving either thumb", async () => {
  await renderWithSalt(<RangeWithInput />);
  const minimum = page.getByRole("spinbutton", { name: /Minimum/ });
  const maximum = page.getByRole("spinbutton", { name: /Maximum/ });
  const thumbs = page.getByRole("slider");
  for (const input of [minimum, maximum]) {
    await input.fill("0.0000001");
    await userEvent.tab({ shift: input === maximum });
    await expect.element(input).toHaveValue("0.0000001");

    for (const draft of ["-", "+", ".", ""]) {
      await input.fill(draft);
      await userEvent.tab({ shift: input === maximum });
      await expect.element(input).toHaveValue(draft);
      await expect.element(input).toHaveAttribute("aria-invalid", "true");
      await expect.element(input).not.toHaveAttribute("aria-valuenow");
      await expect.element(input).toHaveAccessibleDescription(/whole number/);
      await expect
        .element(thumbs.first())
        .toHaveAttribute("aria-valuenow", "-10");
      await expect
        .element(thumbs.last())
        .toHaveAttribute("aria-valuenow", "20");
    }
    await userEvent.keyboard("{ArrowRight}");
    await expect.element(input).toHaveValue(input === minimum ? "-9" : "21");
    await expect.element(input).not.toHaveAttribute("aria-invalid", "true");
    await userEvent.keyboard("{ArrowLeft}");
  }
});

it.each([
  ["Minimum", "-50.000000000000001", "-50"],
  ["Maximum", "50.000000000000001", "50"],
] as const)(
  "keeps a %s fraction invalid when conversion rounds it to a whole number",
  async (name, draft, corrected) => {
    await renderWithSalt(<RangeWithInput />);
    const input = page.getByRole("spinbutton", { name: `${name} (°C)` });
    const thumbs = page.getByRole("slider");

    await input.fill(draft);
    await expect.element(input).toHaveAttribute("aria-invalid", "true");
    await userEvent.tab();
    await expect.element(input).toHaveValue(draft);
    await expect.element(input).toHaveAccessibleDescription(/whole number/);
    await expect.element(input).not.toHaveAttribute("aria-valuenow");
    await expect
      .element(thumbs.first())
      .toHaveAttribute("aria-valuenow", "-10");
    await expect.element(thumbs.last()).toHaveAttribute("aria-valuenow", "20");

    await input.fill(`${corrected}.000`);
    await userEvent.tab();
    await expect.element(input).toHaveValue(corrected);
    await expect.element(input).not.toHaveAttribute("aria-invalid", "true");
    const thumb = name === "Minimum" ? thumbs.first() : thumbs.last();
    await expect.element(thumb).toHaveAttribute("aria-valuenow", corrected);
  },
);
