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
  if (!text) return null;
  const value = Number(text);
  // Keep a nonzero fraction invalid if conversion rounds it to a whole number.
  if (Number.isInteger(value) && /\.\d*[1-9]/.test(text)) return Number.NaN;
  return value;
}

function inputProps(text: string, error?: string) {
  const value = parse(text);
  return {
    "aria-invalid": !!error,
    "aria-valuenow":
      value !== null && Number.isFinite(value) ? value : undefined,
  };
}

function validate(first: string, last: string) {
  const start = parse(first) ?? Number.NaN;
  const end = parse(last) ?? Number.NaN;
  const inRange = (value: number) =>
    Number.isInteger(value) && value >= min && value <= max;
  const hint = "Enter a whole number from -50 to 50.";
  const startError = !inRange(start) ? hint : undefined;
  const endError = !inRange(end) ? hint : undefined;
  if (startError || endError) return { start: startError, end: endError };
  if (start > end)
    return { start: "Enter a minimum no higher than the maximum." };
  return { range: [start, end] as [number, number] };
}

export const WithInput = () => {
  const [range, setRange] = useState<[number, number]>([-10, 20]);
  const [[start, end], setInputs] = useState(range.map(String));
  const errors = validate(start, end);

  function edit(first: string, last: string) {
    setInputs([first, last]);
    const { range } = validate(first, last);
    if (range) setRange(range);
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
