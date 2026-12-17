import { useComponentCssInjection } from "@salt-ds/styles";
import { useWindow } from "@salt-ds/window";
import { clsx } from "clsx";
import {
  type ChangeEventHandler,
  type ComponentPropsWithoutRef,
  type FocusEvent,
  type ForwardedRef,
  forwardRef,
  type InputHTMLAttributes,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  type Ref,
  type SyntheticEvent,
  useRef,
  useState,
} from "react";
import {
  type FormFieldValidationStatus,
  useFormFieldProps,
} from "../form-field-context";
import { Pill } from "../pill";
import { useIcon } from "../semantic-icon-provider";
import { StatusAdornment } from "../status-adornment";
import type { DataAttributes } from "../types";
import { makePrefixer, useControlled, useForkRef, useId } from "../utils";
import { mergeAriaIds } from "../utils/mergeAriaIds";
import pillInputCss from "./PillInput.css";
import { useTruncatePills } from "./useTruncatePills";

const withBaseName = makePrefixer("saltPillInput");

export interface PillInputProps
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
   * The tokens to display in the input.
   */
  pills?: string[];
  /**
   * Callback fired when the user removes a pill by clicking it, by pressing Backspace or Delete while it's focused, or by pressing Backspace at the start of the input, which removes the last pill. Update `pills` to remove it.
   * @param index - The index of the removed pill in `pills`.
   */
  onPillRemove?: (event: SyntheticEvent, index: number) => void;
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
   * If `true`, the pills don't show a close icon, and clicking a pill doesn't call
   * `onPillRemove`. Pressing Backspace or Delete on a focused pill, or Backspace
   * at the start of the input, still calls it.
   */
  hidePillClose?: boolean;
  /**
   * If `true`, the pills stay on one line, and the pills that don't fit are replaced with an overflow indicator.
   */
  truncate?: boolean;
  /**
   * If `true`, the pill input has a full border.
   */
  bordered?: boolean;
}

function isEmptyReadOnlyValue(
  value: PillInputProps["value"] | PillInputProps["defaultValue"],
) {
  return (
    value == null ||
    value === "" ||
    (Array.isArray(value) && value.length === 0)
  );
}

