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
import { forwardRef, useState } from "react";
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

export const RangeWithCustomPanel = () => {
  const [invalid, setInvalid] = useState({ start: false, end: false });
  const helperText = invalid.start
    ? "Enter a valid start date on or before the end date."
    : invalid.end
      ? "Enter a valid end date, for example 14 Jun 2029."
      : "Enter both dates or choose a range length.";

  return (
    <FormField
      style={{ width: "256px" }}
      validationStatus={invalid.start || invalid.end ? "error" : undefined}
    >
      <FormFieldLabel>Select a date range (DD MMM YYYY)</FormFieldLabel>
      <DatePicker
        selectionVariant="range"
        onSelectionChange={(_event, _dates, details) => {
          const { startDate, endDate } = details ?? {};
          setInvalid({
            start: Boolean(startDate?.value && startDate.errors?.length),
            end: Boolean(endDate?.value && endDate.errors?.length),
          });
        }}
      >
        <DatePickerTrigger>
          <DatePickerRangeInput
            startInputProps={{ "aria-invalid": invalid.start }}
            endInputProps={{ "aria-invalid": invalid.end }}
          />
        </DatePickerTrigger>
        <DatePickerOverlay>
          <CustomDatePickerRangePanel helperText={helperText} />
        </DatePickerOverlay>
        <DatePickerHelperText>{helperText}</DatePickerHelperText>
      </DatePicker>
    </FormField>
  );
};
