---
"@salt-ds/ag-grid-theme": patch
---

Fixed the zebra variants using the alternate row background for the whole grid. The grid frame, pagination panel, side bar, pinned rows, the space below the last row and empty grids now keep the variant background, and only every other row uses the alternate background, matching `Table`. Row colors are unchanged.

| Classes                                                       | Grid background | Alternate rows |
| ------------------------------------------------------------- | --------------- | -------------- |
| `ag-theme-salt-variant-zebra`                                 | Primary         | Secondary      |
| `ag-theme-salt-variant-secondary ag-theme-salt-variant-zebra` | Secondary       | Primary        |
| `ag-theme-salt-variant-tertiary ag-theme-salt-variant-zebra`  | Tertiary        | Primary        |

Floating filter inputs are now transparent, so they match the header background.
