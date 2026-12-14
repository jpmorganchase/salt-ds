---
"@salt-ds/core": minor
"@salt-ds/countries": minor
"@salt-ds/date-components": minor
"@salt-ds/embla-carousel": minor
"@salt-ds/highcharts-theme": patch
"@salt-ds/icons": minor
"@salt-ds/lab": patch
"@salt-ds/styles": patch
"@salt-ds/window": patch
---

Added the `"use client"` directive to modules that use React, so Salt components can be imported directly from React Server Components, such as pages in the Next.js App Router. Server-safe utilities in unmarked modules, such as `makePrefixer`, `getCurrentBreakpoint` and `resolveResponsiveValue`, can still be called on the server. Utilities that access browser APIs still require a browser environment. Utilities and constants defined alongside components or hooks, such as `DEFAULT_ICON_SIZE`, can only be used in Client Components.

You can replace imports from a wrapper that only re-exports Salt components with direct imports from the Salt package. Keep a Client Component when it supplies handlers, hooks or a date adapter. See the [React Server Components guide](https://www.saltdesignsystem.com/salt/getting-started/server-components) for examples.
