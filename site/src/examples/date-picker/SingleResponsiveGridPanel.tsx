import { FormField, FormFieldLabel } from "@salt-ds/core";
import {
  DatePicker,
  DatePickerHelperText,
  DatePickerOverlay,
  DatePickerSingleGridPanel,
  DatePickerSingleInput,
  DatePickerTrigger,
} from "@salt-ds/date-components";
import { useState } from "react";

export const SingleResponsiveGridPanel = () => {
  const [invalid, setInvalid] = useState(false);
  const helperText = invalid
    ? "Enter a valid date, for example 10 Jun 2024."
    : "For example, 10 Jun 2024.";

  return (
    <FormField
      style={{ width: "256px" }}
      validationStatus={invalid ? "error" : undefined}
    >
      <FormFieldLabel>Select a date (DD MMM YYYY)</FormFieldLabel>
      <DatePicker
        selectionVariant="single"
        onSelectionChange={(_event, _date, details) => {
          setInvalid(Boolean(details?.value && details.errors?.length));
        }}
      >
        <DatePickerTrigger>
          <DatePickerSingleInput />
        </DatePickerTrigger>
        <DatePickerOverlay>
          <DatePickerSingleGridPanel
            helperText={helperText}
            columns={{ xs: 1, sm: 2, md: 3, lg: 3, xl: 3 }}
            numberOfVisibleMonths={{ xs: 1, sm: 2, md: 3, lg: 6, xl: 12 }}
          />
        </DatePickerOverlay>
        <DatePickerHelperText>{helperText}</DatePickerHelperText>
      </DatePicker>
    </FormField>
  );
};
