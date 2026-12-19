import {
  FormField,
  FormFieldHelperText,
  FormFieldLabel,
  NumberInput,
  Slider,
  StackLayout,
  useAriaAnnouncer,
} from "@salt-ds/core";
import { useState } from "react";

const min = -50;
const max = 50;

export const WithInput = () => {
  const [brightness, setBrightness] = useState(20);
  const [text, setText] = useState(String(brightness));
  const { announce } = useAriaAnnouncer();
  const outOfRange = Number(text) < min || Number(text) > max;

  return (
    <StackLayout
      align="start"
      direction={{ xs: "column", sm: "row" }}
      style={{ width: "80%" }}
    >
      <FormField
        style={{ width: "10em" }}
        validationStatus={outOfRange ? "error" : undefined}
      >
        <FormFieldLabel>Brightness level</FormFieldLabel>
        <NumberInput
          min={min}
          max={max}
          clamp
          value={text}
          pattern={(value) => /^-?\d*$/.test(value)}
          onChange={(event, nextText) => {
            if (event?.type === "blur" && outOfRange) {
              announce(`Brightness adjusted from ${text} to ${nextText}.`);
            }
            setText(nextText);
            const next = Number(nextText);
            if (nextText && next >= min && next <= max) {
              setBrightness(next);
            }
          }}
          onBlur={() => {
            if (!text || text === "-") setText(String(brightness));
          }}
        />
        {outOfRange && (
          <FormFieldHelperText>
            Enter a value from {min} to {max}.
          </FormFieldHelperText>
        )}
      </FormField>
      <FormField>
        <FormFieldLabel>Adjust brightness</FormFieldLabel>
        <Slider
          min={min}
          max={max}
          minLabel={String(min)}
          maxLabel={String(max)}
          value={brightness}
          onChange={(_event, next) => {
            setBrightness(next);
            setText(String(next));
          }}
        />
      </FormField>
    </StackLayout>
  );
};
