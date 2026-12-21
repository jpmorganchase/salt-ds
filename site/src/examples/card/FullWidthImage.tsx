import {
  Card,
  CardContent,
  CardFooter,
  H3,
  Link,
  StackLayout,
  Text,
} from "@salt-ds/core";
import type { ReactElement } from "react";

export const FullWidthImage = (): ReactElement => {
  return (
    <Card style={{ width: "260px" }}>
      <img src="/img/examples/cardExample.jpg" alt="" aria-hidden />
      <CardContent>
        <StackLayout gap={1}>
          <H3>Responsive navigation</H3>
          <Text as="p">
            Adjust the width of the navigation pane to leave room for content on
            smaller screens.
          </Text>
        </StackLayout>
      </CardContent>
      <CardFooter>
        <Link href="/salt/patterns/navigation#responsive-navigation-pane">
          Explore responsive navigation
        </Link>
      </CardFooter>
    </Card>
  );
};
