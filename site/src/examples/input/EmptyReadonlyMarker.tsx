import { FormField, FormFieldLabel, Input, StackLayout } from "@salt-ds/core";

export const EmptyReadonlyMarker = () => (
  <StackLayout style={{ width: "100%", maxWidth: 256 }}>
    <FormField readOnly>
      <FormFieldLabel>Middle name</FormFieldLabel>
      <Input />
    </FormField>
    <FormField readOnly>
      <FormFieldLabel>Phone number</FormFieldLabel>
      <Input emptyReadOnlyMarker="Not provided" />
    </FormField>
  </StackLayout>
);
