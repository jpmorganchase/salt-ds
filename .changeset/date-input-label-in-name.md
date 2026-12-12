---
"@salt-ds/date-components": patch
---

Fixed `aria-label` on `DateInputSingle` and `DateInputRange` replacing the `FormField` label and any `aria-labelledby`, which left the visible label out of the input's accessible name.

- `DateInputSingle` is now named by its `FormField` label and `aria-labelledby` when those references resolve, matching `Input`. For example, a field labeled "Trade date" with `aria-label="Custom label"` is now named "Trade date". Its `aria-label`, or the default "date input", is used when no label reference resolves.
- `DateInputRange` now starts each input's name with the `FormField` label, followed by that input's own label, for example "Trade period Start date". A top-level `aria-label` is appended to "Start date" and "End date"; an `aria-label` in `startInputProps` or `endInputProps` replaces that input's own label. An `aria-labelledby` in those props now adds to the input's name instead of being dropped.
- Outside a `FormField`, resolving external `aria-labelledby` references also take precedence over `aria-label` on a single input and add to the individual names on a range.

These inputs' accessible names may change, so tests that query them by name, for example `getByRole("textbox", { name: "..." })`, may need updating. Keep visible labels in the expected names and remove redundant `aria-label` values. See the [before-and-after names and migration examples](https://www.saltdesignsystem.com/salt/components/date-input/accessibility#accessible-names).
