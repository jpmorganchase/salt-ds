import { ToggleButton, ToggleButtonGroup } from "@salt-ds/core";
import type { ReactElement } from "react";

export const ToggleButtonGroupReadOnly = (): ReactElement => (
  <ToggleButtonGroup aria-label="Calendar view" defaultValue="week" readOnly>
    <ToggleButton value="day">Day</ToggleButton>
    <ToggleButton value="week">Week</ToggleButton>
    <ToggleButton value="month">Month</ToggleButton>
  </ToggleButtonGroup>
);
