import {
  FormField,
  FormFieldLabel,
  RangeSlider,
  StackLayout,
  Text,
} from "@salt-ds/core";
import { useState } from "react";

export const WithChangeEvents = () => {
  const [valueOnChange, setValueOnChange] = useState<[number, number]>([0, 50]);
  const [valueOnChangeEnd, setValueOnChangeEnd] = useState<[number, number]>([
    0, 50,
  ]);

  return (
    <StackLayout style={{ width: "80%" }}>
      <FormField>
        <FormFieldLabel>Discount range (percent)</FormFieldLabel>
        <RangeSlider
          minLabel="0"
          maxLabel="100"
          defaultValue={[0, 50]}
          onChange={(_, value) => setValueOnChange(value)}
          onChangeEnd={(_, value) => setValueOnChangeEnd(value)}
        />
      </FormField>
      <Text>
        Preview{" "}
        <Text as="span" fontWeight="bolder">
          {valueOnChange[0]}% to {valueOnChange[1]}%
        </Text>
      </Text>
      <Text>
        Applied{" "}
        <Text as="span" fontWeight="bolder">
          {valueOnChangeEnd[0]}% to {valueOnChangeEnd[1]}%
        </Text>
      </Text>
    </StackLayout>
  );
};
