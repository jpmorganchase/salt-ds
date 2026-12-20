import type { UseFloatingOptions } from "@floating-ui/react";
import { useRef } from "react";
import { ownerDocument } from "../ownerDocument";

export function useOutsidePressGuard(
  onOpenChange: (open: boolean) => void,
): NonNullable<UseFloatingOptions["onOpenChange"]> {
  const handled = useRef<WeakSet<Event> | null>(null);

  return (open, event, reason) => {
    if (!open && event && reason === "outside-press") {
      const active = ownerDocument(event.target as Node | null).activeElement;
      if (active) {
        // An outside press can also move focus. Floating UI handles blur
        // asynchronously, so remember the native events from this press.
        const remember = (event: Event) => {
          handled.current ??= new WeakSet<Event>();
          handled.current.add(event);
        };
        active.addEventListener("blur", remember, { once: true });
        active.addEventListener("focusout", remember, { once: true });
        setTimeout(() => {
          active.removeEventListener("blur", remember);
          active.removeEventListener("focusout", remember);
        });
      }
    } else if (!open && event && handled.current?.has(event)) {
      return;
    }
    onOpenChange(open);
  };
}
