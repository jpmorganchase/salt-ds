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
import { type ReactElement, useState } from "react";

export const RangeWithLocaleEsES = (): ReactElement => {
  const [error, setError] = useState<string>();
  const helperText =
    error ?? "Enter both dates in Spanish, for example 23 ago 2025.";

  return (
    <LocalizationProvider DateAdapter={AdapterLuxon} locale="es-ES">
      <FormField
        style={{ width: "256px" }}
        validationStatus={error ? "error" : undefined}
      >
        <FormFieldLabel>Select a date range</FormFieldLabel>
        <DatePicker
          selectionVariant="range"
          onSelectionChange={(_event, _range, details) => {
            const { startDate, endDate } = details ?? {};
            if (startDate?.value && startDate.errors?.length) {
              setError("Check the start date, for example 23 ago 2025.");
            } else if (endDate?.value && endDate.errors?.length) {
              setError("Check the end date, for example 25 ago 2025.");
            } else {
              setError(undefined);
            }
          }}
        >
          <DatePickerTrigger>
            <DatePickerRangeInput lang="es-ES" />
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
