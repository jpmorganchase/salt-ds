import {
  Accordion,
  AccordionHeading,
  AccordionPanel,
  AccordionTrigger,
  FlowLayout,
  FormField,
  FormFieldLabel,
  Input,
} from "@salt-ds/core";
import type { ReactElement } from "react";

export const Default = (): ReactElement => (
  <div style={{ width: "80%", height: "100%" }}>
    <Accordion value="accordion-example">
      <AccordionHeading level={3}>
        <AccordionTrigger>Internal form</AccordionTrigger>
      </AccordionHeading>
      <AccordionPanel>
        <FlowLayout>
          Please fill out the following details.
          <FormField labelPlacement="left">
            <FormFieldLabel>Disclosure ID</FormFieldLabel>
            <Input />
          </FormField>
          <FormField labelPlacement="left">
            <FormFieldLabel>Email</FormFieldLabel>
            <Input />
          </FormField>
          <FormField labelPlacement="left">
            <FormFieldLabel>Justification</FormFieldLabel>
            <Input />
          </FormField>
        </FlowLayout>
      </AccordionPanel>
    </Accordion>
  </div>
);
