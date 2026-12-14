---
"@salt-ds/core": patch
---

Fixed `DrawerContent`, `SidePanelContent` and `TableContainer` not becoming a named, focusable region when their content grew after rendering, for example when text loaded or an `Accordion` expanded. Keyboard users reached the content as an unnamed tab stop, or couldn't reach it in Safari. `OverlayPanelContent` is now also a named, focusable region when its content scrolls. Like `DialogContent`, these ignore a single pixel of overflow.
