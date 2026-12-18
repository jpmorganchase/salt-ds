import { FormField, FormFieldLabel, Input, StackLayout } from "@salt-ds/core";

export const GroupedWithMultipleColumns = () => (
  <StackLayout as="fieldset" style={{ border: 0, minWidth: 0 }}>
    <legend style={{ marginBottom: "var(--salt-spacing-100)" }}>
      Mailing address
    </legend>
    <FormField>
      <FormFieldLabel>Street address</FormFieldLabel>
      <Input defaultValue="12 Lake Street" />
    </FormField>
    <StackLayout direction={{ xs: "column", sm: "row" }}>
      <FormField>
        <FormFieldLabel>City</FormFieldLabel>
        <Input defaultValue="Chicago" />
      </FormField>
      <FormField>
        <FormFieldLabel>State</FormFieldLabel>
        <Input defaultValue="Illinois" />
      </FormField>
      <FormField>
        <FormFieldLabel>ZIP code</FormFieldLabel>
        <Input defaultValue="60601" />
      </FormField>
    </StackLayout>
  </StackLayout>
);
