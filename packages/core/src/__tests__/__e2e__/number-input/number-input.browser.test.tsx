import {
  FormField,
  FormFieldLabel,
  NumberInput,
  type NumberInputProps,
} from "@salt-ds/core";
import { composeStories } from "@storybook/react-vite";
import { type ReactNode, useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { renderWithSalt } from "~browser-test-utils/render";
import * as numberInputStories from "~stories/number-input/number-input.stories";

const {
  Default,
  ControlledFormatting,
  MinAndMaxValue,
  ButtonAdornment,
  ReadOnly,
  UncontrolledFormatting,
} = composeStories(numberInputStories);

const input = () => page.getByRole("spinbutton");

// A trailing focusable lets Tab leave the input; Firefox keeps focus on the
// last element in the test frame.
function renderWithFocusableAfter(ui: ReactNode) {
  return renderWithSalt(
    <>
      {ui}
      <button type="button">After</button>
    </>,
  );
}

function button(kind: "increment" | "decrement") {
  const element = document.querySelector<HTMLElement>(
    `.saltNumberInput-${kind}`,
  );
  if (!element) throw new Error(`${kind} button missing`);
  return page.elementLocator(element);
}

async function typeValue(value: string) {
  await input().click();
  await input().fill("");
  if (value) await userEvent.keyboard(value);
}

function ControlledPercentInput({
  onChange,
  onNumberChange,
}: Pick<NumberInputProps, "onChange" | "onNumberChange">) {
  const [value, setValue] = useState("15");

  return (
    <NumberInput
      value={value}
      onChange={(event, nextValue) => {
        setValue(nextValue);
        onChange?.(event, nextValue);
      }}
      onNumberChange={onNumberChange}
      pattern={(inputValue) => /^[+-]?(\d+(\.\d*)?|\.\d+)%?$/.test(inputValue)}
      format={(inputValue) => `${inputValue}%`}
      parse={(inputValue) =>
        inputValue.length
          ? Number.parseFloat(inputValue.replace(/%/g, ""))
          : null
      }
    />
  );
}

describe("Number Input", () => {
  it("renders its input and step buttons", async () => {
    await renderWithSalt(<Default />);
    await expect.element(input()).toHaveValue("");
    await expect.element(button("increment")).toBeInTheDocument();
    await expect.element(button("decrement")).toBeInTheDocument();
  });

  it("keeps pattern validation and value updates when a nested change handler is supplied", async () => {
    const edits = vi.fn();
    const onChange = vi.fn();
    await renderWithSalt(
      <NumberInput
        inputProps={{ onChange: (event) => edits(event.currentTarget.value) }}
        onChange={onChange}
      />,
    );

    await input().fill("12");
    await expect.element(input()).toHaveValue("12");
    await input().fill("invalid");
    await expect.element(input()).toHaveValue("12");
    await input().fill("");
    await expect.element(input()).toHaveValue("");

    expect(edits.mock.calls).toEqual([["12"], ["invalid"], [""]]);
    expect(onChange.mock.calls.map(([, value]) => value)).toEqual(["12", ""]);
  });

  it.each([
    ["increment", "2"],
    ["decrement", "-2"],
  ] as const)("%ss through button clicks", async (kind, value) => {
    await renderWithSalt(<Default />);
    await button(kind).click();
    await button(kind).click();
    await expect.element(input()).toHaveValue(value);
  });

  it.each(["mouse", "touch"] as const)(
    "repeats increment while held with a %s pointer and stops on release",
    async (pointerType) => {
      vi.useFakeTimers();
      try {
        const rendered = await renderWithSalt(<Default />);
        try {
          const increment = button("increment").element();
          increment.dispatchEvent(
            new PointerEvent("pointerdown", {
              bubbles: true,
              button: 0,
              pointerType,
            }),
          );
          await expect.element(input()).toHaveValue("1");
          await vi.advanceTimersByTimeAsync(500);
          await expect.element(input()).toHaveValue("2");
          await vi.advanceTimersByTimeAsync(100);
          await expect.element(input()).toHaveValue("3");
          increment.dispatchEvent(
            new PointerEvent("pointerup", {
              bubbles: true,
              button: 0,
              pointerType,
            }),
          );
          const valueAfterRelease = Number(
            (input().element() as HTMLInputElement).value,
          );
          expect(valueAfterRelease).toBeGreaterThan(1);
          await vi.advanceTimersByTimeAsync(200);
          await expect.element(input()).toHaveValue(String(valueAfterRelease));
        } finally {
          await rendered.unmount();
          expect(vi.getTimerCount()).toBe(0);
        }
      } finally {
        vi.useRealTimers();
      }
    },
  );

  it.each([
    ["increment", "42", (): string => "42"],
    ["decrement", "24", (): string => "24"],
  ] as const)(
    "supports a custom %s function",
    async (kind, value, operation) => {
      const callback = vi.fn(operation);
      await renderWithSalt(<Default {...{ [kind]: callback }} />);
      await button(kind).click();
      expect(callback).toHaveBeenCalled();
      await expect.element(input()).toHaveValue(value);
    },
  );

  it.each([
    ["", "increment", "1"],
    ["", "decrement", "-1"],
    ["-", "increment", "1"],
    ["-", "decrement", "-1"],
  ] as const)("steps from '%s' with %s", async (initial, kind, value) => {
    await renderWithSalt(<Default />);
    await typeValue(initial);
    await button(kind).click();
    await expect.element(input()).toHaveValue(value);
  });

  it.each([
    [10, 10, "increment", "20"],
    [3.14, 0.01, "increment", "3.15"],
    [0, 10, "decrement", "-10"],
    [0, 0.01, "decrement", "-0.01"],
  ] as const)(
    "steps %s by %s with %s",
    async (defaultValue, step, kind, value) => {
      await renderWithSalt(<Default defaultValue={defaultValue} step={step} />);
      await button(kind).click();
      await expect.element(input()).toHaveValue(value);
    },
  );

  it("supports keyboard steps, multipliers, and bounds", async () => {
    await renderWithSalt(
      <Default
        defaultValue={10}
        step={10}
        stepMultiplier={10}
        min={-2000}
        max={2000}
      />,
    );
    input().element().focus();
    for (const [key, value] of [
      ["{ArrowUp}", "20"],
      ["{PageUp}", "120"],
      ["{Shift>}{ArrowUp}{/Shift}", "220"],
      ["{ArrowDown}", "210"],
      ["{PageDown}", "110"],
      ["{Shift>}{ArrowDown}{/Shift}", "10"],
      ["{End}", "2000"],
      ["{Home}", "-2000"],
    ] as const) {
      await userEvent.keyboard(key);
      await expect.element(input()).toHaveValue(value);
    }
  });

  it.each([
    [9, "increment", 10],
    [1, "decrement", 0],
  ] as const)("disables %s at its bound", async (defaultValue, kind, bound) => {
    await renderWithSalt(
      <Default
        defaultValue={defaultValue}
        {...(kind === "increment" ? { max: bound } : { min: bound })}
      />,
    );
    await button(kind).click();
    await expect.element(input()).toHaveValue(String(bound));
    await expect.element(button(kind)).toBeDisabled();
  });

  it.each([
    [16, "decrement", 1, "15", 15],
    [-109.46, "increment", 0.02, "-109.44", -109.44],
  ] as const)(
    "reports string and numeric values when stepping",
    async (defaultValue, kind, step, text, number) => {
      const onChange = vi.fn();
      const onNumberChange = vi.fn();
      await renderWithSalt(
        <Default
          defaultValue={defaultValue}
          step={step}
          onChange={onChange}
          onNumberChange={onNumberChange}
        />,
      );
      await button(kind).click();
      expect(onChange.mock.lastCall?.[1]).toBe(text);
      expect(onNumberChange.mock.lastCall?.[1]).toBe(number);
    },
  );

  it("sanitizes typed input", async () => {
    await renderWithSalt(<Default />);
    await typeValue("abc-12.3.+-def");
    await expect.element(input()).toHaveValue("-12.3");
  });

  it("accepts maximum and minimum safe integers", async () => {
    await renderWithSalt(<Default />);
    for (const value of [Number.MAX_SAFE_INTEGER, Number.MIN_SAFE_INTEGER]) {
      await typeValue(String(value));
      await expect.element(input()).toHaveValue(String(value));
    }
  });

  it("clamps defaults and typed values to safe integers", async () => {
    const onNumberChange = vi.fn();
    await renderWithFocusableAfter(
      <Default
        defaultValue={Number.MAX_SAFE_INTEGER + 1}
        onNumberChange={onNumberChange}
      />,
    );
    await expect.element(input()).toHaveValue(String(Number.MAX_SAFE_INTEGER));

    for (const [typed, clamped] of [
      ["-83491232183712983713791237", Number.MIN_SAFE_INTEGER],
      ["83491232183712983713791237", Number.MAX_SAFE_INTEGER],
    ] as const) {
      await typeValue(typed);
      await userEvent.tab();
      await expect.element(input()).toHaveValue(String(clamped));
      expect(onNumberChange.mock.lastCall?.[1]).toBe(clamped);
    }
  });

  it("prevents stepping beyond safe integers", async () => {
    const onNumberChange = vi.fn();
    await renderWithSalt(
      <Default
        defaultValue={Number.MAX_SAFE_INTEGER}
        onNumberChange={onNumberChange}
      />,
    );
    await expect.element(button("increment")).toBeDisabled();
    (button("increment").element() as HTMLButtonElement).click();
    expect(onNumberChange).not.toHaveBeenCalled();
    await expect.element(input()).toHaveValue(String(Number.MAX_SAFE_INTEGER));
    await renderWithSalt(
      <Default
        defaultValue={Number.MIN_SAFE_INTEGER}
        onNumberChange={onNumberChange}
      />,
    );
    await expect.element(button("decrement")).toBeDisabled();
    (button("decrement").element() as HTMLButtonElement).click();
    expect(onNumberChange).not.toHaveBeenCalled();
    await expect.element(input()).toHaveValue(String(Number.MIN_SAFE_INTEGER));
  });

  it.each([
    [0.9, "decrement", { min: 0 }],
    [0.5, "increment", { max: 1 }],
  ] as const)(
    "does not step %s with %s beyond its bound",
    async (value, kind, bound) => {
      const onNumberChange = vi.fn();
      await renderWithSalt(
        <Default
          defaultValue={value}
          {...bound}
          onNumberChange={onNumberChange}
        />,
      );
      await expect.element(button(kind)).toBeDisabled();
      (button(kind).element() as HTMLButtonElement).click();
      await expect.element(input()).toHaveValue(String(value));
      expect(onNumberChange).not.toHaveBeenCalled();
    },
  );

  it("is disabled as a whole", async () => {
    await renderWithSalt(<Default disabled />);
    await expect.element(input()).toBeDisabled();
    await expect.element(button("increment")).toBeDisabled();
    await expect.element(button("decrement")).toBeDisabled();
  });

  it("keeps a controlled value while reporting proposed changes", async () => {
    const onChange = vi.fn();
    await renderWithSalt(<Default value="5" onChange={onChange} />);
    await button("increment").click();
    await expect.element(input()).toHaveValue("5");
    expect(onChange.mock.lastCall?.[1]).toBe("6");
  });

  it("preserves deliberately invalid controlled and default values", async () => {
    await renderWithSalt(<Default defaultValue="abc-12.3.+-def" />);
    await expect.element(input()).toHaveValue("abc-12.3.+-def");
    const onChange = vi.fn();
    await renderWithSalt(
      <Default value="abc-12.3.+-def" onChange={onChange} />,
    );
    await button("decrement").click();
    await expect.element(input()).toHaveValue("abc-12.3.+-def");
    expect(onChange).not.toHaveBeenCalled();
  });

  it("resets the ButtonAdornment example", async () => {
    await renderWithSalt(<ButtonAdornment />);
    input().element().focus();
    await userEvent.keyboard("{ArrowUp}");
    await expect.element(input()).toHaveValue("11");
    await page
      .getByRole("button", { name: "Reset Number input with adornment" })
      .click();
    await expect.element(input()).toHaveValue("10");
  });

  it("allows out-of-range input when clamp is false", async () => {
    await renderWithFocusableAfter(<MinAndMaxValue />);
    input().element().focus();
    await userEvent.keyboard("2");
    await userEvent.tab();
    await expect.element(input()).toHaveValue("22");
    await expect.element(button("increment")).toBeDisabled();
    await expect
      .element(page.getByTestId("ErrorSolidIcon"))
      .toBeInTheDocument();
  });

  it.each([
    [60, 50, undefined, "50"],
    [-10, undefined, 0, "0"],
  ] as const)(
    "clamps default values to bounds",
    async (value, max, min, text) => {
      await renderWithSalt(
        <Default defaultValue={value} max={max} min={min} clamp />,
      );
      await expect.element(input()).toHaveValue(text);
    },
  );

  it("clamps typed values on blur and steps from the clamped result", async () => {
    const onNumberChange = vi.fn();
    await renderWithFocusableAfter(
      <Default min={10} max={100} clamp onNumberChange={onNumberChange} />,
    );
    await typeValue("10000000");
    await expect.element(input()).toHaveAttribute("aria-valuenow", "100");
    await expect.element(input()).toHaveAttribute("aria-valuetext", "10000000");
    await expect.element(input()).toHaveAttribute("aria-invalid", "true");
    await userEvent.tab();
    await expect.element(input()).toHaveValue("100");
    await expect.element(input()).toHaveAttribute("aria-valuenow", "100");
    await expect.element(input()).toHaveAttribute("aria-valuetext", "100");
    await expect.element(input()).toHaveAttribute("aria-invalid", "false");
    expect(onNumberChange.mock.lastCall?.[1]).toBe(100);
    await button("decrement").click();
    await expect.element(input()).toHaveValue("99");
    await typeValue("1");
    await expect.element(input()).toHaveAttribute("aria-valuenow", "10");
    await expect.element(input()).toHaveAttribute("aria-valuetext", "1");
    await expect.element(input()).toHaveAttribute("aria-invalid", "true");
    await userEvent.tab();
    await expect.element(input()).toHaveValue("10");
    await expect.element(input()).toHaveAttribute("aria-invalid", "false");
    await button("increment").click();
    await expect.element(input()).toHaveValue("11");
  });

  it("keeps an out-of-range entry accessible after blur without clamp", async () => {
    await renderWithFocusableAfter(<NumberInput min={0} max={10} />);
    await input().fill("11");
    await userEvent.tab();
    await expect.element(input()).toHaveValue("11");
    await expect.element(input()).toHaveAttribute("aria-valuetext", "11");
    await expect.element(input()).toHaveAttribute("aria-valuenow", "10");
    await expect.element(input()).toHaveAttribute("aria-invalid", "true");
  });

  it("clamps an out-of-range typed value before the first keyboard step", async () => {
    await renderWithSalt(<Default min={10} max={100} clamp />);
    await typeValue("1000000");
    await userEvent.keyboard("{ArrowDown}");
    await expect.element(input()).toHaveValue("100");
    await userEvent.keyboard("{ArrowDown}");
    await expect.element(input()).toHaveValue("99");
  });

  it("hides its step buttons", async () => {
    await renderWithSalt(<Default hideButtons />);
    await expect.element(button("increment")).not.toBeVisible();
    await expect.element(button("decrement")).not.toBeVisible();
  });

  describe("formatting", () => {
    it("keeps small decimals editable when a formatter returns the number unchanged", async () => {
      await renderWithFocusableAfter(
        <NumberInput
          format={String}
          parse={(text) => (text ? Number(text) : null)}
        />,
      );
      await input().fill("0.0000001");
      await userEvent.tab();
      const field = input().element() as HTMLInputElement;
      field.focus();
      field.setSelectionRange(field.value.length, field.value.length);
      await userEvent.keyboard("{Backspace}");
      await expect.element(input()).toHaveValue("0.000000");
    });

    it("rejects input that does not match the formatting pattern", async () => {
      await renderWithSalt(<ControlledFormatting />);
      await input().click();
      await userEvent.keyboard("ABC");
      await expect.element(input()).toHaveValue("100K");
    });

    it("formats and edits a controlled value", async () => {
      await renderWithFocusableAfter(<ControlledFormatting />);
      await expect.element(input()).toHaveValue("100K");
      input().element().focus();
      await userEvent.keyboard("{ArrowUp}");
      await expect.element(input()).toHaveValue("101K");
      await button("decrement").click();
      await expect.element(input()).toHaveValue("100K");
      await input().fill("250000");
      await userEvent.tab();
      await expect.element(input()).toHaveValue("250K");
    });

    it("updates formatted values externally", async () => {
      await renderWithSalt(<ControlledFormatting />);
      const buttons = page.getByRole("button");
      await buttons.nth(0).click();
      await expect.element(input()).toHaveValue("123.456K");
      await buttons.nth(1).click();
      await expect.element(input()).toHaveValue("123.556K");
      await buttons.nth(2).click();
      await expect.element(input()).toHaveValue("");
    });

    it("renders all uncontrolled format examples", async () => {
      await renderWithSalt(<UncontrolledFormatting />);
      const inputs = page.getByRole("spinbutton");
      for (const [index, value] of [
        "12%",
        "1,000,000",
        "10.5",
        "10.24",
      ].entries())
        await expect.element(inputs.nth(index)).toHaveValue(value);
    });

    it("increments parsed suffix values and reports numeric values", async () => {
      const onChange = vi.fn();
      const onNumberChange = vi.fn();
      const props: NumberInputProps = {
        defaultValue: 12,
        format: (value) => `${value}%`,
        parse: (value) =>
          value.length ? Number.parseFloat(value.replace(/%/g, "")) : null,
        onChange,
        onNumberChange,
      };
      await renderWithSalt(<Default {...props} />);
      await button("increment").click();
      await button("increment").click();
      await expect.element(input()).toHaveValue("14%");
      expect(onChange.mock.lastCall?.[1]).toBe("14%");
      expect(onNumberChange.mock.lastCall?.[1]).toBe(14);
    });

    it("reports controlled formatted text while typing and its number on blur", async () => {
      const onChange = vi.fn();
      const onNumberChange = vi.fn();
      await renderWithFocusableAfter(
        <ControlledPercentInput
          onChange={onChange}
          onNumberChange={onNumberChange}
        />,
      );
      await expect.element(input()).toHaveValue("15%");

      await input().click();
      await userEvent.keyboard("{ArrowUp}");
      await expect.element(input()).toHaveValue("16%");
      expect(onChange).toHaveBeenCalledOnce();
      expect(onChange.mock.calls[0]?.[1]).toBe("16%");
      expect(onNumberChange).toHaveBeenCalledOnce();
      expect(onNumberChange.mock.calls[0]?.[1]).toBe(16);

      await userEvent.keyboard("{ArrowDown}");
      await expect.element(input()).toHaveValue("15%");
      expect(onChange).toHaveBeenCalledTimes(2);
      expect(onChange.mock.calls[1]?.[1]).toBe("15%");
      expect(onNumberChange).toHaveBeenCalledTimes(2);
      expect(onNumberChange.mock.calls[1]?.[1]).toBe(15);

      await typeValue("30%");
      await expect.element(input()).toHaveValue("30%");
      expect(onChange.mock.lastCall?.[1]).toBe("30%");
      expect(onNumberChange).toHaveBeenCalledTimes(2);

      const changeCallsBeforeBlur = onChange.mock.calls.length;
      await userEvent.tab();
      await expect.element(input()).toHaveValue("30%");
      expect(onChange).toHaveBeenCalledTimes(changeCallsBeforeBlur);
      expect(onChange.mock.lastCall?.[1]).toBe("30%");
      expect(onNumberChange).toHaveBeenCalledTimes(3);
      expect(onNumberChange.mock.lastCall?.[1]).toBe(30);
    });

    it("reports the typed target and normalized value for uncontrolled formatting", async () => {
      const onChange = vi.fn<NonNullable<NumberInputProps["onChange"]>>(
        (event) => event?.persist(),
      );
      const onNumberChange = vi.fn();
      await renderWithFocusableAfter(
        <Default
          defaultValue={12}
          onChange={onChange}
          onNumberChange={onNumberChange}
          pattern={(inputValue) =>
            /^[+-]?(\d+(\.\d*)?|\.\d+)%?$/.test(inputValue)
          }
          format={(inputValue) => `${inputValue}%`}
          parse={(inputValue) =>
            inputValue.length
              ? Number.parseFloat(inputValue.replace(/%/g, ""))
              : null
          }
        />,
      );

      await typeValue("30%");
      await expect.element(input()).toHaveValue("30%");
      expect(
        (onChange.mock.lastCall?.[0]?.target as HTMLInputElement | undefined)
          ?.value,
      ).toBe("30%");
      expect(onChange.mock.calls.map(([, value]) => value)).toContain("30");

      const changeCallsBeforeBlur = onChange.mock.calls.length;
      await userEvent.tab();
      expect(onChange).toHaveBeenCalledTimes(changeCallsBeforeBlur);
      expect(onChange.mock.lastCall?.[1]).toBe("30%");
      expect(onNumberChange.mock.lastCall?.[1]).toBe(30);
    });
  });

  describe("decimal scale", () => {
    it("preserves a controlled decimal smaller than 1e-100 on blur", async () => {
      const onNumberChange = vi.fn();
      function ControlledInput() {
        const [value, setValue] = useState("");
        return (
          <NumberInput
            value={value}
            onChange={(_, text) => setValue(text)}
            onNumberChange={onNumberChange}
          />
        );
      }
      await renderWithFocusableAfter(<ControlledInput />);
      const tiny = `0.${"0".repeat(100)}1`;
      await input().fill(tiny);
      await userEvent.tab();
      await expect.element(input()).toHaveValue(tiny);
      expect(onNumberChange.mock.lastCall?.[1]).toBe(1e-101);
    });

    it("exposes only complete numbers while editing and rounds on blur", async () => {
      await renderWithFocusableAfter(<NumberInput decimalScale={1} />);
      await expect.element(input()).not.toHaveAttribute("aria-valuenow");
      await input().fill("-");
      await expect.element(input()).not.toHaveAttribute("aria-valuenow");
      await input().fill("-.");
      await expect.element(input()).not.toHaveAttribute("aria-valuenow");
      await input().fill("-1.56");
      await expect.element(input()).toHaveAttribute("aria-valuenow", "-1.56");
      await userEvent.tab();
      await expect.element(input()).toHaveAttribute("aria-valuenow", "-1.6");
    });

    it.each([
      [3.145, 2, "3.15"],
      [-12.3324, 3, "-12.332"],
      [-5.8, 3, "-5.800"],
      [12.1111, 2, "12.11"],
    ])("formats %s at scale %s", async (defaultValue, decimalScale, value) => {
      await renderWithFocusableAfter(
        <Default defaultValue={defaultValue} decimalScale={decimalScale} />,
      );
      await expect.element(input()).toHaveValue(value);
      input().element().focus();
      await userEvent.tab();
      await expect.element(input()).toHaveValue(value);
    });

    it.each([
      ["-12.1234", 2, "-12.12"],
      [".1", 1, "0.1"],
      ["1.", 1, "1.0"],
    ])(
      "normalizes typed value %s at scale %s",
      async (typedValue, decimalScale, value) => {
        await renderWithFocusableAfter(<Default decimalScale={decimalScale} />);
        await typeValue(typedValue);
        await userEvent.tab();
        await expect.element(input()).toHaveValue(value);
      },
    );

    it("normalizes a malformed controlled value to its decimal scale", async () => {
      await renderWithSalt(<Default value="1.111abxse" decimalScale={2} />);
      await expect.element(input()).toHaveValue("1.11");
    });

    it.each([".", "-"])(
      "normalizes lone '%s' to zero on blur",
      async (value) => {
        const onChange = vi.fn();
        const onNumberChange = vi.fn();
        await renderWithFocusableAfter(
          <Default onChange={onChange} onNumberChange={onNumberChange} />,
        );
        await typeValue(value);
        expect(onChange.mock.lastCall?.[1]).toBe(value);
        expect(onNumberChange).not.toHaveBeenCalled();
        const changeCallsBeforeBlur = onChange.mock.calls.length;
        await userEvent.tab();
        await expect.element(input()).toHaveValue("0");
        expect(onChange).toHaveBeenCalledTimes(changeCallsBeforeBlur + 1);
        expect(onChange.mock.lastCall?.[1]).toBe("0");
        expect(onNumberChange).toHaveBeenCalledOnce();
        expect(onNumberChange.mock.lastCall?.[1]).toBe(0);
      },
    );
  });

  describe("read-only", () => {
    it.each([
      [undefined, undefined, "—"],
      ["", undefined, "—"],
      [undefined, "#", "#"],
    ] as const)(
      "shows its empty marker",
      async (defaultValue, marker, value) => {
        await renderWithSalt(
          <ReadOnly
            defaultValue={defaultValue}
            readOnly
            emptyReadOnlyMarker={marker}
          />,
        );
        await expect.element(page.getByRole("textbox")).toHaveValue(value);
        await expect
          .element(page.getByRole("textbox"))
          .toHaveAttribute("readonly");
      },
    );

    it("keeps its formatted value through focus and blur", async () => {
      await renderWithFocusableAfter(<ReadOnly decimalScale={2} />);
      const textbox = page.getByRole("textbox");
      textbox.element().focus();
      await expect.element(textbox).toHaveValue("5.00");
      await userEvent.tab();
      await expect.element(textbox).toHaveValue("5.00");
    });

    it("shows its empty marker for a controlled empty value", async () => {
      await renderWithSalt(<ReadOnly value="" readOnly />);
      await expect.element(page.getByRole("textbox")).toHaveValue("—");
    });
  });

  it.each([
    ["disabled", "Disabled form field", "disabled", true],
    ["required", "Form Field (Required)", "required", true],
    ["asterisk", "Form Field *", "required", true],
    ["optional", "Form Field (Optional)", "required", false],
    ["readOnly", "Readonly form field", "readonly", true],
  ] as const)(
    "inherits %s FormField state",
    async (state, label, attribute, present) => {
      const formFieldProps =
        state === "disabled"
          ? { disabled: true }
          : state === "readOnly"
            ? { readOnly: true }
            : { necessity: state as "required" | "asterisk" | "optional" };
      await renderWithSalt(
        <FormField {...formFieldProps}>
          <FormFieldLabel>
            {label.split(" (")[0].replace(" *", "")}
          </FormFieldLabel>
          <NumberInput />
        </FormField>,
      );
      const field = page.getByLabelText(label);
      if (present) await expect.element(field).toHaveAttribute(attribute);
      else await expect.element(field).not.toHaveAttribute(attribute);
    },
  );

  it("does not change value when the spinner buttons are used inside a disabled FormField", async () => {
    await renderWithSalt(
      <FormField disabled>
        <FormFieldLabel>Disabled form field</FormFieldLabel>
        <NumberInput defaultValue={5} />
      </FormField>,
    );

    await button("increment").click({ force: true });

    await expect.element(input()).toHaveValue("5");
  });

  it("still changes value when the spinner buttons are used inside an enabled FormField", async () => {
    await renderWithSalt(
      <FormField>
        <FormFieldLabel>Enabled form field</FormFieldLabel>
        <NumberInput defaultValue={5} />
      </FormField>,
    );

    await button("increment").click();

    await expect.element(input()).toHaveValue("6");
  });

  it("applies name with inputProps taking precedence", async () => {
    await renderWithSalt(<Default name="quantity" />);
    await expect.element(input()).toHaveAttribute("name", "quantity");

    await renderWithSalt(
      <Default name="quantity" inputProps={{ name: "override" }} />,
    );
    await expect.element(input()).toHaveAttribute("name", "override");
  });

  it("applies aria-label to the input with inputProps taking precedence", async () => {
    await renderWithSalt(<NumberInput aria-label="Quantity" />);
    await expect.element(input()).toHaveAccessibleName("Quantity");
    expect(
      document.querySelector(".saltNumberInput")?.hasAttribute("aria-label"),
    ).toBe(false);

    await renderWithSalt(
      <NumberInput aria-label="Outer" inputProps={{ "aria-label": "Inner" }} />,
    );
    await expect.element(input()).toHaveAccessibleName("Inner");
  });

  it("applies aria-labelledby and aria-describedby to the input", async () => {
    await renderWithSalt(
      <>
        <span id="external-label">Quantity</span>
        <span id="external-description">Whole units only</span>
        <NumberInput
          aria-labelledby="external-label"
          aria-describedby="external-description"
        />
      </>,
    );
    await expect.element(input()).toHaveAccessibleName("Quantity");
    await expect
      .element(input())
      .toHaveAccessibleDescription("Whole units only");
    const root = document.querySelector(".saltNumberInput");
    expect(root?.hasAttribute("aria-labelledby")).toBe(false);
    expect(root?.hasAttribute("aria-describedby")).toBe(false);
  });
});
