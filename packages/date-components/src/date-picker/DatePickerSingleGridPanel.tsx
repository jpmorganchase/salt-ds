import {
  FlexItem,
  FlexLayout,
  FormFieldContext,
  type FormFieldContextValue,
  FormFieldHelperText,
  makePrefixer,
  type ResponsiveProp,
  resolveResponsiveValue,
  StackLayout,
  useBreakpoint,
  useControlled,
  useIsomorphicLayoutEffect,
} from "@salt-ds/core";
import type { DateFrameworkType } from "@salt-ds/date-adapters";
import { useComponentCssInjection } from "@salt-ds/styles";
import { useWindow } from "@salt-ds/window";
import { clsx } from "clsx";
import {
  type ComponentPropsWithoutRef,
  forwardRef,
  type SyntheticEvent,
  useCallback,
  useRef,
  useState,
} from "react";
import {
  Calendar,
  CalendarGrid,
  type CalendarGridProps,
  CalendarNavigation,
  type CalendarNavigationProps as CalendarNavigationPropsType,
  type CalendarSingleProps,
  type DateRangeSelection,
  type SingleDateSelection,
} from "../calendar";
import { createSingleNavigationAnnouncement } from "../calendar/internal/createAnnouncement";
import { generateDatesForMonth } from "../calendar/internal/utils";
import { useLocalization } from "../localization-provider";
import {
  type SingleDatePickerState,
  useDatePickerContext,
} from "./DatePickerContext";
import { useDatePickerOverlay } from "./DatePickerOverlayProvider";
import datePickerPanelCss from "./DatePickerPanel.css";

/**
 * Base props for the DatePickerPanel grid components.
 */
export interface DatePickerPanelBaseProps
  extends ComponentPropsWithoutRef<"div"> {
  /**
   * Helper text to be displayed below the date picker.
   */
  helperText?: string;
  /**
   * The visible month for the first visible calendar.
   */
  visibleMonth?: DateFrameworkType;
  /**
   * Number of columns.
   */
  columns?: ResponsiveProp<number | string>;
  /**
   * Number of visible months, maximum 12.
   * In `DatePickerRangeGridPanel`, it defaults to `2`.
   * @default 1
   */
  numberOfVisibleMonths?: ResponsiveProp<
    1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12
  >;
  /**
   * The default visible month.
   */
  defaultVisibleMonth?: DateFrameworkType;
  /**
   * Callback fired when the visible month changes.
   * @param event - The synthetic event or null if triggered by code.
   * @param visibleMonth - The new visible month.
   */
  onVisibleMonthChange?: (
    event: SyntheticEvent | null,
    visibleMonth: DateFrameworkType,
  ) => void;
  /**
   * Callback fired when the focused date changes.
   * @param event - The synthetic event or null if triggered by code.
   * @param focusedDate - The new focused date.
   */
  onFocusedDateChange?: (
    event: SyntheticEvent | null,
    focusedDate?: DateFrameworkType | null,
  ) => void;
  /**
   * Callback fired when the hovered date changes.
   * @param event - The synthetic event.
   * @param hoveredDate - The new hovered date.
   */
  onHoveredDateChange?: (
    event: SyntheticEvent,
    hoveredDate?: DateFrameworkType | null,
  ) => void;
  /**
   * Props applied to the `CalendarNavigation` component.
   */
  CalendarNavigationProps?: Partial<CalendarNavigationPropsType>;
  /**
   * Props applied to the `CalendarGrid` component.
   */
  CalendarGridProps?: Partial<CalendarGridProps>;
}

const withBaseName = makePrefixer("saltDatePickerPanel");

export type DatePickerSingleGridPanelProps = DatePickerPanelBaseProps & {
  /**
   * Callback fired when the user selects a date in the panel.
   */
  onSelectionChange?: (
    event: SyntheticEvent,
    selectedDate?: DateFrameworkType | null,
  ) => void;
  /**
   * Props applied to the `Calendar` component.
   */
  CalendarProps?: Partial<
    Omit<
      CalendarSingleProps,
      | "children"
      | "createAnnouncement"
      | "selectionVariant"
      | "selectedDate"
      | "defaultSelectedDate"
      | "defaultVisibleMonth"
      | "focusedDate"
      | "visibleMonth"
      | "onFocusedDateChange"
      | "onHoveredDateChange"
      | "onSelectionChange"
      | "onVisibleMonthChange"
    >
  >;
};

