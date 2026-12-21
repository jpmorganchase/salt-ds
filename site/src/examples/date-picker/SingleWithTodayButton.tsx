import {
  Button,
  Divider,
  FormField,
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
  useLocalization,
} from "@salt-ds/date-components";
import { useState } from "react";

const TodayButton = () => {
  const {
    helpers: { select },
  } = useDatePickerContext({
    selectionVariant: "single",
  }) as SingleDatePickerState;
  const { dateAdapter } = useLocalization();
  const today = dateAdapter.today();

  return (
    <Button
      aria-label={`Select Today, ${dateAdapter.format(today, "dddd DD MMMM YYYY")}`}
      style={{ margin: "var(--salt-spacing-100)" }}
      sentiment="accented"
      appearance="solid"
      onClick={(event) => select(event, today)}
    >
      Select Today
    </Button>
  );
};

export const SingleWithTodayButton = () => {
  const [invalid, setInvalid] = useState(false);
  const helperText = invalid
    ? "Enter a valid date, for example 10 Jun 2024."
    : "For example, 10 Jun 2024.";

  return (
    <FormField
      style={{ width: "256px" }}
      validationStatus={invalid ? "error" : undefined}
    >
      <FormFieldLabel>Select a date (DD MMM YYYY)</FormFieldLabel>
      <DatePicker
        selectionVariant="single"
        onSelectionChange={(_event, _date, details) => {
          setInvalid(Boolean(details?.value && details.errors?.length));
        }}
      >
        <DatePickerTrigger>
          <DatePickerSingleInput />
        </DatePickerTrigger>
        <DatePickerOverlay>
          <StackLayout gap={0}>
            <DatePickerSingleGridPanel helperText={helperText} />
            <Divider variant="tertiary" />
            <TodayButton />
          </StackLayout>
        </DatePickerOverlay>
        <DatePickerHelperText>{helperText}</DatePickerHelperText>
      </DatePicker>
    </FormField>
  );
};
