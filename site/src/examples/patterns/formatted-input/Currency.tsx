import {
  FormField,
  FormFieldHelperText,
  FormFieldLabel,
  Input,
  StackLayout,
  Text,
} from "@salt-ds/core";
import { useFormattedInput } from "./useFormattedInput";

export const Currency = () => {
  const normalizeCurrency = (value: string) => value.replace(/,/g, "");
  const formatCurrency = (cleaned: string) => {
    const parts = cleaned.split(".");
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    return parts.join(".");
  };

  const {
    displayValue,
    inputValue,
    validationStatus,
    validationMessage,
    handleChange,
    handleBlur,
    handleFocus,
  } = useFormattedInput({
    formatValue: formatCurrency,
    normalizedValue: normalizeCurrency,
    validateNormalized: (value) => /^\d+(?:\.\d{1,2})?$/.test(value),
    hasInvalidChars: (value: string) => /[^\d.,]/.test(value),
    invalidCharMessage: "Only numbers, periods, and commas are allowed.",
    invalidCharBlurMessage:
      "Remove invalid characters—Only numbers, periods, and commas are allowed.",
    invalidFormatMessage: "Enter an amount with up to two decimal places.",
  });

  // Only show the last valid amount while it matches the current entry.
  const showSubmission =
    inputValue.length > 0 && normalizeCurrency(displayValue) === inputValue;

  return (
    <StackLayout gap={2} style={{ width: "300px" }}>
      <FormField validationStatus={validationStatus}>
        <FormFieldLabel>Amount</FormFieldLabel>
        <Input
          startAdornment={<Text>$</Text>}
          value={displayValue}
          onChange={handleChange}
          onBlur={handleBlur}
          onFocus={handleFocus}
          placeholder="0.00"
          bordered
          inputProps={{
            "aria-invalid": validationStatus === "error" ? true : undefined,
          }}
        />
        <FormFieldHelperText>
          {validationMessage ||
            "Enter an amount in US dollars with up to two decimal places."}
        </FormFieldHelperText>
      </FormField>
      {showSubmission && (
        <Text color="secondary" styleAs="label">
          Value for submission: <b>{inputValue}</b>
        </Text>
      )}
    </StackLayout>
  );
};
