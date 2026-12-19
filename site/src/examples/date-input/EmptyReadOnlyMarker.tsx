import { FormField, FormFieldLabel } from "@salt-ds/core";
import { DateInputSingle } from "@salt-ds/date-components";
import type { ReactElement } from "react";

export const EmptyReadOnlyMarker = (): ReactElement => (
  <FormField style={{ width: "250px", maxWidth: "100%" }}>
    <FormFieldLabel>Settlement date</FormFieldLabel>
    <DateInputSingle emptyReadOnlyMarker="-" readOnly />
  </FormField>
);