export const PillInput = forwardRef(function PillInput(
  {
    "aria-activedescendant": ariaActiveDescendant,
    "aria-describedby": ariaDescribedBy,
    "aria-expanded": ariaExpanded,
    "aria-label": ariaLabel,
    "aria-labelledby": ariaLabelledBy,
    "aria-owns": ariaOwns,
    className: classNameProp,
    disabled,
    emptyReadOnlyMarker = "—",
    endAdornment,
    hidePillClose,
    id: idProp,
    inputProps = {},
    inputRef: inputRefProp,
    name,
    onChange,
    placeholder,
    pills = [],
    onPillRemove,
    readOnly: readOnlyProp,
    role,
    startAdornment,
    style,
    textAlign = "left",
    value: valueProp,
    defaultValue: defaultValueProp = valueProp === undefined ? "" : undefined,
    validationStatus: validationStatusProp,
    variant = "primary",
    truncate,
    bordered = false,
    ...other
  }: PillInputProps,
  ref: ForwardedRef<HTMLDivElement>,
) {
  const targetWindow = useWindow();
  const { OverflowIcon, CloseIcon } = useIcon();
  useComponentCssInjection({
    testId: "salt-pill-input",
    css: pillInputCss,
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
  const [focusedPillIndex, setFocusedPillIndex] = useState(-1);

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
    onFocus,
    onChange: inputOnChange,
    required: inputPropsRequired,
    onKeyDown: inputOnKeyDown,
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

  const { visiblePills, pillListRef } = useTruncatePills({
    pills,
    enable: truncate && pills.length > 0,
  });

  const id = useId(idProp);
  const pillListId = `${id}-optionsList`;

  const pillElementsRef = useRef<HTMLElement[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleInputRef = useForkRef(inputRef, inputRefProp);

  const handleChange: ChangeEventHandler<HTMLInputElement> = (event) => {
    setValue(event.currentTarget.value);
    inputOnChange?.(event);
    onChange?.(event);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    const target = event.currentTarget;
    if (target.selectionStart === 0 && target.selectionEnd === 0) {
      const lastPillIndex = pills.length - 1;
      const lastPill = pills[lastPillIndex];
      if (event.key === "Backspace" && lastPill) {
        event.preventDefault();
        onPillRemove?.(event, lastPillIndex);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        // Move focus to last pill
        pillElementsRef.current[lastPillIndex]?.focus();
      }
    }

    inputOnKeyDown?.(event);
  };

  const handlePillKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    const target = event.currentTarget;
    const index = Number(target.dataset.index);
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      // Move focus to previous pill
      pillElementsRef.current[index - 1]?.focus();
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      // Move focus to next pill or input
      if (index === pills.length - 1) {
        inputRef?.current?.focus();
      } else {
        pillElementsRef.current[index + 1]?.focus();
      }
    } else if (event.key === "Delete" || event.key === "Backspace") {
      event.preventDefault();
      onPillRemove?.(event, index);

      if (pills.length === 1) {
        inputRef.current?.focus();
      } else if (index === pills.length - 1) {
        pillElementsRef.current[pills.length - 2]?.focus();
      } else {
        pillElementsRef.current[index]?.focus();
      }
    }
  };

  const handlePillClick = (event: MouseEvent<HTMLButtonElement>) => {
    if (!hidePillClose) {
      const target = event.currentTarget;
      const index = Number(target.dataset.index);
      onPillRemove?.(event, index);
    }
    inputRef.current?.focus();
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
          [withBaseName("truncate")]: truncate,
          [withBaseName(validationStatus ?? "")]: validationStatus,
          [withBaseName("bordered")]: bordered,
        },
        classNameProp,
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
      <div className={withBaseName("inputWrapper")} ref={pillListRef}>
        <div
          role="list"
          className={withBaseName("pillList")}
          aria-labelledby={clsx(formFieldLabelledBy, pillListId)}
          aria-label="Selected Options"
          id={pillListId}
        >
          {visiblePills?.map((pill, index) => (
            <div role="listitem" key={pill}>
              <Pill
                data-index={index}
                disabled={isDisabled}
                aria-label={hidePillClose ? pill : `Remove ${pill}`}
                ref={(element) => {
                  if (element) {
                    pillElementsRef.current[index] = element;
                  } else {
                    pillElementsRef.current = pillElementsRef.current.filter(
                      (pillEl) => pillEl !== element,
                    );
                  }
                }}
                onFocus={() => setFocusedPillIndex(index)}
                onKeyDown={handlePillKeyDown}
                onClick={handlePillClick}
                // The pill list is a single tab stop. It falls back to the
                // first pill before any pill is focused, and also when the
                // remembered pill has gone, which happens when the focused
                // pill is removed with the mouse. Without the fallback the
                // list would be left with no tab stop at all.
                tabIndex={
                  index ===
                  (focusedPillIndex >= 0 &&
                  focusedPillIndex < visiblePills.length
                    ? focusedPillIndex
                    : 0)
                    ? 0
                    : -1
                }
              >
                {pill}
                {!hidePillClose && <CloseIcon aria-hidden />}
              </Pill>
            </div>
          ))}
          {visiblePills.length < pills.length && (
            <div role="listitem">
              <div
                data-overflowindicator
                className={withBaseName("overflowIndicator")}
              >
                <OverflowIcon aria-hidden />
              </div>
            </div>
          )}
        </div>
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
          autoComplete="off"
          className={clsx(withBaseName("input"), inputProps?.className)}
          disabled={isDisabled}
          id={id}
          name={name}
          readOnly={isReadOnly}
          ref={handleInputRef}
          role={role}
          tabIndex={isDisabled ? -1 : 0}
          onBlur={handleBlur}
          onChange={handleChange}
          onFocus={!isDisabled ? handleFocus : undefined}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          value={value}
          {...restA11yProps}
          {...restInputProps}
          required={isRequired}
        />
      </div>
      {!isDisabled && validationStatus && (
        <div className={withBaseName("statusAdornmentContainer")}>
          <StatusAdornment status={validationStatus} />
        </div>
      )}
      {endAdornment && (
        <div className={withBaseName("endAdornmentContainer")}>
          {endAdornment}
        </div>
      )}
      <div className={withBaseName("activationIndicator")} />
    </div>
  );
});
