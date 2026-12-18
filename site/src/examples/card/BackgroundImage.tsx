import { Card, CardContent, H3, Link, StackLayout, Text } from "@salt-ds/core";
import type { CSSProperties, ReactElement } from "react";

export const BackgroundImage = (): ReactElement => {
  return (
    <Card
      style={
        {
          backgroundImage: 'url("/img/examples/backgroundImg.png")',
          backgroundSize: "cover",
          // Keep text and visited links legible over the dark image in both modes.
          color: "var(--salt-content-bold-foreground)",
          "--saltLink-color-visited": "var(--salt-content-bold-foreground)",
        } as CSSProperties
      }
    >
      <CardContent>
        <StackLayout align="start">
          <StackLayout gap={1}>
            <H3 color="inherit">Dark mode</H3>
            <Text as="p" color="inherit">
              Compare the background colors Salt uses for pages and content in
              dark mode.
            </Text>
          </StackLayout>
          <Link href="/salt/foundations/modes#dark-mode" color="inherit">
            View dark mode colors
          </Link>
        </StackLayout>
      </CardContent>
    </Card>
  );
};
