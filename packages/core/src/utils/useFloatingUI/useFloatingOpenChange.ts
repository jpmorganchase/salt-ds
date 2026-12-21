import type { UseFloatingOptions } from "@floating-ui/react";
import { useRef } from "react";

type OpenChange = NonNullable<UseFloatingOptions["onOpenChange"]>;

export function useFloatingOpenChange(onOpenChange: OpenChange): OpenChange {
  const handledEscapes = useRef<WeakSet<Event> | null>(null);

  return (open, event, reason) => {
    // Floating UI can handle the same Escape on the panel and the document,
    // for example when React 16 delegates key events to the document.
    if (!open && reason === "escape-key" && event) {
      handledEscapes.current ??= new WeakSet<Event>();
      if (handledEscapes.current.has(event)) return;
      handledEscapes.current.add(event);
    }
    onOpenChange(open, event, reason);
  };
}
