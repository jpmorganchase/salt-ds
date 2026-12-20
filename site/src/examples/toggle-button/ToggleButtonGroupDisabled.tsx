import { StackLayout, ToggleButton, ToggleButtonGroup } from "@salt-ds/core";
import type { ReactElement } from "react";

export const ToggleButtonGroupDisabled = (): ReactElement => (
  <StackLayout align="center">
    <ToggleButtonGroup aria-label="Chart type" disabled>
      <ToggleButton value="bar">Bar</ToggleButton>
      <ToggleButton value="line">Line</ToggleButton>
      <ToggleButton value="area">Area</ToggleButton>
    </ToggleButtonGroup>
    <ToggleButtonGroup aria-label="Calendar view" defaultValue="week" disabled>
      <ToggleButton value="day">Day</ToggleButton>
      <ToggleButton value="week">Week</ToggleButton>
      <ToggleButton value="month">Month</ToggleButton>
    </ToggleButtonGroup>
  </StackLayout>
);
