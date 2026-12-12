import { type ReactNode, useContext, useMemo, useState } from "react";
import { createContext } from "../utils/createContext";
import { useIsomorphicLayoutEffect } from "../utils/useIsomorphicLayoutEffect";
import type { Breakpoints } from "./Breakpoints";

type Breakpoint = keyof Breakpoints;

interface BreakpointContext {
  matchedBreakpoints: Breakpoint[];
}

const Context = createContext<BreakpointContext>("BreakpointContext", {
  matchedBreakpoints: [],
});

interface BreakpointProviderProps {
  children?: ReactNode;
  matchedBreakpoints: Breakpoint[];
}

export function BreakpointProvider(props: BreakpointProviderProps) {
  const { children, matchedBreakpoints } = props;
  // A stable value, so consumers only re-render when a breakpoint changes.
  const value = useMemo(() => ({ matchedBreakpoints }), [matchedBreakpoints]);

  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useMatchedBreakpoints(breakpoints: Breakpoints): Breakpoint[] {
  const sortedEntries = useMemo(
    () =>
      (Object.entries(breakpoints) as [Breakpoint, number][]).sort(
        ([, a], [, b]) => b - a,
      ),
    [breakpoints],
  );

  // Keep the subscriptions when an inline configuration is recreated. Compare
  // in sorted order so changing the precedence of tied thresholds still counts.
  const [entries, setEntries] = useState(sortedEntries);
  if (
    entries !== sortedEntries &&
    (entries.length !== sortedEntries.length ||
      sortedEntries.some(
        ([key, width], index) =>
          key !== entries[index][0] || !Object.is(width, entries[index][1]),
      ))
  ) {
    setEntries(sortedEntries);
  }

  const supportsMatchMedia =
    typeof window !== "undefined" && typeof window.matchMedia === "function";

  // Match unconditional breakpoints on the server and on the first client
  // render, before measuring the viewport.
  const [matchedBreakpoints, setMatchedBreakpoints] = useState<Breakpoint[]>(
    () => entries.filter(([, width]) => width <= 0).map(([key]) => key),
  );

  useIsomorphicLayoutEffect(() => {
    if (!supportsMatchMedia) {
      return;
    }

    const matchers = entries.map(([key, width]) => ({
      key,
      query: window.matchMedia(`(min-width: ${width}px)`),
    }));

    const updateMatches = () => {
      // Read all queries together so the order follows the current thresholds,
      // even when a new configuration matches the same set of breakpoints.
      const next = matchers
        .filter(({ query }) => query.matches)
        .map(({ key }) => key);
      setMatchedBreakpoints((previous) =>
        previous.length === next.length &&
        previous.every((key, index) => key === next[index])
          ? previous
          : next,
      );
    };

    updateMatches();
    for (const { query } of matchers) {
      query.addEventListener("change", updateMatches);
    }

    return () => {
      for (const { query } of matchers) {
        query.removeEventListener("change", updateMatches);
      }
    };
  }, [supportsMatchMedia, entries]);

  return matchedBreakpoints;
}

export function useBreakpoint(): BreakpointContext & {
  breakpoint: Breakpoint | null;
} {
  const { matchedBreakpoints } = useContext(Context);

  return {
    matchedBreakpoints,
    breakpoint: matchedBreakpoints[0] ?? null,
  };
}
