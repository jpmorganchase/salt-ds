import { useComponentCssInjection } from "@salt-ds/styles";
import { useWindow } from "@salt-ds/window";
import { clsx } from "clsx";
import {
  forwardRef,
  type HTMLAttributes,
  type ReactNode,
  useCallback,
  useRef,
  useState,
} from "react";
import {
  makePrefixer,
  useIsomorphicLayoutEffect,
  useResizeObserver,
} from "../utils";
import dialogContentCss from "./DialogContent.css";
import { useDialogContext } from "./DialogContext";

const withBaseName = makePrefixer("saltDialogContent");

export interface DialogContentProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * The content of Dialog Content.
   */
  children?: ReactNode;
}

export const DialogContent = forwardRef<HTMLDivElement, DialogContentProps>(
  function DialogContent(props, ref) {
    const { children, className, ...rest } = props;
    const [canScrollUp, setCanScrollUp] = useState(false);
    const [canScrollDown, setCanScrollDown] = useState(true);
    const [isOverflowing, setIsOverflowing] = useState(false);

    const divRef = useRef<HTMLDivElement>(null);

    const targetWindow = useWindow();
    useComponentCssInjection({
      testId: "salt-dialog-content",
      css: dialogContentCss,
      window: targetWindow,
    });

    const checkOverflow = useCallback(() => {
      const container = divRef.current;
      if (!container) return;
      // Exclude the borders and allow one pixel for rounding.
      const overflow = container.scrollHeight - container.clientHeight;
      setIsOverflowing(
        container.scrollWidth - container.clientWidth > 1 || overflow > 1,
      );
      setCanScrollUp(container.scrollTop > 0);
      setCanScrollDown(overflow - container.scrollTop > 1);
    }, []);

    useResizeObserver({ ref: divRef, onResize: checkOverflow });

    useIsomorphicLayoutEffect(() => {
      checkOverflow();
      const container = divRef.current;
      const win = container?.ownerDocument.defaultView;
      if (!container || !win) return;

      // Text and children can change without resizing the scroll viewport.
      const observer = new win.MutationObserver(checkOverflow);
      observer.observe(container, {
        attributeFilter: ["class", "hidden", "open", "style"],
        characterData: true,
        childList: true,
        subtree: true,
      });
      // A disclosure can finish changing size after its class changes,
      // without resizing the scroll viewport itself.
      container.addEventListener("transitionend", checkOverflow);
      container.addEventListener("transitioncancel", checkOverflow);
      container.addEventListener("animationend", checkOverflow);
      return () => {
        observer.disconnect();
        container.removeEventListener("transitionend", checkOverflow);
        container.removeEventListener("transitioncancel", checkOverflow);
        container.removeEventListener("animationend", checkOverflow);
      };
    }, [checkOverflow]);

    const { dialogId, id: headerId } = useDialogContext();

    const overflowProps = isOverflowing
      ? {
          role: "region",
          tabIndex: 0,
          "aria-labelledby": headerId ?? dialogId,
        }
      : { tabIndex: -1 };

    return (
      <div className={clsx(withBaseName(), className)} {...rest} ref={ref}>
        <div
          onLoadCapture={checkOverflow}
          onScrollCapture={() =>
            targetWindow?.requestAnimationFrame(checkOverflow)
          }
          ref={divRef}
          className={clsx(withBaseName("inner"), {
            [withBaseName("overflow")]: isOverflowing,
            [withBaseName("scrollTop")]: isOverflowing && canScrollUp,
            [withBaseName("scrollBottom")]: isOverflowing && canScrollDown,
          })}
          {...overflowProps}
        >
          {children}
        </div>
      </div>
    );
  },
);
