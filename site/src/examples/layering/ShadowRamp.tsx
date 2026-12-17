import { GridLayout, StackLayout, Text } from "@salt-ds/core";
import type { ReactElement } from "react";

const shadows = [
  {
    purpose: "Scrollable area",
    level: "lowest",
    shadow: "var(--salt-overlayable-shadow-scroll)",
  },
  {
    purpose: "Region",
    level: "lower",
    shadow: "var(--salt-overlayable-shadow-region)",
  },
  {
    purpose: "Hover",
    level: "low",
    shadow: "var(--salt-overlayable-shadow-hover)",
  },
  {
    purpose: "Pop-out",
    level: "mediumLow",
    shadow: "var(--salt-overlayable-shadow-popout)",
  },
  {
    purpose: "Modal",
    level: "medium",
    shadow: "var(--salt-overlayable-shadow-modal)",
  },
];

export const ShadowRamp = (): ReactElement => (
  <GridLayout
    as="ol"
    aria-label="Shadow levels from lowest to medium"
    columns="repeat(auto-fit, minmax(min(100%, 7rem), 1fr))"
    gap="var(--salt-spacing-300)"
    padding="var(--salt-spacing-400)"
    style={{
      background: "var(--salt-container-secondary-background)",
      boxSizing: "border-box",
      width: "100%",
    }}
  >
    {shadows.map(({ purpose, level, shadow }) => (
      <StackLayout
        as="li"
        key={level}
        gap="var(--salt-spacing-50)"
        padding="var(--salt-spacing-300) var(--salt-spacing-100)"
        style={{
          background: "var(--salt-container-primary-background)",
          boxShadow: shadow,
          justifyContent: "center",
          textAlign: "center",
        }}
      >
        <Text fontWeight="bolder">{purpose}</Text>
        <Text color="secondary" styleAs="code">
          {level}
        </Text>
      </StackLayout>
    ))}
  </GridLayout>
);
