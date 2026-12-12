---
"@salt-ds/core": patch
---

Keep Tooltip descriptions on their own triggers within a FormField. A Tooltip
no longer shares the FormFieldHelperText ID or supplies its text as the
description of a neighboring control.

Custom triggers that only read FormField context must now also forward the
Tooltip-provided props (including `aria-describedby`) and ref to the trigger
element. Use FormFieldHelperText for instructions that should always describe
the field.
