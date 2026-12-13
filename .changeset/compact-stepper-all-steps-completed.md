---
"@salt-ds/lab": minor
---

Updated `CompactStepper` to show "All steps completed" with a success icon when every `CompactStep` has `stage="completed"` and none has `status="error"`, instead of repeating the last step. To describe the finished process in your own words, pass `completedLabel`.

```tsx
<CompactStepper aria-label="Checkout progress" completedLabel="Order placed">
  <CompactStep label="Personal details" stage="completed" />
  <CompactStep label="Payment details" stage="completed" />
  <CompactStep label="Review" stage="completed" />
  <CompactStep label="Confirmation" stage="completed" />
</CompactStepper>
```
