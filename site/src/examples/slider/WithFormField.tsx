import { FormField, FormFieldLabel, Slider, StackLayout } from "@salt-ds/core";

const marks = [0, 10, 20, 30, 40, 50].map((value) => ({
  value,
  label: String(value),
}));

export const WithFormField = () => (
  <StackLayout gap={3} style={{ width: "80%" }}>
    <FormField>
      <FormFieldLabel>Discount (percent)</FormFieldLabel>
      <Slider minLabel="0" maxLabel="50" min={0} max={50} />
    </FormField>
    <FormField labelPlacement="left">
      <FormFieldLabel>Price (USD)</FormFieldLabel>
      <Slider marks={marks} showTicks constrainLabelPosition min={0} max={50} />
    </FormField>
  </StackLayout>
);
