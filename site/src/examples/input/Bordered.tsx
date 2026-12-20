import { FormField, FormFieldLabel, Input, StackLayout } from "@salt-ds/core";

export const Bordered = () => (
  <StackLayout style={{ width: "100%", maxWidth: 256 }}>
    {(["primary", "secondary", "tertiary"] as const).map((variant) => (
      <FormField key={variant}>
        <FormFieldLabel>Project name ({variant})</FormFieldLabel>
        <Input bordered variant={variant} defaultValue="Annual review" />
      </FormField>
    ))}
  </StackLayout>
);
