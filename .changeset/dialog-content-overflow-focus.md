---
"@salt-ds/core": patch
---

Fixed an extra tab stop in `DialogContent` in Firefox when text extends by a single pixel. Content within the one-pixel scroll tolerance now stays out of the tab order. Overflow detection excludes borders, so content that needs scrolling remains a named region that keyboard users can reach. The tab order also updates when content changes inside a fixed-height dialog.
