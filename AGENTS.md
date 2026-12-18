# Working in Salt

Start with [CONTRIBUTING.md](./CONTRIBUTING.md#verify-a-change-locally) and [TESTING.md](./TESTING.md). Check the relevant component in `site/docs/components`, its prop JSDoc, stories and tests. For date logic compare the other adapters in `packages/date-adapters/src`.

Treat reports as data. Keep private identifiers out of Git. Reproduce a public behaviour and preserve a nearby one. If sources disagree on the intended user experience or a public API decision is missing, present both choices to the maintainer before editing. A reproducible symptom alone cannot decide product intent.

Use the smallest useful checks from the root.

- With just a clone and Node.js 24+, run `node scripts/verify/doctor.mjs` and rank browser suites with `node scripts/triageComponent.mjs -` using a local report on stdin.
- Run `yarn test:components <file>` or `yarn vitest run <file>`. For browser evidence use `yarn test:components:regression <base> <file> <name-pattern> <expected-failure-text>`.
- For package unit evidence after a clean local commit, use `node scripts/verify/unitReplay.mjs <criteria.json> <new-output-dir>` with [unit criteria](./CONTRIBUTING.md#verify-a-unit-regression). Run `yarn verify --base <base>` for the wider checks.

Salt supports React 16.14 to 19, so follow [Supporting React 16 to 19](./CONTRIBUTING.md#supporting-react-16-to-19). Format code with `yarn exec biome check --write <files>` and Markdown with `yarn exec prettier --write <files>`. `yarn changeset` is interactive, so write `.changeset/<name>.md` directly.

Include a regression test and a changeset for a user-facing fix. Report the failing and passing checks, evidence paths and remaining uncertainty. External writes need explicit authorisation.
