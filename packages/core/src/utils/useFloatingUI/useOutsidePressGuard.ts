import type { UseFloatingOptions } from "@floating-ui/react";
import { useEffect, useRef } from "react";
import { ownerDocument } from "../ownerDocument";

const pressEvents = ["mousedown", "pointerup", "click"];
const cancelEvents = ["pointerdown", "pointercancel", "keydown"];

function watchBlur(active: Element, remember: (event: Event) => void) {
  // Capture before Floating UI's focusout listener when the menu panel
  // itself has focus. Its microtask can run before a later listener.
  active.addEventListener("blur", remember, { capture: true, once: true });
  active.addEventListener("focusout", remember, { capture: true, once: true });
  setTimeout(() => {
    active.removeEventListener("blur", remember, true);
    active.removeEventListener("focusout", remember, true);
  });
}

export function useOutsidePressGuard(
  onOpenChange: (open: boolean) => void,
): NonNullable<UseFloatingOptions["onOpenChange"]> {
  const handled = useRef<WeakSet<Event> | null>(null);
  const stopWatching = useRef<(() => void) | null>(null);
  useEffect(() => () => stopWatching.current?.(), []);

  return (open, event, reason) => {
    if (!open && event && reason === "outside-press") {
      stopWatching.current?.();
      const doc = ownerDocument(event.target as Node | null);
      const active = doc.activeElement;
      if (active) {
        // Floating UI handles blur asynchronously, so remember the native
        // focus events caused by this press.
        const remember = (event: Event) => {
          handled.current ??= new WeakSet<Event>();
          handled.current.add(event);
        };
        watchBlur(active, remember);
        // Focus may move on a touch-generated mousedown or in a click
        // handler after a held press. Only watch tasks in this gesture.
        const cleanup = () => {
          for (const type of pressEvents) {
            doc.removeEventListener(type, resume, true);
          }
          for (const type of cancelEvents) {
            doc.removeEventListener(type, cleanup, true);
          }
          stopWatching.current = null;
        };
        const resume = (event: Event) => {
          if (event.type === "click") cleanup();
          if (doc.activeElement === active) watchBlur(active, remember);
        };
        stopWatching.current = cleanup;
        for (const type of pressEvents) {
          doc.addEventListener(type, resume, true);
        }
        for (const type of cancelEvents) {
          doc.addEventListener(type, cleanup, true);
        }
      }
    } else if (!open && event && handled.current?.has(event)) {
      return;
    }
    onOpenChange(open);
  };
}
