import { FormField, FormFieldLabel, Input, StackLayout } from "@salt-ds/core";

export const TextAlignment = () => (
  <StackLayout style={{ width: "100%", maxWidth: 256 }}>
    <FormField>
      <FormFieldLabel>City</FormFieldLabel>
      <Input defaultValue="Chicago" />
    </FormField>
    <FormField>
      <FormFieldLabel>Airport code</FormFieldLabel>
      <Input defaultValue="ORD" textAlign="center" />
    </FormField>
    <FormField readOnly>
      <FormFieldLabel>Account balance (USD)</FormFieldLabel>
      <Input defaultValue="1,250.00" textAlign="right" />
    </FormField>
  </StackLayout>
);
