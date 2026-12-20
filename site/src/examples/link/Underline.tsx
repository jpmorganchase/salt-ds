import { Link, StackLayout } from "@salt-ds/core";
import { ArrowRightIcon } from "@salt-ds/icons";
import type { ReactElement } from "react";
import styles from "./index.module.css";

export const Underline = (): ReactElement => (
  <StackLayout align="start">
    <Link
      href="/salt/components/breadcrumbs/usage#when-to-use"
      className={styles.linkExample}
    >
      When to use breadcrumbs
    </Link>
    <Link
      href="/salt/patterns/navigation#horizontal-navigation"
      underline="never"
      className={styles.linkExample}
    >
      Explore horizontal navigation <ArrowRightIcon aria-hidden />
    </Link>
  </StackLayout>
);
