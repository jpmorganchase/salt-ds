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
  const minDate =
    dateAdapter.parse("15 Jan 2030", "DD MMM YYYY").date ?? undefined;
  const maxDate =
    dateAdapter.parse("15 Jan 2031", "DD MMM YYYY").date ?? undefined;
  const [invalid, setInvalid] = useState({ start: false, end: false });
  const helperText = invalid.start
    ? "Enter a start date from 15 Jan 2030 to 15 Jan 2031, on or before the end date."
    : invalid.end
      ? "Enter an end date from 15 Jan 2030 to 15 Jan 2031."
      : "Choose both dates from 15 Jan 2030 to 15 Jan 2031.";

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
