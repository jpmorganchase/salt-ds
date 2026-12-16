---
"@salt-ds/date-components": patch
---

Fixed the calendar button in `DatePickerSingleInput` and `DatePickerRangeInput` not meeting the WCAG 2.2 minimum target size at medium and high densities. End adornments in `DateInputSingle` and `DateInputRange` are now spaced like `Input`'s, and pressing the space around them no longer moves focus into the input.
