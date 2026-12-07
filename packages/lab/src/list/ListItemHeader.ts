import type { HTMLAttributes } from "react";

// Purely used as markers, props will be extracted
/**
 * @deprecated Use `ListBox` from `@salt-ds/core` instead.
 */
export interface ListItemHeaderProps extends HTMLAttributes<HTMLDivElement> {
  label?: string;
}
/**
 * @deprecated Use `ListBox` from `@salt-ds/core` instead.
 */
export const ListItemHeader = (_: ListItemHeaderProps) => null;
