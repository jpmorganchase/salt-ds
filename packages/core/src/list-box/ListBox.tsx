import { useComponentCssInjection } from "@salt-ds/styles";
import { useWindow } from "@salt-ds/window";
import { clsx } from "clsx";
import {
  type ComponentPropsWithoutRef,
  type FocusEvent,
  type ForwardedRef,
  forwardRef,
  type KeyboardEvent,
  type MouseEvent,
  type ReactElement,
  type ReactNode,
  type Ref,
  useRef,
} from "react";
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
import { makePrefixer, useForkRef } from "../utils";

import listBoxCss from "./ListBox.css";

export type ListBoxProps<Item = string> = {
  /**
   * If `true`, the list box is disabled.
   */
  disabled?: boolean;
  /**
   * If `true`, the list box has a border.
   */
  bordered?: boolean;
  /**
   * The options to display in the list box.
   */
  children?: ReactNode;
  /**
   * If `true`, multiple options can be selected.
   */
  multiselect?: boolean;
} & ComponentPropsWithoutRef<"div"> &
  Omit<
    ListControlProps<Item>,
    | "disabled"
    | "multiselect"
    | "onOpenChange"
    | "open"
    | "defaultOpen"
    | "readOnly"
  >;

const withBaseName = makePrefixer("saltListBox");

export const ListBox = forwardRef(function ListBox<Item>(
  props: ListBoxProps<Item>,
  ref: ForwardedRef<HTMLDivElement>,
) {
  const {
    bordered,
    className,
    children,
    defaultSelected,
    disabled,
    selected,
    onSelectionChange,
    multiselect,
    valueToString = defaultValueToString,
    onKeyDown,
    onFocus,
    onBlur,
    onMouseDown,
    onMouseOver,
    ...rest
  } = props;
  const targetWindow = useWindow();
  useComponentCssInjection({
    testId: "salt-list-box",
    css: listBoxCss,
    window: targetWindow,
  });

  const listControl = useListControl<Item>({
    multiselect,
    defaultSelected,
    selected,
    onSelectionChange,
    valueToString,
    disabled,
  });

  const {
    activeState,
    setActive,
    getOptionAtIndex,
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
    setFocusedState,
    setListRef,
  } = listControl;

  const typeaheadString = useRef("");
  const typeaheadTimeout = useRef<number | undefined>(undefined);

  const handleTypeahead = (event: KeyboardEvent<HTMLDivElement>) => {
    if (typeaheadTimeout.current) {
      clearTimeout(typeaheadTimeout.current);
    }
    typeaheadString.current += event.key;
    typeaheadTimeout.current = window.setTimeout(() => {
      typeaheadString.current = "";
    }, 500);

    const newOption = getOptionFromSearch(typeaheadString.current, activeState);

    if (newOption) {
      setActive(newOption);
      setFocusVisibleState(true);
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);

    if (isModifiedListControlNavigationKey(event)) {
      return;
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
          activeState?.disabled ||
          (typeaheadString.current.trim().length > 0 && event.key === " ")
        ) {
          event.preventDefault();
          return;
        }

        if (!activeState) {
          return;
        }

        event.preventDefault();
        select(event, activeState);

        break;
    }

    if (newActive && newActive.data.id !== activeState?.id) {
      setActive(newActive.data);
      setFocusVisibleState(true);
    }
  };

  const wasMouseDown = useRef(false);

  const handleMouseDown = (event: MouseEvent<HTMLDivElement>) => {
    wasMouseDown.current = true;
    onMouseDown?.(event);
  };

  const handleFocus = (event: FocusEvent<HTMLDivElement>) => {
    onFocus?.(event);

    if (wasMouseDown.current) {
      wasMouseDown.current = false;
      return;
    }

    setFocusVisibleState(true);
    wasMouseDown.current = false;

    // We check the active index because the active item may have been removed
    const activeIndex = activeState ? getIndexOfOption(activeState) : -1;
    let newActive: ReturnType<typeof getOptionAtIndex>;

    // If the active item is still in the list, we don't need to do anything
    if (activeIndex > 0) {
      return;
    }

    // If we have selected an item, we should make that the active item
    if (selectedState.length > 0) {
      newActive = getOptionsMatching(
        (option) => option.value === selectedState[0],
      ).pop();
    }

    // If we still don't have an active item, we should just select the first item
    if (!newActive) {
      newActive = getOptionAtIndex(0);
    }

    setActive(newActive?.data);
    setFocusedState(true);
  };

  const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
    setFocusedState(false);
    setActive(undefined);
    onBlur?.(event);
  };

  const handleListMouseOver = (event: MouseEvent<HTMLDivElement>) => {
    setFocusVisibleState(false);
    setActive(undefined);
    onMouseOver?.(event);
  };

  const handleRef = useForkRef(setListRef, ref);

  return (
    <ListControlProvider value={listControl}>
      <div
        className={clsx(
          withBaseName(),
          { [withBaseName("bordered")]: bordered },
          className,
        )}
        role="listbox"
        aria-activedescendant={activeState?.id}
        aria-disabled={disabled || undefined}
        aria-multiselectable={multiselect}
        tabIndex={disabled ? -1 : 0}
        onKeyDown={handleKeyDown}
        onBlur={handleBlur}
        onFocus={handleFocus}
        onMouseOver={handleListMouseOver}
        onMouseDown={handleMouseDown}
        ref={handleRef}
        {...rest}
      >
        {children}
      </div>
    </ListControlProvider>
  );
}) as <Item = string>(
  props: ListBoxProps<Item> & {
    /**
     * A ref to the list box element.
     */
    ref?: Ref<HTMLDivElement>;
  },
) => ReactElement;
