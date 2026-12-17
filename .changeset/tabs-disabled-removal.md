---
"@salt-ds/core": patch
---

Fixed `Tabs` selecting a disabled tab when the selected tab was removed. Selection moves to the next enabled tab or falls back to the previous enabled tab. If none remain, `onChange` no longer requests a disabled tab.
