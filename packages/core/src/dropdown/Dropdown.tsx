import {
  flip,
  offset,
  size,
  useClick,
  useDismiss,
  useFocus,
  useInteractions,
} from "@floating-ui/react";
import {
  useClassNameInjection,
  useComponentCssInjection,
  useComponentDefaults,
} from "@salt-ds/styles";
import { useWindow } from "@salt-ds/window";
import { clsx } from "clsx";
import {
  Children,
  type ComponentPropsWithoutRef,
  type FocusEvent,
  type ForwardedRef,
  forwardRef,
  type KeyboardEvent,
  type ReactElement,
  type ReactNode,
  type Ref,
  useEffect,
  useRef,
} from "react";
import {
  type FormFieldValidationStatus,
  useFormFieldProps,
} from "../form-field-context";
import {
  getListControlNavigationTarget,
  isListControlNavigationKey,
  isModifiedListControlNavigationKey,
  type OptionAndElement,
} from "../list-control/ListControlNavigationKeys";
import { ListControlProvider } from "../list-control/ListControlProvider";
import {
  defaultValueToString,
  type ListControlProps,
  useListControl,
} from "../list-control/ListControlState";
import { OptionList } from "../option/OptionList";
import { useIcon } from "../semantic-icon-provider";
import { StatusAdornment } from "../status-adornment";
import type { DataAttributes } from "../types";
import {
  makePrefixer,
  mergeProps,
  type UseFloatingUIProps,
  useFloatingUI,
  useForkRef,
  useId,
} from "../utils";
import { mergeAriaIds } from "../utils/mergeAriaIds";
import dropdownCss from "./Dropdown.css";

export interface DropdownProps<Item = string>
  extends Omit<ComponentPropsWithoutRef<"button">, "value" | "defaultValue">,
    ListControlProps<Item> {
  /**
   * If `true`, the dropdown will be disabled.
   */
  disabled?: boolean;
  /**
   * If `true`, the dropdown will be read-only.
   */
  readOnly?: boolean;
  /**
   * The options to display in the dropdown.
   */
  children?: ReactNode;
  /**
   * The text shown when the dropdown is read-only and has no value. Use `""` to
   * show nothing.
   * @default "—"
   */
  emptyReadOnlyMarker?: string;
  /**
   * If `true`, the dropdown will be multiselect.
   */
  multiselect?: boolean;
  /**
   * The text shown when the dropdown has no value.
   */
  placeholder?: string;
  /**
   * If `true`, the dropdown will be required.
   */
  required?: boolean;
  /**
   * Start adornment component.
   */
  startAdornment?: ReactNode;
  /**
   * Styling variant.
   * @default "primary"
   */
  variant?: "primary" | "secondary" | "tertiary";
  /**
   * The content of the dropdown shown in the button. The component will be controlled if this prop is provided.
   */
  value?: string;
  /**
   * Validation status, one of "error" | "warning" | "success".
   */
  validationStatus?: FormFieldValidationStatus;
  /**
   * If `true`, the dropdown has a full border.
   */
  bordered?: boolean;
  /**
   * Props applied to the Dropdown's overlay, which contains the options.
   */
  OverlayProps?: Omit<ComponentPropsWithoutRef<"div">, "children" | "id"> &
    DataAttributes;
}

const withBaseName = makePrefixer("saltDropdown");

function ExpandIcon({ open }: { open: boolean }) {
  const { CollapseIcon, ExpandIcon } = useIcon();
  return open ? (
    <CollapseIcon className={withBaseName("toggle")} aria-hidden />
  ) : (
    <ExpandIcon className={withBaseName("toggle")} aria-hidden />
  );
}

