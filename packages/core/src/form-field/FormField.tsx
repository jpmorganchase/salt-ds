import { useComponentCssInjection } from "@salt-ds/styles";
import { useWindow } from "@salt-ds/window";
import { clsx } from "clsx";
import {
  Children,
  Fragment,
  forwardRef,
  type HTMLAttributes,
  isValidElement,
  type ReactNode,
  useRef,
  useState,
} from "react";
import {
  FormFieldContext,
  type FormFieldValidationStatus,
} from "../form-field-context";
import { capitalize, makePrefixer, useForkRef, useId } from "../utils";

import formFieldCss from "./FormField.css";
import { FormFieldHelperText } from "./FormFieldHelperText";
import { FormFieldLabel } from "./FormFieldLabel";

export type FormFieldLabelPlacement = "top" | "left" | "right";

export interface FormFieldProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * If `true`, the field will be disabled.
   */
  disabled?: boolean;
  /**
   * Location of the label relative to the control.
   *
   * Either `"top"`, `"left"` or `"right"`.
   * @default "top"
   */
  labelPlacement?: FormFieldLabelPlacement;
  /**
   * If `true`, the field will be read-only.
   */
  readOnly?: boolean;
  /**
   * The ID used in the IDs of the form field's `FormFieldLabel`, `label-{id}`,
   * and `FormFieldHelperText`, `helperText-{id}`. It isn't applied to the form
   * field's element. When not set, an ID is generated.
   */
  id?: string;
  /**
   * Displays necessity on label.
   */
  necessity?: "required" | "optional" | "asterisk";
  /**
   * Validation status.
   */
  validationStatus?: FormFieldValidationStatus;
}

const withBaseName = makePrefixer("saltFormField");

function hasFormFieldControls(children: ReactNode): boolean {
  return Children.toArray(children).some((child) => {
    if (!isValidElement<{ children?: ReactNode }>(child)) {
      return true;
    }

    if (child.type === Fragment) {
      return hasFormFieldControls(child.props.children);
    }

    return child.type !== FormFieldLabel && child.type !== FormFieldHelperText;
  });
}

export const FormField = forwardRef<HTMLDivElement, FormFieldProps>(
  function FormField(
    {
      children,
      className,
      disabled = false,
      id: idProp,
      labelPlacement = "top",
      necessity,
      readOnly = false,
      validationStatus,
      ...restProps
    },
    ref,
  ) {
    const targetWindow = useWindow();
    useComponentCssInjection({
      testId: "salt-form-field",
      css: formFieldCss,
      window: targetWindow,
    });

    const formFieldRef = useRef<HTMLDivElement>(null);
    const handleRef = useForkRef(ref, formFieldRef);

    const formId = useId(idProp);
    const hasControls = hasFormFieldControls(children);

    const [registeredLabelId, setLabelId] = useState<string>();
    const [registeredHelperTextId, setHelperTextId] = useState<string>();

    const labelId =
      registeredLabelId ?? (formId ? `label-${formId}` : undefined);
    const helperTextId =
      registeredHelperTextId ?? (formId ? `helperText-${formId}` : undefined);

    return (
      <div
        ref={handleRef}
        className={clsx(
          withBaseName(),
          {
            [withBaseName("disabled")]: disabled,
            [withBaseName("hasControls")]: hasControls,
            [withBaseName(`label${capitalize(labelPlacement)}`)]:
              labelPlacement,
          },
          className,
        )}
        {...restProps}
      >
        <FormFieldContext.Provider
          value={{
            a11yProps: {
              "aria-labelledby": labelId,
              "aria-describedby": helperTextId,
            },
            disabled,
            necessity,
            readOnly,
            validationStatus,
            formFieldRef,
            setLabelId,
            setHelperTextId,
          }}
        >
          {children}
        </FormFieldContext.Provider>
      </div>
    );
  },
);
