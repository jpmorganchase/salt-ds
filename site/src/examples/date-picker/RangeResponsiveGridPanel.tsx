import { FormField, FormFieldLabel } from "@salt-ds/core";
import {
  DatePicker,
  DatePickerHelperText,
  DatePickerOverlay,
  DatePickerRangeGridPanel,
  DatePickerRangeInput,
  DatePickerTrigger,
} from "@salt-ds/date-components";
import { useState } from "react";

export const RangeResponsiveGridPanel = () => {
  const [invalid, setInvalid] = useState({ start: false, end: false });
  const helperText = invalid.start
    ? "Enter a valid start date on or before the end date."
    : invalid.end
      ? "Enter a valid end date, for example 14 Jun 2024."
      : "Enter both dates in DD MMM YYYY format.";

  return (
    <FormField
      style={{ width: 256 }}
      validationStatus={invalid.start || invalid.end ? "error" : undefined}
    >
      <FormFieldLabel>Reporting period (DD MMM YYYY)</FormFieldLabel>
      <DatePicker
        selectionVariant="range"
        onSelectionChange={(_event, _range, details) => {
          const { startDate, endDate } = details ?? {};
          setInvalid({
            start: Boolean(startDate?.value && startDate.errors?.length),
            end: Boolean(endDate?.value && endDate.errors?.length),
          });
        }}
      >
        <DatePickerTrigger>
          <DatePickerRangeInput
            startInputProps={{ "aria-invalid": invalid.start }}
            endInputProps={{ "aria-invalid": invalid.end }}
          />
        </DatePickerTrigger>
        <DatePickerOverlay>
          <DatePickerRangeGridPanel
            helperText={helperText}
            columns={{ xs: 1, sm: 2, md: 3 }}
            numberOfVisibleMonths={{ xs: 2, md: 3, lg: 6, xl: 12 }}
          />
        </DatePickerOverlay>
        <DatePickerHelperText>{helperText}</DatePickerHelperText>
      </DatePicker>
    </FormField>
  );
};
