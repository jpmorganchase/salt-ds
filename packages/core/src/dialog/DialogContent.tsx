import { useComponentCssInjection } from "@salt-ds/styles";
import { useWindow } from "@salt-ds/window";
import { clsx } from "clsx";
import { forwardRef, type HTMLAttributes, type ReactNode, useRef } from "react";
import { makePrefixer } from "../utils";
import { useScrollState } from "../utils/useScrollState";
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

    const divRef = useRef<HTMLDivElement>(null);
    const { scrollableX, scrollableY, canScrollUp, canScrollDown } =
      useScrollState(divRef);
    const isOverflowing = scrollableX || scrollableY;

    const targetWindow = useWindow();
    useComponentCssInjection({
      testId: "salt-dialog-content",
      css: dialogContentCss,
      window: targetWindow,
    });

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
          ref={divRef}
          className={clsx(withBaseName("inner"), {
            [withBaseName("overflow")]: isOverflowing,
            [withBaseName("scrollTop")]: canScrollUp,
            [withBaseName("scrollBottom")]: canScrollDown,
          })}
          {...overflowProps}
        >
          {children}
        </div>
      </div>
    );
  },
);
