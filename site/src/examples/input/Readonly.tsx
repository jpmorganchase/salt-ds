import { FormField, FormFieldLabel, Input } from "@salt-ds/core";

export const Readonly = () => (
  <FormField readOnly style={{ width: "100%", maxWidth: 256 }}>
    <FormFieldLabel>Account ID</FormFieldLabel>
    <Input defaultValue="ACC-1034" />
  </FormField>
);
