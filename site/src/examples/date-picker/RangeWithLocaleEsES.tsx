import { FormField, FormFieldLabel } from "@salt-ds/core";
import { AdapterLuxon } from "@salt-ds/date-adapters/luxon";
import {
  DatePicker,
  DatePickerHelperText,
  DatePickerOverlay,
  DatePickerRangeInput,
  DatePickerRangePanel,
  DatePickerTrigger,
  LocalizationProvider,
} from "@salt-ds/date-components";
import { useState } from "react";

export const RangeWithLocaleEsES = () => {
  const [invalid, setInvalid] = useState({ start: false, end: false });
  const helperText = invalid.start
    ? "Check the start date, for example 23 ago 2025."
    : invalid.end
      ? "Check the end date, for example 25 ago 2025."
      : "Enter both dates in Spanish, for example 23 ago 2025.";

  return (
    <LocalizationProvider DateAdapter={AdapterLuxon} locale="es-ES">
      <FormField
        style={{ width: "256px" }}
        validationStatus={invalid.start || invalid.end ? "error" : undefined}
      >
        <FormFieldLabel>Select a date range</FormFieldLabel>
        <DatePicker
          selectionVariant="range"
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
              lang="es-ES"
              startInputProps={{ "aria-invalid": invalid.start }}
              endInputProps={{ "aria-invalid": invalid.end }}
            />
          </DatePickerTrigger>
          <DatePickerOverlay>
            <DatePickerRangePanel
              StartCalendarProps={{ lang: "es-ES" }}
              EndCalendarProps={{ lang: "es-ES" }}
              helperText={helperText}
            />
          </DatePickerOverlay>
          <DatePickerHelperText>{helperText}</DatePickerHelperText>
        </DatePicker>
      </FormField>
    </LocalizationProvider>
  );
};
