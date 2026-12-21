import {
  useClassNameInjection,
  useComponentCssInjection,
} from "@salt-ds/styles";
import { useWindow } from "@salt-ds/window";
import { clsx } from "clsx";
import {
  type ChangeEvent,
  type ComponentPropsWithoutRef,
  type FocusEvent,
  forwardRef,
  type InputHTMLAttributes,
  type KeyboardEvent,
  type MouseEventHandler,
  type PointerEvent,
  type ReactNode,
  type Ref,
  type SyntheticEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import { Button } from "../button";
import {
  type FormFieldValidationStatus,
  useFormFieldProps,
} from "../form-field-context";
import { useIcon } from "../semantic-icon-provider";
import { StatusAdornment } from "../status-adornment";
import {
  capitalize,
  makePrefixer,
  useControlled,
  useForkRef,
  useId,
} from "../utils";
import { mergeAriaIds } from "../utils/mergeAriaIds";
import { useLongPressPointerAction } from "./internal/useLongPressPointerAction";
import numberInputCss from "./NumberInput.css";

const withBaseName = makePrefixer("saltNumberInput");

export interface NumberInputProps
  extends Omit<
    ComponentPropsWithoutRef<"div">,
    "onChange" | "defaultValue" | "value"
  > {
  /**
   * If `true`, the NumberInput has a full border.
   */
  bordered?: boolean;
  /**
   * If `true`, the value is clamped within the `min` and `max` range when the input loses focus.
   */
  clamp?: boolean;
  /**
   * The number of decimal places allowed. Only the default parser and formatter
   * use it. Defaults to the number of decimal places in `value` or
   * `defaultValue`, or in `step`, whichever is greater. For high precision or
   * large numbers, consider a custom parser and formatter from a third-party
   * library.
   */
  decimalScale?: number;
  /**
   * The function that decrements the value, replacing the default decrement
   * behavior. Use it when higher precision or large numbers are required.
   * @param value - The current value.
   * @param step - The step value.
   * @param stepMultiplier - The `stepMultiplier` prop when Up Arrow or Down
   * Arrow is pressed with Shift, or Page Up or Page Down is pressed, and `1`
   * otherwise.
   */
  decrement?: (value: string, step: number, stepMultiplier: number) => string;
  /**
   * The default value. Use when the component is uncontrolled.
   */
  defaultValue?: number | string;
  /**
   * If `true`, the NumberInput is disabled. The NumberInput is also disabled when the surrounding `FormField` is disabled.
   */
  disabled?: boolean;
  /**
   * The text shown when the NumberInput is read-only and has no value. Use `""`
   * to show nothing.
   * @default "—"
   */
  emptyReadOnlyMarker?: string;
  /**
   * End adornment component.
   */
  endAdornment?: ReactNode;
  /**
   * Callback to format the NumberInput value.
   * For high precision or large numbers, consider creating a custom parser/format using a third-party library.
   */
  format?: (value: string) => string;
  /**
   * If `true`, the increment and decrement buttons are hidden.
   */
  hideButtons?: boolean;
  /**
   * The function that increments the value, replacing the default increment
   * behavior. Use it when higher precision or large numbers are required.
   * @param value - The current value.
   * @param step - The step value.
   * @param stepMultiplier - The `stepMultiplier` prop when Up Arrow or Down
   * Arrow is pressed with Shift, or Page Up or Page Down is pressed, and `1`
   * otherwise.
   */
  increment?: (value: string, step: number, stepMultiplier: number) => string;
  /**
   * Props applied to the `input` element, such as its [attributes](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input#Attributes).
   * `inputProps.onChange` receives each edit, including values rejected by `pattern`.
   */
  inputProps?: InputHTMLAttributes<HTMLInputElement>;
  /**
   * Optional ref for the input component.
   */
  inputRef?: Ref<HTMLInputElement>;
  /**
   * Callback that matches on values as you type and determines whether the value can be entered.
   */
  pattern?: (inputValue: string) => boolean;
  /**
   * The maximum value that can be selected.
   * @default Number.MAX_SAFE_INTEGER
   */
  max?: number;
  /**
   * The minimum value that can be selected.
   * @default Number.MIN_SAFE_INTEGER
   */
  min?: number;
  /**
   * The name applied to the input.
   */
  name?: string;
  /**
   * Callback fired when the value changes through user input or when it's incremented or decremented.
   * Use `onNumberChange` for a complete number, after blur or when the value is incremented or decremented.
   * @param event - The event that triggered the change. It's `null` when the change comes from a long press of the increment or decrement button.
   * @param value - The value as a string.
   */
  onChange?: (event: SyntheticEvent | null, value: string) => void;
  /**
   * Callback fired when the value changes through increment or decrement, or on blur.
   *
   * @param event - The event that triggered the change. It's `null` when the change comes from a long press of the increment or decrement button.
   * @param value - The committed, parsed number value, or `null` if the value is empty.
   */
  onNumberChange?: (event: SyntheticEvent | null, value: number | null) => void;
  /**
   * Callback to parse the NumberInput value, used with the `format` callback.
   * For high precision or large numbers, consider creating a custom parser/format using a third-party library.   * Return null for empty input.
   */
  parse?: (value: string) => number | null;
  /**
   * The text displayed in a dimmed color when the `NumberInput` value is empty.
   */
  placeholder?: string;
  /**
   * If `true`, the NumberInput is read-only, preventing user edits. The NumberInput is also read-only when the surrounding `FormField` is read-only.
   */
  readOnly?: boolean;
  /**
   * Start adornment component.
   */
  startAdornment?: ReactNode;
  /**
   * The amount to increment or decrement the value by when using the `NumberInput` buttons or Up Arrow and Down Arrow keys.
   * @default 1
   */
  step?: number;
  /**
   * Defines the factor by which the step value is multiplied to determine the maximum increment or decrement when the Shift key
   * is held while pressing the Up Arrow or Down Arrow keys for faster adjustments of the value.
   * @default 2
   */
  stepMultiplier?: number;
  /**
   * Specifies the alignment of the text within the `NumberInput`.
   *
   * @default "left"
   */
  textAlign?: "left" | "center" | "right";
  /**
   * Validation status.
   */
  validationStatus?: FormFieldValidationStatus;
  /**
   * Styling variant.
   * @default "primary"
   */
  variant?: "primary" | "secondary" | "tertiary";
  /**
   * Value of the `NumberInput`, to be used when in a controlled state.
   */
  value?: number | string;
}

export const isOutOfRange = (
  value: number | string,
  min: number,
  max: number,
) => {
  if (typeof value === "string" && !value.length) {
    return true;
  }
  const floatValue =
    typeof value === "string" ? Number.parseFloat(value) : value;
  return Number.isNaN(floatValue) || floatValue > max || floatValue < min;
};

function getNumberPrecision(num: number | string) {
  const numStr = String(num);

  if (numStr.includes("e") || numStr.includes("E")) {
    const [base, exponent] = numStr.split(/[eE]/);
    const decimalPart = base.split(".")[1] || "";
    const precision = decimalPart.length - Number.parseInt(exponent, 10);
    return Math.max(0, precision);
  }

  if (numStr.includes(".")) {
    return numStr.split(".")[1].length;
  }

  return 0;
}

const defaultPattern: NumberInputProps["pattern"] = (inputValue) =>
  /^[+-]?(\d+(\.\d*)?|\.\d*)?$/.test(inputValue);

const defaultDecrement = (
  value: string,
  step: number,
  stepMultiplier: number,
  parse: (v: string) => number | null,
) => {
  const parsedValue = parse(value) ?? 0;
  const decrementStep = step * stepMultiplier;
  return String(parsedValue - decrementStep);
};

const defaultIncrement = (
  value: string,
  step: number,
  stepMultiplier: number,
  parse: (v: string) => number | null,
) => {
  const parsedValue = parse(value) ?? 0;
  const incrementStep = step * stepMultiplier;
  return String(parsedValue + incrementStep);
};

function toFixed(value: number, decimalScale: number) {
  // A pasted value can imply more decimal places than toFixed supports.
  // Rounding to 100 places would turn small values such as 1e-101 into zero.
  return decimalScale > 100
    ? String(value)
    : value.toFixed(Math.max(0, decimalScale));
}

const defaultFormat = (value: string, decimalScale: number): string => {
  const sanitized = value.trim();
  if (!sanitized.length) {
    return "";
  }
  const floatValue = Number.parseFloat(sanitized);
  return Number.isNaN(floatValue)
    ? sanitized
    : toFixed(floatValue, decimalScale);
};

const defaultParse = (value: string, decimalScale: number): number | null => {
  const sanitizedValue = value.trim();
  if (!sanitizedValue.length) {
    return null;
  }
  if (
    sanitizedValue === "." ||
    sanitizedValue === "+" ||
    sanitizedValue === "-"
  ) {
    return 0;
  }
  const floatString = toFixed(Number.parseFloat(value), decimalScale);
  return Number.parseFloat(floatString);
};

export const NumberInput = forwardRef<HTMLDivElement, NumberInputProps>(
  function NumberInput(props, ref) {
    const { className, props: finalProps } = useClassNameInjection(
      "saltNumberInput",
      props,
    );
    const {
      "aria-describedby": ariaDescribedBy,
      "aria-label": ariaLabel,
      "aria-labelledby": ariaLabelledBy,
      "aria-valuetext": ariaValueTextProp,
      bordered,
      clamp,
      step = 1,
      stepMultiplier = 2,
      value: valueProp,
      defaultValue,
      decimalScale = Math.max(
        getNumberPrecision(valueProp ?? defaultValue ?? 0),
        getNumberPrecision(step),
      ),
      disabled,
      emptyReadOnlyMarker = "—",
      endAdornment,
      format = (v: string) => defaultFormat(v, decimalScale),
      hideButtons,
      id,
      pattern = defaultPattern,
      inputProps = {},
      inputRef: inputRefProp,
      max = Number.MAX_SAFE_INTEGER,
      min = Number.MIN_SAFE_INTEGER,
      name,
      onBlur,
      onChange,
      onMouseUp,
      onNumberChange,
      parse = (v: string) => defaultParse(v, decimalScale),
      placeholder,
      readOnly,
      startAdornment,
      decrement = (v, s, m) => defaultDecrement(v, s, m, parse),
      increment = (v, s, m) => defaultIncrement(v, s, m, parse),
      textAlign = "left",
      validationStatus: validationStatusProp,
      variant = "primary",
      ...restProps
    } = finalProps;
    const targetWindow = useWindow();
    useComponentCssInjection({
      testId: "salt-number-input",
      css: numberInputCss,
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

    const isDisabled = disabled || formFieldDisabled;
    const isReadOnly = readOnly || formFieldReadOnly;
    const validationStatus = formFieldValidationStatus ?? validationStatusProp;
    const validationStatusId = useId(id);
    const inputRef = useRef<HTMLInputElement>(null);
    const handleInputRef = useForkRef(inputRefProp, inputRef);

    const {
      "aria-describedby": inputDescribedBy,
      "aria-labelledby": inputLabelledBy,
      className: inputClassName,
      onBlur: inputOnBlur,
      onChange: inputOnChange,
      onFocus: inputOnFocus,
      required: inputRequired,
      onKeyDown: inputOnKeyDown,
      ...restInputProps
    } = inputProps;

    const isRequired = formFieldRequired
      ? ["required", "asterisk"].includes(formFieldRequired)
      : inputRequired;

    const [isFocused, setIsFocused] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const { DecreaseIcon, IncreaseIcon } = useIcon();

    const [value, setValue] = useControlled({
      controlled: valueProp !== undefined ? String(valueProp) : undefined,
      default: String(defaultValue ?? ""),
      name: "NumberInput",
      state: "value",
    });

    const formatNumber = (numericValue: number) => {
      const text = String(numericValue);
      const formatted = format(text);
      // The default pattern cannot edit exponent notation. Expand it if the
      // formatter leaves the number unchanged.
      if (
        pattern === defaultPattern &&
        formatted === text &&
        text.includes("e-")
      ) {
        return numericValue.toLocaleString("en-US", {
          useGrouping: false,
          maximumSignificantDigits: 17,
        });
      }
      return formatted;
    };

    // Committed values are complete numbers, created through blur or increment/decrement, not partial entries such as "0." created by input/onChange.
    const lastCommitValue = useRef<string>(value);
    const commit = (
      event: SyntheticEvent | null,
      newNumber: number | null,
      newInputValue: string,
    ) => {
      let safeNumber = newNumber;
      if (safeNumber !== null && !Number.isNaN(safeNumber)) {
        safeNumber = Math.max(
          Number.MIN_SAFE_INTEGER,
          Math.min(Number.MAX_SAFE_INTEGER, safeNumber),
        );
        if (clamp) {
          safeNumber = Math.max(min, Math.min(max, safeNumber));
        }
      } else {
        // If not a valid number, treat as null
        safeNumber = null;
      }
      const commitValue =
        safeNumber !== null ? formatNumber(safeNumber) : newInputValue;
      if (commitValue !== value) {
        setValue(commitValue);
        onChange?.(event, commitValue);
      }
      if (lastCommitValue.current !== commitValue) {
        onNumberChange?.(event, safeNumber);
        lastCommitValue.current = commitValue;
      }
    };

    const handleBlur = (event: FocusEvent<HTMLInputElement>) => {
      setIsFocused(false);
      onBlur?.(event);
    };

    const handleInputBlur = (event: FocusEvent<HTMLInputElement>) => {
      setIsEditing(false);
      inputOnBlur?.(event);
      const parsedValue = parse(value);
      commit(event, parsedValue, value);
    };

    const handleInputFocus = (event: FocusEvent<HTMLInputElement>) => {
      setIsEditing(false);
      inputOnFocus?.(event);
    };

    const handleInputChange = (event: ChangeEvent<HTMLInputElement>) => {
      const inputValue = event.currentTarget.value;
      inputOnChange?.(event);

      if (!inputValue.length) {
        setValue("");
        onChange?.(event, "");
        return;
      }
      const validValue = pattern ? pattern(inputValue) : true;

      if (validValue) {
        setIsEditing(true);
        onChange?.(event, inputValue);
        setValue(inputValue);
      } else {
        event.preventDefault();
      }
    };

    const parsed = parse(value);
    let floatValue = parsed ?? 0;
    floatValue = Math.max(
      Number.MIN_SAFE_INTEGER,
      Math.min(Number.MAX_SAFE_INTEGER, floatValue),
    );
    if (clamp) {
      floatValue = Math.max(min, Math.min(max, floatValue));
    }

    const decrementValue = (event?: SyntheticEvent, block?: boolean) => {
      const validValue = parse(value) ?? 0;
      if (Number.isNaN(validValue)) {
        return;
      }
      const newValue = decrement(
        String(validValue),
        step,
        block ? stepMultiplier : 1,
      );
      const parsedValue = parse(newValue);
      commit(event ?? null, parsedValue, newValue);
    };

    const activateDecrement = useLongPressPointerAction(
      decrementValue,
      floatValue <= min,
    );

    const incrementValue = (event?: SyntheticEvent, block?: boolean) => {
      const validValue = parse(value) ?? 0;
      if (Number.isNaN(validValue)) {
        return;
      }
      const newValue = increment(
        String(validValue),
        step,
        block ? stepMultiplier : 1,
      );
      const parsedValue = parse(newValue);
      commit(event ?? null, parsedValue, newValue);
    };

    const activateIncrement = useLongPressPointerAction(
      incrementValue,
      floatValue >= max,
    );

    useEffect(() => {
      if (isFocused) {
        inputRef.current?.focus();
      }
    }, [isFocused]);

    const handleInputKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
      switch (event.key) {
        case "ArrowUp": {
          event.preventDefault();
          const block = event.shiftKey;
          incrementValue(event, block);
          break;
        }
        case "ArrowDown": {
          event.preventDefault();
          const block = event.shiftKey;
          decrementValue(event, block);
          break;
        }
        case "Home": {
          event.preventDefault();
          const newValue = String(min);
          commit(event, min, newValue);
          break;
        }
        case "End": {
          event.preventDefault();
          const newValue = String(max);
          commit(event, max, newValue);
          break;
        }
        case "PageUp": {
          event.preventDefault();
          incrementValue(event, true);
          break;
        }
        case "PageDown": {
          event.preventDefault();
          decrementValue(event, true);
          break;
        }
      }
      inputOnKeyDown?.(event);
    };

    const handleIncrementPointerDown = (
      event: PointerEvent,
      disableIncrement: boolean,
    ) => {
      event.preventDefault();
      if (!disableIncrement) {
        setIsEditing(false);
        activateIncrement(event);
      } else if (inputRef.current) {
        inputRef.current.select();
      }
    };

    const handleDecrementPointerDown = (
      event: PointerEvent,
      disableDecrement: boolean,
    ) => {
      event.preventDefault();
      if (!disableDecrement) {
        setIsEditing(false);
        activateDecrement(event);
      } else if (inputRef.current) {
        inputRef.current.select();
      }
    };

    const handleContainerMouseUp: MouseEventHandler<HTMLDivElement> = (
      event,
    ) => {
      setIsFocused(true);
      onMouseUp?.(event);
    };

    let renderedValue: string;
    if (isEditing) {
      renderedValue = value;
    } else if (!value?.length) {
      renderedValue = "";
    } else {
      renderedValue = Number.isNaN(floatValue)
        ? format(value)
        : formatNumber(floatValue);
    }

    // While typing, expose the draft before rounding or clamping on blur.
    const draftValue = finalProps.parse ? parsed : Number.parseFloat(value);
    const currentValue = isEditing ? draftValue : floatValue;
    // aria-valuenow must stay within the advertised bounds. aria-valuetext
    // carries the full draft, including values outside those bounds.
    const accessibleValue =
      currentValue !== null && Number.isFinite(currentValue)
        ? Math.max(min, Math.min(max, currentValue))
        : undefined;
    const disableDecrement = isDisabled || floatValue - step < min;
    const disableIncrement = isDisabled || floatValue + step > max;
    return (
      <div
        className={clsx(
          withBaseName(),
          withBaseName(variant),
          {
            [withBaseName("focused")]: isFocused,
            [withBaseName("disabled")]: isDisabled,
            [withBaseName("readOnly")]: isReadOnly,
            [withBaseName("hiddenButtons")]: hideButtons,
            [withBaseName(validationStatus || "")]: validationStatus,
            [withBaseName("bordered")]: bordered,
          },
          className,
        )}
        onBlur={handleBlur}
        onMouseUp={handleContainerMouseUp}
        {...restProps}
        ref={ref}
      >
        {startAdornment && (
          <div className={withBaseName("startAdornmentContainer")}>
            {startAdornment}
          </div>
        )}
        {/* biome-ignore lint/a11y/useAriaPropsSupportedByRole: Biome can't detect the role is determined by variable, aria-valuemax is only used when the role is appropriate. */}
        <input
          aria-describedby={mergeAriaIds(
            formFieldDescribedBy,
            inputDescribedBy,
            ariaDescribedBy,
          )}
          aria-labelledby={mergeAriaIds(
            formFieldLabelledBy,
            inputLabelledBy,
            ariaLabelledBy,
          )}
          aria-invalid={
            !isReadOnly && renderedValue.length
              ? isOutOfRange(currentValue ?? floatValue, min, max) ||
                validationStatus === "error"
              : undefined
          }
          aria-label={ariaLabel}
          className={clsx(
            withBaseName("input"),
            withBaseName(`inputTextAlign${capitalize(textAlign)}`),
            inputClassName,
          )}
          disabled={isDisabled}
          name={name}
          onBlur={handleInputBlur}
          onChange={handleInputChange}
          onFocus={handleInputFocus}
          onKeyDown={isReadOnly ? undefined : handleInputKeyDown}
          placeholder={placeholder}
          readOnly={isReadOnly}
          aria-readonly={isReadOnly ? "true" : undefined}
          ref={handleInputRef}
          required={isRequired}
          aria-valuemax={!isReadOnly && renderedValue.length ? max : undefined}
          aria-valuemin={!isReadOnly && renderedValue.length ? min : undefined}
          aria-valuenow={
            !isReadOnly && renderedValue.length ? accessibleValue : undefined
          }
          aria-valuetext={
            !isReadOnly
              ? renderedValue.length
                ? (ariaValueTextProp ?? renderedValue)
                : "Empty"
              : undefined
          }
          // Workaround to have readonly conveyed by screen readers (https://github.com/jpmorganchase/salt-ds/issues/4586)
          role={isReadOnly ? "textbox" : "spinbutton"}
          tabIndex={isDisabled ? -1 : 0}
          value={
            isReadOnly && renderedValue.length === 0
              ? emptyReadOnlyMarker
              : renderedValue
          }
          {...restInputProps}
        />
        <div className={withBaseName("activationIndicator")} />
        {!isDisabled && validationStatus && (
          <StatusAdornment status={validationStatus} id={validationStatusId} />
        )}
        {endAdornment && (
          <div className={withBaseName("endAdornmentContainer")}>
            {endAdornment}
          </div>
        )}
        {!isReadOnly && (
          <div className={clsx(withBaseName("buttonContainer"))}>
            <Button
              aria-hidden={true}
              appearance="transparent"
              tabIndex={-1}
              disabled={disableIncrement}
              className={withBaseName("increment")}
              onPointerDown={(event) =>
                handleIncrementPointerDown(event, disableIncrement)
              }
            >
              <IncreaseIcon aria-hidden />
            </Button>
            <Button
              aria-hidden={true}
              appearance="transparent"
              tabIndex={-1}
              disabled={disableDecrement}
              className={withBaseName("decrement")}
              onPointerDown={(event) =>
                handleDecrementPointerDown(event, disableDecrement)
              }
            >
              <DecreaseIcon aria-hidden />
            </Button>
          </div>
        )}
      </div>
    );
  },
);
