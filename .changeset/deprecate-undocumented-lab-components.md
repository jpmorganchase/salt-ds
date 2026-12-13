---
"@salt-ds/lab": minor
---

Deprecated the lab components that aren't documented on the Salt website, in preparation for removing them in the next release. `AvatarGroup`, `CompactStepper`, `StaticList`, `ToastGroup` and `TokenizedInputNext` aren't affected.

Deprecated exports, including types, are marked `@deprecated` so your editor shows which imports to replace. Most deprecated components and hooks also warn the first time they're used in development. Components that Lab identifies by their React element type, such as `Tab`, are marked deprecated but do not log a warning. Lab's own components don't warn when they use each other.

Replace the deprecated exports as follows:

- `ComboBox`, `ComboBoxDeprecated`, `Dropdown`, `FormField`, `Input`, `Tabs` and `Tabstrip`: use the equivalent components from `@salt-ds/core`. Use `FormFieldLabel` from `@salt-ds/core` instead of `FormLabel`, `useFormFieldProps` from `@salt-ds/core` instead of `useFormFieldLegacyProps`, and the `startAdornment` and `endAdornment` props of `Input` instead of `StaticInputAdornment`.
- `Toolbar`, `Tooltray`, `ToolbarField` and `ToolbarButton`: rebuild the layout with Core `Toolbar` and `Tooltray`. Put your controls inside the tray and review its [overflow settings](https://www.saltdesignsystem.com/salt/components/toolbar/usage).
- `List`, `ListNext` and the deprecated list hooks: use `ListBox` from `@salt-ds/core`.
- `TokenizedInput`: consider `ComboBox` from `@salt-ds/core` with `multiselect` first. If users need to enter their own values, use `TokenizedInputNext`.
- `CascadingMenu`: use `Menu` from `@salt-ds/core`.
- `FormGroup`: use `StackLayout` from `@salt-ds/core`.
- `LayerLayout`: use `Dialog`, `Drawer` or `Overlay` from `@salt-ds/core`.
- `DeckLayout` and `DeckItem`: consider `Carousel` from `@salt-ds/embla-carousel`.
- `Portal`: use `createPortal` from `react-dom` with an existing DOM target. Place the target in the appropriate Salt theme scope, or wrap the portaled content in a `SaltProvider` at the destination. If you use `disablePortal`, keep that conditional inline rendering in your application.
- `AppHeader`: follow the [app header pattern](https://www.saltdesignsystem.com/salt/patterns/app-header).
- `ButtonBar`: follow the [button bar pattern](https://www.saltdesignsystem.com/salt/patterns/button-bar).
- `ContactDetails`: follow the [contact details pattern](https://www.saltdesignsystem.com/salt/patterns/contact-details).
- `ContentStatus`: follow the [content status pattern](https://www.saltdesignsystem.com/salt/patterns/content-status).
- `FormattedInput`: follow the [formatted input pattern](https://www.saltdesignsystem.com/salt/patterns/formatted-input).
- `MenuButton`: follow the [menu button pattern](https://www.saltdesignsystem.com/salt/patterns/menu-button).
- `Metric`: follow the [metric pattern](https://www.saltdesignsystem.com/salt/patterns/metric).
- `SearchInput` and `QueryInput`: follow the [search pattern](https://www.saltdesignsystem.com/salt/patterns/search).
- `useResizeObserver`: use `useResizeObserver` from `@salt-ds/core`. It takes `{ ref, onResize }` and calls `onResize` without measurements, so read the element's size in the callback.
- `escapeRegExp`: use [`RegExp.escape()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/RegExp/escape), with a polyfill if you support browsers that don't have it yet.
- `ColorChooser`, `EditableLabel`, `Logo` and `Window`, and the responsive, collection and overflow hooks and utilities that support these components, such as `useOverflow`, `useEventCallback` and `useClickOutside`, have no replacement.
