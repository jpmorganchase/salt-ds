import {
  Button,
  Card,
  CardContent,
  CardFooter,
  FlowLayout,
  H3,
  Link,
  StackLayout,
  Text,
} from "@salt-ds/core";
import { type ReactElement, useState } from "react";

export const Actions = (): ReactElement => {
  const [expanded, setExpanded] = useState(false);

  return (
    <FlowLayout align="start">
      <Card style={{ width: "260px" }} accent="top">
        <CardContent>
          <StackLayout gap={1}>
            <H3>Quarterly revenue</H3>
            <Text as="p">Revenue grew 8% this quarter.</Text>
            {expanded && (
              <Text as="p">
                Revenue rose from $1.25 million to $1.35 million.
              </Text>
            )}
          </StackLayout>
        </CardContent>
        <CardFooter>
          <Button
            aria-expanded={expanded}
            onClick={() => setExpanded(!expanded)}
          >
            {expanded ? "Hide figures" : "Show figures"}
          </Button>
        </CardFooter>
      </Card>
      <Card style={{ width: "260px" }} accent="top">
        <CardContent>
          <StackLayout gap={1}>
            <H3>Revenue dashboards</H3>
            <Text as="p">
              Arrange charts and key figures so readers can compare results
              across regions.
            </Text>
          </StackLayout>
        </CardContent>
        <CardFooter>
          <Link href="/salt/patterns/analytical-dashboard#dashboard-layout">
            Explore dashboard layouts
          </Link>
        </CardFooter>
      </Card>
    </FlowLayout>
  );
};