export const DatePickerSingleGridPanel = forwardRef(
  function DatePickerSingleGridPanel(
    props: DatePickerSingleGridPanelProps,
    ref: React.Ref<HTMLDivElement>,
  ) {
    const { dateAdapter } = useLocalization();

    const {
      CalendarProps,
      CalendarNavigationProps,
      CalendarGridProps,
      className,
      defaultVisibleMonth,
      visibleMonth: visibleMonthProp,
      onVisibleMonthChange,
      helperText,
      onFocusedDateChange,
      onHoveredDateChange,
      onSelectionChange,
      numberOfVisibleMonths = 1,
      columns = numberOfVisibleMonths,
      ...rest
    } = props;

    const targetWindow = useWindow();
    useComponentCssInjection({
      testId: "salt-date-picker-single-grid-panel",
      css: datePickerPanelCss,
      window: targetWindow,
    });

    const stateAndHelpers = useDatePickerContext({
      selectionVariant: "single",
    }) as SingleDatePickerState;

    const {
      state: {
        timezone,
        selectedDate = null,
        minDate = dateAdapter.startOf(dateAdapter.today(timezone), "month"),
        maxDate = dateAdapter.add(minDate, { months: 1 }),
      },
      helpers: { select, isDayHighlighted, isDayUnselectable },
    } = stateAndHelpers;

    const { matchedBreakpoints } = useBreakpoint();

    const responsiveColumns =
      resolveResponsiveValue(columns, matchedBreakpoints) ?? 1;
    const responsiveNumberOfVisibleMonths =
      resolveResponsiveValue(numberOfVisibleMonths, matchedBreakpoints) ?? 1;

    const {
      state: { focused, initialFocusRef },
    } = useDatePickerOverlay();

    const [hoveredDate, setHoveredDate] = useState<DateFrameworkType | null>(
      null,
    );

    const [uncontrolledDefaultVisibleMonth] = useState(() => {
      if (defaultVisibleMonth) {
        return defaultVisibleMonth;
      }
      // Determine the initial visible month from selectedDate, today, or minDate
      let targetMonth: DateFrameworkType;
      if (dateAdapter.isValid(selectedDate)) {
        targetMonth = dateAdapter.startOf(selectedDate, "month");
      } else {
        // When no date is set, prefer today if it falls within the min/max range,
        // otherwise default to minDate's month
        const today = dateAdapter.today(timezone);
        const isTodayInRange =
          dateAdapter.compare(today, minDate) >= 0 &&
          dateAdapter.compare(today, maxDate) <= 0;
        targetMonth = isTodayInRange
          ? dateAdapter.startOf(today, "month")
          : dateAdapter.startOf(minDate, "month");
      }
      // Clamp to min/max range
      const startOfMinMonth = dateAdapter.startOf(minDate, "month");
      const startOfMaxMonth = dateAdapter.startOf(maxDate, "month");
      if (dateAdapter.compare(targetMonth, startOfMinMonth) < 0) {
        return startOfMinMonth;
      }
      if (dateAdapter.compare(targetMonth, startOfMaxMonth) > 0) {
        return startOfMaxMonth;
      }
      return targetMonth;
    });
    const [visibleMonth, setVisibleMonth] = useControlled({
      controlled: visibleMonthProp,
      default: uncontrolledDefaultVisibleMonth,
      name: "DatePickerSingleGridPanel",
      state: "visibleMonth",
    });

    const [focusedDate, setFocusedDate] = useState<DateFrameworkType | null>(
      null,
    );
    const calendarGridFocused = useRef(false);

    const handleSelectionChange = useCallback(
      (
        event: SyntheticEvent,
        newDate: SingleDateSelection | DateRangeSelection | null,
      ) => {
        const singleDate = newDate as DateFrameworkType | null;
        select(event, singleDate);
        onSelectionChange?.(event, singleDate);
      },
      [onSelectionChange, select],
    );

    const handleHoveredDateChange = useCallback(
      (event: SyntheticEvent, newHoveredDate: DateFrameworkType | null) => {
        setHoveredDate(newHoveredDate);
        onHoveredDateChange?.(event, newHoveredDate);
      },
      [onHoveredDateChange],
    );

    const handleVisibleMonthChange = useCallback(
      (event: SyntheticEvent | null, newVisibleMonth: DateFrameworkType) => {
        setVisibleMonth(newVisibleMonth);
        onVisibleMonthChange?.(event, newVisibleMonth as DateFrameworkType);
      },
      [onVisibleMonthChange],
    );

    const handleFocusedDateChange = useCallback(
      (
        event: SyntheticEvent | null,
        newFocusedDate: DateFrameworkType | null,
      ) => {
        setFocusedDate(newFocusedDate);
        if (!newFocusedDate) {
          onFocusedDateChange?.(event, newFocusedDate);
          return;
        }

        const startOfFocusedMonth = dateAdapter.startOf(
          newFocusedDate,
          "month",
        );
        const lastVisibleMonth = dateAdapter.add(visibleMonth, {
          months: responsiveNumberOfVisibleMonths - 1,
        });

        const isBeforeVisibleMonth =
          dateAdapter.compare(startOfFocusedMonth, visibleMonth) < 0;
        const isAfterLastVisibleMonth =
          dateAdapter.compare(startOfFocusedMonth, lastVisibleMonth) > 0;

        if (isBeforeVisibleMonth) {
          handleVisibleMonthChange(event, startOfFocusedMonth);
        } else if (isAfterLastVisibleMonth) {
          const newLastVisibleMonth = dateAdapter.subtract(
            startOfFocusedMonth,
            {
              months: responsiveNumberOfVisibleMonths - 1,
            },
          );
          handleVisibleMonthChange(event, newLastVisibleMonth);
        }
        onFocusedDateChange?.(event, newFocusedDate as DateFrameworkType);
      },
      [
        dateAdapter,
        handleVisibleMonthChange,
        onFocusedDateChange,
        responsiveNumberOfVisibleMonths,
        visibleMonth,
      ],
    );

    const getNextFocusedDate = useCallback(() => {
      const isOutsideAllowedDates = (date: DateFrameworkType) => {
        return (
          dateAdapter.compare(date, minDate) < 0 ||
          dateAdapter.compare(date, maxDate) > 0
        );
      };
      const isDaySelectable = (date: DateFrameworkType) =>
        !(date && (isDayUnselectable?.(date) || isOutsideAllowedDates(date)));

      const startVisibleMonth = dateAdapter.startOf(visibleMonth, "month");
      const endVisibleMonth = dateAdapter.add(visibleMonth, {
        months: responsiveNumberOfVisibleMonths - 1,
      });
      const selectedDateStartOfMonth = selectedDate
        ? dateAdapter.startOf(selectedDate, "month")
        : null;

      const getVisibleSelectedDate = () => {
        if (
          selectedDateStartOfMonth &&
          dateAdapter.compare(selectedDateStartOfMonth, startVisibleMonth) >=
            0 &&
          dateAdapter.compare(selectedDateStartOfMonth, endVisibleMonth) <= 0
        ) {
          return selectedDate;
        }
        return null;
      };

      const focusSelectedDate = getVisibleSelectedDate();
      if (focusSelectedDate && isDaySelectable(focusSelectedDate)) {
        return focusSelectedDate;
      }

      // Today
      const today = dateAdapter.today(timezone);
      const todayStartOfMonth = dateAdapter.startOf(today, "month");
      if (
        dateAdapter.compare(todayStartOfMonth, startVisibleMonth) >= 0 &&
        dateAdapter.compare(todayStartOfMonth, endVisibleMonth) <= 0 &&
        isDaySelectable(today)
      ) {
        return today;
      }

      // First selectable date across visible months
      const getFirstSelectableDate = (
        startMonth: DateFrameworkType,
        numberOfMonths: number,
      ) => {
        for (let i = 0; i < numberOfMonths; i++) {
          const currentMonth = dateAdapter.add(startMonth, { months: i });
          const firstSelectableDate = generateDatesForMonth(
            dateAdapter,
            currentMonth,
          ).find((visibleDay) => isDaySelectable(visibleDay));

          if (firstSelectableDate) {
            return firstSelectableDate;
          }
        }

        return null;
      };

      return getFirstSelectableDate(
        startVisibleMonth,
        responsiveNumberOfVisibleMonths,
      );
    }, [
      dateAdapter,
      isDayUnselectable,
      minDate,
      maxDate,
      responsiveNumberOfVisibleMonths,
      selectedDate,
      visibleMonth,
      timezone,
    ]);

    // biome-ignore lint/correctness/useExhaustiveDependencies: only run when overlay focus changes
    useIsomorphicLayoutEffect(() => {
      // Called when the overlay opens or the focus shifts between trigger and overlay
      if (focused && !calendarGridFocused.current) {
        setFocusedDate((prevFocusedDate: DateFrameworkType | null) => {
          if (!prevFocusedDate) {
            return getNextFocusedDate();
          }
          return prevFocusedDate;
        });
      }
      calendarGridFocused.current = focused;
    }, [focused]);

    // Adjust visibleMonth when selectedDate changes (e.g. user types in the input)
    // Clamps to min/max so the calendar always shows a valid month.
    // Uses handleVisibleMonthChange so onVisibleMonthChange fires for userland.
    // biome-ignore lint/correctness/useExhaustiveDependencies: only respond to selectedDate changes
    useIsomorphicLayoutEffect(() => {
      if (!selectedDate || !dateAdapter.isValid(selectedDate)) {
        return;
      }
      let targetMonth = dateAdapter.startOf(selectedDate, "month");

      // Clamp to min/max date range
      const startOfMinMonth = dateAdapter.startOf(minDate, "month");
      const startOfMaxMonth = dateAdapter.startOf(maxDate, "month");
      if (dateAdapter.compare(targetMonth, startOfMinMonth) < 0) {
        targetMonth = startOfMinMonth;
      } else if (dateAdapter.compare(targetMonth, startOfMaxMonth) > 0) {
        targetMonth = startOfMaxMonth;
      }

      const lastVisibleMonth = dateAdapter.add(visibleMonth, {
        months: responsiveNumberOfVisibleMonths - 1,
      });

      const isBeforeVisibleMonth =
        dateAdapter.compare(targetMonth, visibleMonth) < 0;
      const isAfterLastVisibleMonth =
        dateAdapter.compare(targetMonth, lastVisibleMonth) > 0;

      if (isBeforeVisibleMonth) {
        handleVisibleMonthChange(null, targetMonth);
      } else if (isAfterLastVisibleMonth) {
        const newVisibleMonth = dateAdapter.subtract(targetMonth, {
          months: responsiveNumberOfVisibleMonths - 1,
        });
        handleVisibleMonthChange(null, newVisibleMonth);
      }
    }, [selectedDate]);

    const calendarProps = {
      visibleMonth,
      focusedDateRef: initialFocusRef,
      focusedDate: calendarGridFocused?.current ? focusedDate : null,
      hoveredDate,
      isDayHighlighted,
      isDayUnselectable,
      hideOutOfRangeDates: true,
      selectedDate,
      minDate,
      maxDate,
      numberOfVisibleMonths: responsiveNumberOfVisibleMonths,
      onFocusedDateChange: handleFocusedDateChange,
      onHoveredDateChange: handleHoveredDateChange,
      onSelectionChange: handleSelectionChange,
      onVisibleMonthChange: handleVisibleMonthChange,
      timezone,
      ...CalendarProps,
      createAnnouncement: createSingleNavigationAnnouncement,
    };

    return (
      <StackLayout
        separators
        gap={0}
        className={clsx(className, withBaseName("container"))}
        ref={ref}
        {...rest}
      >
        {helperText && (
          <FlexItem className={withBaseName("header")}>
            <FormFieldHelperText>{helperText}</FormFieldHelperText>
          </FlexItem>
        )}
        <FlexLayout gap={0}>
          <FormFieldContext.Provider value={{} as FormFieldContextValue}>
            <Calendar
              selectionVariant={"single"}
              {...(calendarProps as Omit<
                CalendarSingleProps,
                "selectionVariant"
              >)}
            >
              <CalendarNavigation
                {...(CalendarNavigationProps as CalendarNavigationPropsType)}
              />
              <CalendarGrid
                columns={responsiveColumns}
                {...CalendarGridProps}
              />
            </Calendar>
          </FormFieldContext.Provider>
        </FlexLayout>
      </StackLayout>
    );
  },
);
