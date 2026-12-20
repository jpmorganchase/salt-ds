import { FormField, FormFieldLabel, Input } from "@salt-ds/core";

export const Basic = () => (
  <FormField style={{ width: "100%", maxWidth: 256 }}>
    <FormFieldLabel>Project name</FormFieldLabel>
    <Input defaultValue="Annual review" />
  </FormField>
);
