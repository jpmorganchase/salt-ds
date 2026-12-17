---
"@salt-ds/core": patch
---

Fixed `ComboBox` so pressing a modifier key while waiting for search results keeps the automatic highlight. When finding the first result to highlight, `ComboBox` now skips hidden options.
