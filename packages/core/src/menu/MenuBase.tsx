import {
  FloatingNode,
  flip,
  limitShift,
  offset,
  type ReferenceType,
  safePolygon,
  shift,
  size,
  useClick,
  useDismiss,
  useFloatingNodeId,
  useFloatingParentNodeId,
  useFloatingTree,
  useHover,
  useInteractions,
  useListNavigation,
  useRole,
} from "@floating-ui/react";
import {
  type ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  type UseFloatingUIProps,
  useControlled,
  useFloatingUI,
  useIsomorphicLayoutEffect,
} from "../utils";
import { useOutsidePressGuard } from "../utils/useFloatingUI/useOutsidePressGuard";
import { MenuContext } from "./MenuContext";
import {
  defaultMenuGroupContextValue,
  MenuGroupContext,
} from "./MenuGroupContext";

export interface MenuBaseProps {
  /**
   * The content of the menu, typically `MenuTrigger` and `MenuPanel`.
   */
  children?: ReactNode;
  /**
   * If `true`, the menu is open. Use with `onOpenChange` to control it.
   */
  open?: boolean;
  /**
   * If `true`, the menu is open initially. Use when the component is uncontrolled.
   */
  defaultOpen?: boolean;
  /**
   * Callback fired when the open state changes.
   */
  onOpenChange?: (newOpen: boolean) => void;
  /**
   * The placement of the Menu relative to its trigger. When the menu is nested
   * or positioned with `getVirtualElement`, it defaults to `"right-start"`.
   * @default "bottom-start"
   */
  placement?: UseFloatingUIProps["placement"];
  /**
   * Function that returns a [virtual element](https://floating-ui.com/docs/virtual-elements). If this is provided, it will override MenuTrigger.
   */
  getVirtualElement?: () => ReferenceType | null;
}

export function MenuBase(props: MenuBaseProps) {
  const {
    children,
    defaultOpen,
    open,
    onOpenChange,
    placement,
    getVirtualElement,
  } = props;
  const parentId = useFloatingParentNodeId();
  const nodeId = useFloatingNodeId();
  const tree = useFloatingTree();
  const elementsRef = useRef<(HTMLDivElement | null)[]>([]);

  const [openState, setOpenState] = useControlled({
    controlled: open,
    default: Boolean(defaultOpen),
    name: "ListControl",
    state: "open",
  });

  const setOpen = useCallback(
    (newOpen: boolean) => {
      setOpenState(newOpen);
      onOpenChange?.(newOpen);
    },
    [onOpenChange],
  );

  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [focusInside, setFocusInside] = useState(false);
  const [triggerDisabled, setTriggerDisabled] = useState(false);

  const isNested = parentId != null;

  const handleOpenChange = useOutsidePressGuard((newOpen) => {
    if (newOpen && triggerDisabled) return;
    setOpen(newOpen);
  });

  const { x, y, strategy, elements, refs, context } = useFloatingUI({
    nodeId,
    open: openState,
    onOpenChange: handleOpenChange,
    strategy: !getVirtualElement ? "absolute" : "fixed",
    placement:
      placement ??
      (isNested || getVirtualElement ? "right-start" : "bottom-start"),
    middleware: [
      // Align the nested menu by shifting it by var(--salt-spacing-fixed-100)
      offset(
        isNested ? { crossAxis: -1, mainAxis: 2 } : !getVirtualElement ? 1 : 0,
      ),
      flip({}),
      shift({ limiter: limitShift() }),
      size({
        apply({ elements, availableHeight }) {
          Object.assign(elements.floating.style, {
            maxHeight: `${availableHeight}px`,
          });
        },
      }),
    ],
  });

  useIsomorphicLayoutEffect(() => {
    if (getVirtualElement) {
      refs.setPositionReference(getVirtualElement());
    }
  }, [getVirtualElement, refs]);

  const { getReferenceProps, getFloatingProps, getItemProps } = useInteractions(
    [
      useHover(context, {
        enabled: isNested && !focusInside && !triggerDisabled,
        handleClose: safePolygon({ blockPointerEvents: true }),
      }),
      useClick(context, {
        event: "mousedown",
        toggle: !isNested,
        ignoreMouse: isNested,
      }),
      useRole(context, { role: "menu" }),
      useDismiss(context, { bubbles: true }),
      useListNavigation(context, {
        listRef: elementsRef,
        activeIndex,
        nested: isNested,
        onNavigate: setActiveIndex,
        disabledIndices: (index) => elementsRef.current[index] == null,
      }),
    ],
  );

  const getPanelPosition = () => ({
    top: y ?? 0,
    left: x ?? 0,
    position: strategy,
    width: elements.floating?.offsetWidth,
    height: elements.floating?.offsetHeight,
  });

  useEffect(() => {
    if (!tree) return;

    function handleItemClick() {
      setOpen(false);
    }

    tree.events.on("click", handleItemClick);

    return () => {
      tree.events.off("click", handleItemClick);
    };
  }, [tree, setOpen]);

  return (
    <FloatingNode id={nodeId}>
      <MenuContext.Provider
        value={{
          openState,
          getReferenceProps,
          getFloatingProps,
          refs,
          getPanelPosition,
          getItemProps,
          activeIndex,
          context,
          elementsRef,
          focusInside,
          setFocusInside,
          isNested,
          triggerDisabled,
          setTriggerDisabled,
        }}
      >
        <MenuGroupContext.Provider value={defaultMenuGroupContextValue}>
          {children}
        </MenuGroupContext.Provider>
      </MenuContext.Provider>
    </FloatingNode>
  );
}
