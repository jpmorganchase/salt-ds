import { type RefObject, useState } from "react";
import { ownerWindow } from "./ownerWindow";
import { useIsomorphicLayoutEffect } from "./useIsomorphicLayoutEffect";

export interface ScrollState {
  /**
   * Whether the content overflows horizontally by more than one pixel.
   */
  scrollableX: boolean;
  /**
   * Whether the content overflows vertically by more than one pixel.
   */
  scrollableY: boolean;
  /**
   * Whether the content can scroll further up.
   */
  canScrollUp: boolean;
  /**
   * Whether the content can scroll further down.
   */
  canScrollDown: boolean;
}

const initialState: ScrollState = {
  scrollableX: false,
  scrollableY: false,
  canScrollUp: false,
  canScrollDown: false,
};

// Browsers round scroll and client sizes, so one pixel of overflow is treated
// as a layout artifact rather than content to scroll to.
const tolerance = 1;

const observedAttributes = ["class", "hidden", "open", "style"];
// Disclosures can finish changing size after their attributes change.
const layoutEvents = ["transitionend", "transitioncancel", "animationend"];

function readScrollState(element: HTMLElement): ScrollState {
  const overflowX = element.scrollWidth - element.clientWidth;
  const overflowY = element.scrollHeight - element.clientHeight;
  const scrollableY = overflowY > tolerance;
  return {
    scrollableX: overflowX > tolerance,
    scrollableY,
    canScrollUp: scrollableY && element.scrollTop > 0,
    canScrollDown: scrollableY && overflowY - element.scrollTop > tolerance,
  };
}

function isSameState(a: ScrollState, b: ScrollState) {
  return (
    a.scrollableX === b.scrollableX &&
    a.scrollableY === b.scrollableY &&
    a.canScrollUp === b.canScrollUp &&
    a.canScrollDown === b.canScrollDown
  );
}

/**
 * Tracks whether an element's content overflows it. Rechecks once per frame
 * when the element resizes or scrolls, or when its content changes, loads or
 * finishes animating.
 */
export function useScrollState(
  ref: RefObject<HTMLElement | null>,
): ScrollState {
  const [state, setState] = useState(initialState);

  useIsomorphicLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;
    const win = ownerWindow(element);

    const update = () => {
      const next = readScrollState(element);
      setState((current) => (isSameState(current, next) ? current : next));
    };

    let frame: number | undefined;
    const scheduleUpdate = () => {
      if (frame !== undefined) return;
      frame = win.requestAnimationFrame(() => {
        frame = undefined;
        update();
      });
    };

    update();

    const resizeObserver = win.ResizeObserver
      ? new win.ResizeObserver(scheduleUpdate)
      : undefined;
    resizeObserver?.observe(element);

    // Content can change size without resizing the scroll container.
    const mutationObserver = win.MutationObserver
      ? new win.MutationObserver(scheduleUpdate)
      : undefined;
    mutationObserver?.observe(element, {
      attributeFilter: observedAttributes,
      characterData: true,
      childList: true,
      subtree: true,
    });

    element.addEventListener("scroll", scheduleUpdate, { passive: true });
    // Load events don't bubble, so listen for images loading in the capture phase.
    element.addEventListener("load", scheduleUpdate, true);
    for (const type of layoutEvents) {
      element.addEventListener(type, scheduleUpdate);
    }

    return () => {
      if (frame !== undefined) {
        win.cancelAnimationFrame(frame);
      }
      resizeObserver?.disconnect();
      mutationObserver?.disconnect();
      element.removeEventListener("scroll", scheduleUpdate);
      element.removeEventListener("load", scheduleUpdate, true);
      for (const type of layoutEvents) {
        element.removeEventListener(type, scheduleUpdate);
      }
    };
  }, [ref]);

  return state;
}
