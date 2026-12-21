import { FormField, FormFieldLabel } from "@salt-ds/core";
import {
  DatePicker,
  DatePickerHelperText,
  DatePickerOverlay,
  DatePickerSingleGridPanel,
  DatePickerSingleInput,
  DatePickerTrigger,
  useLocalization,
} from "@salt-ds/date-components";
import { useState } from "react";

export const SingleWithMinMaxDate = () => {
  const { dateAdapter } = useLocalization();
  const minDate = dateAdapter.date("2030-01-15");
  const maxDate = dateAdapter.date("2031-01-15");
  const limits = `${dateAdapter.format(minDate)} through ${dateAdapter.format(maxDate)}`;
  const [invalid, setInvalid] = useState(false);
  const helperText = invalid
    ? `Enter a valid date from ${limits}.`
    : `Choose a date from ${limits}.`;

  return (
    <FormField
      style={{ width: "256px" }}
      validationStatus={invalid ? "error" : undefined}
    >
      <FormFieldLabel>Select a date (DD MMM YYYY)</FormFieldLabel>
      <DatePicker
        selectionVariant="single"
        minDate={minDate}
        maxDate={maxDate}
        onSelectionChange={(_event, _date, details) => {
          setInvalid(Boolean(details?.value && details.errors?.length));
        }}
      >
        <DatePickerTrigger>
          <DatePickerSingleInput />
        </DatePickerTrigger>
        <DatePickerOverlay>
          <DatePickerSingleGridPanel helperText={helperText} />
        </DatePickerOverlay>
        <DatePickerHelperText>{helperText}</DatePickerHelperText>
      </DatePicker>
    </FormField>
  );
};
