import { FormField, FormFieldHelperText, FormFieldLabel } from "@salt-ds/core";
import {
  DateInputRange,
  type DateRangeSelection,
  useLocalization,
} from "@salt-ds/date-components";
import { useState } from "react";

export const RangeControlled = () => {
  const { dateAdapter } = useLocalization();
  const [range, setRange] = useState<DateRangeSelection | null>(null);
  const [invalid, setInvalid] = useState({ start: false, end: false });
  const error = invalid.start
    ? "Enter a valid start date on or before the end date."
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
          const reversed =
            dateAdapter.isValid(nextRange?.startDate) &&
            dateAdapter.isValid(nextRange?.endDate) &&
            dateAdapter.compare(nextRange.startDate, nextRange.endDate) > 0;
          setInvalid({
            start:
              reversed || Boolean(startDate?.value && startDate.errors?.length),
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
