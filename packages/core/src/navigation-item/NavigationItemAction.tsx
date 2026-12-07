import type { ComponentPropsWithoutRef } from "react";
import { useRenderProps } from "../utils";

interface NavigationItemActionProps extends ComponentPropsWithoutRef<any> {}

export function NavigationItemAction(props: NavigationItemActionProps) {
  return useRenderProps("a", props);
}
