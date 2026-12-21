import type { RefObject } from "react";

export const toFloat = (value: number | string) =>
  typeof value === "string" ? Number.parseFloat(value) : value;

export const calculateMarkPosition = (
  value: number | string,
  max: number,
  min: number,
) => {
  if (min === max) {
    return 0;
  }
  const clampedValue = Number.isNaN(toFloat(value))
    ? min
    : Math.min(Math.max(toFloat(value), min), max);
  const markPosition = ((clampedValue - min) / (max - min)) * 100;
  return Math.round(markPosition * 100) / 100;
};

export const calculatePercentage = (value: number, max: number, min: number) =>
  ((value - min) / (max - min)) * 100;

function fractionDigits(value: number) {
  const [coefficient, exponent = "0"] = String(value).split("e");
  return Math.max(
    0,
    (coefficient.split(".")[1]?.length ?? 0) - Number(exponent),
  );
}

export function getStepSettings(
  min: number,
  stepProp: number,
  decimalPlaces: number,
) {
  const step = Number.isFinite(stepProp) && stepProp > 0 ? stepProp : 1;
  const minDigits = fractionDigits(min);
  const stepDigits = Math.max(minDigits, fractionDigits(step));
  // Keep the minimum and at least one full step representable, even for
  // smaller increments than the default two decimal places.
  const places =
    Number.isInteger(decimalPlaces) &&
    decimalPlaces >= 0 &&
    decimalPlaces <= 100
      ? decimalPlaces
      : 2;
  const digits =
    step < 10 ** -places
      ? stepDigits
      : Math.max(minDigits, Math.min(stepDigits, places));
  return {
    step,
    precision: digits,
    inputStep: digits < stepDigits ? ("any" as const) : step,
  };
}

// Interpolate in whole decimal units before snapping to a step. Otherwise,
// halfway between 0.3 and 0.6 becomes 0.44999999999999996. Keep explicit
// values that far below a midpoint distinct from a computed tie.
export function getValueAtPosition(
  min: number,
  max: number,
  offset: number,
  width: number,
) {
  const scale = 10 ** Math.max(fractionDigits(min), fractionDigits(max));
  const start = Math.round(min * scale);
  const end = Math.round(max * scale);
  if (Number.isSafeInteger(start) && Number.isSafeInteger(end)) {
    return (start * (width - offset) + end * offset) / (width * scale);
  }
  return min + (max - min) * (offset / width);
}

function getStepIndex(value: number, min: number, step: number) {
  // Count in whole decimal units so midpoint ties round up like a native
  // range input. For example, (0.25 - 0.1) / 0.1 falls just below 1.5.
  const scale =
    10 **
    Math.max(fractionDigits(value), fractionDigits(min), fractionDigits(step));
  const scaledValue = Math.round(value * scale);
  const scaledMin = Math.round(min * scale);
  const scaledStep = Math.round(step * scale);
  if (
    Number.isSafeInteger(scaledValue) &&
    Number.isSafeInteger(scaledMin) &&
    Number.isSafeInteger(scaledStep) &&
    Number.isSafeInteger(scaledValue - scaledMin)
  ) {
    return Math.round((scaledValue - scaledMin) / scaledStep);
  }
  return Math.round((value - min) / step);
}

export const clamp = (
  value: number,
  max: number,
  min: number,
  step: number,
  decimalPlaces: number,
  marks?: { value: number; label: string }[],
  restrictToMarks?: boolean,
) => {
  if (Number.isNaN(value)) {
    return min;
  }
  // Clamp the value between min and max
  const clampedValue = Math.min(Math.max(value, min), max);
  if (restrictToMarks && marks?.length) {
    // Find the closest mark value
    let closestMark = marks[0].value;
    let smallestDifference = Math.abs(clampedValue - closestMark);
    for (let i = 1; i < marks.length; i++) {
      const currentDifference = Math.abs(clampedValue - marks[i].value);
      if (currentDifference < smallestDifference) {
        smallestDifference = currentDifference;
        closestMark = marks[i].value;
      }
    }
    return closestMark;
  }
  // Native range inputs count steps from min. If max falls between steps,
  // the last reachable value is the preceding step.
  const index = getStepIndex(clampedValue, min, step);
  const round = (n: number) =>
    decimalPlaces > 100 ? n : Number(n.toFixed(decimalPlaces));
  const stepped = min + index * step;
  const rounded = round(stepped);
  // Floating-point arithmetic can put a valid step just above max.
  if (stepped > max && rounded > max) return round(min + (index - 1) * step);
  return Math.min(max, rounded);
};

export const clampRange = (
  range: [number, number],
  max: number,
  min: number,
  step: number,
  decimalPlaces: number,
  marks?: { value: number; label: string }[],
  restrictToMarks?: boolean,
) => {
  let [start, end] = range;

  if (Number.isNaN(start)) {
    start = min;
  }
  if (Number.isNaN(end)) {
    end = max;
  }
  if (start > end) {
    [start, end] = [end, start];
  }
  start = clamp(start, max, min, step, decimalPlaces, marks, restrictToMarks);
  end = clamp(end, max, min, step, decimalPlaces, marks, restrictToMarks);
  return [start, end] as [number, number];
};

export const getClickedPosition = (
  sliderRef: RefObject<HTMLDivElement | null>,
  clientX: number,
  max: number,
  min: number,
  step: number,
  decimalPlaces: number,
  marks?: { label: string; value: number }[],
  restrictToMarks?: boolean,
) => {
  if (!sliderRef.current) return;

  const sliderRect = sliderRef.current.getBoundingClientRect();
  const rawValue = getValueAtPosition(
    min,
    max,
    clientX - sliderRect.left,
    sliderRect.width,
  );
  return clamp(rawValue, max, min, step, decimalPlaces, marks, restrictToMarks);
};

export const getKeyboardValue = (
  event: React.KeyboardEvent,
  value: number,
  step: number,
  stepMultiplier: number,
  max: number,
  min: number,
  restrictToMarks?: boolean,
  marks?: { label: string; value: number }[],
) => {
  let newValue = value;

  if (restrictToMarks && marks && marks.length >= 1) {
    const currentIndex = marks.findIndex((mark) => mark.value === value);

    switch (event.key) {
      case "ArrowUp":
      case "ArrowRight":
      case "PageUp":
        if (currentIndex < marks.length - 1) {
          newValue = marks[currentIndex + 1].value;
        }
        break;
      case "ArrowDown":
      case "ArrowLeft":
      case "PageDown":
        if (currentIndex > 0) {
          newValue = marks[currentIndex - 1].value;
        }
        break;
      default:
        return newValue;
    }
  } else {
    switch (event.key) {
      case "ArrowUp":
      case "ArrowRight":
        newValue = Math.min(value + step, max);
        break;
      case "ArrowDown":
      case "ArrowLeft":
        newValue = Math.max(value - step, min);
        break;
      case "Home":
        newValue = min;
        break;
      case "End":
        newValue = max;
        break;
      case "PageUp":
        newValue = Math.min(value + step * stepMultiplier, max);
        break;
      case "PageDown":
        newValue = Math.max(value - step * stepMultiplier, min);
        break;
      default:
        return newValue;
    }
  }

  event.preventDefault();
  return newValue;
};
