---
"@salt-ds/core": patch
---

Fixed the top-level `onChange` handler on `Input`, `ComboBox` and `MultilineInput`. It now receives the change event on the native input or textarea, so you can read `event.currentTarget.value` directly. Changes inside adornments no longer trigger the field's handler.

Existing `inputProps.onChange` and `textAreaProps.onChange` handlers still run first. Calling `stopPropagation()` in the nested handler still skips the top-level handler and now lets `ComboBox` keep the edit.

If you explicitly typed a handler for the wrapper, use `ChangeEvent<HTMLInputElement>` for `Input` and `ComboBox`, or `ChangeEvent<HTMLTextAreaElement>` for `MultilineInput`.

Fixed `NumberInput` ignoring edits when `inputProps.onChange` was supplied. That handler receives every edit. The component still checks `pattern` and calls the top-level `onChange` for accepted changes.
