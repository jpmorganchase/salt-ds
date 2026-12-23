# @salt-ds/window

## 0.1.4

### Patch Changes

- 27433a7: Added the `"use client"` directive to modules that use React, so Salt components can be imported directly from React Server Components, such as pages in the Next.js App Router. Server-safe utilities in unmarked modules, such as `makePrefixer`, `getCurrentBreakpoint` and `resolveResponsiveValue`, can still be called on the server. Utilities that access browser APIs still require a browser environment. Utilities and constants defined alongside components or hooks, such as `DEFAULT_ICON_SIZE`, can only be used in Client Components.

  You can replace imports from a wrapper that only re-exports Salt components with direct imports from the Salt package. Keep a Client Component when it supplies handlers, hooks or a date adapter. See the [React Server Components guide](https://www.saltdesignsystem.com/salt/getting-started/server-components) for examples.

## 0.1.3

### Patch Changes

- 2fa23b6: Added descriptions to props that had none, such as the date picker panels' `onSelectionChange` and `CalendarProps`, `LazyCountrySymbol`'s `code`, `WindowProvider`'s `window`, the `children` of providers such as `CSPProvider` and `StyleInjectionProvider`, and the `ref` of components such as `ComboBox`, `Dropdown`, `ListBox`, `Text` and the layout components.
- e1e38ea: Packages are now built with tsdown and their type declarations are generated with TypeScript 7. Entry points, export maps and existing deep import paths are unchanged. The compiled output now includes shared compiler helper modules under `_virtual/`.

## 0.1.2

### Patch Changes

- 2a5cb0d: Refined the context typing so the default window value is correctly represented as `Window | null`.

## 0.1.1

### Patch Changes

- abfc4364: Corrected the minimum supported version of React. It has been updated to 16.14.0 due to the support for the new [JSX transform](https://legacy.reactjs.org/blog/2020/09/22/introducing-the-new-jsx-transform.html)

## 0.1.0

### Minor Changes

- d78ff537: Added @salt-ds/styles and @salt-ds/window packages

  These packages are introduced to support uses of Salt in a desktop application where pop-out elements such as tooltips are rendered into separate windows with no previously added CSS.

  The insertion point where useComponentCssInjection inserts styles can be controlled via InsertionPointContext
