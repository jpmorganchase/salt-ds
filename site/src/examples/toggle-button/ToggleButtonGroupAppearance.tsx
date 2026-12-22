import { StackLayout, ToggleButton, ToggleButtonGroup } from "@salt-ds/core";

export const ToggleButtonGroupAppearance = () => (
  <StackLayout align="center">
    <ToggleButtonGroup aria-label="Chart type" defaultValue="bar">
      <ToggleButton value="bar">Bar</ToggleButton>
      <ToggleButton value="line">Line</ToggleButton>
      <ToggleButton value="area">Area</ToggleButton>
    </ToggleButtonGroup>
    <ToggleButtonGroup
      aria-label="Time period"
      defaultValue="week"
      appearance="bordered"
    >
      <ToggleButton value="day">Day</ToggleButton>
      <ToggleButton value="week">Week</ToggleButton>
      <ToggleButton value="month">Month</ToggleButton>
    </ToggleButtonGroup>
  </StackLayout>
);
