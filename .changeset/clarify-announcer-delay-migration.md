---
"@salt-ds/core": patch
---

Corrected the migration guidance for the legacy `AriaAnnounce` `delay` prop and numeric delay argument to `announce`. Schedule delayed announcements with a timer and cancel it if the message changes or the component unmounts. The `duration` option controls how long a message stays in the live region after it is announced.
