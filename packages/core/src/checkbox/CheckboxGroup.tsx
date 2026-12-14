import { useComponentCssInjection } from "@salt-ds/styles";
import { useWindow } from "@salt-ds/window";
import { clsx } from "clsx";
import {
  type ChangeEvent,
  type ChangeEventHandler,
  type ComponentPropsWithoutRef,
  forwardRef,
} from "react";
import { useFormFieldProps } from "../form-field-context";
import type { AdornmentValidationStatus } from "../status-adornment";
import { makePrefixer, useControlled } from "../utils";
import { mergeAriaIds } from "../utils/mergeAriaIds";
import checkboxGroupCss from "./CheckboxGroup.css";
import { CheckboxGroupContext } from "./internal/CheckboxGroupContext";

export interface CheckboxGroupProps
  extends Omit<ComponentPropsWithoutRef<"fieldset">, "onChange"> {
  /**
   * The current checked options.
   */
  checkedValues?: string[];
  /**
   * The default selected options for un-controlled component.
   */
  defaultCheckedValues?: string[];
  /**
   * Display group of elements in a compact row.
   */
  direction?: "horizontal" | "vertical";
  /**
   * If `true`, the checkbox group is disabled. The group is also disabled when
   * the surrounding `FormField` is disabled.
   */
  disabled?: boolean;
  /**
   * The name used to reference the value of the control.
   */
  name?: string;
  /**
   * Callback fired when a checkbox is clicked.
   * `event.target.value` returns the value of the checkbox that was clicked.
   */
  onChange?: ChangeEventHandler<HTMLInputElement>;
  /**
   * If `true`, the component is read only.
   */
  readOnly?: boolean;
  /**
   * If `true`, the checkboxes wrap onto the next line. Otherwise, the text in
   * each checkbox's label wraps to fit within the container. Only applies when
   * `direction` is `"horizontal"`.
   */
  wrap?: boolean;
  /**
   * Validation status.
   */
  validationStatus?: AdornmentValidationStatus;
}

const withBaseName = makePrefixer("saltCheckboxGroup");

export const CheckboxGroup = forwardRef<
  HTMLFieldSetElement,
  CheckboxGroupProps
>(function CheckboxGroup(
  {
    "aria-labelledby": ariaLabelledBy,
    "aria-describedby": ariaDescribedBy,
    checkedValues: checkedValuesProp,
    defaultCheckedValues = [],
    children,
    className,
    disabled: disabledProp,
    direction = "vertical",
    name,
    onChange,
    readOnly: readOnlyProp,
    wrap,
    validationStatus: validationStatusProp,
    ...other
  },
  ref,
) {
  const targetWindow = useWindow();
  useComponentCssInjection({
    testId: "salt-checkbox-group",
    css: checkboxGroupCss,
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

  const [checkedValues, setCheckedValues] = useControlled({
    controlled: checkedValuesProp,
    default: defaultCheckedValues,
    name: "CheckboxGroup",
    state: "checkedValues",
  });

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const name = event.target.value;
    setCheckedValues((oldValues: string[] = []) => {
      const isSelected = oldValues.includes(name);

      return isSelected
        ? oldValues.filter((value) => value !== name)
        : oldValues.concat(name);
    });

    onChange?.(event);
  };

  return (
    <fieldset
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
      ref={ref}
      {...other}
    >
      <CheckboxGroupContext.Provider
        value={{
          disabled,
          name,
          onChange: handleChange,
          checkedValues,
          readOnly,
          validationStatus,
        }}
      >
        {children}
      </CheckboxGroupContext.Provider>
    </fieldset>
  );
});
