import { GridItem, GridLayout } from "@salt-ds/core";
import type { ReactElement } from "react";
import styles from "./index.module.css";

const months = ["January", "February", "March", "April", "May", "June"];

export const ResponsiveLayout = (): ReactElement => (
  <GridLayout
    as="ul"
    columns={{ xs: 1, sm: 2, md: 3 }}
    gap="var(--salt-layout-gap)"
  >
    {months.map((month) => (
      <GridItem as="li" key={month} className={styles.gridItem}>
        {month}
      </GridItem>
    ))}
  </GridLayout>
);
