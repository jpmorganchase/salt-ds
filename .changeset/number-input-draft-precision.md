---
"@salt-ds/core": patch
---

Fixed a crash when pasting a value with more than 100 decimal places into a controlled `NumberInput`. Small numbers now remain editable when the default input pattern is used and the formatter returns the number unchanged.

`NumberInput` now exposes the number being typed before rounding it on blur. Out-of-range entries are marked invalid and announced through `aria-valuetext` while `aria-valuenow` stays within the specified bounds. Empty and incomplete entries no longer report zero or `NaN`.
