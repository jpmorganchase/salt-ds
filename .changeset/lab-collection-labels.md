---
"@salt-ds/lab": patch
---

Fixed Lab list controls to use the labels of JSX children when filtering or displaying selections. Data items still use `itemToString`.

The types for collection item values and `itemById` now include React elements and empty items. Consumers of `ListHookProps` that access data fields directly may need to check for `null` and `React.isValidElement(value)` first.
