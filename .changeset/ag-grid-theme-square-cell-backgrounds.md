---
"@salt-ds/ag-grid-theme": patch
---

Fixed notches between custom colored cells when `corner="rounded"`. Custom cell backgrounds, such as those set with `cellStyle` or `cellClass`, now fill the corners of the cell, so colored rows and columns read as one area. Focus rings, editable borders, the edit flag, validation backgrounds and range selections keep their rounded corners.

The `.editable-cell` border is now drawn on the cell's `::before`, except on validation, range-selected and inline editing cells. If you override the editable border's `box-shadow`, override it on `::before` as well.
