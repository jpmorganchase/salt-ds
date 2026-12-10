import {
  Button,
  GridLayout,
  StackLayout,
  Tooltip,
  VerticalNavigation,
  VerticalNavigationItem,
  VerticalNavigationItemContent,
  VerticalNavigationItemLabel,
  VerticalNavigationItemTrigger,
} from "@salt-ds/core";
import { DoubleChevronLeftIcon, DoubleChevronRightIcon } from "@salt-ds/icons";
import { clsx } from "clsx";
import { useState } from "react";
import { Link, useLocation } from "react-router";
// refer to https://github.com/jpmorganchase/salt-ds/blob/main/site/src/examples/vertical-navigation/CollapsibleNavigation.module.css
import styles from "./CollapsibleNavigation.module.css";
import { flatNavData, type Item } from "./data";
import { MockHistory } from "./MockHistory";

function NavItem({ item, collapsed }: { item: Item; collapsed: boolean }) {
  const location = useLocation();

  return (
    <VerticalNavigationItem active={location.pathname === item.href}>
      <VerticalNavigationItemContent>
        {/* aria-hidden so the tooltip isn't announced as a duplicate of the
            item's accessible name. */}
        <Tooltip
          content={<span aria-hidden>{item.title}</span>}
          disabled={!collapsed}
          placement="right"
        >
          <VerticalNavigationItemTrigger render={<Link to={item.href} />}>
            {item.icon}
            {/* Faded out and clipped by CSS once collapsed, but kept in the
                DOM for the item's accessible name. */}
            <VerticalNavigationItemLabel>
              {item.title}
            </VerticalNavigationItemLabel>
          </VerticalNavigationItemTrigger>
        </Tooltip>
      </VerticalNavigationItemContent>
    </VerticalNavigationItem>
  );
}

function CollapsibleVerticalNavigation({
  appearance,
  label,
}: {
  appearance: "indicator" | "bordered";
  label: string;
}) {
  const [collapsed, setCollapsed] = useState(false);

  // Static so it isn't re-announced on toggle; aria-expanded conveys the state.
  const toggleLabel = "Labels";

  return (
    // The toggle sits inside the navigation landmark.
    <StackLayout as="nav" aria-label={label} align="start" gap={1}>
      <Tooltip
        content={<span aria-hidden>{toggleLabel}</span>}
        placement="right"
      >
        <Button
          appearance="transparent"
          aria-expanded={!collapsed}
          aria-label={toggleLabel}
          onClick={() => setCollapsed(!collapsed)}
        >
          {collapsed ? (
            <DoubleChevronRightIcon aria-hidden />
          ) : (
            <DoubleChevronLeftIcon aria-hidden />
          )}
        </Button>
      </Tooltip>
      {/* Demoted to avoid a nested landmark inside the sidebar nav. */}
      <VerticalNavigation
        role="presentation"
        appearance={appearance}
        className={clsx(styles.nav, { [styles.collapsed]: collapsed })}
      >
        {flatNavData.map((item) => (
          <NavItem key={item.href} item={item} collapsed={collapsed} />
        ))}
      </VerticalNavigation>
    </StackLayout>
  );
}

export const CollapsibleNavigation = () => {
  return (
    <GridLayout columns="repeat(2, 30ch)" gap={6}>
      <MockHistory>
        <CollapsibleVerticalNavigation
          appearance="indicator"
          label="Indicator sidebar with icon-only view"
        />
      </MockHistory>
      <MockHistory>
        <CollapsibleVerticalNavigation
          appearance="bordered"
          label="Bordered sidebar with icon-only view"
        />
      </MockHistory>
    </GridLayout>
  );
};
