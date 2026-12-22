import { FormField, FormFieldLabel, Input, StackLayout } from "@salt-ds/core";

export const NecessityLabel = () => (
  <StackLayout style={{ width: "100%", maxWidth: 366 }}>
    <FormField necessity="optional">
      <FormFieldLabel>Middle name</FormFieldLabel>
      <Input name="middleName" />
    </FormField>
    <FormField necessity="required">
      <FormFieldLabel>Last name</FormFieldLabel>
      <Input name="lastName" />
    </FormField>
    <FormField necessity="asterisk">
      <FormFieldLabel>Email address</FormFieldLabel>
      <Input name="email" inputProps={{ type: "email" }} />
    </FormField>
  </StackLayout>
);
