import { Link, Text, Toast, ToastContent } from "@salt-ds/core";
import type { ReactElement } from "react";

export const Default = (): ReactElement => (
  <Toast role="status">
    <ToastContent>
      <Text>
        Salt has been updated.{" "}
        <Link href="https://github.com/jpmorganchase/salt-ds/releases">
          View release notes
        </Link>
      </Text>
    </ToastContent>
  </Toast>
);
