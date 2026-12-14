import {
  type Breakpoints,
  useCurrentBreakpoint,
  useOrderedBreakpoints,
} from "@salt-ds/core";

/**
 * @deprecated It will be removed in the next release, with no replacement.
 */
export const useIsViewportLargerThanBreakpoint = (
  targetedBreakpoint: keyof Breakpoints,
): boolean => {
  const orderedBreakpoints = useOrderedBreakpoints();
  const index = orderedBreakpoints.indexOf(targetedBreakpoint);
  const currentBreakpoint = useCurrentBreakpoint();
  const currentBreakpointIndex = orderedBreakpoints.indexOf(currentBreakpoint);
  return index >= currentBreakpointIndex;
};
