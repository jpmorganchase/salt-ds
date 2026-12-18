import {
  FlowLayout,
  FormField,
  FormFieldHelperText,
  FormFieldLabel,
  Input,
} from "@salt-ds/core";
import type { ReactElement } from "react";

export const Validation = (): ReactElement => (
  <FlowLayout style={{ width: "256px" }}>
    <FormField validationStatus="error">
      <FormFieldLabel>Email address</FormFieldLabel>
      <Input defaultValue="alex@" inputProps={{ "aria-invalid": true }} />
      <FormFieldHelperText>Enter a domain after the @.</FormFieldHelperText>
    </FormField>
    <FormField validationStatus="warning">
      <FormFieldLabel>Display name</FormFieldLabel>
      <Input defaultValue="Alex" />
      <FormFieldHelperText>
        Another user has this name. Consider adding your last name.
      </FormFieldHelperText>
    </FormField>
    <FormField validationStatus="success">
      <FormFieldLabel>Username</FormFieldLabel>
      <Input defaultValue="alex.chen" />
      <FormFieldHelperText>This username is available.</FormFieldHelperText>
    </FormField>
  </FlowLayout>
);
