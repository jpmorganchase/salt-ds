import {
  Divider,
  FlexItem,
  FlexLayout,
  FormFieldHelperText,
  StackLayout,
} from "@salt-ds/core";
import {
  DatePickerSingleGridPanel,
  type SingleDatePickerState,
  useDatePickerContext,
} from "@salt-ds/date-components";
import { forwardRef } from "react";
import { YearShortcuts } from "./YearShortcuts";

export const CustomDatePickerSinglePanel = forwardRef<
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
