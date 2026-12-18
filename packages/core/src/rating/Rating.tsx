import { useComponentCssInjection } from "@salt-ds/styles";
import { useWindow } from "@salt-ds/window";
import { clsx } from "clsx";
import {
  type ChangeEvent,
  type ComponentPropsWithoutRef,
  forwardRef,
  type KeyboardEvent,
  type MouseEvent,
  useState,
} from "react";
import { useFormFieldProps } from "../form-field-context";
import { capitalize, makePrefixer, useControlled, useId } from "../utils";
import { mergeAriaIds } from "../utils/mergeAriaIds";
import ratingCss from "./Rating.css";
import { RatingItem } from "./RatingItem";

const withBaseName = makePrefixer("saltRating");

export interface RatingProps
  extends Omit<ComponentPropsWithoutRef<"div">, "onChange"> {
  /**
   * When provided, the component is controlled.
   */
  value?: number;
  /**
   * Default rating value for uncontrolled mode.
   * @default 0
   */
  defaultValue?: number;
  /**
   * Callback fired when the user selects a rating.
   * The first parameter is the event, and the second is the selected rating value.
   */
  onChange?: (event: ChangeEvent<HTMLInputElement>, value: number) => void;
  /**
   * If `true`, the rating is read-only. The rating is also read-only when the
   * surrounding `FormField` is read-only.
   */
  readOnly?: boolean;
  /**
   * If `true`, the rating is disabled. The rating is also disabled when the
   * surrounding `FormField` is disabled.
   */
  disabled?: boolean;
  /**
   * Total number of icons displayed.
   * @default 5
   */
  max?: number;
  /**
   * Function used to provide a user-friendly name for the current value of the rating. Primarily used by screen readers.
   */
  getLabel?: (value: number) => string;
  /**
   * Function used to provide a visible label for the rating.
   */
  getVisibleLabel?: (value: number, max: number) => string;
  /**
   * Position of the label relative to the rating component.
   * @default "right"
   */
  labelPlacement?: "right" | "bottom";
  /**
   * The name to be set on each radio button within the group. If not set, then one will be generated for you.
   */
  name?: string;
}

const defaultGetLabel = (value: number) =>
  `${value} Star${value > 1 ? "s" : ""}`;

export const Rating = forwardRef<HTMLDivElement, RatingProps>(function Rating(
  {
    value: valueProp,
    defaultValue = 0,
    name: nameProp,
    onChange,
    onKeyDown,
    className,
    readOnly: readOnlyProp,
    disabled: disabledProp,
    max = 5,
    getLabel = defaultGetLabel,
    getVisibleLabel,
    labelPlacement = "right",
    "aria-label": ariaLabel,
    "aria-labelledby": ariaLabelledBy,
    "aria-describedby": ariaDescribedBy,
    ...restProps
  },
  ref,
) {
  const targetWindow = useWindow();
  useComponentCssInjection({
    testId: "salt-rating",
    css: ratingCss,
    window: targetWindow,
  });
  const {
    disabled: formFieldDisabled,
    readOnly: formFieldReadOnly,
    a11yProps: {
      "aria-describedby": formFieldDescribedBy,
      "aria-labelledby": formFieldLabelledBy,
    } = {},
  } = useFormFieldProps();

  const disabled = formFieldDisabled || disabledProp;
  const readOnly = formFieldReadOnly || readOnlyProp;

  const [hoveredValue, setHoveredValue] = useState(0);
  const [selected, setSelected] = useControlled({
    controlled: valueProp,
    default: defaultValue,
    name: "Rating",
    state: "value",
  });
  const name = useId(nameProp);

  const handleMouseEnter = (event: MouseEvent<HTMLInputElement>) => {
    if (readOnly || disabled) return;
    const itemValue = Number.parseInt(event.currentTarget.value, 10);
    setHoveredValue(itemValue);
  };

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    if (readOnly) {
      event.preventDefault();
      return;
    }

    const itemValue = Number.parseInt(event.currentTarget.value, 10);
    setSelected(itemValue);
    onChange?.(event, itemValue);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    const { key, target, currentTarget } = event;
    if (
      event.defaultPrevented ||
      disabled ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey ||
      !key.startsWith("Arrow")
    ) {
      return;
    }

    // WebKit stops at the ends of a radio group. Keep native navigation
    // between stars and only handle the two wraparound moves.
    const radios = currentTarget.querySelectorAll<HTMLInputElement>(
      'input[type="radio"]',
    );
    if (radios.length < 2) return;
    const first = radios[0];
    const last = radios[radios.length - 1];
    const rtl =
      targetWindow?.getComputedStyle(currentTarget).direction === "rtl";
    const previous =
      key === "ArrowUp" || key === (rtl ? "ArrowRight" : "ArrowLeft");
    const next =
      key === "ArrowDown" || key === (rtl ? "ArrowLeft" : "ArrowRight");
    if ((target === first && previous) || (target === last && next)) {
      event.preventDefault();
      const destination = target === first ? last : first;
      destination.focus();
      if (!readOnly) destination.click();
    }
  };

  return (
    <div
      ref={ref}
      className={clsx(
        withBaseName(),
        withBaseName(`label${capitalize(labelPlacement)}`),
        className,
      )}
      {...restProps}
      onKeyDown={handleKeyDown}
    >
      <div
        role="radiogroup"
        className={withBaseName("container")}
        aria-readonly={readOnly || undefined}
        aria-label={ariaLabel}
        aria-labelledby={mergeAriaIds(formFieldLabelledBy, ariaLabelledBy)}
        aria-describedby={mergeAriaIds(formFieldDescribedBy, ariaDescribedBy)}
        onMouseLeave={() => setHoveredValue(0)}
      >
        {Array.from({ length: max }, (_, index) => {
          const itemValue = index + 1;
          const isHovered = hoveredValue > 0 && itemValue <= hoveredValue;
          const isSelected = hoveredValue === 0 && itemValue <= selected;
          const isUnselecting =
            hoveredValue > 0 &&
            itemValue > hoveredValue &&
            itemValue <= selected;
          return (
            <RatingItem
              key={itemValue}
              currentRating={selected}
              isHovered={isHovered}
              isSelected={isSelected}
              isUnselecting={isUnselecting}
              onMouseEnter={handleMouseEnter}
              onChange={handleChange}
              value={itemValue}
              readOnly={readOnly}
              disabled={disabled}
              name={name}
              aria-label={getLabel?.(itemValue)}
            />
          );
        })}
      </div>
      {getVisibleLabel && (
        <div
          className={clsx(
            withBaseName("label"),
            withBaseName(`label-${labelPlacement}`),
          )}
          aria-hidden
        >
          {getVisibleLabel(hoveredValue || selected, max)}
        </div>
      )}
    </div>
  );
});
