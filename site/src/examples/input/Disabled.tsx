import { FormField, FormFieldLabel, Input } from "@salt-ds/core";

export const Disabled = () => (
  <FormField disabled style={{ width: "100%", maxWidth: 256 }}>
    <FormFieldLabel>Region</FormFieldLabel>
    <Input defaultValue="North America" />
  </FormField>
);
