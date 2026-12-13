---
"@salt-ds/ag-grid-theme": patch
---

Fixed status icon placement and unfocused editor alignment in right-aligned cells. In AG Grid's `rightAligned` and `numericColumn` columns, and in cells with `editable-numeric-cell`, the status icon now sits on the opposite side from the value, and an editor that loses focus keeps its value aligned with the cell, including in right-to-left grids. Existing `numeric-cell` alignment is unchanged.
