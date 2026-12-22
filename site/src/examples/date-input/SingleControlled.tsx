import { FormField, FormFieldHelperText, FormFieldLabel } from "@salt-ds/core";
import {
  DateInputSingle,
  type SingleDateSelection,
} from "@salt-ds/date-components";
import { type ReactElement, useState } from "react";

export const SingleControlled = (): ReactElement => {
  const [date, setDate] = useState<SingleDateSelection | null>(null);
  const [invalid, setInvalid] = useState(false);

  return (
    <FormField
      style={{ width: "250px", maxWidth: "100%" }}
      validationStatus={invalid ? "error" : undefined}
    >
      <FormFieldLabel>Trade date</FormFieldLabel>
      <DateInputSingle
        date={date}
        onDateChange={(_event, nextDate, { value, errors }) => {
          setDate(nextDate ?? null);
          setInvalid(Boolean(value && errors?.length));
        }}
      />
      <FormFieldHelperText>
        {invalid ? "Enter a valid date, such as 09 Jun 2025." : "DD MMM YYYY"}
      </FormFieldHelperText>
    </FormField>
  );
};
