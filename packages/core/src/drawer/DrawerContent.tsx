import { useComponentCssInjection } from "@salt-ds/styles";
import { useWindow } from "@salt-ds/window";
import { clsx } from "clsx";
import { type ComponentPropsWithoutRef, forwardRef, useRef } from "react";
import { makePrefixer } from "../utils";
import { useScrollState } from "../utils/useScrollState";
import drawerContentCss from "./DrawerContent.css";
import { useDrawerContext } from "./DrawerContext";

const withBaseName = makePrefixer("saltDrawerContent");

export type DrawerContentProps = ComponentPropsWithoutRef<"div">;

export const DrawerContent = forwardRef<HTMLDivElement, DrawerContentProps>(
  function DrawerContent(props, ref) {
    const { children, className, onScroll, onScrollCapture, ...rest } = props;

    const targetWindow = useWindow();
    useComponentCssInjection({
      testId: "salt-drawer-content",
      css: drawerContentCss,
      window: targetWindow,
    });

    const { drawerId, headerId } = useDrawerContext();

    const scrollRef = useRef<HTMLDivElement>(null);
    const { scrollableX, scrollableY, canScrollUp, canScrollDown } =
      useScrollState(scrollRef);
    const isOverflowing = scrollableX || scrollableY;

    return (
      <div ref={ref} className={clsx(withBaseName(), className)} {...rest}>
        <div
          ref={scrollRef}
          className={clsx(withBaseName("inner"), {
            [withBaseName("scrollTop")]: canScrollUp,
            [withBaseName("scrollBottom")]: canScrollDown,
          })}
          onScroll={onScroll}
          onScrollCapture={onScrollCapture}
          {...(isOverflowing
            ? {
                tabIndex: 0,
                role: "region",
                "aria-labelledby": headerId ?? drawerId,
              }
            : { tabIndex: -1 })}
        >
          {children}
        </div>
      </div>
    );
  },
);