export const Dropdown = forwardRef(function Dropdown<Item>(
  props: DropdownProps<Item>,
  ref: ForwardedRef<HTMLButtonElement>,
) {
  const { props: propsWithDefaults, rootDataAttributes } = useComponentDefaults(
    "saltDropdown",
    props,
  );
  const { className, props: finalProps } = useClassNameInjection(
    "saltDropdown",
    propsWithDefaults,
  );
  const {
    "aria-labelledby": ariaLabelledBy,
    "aria-describedby": ariaDescribedBy,
    children,
    disabled: disabledProp,
    emptyReadOnlyMarker = "—",
    readOnly: readOnlyProp,
    multiselect,
    onSelectionChange,
    selected,
    defaultSelected,
    defaultOpen,
    value,
    onOpenChange,
    open,
    placeholder,
    startAdornment,
    required: requiredProp,
    variant = "primary",
    validationStatus: validationStatusProp,
    onKeyDown,
    onFocus,
    onBlur,
    valueToString = defaultValueToString,
    bordered = false,
    OverlayProps,
    ...rest
  } = finalProps;

  const targetWindow = useWindow();
  useComponentCssInjection({
    testId: "salt-dropdown",
    css: dropdownCss,
    window: targetWindow,
  });

  const {
    a11yProps: {
      "aria-describedby": formFieldDescribedBy,
      "aria-labelledby": formFieldLabelledBy,
    } = {},
    disabled: formFieldDisabled,
    readOnly: formFieldReadOnly,
    necessity: formFieldRequired,
    validationStatus: formFieldValidationStatus,
  } = useFormFieldProps();

  const disabled = Boolean(disabledProp) || formFieldDisabled;
  const readOnly = Boolean(readOnlyProp) || formFieldReadOnly;
  const validationStatus = formFieldValidationStatus ?? validationStatusProp;
  const required = formFieldRequired
    ? ["required", "asterisk"].includes(formFieldRequired)
    : requiredProp;
  const listControl = useListControl<Item>({
    open,
    defaultOpen,
    onOpenChange,
    multiselect,
    defaultSelected,
    selected,
    onSelectionChange,
    valueToString,
  });

  const {
    activeState,
    setActive,
    openState,
    setOpen,
    openKey,
    getIndexOfOption,
    getOptionsMatching,
    getOptionFromSearch,
    getFirstOption,
    getLastOption,
    getOptionAfter,
    getOptionBefore,
    getOptionPageAbove,
    getOptionPageBelow,
    selectedState,
    select,
    setFocusVisibleState,
    focusedState,
    setFocusedState,
    listRef,
    setListRef,
  } = listControl;

  const selectedValue = selectedState
    .map((item) => valueToString(item))
    .join(", ");
  const displayedValue = value ?? selectedValue;
  const valueText =
    readOnly && displayedValue === "" ? emptyReadOnlyMarker : displayedValue;

  const handleOpenChange: UseFloatingUIProps["onOpenChange"] = (
    newOpen,
    _event,
    reason,
  ) => {
    const focusNotBlur = reason === "focus" && newOpen;
    if (readOnly || focusNotBlur) return;
    setOpen(newOpen);
  };

  const hasValidChildren =
    Children.toArray(children).filter(Boolean).length > 0;
  const popupOpen = openState && !readOnly && hasValidChildren;

  const { x, y, strategy, elements, floating, reference, context } =
    useFloatingUI({
      open: popupOpen,
      onOpenChange: handleOpenChange,
      placement: "bottom-start",
      middleware: [
        offset(1),
        size({
          apply({ rects, elements, availableHeight }) {
            elements.floating.style.setProperty(
              "--overlay-minWidth",
              `${rects.reference.width}px`,
            );
            elements.floating.style.setProperty(
              "--overlay-maxHeight",
              `max(calc((var(--salt-size-base) + var(--salt-spacing-100)) * 5), calc(${availableHeight}px - var(--salt-spacing-100)))`,
            );
          },
        }),
        flip({ fallbackStrategy: "initialPlacement" }),
      ],
    });

  const { getReferenceProps, getFloatingProps } = useInteractions([
    useDismiss(context),
    useFocus(context),
    useClick(context),
  ]);

  const buttonRef = useRef<HTMLButtonElement>(null);
  const handleTriggerRef = useForkRef<HTMLButtonElement>(reference, buttonRef);
  const handleButtonRef = useForkRef(handleTriggerRef, ref);

  const typeaheadString = useRef("");
  const typeaheadTimeout = useRef<number | undefined>(undefined);

  const handleTypeahead = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (typeaheadTimeout.current) {
      clearTimeout(typeaheadTimeout.current);
    }
    typeaheadString.current += event.key;
    typeaheadTimeout.current = window.setTimeout(() => {
      typeaheadString.current = "";
    }, 500);

    if (!openState) {
      setOpen(true, "input");
    }

    const newOption = getOptionFromSearch(typeaheadString.current, activeState);

    if (newOption) {
      setActive(newOption);
      setFocusVisibleState(true);
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    onKeyDown?.(event);

    if (readOnly || isModifiedListControlNavigationKey(event)) {
      return;
    }

    if (!openState) {
      if (
        event.key === "ArrowDown" ||
        event.key === "ArrowUp" ||
        event.key === "Home" ||
        event.key === "End"
      ) {
        event.preventDefault();
        setOpen(true, undefined, event.key);
        return;
      }

      // The list is hidden, so leave PageUp/PageDown to scroll the page.
      if (isListControlNavigationKey(event.key)) {
        return;
      }
    }

    if (
      event.key.length === 1 &&
      !event.ctrlKey &&
      !event.metaKey &&
      !event.altKey
    ) {
      event.preventDefault();
      event.stopPropagation();
      handleTypeahead(event);
    }

    if (!activeState && !getFirstOption()) {
      return;
    }

    const isNavigationKey = isListControlNavigationKey(event.key);
    if (isNavigationKey) {
      event.preventDefault();
    }

    const newActive: OptionAndElement<Item> | undefined = isNavigationKey
      ? getListControlNavigationTarget(event.key, activeState, {
          getFirstOption,
          getLastOption,
          getOptionAfter,
          getOptionBefore,
          getOptionPageAbove,
          getOptionPageBelow,
        })
      : undefined;

    switch (event.key) {
      case "Enter":
      case " ":
        if (
          (openState && Boolean(activeState?.disabled)) ||
          (typeaheadString.current.trim().length > 0 && event.key === " ")
        ) {
          event.preventDefault();
          return;
        }

        if (!openState || !activeState) {
          return;
        }

        event.preventDefault();
        select(event, activeState);

        break;
      case "Tab":
        if (!multiselect && activeState) {
          select(event, activeState);
        }
        break;
    }

    if (newActive && newActive.data.id !== activeState?.id) {
      setActive(newActive.data);
      setFocusVisibleState(true);
    }
  };

  const handleFocus = (event: FocusEvent<HTMLButtonElement>) => {
    setFocusedState(true);
    onFocus?.(event);
  };

  const handleBlur = (event: FocusEvent<HTMLButtonElement>) => {
    setFocusedState(false);
    if (!listRef.current || !listRef.current.contains(event.relatedTarget)) {
      onBlur?.(event);
    }
  };

  const handleListMouseOver = () => {
    setFocusVisibleState(false);
  };

  const handleFocusButton = () => {
    buttonRef.current?.focus();
  };

  // biome-ignore lint/correctness/useExhaustiveDependencies: We only want this to run when the list's openState or the displayed options change.
  useEffect(() => {
    // If the list is closed we should clear the active item
    if (!openState) {
      setActive(undefined);
      return;
    }

    // We check the active index because the active item may have been removed
    const activeIndex = activeState ? getIndexOfOption(activeState) : -1;
    let newActive: ReturnType<typeof getFirstOption>;

    // If the active item is still in the list, we don't need to do anything
    if (activeIndex >= 0) {
      return;
    }

    // Home and End always open on the first or last option, even with a selection.
    if (openKey.current === "Home") {
      newActive = getFirstOption();
    } else if (openKey.current === "End") {
      newActive = getLastOption();
    }

    // If we have selected an item, we should make that the active item
    if (!newActive && selectedState.length > 0) {
      newActive = getOptionsMatching(
        (option) => option.value === selectedState[0],
      ).pop();
    }

    // If we still don't have an active item, we should check if the list has been opened with the keyboard
    if (!newActive) {
      if (openKey.current === "ArrowDown") {
        newActive = getFirstOption();
      } else if (openKey.current === "ArrowUp") {
        newActive = getLastOption();
      }
    }

    // If we still don't have an active item, we should just select the first item
    if (!newActive) {
      newActive = getFirstOption();
    }

    setActive(newActive?.data);
  }, [openState, children]);

  const listId = useId();

  const handleListRef = useForkRef<HTMLDivElement>(setListRef, floating);

  return (
    <ListControlProvider value={listControl}>
      <button
        className={clsx(
          withBaseName(),
          withBaseName(variant),
          {
            [withBaseName("disabled")]: disabled,
            [withBaseName(validationStatus ?? "")]: validationStatus,
            [withBaseName("bordered")]: bordered,
          },
          className,
        )}
        ref={handleButtonRef}
        role="combobox"
        type="button"
        disabled={disabled}
        aria-readonly={readOnly ? "true" : undefined}
        aria-required={required ? "true" : undefined}
        aria-expanded={popupOpen}
        aria-activedescendant={popupOpen ? activeState?.id : undefined}
        aria-labelledby={mergeAriaIds(formFieldLabelledBy, ariaLabelledBy)}
        aria-describedby={mergeAriaIds(formFieldDescribedBy, ariaDescribedBy)}
        aria-controls={popupOpen ? listId : undefined}
        {...getReferenceProps({
          onKeyDown: handleKeyDown,
          onFocus: handleFocus,
          onBlur: handleBlur,
          ...rest,
          ...rootDataAttributes,
        })}
      >
        {startAdornment && (
          <div className={withBaseName("startAdornmentContainer")}>
            {startAdornment}
          </div>
        )}
        <span
          className={clsx(withBaseName("content"), {
            [withBaseName("placeholder")]: !valueText,
          })}
        >
          {!valueText ? placeholder : valueText}
        </span>
        {!disabled && validationStatus && (
          <StatusAdornment status={validationStatus} />
        )}
        {!readOnly && <ExpandIcon open={popupOpen} />}
        <div className={withBaseName("activationIndicator")} />
      </button>
      <OptionList
        aria-multiselectable={multiselect}
        open={(openState || focusedState) && !readOnly && hasValidChildren}
        {...getFloatingProps(
          mergeProps(
            {
              onMouseOver: handleListMouseOver,
              onFocus: handleFocusButton,
              onClick: handleFocusButton,
            },
            OverlayProps ?? {},
          ),
        )}
        left={x ?? 0}
        top={y ?? 0}
        position={strategy}
        width={elements.floating?.offsetWidth}
        height={elements.floating?.offsetHeight}
        ref={handleListRef}
        id={listId}
        collapsed={!openState}
      >
        {children}
      </OptionList>
    </ListControlProvider>
  );
}) as <Item = string>(
  props: DropdownProps<Item> & {
    /**
     * A ref to the dropdown's `button` element.
     */
    ref?: Ref<HTMLButtonElement>;
  },
) => ReactElement;
