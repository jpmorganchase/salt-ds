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

function parseQuantity(text: string) {
  if (!text) return null;
  const value = Number(text);
  // Keep a nonzero fraction invalid if conversion rounds it to a whole number.
  if (Number.isInteger(value) && /\.\d*[1-9]/.test(text)) return Number.NaN;
  return value;
}

export function QuantityForm() {
  const [quantity, setQuantity] = useState("");
  const value = parseQuantity(quantity);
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
        if (
          value === null ||
          !Number.isInteger(value) ||
          value < 1 ||
          value > 100
        ) {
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
            parse={parseQuantity}
            format={(text) => (text.includes("e") ? quantity : text)}
            inputRef={inputRef}
            onChange={(event, text) => {
              setQuantity(text);
              if (event?.type !== "blur") setResult(undefined);
            }}
            inputProps={{
              "aria-valuenow":
                value !== null && Number.isFinite(value) ? value : undefined,
              ...(result?.error && { "aria-invalid": true }),
            }}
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
