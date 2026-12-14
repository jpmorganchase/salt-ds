import { useComponentCssInjection } from "@salt-ds/styles";
import { useWindow } from "@salt-ds/window";
import { clsx } from "clsx";
import {
  type ComponentPropsWithoutRef,
  type ForwardedRef,
  forwardRef,
  type ReactElement,
  type RefAttributes,
} from "react";
import { makePrefixer, type RenderPropsType } from "../utils";
import { useRenderProps } from "../utils/renderElement";
import listItemTriggerCss from "./ListItemTrigger.css";

export interface ListItemTriggerButtonProps
  extends Omit<ComponentPropsWithoutRef<"button">, "href"> {
  /**
   * Omit `href` to render the primary action as a button.
   */
  href?: undefined;
  /**
   * Replace the underlying button while receiving its merged native props.
   */
  render?: RenderPropsType["render"];
}

export interface ListItemTriggerLinkProps
  extends Omit<ComponentPropsWithoutRef<"a">, "href"> {
  /**
   * Render the primary action as a link to this destination.
   */
  href: string;
  /**
   * Replace the underlying anchor while receiving its merged native props.
   */
  render?: RenderPropsType["render"];
}

export type ListItemTriggerProps =
  | ListItemTriggerButtonProps
  | ListItemTriggerLinkProps;

type ListItemTriggerButtonComponentProps = ListItemTriggerButtonProps &
  RefAttributes<HTMLButtonElement>;
type ListItemTriggerLinkComponentProps = ListItemTriggerLinkProps &
  RefAttributes<HTMLAnchorElement>;

interface ListItemTriggerComponent {
  (props: ListItemTriggerButtonComponentProps): ReactElement | null;
  (props: ListItemTriggerLinkComponentProps): ReactElement | null;
  (
    props:
      | ListItemTriggerButtonComponentProps
      | ListItemTriggerLinkComponentProps,
  ): ReactElement | null;
}

const withBaseName = makePrefixer("saltCoreListItemTrigger");

function ListItemTriggerImpl(
  props: ListItemTriggerProps,
  ref: ForwardedRef<HTMLAnchorElement | HTMLButtonElement>,
) {
  const targetWindow = useWindow();
  useComponentCssInjection({
    testId: "salt-core-list-item-trigger",
    css: listItemTriggerCss,
    window: targetWindow,
  });

  const trigger =
    props.href === undefined
      ? {
          ...props,
          type: props.type ?? "button",
          ref: ref as ForwardedRef<HTMLButtonElement>,
        }
      : { ...props, ref: ref as ForwardedRef<HTMLAnchorElement> };
  return useRenderProps(props.href === undefined ? "button" : "a", {
    ...trigger,
    className: clsx(withBaseName(), props.className),
  });
}

/**
 * A native button or link that fills the primary region of a list row.
 */
export const ListItemTrigger = forwardRef(
  ListItemTriggerImpl,
) as ListItemTriggerComponent;
