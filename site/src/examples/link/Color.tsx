import { Link, StackLayout, Text } from "@salt-ds/core";
import type { ReactElement } from "react";
import styles from "./index.module.css";

export const Color = (): ReactElement => (
  <StackLayout align="start">
    <Link
      href="/salt/foundations/data-visualization/color-and-pattern#color-usage"
      color="accent"
      className={styles.linkExample}
    >
      Choose chart colors
    </Link>
    <Link
      href="/salt/components/button/examples"
      color="primary"
      className={styles.linkExample}
    >
      View button examples
    </Link>
    <Link
      href="/salt/about/supported-platforms"
      color="secondary"
      className={styles.linkExample}
    >
      View supported platforms
    </Link>
    <Text color="error">
      <Link
        href="/salt/getting-started/form-integration#validation-and-accessible-feedback"
        color="inherit"
        className={styles.linkExample}
      >
        Review accessible validation guidance
      </Link>
    </Text>
  </StackLayout>
);
