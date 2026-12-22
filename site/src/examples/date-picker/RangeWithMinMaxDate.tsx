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

export const RangeWithMinMaxDate = () => {
  const { dateAdapter } = useLocalization();
  const minDate = dateAdapter.date("2030-01-15");
  const maxDate = dateAdapter.date("2031-01-15");
  const limits = `${dateAdapter.format(minDate)} to ${dateAdapter.format(maxDate)}`;
  const [invalid, setInvalid] = useState({ start: false, end: false });
  const helperText = invalid.start
    ? `Enter a start date from ${limits}, on or before the end date.`
    : invalid.end
      ? `Enter an end date from ${limits}.`
      : `Choose both dates from ${limits}.`;

  return (
    <FormField
      style={{ width: 256 }}
      validationStatus={invalid.start || invalid.end ? "error" : undefined}
    >
      <FormFieldLabel>Reporting period (DD MMM YYYY)</FormFieldLabel>
      <DatePicker
        selectionVariant="range"
        minDate={minDate}
        maxDate={maxDate}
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
          <DatePickerRangePanel
            helperText={helperText}
            defaultStartVisibleMonth={minDate}
          />
        </DatePickerOverlay>
        <DatePickerHelperText>{helperText}</DatePickerHelperText>
      </DatePicker>
    </FormField>
  );
};
