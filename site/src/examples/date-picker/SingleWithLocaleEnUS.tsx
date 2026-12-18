import { FormField, FormFieldLabel } from "@salt-ds/core";
import { AdapterLuxon } from "@salt-ds/date-adapters/luxon";
import {
  DatePicker,
  DatePickerHelperText,
  DatePickerOverlay,
  DatePickerSingleGridPanel,
  DatePickerSingleInput,
  DatePickerTrigger,
  LocalizationProvider,
} from "@salt-ds/date-components";
import { type ReactElement, useState } from "react";

export const SingleWithLocaleEnUS = (): ReactElement => {
  const [invalid, setInvalid] = useState(false);
  const helperText = invalid
    ? "Enter a valid date, such as 23 Aug 2025."
    : "Use DD MMM YYYY, for example 23 Aug 2025.";

  return (
    <LocalizationProvider DateAdapter={AdapterLuxon} locale="en-US">
      <FormField
        lang="en-US"
        style={{ width: "256px" }}
        validationStatus={invalid ? "error" : undefined}
      >
        <FormFieldLabel>Select a date</FormFieldLabel>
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
            <DatePickerSingleGridPanel helperText={helperText} />
          </DatePickerOverlay>
          <DatePickerHelperText>{helperText}</DatePickerHelperText>
        </DatePicker>
      </FormField>
    </LocalizationProvider>
  );
};
