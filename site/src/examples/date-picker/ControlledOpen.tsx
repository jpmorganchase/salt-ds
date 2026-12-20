import { Divider, FormField, FormFieldLabel, StackLayout } from "@salt-ds/core";
import {
  DatePicker,
  DatePickerActions,
  DatePickerOverlay,
  DatePickerSingleGridPanel,
  DatePickerSingleInput,
  DatePickerTrigger,
} from "@salt-ds/date-components";
import { useRef, useState } from "react";

export const ControlledOpen = () => {
  const [open, setOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const focusInput = () => inputRef.current?.focus();

  return (
    <FormField style={{ width: "256px" }}>
      <FormFieldLabel>Settlement date (DD MMM YYYY)</FormFieldLabel>
      <DatePicker
        selectionVariant="single"
        enableApply
        open={open}
        onOpenChange={(nextOpen, reason) => {
          setOpen(nextOpen);
          if (reason === "escape-key") {
            focusInput();
          }
        }}
      >
        <DatePickerTrigger>
          <DatePickerSingleInput inputRef={inputRef} />
        </DatePickerTrigger>
        <DatePickerOverlay>
          <StackLayout gap={0}>
            <DatePickerSingleGridPanel />
            <Divider variant="tertiary" />
            <DatePickerActions
              selectionVariant="single"
              onApply={focusInput}
              onCancel={focusInput}
            />
          </StackLayout>
        </DatePickerOverlay>
      </DatePicker>
    </FormField>
  );
};
