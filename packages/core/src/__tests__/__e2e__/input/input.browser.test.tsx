import {
  Button,
  FormField,
  FormFieldHelperText,
  FormFieldLabel,
  Input,
} from "@salt-ds/core";
import { composeStories } from "@storybook/react-vite";
import { type ChangeEvent, useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { runAxeScan } from "~browser-test-utils/accessibility";

import { renderWithSalt } from "~browser-test-utils/render";
import * as inputStories from "~stories/input/input.stories";

const { WithFormField } = composeStories(inputStories);
const textbox = () => page.getByRole("textbox");

describe("GIVEN an Input", () => {
  it("SHOULD have no a11y violations on load", async () => {
    const { container } = await renderWithSalt(
      <Input
        defaultValue="The default value"
        inputProps={{ "aria-label": "Input" }}
      />,
    );
    await runAxeScan(container);
  });

  it("SHOULD support data attribute on inputProps", async () => {
    await renderWithSalt(
      <Input inputProps={{ "data-testId": "customInput" }} value="value" />,
    );
    await expect.element(page.getByTestId("customInput")).toHaveValue("value");
  });

  it("SHOULD apply aria-label to the input element", async () => {
    await renderWithSalt(<Input aria-label="Search" />);
    await expect.element(textbox()).toHaveAccessibleName("Search");
    expect(
      document.querySelector(".saltInput")?.hasAttribute("aria-label"),
    ).toBe(false);
  });

  it("keeps a non-breaking space within a description ID", async () => {
    const helpId = "amount\u00a0help";
    await renderWithSalt(
      <>
        <Input aria-label="Amount" aria-describedby={helpId} />
        <span id={helpId}>Enter the total amount.</span>
      </>,
    );
    const input = await page.getByRole("textbox", { name: "Amount" }).element();
    const reference = input.getAttribute("aria-describedby");
    expect(reference && document.getElementById(reference)).toHaveTextContent(
      "Enter the total amount.",
    );
  });

  it("SHOULD prefer aria-label from inputProps over aria-label", async () => {
    await renderWithSalt(
      <Input aria-label="Outer" inputProps={{ "aria-label": "Inner" }} />,
    );
    await expect.element(textbox()).toHaveAccessibleName("Inner");
  });

  it("SHOULD apply aria-labelledby and aria-describedby to the input element", async () => {
    await renderWithSalt(
      <>
        <span id="external-label">Search</span>
        <span id="external-description">Enter a keyword</span>
        <Input
          aria-labelledby="external-label"
          aria-describedby="external-description"
        />
      </>,
    );
    await expect.element(textbox()).toHaveAccessibleName("Search");
    await expect
      .element(textbox())
      .toHaveAccessibleDescription("Enter a keyword");
    const root = document.querySelector(".saltInput");
    expect(root?.hasAttribute("aria-labelledby")).toBe(false);
    expect(root?.hasAttribute("aria-describedby")).toBe(false);
  });

  it("SHOULD merge aria-labelledby and aria-describedby with FormField and inputProps", async () => {
    await renderWithSalt(
      <>
        <span id="root-label">Root label</span>
        <span id="input-label">Input label</span>
        <span id="root-description">Root description</span>
        <span id="input-description">Input description</span>
        <FormField>
          <FormFieldLabel>Field label</FormFieldLabel>
          <Input
            aria-labelledby="root-label"
            aria-describedby="root-description"
            inputProps={{
              "aria-labelledby": "input-label",
              "aria-describedby": "input-description",
            }}
          />
          <FormFieldHelperText>Helper text</FormFieldHelperText>
        </FormField>
      </>,
    );
    await expect
      .element(textbox())
      .toHaveAccessibleName("Field label Input label Root label");
    await expect
      .element(textbox())
      .toHaveAccessibleDescription(
        "Helper text Input description Root description",
      );
  });

  it("SHOULD describe the input once when FormField and input props share description IDs", async () => {
    await renderWithSalt(
      <>
        <span id="input-description">Input description</span>
        <span id="root-description">Root description</span>
        <FormField id="shared-description">
          <FormFieldLabel>Field label</FormFieldLabel>
          <Input
            aria-describedby=" helperText-shared-description  root-description "
            inputProps={{
              "aria-describedby":
                "helperText-shared-description\tinput-description",
            }}
          />
          <FormFieldHelperText>Helper text</FormFieldHelperText>
        </FormField>
      </>,
    );
    await expect
      .element(textbox())
      .toHaveAttribute(
        "aria-describedby",
        "helperText-shared-description input-description root-description",
      );
    await expect
      .element(textbox())
      .toHaveAccessibleDescription(
        "Helper text Input description Root description",
      );
  });

  describe("WHEN rendered as an uncontrolled component", () => {
    it("THEN it should render with the specified defaultValue", async () => {
      await renderWithSalt(<Input defaultValue="The default value" />);
      await expect.element(textbox()).toHaveValue("The default value");
    });

    describe("WHEN the input is updated", () => {
      it("THEN should call onChange with the new value", async () => {
        const changeSpy = vi.fn();
        const onChange = (event: ChangeEvent<HTMLInputElement>) => {
          event.persist();
          changeSpy(event);
        };
        await renderWithSalt(
          <Input defaultValue="The default value" onChange={onChange} />,
        );
        await textbox().fill("new value");
        expect(changeSpy).toHaveBeenCalled();
        expect(changeSpy.mock.lastCall?.[0].target.value).toBe("new value");
      });
    });
  });

  describe("WHEN rendered as a controlled component", () => {
    it("THEN it should render with the specified value", async () => {
      await renderWithSalt(<Input value="text value" />);
      await expect.element(textbox()).toHaveValue("text value");
    });

    it("updates a controlled input from the top-level change event", async () => {
      const changed = vi.fn();
      function ControlledInput() {
        const [value, setValue] = useState("text value");
        return (
          <Input
            value={value}
            onChange={(event) => {
              changed(event.currentTarget.value);
              setValue(event.currentTarget.value);
            }}
          />
        );
      }
      await renderWithSalt(<ControlledInput />);
      await textbox().fill("new value");
      await expect.element(textbox()).toHaveValue("new value");
      await textbox().fill("");
      await expect.element(textbox()).toHaveValue("");
      expect(changed.mock.calls).toEqual([["new value"], [""]]);
    });
  });

  it("calls both change handlers once on the native input", async () => {
    const inputOnChange = vi.fn();
    const onChange = vi.fn();
    await renderWithSalt(
      <Input
        inputProps={{
          onChange: (event) => inputOnChange(event.currentTarget),
        }}
        onChange={(event) => onChange(event.currentTarget)}
      />,
    );
    await textbox().fill("Salt");
    const input = textbox().element();
    expect(inputOnChange).toHaveBeenCalledExactlyOnceWith(input);
    expect(onChange).toHaveBeenCalledExactlyOnceWith(input);
    await expect.element(textbox()).toHaveValue("Salt");
  });

  it("calls onChange even when the edit does not bubble to the form", async () => {
    const onChange = vi.fn();
    const onFormChange = vi.fn();
    await renderWithSalt(
      <form onChange={onFormChange}>
        <Input
          inputProps={{ onChange: (event) => event.stopPropagation() }}
          onChange={onChange}
        />
      </form>,
    );
    await textbox().fill("Salt");
    await expect.element(textbox()).toHaveValue("Salt");
    expect(onChange).toHaveBeenCalledOnce();
    expect(onFormChange).not.toHaveBeenCalled();
  });

  it("ignores adornment changes without stopping them from bubbling to parents", async () => {
    const onChange = vi.fn();
    const onFormChange = vi.fn();
    await renderWithSalt(
      <form onChange={onFormChange}>
        <Input
          onChange={onChange}
          endAdornment={<input type="checkbox" aria-label="Show details" />}
        />
      </form>,
    );
    await page.getByRole("checkbox", { name: "Show details" }).click();
    expect(onChange).not.toHaveBeenCalled();
    expect(onFormChange).toHaveBeenCalledOnce();
  });

  describe("WHEN an adornment is given", () => {
    it("THEN should render with the adornment", async () => {
      await renderWithSalt(
        <Input startAdornment={<>%</>} defaultValue="Value" />,
      );
      await expect.element(page.getByText("%")).toBeVisible();
    });

    describe("AND adornment is a Button", () => {
      it("THEN should render with the adornment", async () => {
        await renderWithSalt(
          <Input startAdornment={<Button>Test</Button>} defaultValue="Value" />,
        );
        const button = page.getByRole("button");
        await expect.element(button).toBeVisible();
        await expect.element(button).toHaveClass("saltButton");
      });

      it("THEN should have the correct tab order on startAdornment", async () => {
        await renderWithSalt(
          <FormField>
            <FormFieldLabel>Label</FormFieldLabel>
            <Input
              startAdornment={<Button>Test</Button>}
              defaultValue="Value"
              data-testid="test-id-3"
            />
          </FormField>,
        );
        await userEvent.tab();
        await expect.element(page.getByRole("button")).toHaveFocus();
        await userEvent.tab();
        await expect.element(textbox()).toHaveFocus();
      });

      it("THEN should have the correct tab order on endAdornment", async () => {
        await renderWithSalt(
          <FormField>
            <FormFieldLabel>Label</FormFieldLabel>
            <Input
              defaultValue="Value"
              endAdornment={<Button>Test</Button>}
              data-testid="test-id-3"
            />
          </FormField>,
        );
        await userEvent.tab();
        await expect.element(textbox()).toHaveFocus();
        await userEvent.tab();
        await expect.element(page.getByRole("button")).toHaveFocus();
      });
    });
  });

  describe("WHEN the Input is required", () => {
    it("THEN should have required attr", async () => {
      await renderWithSalt(
        <Input
          defaultValue="The default value"
          inputProps={{ required: true }}
        />,
      );
      await expect.element(textbox()).toHaveAttribute("required");
    });
  });

  describe("WHEN the Input is disabled", () => {
    it("THEN should render disabled", async () => {
      await renderWithSalt(<Input defaultValue="The default value" disabled />);
      await expect.element(textbox()).toBeDisabled();
    });

    it("SHOULD have no a11y violations on load", async () => {
      const { container } = await renderWithSalt(
        <Input
          defaultValue="The default value"
          disabled
          inputProps={{ "aria-label": "Input" }}
        />,
      );
      await runAxeScan(container);
    });
  });

  describe("WHEN the Input is read only", () => {
    it("THEN should render read only", async () => {
      await renderWithSalt(<Input defaultValue="The default value" readOnly />);
      await expect.element(textbox()).toHaveAttribute("readonly");
    });

    it("SHOULD have no a11y violations on load", async () => {
      const { container } = await renderWithSalt(
        <Input
          defaultValue="The default value"
          inputProps={{ "aria-label": "Input" }}
          readOnly
        />,
      );
      await runAxeScan(container);
    });

    describe("AND empty", () => {
      it("THEN should render an emdash by default", async () => {
        await renderWithSalt(<Input readOnly />);
        await expect.element(textbox()).toHaveAttribute("placeholder", "—");
      });

      it("THEN should show an emdash for an empty default value", async () => {
        await renderWithSalt(<Input defaultValue="" readOnly />);
        await expect.element(textbox()).toHaveAttribute("placeholder", "—");
      });

      it("THEN should show an emdash for a controlled empty value", async () => {
        await renderWithSalt(<Input value="" readOnly />);
        await expect.element(textbox()).toHaveAttribute("placeholder", "—");
      });

      it("THEN should render a custom marker", async () => {
        await renderWithSalt(<Input emptyReadOnlyMarker="#" readOnly />);
        await expect.element(textbox()).toHaveAttribute("placeholder", "#");
      });

      it("leaves the field empty when it becomes editable", async () => {
        const { rerender } = await renderWithSalt(<Input readOnly />);
        await rerender(<Input />);
        await expect.element(textbox()).toHaveValue("");
      });

      it("distinguishes an empty field from a value matching the marker when FormField toggles read-only", async () => {
        const field = (readOnly: boolean) => (
          <form aria-label="Details">
            <FormField readOnly={readOnly}>
              <FormFieldLabel>Reference</FormFieldLabel>
              <Input
                name="reference"
                placeholder="Enter a reference"
                emptyReadOnlyMarker="None"
              />
            </FormField>
          </form>
        );
        const { rerender } = await renderWithSalt(field(false));
        const form = page.getByRole("form").element() as HTMLFormElement;
        await rerender(field(true));
        await expect.element(textbox()).toHaveAttribute("placeholder", "None");
        await expect.element(textbox()).toHaveValue("");
        expect(new FormData(form).getAll("reference")).toEqual([""]);
        await rerender(field(false));
        await expect
          .element(textbox())
          .toHaveAttribute("placeholder", "Enter a reference");
        await expect.element(textbox()).toHaveValue("");

        await textbox().fill("None");
        await rerender(field(true));
        expect(new FormData(form).getAll("reference")).toEqual(["None"]);
        await rerender(field(false));
        await expect.element(textbox()).toHaveValue("None");
      });
    });

    describe("AND the value is zero", () => {
      it("THEN should show the zero value rather than the empty marker", async () => {
        await renderWithSalt(<Input defaultValue={0} readOnly />);
        await expect.element(textbox()).toHaveValue("0");
      });

      it("THEN should show a controlled zero value rather than the empty marker", async () => {
        await renderWithSalt(<Input value={0} readOnly />);
        await expect.element(textbox()).toHaveValue("0");
      });
    });
  });

  describe("WHEN used in Formfield", () => {
    it("THEN input within should be disabled", async () => {
      await renderWithSalt(
        <FormField disabled>
          <FormFieldLabel>Disabled form field</FormFieldLabel>
          <Input defaultValue="Value" />
        </FormField>,
      );
      await expect
        .element(page.getByLabelText("Disabled form field"))
        .toHaveAttribute("disabled");
    });

    it("THEN required input within should be required", async () => {
      await renderWithSalt(
        <FormField necessity="required">
          <FormFieldLabel>Form Field</FormFieldLabel>
          <Input defaultValue="Value" />
        </FormField>,
      );
      await expect
        .element(page.getByLabelText("Form Field (Required)"))
        .toHaveAttribute("required");
    });

    it("THEN asterisk input within should be required", async () => {
      await renderWithSalt(
        <FormField necessity="asterisk">
          <FormFieldLabel>Form Field</FormFieldLabel>
          <Input defaultValue="Value" />
        </FormField>,
      );
      await expect
        .element(page.getByLabelText("Form Field *"))
        .toHaveAttribute("required");
    });

    it("THEN optional input within should not be required", async () => {
      await renderWithSalt(
        <FormField necessity="optional">
          <FormFieldLabel>Form Field</FormFieldLabel>
          <Input defaultValue="Value" />
        </FormField>,
      );
      await expect
        .element(page.getByLabelText("Form Field (Optional)"))
        .not.toHaveAttribute("required");
    });

    it("THEN readonly input within should be readonly", async () => {
      await renderWithSalt(
        <FormField readOnly>
          <FormFieldLabel>Readonly form field</FormFieldLabel>
          <Input defaultValue="Value" />
        </FormField>,
      );
      await expect
        .element(page.getByLabelText("Readonly form field"))
        .toHaveAttribute("readonly");
    });
  });

  it("should have form field support", async () => {
    await renderWithSalt(<WithFormField />);
    const input = textbox();
    await expect.element(input).toHaveAccessibleName("Username");
    await expect
      .element(input)
      .toHaveAccessibleDescription(
        "This should be more than 3 characters long.",
      );
    await page.getByText("Username").click();
    await expect.element(input).toHaveFocus();
  });

  it("should not have empty aria-describedby or aria-labelledby attributes if used outside a formfield", async () => {
    await renderWithSalt(<Input />);
    await expect.element(textbox()).not.toHaveAttribute("aria-describedby");
    await expect.element(textbox()).not.toHaveAttribute("aria-labelledby");
  });

  it("SHOULD apply the name prop to the input", async () => {
    await renderWithSalt(<Input name="username" />);
    await expect.element(textbox()).toHaveAttribute("name", "username");
  });

  it("SHOULD allow inputProps.name to override the top-level name prop", async () => {
    await renderWithSalt(
      <Input name="username" inputProps={{ name: "override" }} />,
    );
    await expect.element(textbox()).toHaveAttribute("name", "override");
  });
});
