---
"@salt-ds/core": patch
---

Fixed some event handlers passed to `ComboBox`, `Dropdown` and `Option` replacing their built-in behaviour instead of running alongside it:

- `ComboBox`'s `inputProps.onKeyDown` no longer stops keyboard navigation and selection.
- Handlers in `ComboBox`'s and `Dropdown`'s `OverlayProps` no longer stop focus returning to the field after a click in the list, or the highlight responding to the mouse.
- `Option`'s `onMouseOver` no longer stops the hover highlight.
