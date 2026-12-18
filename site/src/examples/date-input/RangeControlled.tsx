import { FormField, FormFieldHelperText, FormFieldLabel } from "@salt-ds/core";
import {
  DateInputRange,
  type DateRangeSelection,
} from "@salt-ds/date-components";
import { type ReactElement, useState } from "react";

export const RangeControlled = (): ReactElement => {
  const [range, setRange] = useState<DateRangeSelection | null>(null);
  const [invalid, setInvalid] = useState({ start: false, end: false });
  const error = invalid.start
    ? "Enter a valid start date, such as 01 Jun 2025."
    : invalid.end
      ? "Enter a valid end date, such as 30 Jun 2025."
      : "";

  return (
    <FormField
      style={{ width: "320px", maxWidth: "100%" }}
      validationStatus={error ? "error" : undefined}
    >
      <FormFieldLabel>Reporting period</FormFieldLabel>
      <DateInputRange
        startInputProps={{ "aria-invalid": invalid.start }}
        endInputProps={{ "aria-invalid": invalid.end }}
        date={range}
        onDateChange={(_event, nextRange, { startDate, endDate }) => {
          setRange(nextRange);
          setInvalid({
            start: Boolean(startDate?.value && startDate.errors?.length),
            end: Boolean(endDate?.value && endDate.errors?.length),
          });
        }}
      />
      <FormFieldHelperText>
        {error || "Use DD MMM YYYY for both dates."}
      </FormFieldHelperText>
    </FormField>
  );
};
