import { FormField, Input, useFormFieldLegacyProps } from "@salt-ds/lab";
import type { ComponentProps } from "react";
import { describe, expect, it } from "vitest";
import { page } from "vitest/browser";
import { runAxeScan } from "~browser-test-utils/accessibility";
import { renderWithSalt } from "~browser-test-utils/render";

function MockControl(rest: ComponentProps<"div">) {
  const formFieldProps = useFormFieldLegacyProps();
  return (
    <div
      tabIndex={0}
      {...rest}
      {...formFieldProps.a11yProps}
      id="child-component"
    >
      Child Component
    </div>
  );
}

function CustomLabel({
  label,
  readOnly,
}: {
  label: string;
  readOnly?: boolean;
}) {
  return (
    <span>
      {label}: {readOnly ? "Read only" : "Editable"}
    </span>
  );
}

describe("GIVEN a legacy FormField", () => {
  it("renders and connects its label", async () => {
    await renderWithSalt(
      <FormField label="A label" LabelProps={{ id: "label-id" }}>
        <MockControl />
      </FormField>,
    );
    await expect.element(page.getByLabelText("A label")).toBeInTheDocument();
    await expect
      .element(page.getByText("Child Component"))
      .toHaveAttribute("aria-labelledby", "label-id");
  });

  it("provides disabled state to its child", async () => {
    await renderWithSalt(
      <FormField label="Disabled form field" disabled>
        <MockControl />
      </FormField>,
    );
    await expect
      .element(page.getByText("Child Component"))
      .toHaveAttribute("disabled");
  });

  it("renders and connects helper text", async () => {
    await renderWithSalt(
      <FormField
        label="A label"
        LabelProps={{ id: "label-id" }}
        helperText="Helper Text"
        HelperTextProps={{ id: "helper-text" }}
      >
        <MockControl />
      </FormField>,
    );
    await expect.element(page.getByText("Helper Text")).toBeInTheDocument();
    const child = page.getByText("Child Component");
    await expect
      .element(child)
      .toHaveAttribute("aria-describedby", "helper-text");
    await expect.element(child).toHaveAttribute("aria-labelledby", "label-id");
  });

  it("omits helper text when it is not provided", async () => {
    await renderWithSalt(
      <FormField label="A label">
        <MockControl />
      </FormField>,
    );
    await expect.element(page.getByText("Helper Text")).toHaveLength(0);
  });

  it("provides read-only state to its child", async () => {
    await renderWithSalt(
      <FormField label="Readonly form field" readOnly>
        <MockControl />
      </FormField>,
    );
    await expect
      .element(page.getByText("Child Component"))
      .toHaveAttribute("readonly");
  });

  it("supplies read-only state to a custom label but not the default label DOM", async () => {
    await renderWithSalt(
      <>
        <FormField label="Account" LabelComponent={CustomLabel} readOnly>
          <MockControl />
        </FormField>
        <FormField label="Alias" LabelComponent={CustomLabel} readOnly={false}>
          <MockControl />
        </FormField>
        <FormField label="Default label" readOnly>
          <MockControl />
        </FormField>
      </>,
    );

    await expect
      .element(page.getByText("Account: Read only"))
      .toBeInTheDocument();
    await expect.element(page.getByText("Alias: Editable")).toBeInTheDocument();
    await expect
      .element(page.getByText("Default label"))
      .not.toHaveAttribute("readonly");
  });

  it("labels required children", async () => {
    await renderWithSalt(
      <FormField label="Required form field" required>
        <MockControl />
      </FormField>,
    );
    await expect
      .element(page.getByText("Child Component"))
      .toHaveAttribute("aria-required", "true");
    await expect
      .element(page.getByLabelText(/Required/i))
      .toHaveTextContent("Child Component");
  });

  it("does not add required labelling when optional", async () => {
    await renderWithSalt(
      <FormField label="Form field label" required={false}>
        <MockControl />
      </FormField>,
    );
    await expect.element(page.getByLabelText(/Required/i)).toHaveLength(0);
  });

  it("supports optional necessity labelling", async () => {
    await renderWithSalt(
      <FormField
        label="Form field label"
        required={false}
        LabelProps={{ displayedNecessity: "optional" }}
      >
        <MockControl />
      </FormField>,
    );
    await expect
      .element(page.getByLabelText(/Optional/i))
      .toHaveTextContent("Child Component");
  });

  it("renders a warning indicator", async () => {
    await renderWithSalt(
      <FormField label="Warning validation status" validationStatus="warning">
        <Input defaultValue="Value" />
      </FormField>,
    );
    await expect
      .element(page.getByTestId("WarningIndicatorIcon"))
      .toHaveClass("saltFormActivationIndicator-icon");
  });

  it("can suppress the warning indicator", async () => {
    await renderWithSalt(
      <FormField
        label="Warning validation status"
        validationStatus="warning"
        hasStatusIndicator
      >
        <Input defaultValue="Value" />
      </FormField>,
    );
    await expect
      .element(page.getByTestId("WarningIndicatorIcon"))
      .toHaveLength(0);
  });

  it("renders an error indicator", async () => {
    await renderWithSalt(
      <FormField label="Error validation status" validationStatus="error">
        <Input defaultValue="Value" />
      </FormField>,
    );
    await expect
      .element(page.getByTestId("ErrorIndicatorIcon"))
      .toHaveClass("saltFormActivationIndicator-icon");
  });

  it("can suppress the error indicator", async () => {
    await renderWithSalt(
      <FormField
        label="Error validation status"
        validationStatus="error"
        hasStatusIndicator
      >
        <Input defaultValue="Value" />
      </FormField>,
    );
    await expect
      .element(page.getByTestId("ErrorIndicatorIcon"))
      .toHaveLength(0);
  });

  it("runs the legacy input accessibility scan", async () => {
    const { container } = await renderWithSalt(
      <FormField label="Warning validation status">
        <Input defaultValue="Value" data-testid="test-id-1" />
      </FormField>,
    );
    await page.getByRole("textbox").click();
    await runAxeScan(container);
  });

  it("puts the focus ring on FormField instead of Input", async () => {
    await renderWithSalt(
      <FormField label="Warning validation status">
        <Input defaultValue="Value" data-testid="test-id-1" />
      </FormField>,
    );
    await page.getByRole("textbox").click();
    expect(
      document.querySelector(".saltFormFieldLegacy-focused"),
    ).not.toBeNull();
    await expect
      .element(page.getByTestId("test-id-1"))
      .not.toHaveClass("saltInputLegacy-focused");
  });
});
