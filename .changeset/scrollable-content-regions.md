---
"@salt-ds/core": patch
---

Fixed `DrawerContent`, `SidePanelContent` and `TableContainer` not becoming a named, focusable region when their content grew after rendering, for example when text loaded or an `Accordion` expanded. Keyboard users reached the content as an unnamed tab stop, or couldn't reach it in Safari. Made scrollable `OverlayPanelContent` a named, focusable region, including when `OverlayPanel` used `aria-labelledby` to reference a custom title. Like `DialogContent`, these ignore a single pixel of overflow.
