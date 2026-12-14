import { SystemStatus, SystemStatusContent, Text } from "@salt-ds/core";
import type { ReactElement } from "react";

export const Success = (): ReactElement => (
  <SystemStatus status="success">
    <SystemStatusContent>
      <Text color="inherit">
        Scheduled maintenance is complete. All services are running normally.
      </Text>
    </SystemStatusContent>
  </SystemStatus>
);
