import {
  FormField,
  FormFieldHelperText,
  FormFieldLabel,
  GridLayout,
  NumberInput,
  RangeSlider,
} from "@salt-ds/core";
import { useState } from "react";

const min = -50;
const max = 50;

function parse(text: string) {
  return text ? Number(text) : null;
}

function inputProps(text: string, error?: string) {
  const value = Number.parseFloat(text);
  return {
    "aria-invalid": !!error,
    "aria-valuenow": Number.isFinite(value) ? value : undefined,
  };
}

function validate(start: number, end: number) {
  const inRange = (value: number) =>
    Number.isInteger(value) && value >= min && value <= max;
  const hint = "Enter a whole number from -50 to 50.";
  return {
    start: !inRange(start)
      ? hint
      : inRange(end) && start > end
        ? "Enter a minimum no higher than the maximum."
        : undefined,
    end: !inRange(end) ? hint : undefined,
  };
}

export const WithInput = () => {
  const [range, setRange] = useState<[number, number]>([-10, 20]);
  const [[start, end], setInputs] = useState(range.map(String));
  const errors = validate(Number.parseFloat(start), Number.parseFloat(end));

  function edit(first: string, last: string) {
    setInputs([first, last]);
    const lower = Number.parseFloat(first);
    const upper = Number.parseFloat(last);
    const { start, end } = validate(lower, upper);
    if (!start && !end) setRange([lower, upper]);
  }

  return (
    <GridLayout
      gap={1}
      columns={{ xs: 1, sm: "9em minmax(0, 1fr) 9em" }}
      style={{ width: "100%", maxWidth: "40em" }}
    >
      <FormField validationStatus={errors.start ? "error" : undefined}>
        <FormFieldLabel>Minimum (°C)</FormFieldLabel>
        <NumberInput
          min={min}
          max={max}
          value={start}
          parse={parse}
          format={(text) => (text.includes("e") ? start : text)}
          onChange={(_, text) => edit(text, end)}
          inputProps={inputProps(start, errors.start)}
        />
        {errors.start && (
          <FormFieldHelperText>{errors.start}</FormFieldHelperText>
        )}
      </FormField>
      <FormField>
        <FormFieldLabel>Temperature range (°C)</FormFieldLabel>
        <RangeSlider
          min={min}
          max={max}
          minLabel={String(min)}
          maxLabel={String(max)}
          value={range}
          onChange={(_, next) => {
            setRange(next);
            setInputs(next.map(String));
          }}
        />
      </FormField>
      <FormField validationStatus={errors.end ? "error" : undefined}>
        <FormFieldLabel>Maximum (°C)</FormFieldLabel>
        <NumberInput
          min={min}
          max={max}
          value={end}
          parse={parse}
          format={(text) => (text.includes("e") ? end : text)}
          onChange={(_, text) => edit(start, text)}
          inputProps={inputProps(end, errors.end)}
        />
        {errors.end && <FormFieldHelperText>{errors.end}</FormFieldHelperText>}
      </FormField>
    </GridLayout>
  );
};
