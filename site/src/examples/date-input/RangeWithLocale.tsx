import { FormField, FormFieldHelperText, FormFieldLabel } from "@salt-ds/core";
import { AdapterDateFns } from "@salt-ds/date-adapters/date-fns";
import { DateInputRange, LocalizationProvider } from "@salt-ds/date-components";
import { es } from "date-fns/locale";
import { useState } from "react";

export const RangeWithLocale = () => {
  const [invalid, setInvalid] = useState({ start: false, end: false });
  const error = invalid.start
    ? "Enter a valid start date on or before the end date."
    : invalid.end
      ? "Enter a valid end date, such as 31 ago 2025."
      : "";

  return (
    <LocalizationProvider DateAdapter={AdapterDateFns} locale={es}>
      <FormField
        style={{ width: "320px", maxWidth: "100%" }}
        validationStatus={error ? "error" : undefined}
      >
        <FormFieldLabel>Reporting period (Spanish)</FormFieldLabel>
        <DateInputRange
          startInputProps={{ "aria-invalid": invalid.start }}
          endInputProps={{ "aria-invalid": invalid.end }}
          lang="es"
          format="DD MMM YYYY"
          onDateChange={(_event, range, { startDate, endDate }) => {
            const reversed =
              range?.startDate instanceof Date &&
              range?.endDate instanceof Date &&
              range.startDate > range.endDate;
            setInvalid({
              start:
                reversed ||
                Boolean(startDate?.value && startDate.errors?.length),
              end: Boolean(endDate?.value && endDate.errors?.length),
            });
          }}
        />
        <FormFieldHelperText>
          {error ||
            "Use Spanish month names for both dates, such as 01 ago 2025."}
        </FormFieldHelperText>
      </FormField>
    </LocalizationProvider>
  );
};
