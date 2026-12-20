---
"@salt-ds/core": patch
---

Fixed a crash when pasting a value with more than 100 decimal places into a controlled `NumberInput`. Small numbers now remain editable when the default input pattern is used and the formatter returns the number unchanged.

`NumberInput` now exposes the number being typed through `aria-valuenow` before rounding or clamping it on blur. Empty and incomplete entries no longer report zero or `NaN`.
