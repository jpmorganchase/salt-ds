import {
  Checkbox,
  FormField,
  FormFieldHelperText,
  FormFieldLabel,
  Input,
  StackLayout,
} from "@salt-ds/core";
import { useState } from "react";

export const Validation = () => {
  const [title, setTitle] = useState("Quarterly expenses by department");
  const [bordered, setBordered] = useState(false);
  const remaining = 30 - title.length;
  const invalid = !title.trim() || remaining < 0;
  const status = invalid ? "error" : remaining < 5 ? "warning" : "success";

  return (
    <StackLayout style={{ width: "100%", maxWidth: 320 }}>
      <FormField necessity="required" validationStatus={status}>
        <FormFieldLabel>Report title</FormFieldLabel>
        <Input
          bordered={bordered}
          value={title}
          onChange={(event) => setTitle(event.currentTarget.value)}
          inputProps={{ "aria-invalid": invalid || undefined }}
        />
        <FormFieldHelperText>
          {invalid
            ? "Enter a title of up to 30 characters."
            : `${remaining} of 30 characters remaining.`}
        </FormFieldHelperText>
      </FormField>
      <Checkbox
        label="Show border"
        checked={bordered}
        onChange={(event) => setBordered(event.currentTarget.checked)}
      />
    </StackLayout>
  );
};
