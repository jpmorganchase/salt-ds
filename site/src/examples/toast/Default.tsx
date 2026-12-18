import { Button, Link, Text, Toast, ToastContent } from "@salt-ds/core";
import { CloseIcon } from "@salt-ds/icons";
import type { ReactElement } from "react";

export const Default = (): ReactElement => (
  <Toast role="status">
    <ToastContent>
      <Text>
        Updated to latest version of Salt. See&nbsp;
        <Link href="https://github.com/jpmorganchase/salt-ds/releases">
          what's new
        </Link>
        .
      </Text>
    </ToastContent>
    <Button appearance="transparent" aria-label="Dismiss">
      <CloseIcon aria-hidden />
    </Button>
  </Toast>
);
