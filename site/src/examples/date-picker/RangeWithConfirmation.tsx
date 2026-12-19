import { Divider, FormField, FormFieldLabel, StackLayout } from "@salt-ds/core";
import {
  DatePicker,
  DatePickerActions,
  DatePickerHelperText,
  DatePickerOverlay,
  DatePickerRangeInput,
  DatePickerRangePanel,
  DatePickerTrigger,
} from "@salt-ds/date-components";
import { useRef, useState } from "react";

export const RangeWithConfirmation = () => {
  const inputRef = useRef<HTMLInputElement>(null);
  const focusInput = () => inputRef.current?.focus();
  const [status, setStatus] = useState({
    startError: false,
    endError: false,
    complete: false,
  });
  const previousStatus = useRef(status);
  const { startError, endError, complete } = status;
  const helperText = startError
    ? "Enter a valid start date on or before the end date."
    : endError
      ? "Enter a valid end date."
      : "Select both dates, then choose Apply to confirm the range.";

  return (
    <FormField
      style={{ width: 256 }}
      validationStatus={startError || endError ? "error" : undefined}
    >
      <FormFieldLabel>Reporting period (DD MMM YYYY)</FormFieldLabel>
      <DatePicker
        selectionVariant="range"
        enableApply
        onOpenChange={(open, reason) => {
          if (open) previousStatus.current = status;
          if (reason === "escape-key") focusInput();
        }}
        onCancel={() => setStatus(previousStatus.current)}
        onSelectionChange={(_event, range, details) => {
          const { startDate, endDate } = details ?? {};
          setStatus({
            startError: Boolean(startDate?.value && startDate.errors?.length),
            endError: Boolean(endDate?.value && endDate.errors?.length),
            complete: Boolean(range?.startDate && range.endDate),
          });
        }}
      >
        <DatePickerTrigger>
          <DatePickerRangeInput
            startInputRef={inputRef}
            startInputProps={{ "aria-invalid": startError }}
            endInputProps={{ "aria-invalid": endError }}
          />
        </DatePickerTrigger>
        <DatePickerOverlay>
          <StackLayout gap={0}>
            <DatePickerRangePanel helperText={helperText} />
            <Divider variant="tertiary" />
            <DatePickerActions
              selectionVariant="range"
              onApply={focusInput}
              onCancel={focusInput}
              ApplyButtonProps={{
                disabled: !complete || startError || endError,
              }}
            />
          </StackLayout>
        </DatePickerOverlay>
        <DatePickerHelperText>{helperText}</DatePickerHelperText>
      </DatePicker>
    </FormField>
  );
};
