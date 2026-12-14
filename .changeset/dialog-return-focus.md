---
"@salt-ds/core": minor
---

Added `returnFocus` to `Dialog` to control which element receives focus when it closes. Pass a ref when the element that opened the dialog is removed, for example after deleting the item it belonged to, or `false` to leave focus where it is. By default, focus still returns to the element that was focused when the dialog opened.

```tsx
const returnFocusRef = useRef<HTMLElement | null>(null);

<Dialog open={open} onOpenChange={setOpen} returnFocus={returnFocusRef}>
  {/* ... */}
</Dialog>;
```
