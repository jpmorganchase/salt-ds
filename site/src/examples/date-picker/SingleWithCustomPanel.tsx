import { FormField, FormFieldLabel } from "@salt-ds/core";
import {
  DatePicker,
  DatePickerHelperText,
  DatePickerOverlay,
  DatePickerSingleInput,
  DatePickerTrigger,
} from "@salt-ds/date-components";
import { type ReactElement, useState } from "react";
// Copy the panel from https://github.com/jpmorganchase/salt-ds/blob/main/site/src/examples/date-picker/CustomDatePickerPanel.tsx
import { CustomDatePickerPanel } from "./CustomDatePickerPanel";

export const SingleWithCustomPanel = (): ReactElement => {
  const [error, setError] = useState<string>();
  const helperText = error
    ? `${error} Use DD MMM YYYY.`
    : "Enter a date in DD MMM YYYY format.";

  return (
    <FormField
      style={{ width: "256px" }}
      validationStatus={error ? "error" : undefined}
    >
      <FormFieldLabel>Select a date</FormFieldLabel>
      <DatePicker
        selectionVariant="single"
        onSelectionChange={(_event, _date, details) => {
          if (details?.value && details.errors?.length) {
            setError(`Check the date (${details.errors[0].message}).`);
          } else {
            setError(undefined);
          }
        }}
      >
        <DatePickerTrigger>
          <DatePickerSingleInput />
        </DatePickerTrigger>
        <DatePickerOverlay>
          <CustomDatePickerPanel
            selectionVariant="single"
            helperText={helperText}
          />
        </DatePickerOverlay>
        <DatePickerHelperText>{helperText}</DatePickerHelperText>
      </DatePicker>
    </FormField>
  );
};
