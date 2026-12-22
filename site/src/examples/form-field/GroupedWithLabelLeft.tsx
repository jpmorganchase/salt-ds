import {
  FormField,
  FormFieldHelperText,
  FormFieldLabel,
  Input,
  StackLayout,
} from "@salt-ds/core";
import type { ReactElement } from "react";

export const GroupedWithLabelLeft = (): ReactElement => (
  <StackLayout role="group" aria-label="Contact details">
    <FormField labelPlacement="left">
      <FormFieldLabel>Full name</FormFieldLabel>
      <Input defaultValue="Alex Chen" />
    </FormField>
    <FormField labelPlacement="left">
      <FormFieldLabel>Email address</FormFieldLabel>
      <Input defaultValue="alex@example.com" inputProps={{ type: "email" }} />
    </FormField>
    <FormField labelPlacement="left">
      <FormFieldLabel>Phone number</FormFieldLabel>
      <Input inputProps={{ type: "tel" }} />
      <FormFieldHelperText>Include the country code.</FormFieldHelperText>
    </FormField>
  </StackLayout>
);
