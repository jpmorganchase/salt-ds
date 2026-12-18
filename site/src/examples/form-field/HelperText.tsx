import {
  FlowLayout,
  FormField,
  FormFieldHelperText,
  FormFieldLabel,
  Input,
} from "@salt-ds/core";
import type { ReactElement } from "react";

export const HelperText = (): ReactElement => (
  <FlowLayout style={{ width: "256px" }}>
    <FormField>
      <FormFieldLabel>Booking reference</FormFieldLabel>
      <Input name="bookingReference" />
      <FormFieldHelperText>
        Enter the six characters from your confirmation email.
      </FormFieldHelperText>
    </FormField>
  </FlowLayout>
);
