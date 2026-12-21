import {
  type ElementProps,
  type FloatingContext,
  type OpenChangeReason as FloatingUIOpenChangeReason,
  flip,
  useClick,
  useDismiss,
  useInteractions,
} from "@floating-ui/react";
import {
  createContext,
  useControlled,
  useFloatingUI,
  useIsomorphicLayoutEffect,
} from "@salt-ds/core";
import {
  type ReactNode,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from "react";
import { useFocusOut } from "./useFocusOut";
import { useKeyboard } from "./useKeyboard";

/** Reason for overlay state change, can be a custom reason */
export type DatePickerOpenChangeReason =
  | FloatingUIOpenChangeReason
  | "apply"
  | "cancel"
  | string;
/**
 * Interface representing the state for a DatePicker overlay.
 */
interface DatePickerOverlayState {
  /**
   * If `true`, the overlay is open.
   */
  open: boolean;
  /**
   * If `true`, the overlay contains the active element
   */
  focused: boolean;
  /**
   * The result of the floating UI calculations.
   */
  floatingUIResult: ReturnType<typeof useFloatingUI>;
  /**
   * Ref to attach to the initially focused element, when the overlay is opened.
   */
  initialFocusRef?: React.MutableRefObject<HTMLElement | null>;
}

/**
 * Interface representing the helper functions for a DatePicker overlay.
 */
interface DatePickerOverlayHelpers {
  /**
   * Function to get the props for the floating element.
   */
  getFloatingProps: ReturnType<typeof useInteractions>["getFloatingProps"];
  /**
   * Function to get the props for the reference element.
   */
  getReferenceProps: ReturnType<typeof useInteractions>["getReferenceProps"];
  /**
   * Sets the open state of the overlay.
   * @param newOpen - The new value for the open state.
   * @param event - event that triggered the state change
   * @param reason - reason for the the state change
   */
  setOpen: (
    newOpen: boolean,
    event?: Event,
    reason?: DatePickerOpenChangeReason,
  ) => void;
  /**~
   * Register a callback for when onDismiss is called
   * @param onDismissCallback
   */
  setOnDismiss: (onDismissCallback: (event?: Event) => void) => void;
}

/**
 * Interface representing the context type for a DatePicker overlay.
 */
interface DatePickerOverlayContextType {
  /**
   * The state of the DatePicker overlay.
   */
  state: DatePickerOverlayState;
  /**
   * The helper functions for the DatePicker overlay.
   */
  helpers: DatePickerOverlayHelpers;
}

/**
 * Context for the DatePicker overlay.
 */
const DatePickerOverlayContext = createContext<
  DatePickerOverlayContextType | undefined
>("DatePickerOverlayContext", undefined);

/**
 * Props for the DatePickerOverlayProvider component.
 */
interface DatePickerOverlayProviderProps {
  /**
   * If `true`, the overlay doesn't open when the user clicks the `DatePickerTrigger`, even when `openOnClick` is `true`.
   */
  disabled?: boolean;
  /**
   * If `true`, the overlay is open. Use with `onOpenChange` to control it.
   */
  open?: boolean;
  /**
   * If `true`, the overlay opens when the user clicks the `DatePickerTrigger`. Use when `open` is uncontrolled.
   */
  openOnClick?: boolean;
  /**
   * Callback fired when the open state changes.
   * @param newOpen - `true` when opened.
   * @param reason - The reason for the state change.
   */
  onOpenChange?: (
    newOpen: boolean,
    reason?: DatePickerOpenChangeReason,
  ) => void;
  /**
   * If `true`, the overlay is open initially. Use when `open` is uncontrolled.
   */
  defaultOpen?: boolean;
  /**
   * The content to be rendered inside the overlay provider.
   */
  children: ReactNode;
  /**
   * The function that creates the Floating UI interactions for the overlay. When set, it replaces the default interactions.
   */
  interactions?: (context: FloatingContext) => Array<ElementProps>;
  /**
   * If `true`, the overlay doesn't open.
   */
  readOnly?: boolean;
}

export const DatePickerOverlayProvider: React.FC<
  DatePickerOverlayProviderProps
> = ({
  disabled,
  open: openProp,
  openOnClick,
  defaultOpen,
  onOpenChange,
  children,
  interactions,
  readOnly,
}) => {
  const [open, setOpenState, isOpenControlled] = useControlled({
    controlled: openProp,
    default: Boolean(defaultOpen),
    name: "DatePicker",
    state: "openDatePickerOverlay",
  });
  const triggeringElementRef = useRef<HTMLElement | null>(null);
  const closeReasonRef = useRef<DatePickerOpenChangeReason | undefined>(
    undefined,
  );
  const initialFocusRef = useRef<HTMLElement | null>(null);
  const [focused, setFocused] = useState(false);
  const onDismissCallback = useRef<((event?: Event) => void) | undefined>(
    undefined,
  );
  const handleOpenChange = useCallback(
    (newOpen: boolean, _event?: Event, reason?: DatePickerOpenChangeReason) => {
      if (newOpen) {
        if (readOnly) {
          return;
        }
        triggeringElementRef.current = document.activeElement as HTMLElement;
        setFocused(true);
      } else {
        closeReasonRef.current = reason;
      }
      setOpenState(newOpen);
      onOpenChange?.(newOpen, reason);
    },
    [onOpenChange, readOnly],
  );

  // A controlled picker can decline the close request. Wait until it closes
  // before discarding the pending selection or moving keyboard focus.
  useIsomorphicLayoutEffect(() => {
    const reason = closeReasonRef.current;
    closeReasonRef.current = undefined;
    if (open) return;

    const trigger = triggeringElementRef.current;
    triggeringElementRef.current = null;

    if (
      reason === "focus-out" ||
      reason === "escape-key" ||
      reason === "outside-press"
    ) {
      onDismissCallback.current?.();
    }

    const returnFocus = isOpenControlled
      ? reason === "escape-key" || reason === "apply" || reason === "cancel"
      : reason !== "focus-out" && reason !== "outside-press";
    if (
      trigger &&
      returnFocus &&
      trigger.ownerDocument.activeElement === trigger.ownerDocument.body
    ) {
      trigger.focus();
      if (trigger instanceof HTMLInputElement) {
        setTimeout(() => {
          trigger.setSelectionRange(0, trigger.value.length);
        }, 1);
      }
    }
  }, [isOpenControlled, open]);

  const openState = open && !readOnly;
  const floatingUIResult = useFloatingUI({
    open: openState,
    onOpenChange: handleOpenChange,
    placement: "bottom-start",
    middleware: [flip({ fallbackStrategy: "initialPlacement" })],
  });

  const handleContainerBlur = useCallback(() => {
    setTimeout(() => {
      setFocused(
        !!floatingUIResult?.refs.floating?.current?.contains(
          document.activeElement,
        ),
      );
    }, 0);
  }, [floatingUIResult]);

  const defaultInteractions = [
    useDismiss(floatingUIResult.context, {}),
    useKeyboard(floatingUIResult.context, {
      enabled: !readOnly,
      onArrowDown: (event) => {
        handleOpenChange(true, event.nativeEvent, "reference-press");
      },
    }),
    useClick(floatingUIResult.context, {
      enabled: !disabled && !!openOnClick && !readOnly,
      toggle: false,
      keyboardHandlers: false,
    }),
    useFocusOut(floatingUIResult.context, {
      enabled: !readOnly,
    }),
  ];

  const {
    getFloatingProps: getFloatingPropsCallback,
    getReferenceProps: getReferencePropsCallback,
  } = useInteractions(
    interactions ? interactions(floatingUIResult.context) : defaultInteractions,
  );

  const getFloatingProps = useCallback(
    (userProps: React.HTMLProps<HTMLElement> | undefined) => {
      const { x, y, strategy, elements } = floatingUIResult;
      return {
        top: y ?? 0,
        left: x ?? 0,
        position: strategy,
        width: elements.floating?.offsetWidth,
        height: elements.floating?.offsetHeight,
        ...getFloatingPropsCallback(userProps),
        focusManagerProps: {
          returnFocus: false,
          context: floatingUIResult.context,
          initialFocus: initialFocusRef,
        },
      };
    },
    [getFloatingPropsCallback, floatingUIResult],
  );
  const setOnDismiss = useCallback(
    (dismissCallback: (event?: Event) => void) => {
      onDismissCallback.current = dismissCallback;
    },
    [],
  );

  const state: DatePickerOverlayState = useMemo(
    () => ({
      open: openState,
      focused,
      floatingUIResult,
      initialFocusRef,
    }),
    [focused, openState, floatingUIResult],
  );

  const helpers: DatePickerOverlayHelpers = useMemo(
    () => ({
      getFloatingProps,
      getReferenceProps: getReferencePropsCallback,
      setOpen: handleOpenChange,
      setOnDismiss,
    }),
    [
      getFloatingProps,
      getReferencePropsCallback,
      handleOpenChange,
      setOnDismiss,
    ],
  );
  const contextValue = useMemo(() => ({ state, helpers }), [state, helpers]);

  return (
    <DatePickerOverlayContext.Provider value={contextValue}>
      <div onBlur={handleContainerBlur}>{children}</div>
    </DatePickerOverlayContext.Provider>
  );
};

export const useDatePickerOverlay = (): DatePickerOverlayContextType => {
  const context = useContext(DatePickerOverlayContext);
  if (!context) {
    throw new Error(
      "useDatePickerOverlay must be used within a DatePickerOverlayProvider",
    );
  }
  return context;
};
