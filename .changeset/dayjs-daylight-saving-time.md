---
"@salt-ds/date-adapters": patch
---

Fixed the Day.js adapter losing an hour across daylight saving transitions when parsing explicit instants or preserving local time while switching to UTC.
