import {
  FormField,
  FormFieldHelperText,
  FormFieldLabel,
  Input,
  StackLayout,
} from "@salt-ds/core";
import type { ReactElement } from "react";

export const GroupedWithLabelRight = (): ReactElement => (
  <StackLayout role="group" aria-label="Contact details">
    <FormField labelPlacement="right">
      <FormFieldLabel>Full name</FormFieldLabel>
      <Input defaultValue="Alex Chen" />
    </FormField>
    <FormField labelPlacement="right">
      <FormFieldLabel>Email address</FormFieldLabel>
      <Input defaultValue="alex@example.com" inputProps={{ type: "email" }} />
    </FormField>
    <FormField labelPlacement="right">
      <FormFieldLabel>Phone number</FormFieldLabel>
      <Input inputProps={{ type: "tel" }} />
      <FormFieldHelperText>Include the country code.</FormFieldHelperText>
    </FormField>
  </StackLayout>
);
