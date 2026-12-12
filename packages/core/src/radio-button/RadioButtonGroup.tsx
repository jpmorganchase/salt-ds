import { useComponentCssInjection } from "@salt-ds/styles";
import { useWindow } from "@salt-ds/window";
import { clsx } from "clsx";
import {
  type ChangeEventHandler,
  type ComponentPropsWithoutRef,
  forwardRef,
} from "react";
import { useFormFieldProps } from "../form-field-context";
import { makePrefixer, useControlled, useId } from "../utils";
import { mergeAriaIds } from "../utils/mergeAriaIds";
import { RadioGroupContext } from "./internal/RadioGroupContext";
import radioButtonGroupCss from "./RadioButtonGroup.css";

const withBaseName = makePrefixer("saltRadioButtonGroup");

export interface RadioButtonGroupProps
  extends Omit<ComponentPropsWithoutRef<"fieldset">, "onChange"> {
  /**
   * Set the selected value when initialized.
   */
  defaultValue?: string;
  /**
   * Set the group direction.
   */
  direction?: "horizontal" | "vertical";
  /**
   * If `true`, the radio button group is disabled. The group is also disabled when the surrounding `FormField` is disabled.
   */
  disabled?: boolean;
  /**
   * If `true`, the radio buttons wrap onto the next line. Otherwise, the text in
   * each radio button's label wraps to fit within the container. Only applies
   * when `direction` is `"horizontal"`.
   * @default true
   */
  wrap?: boolean;
  /**
   * The name to be set on each radio button within the group. If not set, then one will be generated for you.
   */
  name?: string;
  /**
   * Callback fired when the selected radio button changes.
   */
  onChange?: ChangeEventHandler<HTMLInputElement>;
  /**
   * If `true`, the radio button group is read-only. The group is also read-only when the surrounding `FormField` is read-only.
   */
  readOnly?: boolean;
  /**
   * The value of the radio group, required for a controlled component.
   */
  value?: string;
  /**
   * Validation status.
   */
  validationStatus?: "error" | "warning";
}

export const RadioButtonGroup = forwardRef<
  HTMLFieldSetElement,
  RadioButtonGroupProps
>(function RadioButtonGroup(props, ref) {
  const {
    "aria-labelledby": ariaLabelledBy,
    "aria-describedby": ariaDescribedBy,
    children,
    className,
    defaultValue,
    direction = "vertical",
    disabled: disabledProp,
    wrap = true,
    name: nameProp,
    onChange,
    readOnly: readOnlyProp,
    value: valueProp,
    validationStatus: validationStatusProp,
    ...rest
  } = props;

  const targetWindow = useWindow();
  useComponentCssInjection({
    testId: "salt-radio-button-group",
    css: radioButtonGroupCss,
    window: targetWindow,
  });

  const {
    a11yProps,
    disabled: formFieldDisabled,
    readOnly: formFieldReadOnly,
    validationStatus: formFieldValidationStatus,
  } = useFormFieldProps();

  const disabled = formFieldDisabled || disabledProp;
  const readOnly = formFieldReadOnly || readOnlyProp;
  const validationStatus = formFieldValidationStatus ?? validationStatusProp;

  const [value, setStateValue] = useControlled({
    controlled: valueProp,
    default: defaultValue,
    state: "value",
    name: "RadioButtonGroup",
  });

  const handleChange: ChangeEventHandler<HTMLInputElement> = (event) => {
    setStateValue(event.target.value);
    onChange?.(event);
  };

  const name = useId(nameProp);

  return (
    <fieldset
      role="radiogroup"
      aria-readonly={readOnly}
      aria-labelledby={mergeAriaIds(
        a11yProps?.["aria-labelledby"],
        ariaLabelledBy,
      )}
      aria-describedby={mergeAriaIds(
        a11yProps?.["aria-describedby"],
        ariaDescribedBy,
      )}
      className={clsx(
        withBaseName(),
        withBaseName(direction),
        {
          [withBaseName("noWrap")]: !wrap,
        },
        className,
      )}
      data-testid="radio-button-group"
      ref={ref}
      {...rest}
    >
      <RadioGroupContext.Provider
        value={{
          disabled,
          name,
          onChange: handleChange,
          readOnly,
          validationStatus,
          value,
        }}
      >
        {children}
      </RadioGroupContext.Provider>
    </fieldset>
  );
});
