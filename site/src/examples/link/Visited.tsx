import { Link } from "@salt-ds/core";
import type { ReactElement } from "react";
import styles from "./index.module.css";

export const Visited = (): ReactElement => (
  <Link
    href="/salt/about/roadmap#how-we-prioritize-our-work"
    className={styles.visitedLink}
  >
    See how Salt prioritizes work
  </Link>
);
