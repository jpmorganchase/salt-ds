import { FormField, FormFieldLabel } from "@salt-ds/core";
import {
  DatePicker,
  DatePickerHelperText,
  DatePickerOverlay,
  DatePickerSingleGridPanel,
  DatePickerSingleInput,
  DatePickerTrigger,
  type SingleDateSelection,
  useLocalization,
} from "@salt-ds/date-components";
import { useState } from "react";

export const SingleWithCustomParser = () => {
  const { dateAdapter } = useLocalization();
  const [selectedDate, setSelectedDate] = useState<SingleDateSelection | null>(
    null,
  );
  const [invalid, setInvalid] = useState(false);
  const helperText = invalid
    ? "Enter a date in DD MMM YYYY format or a day offset from -999 to +999."
    : "Enter a date or a day offset, such as +7 or -3.";

  return (
    <FormField
      style={{ width: "256px" }}
      validationStatus={invalid ? "error" : undefined}
    >
      <FormFieldLabel>Select a date (DD MMM YYYY)</FormFieldLabel>
      <DatePicker
        selectionVariant="single"
        selectedDate={selectedDate}
        onSelectionChange={(_event, date, details) => {
          setInvalid(Boolean(details?.value && details.errors?.length));
          setSelectedDate(date);
        }}
      >
        <DatePickerTrigger>
          <DatePickerSingleInput
            parse={(value, format) => {
              if (!/^[+-]\d{1,3}$/.test(value)) {
                return dateAdapter.parse(value, format);
              }
              const start = dateAdapter.isValid(selectedDate)
                ? selectedDate
                : dateAdapter.today();
              return {
                date: dateAdapter.add(start, { days: Number(value) }),
                value,
              };
            }}
          />
        </DatePickerTrigger>
        <DatePickerOverlay>
          <DatePickerSingleGridPanel helperText={helperText} />
        </DatePickerOverlay>
        <DatePickerHelperText>{helperText}</DatePickerHelperText>
      </DatePicker>
    </FormField>
  );
};
