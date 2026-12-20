import type { InputHTMLAttributes } from "react";

export function isEmptyReadOnlyValue(
  value: InputHTMLAttributes<HTMLInputElement>["value"],
) {
  return (
    value == null ||
    value === "" ||
    (Array.isArray(value) && value.length === 0)
  );
}
