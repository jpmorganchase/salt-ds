import { StackLayout, Text } from "@salt-ds/core";
import { CompactStep, CompactStepper } from "@salt-ds/lab";
import type { Meta, StoryFn } from "@storybook/react-vite";
import { QAContainer, type QAContainerProps } from "docs/components";
import type { ReactNode } from "react";

export default {
  title: "Lab/Compact Stepper/Compact Stepper QA",
  component: CompactStepper,
  subcomponents: { CompactStep },
} as Meta<typeof CompactStepper>;

function Example({ title, children }: { title: string; children: ReactNode }) {
  return (
    <StackLayout gap={1}>
      <Text styleAs="label" color="secondary">
        {title}
      </Text>
      {children}
    </StackLayout>
  );
}

export const AllStates: StoryFn<QAContainerProps> = (props) => (
  <QAContainer cols={1} itemPadding={12} {...props}>
    <StackLayout gap={2} style={{ width: 400 }}>
      <Example title="No step active">
        <CompactStepper>
          <CompactStep label="Personal details" />
          <CompactStep label="Payment details" />
          <CompactStep label="Review" />
          <CompactStep label="Confirmation" />
        </CompactStepper>
      </Example>
      <Example title="First step active">
        <CompactStepper>
          <CompactStep label="Personal details" stage="active" />
          <CompactStep label="Payment details" />
          <CompactStep label="Review" />
          <CompactStep label="Confirmation" />
        </CompactStepper>
      </Example>
      <Example title="Second step active">
        <CompactStepper>
          <CompactStep label="Personal details" stage="completed" />
          <CompactStep label="Payment details" stage="active" />
          <CompactStep label="Review" />
          <CompactStep label="Confirmation" />
        </CompactStepper>
      </Example>
      <Example title="Third step active">
        <CompactStepper>
          <CompactStep label="Personal details" stage="completed" />
          <CompactStep label="Payment details" stage="completed" />
          <CompactStep label="Review" stage="active" />
          <CompactStep label="Confirmation" />
        </CompactStepper>
      </Example>
      <Example title="Last step active">
        <CompactStepper>
          <CompactStep label="Personal details" stage="completed" />
          <CompactStep label="Payment details" stage="completed" />
          <CompactStep label="Review" stage="completed" />
          <CompactStep label="Confirmation" stage="active" />
        </CompactStepper>
      </Example>
      <Example title="Active step with an error">
        <CompactStepper>
          <CompactStep label="Personal details" stage="completed" />
          <CompactStep label="Payment details" stage="active" status="error" />
          <CompactStep label="Review" />
          <CompactStep label="Confirmation" />
        </CompactStepper>
      </Example>
      <Example title="Active step with a warning">
        <CompactStepper>
          <CompactStep label="Personal details" stage="completed" />
          <CompactStep
            label="Payment details"
            stage="active"
            status="warning"
          />
          <CompactStep label="Review" />
          <CompactStep label="Confirmation" />
        </CompactStepper>
      </Example>
      <Example title="Locked step">
        <CompactStepper>
          <CompactStep label="Personal details" stage="completed" />
          <CompactStep label="Payment details" stage="locked" />
          <CompactStep label="Review" />
          <CompactStep label="Confirmation" />
        </CompactStepper>
      </Example>
      <Example title="Locked step with an error">
        <CompactStepper>
          <CompactStep label="Personal details" stage="completed" />
          <CompactStep label="Payment details" stage="locked" status="error" />
          <CompactStep label="Review" />
          <CompactStep label="Confirmation" />
        </CompactStepper>
      </Example>
      <Example title="Long label wrapping, narrow width (240px)">
        <div style={{ width: 240 }}>
          <CompactStepper>
            <CompactStep label="Personal details" stage="completed" />
            <CompactStep
              label="Confirm the payment details and the billing address for this account"
              stage="active"
              status="error"
            />
            <CompactStep label="Review" />
            <CompactStep label="Confirmation" />
          </CompactStepper>
        </div>
      </Example>
      <Example title="All steps completed">
        <CompactStepper>
          <CompactStep label="Personal details" stage="completed" />
          <CompactStep label="Payment details" stage="completed" />
          <CompactStep label="Review" stage="completed" />
          <CompactStep label="Confirmation" stage="completed" />
        </CompactStepper>
      </Example>
      <Example title="All steps completed, text wrapping, narrow width (120px)">
        <div style={{ width: 120 }}>
          <CompactStepper>
            <CompactStep label="Personal details" stage="completed" />
            <CompactStep label="Confirmation" stage="completed" />
          </CompactStepper>
        </div>
      </Example>
    </StackLayout>
  </QAContainer>
);

AllStates.parameters = {
  chromatic: { disableSnapshot: false },
};
