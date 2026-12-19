import {
  FormField,
  FormFieldLabel,
  RangeSlider,
  StackLayout,
} from "@salt-ds/core";

const marks = [0, 10, 20, 30, 40, 50].map((value) => ({
  value,
  label: String(value),
}));

export const WithFormField = () => (
  <StackLayout gap={3} style={{ width: "80%" }}>
    <FormField>
      <FormFieldLabel>Margin range (percent)</FormFieldLabel>
      <RangeSlider minLabel="0" maxLabel="50" min={0} max={50} />
    </FormField>
    <FormField labelPlacement="left">
      <FormFieldLabel>Price range (USD)</FormFieldLabel>
      <RangeSlider
        marks={marks}
        showTicks
        constrainLabelPosition
        min={0}
        max={50}
      />
    </FormField>
  </StackLayout>
);
