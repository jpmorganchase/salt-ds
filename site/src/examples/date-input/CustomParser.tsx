import { FormField, FormFieldHelperText, FormFieldLabel } from "@salt-ds/core";
import {
  DateInputSingle,
  type SingleDateSelection,
  useLocalization,
} from "@salt-ds/date-components";
import { type ReactElement, useState } from "react";

export const CustomParser = (): ReactElement => {
  const { dateAdapter } = useLocalization();
  const [date, setDate] = useState<SingleDateSelection | null>(null);
  const [invalid, setInvalid] = useState(false);

  return (
    <FormField
      style={{ width: "250px", maxWidth: "100%" }}
      validationStatus={invalid ? "error" : undefined}
    >
      <FormFieldLabel>Settlement date</FormFieldLabel>
      <DateInputSingle
        date={date}
        parse={(value, format) => {
          if (!/^[+-]?\d+$/.test(value)) {
            return dateAdapter.parse(value, format);
          }
          const base = dateAdapter.isValid(date) ? date : dateAdapter.today();
          return {
            date: dateAdapter.add(base, { days: Number(value) }),
            value,
          };
        }}
        onDateChange={(_event, nextDate, { value, errors }) => {
          setDate(nextDate ?? null);
          setInvalid(Boolean(value && errors?.length));
        }}
      />
      <FormFieldHelperText>
        {invalid
          ? "Enter a date or a day offset, such as +7."
          : "DD MMM YYYY or a day offset, such as +7"}
      </FormFieldHelperText>
    </FormField>
  );
};
