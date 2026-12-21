import { useComponentCssInjection } from "@salt-ds/styles";
import { useWindow } from "@salt-ds/window";
import { clsx } from "clsx";
import {
  type ComponentPropsWithoutRef,
  forwardRef,
  type ReactNode,
  useContext,
  useRef,
} from "react";
import { makePrefixer, useForkRef } from "../utils";
import { useScrollState } from "../utils/useScrollState";
import { OverlayPanelContentLabelContext } from "./OverlayContext";
import overlayPanelContentCss from "./OverlayPanelContent.css";

const withBaseName = makePrefixer("saltOverlayPanelContent");

export interface OverlayPanelContentProps
  extends ComponentPropsWithoutRef<"div"> {
  /**
   * The content of Overlay Panel Content.
   */
  children?: ReactNode;
}

export const OverlayPanelContent = forwardRef<
  HTMLDivElement,
  OverlayPanelContentProps
>(function OverlayPanelContent(props, ref) {
  const targetWindow = useWindow();
  useComponentCssInjection({
    testId: "salt-overlay-panel-content",
    css: overlayPanelContentCss,
    window: targetWindow,
  });

  const { children, className, ...rest } = props;
  const divRef = useRef<HTMLDivElement>(null);
  const containerRef = useForkRef(divRef, ref);
  // aria-labelledby references do not chain through the panel.
  const panelLabelledBy = useContext(OverlayPanelContentLabelContext);
  // The container only becomes a scroll container when it overflows vertically.
  const {
    scrollableY: isOverflowing,
    canScrollUp,
    canScrollDown,
  } = useScrollState(divRef);
  const defaultLabelledBy =
    isOverflowing && rest["aria-label"] === undefined
      ? panelLabelledBy
      : undefined;
  const containerProps = {
    role: isOverflowing ? "region" : undefined,
    tabIndex: isOverflowing ? 0 : -1,
    ...rest,
    "aria-labelledby": rest["aria-labelledby"] ?? defaultLabelledBy,
  };

  return (
    <div className={clsx(withBaseName(), className)}>
      <div
        className={clsx(withBaseName("container"), {
          [withBaseName("overflow")]: isOverflowing,
          [withBaseName("scroll-top")]: canScrollUp,
          [withBaseName("scroll-bottom")]: canScrollDown,
        })}
        {...containerProps}
        ref={containerRef}
      >
        {children}
      </div>
    </div>
  );
});
