import { SplitLayout, Text } from "@salt-ds/core";
import type { ReactElement } from "react";

export const ResponsiveLayout = (): ReactElement => (
  <SplitLayout
    direction={{ xs: "column", md: "row" }}
    startItem={<Text>Available balance</Text>}
    endItem={<Text fontWeight="bolder">$1,250.00</Text>}
  />
);
