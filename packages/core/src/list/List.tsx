import { useComponentCssInjection } from "@salt-ds/styles";
import { useWindow } from "@salt-ds/window";
import { clsx } from "clsx";
import {
  type ComponentPropsWithoutRef,
  forwardRef,
  type ReactElement,
  type RefAttributes,
} from "react";
import { makePrefixer, type RenderPropsType } from "../utils";
import { useRenderProps } from "../utils/renderElement";
import listCss from "./List.css";

export interface ListProps extends ComponentPropsWithoutRef<"ul"> {
  /**
   * Render prop to enable customization of the list element.
   */
  render?: RenderPropsType["render"];
}

type ListElement = HTMLUListElement | HTMLOListElement;

interface ListComponent {
  (
    props: ListProps & { render?: undefined } & RefAttributes<HTMLUListElement>,
  ): ReactElement | null;
  <T extends ListElement>(
    props: ListProps & {
      render: NonNullable<ListProps["render"]>;
    } & RefAttributes<T>,
  ): ReactElement | null;
  (props: ListProps & RefAttributes<ListElement>): ReactElement | null;
}

const withBaseName = makePrefixer("saltCoreList");

/**
 * A structural list for static and independently actionable rows.
 */
export const List = forwardRef<ListElement, ListProps>(function List(
  { children, className, render, ...rest },
  ref,
) {
  const targetWindow = useWindow();
  useComponentCssInjection({
    testId: "salt-core-list",
    css: listCss,
    window: targetWindow,
  });

  return useRenderProps("ul", {
    // Safari needs an explicit role to preserve lists without markers.
    role: "list",
    ...rest,
    className: clsx(withBaseName(), className),
    ref: ref as RefAttributes<HTMLUListElement>["ref"],
    render,
    children,
  });
}) as ListComponent;
