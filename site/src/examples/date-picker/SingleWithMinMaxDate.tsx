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

  const [invalid, setInvalid] = useState(false);
  const helperText = invalid
    ? "Enter a valid date from 15 Jan 2030 through 15 Jan 2031."
    : "Choose a date from 15 Jan 2030 through 15 Jan 2031.";

  return (
    <FormField
      style={{ width: "256px" }}
      validationStatus={invalid ? "error" : undefined}
    >
      <FormFieldLabel>Select a date (DD MMM YYYY)</FormFieldLabel>
      <DatePicker
        selectionVariant="single"
        minDate={
          dateAdapter.parse("15 Jan 2030", "DD MMM YYYY").date ?? undefined
        }
        maxDate={
          dateAdapter.parse("15 Jan 2031", "DD MMM YYYY").date ?? undefined
        }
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
