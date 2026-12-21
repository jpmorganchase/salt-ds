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

export const SingleWithHighlightedDates = () => {
  const { dateAdapter } = useLocalization();

  const [invalid, setInvalid] = useState(false);
  const helperText = invalid
    ? "Enter a valid date, for example 10 Jun 2024."
    : "Weekends are highlighted and can still be selected.";

  return (
    <FormField
      style={{ width: "256px" }}
      validationStatus={invalid ? "error" : undefined}
    >
      <FormFieldLabel>Select a date (DD MMM YYYY)</FormFieldLabel>
      <DatePicker
        selectionVariant="single"
        isDayHighlighted={(date) => {
          const day = dateAdapter.toJSDate(date).getDay();
          return day === 0 || day === 6 ? "Weekend" : false;
        }}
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
