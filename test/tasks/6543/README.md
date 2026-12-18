# Initial focus on selectable cards · [#6543](https://github.com/jpmorganchase/salt-ds/issues/6543)

**When the content fit, Dialog skipped the cards in the Core 1.71.0 source and focused Credit Card in 1.72.0.** The branch and main matched 1.72.0. With overflow, the named region received focus first throughout. The [suggested dependency on #6544](https://github.com/jpmorganchase/salt-ds/issues/6543#issuecomment-4649913478) applies only to the overflow case.

The [Dialog regression test](../../../packages/core/src/__tests__/__e2e__/dialog/dialog.browser.test.tsx#L144-L186) now covers the short, unselected case. Confirm the reporter’s Core version and overflow state before closing #6543. Keep independent scrolling while maintainers decide whether opening should favour the card when the region is tabbable.

| Before #7001 · content fits                                     | After #7001 · content fits                        | Branch · content overflows                                               |
| --------------------------------------------------------------- | ------------------------------------------------- | ------------------------------------------------------------------------ |
| ![Focus outline on Continue below the cards](./before-7001.png) | ![Focus outline on Credit Card](./after-7001.png) | ![Focus outline around the entire Payment method region](./overflow.png) |

## Replay the regression

From a clone with both commits, installed dependencies and Chromium, run the [keyboard investigation](../../../CONTRIBUTING.md#investigate-a-keyboard-journey) at the repository root.

```sh
node scripts/investigateComponents.mjs \
  packages/core/src/__tests__/__e2e__/dialog/dialog.browser.test.tsx \
  'focuses the first enabled card on open' \
  --before 248126e1a --after cf3afb3ab \
  --expect-failure 'Credit Card should receive initial focus'
```

Tab focuses Open dialog. Enter opens the dialog. The test records the first focus target inside it and checks that Credit Card retains focus without another keystroke. The comparison succeeds only when the specified assertion fails on the parent and the same test passes on #7001. Inspect `before/events.json` and `after/events.json` beside the screenshots and traces. Omit all three flags to test the working tree alone.

We ran this command in a clean local clone of `baa11221c` with the remote removed and dependencies installed from the offline cache. Both Chromium traces recorded Tab and Enter. Both runs used the same test file (SHA-256 `9bf052f0be9419d9c95581ddd6da1c304d103ef5e55af00f54d08fd34304f2c5`).

| Package source     | Assertion | First and final focus inside Dialog | Evidence                                                                      |
| ------------------ | --------- | ----------------------------------- | ----------------------------------------------------------------------------- |
| Parent `248126e1a` | Failed    | Continue button                     | [Events](./replay/before/events.json) · [Screenshot](./replay/before/end.png) |
| #7001 `cf3afb3ab`  | Passed    | Credit Card radio, unselected       | [Events](./replay/after/events.json) · [Screenshot](./replay/after/end.png)   |

The working tree also passed and produced the same event sequence as #7001. The comparison used the checkout’s theme, React 18.3.1 and Chromium 154 on Linux. Rerun locally for the full Playwright archives.

## What changed on opening

With no header controls, no selection and default focus, each opening produced one in-dialog `focusin`. Focus stayed there until the next key.

| Source                                                                                                                                                                             | Cards alone | Cards then Continue | Cards, long list then Continue |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- | ------------------- | ------------------------------ |
| Core 1.63.0 (day before filing) `edc42434a`, Core 1.71.0 `c77945188`, parent of #7001 `248126e1a`                                                                                  | Dialog      | Continue            | Region                         |
| [#7001](https://github.com/jpmorganchase/salt-ds/pull/7001) `cf3afb3ab`, [Core 1.72.0](../../../packages/core/CHANGELOG.md#1720) `21a61cafc`, branch `b6657cc5f`, main `4293d90ac` | Credit Card | Credit Card         | Region                         |

The old [group](https://github.com/jpmorganchase/salt-ds/blob/248126e1a86d0080998bb1f69c8231ea914e514d/packages/core/src/interactable-card/InteractableCardGroup.tsx#L92-L102) found its cards in `useEffect`. Both cards had `tabIndex=-1` when Continue received focus. Credit Card became tabbable later. Checking only the settled tab stops or pressing Tab first would miss the skip.

[#7001 registered enabled cards during layout](https://github.com/jpmorganchase/salt-ds/blob/cf3afb3abb6dea7085287062a0dbc8ff1dfba628/packages/core/src/interactable-card/InteractableCard.tsx#L135-L166). Credit Card was already tabbable at first focus. Dialog, the story and the lockfile were unchanged across that commit. With Credit Card disabled, focus went to Bank wire.

## Why keep the scroll region reachable?

[#6544](../6544/README.md) measured Tab **from Close**. Here the header has no button. [Dialog](../../../packages/core/src/dialog/Dialog.tsx#L64-L69) defaults to tab stop zero. With 404 px of content in 198 px on the branch, [DialogContent](../../../packages/core/src/dialog/DialogContent.tsx#L59-L81) put the Payment method region first. Tab reached Credit Card. With a button in place of the cards, Tab went from the region to the button. [PR #7272](https://github.com/jpmorganchase/salt-ds/pull/7272) gave the same results for short and long stories with a footer on its base `cb7ff8404` and head `77e700f2b`.

- ArrowDown on the region scrolled 40 px without changing selection. On Credit Card it [selected Bank wire](../../../packages/core/src/interactable-card/InteractableCardGroup.tsx#L241-L249). That key also scrolled 40 px before #7001. From #7001 onward the offset stayed at zero.
- A consumer can already [set `initialFocus` to a ref](../../../site/docs/components/dialog/accessibility.mdx#initial-focus). In a matched pair of text-only card examples (362 px in 198 px), passing the first card’s ref moved opening focus from the region to Credit Card. Shift+Tab still reached the region.

### Independent review

A fresh reviewer chose to preselect Bank wire before seeing the primary results. In their short example, preselection opened on Bank wire on **both sides of #7001** and on the branch. Without preselection, the older revision skipped to Continue. With overflow, Tab from the region reached the selected card or the first card if unset. A second run matched all 12 reviewer cases on focus, key sequence, selection and scroll position.

## Reproduce and inspect

1. In a controlled Dialog under SaltProvider, use a Payment method header without actions, [SingleSelection](../../../packages/core/stories/patterns/selectable-card/selectable-card.stories.tsx#L31-L80) first in DialogContent with `style={{ height: 200, flex: "0 0 auto" }}` and a Continue footer. Remove the footer for the cards-only case. For overflow, append 12 numbered lines at 24 px line height after the cards.
2. Listen for `focusin` before opening. Tab to the opener and press Enter. Record the first target inside the Dialog and each radio's `tabIndex`. Check `document.activeElement` again 520 ms after fonts load, then press Tab. In the long case, return with Shift+Tab, press ArrowDown, Home, Tab and ArrowDown. Compare `scrollTop` and `aria-checked`. Escape restored the opener.
3. For the reviewer cases, use the same card choices with the group's `defaultValue` unset or `"wire"` and zero or 16 lines at 24 px. Check focus 600 ms after opening.

[71 distinct observations](./observations.csv) include 59 primary cases at 900 × 600 and 12 reviewer cases at 1280 × 800. `solo` omits the footer. `plain` and `ref` use text-only cards. `card` means Credit Card and `wire` means Bank wire. Each ArrowDown entry gives focus, scroll offset in pixels and selection. Hashes identify local Playwright traces or reviewer JSON.

These are Git source comparisons using branch dependencies, React 18.3.1, Floating UI React 0.27.19 and Chromium 154 on Linux. Historical runs used the branch theme. The May lockfile used Floating UI React 0.26.28. The report specified Chrome on macOS without a package version or runnable example. Its exact cause remains unconfirmed.

During the original investigation, Salt triage ranked InteractableCard first and Dialog fourth. All 75 existing browser tests passed across the two InteractableCard suites and Dialog. The isolated task journal stopped at `awaiting human` with zero repair attempts. This investigation made no product change.
