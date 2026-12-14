import { useClassNameInjection } from "@salt-ds/styles";
import { clsx } from "clsx";
import {
  cloneElement,
  forwardRef,
  type HTMLAttributes,
  isValidElement,
  type ReactNode,
  type Ref,
  useState,
} from "react";
import {
  type FormFieldValidationStatus,
  useFormFieldProps,
} from "../form-field-context";
import type { ValidationStatus } from "../status-indicator";
import {
  getRefFromChildren,
  makePrefixer,
  mergeProps,
  type UseFloatingUIProps,
  useFloatingComponent,
  useForkRef,
  useIsomorphicLayoutEffect,
} from "../utils";
import { TooltipBase } from "./TooltipBase";
import { type UseTooltipProps, useTooltip } from "./useTooltip";

const withBaseName = makePrefixer("saltTooltip");

function useOwnedHelperTextId(
  helperTextId: string | undefined,
  open: boolean,
  referenceElement: Element | null,
  floatingElement: HTMLElement | null,
) {
  const [ownedHelperTextId, setOwnedHelperTextId] = useState<string>();

  useIsomorphicLayoutEffect(() => {
    if (!open || !helperTextId || !referenceElement || !floatingElement) {
      setOwnedHelperTextId(undefined);
      return;
    }

    // ID references resolve in the trigger's document or shadow root. A real
    // FormFieldHelperText or another tooltip can own the same helper ID.
    const root = referenceElement.getRootNode() as Document | ShadowRoot;
    if (typeof root.getElementById !== "function") {
      setOwnedHelperTextId(undefined);
      return;
    }
    const updateHelperTextId = () => {
      const helper = root.getElementById(helperTextId);
      const content = floatingElement.querySelector(
        `.${withBaseName("content")}`,
      );
      setOwnedHelperTextId(
        helper && helper === content ? helperTextId : undefined,
      );
    };
    updateHelperTextId();

    const mutationObserverCtor = (
      referenceElement.ownerDocument.defaultView as
        | (Window & { MutationObserver?: typeof MutationObserver })
        | null
    )?.MutationObserver;
    const observer = mutationObserverCtor
      ? new mutationObserverCtor(updateHelperTextId)
      : undefined;
    // An open tooltip may remain mounted while a sibling helper or another
    // tooltip is added, removed or given a different ID.
    observer?.observe(root, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["id"],
    });
    return () => observer?.disconnect();
  }, [helperTextId, open, referenceElement, floatingElement]);

  return open && ownedHelperTextId === helperTextId
    ? ownedHelperTextId
    : undefined;
}

export interface TooltipProps
  extends Pick<UseFloatingUIProps, "open" | "onOpenChange" | "placement">,
    Omit<HTMLAttributes<HTMLDivElement>, "content" | "role"> {
  /**
   * The children will be the Tooltip's trigger.
   */
  children: ReactNode;
  /**
   * If `true`, the Tooltip arrow is hidden.
   */
  hideArrow?: boolean;
  /**
   * If `true`, the status icon within the Tooltip is hidden.
   * If no status is provided, icon will also be hidden.
   */
  hideIcon?: boolean;
  /**
   * Content displayed inside the Tooltip. Can be a string or a React component.
   */
  content: ReactNode;
  /**
   * Optional string to determine the status of the Tooltip.
   */
  status?: FormFieldValidationStatus | ValidationStatus;
  /**
   * Delay in milliseconds before the Tooltip is shown.
   * @default 300
   */
  enterDelay?: number;
  /**
   * Delay in milliseconds before the Tooltip is hidden.
   * @default 0
   */
  leaveDelay?: number;
  /**
   * If `true`, the Tooltip isn't shown, for example when its trigger's text
   * isn't truncated. The Tooltip also isn't shown when the surrounding
   * `FormField` is disabled.
   */
  disabled?: boolean;
  /**
   * If `true`, the Tooltip doesn't open when its trigger is hovered.
   */
  disableHoverListener?: boolean;
  /**
   * If `true`, the Tooltip doesn't open when its trigger is focused.
   */
  disableFocusListener?: boolean;
  /**
   * If `true`, the Tooltip is shown. Use with `onOpenChange` to control it.
   * Leave it unset for the Tooltip to show and hide itself when its trigger is
   * hovered or focused.
   */
  open?: UseFloatingUIProps["open"];
  /**
   * The placement of the Tooltip relative to its trigger.
   * @default "right"
   */
  placement?: UseFloatingUIProps["placement"];
}

