import { FormField, FormFieldLabel } from "@salt-ds/core";
import { DateInputSingle } from "@salt-ds/date-components";
import type { ReactElement } from "react";

export const SingleBordered = (): ReactElement => (
  <FormField style={{ width: "250px", maxWidth: "100%" }}>
    <FormFieldLabel>Settlement date (DD MMM YYYY)</FormFieldLabel>
    <DateInputSingle bordered />
  </FormField>
);
