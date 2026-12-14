import type { Breakpoints } from "../breakpoints";

export type BreakpointProp<T> = {
  [K in keyof Breakpoints]?: T;
};

export type ResponsiveProp<T> = T | BreakpointProp<T>;

export const getCurrentBreakpoint = (
  breakpoints: Breakpoints,
  width: number,
) => {
  const breakpointList = Object.entries(breakpoints).sort(
    ([, a], [, b]) => a - b,
  );
  const [currentBreakpoint] = (
    breakpointList as [keyof Breakpoints, number][]
  ).reduce(
    (acc, val) => {
      const [, accWidth] = acc;
      const [breakpoint, breakpointWidth] = val;
      if (breakpointWidth <= width && breakpointWidth > accWidth) {
        return [breakpoint, breakpointWidth];
      }
      return acc;
    },
    breakpointList[0] as [keyof Breakpoints, number],
  );

  return currentBreakpoint;
};

function isBreakpointProp<T>(
  value: ResponsiveProp<T>,
): value is BreakpointProp<T> {
  return typeof value === "object" && !Array.isArray(value);
}

export function resolveResponsiveValue<Value>(
  value: ResponsiveProp<Value>,
  matchedBreakpoints: (keyof Breakpoints)[],
) {
  if (value && isBreakpointProp(value)) {
    for (const breakpoint of matchedBreakpoints) {
      if (value[breakpoint] != null) {
        return value[breakpoint];
      }
    }
    return undefined;
  }
  return value;
}
