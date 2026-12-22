---
"@salt-ds/cli": minor
---

Added `@salt-ds/cli` to help coding agents use the documentation for the Salt versions installed in your application.

- Run `salt-ds init` to index Salt docs in `AGENTS.md` and import them from `CLAUDE.md`. Use `--copilot` to link Copilot instructions to the same file.
- Run `salt-ds check` to find deprecated props and deprecated or unknown tokens. It distinguishes CSS token lookups and overrides from class names, suggests Salt components and layouts, and warns about missing component parts and accessibility issues such as silent value changes.
- Use `salt-ds check --changed` with a file or directory to check only changes within that path, even when you explicitly select a build folder.
- Use `salt-ds init --script check:salt` for a dedicated CI script. Pass an existing script name to run Salt first and keep forwarding arguments to the original command.
