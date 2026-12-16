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
  DatePickerRangeInput,
  DatePickerRangePanel,
  DatePickerTrigger,
  type RangeDatePickerState,
  useDatePickerContext,
  useLocalization,
} from "@salt-ds/date-components";
import { forwardRef, type ReactElement, useState } from "react";
// Copy the shortcuts from https://github.com/jpmorganchase/salt-ds/blob/main/site/src/examples/date-picker/YearShortcuts.tsx
import { YearShortcuts } from "./YearShortcuts";

const CustomDatePickerRangePanel = forwardRef<
  HTMLDivElement,
  { helperText: string }
>(function CustomDatePickerRangePanel({ helperText }, ref) {
  const picker = useDatePickerContext({
    selectionVariant: "range",
  }) as RangeDatePickerState;
  const { dateAdapter } = useLocalization();
  // Both endpoints of the range must be selectable, including a default start.
  const startDate =
    picker.state.selectedDate?.startDate ??
    dateAdapter.today(picker.state.timezone);

  return (
    <StackLayout separators gap={0} ref={ref}>
      <FlexItem style={{ padding: "var(--salt-spacing-100)" }}>
        <FormFieldHelperText>{helperText}</FormFieldHelperText>
      </FlexItem>
      <FlexLayout gap={0}>
        <YearShortcuts
          label="Range length"
          picker={picker}
          startDate={startDate}
          onSelect={(event, endDate) =>
            picker.helpers.select(event, { startDate, endDate })
          }
        />
        <Divider orientation="vertical" />
        <DatePickerRangePanel />
      </FlexLayout>
    </StackLayout>
  );
});

export const RangeWithCustomPanel = (): ReactElement => {
  const [error, setError] = useState<string>();
  const helperText = error
    ? `${error} Use DD MMM YYYY.`
    : "Enter both dates in DD MMM YYYY format.";

  return (
    <FormField
      style={{ width: "256px" }}
      validationStatus={error ? "error" : undefined}
    >
      <FormFieldLabel>Select a date range</FormFieldLabel>
      <DatePicker
        selectionVariant="range"
        onSelectionChange={(_event, _dates, details) => {
          const { startDate, endDate } = details ?? {};
          if (startDate?.value && startDate.errors?.length) {
            setError(`Check the start date (${startDate.errors[0].message}).`);
          } else if (endDate?.value && endDate.errors?.length) {
            setError(`Check the end date (${endDate.errors[0].message}).`);
          } else {
            setError(undefined);
          }
        }}
      >
        <DatePickerTrigger>
          <DatePickerRangeInput />
        </DatePickerTrigger>
        <DatePickerOverlay>
          <CustomDatePickerRangePanel helperText={helperText} />
        </DatePickerOverlay>
        <DatePickerHelperText>{helperText}</DatePickerHelperText>
      </DatePicker>
    </FormField>
  );
};
