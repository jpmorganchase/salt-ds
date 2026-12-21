import type { UseFloatingOptions } from "@floating-ui/react";
import { useEffect, useRef } from "react";
import { ownerDocument } from "../ownerDocument";

function watchBlur(active: Element, remember: (event: Event) => void) {
  active.addEventListener("blur", remember, { once: true });
  active.addEventListener("focusout", remember, { once: true });
  setTimeout(() => {
    active.removeEventListener("blur", remember);
    active.removeEventListener("focusout", remember);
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
        if ("pointerType" in event && event.pointerType === "touch") {
          // A tap moves focus on the compatibility mousedown, which can run
          // in a later task even after pointerup. Only watch that interaction.
          const cleanup = () => {
            doc.removeEventListener("mousedown", onMouseDown, true);
            doc.removeEventListener("pointerdown", cleanup, true);
            doc.removeEventListener("pointercancel", cleanup, true);
            doc.removeEventListener("keydown", cleanup, true);
            stopWatching.current = null;
          };
          const onMouseDown = () => {
            cleanup();
            if (doc.activeElement === active) watchBlur(active, remember);
          };
          stopWatching.current = cleanup;
          doc.addEventListener("mousedown", onMouseDown, true);
          doc.addEventListener("pointerdown", cleanup, true);
          doc.addEventListener("pointercancel", cleanup, true);
          doc.addEventListener("keydown", cleanup, true);
        }
      }
    } else if (!open && event && handled.current?.has(event)) {
      return;
    }
    onOpenChange(open);
  };
}
