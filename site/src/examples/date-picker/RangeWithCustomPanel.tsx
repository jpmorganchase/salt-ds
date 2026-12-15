import { FormField, FormFieldLabel } from "@salt-ds/core";
import {
  DatePicker,
  DatePickerHelperText,
  DatePickerOverlay,
  DatePickerRangeInput,
  DatePickerTrigger,
} from "@salt-ds/date-components";
import { type ReactElement, useState } from "react";
// Copy the panel from https://github.com/jpmorganchase/salt-ds/blob/main/site/src/examples/date-picker/CustomDatePickerPanel.tsx
import { CustomDatePickerPanel } from "./CustomDatePickerPanel";

export const RangeWithCustomPanel = (): ReactElement => {
  const [error, setError] = useState<string>();
  const helperText = error
    ? `${error} Use DD MMM YYYY.`
    : "Enter both dates in DD MMM YYYY format.";

  return (
    <FormField
      style={{ width: "256px" }}
      validationStatus={error ? "error" : undefined}
    >
      <FormFieldLabel>Select a date range</FormFieldLabel>
      <DatePicker
        selectionVariant="range"
        onSelectionChange={(_event, _dates, details) => {
          const { startDate, endDate } = details ?? {};
          if (startDate?.value && startDate.errors?.length) {
            setError(`Check the start date (${startDate.errors[0].message}).`);
          } else if (endDate?.value && endDate.errors?.length) {
            setError(`Check the end date (${endDate.errors[0].message}).`);
          } else {
            setError(undefined);
          }
        }}
      >
        <DatePickerTrigger>
          <DatePickerRangeInput />
        </DatePickerTrigger>
        <DatePickerOverlay>
          <CustomDatePickerPanel
            selectionVariant="range"
            helperText={helperText}
          />
        </DatePickerOverlay>
        <DatePickerHelperText>{helperText}</DatePickerHelperText>
      </DatePicker>
    </FormField>
  );
};
