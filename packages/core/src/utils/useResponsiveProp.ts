import type { Breakpoints } from "../breakpoints";
import { useBreakpoints } from "../salt-provider";
import { useViewport } from "../viewport";

import {
  type BreakpointProp,
  getCurrentBreakpoint,
  type ResponsiveProp,
} from "./responsiveValues";

export {
  getCurrentBreakpoint,
  type ResponsiveProp,
  resolveResponsiveValue,
} from "./responsiveValues";

export const useCurrentBreakpoint = () => {
  const viewport = useViewport();

  const breakpoints = useBreakpoints();

  return getCurrentBreakpoint(breakpoints, viewport);
};

export const useOrderedBreakpoints = () => {
  const breakpoints = useBreakpoints();

  return Object.entries(breakpoints)
    .sort(([, a], [, b]) => a - b)
    .map(([key]) => key);
};

const isObject = <T>(
  value: T,
): value is Record<string | number | symbol, any> => {
  const type = typeof value;
  return value !== null && (type === "object" || type === "function");
};

const hasBreakpointValues = <T>(
  value: ResponsiveProp<T>,
  breakpoints: Breakpoints,
): value is BreakpointProp<T> => {
  return (
    isObject(value) && Object.keys(value).every((key) => key in breakpoints)
  );
};

const getResponsiveValue = <T>(
  breakpointValues: BreakpointProp<T>,
  breakpoints: Breakpoints,
  viewport: keyof Breakpoints,
  defaultValue: T,
) => {
  return Object.entries(breakpointValues).reduce<[number, T]>(
    (acc, val) => {
      const [accWidth] = acc;
      const [breakpoint, breakpointValue] = val;

      const breakpointWidth =
        breakpoints[breakpoint as keyof typeof breakpoints];

      if (
        breakpointWidth >= accWidth &&
        breakpointWidth <= breakpoints[viewport]
      ) {
        return [breakpointWidth, breakpointValue];
      }

      return acc;
    },
    [0, defaultValue],
  )[1];
};

export const useResponsiveProp = <T>(
  value: ResponsiveProp<T>,
  defaultValue: T,
) => {
  const breakpoints = useBreakpoints();
  const viewport = useViewport();
  // return early if the values are the same
  if (value === defaultValue) return defaultValue;

  const currentViewport = getCurrentBreakpoint(breakpoints, viewport);
  if (hasBreakpointValues(value, breakpoints)) {
    return getResponsiveValue(
      value,
      breakpoints,
      currentViewport,
      defaultValue,
    );
  }
  return value;
};
