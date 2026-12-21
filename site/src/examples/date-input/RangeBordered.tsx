import { FormField, FormFieldLabel } from "@salt-ds/core";
import { DateInputRange } from "@salt-ds/date-components";
import type { ReactElement } from "react";

export const RangeBordered = (): ReactElement => (
  <FormField style={{ width: "320px", maxWidth: "100%" }}>
    <FormFieldLabel>Billing period (DD MMM YYYY)</FormFieldLabel>
    <DateInputRange bordered />
  </FormField>
);
