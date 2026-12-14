import {
  Button,
  FormField,
  FormFieldHelperText,
  FormFieldLabel,
  Input,
  Tooltip,
  useFormFieldProps,
} from "@salt-ds/core";
import { type ComponentPropsWithoutRef, forwardRef, memo } from "react";
import { describe, expect, it } from "vitest";
import { page } from "vitest/browser";
import { renderWithSalt } from "~browser-test-utils/render";

const ContextOnlyInput = forwardRef<HTMLInputElement>(
  function ContextOnlyInput(_props, ref) {
    const { a11yProps } = useFormFieldProps();
    return <input {...a11yProps} ref={ref} />;
  },
);

const InputWithHelpButton = forwardRef<
  HTMLButtonElement,
  ComponentPropsWithoutRef<"button">
>(function InputWithHelpButton(props, ref) {
  return (
    <div>
      <Input />
      <button {...props} ref={ref} type="button">
        Currency help
      </button>
    </div>
  );
});

const NativeTooltip = memo(function NativeTooltip() {
  return (
    <Tooltip content="Tooltip help" open>
      <input aria-label="Native input" />
    </Tooltip>
  );
});

describe("GIVEN a Tooltip describing a form control", () => {
  it("describes a FormField Input with the helper text once", async () => {
    await renderWithSalt(
      <FormField id="tooltip-field">
        <FormFieldLabel>Label</FormFieldLabel>
        <Tooltip content="Helper text" open>
          <Input />
        </Tooltip>
      </FormField>,
    );

    const input = page.getByRole("textbox");
    await expect.element(input).toHaveAccessibleDescription("Helper text");
    const tooltip = await page.getByRole("tooltip").element();
    const description = (await input.element()).getAttribute(
      "aria-describedby",
    );
    expect(
      description?.split(" ").filter((id) => id === tooltip.id),
    ).toHaveLength(1);
  });

  it("still describes native inputs that do not consume FormField context", async () => {
    await renderWithSalt(
      <FormField id="native-field">
        <Tooltip content="Helper text" open>
          <input aria-label="Native input" />
        </Tooltip>
      </FormField>,
    );

    const input = page.getByRole("textbox");
    await expect.element(input).toHaveAccessibleDescription("Helper text");
    const tooltip = await page.getByRole("tooltip").element();
    await expect.element(input).toHaveAttribute("aria-describedby", tooltip.id);
  });

  it("keeps field help on a custom control that ignores the trigger props", async () => {
    await renderWithSalt(
      <FormField id="custom-field">
        <FormFieldLabel>Custom control</FormFieldLabel>
        <FormFieldHelperText>Field help</FormFieldHelperText>
        <Tooltip content="Tooltip help" open>
          <ContextOnlyInput />
        </Tooltip>
      </FormField>,
    );

    const input = page.getByRole("textbox");
    await expect.element(input).toHaveAccessibleName("Custom control");
    await expect.element(input).toHaveAccessibleDescription("Field help");
  });

  it("uses the tooltip description outside a FormField", async () => {
    await renderWithSalt(
      <Tooltip content="Helper text" open>
        <Input aria-label="Input" />
      </Tooltip>,
    );

    await expect
      .element(page.getByRole("textbox"))
      .toHaveAccessibleDescription("Helper text");
    const tooltip = await page.getByRole("tooltip").element();
    await expect
      .element(page.getByRole("textbox"))
      .toHaveAttribute("aria-describedby", tooltip.id);
  });

  it("removes the generated description when an open tooltip loses its content", async () => {
    const { rerender } = await renderWithSalt(
      <Tooltip content="Helpful text" open>
        <Input aria-label="Amount" />
      </Tooltip>,
    );
    const input = page.getByRole("textbox", { name: "Amount" });
    await expect.element(input).toHaveAccessibleDescription("Helpful text");

    await rerender(
      <Tooltip content="" open>
        <Input aria-label="Amount" />
      </Tooltip>,
    );
    await expect.element(input).not.toHaveAttribute("aria-describedby");
  });

  it("preserves an explicit trigger description over the generated reference", async () => {
    await renderWithSalt(
      <FormField id="consumer-field">
        <span id="consumer-description">Consumer description</span>
        <Tooltip content="Helper text" open>
          <input
            aria-label="Native input"
            aria-describedby="consumer-description"
          />
        </Tooltip>
      </FormField>,
    );

    const input = page.getByRole("textbox");
    await expect
      .element(input)
      .toHaveAccessibleDescription("Consumer description");
    await expect
      .element(input)
      .toHaveAttribute("aria-describedby", "consumer-description");
  });

  it("keeps a native trigger associated with its tooltip when field helper text exists", async () => {
    await renderWithSalt(
      <FormField>
        <FormFieldHelperText>Field helper</FormFieldHelperText>
        <Tooltip content="Tooltip help" open>
          <input aria-label="Native input" />
        </Tooltip>
      </FormField>,
    );

    await expect
      .element(page.getByRole("textbox"))
      .toHaveAccessibleDescription("Tooltip help");
  });

  it("keeps distinct field helper and tooltip descriptions on a Salt input", async () => {
    await renderWithSalt(
      <FormField>
        <FormFieldHelperText>Field helper</FormFieldHelperText>
        <Tooltip content="Tooltip help" open>
          <Input aria-label="Input" />
        </Tooltip>
      </FormField>,
    );

    await expect
      .element(page.getByRole("textbox"))
      .toHaveAccessibleDescription("Field helper Tooltip help");
  });

  it("keeps field and legacy inputProps descriptions before the tooltip on a Salt input", async () => {
    await renderWithSalt(
      <FormField>
        <FormFieldLabel>Amount</FormFieldLabel>
        <FormFieldHelperText>Field help</FormFieldHelperText>
        <span id="currency-note">USD only</span>
        <Tooltip content="Tooltip help" open>
          <Input inputProps={{ "aria-describedby": "currency-note" }} />
        </Tooltip>
      </FormField>,
    );

    await expect
      .element(page.getByRole("textbox", { name: "Amount" }))
      .toHaveAccessibleDescription("Field help USD only Tooltip help");
  });

  it("keeps the field helper ID unique when a separate tooltip opens", async () => {
    await renderWithSalt(
      <FormField id="shared-field">
        <FormFieldLabel>Amount</FormFieldLabel>
        <Tooltip content="Tooltip help" open>
          <Input />
        </Tooltip>
        <FormFieldHelperText>Field help</FormFieldHelperText>
      </FormField>,
    );

    const input = page.getByRole("textbox", { name: "Amount" });
    await expect
      .element(input)
      .toHaveAccessibleDescription("Field help Tooltip help");
    expect(document.querySelectorAll("#helperText-shared-field")).toHaveLength(
      1,
    );
  });

  it("does not use a sibling button's tooltip as the input's description", async () => {
    await renderWithSalt(
      <FormField>
        <FormFieldLabel>Amount</FormFieldLabel>
        <Input />
        <Tooltip content="Opens currency help" open>
          <Button>Currency help</Button>
        </Tooltip>
      </FormField>,
    );

    await expect
      .element(page.getByRole("button", { name: "Currency help" }))
      .toHaveAccessibleDescription("Opens currency help");
    await expect
      .element(page.getByRole("textbox", { name: "Amount" }))
      .not.toHaveAccessibleDescription();
  });

  it("describes only the control receiving the trigger props inside a custom component", async () => {
    const field = (open: boolean) => (
      <FormField>
        <FormFieldLabel>Amount</FormFieldLabel>
        <FormFieldHelperText>Enter a settlement amount.</FormFieldHelperText>
        <Tooltip content="FX rates refresh daily." open={open}>
          <InputWithHelpButton />
        </Tooltip>
      </FormField>
    );

    const { rerender } = await renderWithSalt(field(false));
    const input = page.getByRole("textbox", { name: "Amount" });
    const button = page.getByRole("button", { name: "Currency help" });

    await expect
      .element(input)
      .toHaveAccessibleDescription("Enter a settlement amount.");
    await rerender(field(true));
    await expect
      .element(button)
      .toHaveAccessibleDescription("FX rates refresh daily.");
    await expect
      .element(input)
      .toHaveAccessibleDescription("Enter a settlement amount.");

    await rerender(field(false));
    await expect.element(button).not.toHaveAccessibleDescription();
    await expect
      .element(input)
      .toHaveAccessibleDescription("Enter a settlement amount.");
  });

  it("keeps its description when a sibling helper is added and removed", async () => {
    const content = (showHelper: boolean) => (
      <FormField>
        {showHelper && <FormFieldHelperText>Field helper</FormFieldHelperText>}
        <NativeTooltip />
      </FormField>
    );
    const { rerender } = await renderWithSalt(content(false));
    const input = page.getByRole("textbox");
    await expect.element(input).toHaveAccessibleDescription("Tooltip help");

    await rerender(content(true));
    await expect.element(input).toHaveAccessibleDescription("Tooltip help");

    await rerender(content(false));
    await expect.element(input).toHaveAccessibleDescription("Tooltip help");
  });

  it("keeps separate tooltip descriptions when another tooltip closes", async () => {
    const content = (firstOpen: boolean) => (
      <FormField>
        <Tooltip content="First tooltip" open={firstOpen}>
          <input aria-label="First" />
        </Tooltip>
        <Tooltip content="Second tooltip" open>
          <input aria-label="Second" />
        </Tooltip>
      </FormField>
    );
    const { rerender } = await renderWithSalt(content(true));

    await expect
      .element(page.getByRole("textbox", { name: "First" }))
      .toHaveAccessibleDescription("First tooltip");
    const secondInput = page.getByRole("textbox", { name: "Second" });
    await expect
      .element(secondInput)
      .toHaveAccessibleDescription("Second tooltip");

    await rerender(content(false));
    await expect
      .element(secondInput)
      .toHaveAccessibleDescription("Second tooltip");
  });
});
