---
"@salt-ds/date-components": patch
---

Fixed `DatePicker` losing focus when a controlled calendar closes with Escape, Apply or Cancel. Focus returns to the control that opened the calendar unless the application already moved it. Dismissing a calendar with `enableApply` now calls `onOpenChange` once with the original reason.

Fixed `onCancel` being skipped when a controlled picker removed its Apply controls and cancellation handler on close.
