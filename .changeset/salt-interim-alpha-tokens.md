---
"@salt-ds/theme": minor
---

Updated the alpha palette tokens in the experimental Salt (Interim) theme to use theme neutrals instead of black.

- In light mode, `--salt-palette-alpha-contrast-*` and `--salt-palette-alpha-dark-*` now use `--salt-color-dove-900-*a`.
- In dark mode, `--salt-palette-alpha-*` and `--salt-palette-alpha-dark-*` now use `--salt-color-gray-900-*a`.

Existing alpha foundation tokens are retained for consumers that reference them directly.
