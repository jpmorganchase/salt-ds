import { FormField, FormFieldLabel, Input, StackLayout } from "@salt-ds/core";
import type { ReactElement } from "react";

export const GroupedWithVariant = (): ReactElement => (
  <StackLayout role="group" aria-label="Payment details">
    <FormField>
      <FormFieldLabel>Recipient</FormFieldLabel>
      <Input variant="secondary" defaultValue="Alex Chen" />
    </FormField>
    <FormField>
      <FormFieldLabel>Payment reference</FormFieldLabel>
      <Input variant="secondary" defaultValue="Invoice 204" />
    </FormField>
  </StackLayout>
);
