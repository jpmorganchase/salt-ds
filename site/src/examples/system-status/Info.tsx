import { SystemStatus, SystemStatusContent, Text } from "@salt-ds/core";
import type { ReactElement } from "react";

export const Info = (): ReactElement => (
  <SystemStatus>
    <SystemStatusContent>
      <Text color="inherit">
        New features are available. Refresh the page to start using them.
      </Text>
    </SystemStatusContent>
  </SystemStatus>
);
