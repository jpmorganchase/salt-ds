---
"@salt-ds/ag-grid-theme": patch
---

Fixed notches between custom colored cells when `corner="rounded"`. Custom cell backgrounds, such as those set with `cellStyle` or `cellClass`, now fill the corners of ordinary cells, so colored rows and columns read as one area. Cells showing validation, inline editing or a range selection still follow their Salt corner rules, even if they also have a custom color. Focus rings, editable borders and edit flags keep their rounded corners.

The `.editable-cell` border is now drawn on the cell's `::before`, except on validation, range-selected and inline editing cells. If you override the editable border's `box-shadow`, override it on `::before` as well.
