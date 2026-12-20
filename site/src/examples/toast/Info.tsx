import { Text, Toast, ToastContent } from "@salt-ds/core";
import type { ReactElement } from "react";

export const Info = (): ReactElement => (
  <Toast role="status" status="info" style={{ width: 260 }}>
    <ToastContent>
      <Text fontWeight="bolder">New version available</Text>
      <div>Project plan.pdf has been updated on the shared drive.</div>
    </ToastContent>
  </Toast>
);
