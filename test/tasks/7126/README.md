# Rating arrow navigation · [#7126](https://github.com/jpmorganchase/salt-ds/issues/7126)

The [keyboard guide](../../../site/docs/components/rating/accessibility.mdx) requires wrapping. The [browser test](../../../packages/core/src/__tests__/__e2e__/rating/rating.browser.test.tsx) already expected a change in selection but skipped WebKit. [Rating](../../../packages/core/src/rating/Rating.tsx) relied entirely on the browser's radio handling. Repair `739331694` handles arrows at the ends and leaves moves between stars to the browser.

## Observed in WebKit

### Hosted readiness

[Run 50267162706](https://github.com/jpmorganchase/salt-ds/actions/runs/50267162706/job/155040011948) verified [`581291157`](https://github.com/jpmorganchase/salt-ds/commit/58129115740d0eb786c5ff53022ce34b9dc0a50b) against `ddcdb9eac` on 18 December 2026. The [assigned interaction and control](../rating-webkit.json) ran on Linux with WebKit 27.2 (build 2388) and React 18.3.1.

| Check             | Evidence                                                                                                                        |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| Regression        | The baseline failed the first Left focus assertion. The candidate wrapped on Left, Right, Up and Down.                          |
| Read-only control | Up moved focus from star 1 to 5. Star 1 stayed checked and `onChange` never fired.                                              |
| Full gate         | All 16 checks passed. Eight shards covered 172 browser files with 4,060 passing tests and 40 skips. All 30 Rating tests passed. |

An independent reviewer reproduced `component verified` in a clean clone without dependencies. The [offline check](../../readiness.md#hosted-component-verification) verified all 33 hashes against the checkout and [evidence archive](https://github.com/jpmorganchase/salt-ds/actions/runs/50267162706/artifacts/17214473131). It rejected a changed digest, different commit, skipped control, substituted browser and wrong baseline assertion in separate checks.

The [pilot assignment](../../pilot/README.md#pilot-snapshot) now awaits external CI and verification review decisions. The receipt applies only to the tested commit. Safari on macOS remains unverified.

### Playwright regression replay

[Run 50259409385](https://github.com/jpmorganchase/salt-ds/actions/runs/50259409385/job/155014057421) on 18 December 2026 ran the [assigned five-star test](../rating-webkit.json) on Linux with Playwright 1.65.2, WebKit 27.2 (build 2388) and React 18.3.1. Both traces contain the same [test source](https://github.com/jpmorganchase/salt-ds/blob/f71f6446b8caaa55a995cb60f54a87d46da768d5/packages/core/src/__tests__/__e2e__/rating/rating.browser.test.tsx#L170-L192).

| Revision    | Trace frame after Tab, Left             | Test result                                                                                       |
| ----------- | --------------------------------------- | ------------------------------------------------------------------------------------------------- |
| `ddcdb9eac` | [Focus stayed on 1](./before-left.jpeg) | Failed at `ArrowLeft should wrap focus from the first star to the last`. Expected 5, received 1.  |
| `f71f6446b` | [Focus wrapped to 5](./after-left.jpeg) | Passed. Left, Right, Up and Down moved focus and selection to 5, 1, 5, 1 with one change per key. |

The job log shows the focus mismatch. This earlier replay ran one test per revision and skipped 29, including the read-only control. The [full gate](#hosted-readiness) subsequently covered that control.

The two frames above come from the [component-regression archive](https://github.com/jpmorganchase/salt-ds/actions/runs/50259409385/artifacts/17209901697), retained until 25 December 2026. Its verified SHA-256 is `93ff2c2ed7876f28ece4c94bd096aad2c26285760748f0a1d62b542cfca6a1a8`.

### WebKitGTK story checks

WebKitGTK MiniBrowser 2.52.6 on Linux ran the [Default story](../../../packages/core/stories/rating/rating.stories.tsx) with React 18.3.1 and trusted WebDriver key events. The same fixture used each revision's source with native defaults enabled. The table shows the focused star, checked value and values sent to `onChange`. FormData matched the checked value in each case.

| Keys from a fresh page        | Before · `ddcdb9eac`     | After · `739331694`  |
| ----------------------------- | ------------------------ | -------------------- |
| Tab, Left                     | 1, unchecked, no changes | 5, checked 5, [5]    |
| Tab, Left, Right              | 2, checked 2, [2]        | 1, checked 1, [5, 1] |
| Tab, Right with 5 preselected | 5, checked 5, no changes | 1, checked 1, [1]    |

On the repair, a controlled three-star group wrapped on Up and Down. A read-only group moved focus 1 → 3 → 1 while keeping value 1 and emitting no changes. Right-to-left horizontal wrapping and ordinary interior moves also passed.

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
