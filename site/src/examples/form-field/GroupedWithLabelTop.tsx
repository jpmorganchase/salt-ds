import {
  FormField,
  FormFieldHelperText,
  FormFieldLabel,
  Input,
  StackLayout,
} from "@salt-ds/core";
import type { ReactElement } from "react";

export const GroupedWithLabelTop = (): ReactElement => (
  <StackLayout role="group" aria-label="Contact details">
    <FormField labelPlacement="top">
      <FormFieldLabel>Full name</FormFieldLabel>
      <Input defaultValue="Alex Chen" />
    </FormField>
    <FormField labelPlacement="top">
      <FormFieldLabel>Email address</FormFieldLabel>
      <Input defaultValue="alex@example.com" inputProps={{ type: "email" }} />
    </FormField>
    <FormField labelPlacement="top">
      <FormFieldLabel>Phone number</FormFieldLabel>
      <Input inputProps={{ type: "tel" }} />
      <FormFieldHelperText>Include the country code.</FormFieldHelperText>
    </FormField>
  </StackLayout>
);
