---
"@salt-ds/date-components": patch
---

Fixed the accessible names of `DateInputSingle` and `DateInputRange` so they include the visible `FormFieldLabel` and any labels referenced by `aria-labelledby`.

- A single input labelled “Trade date” with `aria-label="Custom label"` is now named “Trade date”. The `aria-label` still applies when no label reference resolves.
- A range labelled “Trade period” now starts each name with “Trade period”, for example “Trade period Start date”. A top-level `aria-label` adds text to “Start date” and “End date”. An `aria-label` in `startInputProps` or `endInputProps` replaces that input's own label.

Update name-based queries such as `getByRole("textbox", { name: "Custom label" })` to expect the visible label, in this case “Trade date”.
