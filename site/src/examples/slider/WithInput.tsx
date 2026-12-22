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
  const draft = Number.parseFloat(text);
  const outOfRange = draft < min || draft > max;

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
          parse={(value) => (value ? Number(value) : null)}
          inputProps={{
            "aria-valuenow": Number.isFinite(draft) ? draft : undefined,
          }}
          onChange={(event, nextText) => {
            if (event?.type === "blur" && outOfRange) {
              announce(`Brightness adjusted from ${text} to ${nextText}.`);
            }
            setText(nextText);
            const next = Number.parseFloat(nextText);
            if (next >= min && next <= max) {
              setBrightness(next);
            }
          }}
          onBlur={() => {
            if (Number.isNaN(draft)) setText(String(brightness));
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
