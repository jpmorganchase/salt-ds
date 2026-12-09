---
"@salt-ds/theme": minor
---

Added `--salt-focused-outlineGap` to all themes, and changed `--salt-focused-outlineInset` from `0px` to `calc(-1 * var(--salt-focused-outlineWidth))`. Together with `--salt-focused-outlineOffset`, these tokens set where a focus ring sits, so you can use them as an `outline-offset` without a calculation.

| Focus ring position | Token                          | Value |
| ------------------- | ------------------------------ | ----- |
| Outside             | `--salt-focused-outlineOffset` | 0px   |
| Inside              | `--salt-focused-outlineInset`  | -2px  |
| Outside with a gap  | `--salt-focused-outlineGap`    | 1px   |

```css
.item:focus-visible {
  outline: var(--salt-focused-outline);
  outline-offset: var(--salt-focused-outlineInset);
}
```

The `.focused` utility class no longer uses `--salt-focused-outlineInset` to position its focus ring, and looks the same. If you used `--salt-focused-outlineInset` to position an element, use `0` instead.

The default focus ring in `@salt-ds/theme/index.css` now sets `outline-offset` to `--salt-focused-outlineOffset`, so its position can be themed. This changes how Chrome shows it on native links and checkboxes, which Chrome gives a small gap by default. The rule has zero specificity, so any `outline-offset` you set takes precedence.
