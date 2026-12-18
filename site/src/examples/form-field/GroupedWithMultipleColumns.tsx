import { FormField, FormFieldLabel, Input, StackLayout } from "@salt-ds/core";
import type { ReactElement } from "react";

export const GroupedWithMultipleColumns = (): ReactElement => (
  <StackLayout role="group" aria-label="Mailing address">
    <FormField>
      <FormFieldLabel>Street address</FormFieldLabel>
      <Input defaultValue="12 Lake Street" />
    </FormField>
    <StackLayout direction={{ xs: "column", sm: "row" }}>
      <FormField>
        <FormFieldLabel>City</FormFieldLabel>
        <Input defaultValue="Chicago" />
      </FormField>
      <FormField>
        <FormFieldLabel>State</FormFieldLabel>
        <Input defaultValue="Illinois" />
      </FormField>
      <FormField>
        <FormFieldLabel>ZIP code</FormFieldLabel>
        <Input defaultValue="60601" />
      </FormField>
    </StackLayout>
  </StackLayout>
);
