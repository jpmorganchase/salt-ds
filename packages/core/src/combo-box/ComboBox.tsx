import {
  flip,
  offset,
  size,
  useClick,
  useDismiss,
  useFocus,
  useInteractions,
} from "@floating-ui/react";
import { useClassNameInjection } from "@salt-ds/styles";
import { clsx } from "clsx";
import {
  type ChangeEvent,
  Children,
  type ComponentPropsWithoutRef,
  type FocusEvent,
  type ForwardedRef,
  forwardRef,
  type KeyboardEvent,
  type MouseEvent,
  type ReactElement,
  type ReactNode,
  type Ref,
  type SyntheticEvent,
  useEffect,
  useRef,
} from "react";
import { Button } from "../button";
import { useFormFieldProps } from "../form-field-context";
import {
  getComboBoxNavigationTarget,
  isListControlNavigationKey,
  isModifiedListControlNavigationKey,
  type OptionAndElement,
} from "../list-control/ListControlNavigationKeys";
import { ListControlProvider } from "../list-control/ListControlProvider";
import { defaultValueToString } from "../list-control/ListControlState";
import { OptionList } from "../option/OptionList";
import { PillInput, type PillInputProps } from "../pill-input";
import { useIcon } from "../semantic-icon-provider";
import type { DataAttributes } from "../types";
import {
  makePrefixer,
  mergeProps,
  ownerWindow,
  type UseFloatingUIProps,
  useEventCallback,
  useFloatingUI,
  useForkRef,
  useId,
  useIsomorphicLayoutEffect,
} from "../utils";
import { type UseComboBoxProps, useComboBox } from "./useComboBox";

export interface ComboBoxProps<Item = string>
  extends UseComboBoxProps<Item>,
    Omit<PillInputProps, "hidePillClose" | "onPillRemove" | "pills"> {
  /**
   * The options to display in the combo box.
   */
  children?: ReactNode;
  /**
   * If `true`, the selected pills are kept to one line while the combo box isn't
   * focused or open, with an overflow icon when some don't fit.
   */
  truncate?: boolean;
  /**
   * If `true`, the active option is selected when the Tab key is pressed. When
   * `multiselect` is `true`, it defaults to `false`.
   * @default true
   */
  selectOnTab?: boolean;
  /**
   * Props applied to the overlay that contains the options.
   */
  OverlayProps?: Omit<ComponentPropsWithoutRef<"div">, "children" | "id"> &
    DataAttributes;
}

const withBaseName = makePrefixer("saltComboBox");

function isVisibleOption({ element }: OptionAndElement<unknown>) {
  return (
    !element.hidden &&
    element.getClientRects().length > 0 &&
    ownerWindow(element).getComputedStyle(element).visibility === "visible"
  );
}

