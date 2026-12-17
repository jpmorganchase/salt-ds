---
"@salt-ds/date-adapters": patch
---

Keep the correct local time, offset and instant when displaying or shifting a Day.js date across a daylight saving transition in the host time zone.

Preserve the local clock when assigning another named time zone, shifting forward when the target skips that time.
