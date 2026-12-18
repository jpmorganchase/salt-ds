# Rating arrow navigation · [#7126](https://github.com/jpmorganchase/salt-ds/issues/7126)

The [keyboard guide](../../../site/docs/components/rating/accessibility.mdx) requires wrapping. The [browser test](../../../packages/core/src/__tests__/__e2e__/rating/rating.browser.test.tsx) already expected a change in selection but skipped WebKit. [Rating](../../../packages/core/src/rating/Rating.tsx) relied entirely on the browser's radio handling. Repair `739331694` handles arrows at the ends and leaves moves between stars to the browser.

## Observed in WebKit

WebKitGTK MiniBrowser 2.52.6 on Linux ran the [Default story](../../../packages/core/stories/rating/rating.stories.tsx) with React 18.3.1 and trusted WebDriver key events. The same fixture used each revision's source with native defaults enabled. The table shows the focused star, checked value and values sent to `onChange`. FormData matched the checked value in each case.

| Keys from a fresh page        | Before · `ddcdb9eac`     | After · `739331694`  |
| ----------------------------- | ------------------------ | -------------------- |
| Tab, Left                     | 1, unchecked, no changes | 5, checked 5, [5]    |
| Tab, Left, Right              | 2, checked 2, [2]        | 1, checked 1, [5, 1] |
| Tab, Right with 5 preselected | 5, checked 5, no changes | 1, checked 1, [1]    |

On the repair, a controlled three-star group wrapped on Up and Down. A read-only group moved focus 1 → 3 → 1 while keeping value 1 and emitting no changes. Right-to-left horizontal wrapping and ordinary interior moves also passed. Safari on macOS and the pinned Playwright WebKit build remain unverified.

## Reproduce from the branch

Use the [WebKit assignment](../rating-webkit.json) and [environment-specific replay](../../readiness.md#require-a-specific-environment) to check the native five-star interaction. This requires Playwright WebKit and React 18.3.1. The Chromium exercise below checks the fallback separately. Its evidence cannot satisfy the WebKit assignment.

With dependencies and Chromium installed, run this from the repository root. The controlled test cancels the browser default in a parent after Rating receives the key. That exposes the missing fallback on engines that normally wrap. The separate five-star test runs with browser defaults intact on every engine.

```sh
node scripts/investigateComponents.mjs \
  packages/core/src/__tests__/__e2e__/rating/rating.browser.test.tsx \
  'SHOULD wrap focus and selection without native radio wrapping' \
  --before ddcdb9eac --after 739331694 \
  --expect-failure 'Left Arrow should wrap focus from the first star to the last'
```

The baseline stopped on star 1. The repair moved focus 1 → 3 → 1 and emitted one change per key. The command writes both keyboard timelines, end screenshots and Playwright traces beside its summary. With Playwright WebKit available, run the full suite with `TEST_BROWSER=webkit yarn test:components packages/core/src/__tests__/__e2e__/rating/rating.browser.test.tsx`.

## Independent review

A separate agent chose two checks before seeing the patch. It verified read-only focus and form state, then controlled callbacks, isolation from a second group and tab order. It reproduced the failing baseline assertion and passed all 30 Rating tests and seven independent probes on the repair in Chromium 154. The reviewer found no blocking issues.

One observable difference remains. Wrapping an editable group calls the destination input's `click()` during keydown, so the click is untrusted and occurs before ancestor keydown bubble handlers. A consumer can cancel in Rating's `onKeyDown` or during capture. Read-only wrapping moves focus without dispatching a click. Maintainer review and CI remain separate decisions.
