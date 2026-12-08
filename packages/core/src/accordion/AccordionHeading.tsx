import { useComponentCssInjection } from "@salt-ds/styles";
import { useWindow } from "@salt-ds/window";
import { clsx } from "clsx";
import { type ComponentPropsWithoutRef, forwardRef } from "react";
import { makePrefixer } from "../utils";
import accordionHeadingCss from "./AccordionHeading.css";

export interface AccordionHeadingProps extends ComponentPropsWithoutRef<"h2"> {
  /**
   * The heading level for this accordion item. Choose a level that fits the
   * page hierarchy and keep the same level for sibling items.
   */
  level: 1 | 2 | 3 | 4 | 5 | 6;
}

const withBaseName = makePrefixer("saltAccordionHeading");

export const AccordionHeading = forwardRef<
  HTMLHeadingElement,
  AccordionHeadingProps
>(function AccordionHeading({ className, level, ...rest }, ref) {
  const targetWindow = useWindow();
  useComponentCssInjection({
    testId: "salt-accordion-heading",
    css: accordionHeadingCss,
    window: targetWindow,
  });

  const Heading = `h${level}` as const;
  return (
    <Heading {...rest} ref={ref} className={clsx(withBaseName(), className)} />
  );
});
