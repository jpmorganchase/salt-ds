import { FormField, FormFieldHelperText, FormFieldLabel } from "@salt-ds/core";
import { AdapterDateFns } from "@salt-ds/date-adapters/date-fns";
import {
  Calendar,
  CalendarGrid,
  CalendarNavigation,
  DateInputRange,
  LocalizationProvider,
} from "@salt-ds/date-components";
import { enUS } from "date-fns/locale";
import { useState } from "react";

const initialRange = {
  startDate: new Date(2026, 0, 1),
  endDate: new Date(2026, 2, 31),
};

export const MinMax = () => {
  const [limits, setLimits] = useState(initialRange);
  const [invalid, setInvalid] = useState({ start: false, end: false });
  const helperText = invalid.start
    ? "Enter a valid start date on or before the end date."
    : invalid.end
      ? "Enter a valid end date, for example 31 Mar 2026."
      : "Enter the first and last available dates.";

  return (
    <LocalizationProvider
      DateAdapter={AdapterDateFns}
      locale={enUS}
      minDate={limits.startDate}
      maxDate={limits.endDate}
    >
      <FormField
        style={{ width: 256 }}
        validationStatus={invalid.start || invalid.end ? "error" : undefined}
      >
        <FormFieldLabel>Available dates (DD MMM YYYY)</FormFieldLabel>
        <DateInputRange
          defaultDate={initialRange}
          startInputProps={{ "aria-invalid": invalid.start }}
          endInputProps={{ "aria-invalid": invalid.end }}
          onDateChange={(_event, range, details) => {
            const startDate = range?.startDate ?? initialRange.startDate;
            const endDate = range?.endDate ?? initialRange.endDate;
            const start = Boolean(
              details.startDate?.value && details.startDate.errors?.length,
            );
            const end = Boolean(
              details.endDate?.value && details.endDate.errors?.length,
            );
            if (startDate instanceof Date && endDate instanceof Date) {
              setInvalid({ start: start || startDate > endDate, end });
              if (!start && !end && startDate <= endDate) {
                setLimits({ startDate, endDate });
              }
            }
          }}
        />
        <FormFieldHelperText>{helperText}</FormFieldHelperText>
      </FormField>
      <Calendar
        selectionVariant="single"
        defaultVisibleMonth={initialRange.startDate}
      >
        <CalendarNavigation />
        <CalendarGrid />
      </Calendar>
    </LocalizationProvider>
  );
};
