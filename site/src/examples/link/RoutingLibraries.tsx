import { Link } from "@salt-ds/core";
import type { ReactElement } from "react";
import { MemoryRouter, Link as RouterLink } from "react-router";
import styles from "./index.module.css";

const guide =
  "/salt/getting-started/render-prop#render-with-a-callback-function";

export const RoutingLibraries = (): ReactElement => (
  <MemoryRouter>
    <Link
      href={guide}
      className={styles.linkExample}
      render={({ href, ...props }) => (
        // Omit reloadDocument in your app. It lets this preview leave MemoryRouter.
        <RouterLink {...props} to={href ?? guide} reloadDocument />
      )}
    >
      See how to use a render callback
    </Link>
  </MemoryRouter>
);
