---
"@salt-ds/core": minor
---

Added `returnFocus` to `Dialog`. By default, closing the dialog restores focus to the previously focused element. Pass `false` to disable automatic focus restoration when your application manages focus.

If the original trigger is removed, pass a ref to a focusable element that stays mounted. For example, after deleting the last record, return focus to the Add record button.

```tsx
const addRecordRef = useRef<HTMLButtonElement>(null);

return (
  <>
    <Button ref={addRecordRef} onClick={addRecord}>
      Add record
    </Button>
    <Dialog open={open} onOpenChange={setOpen} returnFocus={addRecordRef}>
      {/* ... */}
    </Dialog>
  </>
);
```
