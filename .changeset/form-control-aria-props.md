---
"@salt-ds/core": patch
---

Fixed `aria-label`, `aria-labelledby` and `aria-describedby` being applied to the root element of `Input`, `MultilineInput`, `NumberInput`, `ComboBox`, `Checkbox`, `RadioButton` and `Switch` instead of their `input` or `textarea` element. You can pass these three props directly; existing `inputProps` and `textAreaProps` values remain supported. Keep other native props in those objects where required by the component's API.

```tsx
<Input aria-label="Search" />
<Checkbox aria-labelledby="row-1-name" aria-describedby="row-1-status" />
```

- If `aria-label` is set both on the component and in `inputProps` or `textAreaProps`, the one in `inputProps` or `textAreaProps` takes precedence.
- `aria-labelledby` and `aria-describedby` IDs are merged in this order: `FormField`, `inputProps` or `textAreaProps`, then the top-level prop. Repeated IDs are included once. A resolving `aria-labelledby` takes precedence over `aria-label`.
- Inside a `FormField`, a `CheckboxGroup` or `RadioButtonGroup` receives the field's label and description IDs. Individual options keep their own labels and descriptions without repeating the field IDs.
- Previously supplied top-level values can now change the control's name or description, and the wrapper no longer has those attributes. Review name-based tests and wrapper selectors. See the [migration guidance](https://www.saltdesignsystem.com/salt/components/form-field/accessibility#label-and-description-props).
- Fixed repeated tooltip descriptions when these props are forwarded to a control in a `FormField`. An explicit top-level `aria-describedby` on the trigger retains precedence over the generated tooltip reference. Before moving a nested description to the top level, review [how to combine trigger and tooltip descriptions](https://www.saltdesignsystem.com/salt/components/tooltip/accessibility#explicit-trigger-descriptions).
