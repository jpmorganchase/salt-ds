import { Divider, FormField, FormFieldLabel, StackLayout } from "@salt-ds/core";
import {
  DatePicker,
  DatePickerActions,
  DatePickerHelperText,
  DatePickerOverlay,
  DatePickerSingleGridPanel,
  DatePickerSingleInput,
  DatePickerTrigger,
} from "@salt-ds/date-components";
import { useRef, useState } from "react";

export const SingleWithConfirmation = () => {
  const previousInvalid = useRef(false);
  const applyButtonRef = useRef<HTMLButtonElement>(null);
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
        enableApply
        onOpenChange={(open) => {
          if (open) previousInvalid.current = invalid;
        }}
        onCancel={() => setInvalid(previousInvalid.current)}
        onSelectionChange={(_event, date, details) => {
          setInvalid(Boolean(details?.value && details.errors?.length));
          if (date && !details?.errors?.length) {
            applyButtonRef.current?.focus();
          }
        }}
      >
        <DatePickerTrigger>
          <DatePickerSingleInput />
        </DatePickerTrigger>
        <DatePickerOverlay>
          <StackLayout gap={0}>
            <DatePickerSingleGridPanel helperText={helperText} />
            <Divider variant="tertiary" />
            <DatePickerActions
              selectionVariant="single"
              applyButtonRef={applyButtonRef}
              ApplyButtonProps={{ disabled: invalid }}
            />
          </StackLayout>
        </DatePickerOverlay>
        <DatePickerHelperText>{helperText}</DatePickerHelperText>
      </DatePicker>
    </FormField>
  );
};
