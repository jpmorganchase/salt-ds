import { FormField, FormFieldLabel } from "@salt-ds/core";
import {
  DatePicker,
  DatePickerOverlay,
  DatePickerRangeInput,
  DatePickerRangePanel,
  DatePickerTrigger,
  type DateRangeSelection,
} from "@salt-ds/date-components";
import { useState } from "react";

export const RangeControlled = () => {
  const [range, setRange] = useState<DateRangeSelection | null>(null);
  return (
    <FormField style={{ width: 256 }}>
      <FormFieldLabel>Reporting period (DD MMM YYYY)</FormFieldLabel>
      <DatePicker
        selectionVariant="range"
        selectedDate={range}
        onSelectionChange={(_event, dates) => setRange(dates)}
      >
        <DatePickerTrigger>
          <DatePickerRangeInput />
        </DatePickerTrigger>
        <DatePickerOverlay>
          <DatePickerRangePanel />
        </DatePickerOverlay>
      </DatePicker>
    </FormField>
  );
};
