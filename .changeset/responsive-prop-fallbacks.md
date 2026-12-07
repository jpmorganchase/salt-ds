---
"@salt-ds/core": patch
---

Fixed layout responsive props when no breakpoint in a responsive value matches, such as `{ md: "row" }` on a small screen.

- `StackLayout`'s `direction` falls back to `"column"`, instead of `FlexLayout`'s `"row"`.
- `gap` on `FlexLayout`, `StackLayout` and `GridLayout` falls back to its default of 3, instead of no gap.
- `GridLayout` still leaves responsive `columns` and `rows` unset below the smallest supplied breakpoint.
- With the default breakpoints, `xs` matches from the first render, so a server render can use `xs` values.

Breakpoint consumers no longer re-render solely because the provider re-renders with the same matches. If custom thresholds change, matching breakpoints are returned in order of the current thresholds.
