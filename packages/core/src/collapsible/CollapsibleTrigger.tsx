import { clsx } from "clsx";
import {
  type ComponentPropsWithoutRef,
  cloneElement,
  forwardRef,
  isValidElement,
  type MouseEvent,
  type ReactNode,
  type Ref,
} from "react";
import {
  getRefFromChildren,
  makePrefixer,
  mergeProps,
  useForkRef,
} from "../utils";
import { useCollapsibleContext } from "./CollapsibleContext";

export interface CollapsibleTriggerProps
  extends Pick<ComponentPropsWithoutRef<"button">, "className" | "onClick"> {
  /**
   * The element that opens and closes the collapsible, such as a `Button`. It must be a single element, which receives the click handler, `aria-expanded` and `aria-controls`.
   */
  children: ReactNode;
}

const withBaseName = makePrefixer("saltCollapsibleTrigger");

export const CollapsibleTrigger = forwardRef<
  HTMLButtonElement,
  CollapsibleTriggerProps
>(function CollapsibleTrigger(props, ref) {
  const { children, className, onClick, ...rest } = props;

  const { open, setOpen, panelId } = useCollapsibleContext();
  const handleRef = useForkRef(getRefFromChildren(children), ref);

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    setOpen(event, !open);
    onClick?.(event);
  };

  if (!children || !isValidElement<{ ref?: Ref<unknown> }>(children)) {
    // Should we log or throw error?
    return <>{children}</>;
  }

  return cloneElement(children, {
    ...mergeProps(
      {
        className: clsx(withBaseName(), className),
        "aria-expanded": open,
        "aria-controls": panelId,
        onClick: handleClick,
        ...rest,
      },
      children.props,
    ),
    // biome-ignore lint/plugin/clone-element-child-ref: handleRef merges this child's ref with the forwarded ref.
    ref: handleRef,
  });
});
