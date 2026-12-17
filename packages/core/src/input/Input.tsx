import {
  useClassNameInjection,
  useComponentCssInjection,
} from "@salt-ds/styles";
import { useWindow } from "@salt-ds/window";
import { clsx } from "clsx";
import {
  type ChangeEventHandler,
  type ComponentPropsWithoutRef,
  type FocusEvent,
  forwardRef,
  type InputHTMLAttributes,
  type ReactNode,
  type Ref,
  useState,
} from "react";
import {
  type FormFieldValidationStatus,
  useFormFieldProps,
} from "../form-field-context";
import { StatusAdornment } from "../status-adornment";
import type { DataAttributes } from "../types";
import { makePrefixer, useControlled } from "../utils";
import { mergeAriaIds } from "../utils/mergeAriaIds";

import inputCss from "./Input.css";

const withBaseName = makePrefixer("saltInput");

export interface InputProps
  extends Omit<ComponentPropsWithoutRef<"div">, "defaultValue" | "onChange">,
    Pick<
      ComponentPropsWithoutRef<"input">,
      "disabled" | "value" | "defaultValue" | "placeholder"
    > {
  /**
   * The text shown when the input is read-only and has no value. Use `""` to
   * show nothing.
   * @default "—"
   */
  emptyReadOnlyMarker?: string;
  /**
   * End adornment component.
   */
  endAdornment?: ReactNode;
  /**
   * Props applied to the `input` element, such as its [attributes](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input#Attributes).
   */
  inputProps?: Partial<InputHTMLAttributes<HTMLInputElement>> & DataAttributes;
  /**
   * Optional ref for the input component.
   */
  inputRef?: Ref<HTMLInputElement>;
  /**
   * The name applied to the input.
   */
  name?: string;
  /**
   * Callback fired when the user edits the `input` element. If supplied, `inputProps.onChange` runs first.
   */
  onChange?: ChangeEventHandler<HTMLInputElement>;
  /**
   * If `true`, the component is read only.
   */
  readOnly?: boolean;
  /**
   * Start adornment component.
   */
  startAdornment?: ReactNode;
  /**
   * Alignment of text within the container.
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
   * If `true`, the input has a full border.
   */
  bordered?: boolean;
}

function isEmptyReadOnlyValue(
  value: InputProps["value"] | InputProps["defaultValue"],
) {
  return (
    value == null ||
    value === "" ||
    (Array.isArray(value) && value.length === 0)
  );
}

export const Input = forwardRef<HTMLDivElement, InputProps>(
  function Input(props, ref) {
    const { className, props: finalProps } = useClassNameInjection(
      "saltInput",
      props,
    );
    const {
      "aria-activedescendant": ariaActiveDescendant,
      "aria-describedby": ariaDescribedBy,
      "aria-expanded": ariaExpanded,
      "aria-label": ariaLabel,
      "aria-labelledby": ariaLabelledBy,
      "aria-owns": ariaOwns,
      disabled,
      emptyReadOnlyMarker = "—",
      endAdornment,
      id,
      inputProps = {},
      inputRef,
      name,
      onChange,
      placeholder,
      readOnly: readOnlyProp,
      role,
      startAdornment,
      style,
      textAlign = "left",
      value: valueProp,
      defaultValue: defaultValueProp = valueProp === undefined ? "" : undefined,
      validationStatus: validationStatusProp,
      variant = "primary",
      bordered = false,
      ...other
    } = finalProps;

    const targetWindow = useWindow();
    useComponentCssInjection({
      testId: "salt-input",
      css: inputCss,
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

    const restA11yProps = {
      "aria-activedescendant": ariaActiveDescendant,
      "aria-expanded": ariaExpanded,
      "aria-label": ariaLabel,
      "aria-owns": ariaOwns,
    };

    const isDisabled = disabled || formFieldDisabled;
    const isReadOnly = readOnlyProp || formFieldReadOnly;
    const validationStatus = formFieldValidationStatus ?? validationStatusProp;

    const [focused, setFocused] = useState(false);

    const isValueEmptyReadOnly = isReadOnly && isEmptyReadOnlyValue(valueProp);
    const isDefaultValueEmptyReadOnly =
      isReadOnly && isEmptyReadOnlyValue(defaultValueProp);
    const controlledValue =
      valueProp === undefined
        ? undefined
        : isValueEmptyReadOnly
          ? emptyReadOnlyMarker
          : valueProp;
    const defaultValue = isDefaultValueEmptyReadOnly
      ? emptyReadOnlyMarker
      : defaultValueProp;

    const {
      "aria-describedby": inputDescribedBy,
      "aria-labelledby": inputLabelledBy,
      onBlur,
      onChange: inputOnChange,
      onFocus,
      required: inputPropsRequired,
      ...restInputProps
    } = inputProps;

    const isRequired = formFieldRequired
      ? ["required", "asterisk"].includes(formFieldRequired)
      : inputPropsRequired;

    const [value, setValue] = useControlled({
      controlled: controlledValue,
      default: defaultValue,
      name: "Input",
      state: "value",
    });

    const handleChange: ChangeEventHandler<HTMLInputElement> = (event) => {
      setValue(event.currentTarget.value);
      inputOnChange?.(event);
      if (!event.isPropagationStopped()) {
        onChange?.(event);
      }
    };

    const handleBlur = (event: FocusEvent<HTMLInputElement>) => {
      onBlur?.(event);
      setFocused(false);
    };

    const handleFocus = (event: FocusEvent<HTMLInputElement>) => {
      onFocus?.(event);
      setFocused(true);
    };

    const inputStyle = {
      "--input-textAlign": textAlign,
      ...style,
    };

    return (
      <div
        className={clsx(
          withBaseName(),
          withBaseName(variant),
          {
            [withBaseName("focused")]: !isDisabled && focused,
            [withBaseName("disabled")]: isDisabled,
            [withBaseName("readOnly")]: isReadOnly,
            [withBaseName(validationStatus || "")]: validationStatus,
            [withBaseName("bordered")]: bordered,
          },
          className,
        )}
        ref={ref}
        style={inputStyle}
        {...other}
      >
        {startAdornment && (
          <div className={withBaseName("startAdornmentContainer")}>
            {startAdornment}
          </div>
        )}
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
          className={clsx(withBaseName("input"), inputProps?.className)}
          disabled={isDisabled}
          id={id}
          name={name}
          readOnly={isReadOnly}
          ref={inputRef}
          role={role}
          tabIndex={isDisabled ? -1 : 0}
          onBlur={handleBlur}
          onChange={handleChange}
          onFocus={!isDisabled ? handleFocus : undefined}
          placeholder={placeholder}
          value={value}
          {...restA11yProps}
          {...restInputProps}
          required={isRequired}
        />
        {!isDisabled && validationStatus && (
          <StatusAdornment status={validationStatus} />
        )}
        {endAdornment && (
          <div className={withBaseName("endAdornmentContainer")}>
            {endAdornment}
          </div>
        )}
        <div className={withBaseName("activationIndicator")} />
      </div>
    );
  },
);
