import { FormField, FormFieldLabel } from "@salt-ds/core";
import {
  DatePicker,
  DatePickerHelperText,
  DatePickerOverlay,
  DatePickerRangeInput,
  DatePickerRangePanel,
  DatePickerTrigger,
  useLocalization,
} from "@salt-ds/date-components";
import { useState } from "react";

export const RangeWithInitialError = () => {
  const { dateAdapter } = useLocalization();
  const startDate = dateAdapter.parse("10 Jun 2024", "DD MMM YYYY").date;
  const [invalid, setInvalid] = useState({ start: false, end: true });
  const helperText = invalid.start
    ? "Enter a valid start date on or before the end date."
    : invalid.end
      ? "Enter a valid end date, for example 14 Jun 2024."
      : "Enter both dates, for example 10 Jun 2024 to 14 Jun 2024.";

  return (
    <FormField
      style={{ width: "256px" }}
      validationStatus={invalid.start || invalid.end ? "error" : undefined}
    >
      <FormFieldLabel>Select a date range (DD MMM YYYY)</FormFieldLabel>
      <DatePicker
        selectionVariant="range"
        defaultSelectedDate={{
          startDate,
          endDate: dateAdapter.parse("bad date", "DD MMM YYYY").date,
        }}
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
            defaultValue={{ startDate: "10 Jun 2024", endDate: "bad date" }}
            startInputProps={{ "aria-invalid": invalid.start }}
            endInputProps={{ "aria-invalid": invalid.end }}
          />
        </DatePickerTrigger>
        <DatePickerOverlay>
          <DatePickerRangePanel
            defaultStartVisibleMonth={startDate}
            helperText={helperText}
          />
        </DatePickerOverlay>
        <DatePickerHelperText>{helperText}</DatePickerHelperText>
      </DatePicker>
    </FormField>
  );
};
