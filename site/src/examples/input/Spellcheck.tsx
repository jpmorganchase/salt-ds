import { FormField, FormFieldLabel, Input } from "@salt-ds/core";

export const Spellcheck = () => (
  <FormField style={{ width: "100%", maxWidth: 256 }}>
    <FormFieldLabel>Report title</FormFieldLabel>
    <Input defaultValue="Quarterly update" inputProps={{ spellCheck: true }} />
  </FormField>
);
