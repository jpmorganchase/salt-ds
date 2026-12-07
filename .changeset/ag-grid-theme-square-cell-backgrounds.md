---
"@salt-ds/ag-grid-theme": patch
---

Added the opt-in `salt-ag-row-seamless` row class for colored AG Grid rows. Apply it with `rowClassRules` to let custom cell backgrounds meet without notches in rounded themes. Unmarked cells keep their rounded corners and existing editable borders. Validation, inline editing and range selection retain their Salt corner styling.

In seamless rows only, Salt draws ordinary editable cell outlines on `::before`. If you customize the outline in those rows, target that pseudo-element.
