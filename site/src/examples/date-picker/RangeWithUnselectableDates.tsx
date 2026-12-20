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

export const RangeWithUnselectableDates = () => {
  const { dateAdapter } = useLocalization();
  const [invalid, setInvalid] = useState({ start: false, end: false });
  const helperText = invalid.start
    ? "Choose a weekday for the start date, on or before the end date."
    : invalid.end
      ? "Choose a weekday for the end date, for example 14 Jun 2024."
      : "Start and end on weekdays, for example 10 Jun 2024 to 14 Jun 2024.";

  return (
    <FormField
      style={{ width: "256px" }}
      validationStatus={invalid.start || invalid.end ? "error" : undefined}
    >
      <FormFieldLabel>Select a date range (DD MMM YYYY)</FormFieldLabel>
      <DatePicker
        selectionVariant="range"
        isDayUnselectable={(date) => {
          const day = dateAdapter.toJSDate(date).getDay();
          return day === 0 || day === 6 ? "Weekends are unavailable." : false;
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
            startInputProps={{ "aria-invalid": invalid.start }}
            endInputProps={{ "aria-invalid": invalid.end }}
          />
        </DatePickerTrigger>
        <DatePickerOverlay>
          <DatePickerRangePanel helperText={helperText} />
        </DatePickerOverlay>
        <DatePickerHelperText>{helperText}</DatePickerHelperText>
      </DatePicker>
    </FormField>
  );
};
