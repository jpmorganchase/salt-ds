import { Text, Toast, ToastContent } from "@salt-ds/core";
import type { ReactElement } from "react";

export const Error = (): ReactElement => (
  <Toast status="error" style={{ width: 260 }}>
    <ToastContent>
      <Text fontWeight="bolder">Upload failed</Text>
      <div>The connection timed out. Retry from the uploads list.</div>
    </ToastContent>
  </Toast>
);
