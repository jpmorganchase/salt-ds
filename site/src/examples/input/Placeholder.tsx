import { FormField, FormFieldLabel, Input, StackLayout } from "@salt-ds/core";

export const Placeholder = () => (
  <StackLayout style={{ width: "100%", maxWidth: 256 }}>
    <FormField>
      <FormFieldLabel>Work email</FormFieldLabel>
      <Input inputProps={{ type: "email" }} placeholder="alex@example.com" />
    </FormField>
    <FormField disabled>
      <FormFieldLabel>Extension</FormFieldLabel>
      <Input placeholder="1234" inputProps={{ inputMode: "numeric" }} />
    </FormField>
  </StackLayout>
);
