---
"@salt-ds/date-adapters": patch
---

Fixed the Day.js adapter to preserve explicit instants and elapsed durations across daylight saving transitions. Switching to UTC now preserves local clock time.
