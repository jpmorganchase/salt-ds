import { useComponentCssInjection } from "@salt-ds/styles";
import { useWindow } from "@salt-ds/window";
import { clsx } from "clsx";
import {
  type ChangeEventHandler,
  type ComponentPropsWithoutRef,
  type FocusEventHandler,
  forwardRef,
  type InputHTMLAttributes,
  type ReactNode,
  type Ref,
  useRef,
} from "react";
import { useFormFieldProps } from "../form-field-context";
import type { AdornmentValidationStatus } from "../status-adornment";
import type { DataAttributes } from "../types";
import {
  makePrefixer,
  useControlled,
  useForkRef,
  useIsomorphicLayoutEffect,
} from "../utils";
import { mergeAriaIds } from "../utils/mergeAriaIds";
import checkboxCss from "./Checkbox.css";
import { CheckboxIcon } from "./CheckboxIcon";
import { useCheckboxGroup } from "./internal/useCheckboxGroup";

const withBaseName = makePrefixer("saltCheckbox");
export interface CheckboxProps
  extends Omit<
    ComponentPropsWithoutRef<"label">,
    "onChange" | "onBlur" | "onFocus"
  > {
  /**
   * If `true`, the checkbox will be checked.
   */
  checked?: boolean;
  /**
   * If `true`, the checkbox is checked initially. Use when the component is
   * uncontrolled. It's ignored when `checked` is set.
   */
  defaultChecked?: boolean;
  /**
   * If `true`, the checkbox will be disabled.
   */
  disabled?: boolean;
  /**
   * If `true`, the checkbox will be in the error state.
   * @deprecated since 1.8.0-rc.2. Use `validationStatus="error"` instead.
   */
  error?: boolean;
  /**
   * If `true`, the checkbox appears indeterminate. A `data-indeterminate`
   * attribute is set on the `input` element.
   */
  indeterminate?: boolean;
  /**
   * Props applied to the `input` element.
   */
  inputProps?: Partial<InputHTMLAttributes<HTMLInputElement>> & DataAttributes;
  /**
   * Used to access the hidden `<input>` element.
   */
  inputRef?: Ref<HTMLInputElement>;
  /**
   * The label to be shown next to the checkbox.
   */
  label?: ReactNode;
  /**
   * The name applied to the input.
   */
  name?: string;
  /**
   * Callback fired when the checkbox loses focus.
   */
  onBlur?: FocusEventHandler<HTMLInputElement>;
  /**
   * Callback fired when the checked state changes.
   */
  onChange?: ChangeEventHandler<HTMLInputElement>;
  /**
   * Callback fired when the checkbox gains focus.
   */
  onFocus?: FocusEventHandler<HTMLInputElement>;
  /**
   * If `true`, the checkbox is read-only. It's also read-only when the surrounding `FormField` or `CheckboxGroup` is read-only.
   */
  readOnly?: boolean;
  /**
   * The value of the checkbox.
   */
  value?: string;
  /**
   * Validation status, one of "warning" | "error" | "success"
   *
   * Checkbox has styling variants for "error" and "warning".
   * No visual styling will be applied on "success" variant.
   */
  validationStatus?: AdornmentValidationStatus;
}

export const Checkbox = forwardRef<HTMLLabelElement, CheckboxProps>(
  function Checkbox(
    {
      "aria-describedby": ariaDescribedBy,
      "aria-label": ariaLabel,
      "aria-labelledby": ariaLabelledBy,
      checked: checkedProp,
      className,
      defaultChecked,
      disabled: disabledProp,
      error,
      indeterminate,
      inputProps = {},
      inputRef: inputRefProp,
      label,
      name: nameProp,
      onBlur,
      onChange,
      onFocus,
      value,
      validationStatus: validationStatusProp,
      readOnly: readOnlyProp,
      ...rest
    },
    ref,
  ) {
    const targetWindow = useWindow();
    useComponentCssInjection({
      testId: "salt-checkbox",
      css: checkboxCss,
      window: targetWindow,
    });
    const checkboxGroup = useCheckboxGroup();
    const name = nameProp ?? checkboxGroup?.name;

    const {
      "aria-describedby": inputDescribedBy,
      "aria-labelledby": inputLabelledBy,
      className: inputClassName,
      onChange: inputOnChange,
      ...restInputProps
    } = inputProps;

    const checkboxGroupChecked =
      checkedProp ??
      (checkboxGroup?.checkedValues && value
        ? checkboxGroup.checkedValues.includes(value)
        : checkedProp);

    const [checked, setChecked] = useControlled({
      controlled: checkboxGroupChecked,
      default: Boolean(defaultChecked),
      name: "Checkbox",
      state: "checked",
    });

    const {
      a11yProps: formFieldA11yProps,
      disabled: formFieldDisabled,
      readOnly: formFieldReadOnly,
      validationStatus: formFieldValidationStatus,
    } = useFormFieldProps();

    const disabled =
      checkboxGroup?.disabled || formFieldDisabled || disabledProp;
    const readOnly =
      checkboxGroup?.readOnly || formFieldReadOnly || readOnlyProp;
    const validationStatus = !disabled
      ? (checkboxGroup?.validationStatus ??
        formFieldValidationStatus ??
        validationStatusProp)
      : undefined;

    const inputRef = useRef<HTMLInputElement>(null);
    const handleInputRef = useForkRef(inputRefProp, inputRef);

    const handleChange: ChangeEventHandler<HTMLInputElement> = (event) => {
      // Workaround for https://github.com/facebook/react/issues/9023
      if (event.nativeEvent.defaultPrevented || readOnly) {
        return;
      }

      const value = event.target.checked;
      setChecked(value);
      onChange?.(event);
      inputOnChange?.(event);
      checkboxGroup?.onChange?.(event);
    };

    useIsomorphicLayoutEffect(() => {
      if (inputRef.current != null) {
        inputRef.current.indeterminate = indeterminate ?? false;
      }
    }, [indeterminate]);

    return (
      <label
        className={clsx(
          withBaseName(),
          {
            [withBaseName("disabled")]: disabled,
            [withBaseName("readOnly")]: readOnly,
            [withBaseName("error")]: error /* **Deprecated** */,
            [withBaseName(validationStatus ?? "")]: validationStatus,
          },
          className,
        )}
        ref={ref}
        {...rest}
      >
        <input
          aria-label={ariaLabel}
          aria-readonly={readOnly || undefined}
          aria-describedby={mergeAriaIds(
            checkboxGroup === undefined
              ? formFieldA11yProps?.["aria-describedby"]
              : undefined,
            inputDescribedBy,
            ariaDescribedBy,
          )}
          aria-labelledby={mergeAriaIds(
            checkboxGroup === undefined
              ? formFieldA11yProps?.["aria-labelledby"]
              : undefined,
            inputLabelledBy,
            ariaLabelledBy,
          )}
          name={name}
          value={value}
          checked={checked}
          className={clsx(withBaseName("input"), inputClassName)}
          data-indeterminate={indeterminate}
          defaultChecked={defaultChecked}
          disabled={disabled}
          readOnly={readOnly}
          onBlur={onBlur}
          onChange={handleChange}
          onFocus={onFocus}
          type="checkbox"
          ref={handleInputRef}
          {...restInputProps}
        />
        <CheckboxIcon
          checked={checked}
          readOnly={readOnly}
          indeterminate={indeterminate}
          validationStatus={validationStatus}
          error={error}
        />
        {label}
      </label>
    );
  },
);
