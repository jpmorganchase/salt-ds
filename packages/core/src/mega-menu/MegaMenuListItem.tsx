import { useComponentCssInjection } from "@salt-ds/styles";
import { useWindow } from "@salt-ds/window";
import { clsx } from "clsx";
import {
  Children,
  type ComponentPropsWithoutRef,
  forwardRef,
  type MouseEventHandler,
  type ReactNode,
} from "react";
import { makePrefixer, type RenderPropsType, useRenderProps } from "../utils";
import megaMenuListItemCss from "./MegaMenuListItem.css";
import { useMegaMenu } from "./useMegaMenu";

const withBaseName = makePrefixer("saltMegaMenuListItem");

// biome-ignore lint/suspicious/noExplicitAny: We don't know the exact type here
function MegaMenuListItemAction(props: ComponentPropsWithoutRef<any>) {
  return useRenderProps("a", props);
}

export interface MegaMenuListItemProps
  extends Omit<ComponentPropsWithoutRef<"li">, "onClick"> {
  /**
   * The content of the mega menu item.
   */
  children?: ReactNode;
  /**
   * If `true`, the item is the current page. Sets `aria-current="page"`.
   */
  current?: boolean;
  /**
   * Href passed to the link action element.
   */
  href?: string;
  /**
   * Callback fired when the item's action is activated, before the menu closes.
   */
  onClick?: MouseEventHandler<HTMLAnchorElement>;
  /**
   * Render prop to enable customization of the underlying action element (e.g. a router `Link`).
   */
  render?: RenderPropsType["render"];
}

export const MegaMenuListItem = forwardRef<
  HTMLLIElement,
  MegaMenuListItemProps
>(function MegaMenuListItem(
  { children, className, onClick, render, href, current, ...rest },
  ref,
) {
  const targetWindow = useWindow();
  const megaMenu = useMegaMenu();

  useComponentCssInjection({
    testId: "salt-mega-menu-list-item",
    css: megaMenuListItemCss,
    window: targetWindow,
  });

  const handleClick: MouseEventHandler<HTMLAnchorElement> = (event) => {
    onClick?.(event);
    megaMenu.setOpen(false);
  };

  return (
    <li ref={ref} className={clsx(withBaseName(), className)} {...rest}>
      <MegaMenuListItemAction
        className={withBaseName("wrapper")}
        href={href}
        onClick={handleClick}
        aria-current={current ? "page" : undefined}
        render={render}
      >
        {Children.map(children, (child) =>
          typeof child === "string" || typeof child === "number" ? (
            <span className={withBaseName("content")}>{child}</span>
          ) : (
            child
          ),
        )}
      </MegaMenuListItemAction>
    </li>
  );
});
