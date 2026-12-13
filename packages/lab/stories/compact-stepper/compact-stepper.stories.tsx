import { StackLayout, Text } from "@salt-ds/core";
import { CompactStep, CompactStepper } from "@salt-ds/lab";
import type { Meta, StoryFn } from "@storybook/react-vite";
import type { ReactNode } from "react";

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

export default {
  title: "Lab/Compact Stepper",
  component: CompactStepper,
  subcomponents: { CompactStep },
  args: {
    "aria-label": "Checkout progress",
  },
  decorators: [
    (Story) => (
      <div style={{ width: 640 }}>
        <Story />
      </div>
    ),
  ],
} as Meta<typeof CompactStepper>;

export const Default: StoryFn<typeof CompactStepper> = (args) => (
  <CompactStepper {...args}>
    <CompactStep label="Personal details" stage="completed" />
    <CompactStep label="Payment details" stage="active" />
    <CompactStep label="Review" />
    <CompactStep label="Confirmation" />
  </CompactStepper>
);

export const Progress: StoryFn<typeof CompactStepper> = (args) => (
  <StackLayout gap={3}>
    <Example title="First step active">
      <CompactStepper {...args}>
        <CompactStep label="Personal details" stage="active" />
        <CompactStep label="Payment details" />
        <CompactStep label="Review" />
        <CompactStep label="Confirmation" />
      </CompactStepper>
    </Example>
    <Example title="Second step active">
      <CompactStepper {...args}>
        <CompactStep label="Personal details" stage="completed" />
        <CompactStep label="Payment details" stage="active" />
        <CompactStep label="Review" />
        <CompactStep label="Confirmation" />
      </CompactStepper>
    </Example>
    <Example title="Third step active">
      <CompactStepper {...args}>
        <CompactStep label="Personal details" stage="completed" />
        <CompactStep label="Payment details" stage="completed" />
        <CompactStep label="Review" stage="active" />
        <CompactStep label="Confirmation" />
      </CompactStepper>
    </Example>
    <Example title="Last step active">
      <CompactStepper {...args}>
        <CompactStep label="Personal details" stage="completed" />
        <CompactStep label="Payment details" stage="completed" />
        <CompactStep label="Review" stage="completed" />
        <CompactStep label="Confirmation" stage="active" />
      </CompactStepper>
    </Example>
  </StackLayout>
);

export const StageStatus: StoryFn<typeof CompactStepper> = (args) => (
  <StackLayout gap={3}>
    <Example title="Active step with an error">
      <CompactStepper {...args}>
        <CompactStep label="Personal details" stage="completed" />
        <CompactStep label="Payment details" stage="active" status="error" />
        <CompactStep label="Review" />
        <CompactStep label="Confirmation" />
      </CompactStepper>
    </Example>
    <Example title="Active step with a warning">
      <CompactStepper {...args}>
        <CompactStep label="Personal details" stage="completed" />
        <CompactStep label="Payment details" stage="active" status="warning" />
        <CompactStep label="Review" />
        <CompactStep label="Confirmation" />
      </CompactStepper>
    </Example>
    <Example title="Locked step">
      <CompactStepper {...args}>
        <CompactStep label="Personal details" stage="completed" />
        <CompactStep label="Payment details" stage="locked" />
        <CompactStep label="Review" />
        <CompactStep label="Confirmation" />
      </CompactStepper>
    </Example>
    <Example title="Locked step with an error">
      <CompactStepper {...args}>
        <CompactStep label="Personal details" stage="completed" />
        <CompactStep label="Payment details" stage="locked" status="error" />
        <CompactStep label="Review" />
        <CompactStep label="Confirmation" />
      </CompactStepper>
    </Example>
  </StackLayout>
);

export const Completed: StoryFn<typeof CompactStepper> = (args) => (
  <StackLayout gap={3}>
    <Example title="All steps completed">
      <CompactStepper {...args}>
        <CompactStep label="Personal details" stage="completed" />
        <CompactStep label="Payment details" stage="completed" />
        <CompactStep label="Review" stage="completed" />
        <CompactStep label="Confirmation" stage="completed" />
      </CompactStepper>
    </Example>
    <Example title="All steps completed, one with a warning">
      <CompactStepper {...args}>
        <CompactStep label="Personal details" stage="completed" />
        <CompactStep
          label="Payment details"
          stage="completed"
          status="warning"
        />
        <CompactStep label="Review" stage="completed" />
        <CompactStep label="Confirmation" stage="completed" />
      </CompactStepper>
    </Example>
    <Example title="All steps completed, custom label">
      <CompactStepper {...args} completedLabel="Order placed">
        <CompactStep label="Personal details" stage="completed" />
        <CompactStep label="Payment details" stage="completed" />
        <CompactStep label="Review" stage="completed" />
        <CompactStep label="Confirmation" stage="completed" />
      </CompactStepper>
    </Example>
  </StackLayout>
);

export const LongText: StoryFn<typeof CompactStepper> = (args) => (
  <div style={{ width: 320 }}>
    <CompactStepper {...args}>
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
);
