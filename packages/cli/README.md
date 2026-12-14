# @salt-ds/cli

Sets up coding agents with the documentation of your installed Salt packages, and checks Salt code against it.

```sh
npm install --save-dev @salt-ds/cli
npx salt-ds init
```

`salt-ds init` adds an index of your installed Salt docs to `AGENTS.md` and imports it from `CLAUDE.md`. Use `--copilot` to link to `AGENTS.md` from `.github/copilot-instructions.md`.

`salt-ds check` reports deprecated props and deprecated or unknown design tokens. It also flags missing component parts, color and token overrides, and accessibility issues such as a missing range for `NumberInput`. It suggests Salt components and layouts and links to relevant documentation when available. Use `--changed` to check only files changed since the last commit.

To add a dedicated CI script, run `npx salt-ds init --script check:salt`. To run Salt first in an existing script, pass its name, such as `--script lint`. If Salt passes, arguments such as `npm run lint -- --fix` reach the original command.

Both commands read the `docs` folders of installed Salt packages. If the CLI skips a package because its check data uses a newer format, upgrade the CLI. See [AI coding agents](https://www.saltdesignsystem.com/salt/getting-started/ai-coding-agents) for the options and client support.

Prop and part checks use the JavaScript compiler API exposed by TypeScript 6. If the application has no TypeScript or uses a package without that API, such as TypeScript 7, token checks still run. The CLI reports the skipped checks in the output and in JSON `notices`.

For color, prefer a component's API, or a semantic characteristic token for custom styling. Raw color foundations, including RGB and alpha variants, and color palettes are theme implementation details. The check warns about their direct use when the installed package supplies that metadata; documented non-color foundations, such as spacing, remain available. Categorical chart colors use semantic category tokens.

Scripts added by `init --script` use the package manager's application context, so an earlier `cd` in the script does not change which application is checked. Running `salt-ds check` manually still uses the current directory unless you pass `--project`.

The generated instructions also send agents repairing an accessibility issue or a failing accessibility check to Core's Fixing accessibility guide. Its path comes from the target application's installed Core manifest and resolved documentation path; with older packages that don't ship the guide, the instructions leave that sentence out.

Rerun `salt-ds init` after updating the CLI or adding or upgrading Salt packages. Use `salt-ds init --check` with the same setup options to detect stale generated instructions, including changes to the guidance when the indexed page list stays the same.