export const ComboBox = forwardRef(function ComboBox<Item>(
  props: ComboBoxProps<Item>,
  ref: ForwardedRef<HTMLDivElement>,
) {
  const { className, props: finalProps } = useClassNameInjection(
    "saltComboBox",
    props,
  );
  const {
    children,
    disabled: disabledProp,
    emptyReadOnlyMarker,
    endAdornment: endAdornmentProp,
    readOnly: readOnlyProp,
    multiselect,
    selectOnTab = !multiselect,
    onSelectionChange,
    selected,
    defaultSelected,
    defaultOpen,
    onOpenChange,
    onChange,
    open,
    inputRef: inputRefProp,
    inputProps: inputPropsProp,
    variant = "primary",
    onKeyDown,
    onFocus,
    onBlur,
    value,
    defaultValue,
    valueToString = defaultValueToString,
    truncate,
    bordered = false,
    OverlayProps,
    ...rest
  } = finalProps;

  const { CollapseIcon, ExpandIcon } = useIcon();
  const { onKeyDown: inputOnKeyDown, ...inputProps } = inputPropsProp ?? {};
  const {
    a11yProps: { "aria-labelledby": formFieldLabelledBy } = {},
    disabled: formFieldDisabled,
    readOnly: formFieldReadOnly,
  } = useFormFieldProps();

  const disabled = Boolean(disabledProp) || formFieldDisabled;
  const readOnly = Boolean(readOnlyProp) || formFieldReadOnly;
  const inputRef = useRef<HTMLInputElement>(null);
  const handleInputRef = useForkRef(inputRef, inputRefProp);
  const shouldAutoSelectRef = useRef(false);

  const listControl = useComboBox<Item>({
    open,
    defaultOpen,
    onOpenChange,
    multiselect,
    defaultSelected,
    selected,
    onSelectionChange,
    value,
    defaultValue,
    disabled,
    readOnly,
    valueToString,
  });

  const {
    activeState,
    setActive,
    openState,
    setOpen,
    openKey,
    getOptionsMatching,
    getFirstOption,
    getLastOption,
    getOptionAfter,
    getOptionBefore,
    getOptionPageAbove,
    getOptionPageBelow,
    selectedState,
    select,
    clear,
    focusVisibleState,
    setFocusVisibleState,
    focusedState,
    setFocusedState,
    listRef,
    setListRef,
    valueState,
    setValueState,
    removePill,
    subscribeToOptionChanges,
  } = listControl;

  const handleOpenChange: UseFloatingUIProps["onOpenChange"] = (
    newOpen,
    _event,
    reason,
  ) => {
    const focusNotBlur = reason === "focus" && newOpen;
    if (reason === "focus") {
      setFocusedState(newOpen);
    }

    if (reason === "focus" && !newOpen) {
      setFocusVisibleState(false);
    }

    if (readOnly || focusNotBlur) return;
    setOpen(newOpen);

    if (newOpen) {
      inputRef.current?.focus();
    }
  };

  const hasValidChildren =
    Children.toArray(children).filter(Boolean).length > 0;
  const popupOpen = openState && !readOnly && hasValidChildren;

  const { x, y, strategy, elements, floating, reference, context } =
    useFloatingUI({
      open: popupOpen,
      onOpenChange: handleOpenChange,
      placement: "bottom-start",
      strategy: "fixed",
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
    useClick(context, { keyboardHandlers: false, toggle: false }),
  ]);

  const handleRef = useForkRef<HTMLDivElement>(reference, ref);

  const handleButtonClick = (event: MouseEvent<HTMLButtonElement>) => {
    if (!readOnly) {
      event.stopPropagation();
      setFocusVisibleState(false);
      setOpen(!openState, "manual");
    }
  };

  const handleButtonFocus = () => {
    inputRef.current?.focus();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(event);

    if (readOnly || isModifiedListControlNavigationKey(event)) {
      return;
    }

    // Keep pending results eligible for highlighting across modifier presses.
    if (
      isListControlNavigationKey(event.key) ||
      event.key === "Enter" ||
      event.key === "Tab" ||
      event.key === "Escape"
    ) {
      shouldAutoSelectRef.current = false;
    }

    if (!openState) {
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        setOpen(true, undefined, event.key);
        return;
      }
    }

    // With no list shown, leave these keys to move the caret or scroll the page.
    if (
      (!openState || !hasValidChildren) &&
      isListControlNavigationKey(event.key)
    ) {
      return;
    }

    const activeOption = activeState;

    // Unlike arrow keys, PageUp/PageDown scroll the nearest scroll container.
    if (event.key === "PageUp" || event.key === "PageDown") {
      event.preventDefault();
    }

    const newActive: OptionAndElement<Item> | undefined =
      getComboBoxNavigationTarget(event.key, activeOption, {
        getFirstOption,
        getLastOption,
        getOptionAfter,
        getOptionBefore,
        getOptionPageAbove,
        getOptionPageBelow,
      });

    switch (event.key) {
      case "Enter":
        if (openState && activeState?.disabled) {
          event.preventDefault();
          return;
        }

        if (!openState || !activeState) {
          return;
        }

        select(event, activeState);

        if (!multiselect) {
          event.preventDefault();
        }

        break;
      case "Tab":
        if (
          openState &&
          selectOnTab &&
          activeState &&
          !activeState?.disabled &&
          !selectedState.includes(activeState?.value)
        ) {
          select(event, activeState);
        }
        break;
    }

    if (newActive) {
      setFocusVisibleState(true);
    }

    if (newActive && newActive.data.id !== activeState?.id) {
      event.preventDefault();
      setActive(newActive.data);
    }
  };

  const handleInputKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    handleKeyDown(event);
    inputOnKeyDown?.(event);
  };

  const handleFocus = (event: FocusEvent<HTMLInputElement>) => {
    if (event.currentTarget === inputRef.current) {
      setFocusedState(true);
    } else {
      setActive(undefined);
    }
    onFocus?.(event);
  };

  const handleBlur = (event: FocusEvent<HTMLInputElement>) => {
    event.persist();
    if (!listRef.current?.contains(event.relatedTarget)) {
      onBlur?.(event);
      shouldAutoSelectRef.current = false;
    }
  };

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value;

    if (!openState) {
      setOpen(true, "input");
    }

    if (value === "" && !multiselect) {
      clear(event);
    }

    setValueState(value);

    shouldAutoSelectRef.current = value !== "";
    if (value === "") {
      setActive(undefined);
    }

    onChange?.(event);
  };

  const handlePillRemove = (event: SyntheticEvent, index: number) => {
    event.stopPropagation();
    const removed = selectedState[index];
    removePill(event, removed);
  };

  const handleListMouseOver = () => {
    setFocusVisibleState(false);
  };

  const handleListMouseLeave = () => {
    setActive(undefined);
  };

  const handleFocusInput = () => {
    inputRef.current?.focus();
  };

  useIsomorphicLayoutEffect(() => {
    if (value) {
      shouldAutoSelectRef.current = true;
    }
  }, [value]);

  const matchingSelectedItem = selectedState.find(
    (item) => valueToString(item) === valueState,
  );

  const getAutoSelectOption = useEventCallback(() => {
    if (multiselect || matchingSelectedItem === undefined) {
      let option = getFirstOption();
      while (option && !isVisibleOption(option)) {
        option = getOptionAfter(option.data);
      }
      return option;
    }

    const selectedOption = getOptionsMatching(
      (option) => option.value === matchingSelectedItem,
    ).find(isVisibleOption);
    // While the input shows the single selection, wait for it to load so
    // committing the highlight cannot replace it with a cached option.
    return selectedOption;
  });

  useEffect(() => {
    if (openState && value) {
      queueMicrotask(() => {
        if (shouldAutoSelectRef.current) {
          setActive(getAutoSelectOption()?.data);
        }
      });
    }
  }, [value, setActive, openState, getAutoSelectOption]);

  // Options can arrive after the value changes, e.g. from a server. Highlight
  // an option if the highlighted one is gone, unless the user has navigated.
  const handleOptionChanges = useEventCallback(() => {
    if (openState && valueState && shouldAutoSelectRef.current) {
      const current =
        activeState &&
        getOptionsMatching((option) => option.id === activeState.id)[0];
      if (!current || !isVisibleOption(current)) {
        setActive(getAutoSelectOption()?.data);
      }
    }
  });

  useEffect(
    () => subscribeToOptionChanges(handleOptionChanges),
    [subscribeToOptionChanges, handleOptionChanges],
  );

  // biome-ignore lint/correctness/useExhaustiveDependencies: We only want this to run when the list's openState or the displayed options change.
  useEffect(() => {
    let newActive: ReturnType<typeof getFirstOption>;

    if (!openState) {
      setActive(undefined);
      return;
    }

    if (
      !openKey.current &&
      !multiselect &&
      matchingSelectedItem !== undefined
    ) {
      shouldAutoSelectRef.current = true;
    }

    // If we have selected an item, we should make that the active item
    if (selectedState.length > 0) {
      newActive = getOptionsMatching(
        (option) => option.value === selectedState[0],
      )
        .filter(isVisibleOption)
        .pop();
    }

    // If we still don't have an active item, we should check if the list has been opened with the keyboard
    if (!newActive) {
      if (openKey.current === "ArrowDown") {
        newActive = getFirstOption();
        setFocusVisibleState(true);
      } else if (openKey.current === "ArrowUp") {
        newActive = getLastOption();
        setFocusVisibleState(true);
      }
    }

    if (newActive) {
      setActive(newActive?.data);
    }
  }, [openState]);

  const buttonId = useId();
  const listId = useId();

  const handleListRef = useForkRef<HTMLDivElement>(setListRef, floating);

  const showOptionsButton = (
    <Button
      id={buttonId}
      aria-labelledby={clsx(buttonId, formFieldLabelledBy)}
      aria-label="Show options"
      aria-expanded={popupOpen}
      aria-controls={popupOpen ? listId : undefined}
      aria-haspopup="listbox"
      disabled={disabled}
      appearance="transparent"
      onClick={handleButtonClick}
      onFocus={handleButtonFocus}
      tabIndex={-1}
    >
      {popupOpen ? <CollapseIcon aria-hidden /> : <ExpandIcon aria-hidden />}
    </Button>
  );

  // avoid render empty fragment, or empty div appear in PillInput
  const endAdornment =
    !readOnly && hasValidChildren ? (
      <>
        {endAdornmentProp}
        {showOptionsButton}
      </>
    ) : (
      endAdornmentProp
    );

  return (
    <ListControlProvider value={listControl}>
      <PillInput
        // Ensures that the field is focused when you don't directly click on the input.
        tabIndex={!disabled ? -1 : undefined}
        className={clsx(
          withBaseName(),
          {
            [withBaseName("focused")]: focusedState,
            [withBaseName("focusVisible")]: focusVisibleState,
          },
          className,
        )}
        endAdornment={endAdornment}
        onChange={handleChange}
        // Workaround to have readonly conveyed by screen readers (https://github.com/jpmorganchase/salt-ds/issues/4586)
        role={readOnly ? "textbox" : "combobox"}
        disabled={disabled}
        readOnly={readOnly}
        inputProps={{
          "aria-readonly": readOnly ? "true" : undefined,
          "aria-expanded": !readOnly ? popupOpen : undefined,
          "aria-controls": popupOpen ? listId : undefined,
          onKeyDown: handleInputKeyDown,
          ...inputProps,
        }}
        aria-activedescendant={popupOpen ? activeState?.id : undefined}
        variant={variant}
        inputRef={handleInputRef}
        value={valueState}
        ref={handleRef}
        bordered={bordered}
        {...getReferenceProps({
          onBlur: handleBlur,
          onFocus: handleFocus,
          ...rest,
        })}
        pills={
          multiselect ? selectedState.map((item) => valueToString(item)) : []
        }
        truncate={truncate && !focusedState && !openState}
        onPillRemove={handlePillRemove}
        hidePillClose={!focusedState || readOnly}
        emptyReadOnlyMarker={
          readOnly && selectedState.length > 0 ? "" : emptyReadOnlyMarker
        }
      />
      <OptionList
        aria-multiselectable={multiselect}
        open={(openState || focusedState) && !readOnly && hasValidChildren}
        collapsed={!openState}
        ref={handleListRef}
        id={listId}
        tabIndex={-1}
        {...getFloatingProps(
          mergeProps(
            {
              onMouseOver: handleListMouseOver,
              onFocus: handleFocusInput,
              onClick: handleFocusInput,
              onMouseLeave: handleListMouseLeave,
            },
            OverlayProps ?? {},
          ),
        )}
        left={x ?? 0}
        top={y ?? 0}
        position={strategy}
        width={elements.floating?.offsetWidth}
        height={elements.floating?.offsetHeight}
      >
        {children}
      </OptionList>
    </ListControlProvider>
  );
}) as <Item = string>(
  props: ComboBoxProps<Item> & {
    /**
     * A ref to the root element, which contains the input and the pills.
     */
    ref?: Ref<HTMLDivElement>;
  },
) => ReactElement;
