import { StackLayout, ToggleButton, ToggleButtonGroup } from "@salt-ds/core";

export const ToggleButtonGroupSentiment = () => (
  <StackLayout align="center">
    <ToggleButtonGroup
      aria-label="Filter by assignment"
      defaultValue="all"
      sentiment="accented"
    >
      <ToggleButton value="all">All tasks</ToggleButton>
      <ToggleButton value="mine">My tasks</ToggleButton>
    </ToggleButtonGroup>
    <ToggleButtonGroup
      aria-label="Filter by task status"
      defaultValue="on-track"
    >
      <ToggleButton value="on-track" sentiment="positive">
        On track
      </ToggleButton>
      <ToggleButton value="at-risk" sentiment="caution">
        At risk
      </ToggleButton>
      <ToggleButton value="overdue" sentiment="negative">
        Overdue
      </ToggleButton>
    </ToggleButtonGroup>
  </StackLayout>
);
