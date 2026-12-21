---
"@salt-ds/core": minor
---

Added `returnFocus` to `Drawer`, `Overlay` and `SidePanel`. When closing a panel removes its trigger, pass a ref to a focusable control that remains available, such as the next record's Edit button. Pass `false` if your application manages focus. The default focus behavior is unchanged.

Fixed `SidePanel` skipping initial and return focus when rendered into an iframe.
