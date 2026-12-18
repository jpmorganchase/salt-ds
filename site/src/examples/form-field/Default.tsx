import {
  FlowLayout,
  FormField,
  FormFieldHelperText,
  FormFieldLabel,
  Input,
} from "@salt-ds/core";
import type { ReactElement } from "react";

export const Default = (): ReactElement => (
  <FlowLayout style={{ width: "256px" }}>
    <FormField>
      <FormFieldLabel>Full name</FormFieldLabel>
      <Input defaultValue="Alex Chen" />
      <FormFieldHelperText>
        Enter your name as it appears on your ID.
      </FormFieldHelperText>
    </FormField>
  </FlowLayout>
);
