import {
  FormField,
  FormFieldLabel,
  ListBox,
  Option,
  StackLayout,
  useId,
} from "@salt-ds/core";
import type { DateFrameworkType } from "@salt-ds/date-adapters";
import {
  type DatePickerState,
  useLocalization,
} from "@salt-ds/date-components";
import type { SyntheticEvent } from "react";

interface YearShortcutsProps {
  label: string;
  picker: DatePickerState;
  startDate: DateFrameworkType | null;
  onSelect: (event: SyntheticEvent, date: DateFrameworkType) => void;
}

export function YearShortcuts({
  label,
  picker,
  startDate,
  onSelect,
}: YearShortcutsProps) {
  const labelId = useId();
  const { dateAdapter } = useLocalization();
  const { minDate, maxDate, timezone } = picker.state;

  const isSelectable = (date: DateFrameworkType) =>
    dateAdapter.isValid(date) &&
    (!minDate || dateAdapter.compare(date, minDate) >= 0) &&
    (!maxDate || dateAdapter.compare(date, maxDate) <= 0) &&
    !picker.helpers.isDayUnselectable?.(date);

  // Without a start date, today is only a reference for the calculation.
  const baseDate = startDate ?? dateAdapter.today(timezone);
  const validStart = startDate == null || isSelectable(startDate);
  const shortcuts = [5, 10, 15, 20].map((years) => {
    const date = validStart ? dateAdapter.add(baseDate, { years }) : null;
    return {
      label: `${years} years`,
      date: date && isSelectable(date) ? date : null,
    };
  });

  return (
    <StackLayout>
      <FormField style={{ marginTop: "var(--salt-spacing-200)" }}>
        <FormFieldLabel
          id={labelId}
          style={{ marginLeft: "var(--salt-spacing-100)" }}
        >
          {label}
        </FormFieldLabel>
        <ListBox
          aria-labelledby={labelId}
          style={{ width: "10em" }}
          onSelectionChange={(event, [value]) => {
            const date = shortcuts.find((item) => item.label === value)?.date;
            if (date) {
              onSelect(event, date);
            }
          }}
        >
          {shortcuts.map(({ label, date }) => (
            <Option key={label} value={label} disabled={!date}>
              {label}
            </Option>
          ))}
        </ListBox>
      </FormField>
    </StackLayout>
  );
}
