import {
  Checkbox,
  FormField,
  FormFieldLabel,
  Input,
  StackLayout,
  useId,
} from "@salt-ds/core";
import { type ReactElement, useState } from "react";

export const MultipleChildren = (): ReactElement => {
  const id = useId();
  const [noLimit, setNoLimit] = useState(false);

  return (
    <StackLayout role="group" aria-label="Order limits">
      <FormField>
        <FormFieldLabel>Order quantity</FormFieldLabel>
        <StackLayout gap={1} direction={{ xs: "column", sm: "row" }}>
          <Input
            aria-labelledby={`${id}-min`}
            startAdornment={<span id={`${id}-min`}>Minimum</span>}
            defaultValue="100"
            inputProps={{ inputMode: "numeric" }}
          />
          <Input
            aria-labelledby={`${id}-max`}
            startAdornment={<span id={`${id}-max`}>Maximum</span>}
            defaultValue="500"
            inputProps={{ inputMode: "numeric" }}
            disabled={noLimit}
          />
        </StackLayout>
      </FormField>
      <Checkbox
        label="No maximum quantity"
        checked={noLimit}
        onChange={(event) => setNoLimit(event.currentTarget.checked)}
      />
    </StackLayout>
  );
};
