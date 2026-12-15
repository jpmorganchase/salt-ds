---
"@salt-ds/core": patch
---

Fixed `aria-label`, `aria-labelledby` and `aria-describedby` on `Input`, `MultilineInput`, `NumberInput`, `ComboBox`, `Checkbox`, `RadioButton` and `Switch`. These props now reach the native input or textarea. Update selectors that expected them on the wrapper and check the control's accessible name and description.

For example, `<Input inputProps={{ "aria-label": "Search" }} />` can now be written as `<Input aria-label="Search" />`. Existing nested values remain supported.

- A nested `aria-label` takes precedence over a top-level value. A resolving `aria-labelledby` takes precedence over either.
- Label and description IDs are combined in order from `FormField`, then `inputProps` or `textAreaProps`, then the top-level prop. Repeated IDs appear once. For grouped checkboxes and radio buttons, the field IDs apply to the group.
- For a `Tooltip` trigger, keep additional description IDs in `inputProps` or `textAreaProps` to retain the tooltip description. A top-level `aria-describedby` replaces it.
