import { makePrefixer } from "@salt-ds/core";
import { useComponentCssInjection } from "@salt-ds/styles";
import { useWindow } from "@salt-ds/window";
import { clsx } from "clsx";
import { type ForwardedRef, forwardRef, type HTMLAttributes } from "react";

import tabPanelCss from "./TabPanel.css";

const withBaseName = makePrefixer("saltTabPanel");

/**
 * @deprecated Use `Tabs` from `@salt-ds/core` instead.
 */
export interface TabPanelProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "role" | "tabIndex"> {
  enableClose?: boolean;
  label: string;
}

/**
 * @deprecated Use `Tabs` from `@salt-ds/core` instead.
 */
export const TabPanel = forwardRef(function TabPanel(
  {
    children,
    className,
    enableClose: _enableClose,
    label: _label,
    ...htmlAttributes
  }: TabPanelProps,
  forwardedRef: ForwardedRef<HTMLDivElement>,
) {
  const targetWindow = useWindow();
  useComponentCssInjection({
    testId: "salt-tab-panel",
    css: tabPanelCss,
    window: targetWindow,
  });

  return (
    <div
      {...htmlAttributes}
      className={clsx(withBaseName(), className)}
      ref={forwardedRef}
      role="tabpanel"
      tabIndex={0}
    >
      {children}
    </div>
  );
});
