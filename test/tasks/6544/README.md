# Dialog keyboard focus · [#6544](https://github.com/jpmorganchase/salt-ds/issues/6544)

**Reproduced · awaiting a maintainer decision.** The issue asks to skip the scroll region when it contains an interactive element. This saves a keystroke for a button. A Slider, however, uses the same arrows to change its value.

**Keep the separate stop by default.** Should Salt allow an exception when a child lets users scroll without changing a value? If so, specify how to preserve independent scrolling when controls consume those keys. The presence of a tabbable child alone cannot determine that.

| First Tab from Close                                                            | Second Tab                                                                      |
| ------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| ![Dotted focus outline around the entire Report scroll region](./first-tab.png) | ![Dotted focus outline around View details inside the report](./second-tab.png) |

## What the keyboard user experiences

On all four revisions, the list and button occupied 354 px in a 158 px scroll area. Tab followed **Close → Report region → View details → Continue**. Shift+Tab reversed it. ArrowDown scrolled 40 px with focus on either the region or the button. ArrowUp returned to the top. Escape restored focus to Open report.

| Nearby case                                           | Observed behaviour                                                                                                         |
| ----------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| Long text alone or with only a disabled native button | Tab reached the named region, then Continue. The region scrolled with the arrows.                                          |
| Short content with a button                           | Tab went directly from Close to View details.                                                                              |
| Two native radios above long text                     | ArrowDown on the region scrolled without changing selection. On Month it selected Year and left the scroll offset at zero. |

### Independent review

A fresh reviewer received the issue brief and branch revision without the primary results. They chose a Slider followed by 60 paragraphs in the Default Dialog story. Tab went from Close dialog to the region, Volume and Cancel. The lead repeated the probe at `fd3fbcdd9`. The measurements matched exactly.

| Focus                 | Keys                     | Scroll offset in px | Volume             |
| --------------------- | ------------------------ | ------------------- | ------------------ |
| Audio settings region | ArrowDown, Home          | 0 → 40 → 0          | 50 throughout      |
| Volume slider         | ArrowDown, PageDown, End | 0 throughout        | 50 → 49 → 47 → 100 |

The [Slider contract](../../../site/docs/components/slider/accessibility.mdx#keyboard-interactions) reserves these keys for value changes. The [handler](../../../packages/core/src/slider/internal/utils.ts#L147-L175) prevents the browser default. Skipping the region would remove the demonstrated way to scroll without changing Volume. This is a risk inferred from current behaviour. Neither run applied a patch.

## Why the workflow stopped

- [Salt's Dialog guide](../../../site/docs/components/dialog/accessibility.mdx#scrollable-content) says “When content in the dialog is scrollable, it will receive keyboard focus”. [#6033](https://github.com/jpmorganchase/salt-ds/pull/6033) added this behaviour. [DialogContent](../../../packages/core/src/dialog/DialogContent.tsx#L59-L81) assigns a named region and `tabIndex={0}` based on overflow alone. The [long-content test](../../../packages/core/src/__tests__/__e2e__/dialog/dialog.browser.test.tsx#L193-L211) protects the text case. Changing the tab order can also change what a numeric `initialFocus` targets.
- **[PR #7272](https://github.com/jpmorganchase/salt-ds/pull/7272) overlaps and leaves the reported stop in place.** Its [overflow check](https://github.com/jpmorganchase/salt-ds/blob/77e700f2bb1d2149075823c859a4315953bc34b2/packages/core/src/dialog/DialogContent.tsx#L23-L43) changes when content counts as scrollable. With a fixed-height dialog, expanding a native disclosure increased the scroll height from 158 to 416 px. From Close, Tab landed directly on Show details on the branch, main and PR base. On the PR head, Tab reached the new region first. The [PR test](https://github.com/jpmorganchase/salt-ds/blob/77e700f2bb1d2149075823c859a4315953bc34b2/packages/core/src/__tests__/__e2e__/dialog/dialog.browser.test.tsx#L332-L372) explicitly expects this stop.
- Coordinate the decision with [the other scrollable containers](https://github.com/jpmorganchase/salt-ds/issues/6544#issuecomment-4649915754). [#6543](https://github.com/jpmorganchase/salt-ds/issues/6543#issuecomment-4649913478) links initial card focus to this issue. That separate opening behaviour remains unverified here.

## Reproduce and inspect

1. Use the [Dialog story layout](../../../packages/core/stories/dialog/dialog.stories.tsx#L164-L201) with Close in the header, Continue in the footer and `style={{ height: 160, flex: "0 0 auto" }}` on DialogContent. Put a Salt button labelled View details before a heading and 12 numbered lines at 24 px line height. Leave `initialFocus` unset.
2. Tab to the opener and press Enter. From Close, press Tab. Check the focus outline and `document.activeElement`. At each content stop press ArrowDown then ArrowUp and inspect `.saltDialogContent-inner`'s `scrollTop`. Continue to the footer, reverse with Shift+Tab and press Escape.
3. For the reviewer case, use the Default story at 1280 × 1024 with `<Slider aria-label="Volume" defaultValue={50} />` and long text. Tab from Close dialog to the region, press ArrowDown then Home, Tab to Volume and press ArrowDown, PageDown and End.

[Keyboard observations](./observations.csv) cover the guardrails branch `fd3fbcdd9`, main `4293d90ac`, PR base `cb7ff8404` and PR head `77e700f2b`. Each build used its Git package sources with the branch dependencies, React 18.3.1 and Chromium 154 on Linux. The local consumer ran at 900 × 600. The list cases use natural overflow. The fixed cases use a 400 px block except for the short control. Disclosure rows start after expansion. The last measurement column lists scroll offsets after each ArrowDown and ArrowUp in forward order. Trace hashes identify local archives. The screenshots show the branch. Other engines and assistive technologies were outside this run.

Salt triage ranked the Dialog suite first. All 21 existing tests passed on the branch. The isolated task journal recorded `awaiting human` with **zero repair attempts**. This was a read-only investigation. No fix, acceptance or release was scored.
