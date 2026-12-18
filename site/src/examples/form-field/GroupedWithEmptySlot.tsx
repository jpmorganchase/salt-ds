import { FormField, FormFieldLabel, GridLayout, Input } from "@salt-ds/core";
import type { ReactElement } from "react";

export const GroupedWithEmptySlot = (): ReactElement => (
  <GridLayout
    role="group"
    aria-label="Employee details"
    columns={{ xs: 1, sm: 2 }}
  >
    <FormField>
      <FormFieldLabel>First name</FormFieldLabel>
      <Input defaultValue="Alex" />
    </FormField>
    <FormField>
      <FormFieldLabel>Last name</FormFieldLabel>
      <Input defaultValue="Chen" />
    </FormField>
    <FormField>
      <FormFieldLabel>Employee ID</FormFieldLabel>
      <Input defaultValue="15263" />
    </FormField>
  </GridLayout>
);
