import { FormField, FormFieldLabel } from "@salt-ds/core";
import {
  DatePicker,
  DatePickerOverlay,
  DatePickerRangeInput,
  DatePickerRangePanel,
  DatePickerTrigger,
} from "@salt-ds/date-components";

export const Range = () => {
  return (
    <FormField style={{ width: 256 }}>
      <FormFieldLabel>Reporting period (DD MMM YYYY)</FormFieldLabel>
      <DatePicker selectionVariant="range">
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
