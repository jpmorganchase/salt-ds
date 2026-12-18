import { Button, Text, Toast, ToastContent } from "@salt-ds/core";
import { CloseIcon } from "@salt-ds/icons";
import type { ReactElement } from "react";

export const Info = (): ReactElement => (
  <Toast role="status" status="info" style={{ width: 260 }}>
    <ToastContent>
      <Text fontWeight="bolder">File update</Text>
      <div>A new version of this file is available with 37 updates. </div>
    </ToastContent>
    <Button appearance="transparent" aria-label="Dismiss">
      <CloseIcon aria-hidden />
    </Button>
  </Toast>
);
