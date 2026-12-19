import {
  Checkbox,
  CheckboxGroup,
  FormField,
  FormFieldHelperText,
  FormFieldLabel,
  RadioButton,
  RadioButtonGroup,
  StackLayout,
  Switch,
} from "@salt-ds/core";
import { useState } from "react";

export const WithControls = () => {
  const [owner, setOwner] = useState("");
  const [fees, setFees] = useState<string[]>([]);
  const missingFees = fees.length === 0;

  return (
    <StackLayout style={{ width: "100%", maxWidth: 356 }}>
      <FormField>
        <FormFieldLabel>Client directed request</FormFieldLabel>
        <RadioButtonGroup direction="horizontal">
          <RadioButton label="Yes" value="yes" />
          <RadioButton label="No" value="no" />
        </RadioButtonGroup>
      </FormField>
      <FormField>
        <FormFieldLabel>Assignment</FormFieldLabel>
        <CheckboxGroup defaultCheckedValues={["loan"]}>
          <Checkbox label="Private placement" value="placement" />
          <Checkbox label="Syndicated credit facility or loan" value="loan" />
          <Checkbox label="Hedging" value="hedging" />
          <Checkbox label="Escrow arrangement" value="escrow" />
          <Checkbox label="Debt restructuring" value="restructuring" />
        </CheckboxGroup>
        <FormFieldHelperText>Select all that apply.</FormFieldHelperText>
      </FormField>
      <FormField validationStatus={!owner ? "error" : undefined}>
        <FormFieldLabel>Deal owner</FormFieldLabel>
        <RadioButtonGroup
          value={owner}
          aria-invalid={!owner}
          onChange={(event) => setOwner(event.currentTarget.value)}
        >
          <RadioButton label="Ultimate parent" value="parent" />
          <RadioButton label="Subsidiary" value="subsidiary" />
        </RadioButtonGroup>
        {!owner && (
          <FormFieldHelperText>Choose a deal owner.</FormFieldHelperText>
        )}
      </FormField>
      <FormField validationStatus={missingFees ? "error" : undefined}>
        <FormFieldLabel>Fee type</FormFieldLabel>
        <CheckboxGroup
          checkedValues={fees}
          aria-invalid={missingFees}
          onChange={(event) => {
            const { checked, value } = event.currentTarget;
            setFees((current) =>
              checked
                ? [...current, value]
                : current.filter((fee) => fee !== value),
            );
          }}
        >
          <Checkbox label="Discretionary fee" value="discretionary" />
          <Checkbox label="Retainer fee" value="retainer" />
          <Checkbox disabled label="Other fee" value="other" />
        </CheckboxGroup>
        {missingFees && (
          <FormFieldHelperText>
            Select at least one fee type.
          </FormFieldHelperText>
        )}
      </FormField>
      <FormField>
        <FormFieldLabel>Draft</FormFieldLabel>
        <Switch />
      </FormField>
    </StackLayout>
  );
};
