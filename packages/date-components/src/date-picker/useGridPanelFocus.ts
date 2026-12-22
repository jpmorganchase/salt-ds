import { useIsomorphicLayoutEffect, usePrevious } from "@salt-ds/core";
import type { DateFrameworkType } from "@salt-ds/date-adapters";
import { type SyntheticEvent, useCallback, useRef, useState } from "react";
import { useLocalization } from "../localization-provider";
import type { DatePickerPanelBaseProps } from "./DatePickerSingleGridPanel";

interface GridPanelFocusOptions {
  selectionVariant: "single" | "range";
  dateToTrack: DateFrameworkType | null | undefined;
  minDate: DateFrameworkType;
  maxDate: DateFrameworkType;
  focused: boolean;
  getNextFocusedDate: () => DateFrameworkType | null;
  visibleMonth: DateFrameworkType;
  numberOfVisibleMonths: number;
  onVisibleMonthChange: NonNullable<
    DatePickerPanelBaseProps["onVisibleMonthChange"]
  >;
  onFocusedDateChange?: DatePickerPanelBaseProps["onFocusedDateChange"];
}

export function useGridPanelFocus({
  selectionVariant,
  dateToTrack,
  minDate,
  maxDate,
  focused,
  getNextFocusedDate,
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

  const calendarGridFocused = useRef(false);
  // biome-ignore lint/correctness/useExhaustiveDependencies: only run when overlay focus changes
  useIsomorphicLayoutEffect(() => {
    if (focused && !calendarGridFocused.current) {
      setFocusedDate(
        (previous: typeof focusedDate) => previous ?? getNextFocusedDate(),
      );
    }
    calendarGridFocused.current = focused;
  }, [focused]);

  // Resizing can also recreate the selection without changing its day.
  const previousDate = usePrevious(dateToTrack, [dateToTrack]);
  // biome-ignore lint/correctness/useExhaustiveDependencies: only move the grid when the selection changes
  useIsomorphicLayoutEffect(() => {
    if (
      !dateAdapter.isValid(dateToTrack) ||
      (dateAdapter.isValid(previousDate) &&
        dateAdapter.isSame(previousDate, dateToTrack, "day"))
    ) {
      return;
    }

    let targetMonth = dateAdapter.startOf(dateToTrack, "month");
    const minMonth = dateAdapter.startOf(minDate, "month");
    const maxMonth = dateAdapter.startOf(maxDate, "month");
    if (dateAdapter.compare(targetMonth, minMonth) < 0) {
      targetMonth = minMonth;
    } else if (dateAdapter.compare(targetMonth, maxMonth) > 0) {
      targetMonth = maxMonth;
    }

    const lastVisibleMonth = dateAdapter.add(visibleMonth, {
      months: numberOfVisibleMonths - 1,
    });
    if (dateAdapter.compare(targetMonth, visibleMonth) < 0) {
      onVisibleMonthChange(null, targetMonth);
    } else if (dateAdapter.compare(targetMonth, lastVisibleMonth) > 0) {
      // Start a range at the selected month. For a single date, move only
      // far enough to make the selected month the last one in the grid.
      const firstMonth =
        selectionVariant === "range"
          ? targetMonth
          : dateAdapter.subtract(targetMonth, {
              months: numberOfVisibleMonths - 1,
            });
      onVisibleMonthChange(null, firstMonth);
    }
  }, [dateToTrack]);

  return {
    focusedDate: calendarGridFocused.current ? focusedDate : null,
    handleFocusedDateChange,
  };
}
