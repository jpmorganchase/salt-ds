import {
  GridLayout,
  H3,
  SkipLink,
  StackLayout,
  Text,
  useId,
  VerticalNavigation,
  VerticalNavigationItem,
  VerticalNavigationItemContent,
  VerticalNavigationItemLabel,
  VerticalNavigationItemTrigger,
} from "@salt-ds/core";
import { Link, useLocation } from "react-router";
import { flatNavData } from "./data";
import { MockHistory } from "./MockHistory";

function PageWithNavigation() {
  const headerId = useId();
  const { pathname } = useLocation();
  const current = flatNavData.find((item) => item.href === pathname);

  return (
    <StackLayout style={{ position: "relative", width: "100%" }}>
      <Text>
        Press Tab to reveal the skip link, then Enter to skip the navigation.
      </Text>
      {headerId && (
        <SkipLink targetId={headerId}>Skip to main content</SkipLink>
      )}
      <GridLayout columns={{ xs: 1, sm: "auto 1fr" }} gap={2}>
        <VerticalNavigation aria-label="Sections" appearance="bordered">
          {flatNavData.map((item) => (
            <VerticalNavigationItem key={item.href} active={item === current}>
              <VerticalNavigationItemContent>
                <VerticalNavigationItemTrigger render={<Link to={item.href} />}>
                  <VerticalNavigationItemLabel>
                    {item.title}
                  </VerticalNavigationItemLabel>
                </VerticalNavigationItemTrigger>
              </VerticalNavigationItemContent>
            </VerticalNavigationItem>
          ))}
        </VerticalNavigation>
        <StackLayout gap={1}>
          <H3 id={headerId} style={{ margin: 0 }}>
            {current?.title}
          </H3>
          <Text>
            The skip link moves focus to the heading of the current section.
          </Text>
        </StackLayout>
      </GridLayout>
    </StackLayout>
  );
}

export const WithSkipLink = () => (
  <MockHistory>
    <PageWithNavigation />
  </MockHistory>
);
