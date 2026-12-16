---
"@salt-ds/core": patch
---

Clarified how to replace the deprecated `AriaAnnounce` delay prop and the numeric delay argument to `announce`. To preserve that timing, schedule `announce(message)` with `setTimeout` and cancel the timer when the message changes or the component unmounts. The `duration` option controls how long an announced message stays in the live region.
