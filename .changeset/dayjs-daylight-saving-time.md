---
"@salt-ds/date-adapters": patch
---

Fixed the Day.js adapter to preserve explicit instants and elapsed durations across daylight saving transitions. Day boundaries now include both occurrences of a repeated hour in the target time zone. Mixed durations apply calendar days before elapsed hours. Switching to UTC now preserves local clock time.
