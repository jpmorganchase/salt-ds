import {
  Button,
  FormField,
  FormFieldHelperText,
  FormFieldLabel,
  NumberInput,
  StackLayout,
  useAriaAnnouncer,
} from "@salt-ds/core";
import { useEffect, useRef, useState } from "react";

export function QuantityForm() {
  const [quantity, setQuantity] = useState("");
  const [result, setResult] = useState<{ error?: string; saved?: number }>();
  const inputRef = useRef<HTMLInputElement>(null);
  const { announce } = useAriaAnnouncer();

  useEffect(() => {
    if (!result?.error) return;
    if (document.activeElement === inputRef.current) {
      announce(result.error);
    } else {
      inputRef.current?.focus();
    }
  }, [result, announce]);

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        const value = Number(quantity);
        if (!Number.isInteger(value) || value < 1 || value > 100) {
          setResult({ error: "Enter a whole number from 1 to 100." });
          return;
        }
        setResult({ saved: value });
      }}
    >
      <StackLayout align="start">
        <FormField
          necessity="required"
          validationStatus={result?.error ? "error" : undefined}
        >
          <FormFieldLabel>Quantity</FormFieldLabel>
          <NumberInput
            min={1}
            max={100}
            value={quantity}
            inputRef={inputRef}
            onChange={(_event, text) => {
              setQuantity(text);
              setResult(undefined);
            }}
            inputProps={result?.error ? { "aria-invalid": true } : undefined}
          />
          <FormFieldHelperText>
            {result?.error || "Whole numbers from 1 to 100"}
          </FormFieldHelperText>
        </FormField>
        <Button type="submit">Save</Button>
        <div role="status">
          {result?.saved && `Saved quantity: ${result.saved}`}
        </div>
      </StackLayout>
    </form>
  );
}
