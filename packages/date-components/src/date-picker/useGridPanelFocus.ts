import { useIsomorphicLayoutEffect } from "@salt-ds/core";
import type { DateFrameworkType } from "@salt-ds/date-adapters";
import { type SyntheticEvent, useCallback, useRef, useState } from "react";
import { useLocalization } from "../localization-provider";
import type { DatePickerPanelBaseProps } from "./DatePickerSingleGridPanel";

interface GridPanelFocusOptions {
  visibleMonth: DateFrameworkType;
  numberOfVisibleMonths: number;
  onVisibleMonthChange: NonNullable<
    DatePickerPanelBaseProps["onVisibleMonthChange"]
  >;
  onFocusedDateChange?: DatePickerPanelBaseProps["onFocusedDateChange"];
}

export function useGridPanelFocus({
  visibleMonth,
  numberOfVisibleMonths,
  onVisibleMonthChange,
  onFocusedDateChange,
}: GridPanelFocusOptions) {
  const { dateAdapter } = useLocalization();
  const [focusedDate, setFocusedDate] = useState<DateFrameworkType | null>(
    null,
  );
  const previousMonthCount = useRef(numberOfVisibleMonths);

  const showDate = useCallback(
    (event: SyntheticEvent | null, date: DateFrameworkType) => {
      const month = dateAdapter.startOf(date, "month");
      const first = dateAdapter.startOf(visibleMonth, "month");
      const last = dateAdapter.add(first, {
        months: numberOfVisibleMonths - 1,
      });
      if (dateAdapter.compare(month, first) < 0) {
        onVisibleMonthChange(event, month);
      } else if (dateAdapter.compare(month, last) > 0) {
        onVisibleMonthChange(
          event,
          dateAdapter.subtract(month, {
            months: numberOfVisibleMonths - 1,
          }),
        );
      }
    },
    [dateAdapter, numberOfVisibleMonths, visibleMonth, onVisibleMonthChange],
  );

  const handleFocusedDateChange = useCallback(
    (event: SyntheticEvent | null, date: DateFrameworkType | null) => {
      setFocusedDate(date);
      if (date) showDate(event, date);
      onFocusedDateChange?.(event, date);
    },
    [onFocusedDateChange, showDate],
  );

  // A narrower grid can drop the focused month without a new focus event.
  useIsomorphicLayoutEffect(() => {
    if (focusedDate && numberOfVisibleMonths < previousMonthCount.current) {
      showDate(null, focusedDate);
    }
    previousMonthCount.current = numberOfVisibleMonths;
  }, [focusedDate, numberOfVisibleMonths, showDate]);

  return { focusedDate, setFocusedDate, handleFocusedDateChange };
}
