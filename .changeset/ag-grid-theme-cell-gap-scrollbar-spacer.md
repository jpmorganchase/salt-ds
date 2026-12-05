---
"@salt-ds/ag-grid-theme": patch
---

Fixed custom cell backgrounds and the areas around the scrollbars.

- Custom cell backgrounds, such as those set with `cellStyle` or `cellClass`, now fill the 1px gap on the right of the cell, so neighboring colored cells no longer show the row background as a line between columns. Validation and inline editing backgrounds still stay inside the gap, unless a `cellStyle` color replaces them.
- When the vertical scrollbar takes up space, the header above it now uses the header background, so scrolled columns no longer show past the last pinned column, or past where the body cells end when there are no right-pinned columns. The last pinned column's separator and the header's bottom border stay visible.
- Overlay scrollbars no longer paint a background over the cells, which hid the right end of each row (including its border and the last column's content) and the bottom of the last visible row. The last right-pinned column's header menu button can now be clicked under an overlay scrollbar.
