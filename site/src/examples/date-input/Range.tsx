import { FormField, FormFieldLabel } from "@salt-ds/core";
import { DateInputRange } from "@salt-ds/date-components";
import type { ReactElement } from "react";

export const Range = (): ReactElement => (
  <FormField style={{ width: "320px", maxWidth: "100%" }}>
    <FormFieldLabel>Reporting period (DD MMM YYYY)</FormFieldLabel>
    <DateInputRange />
  </FormField>
);
