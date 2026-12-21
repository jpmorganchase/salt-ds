import {
  Button,
  Checkbox,
  FormField,
  FormFieldHelperText,
  FormFieldLabel,
  Input,
  ListBox,
  Option,
  RadioButton,
  Tooltip,
} from "@salt-ds/core";
import { createRef, Fragment } from "react";
import { describe, expect, it, vi } from "vitest";
import { page } from "vitest/browser";
import { runAxeScan } from "~browser-test-utils/accessibility";
import { renderWithSalt } from "~browser-test-utils/render";

function MockChildren() {
  return (
    <>
      <FormFieldLabel>Label</FormFieldLabel>
      <div />
      <FormFieldHelperText>Helper text</FormFieldHelperText>
    </>
  );
}

describe("GIVEN a FormField", () => {
  describe("WHEN controls are provided", () => {
    it("THEN it identifies multiple controls without adding a wrapper", async () => {
      const { container } = await renderWithSalt(
        <FormField>
          <FormFieldLabel>Label</FormFieldLabel>
          <Fragment key="controls">
            <Input defaultValue="First value" />
            <Input defaultValue="Second value" />
          </Fragment>
        </FormField>,
      );
      const formField = container.querySelector(".saltFormField");

      expect(formField).toHaveClass("saltFormField-hasControls");
      expect(formField?.children).toHaveLength(3);
    });
  });

  describe("WHEN controls are not provided", () => {
    it("THEN it does not add the controls modifier", async () => {
      const { container } = await renderWithSalt(
        <FormField>
          <Fragment key="non-controls">
            <FormFieldLabel>Label</FormFieldLabel>
            <FormFieldHelperText>Helper text</FormFieldHelperText>
          </Fragment>
        </FormField>,
      );

      expect(container.querySelector(".saltFormField")).not.toHaveClass(
        "saltFormField-hasControls",
      );
    });
  });

  describe("WHEN FormFieldLabel is provided", () => {
    it("THEN the label is rendered", async () => {
      await renderWithSalt(
        <FormField>
          <MockChildren />
        </FormField>,
      );
      await expect.element(page.getByText("Label")).toBeInTheDocument();
    });
  });

  describe("WHEN FormFieldHelperText is provided", () => {
    it("THEN the helper text is rendered", async () => {
      await renderWithSalt(
        <FormField>
          <MockChildren />
        </FormField>,
      );
      const helper = page.getByText("Helper text");
      await expect.element(helper).toBeInTheDocument();
      await expect.element(helper).toHaveClass("saltText-secondary");
    });
  });

  it.each(["name", 'a"b'])(
    "focuses the control referencing the whole label id %s",
    async (id) => {
      await renderWithSalt(
        <FormField>
          <FormFieldLabel id={id}>Full name</FormFieldLabel>
          <button type="button" aria-labelledby={`user${id}`}>
            Other action
          </button>
          <Input aria-labelledby="extra" />
        </FormField>,
      );
      await page.getByText("Full name").click();
      await expect.element(page.getByRole("textbox")).toHaveFocus();
    },
  );

  it("activates a checkbox only once when htmlFor and aria-labelledby link it to the label", async () => {
    const onChange = vi.fn();
    await renderWithSalt(
      <FormField>
        <FormFieldLabel id="agree-label" htmlFor="agree">
          Agree
        </FormFieldLabel>
        <input
          id="agree"
          type="checkbox"
          aria-labelledby="agree-label"
          onChange={onChange}
        />
      </FormField>,
    );

    await page.getByText("Agree").click();
    expect(onChange).toHaveBeenCalledTimes(1);
    await expect.element(page.getByRole("checkbox")).toBeChecked();
  });

  describe("WHEN an id is provided", () => {
    it("THEN the label and helper text should have the corresponding ids", async () => {
      await renderWithSalt(
        <FormField id="test-id">
          <MockChildren />
        </FormField>,
      );
      await expect
        .element(page.getByText("Label"))
        .toHaveAttribute("id", "label-test-id");
      await expect
        .element(page.getByText("Helper text"))
        .toHaveAttribute("id", "helperText-test-id");
    });

    it("THEN a nested control is labelled and described by the generated ids", async () => {
      await renderWithSalt(
        <FormField id="test-id">
          <FormFieldLabel>Label</FormFieldLabel>
          <Input />
          <FormFieldHelperText>Helper text</FormFieldHelperText>
        </FormField>,
      );
      await expect
        .element(page.getByRole("textbox"))
        .toHaveAttribute("aria-labelledby", "label-test-id");
      await expect
        .element(page.getByRole("textbox"))
        .toHaveAttribute("aria-describedby", "helperText-test-id");
    });
  });

  describe("WHEN an id is passed to FormFieldLabel and FormFieldHelperText", () => {
    it("THEN the ids are applied and a nested control is labelled and described by them", async () => {
      await renderWithSalt(
        <FormField id="field">
          <FormFieldLabel id="custom-label">Label</FormFieldLabel>
          <Input />
          <FormFieldHelperText id="custom-helper-text">
            Helper text
          </FormFieldHelperText>
        </FormField>,
      );
      await expect
        .element(page.getByText("Label"))
        .toHaveAttribute("id", "custom-label");
      await expect
        .element(page.getByText("Helper text"))
        .toHaveAttribute("id", "custom-helper-text");
      await expect
        .element(page.getByRole("textbox"))
        .toHaveAttribute("aria-labelledby", "custom-label");
      await expect
        .element(page.getByRole("textbox"))
        .toHaveAttribute("aria-describedby", "custom-helper-text");
      await expect
        .element(page.getByRole("textbox"))
        .toHaveAccessibleName("Label");
      await expect
        .element(page.getByRole("textbox"))
        .toHaveAccessibleDescription("Helper text");
    });

    it("THEN a control that doesn't use the form field can be labelled by the label's id", async () => {
      await renderWithSalt(
        <FormField>
          <FormFieldLabel id="custom-label">States</FormFieldLabel>
          <ListBox aria-labelledby="custom-label">
            <Option value="Alabama" />
          </ListBox>
        </FormField>,
      );
      await expect
        .element(page.getByRole("listbox"))
        .toHaveAccessibleName("States");
    });

    it("THEN the generated ids are restored when the ids are removed", async () => {
      const { rerender } = await renderWithSalt(
        <FormField id="field">
          <FormFieldLabel id="custom-label">Label</FormFieldLabel>
          <Input />
          <FormFieldHelperText id="custom-helper-text">
            Helper text
          </FormFieldHelperText>
        </FormField>,
      );
      await expect
        .element(page.getByRole("textbox"))
        .toHaveAttribute("aria-labelledby", "custom-label");

      await rerender(
        <FormField id="field">
          <FormFieldLabel>Label</FormFieldLabel>
          <Input />
          <FormFieldHelperText>Helper text</FormFieldHelperText>
        </FormField>,
      );
      await expect
        .element(page.getByRole("textbox"))
        .toHaveAttribute("aria-labelledby", "label-field");
      await expect
        .element(page.getByRole("textbox"))
        .toHaveAttribute("aria-describedby", "helperText-field");
      await expect
        .element(page.getByText("Label"))
        .toHaveAttribute("id", "label-field");
    });

    it("THEN outside a FormField the ids are applied", async () => {
      await renderWithSalt(
        <>
          <FormFieldLabel id="custom-label">Label</FormFieldLabel>
          <FormFieldHelperText id="custom-helper-text">
            Helper text
          </FormFieldHelperText>
        </>,
      );
      await expect
        .element(page.getByText("Label"))
        .toHaveAttribute("id", "custom-label");
      await expect
        .element(page.getByText("Helper text"))
        .toHaveAttribute("id", "custom-helper-text");
    });
  });

  describe("WHEN a ref is passed to FormFieldLabel and FormFieldHelperText", () => {
    it("THEN the refs are set to the rendered elements", async () => {
      const labelRef = createRef<HTMLLabelElement>();
      const helperTextRef = createRef<HTMLDivElement>();
      await renderWithSalt(
        <FormField>
          <FormFieldLabel ref={labelRef}>Label</FormFieldLabel>
          <Input />
          <FormFieldHelperText ref={helperTextRef}>
            Helper text
          </FormFieldHelperText>
        </FormField>,
      );
      expect(labelRef.current).toBeInstanceOf(HTMLLabelElement);
      expect(labelRef.current).toBe(page.getByText("Label").element());
      expect(helperTextRef.current).toBeInstanceOf(HTMLDivElement);
      expect(helperTextRef.current).toBe(
        page.getByText("Helper text").element(),
      );
    });
  });

  describe("WHEN disabled", () => {
    it("THEN inner components should have disabled set from useFormFieldProps.a11yProps", async () => {
      await renderWithSalt(
        <FormField disabled>
          <MockChildren />
        </FormField>,
      );
      await expect
        .element(page.getByText("Label"))
        .toHaveClass("saltText-disabled");
      await expect
        .element(page.getByText("Helper text"))
        .toHaveClass("saltText-disabled");
    });
  });

  describe("WHEN has error validationStatus", () => {
    it("THEN StatusIndicator should show within Helper Text", async () => {
      await renderWithSalt(
        <FormField validationStatus="error">
          <MockChildren />
        </FormField>,
      );
      expect(document.querySelector(".saltStatusIndicator")).toHaveClass(
        "saltStatusIndicator-error",
      );
      await expect
        .element(page.getByText("Helper text"))
        .toHaveClass("saltText-error");
    });

    describe("AND is disabled", () => {
      it("THEN the StatusIndicator should not show", async () => {
        await renderWithSalt(
          <FormField disabled validationStatus="error">
            <MockChildren />
          </FormField>,
        );
        expect(
          document.querySelector(
            ".saltFormFieldHelperText .saltStatusIndicator",
          ),
        ).not.toBeInTheDocument();
      });
    });

    describe("AND is readonly", () => {
      it("THEN the StatusIndicator should not show", async () => {
        await renderWithSalt(
          <FormField readOnly validationStatus="error">
            <MockChildren />
          </FormField>,
        );
        expect(
          document.querySelector(
            ".saltFormFieldHelperText .saltStatusIndicator",
          ),
        ).not.toBeInTheDocument();
      });
    });

    describe("OR is success state", () => {
      it("THEN the success variant should show", async () => {
        await renderWithSalt(
          <FormField validationStatus="success">
            <MockChildren />
          </FormField>,
        );
        expect(document.querySelector(".saltStatusIndicator")).toHaveClass(
          "saltStatusIndicator-success",
        );
        await expect
          .element(page.getByText("Helper text"))
          .toHaveClass("saltText-success");
      });
    });

    describe("OR is warning state", () => {
      it("THEN the warning variant should show", async () => {
        await renderWithSalt(
          <FormField validationStatus="warning">
            <MockChildren />
          </FormField>,
        );
        expect(document.querySelector(".saltStatusIndicator")).toHaveClass(
          "saltStatusIndicator-warning",
        );
        await expect
          .element(page.getByText("Helper text"))
          .toHaveClass("saltText-warning");
      });
    });
  });

  describe("WHEN a form control has an aria-label", () => {
    it("THEN the aria-label names the control until a FormFieldLabel is rendered", async () => {
      const { rerender } = await renderWithSalt(
        <FormField id="test-id">
          <Input aria-label="Input label" />
        </FormField>,
      );
      const input = page.getByRole("textbox");
      await expect.element(input).toHaveAccessibleName("Input label");

      await rerender(
        <FormField id="test-id">
          <FormFieldLabel>Label</FormFieldLabel>
          <Input aria-label="Input label" />
        </FormField>,
      );
      await expect.element(input).toHaveAccessibleName("Label");
    });
  });

  describe("WITH a nested Input", () => {
    it("SHOULD have no a11y violations on load", async () => {
      const { container } = await renderWithSalt(
        <FormField>
          <FormFieldLabel>Label</FormFieldLabel>
          <Input defaultValue="Value" data-testid="test-id-1" />
          <FormFieldHelperText>Helper text</FormFieldHelperText>
        </FormField>,
      );
      (await page.getByLabelText("Label").element()).focus();
      await runAxeScan(container);
    });

    describe("WITH a necessity label", () => {
      it("THEN required should display if opted", async () => {
        await renderWithSalt(
          <FormField necessity="required">
            <FormFieldLabel>Label</FormFieldLabel>
            <Input defaultValue="Value" />
            <FormFieldHelperText>Helper text</FormFieldHelperText>
          </FormField>,
        );
        await expect.element(page.getByText("(Required)")).toBeInTheDocument();
        await expect
          .element(page.getByLabelText("Label (Required)"))
          .toHaveAttribute("required");
      });

      it("THEN optional should display if opted", async () => {
        await renderWithSalt(
          <FormField necessity="optional">
            <FormFieldLabel>Label</FormFieldLabel>
            <Input defaultValue="Value" />
            <FormFieldHelperText>Helper text</FormFieldHelperText>
          </FormField>,
        );
        await expect.element(page.getByText("(Optional)")).toBeInTheDocument();
      });

      it("THEN asterisk should display if opted", async () => {
        await renderWithSalt(
          <FormField necessity="asterisk">
            <FormFieldLabel>Label</FormFieldLabel>
            <Input defaultValue="Value" />
            <FormFieldHelperText>Helper text</FormFieldHelperText>
          </FormField>,
        );
        await expect
          .element(page.getByLabelText("Label *"))
          .toHaveAttribute("required");
      });
    });

    describe("AND has tooltip helper text", () => {
      const tooltipForm = (props: {
        disabled?: boolean;
        id?: string;
        validationStatus?: "error";
      }) => (
        <FormField {...props}>
          <FormFieldLabel>Label</FormFieldLabel>
          <Tooltip content="Helper text">
            <Input defaultValue="Value" data-testid="test-id-2" />
          </Tooltip>
        </FormField>
      );

      it("THEN tooltip should be visible on input hover", async () => {
        await renderWithSalt(tooltipForm({}));
        await page.getByLabelText("Label").hover();
        await expect.element(page.getByRole("tooltip")).toBeVisible();
      });

      it("THEN the input is described by the tooltip while it's shown", async () => {
        await renderWithSalt(tooltipForm({ id: "test-id" }));
        const input = page.getByRole("textbox");
        await expect.element(input).toHaveAccessibleDescription("");
        await input.hover();
        await expect.element(page.getByRole("tooltip")).toBeVisible();
        await expect.element(input).toHaveAccessibleDescription("Helper text");
        const tooltip = await page.getByRole("tooltip").element();
        const inputElement = await input.element();
        expect(
          inputElement.getAttribute("aria-describedby")?.split(" "),
        ).toContain(tooltip.id);
      });

      describe("AND is disabled", () => {
        it("THEN tooltip should not be visible on input hover", async () => {
          await renderWithSalt(tooltipForm({ disabled: true }));
          await page.getByLabelText("Label").hover();
          await expect
            .element(page.getByRole("tooltip"))
            .not.toBeInTheDocument();
        });
      });

      describe("AND has validation status", () => {
        it("THEN tooltip should reflect status", async () => {
          await renderWithSalt(tooltipForm({ validationStatus: "error" }));
          await page.getByLabelText("Label").hover();
          await expect
            .element(page.getByRole("tooltip"))
            .toHaveClass("saltTooltip-error");
        });
      });
    });

    describe("AND Input has an button adornment", () => {
      const adornedForm = (props: {
        disabled?: boolean;
        readOnly?: boolean;
      }) => (
        <FormField {...props}>
          <FormFieldLabel>Label</FormFieldLabel>
          <Input
            defaultValue="Value"
            startAdornment={
              <Button disabled={props.disabled || props.readOnly}>Test</Button>
            }
            data-testid="test-id-3"
          />
        </FormField>
      );

      it("THEN should render with the adornment", async () => {
        await renderWithSalt(adornedForm({}));
        await expect.element(page.getByRole("button")).toBeVisible();
      });

      it("THEN should disable the button when disabled", async () => {
        await renderWithSalt(adornedForm({ disabled: true }));
        const button = page.getByRole("button");
        await expect.element(button).toBeVisible();
        await expect.element(button).toHaveClass("saltButton-disabled");
      });

      it("THEN should disable the button when readonly", async () => {
        await renderWithSalt(adornedForm({ readOnly: true }));
        const button = page.getByRole("button");
        await expect.element(button).toBeVisible();
        await expect.element(button).toHaveClass("saltButton-disabled");
      });
    });
  });

  describe("WITH a nested RadioButton", () => {
    it("SHOULD have no a11y violations on load", async () => {
      const { container } = await renderWithSalt(
        <FormField>
          <FormFieldLabel>Label</FormFieldLabel>
          <RadioButton label="Value" />
        </FormField>,
      );
      (await page.getByLabelText("Label").element()).focus();
      await runAxeScan(container);
    });

    it("THEN should disable the RadioButton when disabled", async () => {
      await renderWithSalt(
        <FormField disabled>
          <FormFieldLabel>Label</FormFieldLabel>
          <RadioButton label="Value" />
        </FormField>,
      );
      await expect
        .element(page.getByLabelText("Label"))
        .toHaveAttribute("disabled");
    });

    it.skip("THEN should disable the RadioButton when readonly", async () => {
      await renderWithSalt(
        <FormField readOnly>
          <FormFieldLabel>Label</FormFieldLabel>
          <RadioButton label="Value" />
        </FormField>,
      );
      await expect
        .element(page.getByText("Label"))
        .toHaveClass("saltRadioButton-readonly");
    });
  });

  describe("WITH a nested Checkbox", () => {
    it("SHOULD have no a11y violations on load", async () => {
      const { container } = await renderWithSalt(
        <FormField>
          <FormFieldLabel>Label</FormFieldLabel>
          <Checkbox label="Value" />
        </FormField>,
      );
      (await page.getByLabelText("Label").element()).focus();
      await runAxeScan(container);
    });

    it("THEN should disable the Checkbox when disabled", async () => {
      await renderWithSalt(
        <FormField disabled>
          <FormFieldLabel>Label</FormFieldLabel>
          <Checkbox label="Value" />
        </FormField>,
      );
      await expect
        .element(page.getByLabelText("Label"))
        .toHaveAttribute("disabled");
    });

    it.skip("THEN should disable the Checkbox when readonly", async () => {
      await renderWithSalt(
        <FormField readOnly>
          <FormFieldLabel>Label</FormFieldLabel>
          <Checkbox label="Value" />
        </FormField>,
      );
      await expect
        .element(page.getByText("Label"))
        .toHaveClass("saltCheckbox-readonly");
    });
  });
});
