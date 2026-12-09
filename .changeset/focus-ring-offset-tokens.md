---
"@salt-ds/core": patch
"@salt-ds/lab": patch
"@salt-ds/ag-grid-theme": patch
"@salt-ds/date-components": patch
"@salt-ds/embla-carousel": patch
---

Updated focus rings to set their position with `--salt-focused-outlineOffset`, `--salt-focused-outlineInset` or `--salt-focused-outlineGap`, instead of calculated, fixed or browser default values, so they follow these theme tokens. Most look the same. The exceptions are:

- `Link`, `LinkButton`, `Breadcrumb` and `NavigationItem` links no longer have a 1px gap around their focus ring in Chrome, matching other browsers.
- The lab `AvatarGroup` focus ring has a 1px gap instead of 2px, matching `Avatar`.
- In AG Grid, header cells below the first header row no longer shift their content when focused with the keyboard, and no longer show a focus ring when clicked, matching first-row header cells.

Use these components with the version of `@salt-ds/theme` that adds `--salt-focused-outlineGap`.
