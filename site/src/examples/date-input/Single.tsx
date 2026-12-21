import { FormField, FormFieldLabel } from "@salt-ds/core";
import { DateInputSingle } from "@salt-ds/date-components";
import type { ReactElement } from "react";

export const Single = (): ReactElement => (
  <FormField style={{ width: "250px", maxWidth: "100%" }}>
    <FormFieldLabel>Trade date (DD MMM YYYY)</FormFieldLabel>
    <DateInputSingle />
  </FormField>
);
