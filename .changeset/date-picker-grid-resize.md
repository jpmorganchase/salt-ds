---
"@salt-ds/date-components": patch
---

Fixed keyboard focus leaving the single and range `DatePicker` grids when a narrower layout hides the focused month. The grid now keeps the focused day visible even when the parent supplies a new date object for the same selection.
