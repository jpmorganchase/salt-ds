import { makePrefixer } from "@salt-ds/core";
import { useComponentCssInjection } from "@salt-ds/styles";
import { useWindow } from "@salt-ds/window";
import { clsx } from "clsx";
import { forwardRef, type HTMLAttributes } from "react";
import { QueryInputBody, ValueSelector } from "./internal";
import queryInputCss from "./QueryInput.css";
import type { QueryInputCategory, QueryInputItem } from "./queryInputTypes";
import { type BooleanOperator, useQueryInput } from "./useQueryInput";

const withBaseName = makePrefixer("saltQueryInput");

/**
 * @deprecated Follow the [search pattern](https://www.saltdesignsystem.com/salt/patterns/search) instead.
 */
export interface QueryInputProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
  disabled?: boolean;
  categories: QueryInputCategory[];
  selectedItems?: QueryInputItem[];
  onChange?: (items: QueryInputItem[]) => void;
  defaultSelectedItems?: QueryInputItem[];
  showCategory?: boolean;
  autoClose?: boolean;
  displayedItemCount?: number;
  booleanOperator?: BooleanOperator;
  onBooleanOperatorChange?: (newOperator: BooleanOperator) => void;
  defaultBooleanOperator?: BooleanOperator;
}

/**
 * @deprecated Follow the [search pattern](https://www.saltdesignsystem.com/salt/patterns/search) instead.
 */
export const QueryInput = forwardRef<HTMLDivElement, QueryInputProps>(
  function QueryInput(props, externalRef) {
    const {
      disabled: _disabled,
      categories: _categories,
      selectedItems: _selectedItems,
      onChange: _onChange,
      defaultSelectedItems: _defaultSelectedItems,
      showCategory,
      autoClose: _autoClose,
      displayedItemCount: _displayedItemCount,
      booleanOperator: _booleanOperator,
      onBooleanOperatorChange: _onBooleanOperatorChange,
      defaultBooleanOperator: _defaultBooleanOperator,
      className,
      onBlur,
      onFocus,
      ...restProps
    } = props;

    const targetWindow = useWindow();
    useComponentCssInjection({
      testId: "salt-query-input",
      css: queryInputCss,
      window: targetWindow,
    });

    const {
      queryInputProps,
      queryInputBodyRef,
      queryInputBodyProps,
      valueSelectorProps,
    } = useQueryInput(props, externalRef);

    return (
      <div
        className={clsx(withBaseName(), className)}
        data-testid="query-input"
        {...restProps}
        onBlur={(event) => {
          queryInputProps.onBlur(event);
          onBlur?.(event);
        }}
        onFocus={(event) => {
          queryInputProps.onFocus(event);
          onFocus?.(event);
        }}
      >
        <QueryInputBody
          ref={queryInputBodyRef}
          {...queryInputBodyProps}
          showCategory={showCategory}
        />
        <ValueSelector {...valueSelectorProps} />
      </div>
    );
  },
);
