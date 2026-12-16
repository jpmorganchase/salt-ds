import {
  Divider,
  FlexItem,
  FlexLayout,
  FormField,
  FormFieldHelperText,
  FormFieldLabel,
  StackLayout,
} from "@salt-ds/core";
import {
  DatePicker,
  DatePickerHelperText,
  DatePickerOverlay,
  DatePickerSingleGridPanel,
  DatePickerSingleInput,
  DatePickerTrigger,
  type SingleDatePickerState,
  useDatePickerContext,
} from "@salt-ds/date-components";
import { forwardRef, type ReactElement, useState } from "react";
// Copy the shortcuts from https://github.com/jpmorganchase/salt-ds/blob/main/site/src/examples/date-picker/YearShortcuts.tsx
import { YearShortcuts } from "./YearShortcuts";

const CustomDatePickerSinglePanel = forwardRef<
  HTMLDivElement,
  { helperText: string }
>(function CustomDatePickerSinglePanel({ helperText }, ref) {
  const picker = useDatePickerContext({
    selectionVariant: "single",
  }) as SingleDatePickerState;

  return (
    <StackLayout separators gap={0} ref={ref}>
      <FlexItem style={{ padding: "var(--salt-spacing-100)" }}>
        <FormFieldHelperText>{helperText}</FormFieldHelperText>
      </FlexItem>
      <FlexLayout gap={0}>
        <YearShortcuts
          label="Add years"
          picker={picker}
          startDate={picker.state.selectedDate}
          onSelect={picker.helpers.select}
        />
        <Divider orientation="vertical" />
        <DatePickerSingleGridPanel />
      </FlexLayout>
    </StackLayout>
  );
});

export const SingleWithCustomPanel = (): ReactElement => {
  const [error, setError] = useState<string>();
  const helperText = error
    ? `${error} Use DD MMM YYYY.`
    : "Enter a date in DD MMM YYYY format.";

  return (
    <FormField
      style={{ width: "256px" }}
      validationStatus={error ? "error" : undefined}
    >
      <FormFieldLabel>Select a date</FormFieldLabel>
      <DatePicker
        selectionVariant="single"
        onSelectionChange={(_event, _date, details) => {
          if (details?.value && details.errors?.length) {
            setError(`Check the date (${details.errors[0].message}).`);
          } else {
            setError(undefined);
          }
        }}
      >
        <DatePickerTrigger>
          <DatePickerSingleInput />
        </DatePickerTrigger>
        <DatePickerOverlay>
          <CustomDatePickerSinglePanel helperText={helperText} />
        </DatePickerOverlay>
        <DatePickerHelperText>{helperText}</DatePickerHelperText>
      </DatePicker>
    </FormField>
  );
};
