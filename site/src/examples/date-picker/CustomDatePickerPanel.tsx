import {
  Divider,
  FlexItem,
  FlexLayout,
  FormField,
  FormFieldHelperText,
  FormFieldLabel,
  ListBox,
  Option,
  StackLayout,
  useId,
} from "@salt-ds/core";
import type { DateFrameworkType } from "@salt-ds/date-adapters";
import {
  DatePickerRangePanel,
  DatePickerSingleGridPanel,
  type RangeDatePickerState,
  type SingleDatePickerState,
  useDatePickerContext,
  useLocalization,
} from "@salt-ds/date-components";
import { forwardRef } from "react";

interface CustomDatePickerPanelProps {
  helperText?: string;
  selectionVariant: "single" | "range";
}

export const CustomDatePickerPanel = forwardRef<
  HTMLDivElement,
  CustomDatePickerPanelProps
>(function CustomDatePickerPanel({ selectionVariant, helperText }, ref) {
  const { dateAdapter } = useLocalization();
  const picker = useDatePickerContext({ selectionVariant });
  const { minDate, maxDate, timezone } = picker.state;
  const selected =
    selectionVariant === "range"
      ? (picker as RangeDatePickerState).state.selectedDate?.startDate
      : (picker as SingleDatePickerState).state.selectedDate;
  // Only an empty input falls back to today. Keep invalid input visible for correction.
  const startDate = selected ?? dateAdapter.today(timezone);

  const isSelectable = (date: DateFrameworkType) =>
    dateAdapter.isValid(date) &&
    (!minDate || dateAdapter.compare(date, minDate) >= 0) &&
    (!maxDate || dateAdapter.compare(date, maxDate) <= 0) &&
    !picker.helpers.isDayUnselectable?.(date);

  // An empty single picker uses today for the calculation only.
  const validStart =
    (selectionVariant === "single" && selected == null) ||
    isSelectable(startDate);
  const shortcuts = [5, 10, 15, 20].map((years) => {
    const endDate = validStart ? dateAdapter.add(startDate, { years }) : null;
    return {
      label: `${years} years`,
      endDate: endDate && isSelectable(endDate) ? endDate : null,
    };
  });

  const labelId = useId();
  return (
    <StackLayout separators gap={0} ref={ref}>
      {helperText && (
        <FlexItem style={{ padding: "var(--salt-spacing-100)" }}>
          <FormFieldHelperText>{helperText}</FormFieldHelperText>
        </FlexItem>
      )}
      <FlexLayout gap={0}>
        <StackLayout>
          <FormField style={{ marginTop: "var(--salt-spacing-200)" }}>
            <FormFieldLabel
              id={labelId}
              style={{ marginLeft: "var(--salt-spacing-100)" }}
            >
              {selectionVariant === "range" ? "Range length" : "Add years"}
            </FormFieldLabel>
            <ListBox
              aria-labelledby={labelId}
              style={{ width: "10em" }}
              onSelectionChange={(event, [label]) => {
                const endDate = shortcuts.find(
                  (item) => item.label === label,
                )?.endDate;
                if (!endDate) {
                  return;
                }
                if (selectionVariant === "range") {
                  (picker as RangeDatePickerState).helpers.select(event, {
                    startDate,
                    endDate,
                  });
                } else {
                  (picker as SingleDatePickerState).helpers.select(
                    event,
                    endDate,
                  );
                }
              }}
            >
              {shortcuts.map(({ label, endDate }) => (
                <Option key={label} value={label} disabled={!endDate}>
                  {label}
                </Option>
              ))}
            </ListBox>
          </FormField>
        </StackLayout>
        <Divider orientation="vertical" />
        {selectionVariant === "range" ? (
          <DatePickerRangePanel />
        ) : (
          <DatePickerSingleGridPanel />
        )}
      </FlexLayout>
    </StackLayout>
  );
});
