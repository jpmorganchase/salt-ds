import { Link as SaltLink } from "@salt-ds/core";
import { clsx } from "clsx";
import type { ComponentProps } from "react";
import { LinkBase } from "../../link/Link";
import styles from "./A.module.css";

export function Link({ href, className, ...rest }: ComponentProps<"a">) {
  if (href === undefined) {
    return <a className={className} {...rest} />;
  }

  return (
    <SaltLink
      {...rest}
      color="accent"
      render={<LinkBase href={href} />}
      href={href}
      className={clsx(styles.root, className)}
      IconComponent={null}
    />
  );
}
