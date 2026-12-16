import {
  Divider,
  FlexItem,
  FlexLayout,
  FormFieldHelperText,
  StackLayout,
} from "@salt-ds/core";
import {
  DatePickerRangePanel,
  type RangeDatePickerState,
  useDatePickerContext,
  useLocalization,
} from "@salt-ds/date-components";
import { forwardRef } from "react";
import { YearShortcuts } from "./YearShortcuts";

export const CustomDatePickerRangePanel = forwardRef<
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
