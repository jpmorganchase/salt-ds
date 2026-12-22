import { StackLayout, Text } from "@salt-ds/core";
import type { ReactElement } from "react";

export const ResponsiveLayout = (): ReactElement => (
  <StackLayout direction={{ xs: "column", md: "row" }} separators>
    <Text>Payment sent</Text>
    <Text color="secondary">Today at 10:30 AM</Text>
  </StackLayout>
);
