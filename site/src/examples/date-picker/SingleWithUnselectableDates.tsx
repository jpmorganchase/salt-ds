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

export const SingleWithUnselectableDates = () => {
  const { dateAdapter } = useLocalization();
  const [invalid, setInvalid] = useState(false);
  const helperText = invalid
    ? "Choose a date from Monday to Friday, for example 10 Jun 2024."
    : "Choose a weekday, for example 10 Jun 2024.";

  return (
    <FormField
      style={{ width: "256px" }}
      validationStatus={invalid ? "error" : undefined}
    >
      <FormFieldLabel>Select a date (DD MMM YYYY)</FormFieldLabel>
      <DatePicker
        selectionVariant="single"
        isDayUnselectable={(date) => {
          const day = dateAdapter.toJSDate(date).getDay();
          return day === 0 || day === 6 ? "Weekends are unavailable." : false;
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