export const Tooltip = forwardRef<HTMLDivElement, TooltipProps>(
  function Tooltip(props, ref) {
    const { className, props: finalProps } = useClassNameInjection(
      "saltTooltip",
      props,
    );

    const {
      children,
      disabled: disabledProp = false,
      hideArrow = false,
      hideIcon = false,
      open: openProp,
      content,
      status: statusProp,
      placement = "right",
      enterDelay = 300,
      leaveDelay = 0,
      onOpenChange,
      disableHoverListener,
      disableFocusListener,
      ...rest
    } = finalProps;

    const {
      a11yProps: { "aria-describedby": formFieldDescribedBy } = {},
      disabled: formFieldDisabled,
      validationStatus: formFieldValidationStatus,
    } = useFormFieldProps();

    const disabled = disabledProp || formFieldDisabled;
    const status = statusProp ?? (formFieldValidationStatus || undefined);
    const { Component: FloatingComponent } = useFloatingComponent();

    const hookProps: UseTooltipProps = {
      open: openProp,
      disabled,
      placement,
      enterDelay,
      leaveDelay,
      onOpenChange,
      disableHoverListener,
      disableFocusListener,
    };

    const {
      arrowProps,
      open,
      floating,
      reference,
      getTriggerProps: getReferenceProps,
      getTooltipProps,
      getTooltipPosition,
    } = useTooltip(hookProps);

    // Floating UI can retain the first ID while the tooltip stays open.
    // The trigger must reference the ID currently rendered on the tooltip.
    const getTriggerProps = () => {
      const props = getReferenceProps();
      if (rest.id) props["aria-describedby"] = rest.id;
      return props;
    };

    const triggerRef = useForkRef(getRefFromChildren(children), reference);

    const floatingRef = useForkRef<HTMLDivElement>(floating, ref);
    const hasContent = content != null && content !== "";
    const isOpen = open && !disabled && hasContent;
    // useTooltip exposes the floating context through arrowProps.
    const { domReference, floating: floatingElement } =
      arrowProps.context.elements;
    const ownedHelperTextId = useOwnedHelperTextId(
      formFieldDescribedBy,
      isOpen,
      domReference,
      floatingElement,
    );
    const generatedTriggerProps = getTriggerProps();
    // Reuse the FormField reference only when it resolves to this tooltip's
    // helper span; otherwise preserve the tooltip's own generated reference.
    const triggerProps = {
      ...generatedTriggerProps,
      "aria-describedby": isOpen
        ? (ownedHelperTextId ?? generatedTriggerProps["aria-describedby"])
        : undefined,
    };

    return (
      <>
        {isValidElement<{ ref?: Ref<unknown> }>(children) &&
          cloneElement(children, {
            ...mergeProps(triggerProps, children.props),
            ref: triggerRef,
          })}

        <FloatingComponent
          className={clsx(
            withBaseName(),
            { [withBaseName(status ?? "")]: status },
            className,
          )}
          open={isOpen}
          {...mergeProps({ ...getTooltipProps() }, rest)}
          role="tooltip"
          ref={floatingRef}
          {...getTooltipPosition()}
        >
          <TooltipBase
            hideIcon={hideIcon}
            status={status}
            content={content}
            hideArrow={hideArrow}
            arrowProps={arrowProps}
          />
        </FloatingComponent>
      </>
    );
  },
);
