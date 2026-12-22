import { FormField, FormFieldHelperText, FormFieldLabel } from "@salt-ds/core";
import { AdapterDateFns } from "@salt-ds/date-adapters/date-fns";
import {
  DateInputSingle,
  LocalizationProvider,
} from "@salt-ds/date-components";
import { es } from "date-fns/locale";
import { type ReactElement, useState } from "react";

export const SingleWithLocale = (): ReactElement => {
  const [invalid, setInvalid] = useState(false);

  return (
    <LocalizationProvider DateAdapter={AdapterDateFns} locale={es}>
      <FormField
        style={{ width: "250px", maxWidth: "100%" }}
        validationStatus={invalid ? "error" : undefined}
      >
        <FormFieldLabel>Trade date (Spanish)</FormFieldLabel>
        <DateInputSingle
          lang="es"
          format="DD MMM YYYY"
          defaultValue="23 ago 2025"
          onDateChange={(_event, _date, { value, errors }) =>
            setInvalid(Boolean(value && errors?.length))
          }
        />
        <FormFieldHelperText>
          {invalid
            ? "Enter a valid date, such as 23 ago 2025."
            : "Use ago for August."}
        </FormFieldHelperText>
      </FormField>
    </LocalizationProvider>
  );
};
