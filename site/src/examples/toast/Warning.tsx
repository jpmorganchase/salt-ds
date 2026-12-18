import { Text, Toast, ToastContent } from "@salt-ds/core";
import type { ReactElement } from "react";

export const Warning = (): ReactElement => (
  <Toast role="status" status="warning" style={{ width: 260 }}>
    <ToastContent>
      <Text fontWeight="bolder">Comments are visible</Text>
      <div>Anyone with access to this file can read your comments.</div>
    </ToastContent>
  </Toast>
);
