---
"@salt-ds/core": patch
"@salt-ds/countries": patch
"@salt-ds/date-components": patch
"@salt-ds/embla-carousel": patch
"@salt-ds/icons": patch
"@salt-ds/lab": patch
---

Fixed React DevTools showing names such as `Button2` when a bundler renames a Salt component's `forwardRef` render function. In development, DevTools now shows the original name, such as `ForwardRef(Button)`.
