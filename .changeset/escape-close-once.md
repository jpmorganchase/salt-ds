---
"@salt-ds/core": patch
---

Fixed an issue in React 16 where pressing Escape once could call `onOpenChange` twice on floating components such as `Dialog` and `Drawer`.
