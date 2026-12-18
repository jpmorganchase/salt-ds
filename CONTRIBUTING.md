# Contributing to Salt

Follow below instructions to contribute to Salt.

1. Run `yarn` to install dependencies. If this step is stuck, check your proxy setting.
2. Run `yarn build` to build all packages across the repo. This is required to run Storybook or the site.
3. Run `yarn storybook` to run a local instance of [storybook](https://storybook.js.org/docs/get-started/install#start-storybook) for development
4. Run `cd site && yarn serve` to run a local instance of the [documentation](https://www.saltdesignsystem.com/) site.
5. Optionally, run `git config blame.ignoreRevsFile .git-blame-ignore-revs` so that `git blame` skips the bulk formatting commits listed in `.git-blame-ignore-revs`. GitHub's blame view already skips them.

## Build tooling

Package JavaScript is built with tsdown (using Rolldown) into `dist-cjs` and `dist-es`. Component CSS is imported as text so Salt's style injection continues to control nonces and target windows. CSS and generated country components are explicit entries to preserve their existing CommonJS default exports when imported directly. The separate CSS bundles and themes use esbuild.

TypeScript 7 generates `dist-types` declarations with full type inference and runs `yarn typecheck`. The native compiler is installed as `@typescript/native` and invoked through `scripts/typescript.mjs` to avoid relying on the shared `tsc` executable. TypeScript 6 remains installed as `typescript` for tools that use its JavaScript API, including Storybook's prop documentation.

Run `node scripts/checkPackages.mjs` after `yarn build` to validate package outputs, dependency boundaries and that every relative import resolves inside the packed archive.

`yarn build` uses Yarn workspaces to build independent packages in parallel and dependencies before their consumers. Each JavaScript package builds both module formats alongside its declarations. Package build commands also work individually. Each package that generates declarations needs its own `tsconfig.json`.

Every build clears package outputs and regenerates assets, with no build cache. Generated files are formatted in batches with the native Biome CLI. The CSS jobs share one process while preserving stylesheet import order. Pass package names to rebuild specific CSS bundles, for example `yarn bundle:css core lab`.

## Packages

The repo contains below packages under `/packages`

- ag-grid-theme: Custom theme for [AG Grid](https://ag-grid.com/)
- core: Stable components for production use
- countries: [Country symbol](https://www.saltdesignsystem.com/salt/components/country-symbol/) components following ISO 3166
- icons: [Icon](https://www.saltdesignsystem.com/salt/components/icon/) components
- lab: Experimental components may or may not land in core
- styles: [Style injection](https://storybook.saltdesignsystem.com/?path=/docs/documentation-style-injection--docs) implementation
- theme: Implementation of Salt theme and design tokens, using CSS variables
- window: [Desktop support](https://storybook.saltdesignsystem.com/?path=/docs/documentation-desktop-support--docs) implementation to support platforms like [OpenFin](https://www.openfin.co/)

## How to's

### How to add a new icon

1. Export the icon from the Salt DS Assets Figma file as SVG and add it to the `packages/icons/src/SVG` folder.
   - Name it using kebab casing e.g. `icon-name.svg`. Solid variants use the `_solid` suffix e.g. `icon-name_solid.svg`.
   - Remove everything except the icon paths (Figma frames, background rects, wrapping groups) and remove `fill` attributes so the icon inherits its color.
   - Keep the `width="12" height="12" viewBox="0 0 12 12"` attributes. See existing SVGs in the folder for reference.
2. If the icon replaces an existing one, add an entry to `DEPRECATED_ICONS` in `packages/icons/scripts/generateIcons.mjs`, e.g. `{ componentName: "OldName", replacement: "NewName", since: "1.20.0" }`. Keep the deprecated icon's SVG and exports for compatibility.
3. Update the search terms and category in `site/src/components/icon-preview/salt-icon-synonym.json`. A row covers both the outline and solid variants. Remove rows for deprecated icons. The site gets deprecations from the generator.
   For bulk imports, `node scripts/makeSynonym.mjs` replaces the JSON from `scripts/Icons Synonym List.xlsx`. Check the diff for unrelated changes and keep the spreadsheet out of Git.
4. Navigate to `packages/icons` e.g. `cd packages/icons`.
5. Run `yarn build:icons` to validate metadata and regenerate the components, CSS, stories and site index.
6. From the repository root, run `yarn test:components packages/icons` to verify the icons.
7. Write a changeset using `yarn changeset`, this should have the format:

```md
---
"@salt-ds/icons": minor
---

Added `IconNameIcon`.
```

### Documenting props

Document every prop in a component's props interface with JSDoc. Editors show the JSDoc in tooltips, and `site/propsGen.js` uses `react-docgen-typescript` to build the props tables on the site. The tables render the description as Markdown and show the default in a code cell.

Run `yarn lint:jsdoc` to check props against these standards. CI runs it too. It checks the props of core, date-components, embla-carousel and the other stable packages, but not lab. It checks the format, phrasing, defaults and spelling of each prop's JSDoc, and that the props tables don't show a prop with no description. It can't check that a description is accurate. When a rule doesn't apply, put a comment above the JSDoc with the rule's name and the reason, for example `// jsdoc-lint-ignore default: <reason>`.

#### Format

- Use a `/** */` block directly above the prop. Editors and the props tables ignore `/* */` and `//` comments.
- Put `/**` and `*/` on their own lines, and start each line between them with `*`. Don't close with `**/` or put text on the closing line.
- Start each description with a capital letter and end each sentence with a period.
- Put the description first and tags after it, with `@deprecated` last. Text after a tag becomes part of that tag.
- Use American English, as the site does, for example "color", "customize" and "behavior".
- Wrap code in backticks. This includes the names of props, components and types, CSS variables, HTML elements and attributes, and values written as they are in code, such as `` `true` ``, `` `300` `` and `` `"top"` ``. When you describe what the prop's own component shows, you can name it without backticks, such as "the Tooltip arrow".

#### Content

- Describe what the prop does for someone using the component. A short example of what it's for can help, but keep guidance on when to use it on the site.
- Don't repeat the type, which the props tables already show. Only list the values of a union to explain what each one does, or when the type is an alias such as `FormFieldLabelPlacement`, which the props tables show by name.
- Give units, for example "Delay in milliseconds before the Tooltip is shown."
- Say when a prop only applies with other props, for example "Only applies when `direction` is `"horizontal"`."
- Say when a prop is needed for accessibility, for example when it gives the component its accessible name.
- Describe props that you redeclare from an extended interface. Descriptions from other libraries might not fit Salt's component. For example, Floating UI documents `open` with `@default false`, but Salt's `Tooltip` opens and closes itself when `open` isn't set.
- Don't extend an interface that has props the component doesn't support. Remove them with `Omit` so that they don't appear in editors or the props tables.

#### Native props

Components inherit HTML attributes and event handlers from the element they render, for example `onClick` from `button`. React's types don't describe these props, and the props tables leave them out, so editors and the site treat them as standard HTML.

- Don't redeclare a native prop only to describe it. It would show in the props table while the component's other native props don't.
- Redeclare a native prop when Salt changes it: its type, the element it's applied to, when it's called, or a parent that also sets it. Describe what's different, using the phrasing below. For example: "Callback fired when the button is clicked. It isn't fired when the button is disabled or loading."
- Redeclare `children` when the component expects particular content, and say what it is, for example "The content of the Toggletip, usually a `ToggletipTrigger` and a `ToggletipPanel`."
- Hooks and other interfaces that don't extend an element's props declare and describe every prop, including ones named like native props.

#### Phrasing

| Prop                                       | Pattern                                               | Example                                                     |
| ------------------------------------------ | ----------------------------------------------------- | ----------------------------------------------------------- |
| Boolean                                    | If `true`, …                                          | If `true`, the Tooltip arrow is hidden.                     |
| Event callback, such as `onChange`         | Callback fired when …                                 | Callback fired when the open state changes.                 |
| Controlled, such as `value` or `open`      | … Use with its change callback to control it.         | The value of the slider. Use with `onChange` to control it. |
| Uncontrolled, such as `defaultValue`       | The initial … Use when the component is uncontrolled. | The initial value. Use when the component is uncontrolled.  |
| Props for an element, such as `inputProps` | Props applied to …                                    | Props applied to the `input` element.                       |
| Anything else, including other functions   | A noun phrase, usually starting with "The"            | The function that formats the value.                        |

Document a callback's arguments with `@param name - Description.` when they aren't obvious, for example when `event` can be `null`.

#### Defaults

- Document a default with `@default` instead of in the description. Editors show the tag, and the props tables can't always find a default in the code.
- Write the value as it is in code, for example `@default "top"`, `@default 300` or `@default true`. Don't use backticks or single quotes, and don't end the value with a period.
- Don't document a default of `false` or `undefined`. An unset prop is already `undefined`, which a boolean treats as `false`.
- When you change a default in code, update the JSDoc too.

Some defaults change with other props, come from a parent component or are calculated. Use `@default` for the value that the prop has when nothing else affects it, and explain the rest in the description:

- **Another prop or a parent changes the default.** Use `@default` for the default on its own, and say what changes it. For example, `Text`'s `color` has `@default "primary"` and "When `styleAs` is `"inherit"`, it defaults to `"inherit"`." `ToggleButton`'s `sentiment` has `@default "neutral"` and "Inside a `ToggleButtonGroup`, it defaults to the group's `sentiment`."
- **A parent can also turn it on.** Some components combine a prop with a parent's value, so setting the prop to `false` doesn't override the parent. Say so. For example: "The input is also disabled when the surrounding `FormField` is disabled."
- **There's no fixed value.** When the default is calculated or generated, don't use `@default`. Describe how it's worked out instead, for example "Defaults to the number of decimal places in `value` or `step`, whichever is greater." or "When not set, an ID is generated."

#### Example

```tsx
export interface ExampleProps {
  /**
   * If `true`, the arrow is hidden.
   */
  hideArrow?: boolean;
  /**
   * If `true`, the items wrap onto the next line.
   * @default true
   */
  wrap?: boolean;
  /**
   * Delay in milliseconds before the popup is shown.
   * @default 300
   */
  enterDelay?: number;
  /**
   * The placement of the popup relative to its trigger.
   * @default "right"
   */
  placement?: "top" | "right" | "bottom" | "left";
  /**
   * Callback fired when the open state changes.
   */
  onOpenChange?: (open: boolean) => void;
  /**
   * If `true`, the example has hover styling.
   * @deprecated since 1.71.0. Use `InteractableExample` instead.
   */
  hoverable?: boolean;
}
```

Components don't need their own JSDoc. Add it when a component isn't meant to be used directly or is easy to misuse.

These standards apply to new and changed props. Bring a lab component's props up to them before moving it to core.

### Prop deprecation

To deprecate a prop, you should:

1. Add a `@deprecated` tag to the prop's JSDoc, after its description. Say which version deprecated the prop and what to use instead, for example ``@deprecated since 1.71.0. Use `InteractableCard` instead.`` Don't write "Deprecated" in the description instead of using the tag, because editors only strike through props that have the tag.
2. Update the component's documentation to reflect the deprecation, including the reason for deprecation and the recommended alternative.
3. Add a changeset with the deprecation information, including the prop name, the reason for deprecation, and the recommended alternative. The changeset should contain a diff code block.

### Supporting React 16 to 19

Salt supports React 16.14 and later, so components can only use APIs that are available in React 16, or feature-detect newer ones, as `useId` does. In particular:

- Keep using `forwardRef` and `Context.Provider`, and don't use React 19 APIs such as `use`, `useActionState` or `ref` as a prop.
- Use `ReactElement` instead of the global `JSX` namespace, which was removed from the React 19 types.
- Type ref objects for DOM elements as `RefObject<HTMLElement | null>` when they are only read, as `Ref<HTMLElement>` when they are only passed to a `ref` prop, and as `MutableRefObject<HTMLElement | null>` when they are both, so they work with refs created with `useRef(null)` in every version of the React types.
- Merge refs with `useForkRef`, which supports the cleanup functions that React 19 callback refs can return. In props getters, which can't call hooks, use the internal `forkRef` instead.
- Don't spread a props object that contains `key` into JSX, and don't use `defaultProps` on function components.

To check types, run:

- `yarn typecheck` and `yarn typecheck:react19` to type check the source with the React 18 and 19 types.
- `yarn typecheck:consumer` after `yarn build` to type check an application that uses the built packages with the React 16 to 19 types.

### Render prop support

Expose `render` when consumers need to compose a Salt component with another component, such as a routing link, or when changing the rendered element is a valid case-by-case escape hatch. Keep the default element semantically correct so most consumers do not need `render`.

When adding `render` support to a component:

1. Include `RenderPropsType` in the component props.
2. Build the complete props object for the default element before calling `renderProps`. Include `className`, styles, event handlers, ARIA attributes, data attributes, `children`, and `ref`.
3. Call `renderProps` at the boundary where the default element would otherwise be rendered.
4. If behavior depends on props that a JSX render element can override, inspect the element returned by `renderProps` before deciding what to render. For example, external-link indicators should follow the final rendered `target`, not only the component's incoming `target` prop.
5. Remember that JSX render elements are merged by Salt: event handlers are chained, `className` values are combined, `style` objects are shallow-merged, and the render element's other props win when provided.
6. Remember that callback render functions control their own prop spreading. Salt passes the props, but the callback must apply them to the returned element.
7. Add tests for the default element, JSX render elements, callback render functions, prop overrides that affect behavior, and ref or event-handler behavior when the component depends on them.

Consumer-facing guidance should stay in the [render prop guide](./site/docs/getting-started/render-prop.mdx).

### React Server Components

Salt components can be imported from React Server Components. The build adds the `"use client"` directive to every module that uses React, so don't add it to source files. Server-safe utilities in unmarked modules, like `makePrefixer`, stay usable on the server. Utilities that access browser APIs still require a browser environment. Everything a marked module exports is client-only, so put utilities and constants that should work on the server in their own modules, not alongside components or hooks.

To check that the built packages work in React Server Components, run `yarn test:server-components` after `yarn build`. It builds a Next.js App Router app whose pages are Server Components, then uses Chrome to check Calendar hydration across server and browser time zones.

### Theming

Additions and updates to the theme come from our designers. Any changes to the theme should have solid reasoning, be well-documented and follow clear steps for any necessary deprecation. All Salt theme tokens are prefixed with `--salt-`, followed by `-<characteristic | foundation>-`, and then the intent of the token: for example `--salt-actionable-cta-background`. For more information on tokens, see our [Theme docs](https://storybook.saltdesignsystem.com/?path=/docs/theme-about-the-salt-theme--docs). Tokens should align 100% with Figma to ensure ease of communication between designers and developers.

#### How to add new tokens

1. Add the token to the appropriate `.css` file in `packages/theme/src/css`
2. Document the token if appropriate in the foundations section on the site.
3. Add a changeset listing the new tokens.

#### How to remove/deprecate tokens

If tokens are for some reason removed from the theme, this is a breaking change, and you must add them to the `deprecated` folder.

1. Move the token and its value to the respective `theme/src/css/deprecated/<characteristics | fade | foundations | palette>` file.
2. Remove the token from its original file.
3. [Optional]: If you have renamed the token but kept the value the same, point the token to the renamed.
4. [Optional]: If you want to fully remove the token, but there is a token with a different value that should be used as a replacement, note this in the deprecation comments.

i.e. In `characteristics/text.css`, 3 tokens are to be fully removed:

```css
.salt-theme {
  --salt-text-token-1: red;
  --salt-text-token-2: blue;
  --salt-text-token-6: green;

  /* Deprecate all below */
  --salt-text-token-3: var(--salt-text-token-2);
  --salt-text-token-4: purple;
  --salt-text-token-5: pink;
}
```

In `theme/src/css/deprecated/characteristics.css`, add these 3 tokens:

```css
.salt-theme {
  --salt-text-token-3: var(--salt-text-token-2); /* Use --salt-text-token-1 */
  --salt-text-token-4: purple;
  --salt-text-token-5: pink; /* Use --salt-text-token-1 */
}
```

5. Add a changeset with the appropriate information.
6. Any components using the deprecated tokens where the replacement token has the same value can use the replacement token instead immediately. If the value of the replacement token differs, this should be noted in the changeset.

### Verify a change locally

From the repository root, Git and Node.js 24+ are enough to check prerequisites, locate a browser suite and inspect the verification plan. Use a local file or pipe a report to `node scripts/triageComponent.mjs -`. No tracker credentials or downloads are needed for discovery.

```sh
node scripts/verify/doctor.mjs
node scripts/triageComponent.mjs scripts/__tests__/fixtures/mega-menu.jira.json
node scripts/verify.mjs --plan --base HEAD
```

Before going offline, install dependencies with the pinned Yarn release (`yarn install --immutable`) and keep the Git revision to compare. Without a global Yarn command, replace `yarn` with the `node` command the doctor prints for the checked-in release. Both replay commands use Git and tar. Browser tests also need a local browser. Use `--no-browser` with the doctor for unit work. If prerequisites are missing, report what you could establish from source and which checks still need to run.

- **Components** · [Find a suite](#find-browser-tests-from-a-saved-report), run `yarn test:components <file>` and [replay the failing interaction](#verify-a-component-regression). Trace the adjacent behaviour separately.
- **Package logic** · Run `yarn vitest run <file>` and [replay the regression with a passing control](#verify-a-unit-regression).
- **Wider checks** · Run `yarn verify --base <local-ref>` for the whole change. Add `--task <key>` to group attempts locally.

`yarn verify` compares the working tree with its merge base with the local `origin/main` or `main`. It includes staged, unstaged and untracked files. Use `--base HEAD` for uncommitted work or `--base <local-ref>` for another branch. A missing explicit ref fails. Without a local main branch, verification runs the full suite and checks changesets for uncommitted work. `--plan` previews the selection without running checks.

Verification, visual comparisons and regression replays check HEAD and the working tree at the start and end. A changed HEAD or a switch between clean and dirty fails the run. Use a dedicated, clean checkout for review evidence. Dirty runs are for iteration.

`verificationReview` lists changes to tests, workflows and other verification inputs. To check a candidate independently, run `node scripts/verify/review.mjs <base-sha> <candidate-sha>` from a trusted Salt checkout containing both commits. The command needs only Git and Node.js.

| Command                          | Coverage                                                                                                                                                                                                                                                                            |
| -------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `yarn verify:doctor`             | Checks the Yarn pin and installed dependencies, opens the configured browser headlessly and checks package entry points. Add `--build` to fail on missing outputs or sources newer than the build.                                                                                  |
| `yarn verify --unit`             | Checks package import boundaries, changesets and generated icons without rewriting files. Runs unit tests and repeats calendar and Day.js checks in New York and London.                                                                                                            |
| `yarn verify`                    | Adds lint, formatting and type checks. For package source changes it builds from checked-in sources and checks a consumer against React 16–19 types. Follows TypeScript imports through stories to select browser suites. Shared or unmapped inputs trigger the full browser suite. |
| `yarn verify --full`             | Forces package, consumer and browser coverage. CI still runs the full React browser matrix separately.                                                                                                                                                                              |
| `yarn verify:visual --base HEAD` | Compares Button, Checkbox and Input in Salt and Salt Next, light and dark, at all five densities. Requires Chromium and tar. A pixel change exits nonzero.                                                                                                                          |

Each package with changes under `packages/*/src` outside tests needs a release decision in a changed changeset. Use `yarn changeset` for user-facing changes. For an internal change, Changesets accepts `"@salt-ds/core": none` with a summary explaining why no release is needed.

The latest result is in `.verification/report.json`. Full local browser runs use sequential shards sized for at most 24 expected files each. CI controls its own matrix. The report lists their JSON files in `browserReports` and verification requires a passing test in every applicable file. The panels theme suite requires React 18 or later. Each run keeps its own logs, browser results and failure traces with actions and screenshots in `.verification/run-*/`. For DOM snapshots and network activity, use `yarn test:components:trace <file.browser.test.tsx>` on the affected suite. Visual comparisons write before, after and diff PNGs plus `summary.json` under `.verification/visual/`. The standalone Node entry points are `scripts/visual.mjs` and `scripts/verify/feedback.mjs`.

### Find browser tests from a saved report

Run from the repository root with Node.js 24 or later. Discovery reads a single Jira issue JSON file (`key`, `fields.summary` and text or rich-text `fields.description`), Salt GitHub issue JSON (`number`, `title`, `body`) or plain text. Use `-` for stdin. It ranks local test files using component names, package names and test variants. It needs no installed packages, network, agent or tracker credentials.

To capture evidence offline, install dependencies with `yarn install --immutable` and have Chrome or Chromium available before disconnecting. Select a candidate number and optionally filter by test name. An empty list means no component name matched.

```sh
node scripts/triageComponent.mjs scripts/__tests__/fixtures/mega-menu.jira.json --trace 1 'skips inert content'
```

The command stores results and traces under `.vitest/`. If the report has an issue reference, `issue.json` records that reference and the selected file. The report body stays out of the evidence. To view a trace locally, run `node node_modules/playwright/cli.js show-trace <path-to-trace.zip>`.

### Reproduce a browser interaction

`yarn test:components` runs against source locally. CI tests built packages after `yarn build`. Both use Chrome by default. Linux development machines without Chrome can use system Chromium at `/usr/bin/chromium`. Set `SALT_CHROMIUM_EXECUTABLE` to choose another binary.

To replay keyboard focus leaving the Mega Menu, run the following from the repository root.

```sh
yarn test:components:trace packages/core/src/__tests__/__e2e__/mega-menu/mega-menu-keyboard-navigation.browser.test.tsx 'skips inert content|tabbing out after the last trigger'
```

The optional second argument filters test names. The command prints the Playwright viewer command and saves traces and `results.json` under a fresh `.vitest/` directory. To capture a whole file against built packages, supply its path as `trace_file` when running the Test workflow manually.

### Investigate a keyboard journey

Choose one package browser test. Its interactions drive the browser. For example, replay forward and reverse Tab through a card group.

```sh
yarn test:components:investigate packages/core/src/__tests__/__e2e__/interactable-card/interactable-card.browser.test.tsx 'uses one tab stop and exits the group'
```

Run from the root with installed dependencies and a local browser. The offline Node entry point is `node scripts/investigateComponents.mjs`. By default it tests the working tree. Add `--before <local-ref>` for a comparison, or also set `--after <local-ref>` to [compare two historical revisions](./test/tasks/6543/README.md#replay-the-regression). Git and tar supply package sources while tests, stories, theme and dependencies come from the checkout. Use `CI=false` to run from source.

Both runs must pass unless `--expect-failure '<distinctive assertion text>'` specifies the expected failure on the first revision. A timeout, ambiguous match or missing browser keyboard input fails the investigation.

A fresh `.vitest/k-*/` directory holds each run's Playwright trace, Vitest results, `events.json` with key presses and focus destinations, and `end.png` captured after test teardown hooks. Use the trace for earlier frames. A successful run writes `summary.json` with revisions and file hashes. These files can include typed text. Use public examples and review evidence before sharing.

### Verify a component regression

Run the same browser test against a known failing commit and the working tree. This example replays a Mega Menu focus bug.

```sh
yarn test:components:regression 404d97fb08 packages/core/src/__tests__/__e2e__/mega-menu/mega-menu-keyboard-navigation.browser.test.tsx 'skips inert content' 'Focus should move directly to Services'
```

Select one package test by name pattern and supply a distinctive part of the expected assertion message. An optional final argument records a Jira key such as `DEMO-421` or a Salt GitHub issue number. For offline use, run `node scripts/checkComponentRegression.mjs` with the same arguments and a locally available baseline commit. The command uses Git and tar to isolate the old package sources, keeping the current tests, stories and dependencies. When the specified assertion fails on the old source and the same test passes locally, the command saves `summary.json` alongside both Vitest reports and Playwright traces under `.vitest/r-*/`.

GitHub Actions is optional. To replay on a pushed branch, supply a baseline SHA from that branch’s history. Only use public information in workflow inputs. GitHub Actions keeps the `component-regression` artifact for seven days, including any partial evidence if the replay fails.

```sh
gh workflow run browsers-cron.yml --ref "$(git branch --show-current)" \
  -f baseline=404d97fb08 \
  -f test_file=packages/core/src/__tests__/__e2e__/mega-menu/mega-menu-keyboard-navigation.browser.test.tsx \
  -f test_pattern='skips inert content' \
  -f assertion='Focus should move directly to Services'
```

Add `-f browser=webkit` or `-f browser=firefox` to replay on that engine. The default replay uses Chromium. This single-test artifact supports investigation. For a regression, preserved behaviour and full gate in one run, use [hosted component verification](./test/readiness.md#hosted-component-verification). Leave both baseline and assignment inputs blank for the usual Firefox and WebKit suite.

### Verify a unit regression

For a tracked `packages/<package>/src/__tests__/…/*.spec.ts`, save a private JSON object with six strings in `.verification/criteria.json`. Use `task` for the local key, `base` for the full ancestor SHA and `file` for the spec path. Give `target` and `preserve` the full names of two tests in that file, joining suites and titles with a spaced separator as in `suite > test`. Set `message` to a distinctive part of the expected assertion failure.

After committing the fix and test, use a clean checkout and a new output directory.

```sh
node scripts/verify/unitReplay.mjs .verification/criteria.json .verification/unit-1
```

Inspect `summary.json` and both Vitest reports. The target must fail as expected on the base, the control must pass on both revisions and every test in the spec must pass on the candidate.

### Optional workflow exercises

Try the [single-agent ToggleButtonGroup exercise](./test/tasks/README.md) with one clone. The [rollout plan](./salt-workflow-plan.md#2-what-exists-today) covers handovers, independent review and historical trials. Routine checks work without a task journal or a reviewer.

When a defect depends on a specific browser, React version or consumer app, use [environment-specific criteria](./test/readiness.md#require-a-specific-environment). Review live assignments and human-led comparison work with the [offline pilot scorecard](./test/pilot/README.md).

### Follow up on a recurring cause

To measure retries, reuse an optional `--task` label such as a Jira key, issue number or local nickname. `yarn verify:feedback` summarises first attempts, median duration and failures by distinct task. After review or release, record an intervention or escaped regression with `yarn verify:feedback --task DEMO-421 --event intervention` or `--event escaped-regression`. Missing observations stay unknown.

[Group and resolve recurring causes](./salt-workflow-plan.md#follow-up-on-a-recurring-cause) after reviewing the underlying failures.

### Pull requests

- Most pull requests should have a related issue. This helps us track the changes, agree scope and ensures that the pull request is addressing a specific problem or feature.
- Small pull requests are preferred, as they are easier to review and test. If you have a large change, consider breaking it down into smaller pull requests.
- Pull requests should include tests for any new functionality or changes to existing functionality. These can either be behavioral tests using Vitest browser mode or visual tests using Chromatic.
- Follow the [testing strategy](./TESTING.md) for behavior-focused tests and accessible interactions.
- Browser tests run with React 16, 17, 18 and 19 in CI, using Strict Mode from React 18, and fail if React logs a warning about an API that is deprecated or behaves differently in other versions.
- Browser tests run nightly in Firefox and WebKit. To run them locally in another browser, install it with `yarn playwright install <browser>` and set `TEST_BROWSER`, e.g. `TEST_BROWSER=webkit yarn test:components`.
- Pull request titles and commits should be written in the present tense, e.g. "Add new icon" or "Fix bug in component".
- Each user-facing change should be documented in a changeset. The changeset should be written in past tense, e.g. "Added new icon" or "Fixed bug in component".
- To help efficiency, please self-review your pull request before submitting it.
- If your pull request is not ready for review, please mark it as a draft. This will help us avoid reviewing pull requests that are not ready.

#### Chromatic

<!-- cspell:ignore Turbosnap turbosnap -->

##### Pull requests

Add the `chromatic` label once your pull request is ready for review and you have tested it locally. Chromatic snapshots all enabled stories on labeled pull requests. Each snapshot has a cost. On pushes to `main`, TurboSnap limits snapshots to affected stories.

##### QA stories

- QA stories should be inside a QA stories file e.g. `button.qa.stories.tsx`.
- The title in the metadata should include the component name e.g. "Button QA".
- Since there is a cost associated with running Chromatic, QA stories should be limited to the minimum number of stories required to test the component. You can use the `QAContainer` to show multiple variants of a component.

To enable Chromatic to run these stories, you will need to add extra parameters to the stories e.g.:

```ts
Story.parameters = {
  chromatic: {
    disableSnapshot: false,
  },
};
```
