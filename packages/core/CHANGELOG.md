# @salt-ds/core

## 1.78.0

### Minor Changes

- 83ff188: Deprecated `AriaAnnounce` and `AriaAnnounceProps` in favor of `useAriaAnnouncer`. The hook lets applications announce when an action completes, including repeated actions with the same message, without tying announcements to mounting the wrapper or changing its props.

  The component and its props type remain exported, and runtime behavior is unchanged.

  For action results, call `announce` after the action succeeds:

  ```diff
  -import { AriaAnnounce, Button } from "@salt-ds/core";
  -import { useState } from "react";
  +import { Button, useAriaAnnouncer } from "@salt-ds/core";

   function SaveButton() {
  -  const [announcement, setAnnouncement] = useState("");
  +  const { announce } = useAriaAnnouncer();

     async function handleSave() {
       await saveDraft();
  -    setAnnouncement("Draft saved");
  +    announce("Draft saved");
     }

  -  return (
  -    <>
  -      <Button onClick={handleSave}>Save draft</Button>
  -      <AriaAnnounce announcement={announcement} />
  -    </>
  -  );
  +  return <Button onClick={handleSave}>Save draft</Button>;
   }
  ```

  Pass the existing `ariaLive`, `duration`, and `target` options as the second argument to `announce`. To replace the legacy `delay` prop, schedule the call with a timer and cancel that timer if the message changes or the component unmounts. `duration` controls how long the announced message stays in the live region; it does not delay the announcement.

  For announcements driven by external state, use the hook in an effect and explicitly decide whether to announce the initial state and repeated outcomes. Keep persistent status information visible on the page as well.

- d1dcfbc: Added `returnFocus` to `Dialog`. By default, closing the dialog restores focus to the previously focused element. Pass `false` to disable automatic focus restoration when your application manages focus.

  If the original trigger is removed, pass a ref to a focusable element that stays mounted. For example, after deleting the last record, return focus to the Add record button.

  ```tsx
  const addRecordRef = useRef<HTMLButtonElement>(null);

  return (
    <>
      <Button ref={addRecordRef} onClick={addRecord}>
        Add record
      </Button>
      <Dialog open={open} onOpenChange={setOpen} returnFocus={addRecordRef}>
        {/* ... */}
      </Dialog>
    </>
  );
  ```

- 27433a7: Added the `"use client"` directive to modules that use React, so Salt components can be imported directly from React Server Components, such as pages in the Next.js App Router. Server-safe utilities in unmarked modules, such as `makePrefixer`, `getCurrentBreakpoint` and `resolveResponsiveValue`, can still be called on the server. Utilities that access browser APIs still require a browser environment. Utilities and constants defined alongside components or hooks, such as `DEFAULT_ICON_SIZE`, can only be used in Client Components.

  You can replace imports from a wrapper that only re-exports Salt components with direct imports from the Salt package. Keep a Client Component when it supplies handlers, hooks or a date adapter. See the [React Server Components guide](https://www.saltdesignsystem.com/salt/getting-started/server-components) for examples.

### Patch Changes

- 4ab4cb3: Clarified how to replace the deprecated `AriaAnnounce` delay prop and the numeric delay argument to `announce`. To preserve that timing, schedule `announce(message)` with `setTimeout` and cancel the timer when the message changes or the component unmounts. The `duration` option controls how long an announced message stays in the live region.
- ff4da1a: Fixed some event handlers passed to `ComboBox`, `Dropdown` and `Option` replacing their built-in behaviour instead of running alongside it:

  - `ComboBox`'s `inputProps.onKeyDown` no longer stops keyboard navigation and selection.
  - Handlers in `ComboBox`'s and `Dropdown`'s `OverlayProps` no longer stop focus returning to the field after a click in the list, or the highlight responding to the mouse.
  - `Option`'s `onMouseOver` no longer stops the hover highlight.

- ff4da1a: - Fixed `ComboBox` end adornments being misaligned when the "Show options" button isn't shown, such as when there are no options or it's read-only.
  - Fixed a bordered `ComboBox` with a `validationStatus` being 2px taller than one without.
- 9c73d47: Fixed the `ComboBox` "Show options" button being named only by the `FormField` label. It's now named "Show options" followed by the label, for example "Show options State".
- 398b1b0: `ComboBox` now shows `emptyReadOnlyMarker` when it's read-only with nothing selected. Before, it ignored the value and always showed the default `"—"`.
- 0364cdd: Fixed an issue where pressing Enter to select or deselect an option in a multiselect `ComboBox` also submitted the surrounding form.
- fdede25: Fixed `aria-label`, `aria-labelledby` and `aria-describedby` on `Input`, `MultilineInput`, `NumberInput`, `ComboBox`, `Checkbox`, `RadioButton` and `Switch`. These props now reach the native input or textarea. Update selectors that expected them on the wrapper and check the control's accessible name and description.

  For example, `<Input inputProps={{ "aria-label": "Search" }} />` can now be written as `<Input aria-label="Search" />`. Existing nested values remain supported.

  - A nested `aria-label` takes precedence over a top-level value. A resolving `aria-labelledby` takes precedence over either.
  - Label and description IDs are combined in order from `FormField`, then `inputProps` or `textAreaProps`, then the top-level prop. Repeated IDs appear once. For grouped checkboxes and radio buttons, the field IDs apply to the group.
  - For a `Tooltip` trigger, keep additional description IDs in `inputProps` or `textAreaProps` to retain the tooltip description. A top-level `aria-describedby` replaces it.

- a6f8adb: Fixed the top-level `onChange` handler on `Input`, `ComboBox` and `MultilineInput`. It now receives the change event on the native input or textarea, so you can read `event.currentTarget.value` directly. Changes inside adornments no longer trigger the field's handler.

  If you explicitly typed a handler for the wrapper, use `ChangeEvent<HTMLInputElement>` for `Input` and `ComboBox`, or `ChangeEvent<HTMLTextAreaElement>` for `MultilineInput`.

  Fixed `NumberInput` ignoring edits when `inputProps.onChange` was supplied. That handler receives every edit. The component still checks `pattern` and calls the top-level `onChange` for accepted changes.

- 234cfe9: Disabled `MultilineInput` now uses the correct background for its `variant`. Before, it read an undefined variable and showed a transparent background.
- 234cfe9: `NumberInput` now keeps its background while pressed, including when `readOnly`. Before, it read an undefined variable and showed a transparent background.
- 4091186: Fixed a crash when pasting a value with more than 100 decimal places into a controlled `NumberInput`. Small numbers now remain editable when the default input pattern is used and the formatter returns the number unchanged.

  `NumberInput` now exposes the number being typed before rounding it on blur. Out-of-range entries are marked invalid and announced through `aria-valuetext` while `aria-valuenow` stays within the specified bounds. Empty and incomplete entries no longer report zero or `NaN`.

- c6bb58c: Fixed `CompactInput` and `GoToInput` submitting the surrounding form when users pressed Enter to navigate to a page.
- ed8a548: Fixed layout responsive props when no breakpoint in a responsive value matches, such as `{ md: "row" }` on a small screen.

  - `StackLayout`'s `direction` falls back to `"column"`, instead of `FlexLayout`'s `"row"`.
  - `gap` on `FlexLayout`, `StackLayout` and `GridLayout` falls back to its default of 3, instead of no gap.
  - `GridLayout` still leaves responsive `columns` and `rows` unset below the smallest supplied breakpoint.
  - With the default breakpoints, `xs` matches from the first render, so a server render can use `xs` values.

  Breakpoint consumers no longer re-render solely because the provider re-renders with the same matches. If custom thresholds change, matching breakpoints are returned in order of the current thresholds.

- cb7ff84: Keep Tooltip descriptions on their own triggers within a FormField. A Tooltip
  no longer shares the FormFieldHelperText ID or supplies its text as the
  description of a neighboring control.

  Custom triggers that only read FormField context must now also forward the
  Tooltip-provided props (including `aria-describedby`) and ref to the trigger
  element. Use FormFieldHelperText for instructions that should always describe
  the field.

- fdede25: Fixed `Slider` and `RangeSlider` applying `aria-describedby` to the root element instead of their thumbs, and not describing their thumbs with `FormFieldHelperText`.
- fbe5374: Fixed `StatusAdornment` shrinking when a flex layout is too narrow for its content. It now keeps its full size.
- Updated dependencies [27433a7]
  - @salt-ds/icons@1.21.0
  - @salt-ds/styles@0.4.4
  - @salt-ds/window@0.1.4

## 1.77.0

### Minor Changes

- 6fc1a4b: Added `SystemStatus`, `SystemStatusContent` and `SystemStatusActions`. Use a system status at the top of the page for platform-wide messages, such as scheduled maintenance or service outages. It supports `info`, `success`, `warning` and `error` statuses, each with its own icon and background color. Add actions, such as dismiss, to `SystemStatusActions` using `OnSolidButton`.

  ```tsx
  import {
    OnSolidButton,
    SystemStatus,
    SystemStatusActions,
    SystemStatusContent,
    Text,
  } from "@salt-ds/core";
  import { CloseIcon } from "@salt-ds/icons";

  <SystemStatus status="warning">
    <SystemStatusContent>
      <Text color="inherit">
        Scheduled maintenance starts Friday at 11:00PM EST.
      </Text>
    </SystemStatusContent>
    <SystemStatusActions>
      <OnSolidButton aria-label="Dismiss system status">
        <CloseIcon aria-hidden />
      </OnSolidButton>
    </SystemStatusActions>
  </SystemStatus>;
  ```

### Patch Changes

- 3d3f1b6: Aligned the internal Avatar image hook with the existing string URL contract so it typechecks with React 19.3 types.
- e89c746: Fixed which option `ComboBox` highlights when its options load after typing, including when the input value is uncontrolled. If the highlighted option is removed, or no option is highlighted, the first option is now highlighted, so pressing Enter or Tab selects an option that's shown. Options the user navigates to with the keyboard are kept.

  When a single-select `ComboBox` opens with the selected option's text in the input, it waits for that option to load before highlighting it. Pressing Enter while the option is loading leaves the current selection in place.

## 1.76.0

### Minor Changes

- ff895b8: Added `Display5` to `Display8` components, and `display5` to `display8` `styleAs` values on `Text`. They're smaller display text styles that work with the `fontWeight` prop and nested `<b>` and `<strong>` elements, like `Display1` to `Display4`.

  ```tsx
  <Display5>$1.2M</Display5>
  <H2 styleAs="display6">Portfolio summary</H2>
  ```

  Compare their sizes in each theme and density with the [text styles preview](https://www.saltdesignsystem.com/salt/foundations/typography#hierarchy).

### Patch Changes

- e1d9036: Keep active options synchronized with changing option collections in ComboBox, Dropdown and ListBox. Removed options can no longer be selected, and selection uses each option's current value and disabled state. Reordering options preserves the active option, and filtering preserves committed selections.

  In Dropdown and ListBox, pressing ArrowDown when no option is active now moves to the first option instead of the second.

  Report ComboBox and Dropdown popup expansion and relationships only while the popup is available, including when options disappear or the control becomes read-only.

- 00bb4ab: Removed `hidePillClose` and `pills` from `ComboBoxProps`. `ComboBox` sets both itself and ignored any values passed to them, so they no longer appear in editors or the props table.
- 2fa23b6: Corrected the descriptions of `Tooltip`'s `open`, `placement`, `leaveDelay` and `disabled` props, `DialogHeader`'s `disableAccent` prop, `RadioButtonGroup`'s `wrap` prop and `Banner`'s `variant` prop. Corrected the documented default of `Slider`'s and `RangeSlider`'s `max` prop from 10 to 100.

  Documented the defaults of `Tooltip`'s `enterDelay` and `placement` props, `RadioButtonGroup`'s `wrap` prop and `FormField`'s `labelPlacement` prop.

  Added descriptions for props that had none: `color` on icons, `Link`'s and `Text`'s `color` and `Toggletip`'s `placement`, whose comments weren't JSDoc; `CheckboxIcon`'s and `RadioButtonIcon`'s props; `Pill`'s `value`; `ComboBox`'s `truncate`; `VerticalNavigationItem`'s `active` and `VerticalNavigationItemTrigger`'s `render`; and `ToastGroup`'s `placement`.

- 2fa23b6: Added `@deprecated` tags to props that were deprecated only in their descriptions, so that editors strike them through: `Card`'s `disabled` and `interactable`, `Checkbox`'s and `RadioButton`'s `error`, and `FlexLayout`'s `separators`. Added the version to the deprecation of `AriaAnnounce`'s `delay`, and moved the deprecation of `Dialog`'s `idProp` after its description.
- 2fa23b6: Clarified that `hoverable` should be removed from `Card`. Use `LinkCard` or `InteractableCard` when the entire card is interactive.
- 2fa23b6: Added descriptions to props that had none, such as the date picker panels' `onSelectionChange` and `CalendarProps`, `LazyCountrySymbol`'s `code`, `WindowProvider`'s `window`, the `children` of providers such as `CSPProvider` and `StyleInjectionProvider`, and the `ref` of components such as `ComboBox`, `Dropdown`, `ListBox`, `Text` and the layout components.
- ea6b309: Updated the guide line shown while placing a resizable `Drawer`'s edge by click to use `--salt-target-borderColor` instead of `--salt-content-secondary-foreground`, to align with design.
- fcea857: Documented `Menu`'s default `placement`, `"bottom-start"`, with an `@default` tag, so editors and the props table show it.
- 2fa23b6: Documented the native props that these components change:

  - `Button`'s `onClick` isn't fired when the button is disabled or loading, including when `focusableWhenDisabled` is `true`.
  - `InteractableCard`'s `onClick` is also fired when Enter or Space is pressed, and isn't fired when the card is disabled.
  - `Spinner`'s `role` defaults to `"img"`, and its `id` is applied to the spinner's SVG element rather than its root.
  - `CarouselCard`'s `id` is how `CarouselTabList` refers to the slide.

  `Spinner` no longer redeclares `className`, so it's treated like the other HTML attributes it accepts. It still accepts `className`.

  `ListBox` no longer inherits a second `disabled` and `multiselect` from its list control props, so each shows one description instead of two joined together. `StepProps` is no longer declared twice.

- 2fa23b6: Tidied the formatting of prop descriptions: every description starts with a capital letter and ends with a period, uses American spelling and the multi-line `/** */` layout, and `@default` values are written as they are in code. Removed `@default false` and `@default undefined`, which describe how an unset prop already behaves.
- 2fa23b6: Reworded prop descriptions to follow a consistent pattern: boolean props start with "If `true`, …", callbacks with "Callback fired when …" and props objects with "Props applied to …". Defaults that were only in the description are now `@default` tags, so they show in editors and the props tables. Defaults that come from somewhere else are described in words, such as `SaltProvider`'s theme props inside another `SaltProvider`, `ToggleButton`'s `appearance` and `sentiment` inside a `ToggleButtonGroup`, and `Button`'s `appearance` and `sentiment` when the deprecated `variant` is set.

  Corrected descriptions that didn't match the components:

  - `CheckboxGroup`'s `wrap` described the opposite of what it does.
  - `ListBox`'s `bordered` adds a border when `true`, rather than removing one when `false`.
  - `GridLayout`'s and `BorderLayout`'s `columnGap` and `rowGap` default to the value of `gap`, not to fixed values.
  - `FlexItem`'s `align` follows the parent's alignment when not set, rather than defaulting to `"start"`.
  - `RadioButton`'s `checked` is the checked state of the radio button, not the group's default.
  - `Slider`'s and `RangeSlider`'s `constrainLabelPosition` keeps the labels of the first and last marks within the slider.
  - `DatePickerRangePanel`'s `EndCalendarProps` are applied to the end `Calendar`.
  - The `onClick` passed to `useSidePanel`'s trigger props no longer says that calling `preventDefault` stops the toggle, which the code doesn't do.
  - `Avatar`'s default `nameToInitials` uses the first letters of the first two words of `name`, not of every word.
  - `Menu`'s `placement` also defaults to `"right-start"` when the menu is positioned with `getVirtualElement`.
  - `Slider`'s and `RangeSlider`'s `format` formats the tooltip, `aria-valuetext` and the minimum and maximum values that screen readers announce, not the `minLabel` and `maxLabel`. `accessibleMinText` and `accessibleMaxText` replace "minimum" and "maximum" in what screen readers announce, and when they're set, the value after them isn't formatted. `stepMultiplier` is the number of steps that Page Up and Page Down move by. `showTooltip` also shows the tooltip while the thumb is dragged or focused with the keyboard. The event passed to `onChange` and `onChangeEnd` is `undefined` when the value is changed from the keyboard.
  - `useFloatingUI`'s `middleware` replaces the default middleware rather than updating it.
  - `DatePicker`'s `minDate` and `maxDate` default to the `LocalizationProvider`'s, which are January 1, 1900 and December 31, 2099 unless set, not 1900 and 2100. Its `createAnnouncement` uses the default announcements when it's `null`, rather than turning them off.
  - `DateInputSingle`'s and `DateInputRange`'s `onDateChange` passes `null` whenever the input is empty, and their `timezone` is derived from `date` or `defaultDate`. `DateInputRange`'s `onChange` doesn't receive a date.
  - The `focusedDate` passed to `onFocusedDateChange` on `DatePickerSingleGridPanel` and `DatePickerRangeGridPanel` is the new focused date, not the hovered date.
  - `DatePickerOverlayProvider`'s `disabled` only stops the overlay from opening on click.

- 2fa23b6: Described `StatusAdornment` as the status icon Salt's input controls render from `validationStatus`, for use only in custom controls.
- fff2ebb: Removed `color` from the props of `StatusIndicator` and `StatusAdornment`. They had inherited it from `Icon` by mistake. On `StatusIndicator`, setting it replaced the color that `status` sets, and on `StatusAdornment` it had no effect. To change the color of a status indicator, set `--saltStatusIndicator-color`.
- 520e189: Updated `Stepper` to use `--salt-sentiment-accent-track` for the track after completed and in-progress steps.
- 42b9e94: Fixed `Tabs` selection and focus when tabs are removed or navigated in the overflow menu.

  - Removing the selected tab from outside the tabs now selects the neighboring tab and calls `onChange` with a `null` event, without moving focus. This also applies while the overflow menu is open, as long as the tab list keeps its width (for example, when it fills its container), so the menu stays open. Otherwise, the menu closes and focus moves to the newly selected tab, as before.
  - When the selected tab is removed, the neighboring tab is now selected before the next paint, so the tabs no longer briefly show no selected tab or panel.
  - Dismissing a tab in the open overflow menu now focuses the neighboring overflow tab instead of the first one.
  - Shift+Tab from a tab action in the overflow menu now moves focus back to its tab on all React versions.
  - Shift+Tab from an overflow tab now closes the menu and focuses the overflow button of the same `Tabs`, not the first overflow button on the page.

- d62c57e: Fixed `Toolbar` losing focus when an overflow change moved the focused control or overflow button. Focus now returns to the control, or to its overflow button when the control overflows. When an overflow button is removed, focus moves to the first control that returned. `Toolbar` no longer moves focus back into itself when its overflow changes after focus has left it, including when the focused control was removed.
- e1e38ea: Packages are now built with tsdown and their type declarations are generated with TypeScript 7. Entry points, export maps and existing deep import paths are unchanged. The compiled output now includes shared compiler helper modules under `_virtual/`.
- Updated dependencies [2fa23b6]
- Updated dependencies [40bb637]
- Updated dependencies [2fa23b6]
- Updated dependencies [23eeb4e]
- Updated dependencies [e1e38ea]
  - @salt-ds/icons@1.20.0
  - @salt-ds/styles@0.4.3
  - @salt-ds/window@0.1.3

## 1.75.0

### Minor Changes

- eccdb99: Updated `Stepper` styling so the current step and completed progress are easier to pick out:

  - Pending and active steps use `ProgressDraftIcon` and `ProgressActiveIcon`, matching the in-progress icon. These are the default `PendingIcon` and `ActiveIcon` in `SemanticIconProvider`, so `useIcon()` returns them too. To keep the previous icons, pass `iconMap={{ PendingIcon: StepDefaultIcon, ActiveIcon: StepActiveIcon }}`.
  - Only the active step's label uses the bolder font weight. When the active step is hidden inside a collapsed step, the collapsed step's label uses it instead.
  - The track after completed and in-progress steps uses the accent color.
  - Descriptions use the label text style and the secondary text color, so they read as supporting text. Descriptions of steps with a `status` keep their status color.
  - In a vertical `Stepper`, labels are centered with their icons, and steps are evenly spaced whether or not they have a description.

### Patch Changes

- aa3ce52: Updated `Dialog` border color to use `--salt-container-borderColor` instead of `--salt-separable-tertiary-borderColor`, to align with design.

  The visible change is limited to the Legacy theme. In JPM Brand (Salt Next) and Salt (Interim) both tokens resolve to the same value, so there is no visual difference. In the Legacy theme, the `Dialog` border now uses the solid container border color used by `Card`, instead of the translucent separable border color.

- f68dcb2: Fixed `InteractableCard` not respecting a provided `tabIndex`.
- 57304f5: Fixed `MegaMenu` returning focus to the trigger in Safari when tabbing out of the last item in the panel. Focus now moves to the next element after the trigger.
- 57304f5: Fixed `MegaMenu` briefly moving focus to the trigger when tabbing out of the last item in the panel. Focus now moves straight to the next element.
- 40fb09b: Fixed a disabled tertiary `ComboBox` having a transparent background. It now uses `--salt-editable-tertiary-background-disabled`, like `Input` and `Dropdown`.
- 57304f5: Fixed leaf `TreeNode`s not being selected when the empty space reserved for the expansion icon is clicked.
- Updated dependencies [2c3cf5d]
- Updated dependencies [2c3cf5d]
  - @salt-ds/icons@1.19.0

## 1.74.0

### Minor Changes

- 3a74bce: Updated `MenuItem` so labels align within a `MenuGroup`. If any item in a group has a leading icon, or a radio or checkbox indicator from a selectable `MenuGroup`, the other items in that group reserve the same space. Items outside a group align with each other, and each submenu aligns its own items.

  When a menu contains a radio or checkbox, leading icons in groups without one sit in a column as wide as a radio or checkbox. Labels after an icon then line up with labels after a radio or checkbox that has no icon beside it.

  Existing menus that mix items with and without icons will now show the labels of items without icons indented to line up with the others in the same group.

- 20db4be: Added resizing to `Drawer`. With `resizable`, users can drag the drawer's edge, click the edge and then click its new position, or use the arrow keys to adjust its size. Set size limits with the `--saltDrawer-minResize` and `--saltDrawer-maxResize` CSS variables, which apply to the width of left and right drawers and the height of top and bottom drawers.

  ```tsx
  <Drawer resizable style={{ width: 320 }}>
    <DrawerHeader header="Resizable drawer" />
    <DrawerContent>Content</DrawerContent>
  </Drawer>
  ```

- 3a74bce: Added selection to `Menu`. Set `selectionVariant` on `MenuGroup` to "single" or "multiple" to render its items as radio or checkbox menu items, give each `MenuItem` a `value`, and control the selection with `selected` and `onSelectionChange`. The menu's content unmounts when it closes, so keep the selection in state.

  Clicking a selectable item keeps the menu open. Enter selects the item and closes the menu, and Space selects it and keeps the menu open.

  ```tsx
  const [sortBy, setSortBy] = useState(["name"]);

  <MenuGroup
    label="Sort by"
    selectionVariant="single"
    selected={sortBy}
    onSelectionChange={(_event, newSelected) => setSortBy(newSelected)}
  >
    <MenuItem value="name">Name</MenuItem>
    <MenuItem value="size">Size</MenuItem>
  </MenuGroup>;
  ```

  Disabled `MenuItem` components can now be focused with the arrow keys so they can be discovered, but they still can't be activated.

  - Fixed a submenu staying open when hovering another item in the parent menu if the submenu's last item was disabled.
  - Fixed holding Enter on a menu trigger activating the first item once the menu opened.

### Patch Changes

- 20db4be: Fixed `DrawerFooter` clipping its actions when they don't fit on one line. They now wrap onto a new line.
- 0ac88c9: Fixed `LinkButton` rendering 2px taller than `Button`. It now uses `box-sizing: border-box`, so its border is included in its `--salt-size-base` height.
- 20db4be: Fixed `DrawerHeader` adding extra space above the header when it has no actions or has a preheader.
- cdae245: Fixed bordered `ToggleButton` hover and pressed styling. A bordered toggle button now uses the actionable hover border and the actionable active background, border and foreground when pressed, so pressing it shows visible feedback.

  A selected standalone `ToggleButton` now uses the actionable bold hover foreground on hover, and a selected positive solid `ToggleButton` now uses the positive hover background instead of the accented one.

- cdae245: Fixed disabled Tree nodes not matching the design:

  - A disabled selected node now keeps its selected background.
  - In a multiselect Tree, the checkbox of a disabled node is no longer dimmed twice.

## 1.73.0

### Minor Changes

- fd5ae98: Added a `render` element prop to `CollapsiblePanel` for customizing its root element.

  `CollapsiblePanel` animations now respect reduced motion preferences, and changes to the panel's top and bottom padding now animate.

- 75f2d7d: Deprecated `setRef`. Use `useForkRef` to merge refs instead, which also runs the cleanup functions that callback refs can return from React 19.
- 602ddb5: Added `OnSolidButton`, a button for low-emphasis actions on solid backgrounds.

  ```tsx
  import { OnSolidButton } from "@salt-ds/core";

  <OnSolidButton>Dismiss</OnSolidButton>;
  ```

- 825f63d: Added a `fontWeight` prop to `Text` and the components built on it, so you can make text `lighter` or `bolder` without using `<small>` or `<strong>`, which carry meaning for assistive technologies.

  ```tsx
  <H2 fontWeight="lighter">Lighter heading</H2>
  ```

  To change the weight of part of the text, nest a `Text` with the new `styleAs="inherit"` value, which keeps the parent's style, or use `<b>`, which now has the same weight as `<strong>`.

  ```tsx
  <H2>
    Quarterly results{" "}
    <Text as="span" styleAs="inherit" fontWeight="lighter">
      (unaudited)
    </Text>
  </H2>
  ```

  `<strong>`, `<b>` and `<small>` now use the weights of the closest `Text`-based component, so a `<strong>` in a body `Text` nested in a heading uses the body weight rather than the heading weight.

  `Button` and `OnSolidButton` now give `<b>` the same weight as `<strong>`, and a nested `Text` with `styleAs="inherit"` uses their action text weights.

  Deprecated the lighter weight styling of `<small>` in `Text`, `Button` and `OnSolidButton`. It still works but will be removed in a future major version.

  ```diff
  - <Text><small>Lighter text</small></Text>
  + <Text fontWeight="lighter">Lighter text</Text>
  ```

  See [font weight](https://www.saltdesignsystem.com/salt/components/text/examples#font-weight) for more examples.

- 825f63d: Added editorial, eyebrow, Body 2 and Label 2 text styles for expressive content such as mastheads and hero banners.

  - `Editorial1` to `Editorial6` components, and `editorial1` to `editorial6` `styleAs` values, for large headlines. `Editorial5` and `Editorial6` use the font sizes of `Display1` and `Display2`.
  - `Eyebrow` component and `eyebrow` `styleAs` value, for a short line of text that introduces a heading.
  - `body2` and `label2` `styleAs` values, for introductory paragraphs and larger labels.

  The new styles work with the `fontWeight` prop and nested `<b>` and `<strong>` elements. Eyebrow text can be lighter but not bolder, and editorial text always uses a light weight in the J.P. Morgan theme.

  ```tsx
  <Eyebrow>Market insights</Eyebrow>
  <H1 styleAs="editorial4">The year ahead</H1>
  <Text styleAs="body2">Introductory paragraph.</Text>
  <Label styleAs="label2">Account name</Label>
  ```

  See [editorial content](https://www.saltdesignsystem.com/salt/components/text/examples#editorial-content) for how to use them together.

### Patch Changes

- 4f1b504: Fixed references to undeclared dependencies, which could fail to resolve under strict package managers such as Yarn PnP, or pnpm with hoisting disabled.

  - `@salt-ds/styles` now depends on `clsx`.
  - `@salt-ds/embla-carousel` now depends on `@salt-ds/styles` and `@salt-ds/window`, and takes Embla's types from `embla-carousel-react` instead of importing the undeclared `embla-carousel`, so `embla-carousel` no longer needs to be installed for its types.
  - `@salt-ds/core` types now only reference `@floating-ui/react`, instead of its transitive dependencies `@floating-ui/core`, `@floating-ui/dom`, `@floating-ui/react-dom` and `@floating-ui/utils`. `margin` takes its `Middleware` type from `@floating-ui/react`, `useTooltip` has an explicit return type, and `DEFAULT_FLOATING_UI_MIDDLEWARE` is typed as `Middleware[]`.

- 61228a7: `SaltProvider` warnings about multiple root providers and `applyClassesToChild` are now only logged in development.
- f8925a2: Fixed `Stepper`'s injected style id to use lowercase `salt-stepper`, matching the other components.
- 825f63d: Renamed the `small` and `strong` font weight tokens to `lighter` and `bolder`, to match the new `fontWeight` prop on `Text`. The old tokens still work as aliases but are deprecated and will be removed in a future major version. Salt components now use the new tokens, so if you override an old token, override the new one instead.

  ```diff
  - font-weight: var(--salt-text-fontWeight-strong);
  + font-weight: var(--salt-text-fontWeight-bolder);
  ```

  | Deprecated token                         | Use instead                               |
  | ---------------------------------------- | ----------------------------------------- |
  | `--salt-text-fontWeight-small`           | `--salt-text-fontWeight-lighter`          |
  | `--salt-text-fontWeight-strong`          | `--salt-text-fontWeight-bolder`           |
  | `--salt-text-action-fontWeight-small`    | `--salt-text-action-fontWeight-lighter`   |
  | `--salt-text-action-fontWeight-strong`   | `--salt-text-action-fontWeight-bolder`    |
  | `--salt-text-display-fontWeight-small`   | `--salt-text-display-fontWeight-lighter`  |
  | `--salt-text-display-fontWeight-strong`  | `--salt-text-display-fontWeight-bolder`   |
  | `--salt-text-heading-fontWeight-small`   | `--salt-text-heading-fontWeight-lighter`  |
  | `--salt-text-heading-fontWeight-strong`  | `--salt-text-heading-fontWeight-bolder`   |
  | `--salt-text-label-fontWeight-small`     | `--salt-text-label-fontWeight-lighter`    |
  | `--salt-text-label-fontWeight-strong`    | `--salt-text-label-fontWeight-bolder`     |
  | `--salt-text-notation-fontWeight-small`  | `--salt-text-notation-fontWeight-lighter` |
  | `--salt-text-notation-fontWeight-strong` | `--salt-text-notation-fontWeight-bolder`  |

  The deprecated `--salt-text-h{1-4}-fontWeight-small`, `--salt-text-h{1-4}-fontWeight-strong`, `--salt-text-display{1-4}-fontWeight-small` and `--salt-text-display{1-4}-fontWeight-strong` tokens now alias the new tokens.

  The `small` and `strong` font weight tokens have been removed from the experimental Salt (Interim) theme without aliases. If you use the interim theme and reference them, switch to the matching `lighter` and `bolder` tokens in the table above.

  See [font weight](https://www.saltdesignsystem.com/salt/foundations/typography#font-weight) for how each text style uses these weights.

- 4aa4585: Fixed `MegaMenuListItem` showing the hover background while pressed. A pressed item now shows the active styling.
- 55f27de: `Code` and `OverlayPanelCloseButton` now show their own names in React DevTools instead of `TextAction` and `OverlayPanelButton`, and `CollapsiblePanel` and `FormField` are no longer anonymous.
- fd1bf44: Fixed the checkbox in multiselect `Option` being misaligned with the option's text, impacting `ComboBox`, `Dropdown` and `ListBox`.
- 75f2d7d: Fixed cleanup functions returned from callback refs, which are supported from React 19, not being called when the ref is passed to a Salt component. The cleanup function now runs when the element is removed, instead of the ref being called with `null`. `useForkRef` supports these cleanup functions in the same way.
- 7182ee8: Fixed types when using Salt with version 19 of `@types/react`:

  - APIs that take a ref object, such as `useResizeObserver`, accept refs created with `useRef(null)`. Version 19 types these as `RefObject<T | null>`, which caused a type error.
  - Types no longer use the global `JSX` namespace, which version 19 removed. Types that used it, such as the return types of `ComboBox`, `Dropdown` and `ListBox`, resolved to `any`, or caused errors in Salt's declaration files when `skipLibCheck` is disabled. `ToggleButtonProps` also caused an error when `skipLibCheck` is disabled.

- 7182ee8: Fixed cleanup functions returned from callback refs, which are supported from React 19, not being called when the ref is passed to `getTriggerProps` from `useSidePanel`. The cleanup function now runs when the element is removed, instead of the ref being called with `null`.
- 825f63d: Added `--salt-text-code-fontWeight` to all themes, to match the code text style in Figma. It's a regular weight in every theme.

  `Code`, `Text` and `styleAs="code"` now use it. Code text has a single weight, so the `fontWeight` prop and nested `<b>` and `<strong>` elements no longer change its weight. Previously they used the body text weights, which made the browser draw a synthetic bold because PT Mono only has a regular weight.

- 825f63d: Fixed `TextNotation` and `Text` with `styleAs="notation"` using the body text font weight instead of `--salt-text-notation-fontWeight`. Notation text now has a semibold weight by default, matching the design and other components that use notation text, such as `Avatar` and `Badge`.
- cb2e335: Fixed `Toolbar` moving items that fit into its overflow menu, and not restoring focus to the previously focused control, when rendered in React Strict Mode.
- Updated dependencies [4f1b504]
  - @salt-ds/styles@0.4.2
  - @salt-ds/icons@1.18.4

## 1.72.0

### Minor Changes

- 24b5b04: Expand `Overlay` placement options to include all FloatingUI placement type options (-start and -end on top, bottom, left and right).
- 83d7f9c: Add `OverlayFooter`, a composable layout section for an overlay panel. Use it as a direct child of `OverlayPanel` with `OverlayHeader` and `OverlayPanelContent` to create structured layouts.

  `OverlayHeader` and `OverlayFooter` own their padding on all sides. `OverlayPanelContent` drops its top padding after an `OverlayHeader` and its bottom padding before an `OverlayFooter`, so adjacent sections share a single gap.

  Add the `--saltOverlay-header-padding` and `--saltOverlay-footer-padding` CSS variables to `OverlayHeader` and `OverlayFooter`.

- f9f5198: - `OverlayHeader` names `OverlayPanel` with its `header` and `preheader`, and describes it with its `description`, so `aria-labelledby` and `aria-describedby` no longer need to be set manually. The accessible name no longer includes the labels of controls passed to `actions`, such as a close button.

  Remove the `id` on `OverlayHeader` and the matching `aria-labelledby` on `OverlayPanel`. Any `aria-labelledby` passed to `OverlayPanel` is combined with the header, so leaving this wiring in place repeats the title in the accessible name.

  - `OverlayHeader` no longer renders an empty heading when neither `header` nor `preheader` is set.
  - Fixed `aria-label` on `OverlayPanel` not naming the overlay.

### Patch Changes

- ff312fb: Fixed `ListBox` and `Dropdown` unexpectedly scrolling the page during keyboard navigation, including when navigation reaches the first or last option.

  `ComboBox` now prevents PageUp and PageDown from scrolling the page when navigation cannot move beyond the first or last option.

  `ListBox`, `Dropdown`, and `ComboBox` now leave navigation keys pressed with Ctrl or Meta, and Home, End, PageUp, and PageDown pressed with Alt, to the browser, so shortcuts such as Ctrl+End, Cmd+ArrowDown, and Ctrl+PageDown keep working. Alt+ArrowDown still opens the list.

  `Dropdown` now opens the list when Home or End is pressed while it is closed, and moves focus to the first or last option.

  Fixed `Dropdown` moving focus away from the first option when it re-rendered while the list was open, or when a typed character matched the first option while opening the list.

  While no list is shown, `Dropdown` and `ComboBox` leave PageUp and PageDown to the browser, and `ComboBox` also leaves Home and End, so these keys scroll the page or move the text cursor as normal instead of highlighting a hidden option.

- d578674: Applied typography letter spacing tokens consistently to text-owning components and inherited typography roots, and applied the display text transform token to display text.
- 394af0d: Fixed `OverlayHeader` adding extra space above the header when `actions` isn't provided.
- d578674: Deprecated `--salt-text-label-fontFamily`. Use `--salt-text-fontFamily` instead. The deprecated token remains available as an alias of `--salt-text-fontFamily` for compatibility but may be removed in a future major version.
- d578674: Deprecated `--salt-text-notation-fontFamily`. Use `--salt-text-fontFamily` instead. The deprecated token remains available as an alias of `--salt-text-fontFamily` for compatibility but may be removed in a future major version.
- 8e59c5d: Added `--salt-typography-fontStyle-normal` and `--salt-typography-fontStyle-italic` foundation tokens.

  Deprecated `--salt-typography-textDecoration-italic`. Use `--salt-typography-fontStyle-italic` instead, since italic is a `font-style` value rather than a `text-decoration` value. The deprecated token remains available as an alias of `--salt-typography-fontStyle-italic` for compatibility but may be removed in a future major version.

- cf3afb3: Fixed disabled `InteractableCard` components responding to pointer or keyboard interactions and displaying hover or pressed styles. Disabled cards retain their selected border.

  Disabled `InteractableCard` components can no longer receive focus and no longer render the `disabled` attribute, which is not valid on a `div`. Use `aria-disabled="true"` or the `saltInteractableCard-disabled` class to target disabled cards in styles or tests.

  Improved single-select `InteractableCardGroup` keyboard navigation. Arrow keys skip disabled cards and no longer scroll the page, arrow keys pressed with Alt, Ctrl, or Meta are left to the browser, and Tab moves focus to the first enabled card when no enabled card is selected.

  Fixed an `InteractableCardGroup` becoming unreachable with Tab after it is re-enabled.

- 0b65f84: Improved Dropdown, ComboBox, and ListBox performance for large, non-virtualized option lists. Fixed active/highlighted styling to track the active Option by id instead of value, so Options that share the same value no longer all appear active together; selection is unaffected and remains value-based.
- 8e59c5d: Fixed `FormFieldLabel` with `intent="sentence"` not showing disabled styling when its `FormField` is disabled.

  Fixed `FormFieldLabel` with `intent="sentence"` using the label line height instead of the body text line height that matches its font size.

- 8e59c5d: Fixed label text in `Text` using the body text font weight tokens instead of `--salt-text-label-fontWeight` and `--salt-text-label-fontWeight-small`.

  Fixed `FormFieldLabel` with `intent="label"` using the body text font weight tokens instead of `--salt-text-label-fontWeight-strong` and `--salt-text-label-fontWeight`.

- b434b9e: Fixed `ToggleButtonGroup` keyboard navigation so arrow keys no longer scroll the page. Arrow keys pressed with Alt, Ctrl or Meta are left to the browser, so shortcuts such as history navigation still work.

  Fixed selection in uncontrolled `ToggleButtonGroup` components whose `ToggleButton` components use numeric or array `value` props. The selected button is now correctly conveyed to assistive technologies, and selecting it again no longer triggers `onChange`.

  Fixed a `ToggleButtonGroup` having no tab stop when its selected or focused button is disabled or removed, or when its value matches no button. When no enabled button is selected, the group now has a single tab stop on the first enabled button. A value of `0` no longer makes every button in the group a tab stop.

  `ToggleButton` no longer adds an unsupported `readOnly` attribute to its underlying button.

- e75a32d: Fixed `NumberInput` increment and decrement buttons remaining enabled inside a disabled `FormField`. The buttons now inherit the disabled state from the field.

  Fixed keyboard navigation in a multiselect `ComboBox` so its selected pills form a single tab stop. Use the arrow keys to move between pills and Tab to leave the pill list.

- 59a14d2: Fixed disabled `Checkbox` and `RadioButton` controls changing appearance when hovered, which could make them seem interactive. Disabled controls now retain their correct colors, including checked radio buttons.
- e990c46: Simplified the disabled appearance of `Accordion`, `Breadcrumbs`, and `MenuItem` for a more consistent look across Salt components.
- 550c4c1: Simplified typography tokens so all heading levels share `--salt-text-heading-fontFamily` and `--salt-text-heading-fontWeight` tokens, while all display levels share `--salt-text-display-fontFamily` and `--salt-text-display-fontWeight` tokens. The `small` and `strong` variants follow the same shared naming.

  The level-specific font family and weight tokens are deprecated. They remain available as aliases for compatibility but may be removed in a future major version.

- 8e59c5d: Applied the `--salt-text-display-fontStyle` token to display text in `Text`.
- Updated dependencies [fbe1e48]
- Updated dependencies [2a5cb0d]
  - @salt-ds/styles@0.4.1
  - @salt-ds/window@0.1.2
  - @salt-ds/icons@1.18.3

## 1.71.0

### Minor Changes

- 5da6723: Added `LinkButton`, a button-styled link for prominent navigation. Supports neutral and accented sentiments, icons, icon-only labels, and routing-library integration via the `render` prop.

  ```tsx
  import { LinkButton } from "@salt-ds/core";

  <LinkButton href="/reports">View reports</LinkButton>;
  ```

- 0f92b84: Added `elevation` support to `Card`, `InteractableCard`, `LinkCard`, and `Panel`. Cards default to raised elevation to preserve their existing appearance, while `Panel` defaults to flat elevation. Added `borderColor` support to `Card`, `InteractableCard`, and `LinkCard`, including `borderColor="none"` for ghost cards.
- d7e777c: Added `DrawerHeader`, `DrawerContent` and `DrawerFooter`, implementing header and footer blocks in core `Drawer`. Composing a `Drawer` from `DrawerHeader`, `DrawerContent` and `DrawerFooter` is the recommended approach.

  `DrawerHeader` takes optional `header`, `preheader`, `description` and `actions`, and displays an accent bar unless `disableAccent` is set. A close action should be passed to `actions` as a `Button`. `DrawerHeader` stays pinned to the top, `DrawerContent` is scrollable.

  `DrawerHeader` names `Drawer` with its `header` and `preheader`, and describes it with its `description`, so `aria-labelledby` and `aria-describedby` no longer need to be set manually.

  ```tsx
  import {
    Button,
    Drawer,
    DrawerContent,
    DrawerFooter,
    DrawerHeader,
  } from "@salt-ds/core";
  import { CloseIcon } from "@salt-ds/icons";

  <Drawer open={open} onOpenChange={setOpen}>
    <DrawerHeader
      header="Check deposit #1278"
      actions={
        <Button
          aria-label="Close drawer"
          appearance="transparent"
          onClick={() => setOpen(false)}
        >
          <CloseIcon aria-hidden />
        </Button>
      }
    />
    <DrawerContent>{content}</DrawerContent>
    <DrawerFooter>
      <Button appearance="transparent">Cancel</Button>
      <Button sentiment="accented">Save</Button>
    </DrawerFooter>
  </Drawer>;
  ```

  Deprecated `DrawerCloseButton`. Use a `Button` with a `CloseIcon` in `DrawerHeader`'s `actions` instead.

### Patch Changes

- 0f92b84: Prevented disabled `Card` and `InteractableCard` components from receiving hover styling.
- 1417fa9: Fixed Tabs from announcing an ignored overflow selection when that value was later selected externally.
- dd17c26: Fixed duplicate menu close notifications during keyboard activation and prevented announcements from being queued after `AriaAnnouncerProvider` unmounts.
- d7e777c: Fixed `disableDismiss` on `Drawer` also preventing Escape from closing the drawer. It now only prevents dismissal on click away, matching its documentation and `Dialog`.
- 86080e7: Changed flat `Panel` instances to use sharp corners.
- f705932: Deprecated the `hoverable` prop on `Card`. Use `LinkCard` or `InteractableCard` when the entire card is interactive.
- 5ab650a: Fixed vertical alignment of smaller controls with larger controls in FormField.

## 1.70.0

### Minor Changes

- 6c12378: Added `--saltAvatar-size` for sizing an Avatar from a CSS length. Images, fallback icons and initials stay proportional to that length across densities, matching the existing `size` multiplier ratio.

### Patch Changes

- 2892934: Fixed `Avatar` so consumer `style` can override `--saltAvatar-size-multiplier`.
- 416d4b8: Fixed `VerticalNavigationItemTrigger` dropping its forwarded ref.

  The internal action element was a plain function component, so the ref passed to `VerticalNavigationItemTrigger` never reached the rendered element on React 18 and below. This broke consumers that need the underlying node, such as wrapping the trigger in a `Tooltip`.

  ```tsx
  <Tooltip content="Products" placement="right">
    <VerticalNavigationItemTrigger render={<Link to="/products" />}>
      <VerticalNavigationItemLabel>Products</VerticalNavigationItemLabel>
    </VerticalNavigationItemTrigger>
  </Tooltip>
  ```

## 1.69.0

### Minor Changes

- fc59869: Added a `kind` prop to `Avatar` to distinguish usage by what the Avatar represents.

  - `kind="person"` (default) renders a circular Avatar.
  - `kind="entity"` renders a square Avatar.

  ```tsx
  <Avatar name="John Doe" />
  <Avatar kind="entity" name="JPMC" />
  ```

- e3c0230: Add `CardHeader`, `CardContent` and `CardFooter`, composable layout sections that own the inner padding of a card. Use them as direct children of `Card`, `LinkCard` or `InteractableCard` to create structured layouts and allow other children, such as images or dividers, to extend to the card's edges. When a section is present, the wrapping card's default padding is automatically removed.
- b573303: Added `Breadcrumbs`, `Breadcrumb`, `BreadcrumbTrigger`, and `BreadcrumbLabel` for secondary navigation trails with collapse, wrapping, and router compatible link rendering.

  Renamed from `BreadcrumbsNext`, `BreadcrumbNext`, `BreadcrumbNextTrigger`, and `BreadcrumbNextLabel` in lab.

  ```tsx
  import { Breadcrumb, Breadcrumbs } from "@salt-ds/core";

  <Breadcrumbs aria-label="Breadcrumb">
    <Breadcrumb href="/">Home</Breadcrumb>
    <Breadcrumb href="/level-1">Level 1</Breadcrumb>
    <Breadcrumb href="/level-2">Current level</Breadcrumb>
  </Breadcrumbs>;
  ```

- 9c4e307: Add `hideArrow` prop to `Overlay`.

  ```tsx
  <Overlay hideArrow>
    <OverlayTrigger>
      <Button>Show Overlay</Button>
    </OverlayTrigger>
    <OverlayPanel>Overlay content</OverlayPanel>
  </Overlay>
  ```

### Patch Changes

- e25daab: Fixed the TypeScript definition for `OverlayProps` to no longer include unsupported DOM attributes, since `Overlay` does not render a DOM element.
- e25daab: Reduced the gap between `Overlay` panels and their anchor element, and improved `Overlay` rendering performance by memoizing context values.
- df76f3e: Fixed the default semantic `UserIcon` to render with the outline icon instead of the solid icon. Validation semantic icons continue to use solid icons by default.

## 1.68.0

### Minor Changes

- 87a8a85: Added a top-level `name` prop to form controls which map to underlying native inputs:

  - `Input`, `MultilineInput`, `NumberInput`, `PillInput`, `ComboBox`, `Slider` and `FileDropZoneTrigger` accept `name`
  - `FileDropZoneTrigger`: `name` is now applied to the hidden input instead of the button
  - `RangeSlider` accepts `startName` and `endName`
  - `Checkbox` now inherits `name` from `CheckboxGroup` when not set on the checkbox itself

### Patch Changes

- 8aaa8d0: Fixed `Dropdown` validation status precedence to align with the other form controls, so the `FormField` validation status now takes precedence over the `Dropdown`'s own `validationStatus` prop.
- 8aaa8d0: Fixed read-only inputs so empty controlled values, empty default values, and empty selections consistently display the `emptyReadOnlyMarker` (`—` by default), while non-empty values such as numeric `0` continue to display the real value.
- 8156149: Updated `InteractableCard` disabled styling to apply `opacity: 0.4` at the card level.

  _Note:_ This may introduce a visual regression for apps that relied on the previous per-variant disabled appearance or on disabled tokens applied to nested content.

- Updated dependencies [fc112cb]
- Updated dependencies [7a828e4]
  - @salt-ds/styles@0.4.0
  - @salt-ds/icons@1.18.2

## 1.67.1

### Patch Changes

- 2c459c3: Updated deprecated JSDocs for legacy props, theme aliases, icons, and the Moment date adapter to include deprecation versions and clearer migration guidance.
- Updated dependencies [2c459c3]
  - @salt-ds/icons@1.18.1

## 1.67.0

### Minor Changes

- 9c9b83e: Added `LevelSeparatorIcon` to `SemanticIconProvider`, defaulting to `ChevronRightIcon`.

### Patch Changes

- 747cb08: Fixed `Dialog` not closing on `Escape` when `disableDismiss` was set. `disableDismiss` now only prevents dismissal via outside press, keeping `Escape` available so the dialog remains accessible.
- d84df88: Fixed `FileDropZone` drag-and-drop handling so disabled drop zones ignore dropped files while preventing browser file navigation, and non-file drops are cancelled without invoking the file `onDrop` callback. `FileDropZoneTrigger` now composes consumer `onClick` handlers and calls `onChange` before resetting the input value.
- 56855cb: Fixed `AriaAnnouncerProvider` leaking pending `setTimeout` handles used to drain announcements from the live region. The provider now tracks each scheduled removal and clears any outstanding timers on unmount, preventing `setState`-on-unmounted warnings and test-worker crashes (e.g. `ReferenceError: window is not defined`) when the provider unmounts within the announcement drain window.
- e226b17: Fixed `BorderLayout` leaving empty rows or columns when the `north`, `south`, `west`, or `east` regions were omitted. The grid template now only includes tracks for the regions that are present, so omitted regions no longer leave gaps.
- 747cb08: Fixed background content remaining interactive while a modal floating element (`Dialog`, `Drawer`, `Overlay`) was open. Outside elements are now marked inert for the duration the floating element is shown.
- d37a311: Updated Floating UI from `0.26.28` to `0.27.19`.

## 1.66.0

### Minor Changes

- f9f9b8e: `MegaMenu` is a large, expandable panel which opens from the main navigation. It displays and categorizes links to key application pages in a multi-column layout, allowing users to access a wide range of app features and content from a single menu.

  Compose it with `MegaMenuTrigger`, `MegaMenuPanel`, `MegaMenuContent`, `MegaMenuAside`, `MegaMenuActions`, `MegaMenuGroups`, `MegaMenuGroup`, `MegaMenuGroupHeading`, `MegaMenuList`, and `MegaMenuListItem`.

  ```tsx
  <MegaMenu>
    <MegaMenuTrigger>
      <NavigationItem>Products</NavigationItem>
    </MegaMenuTrigger>
    <MegaMenuPanel>
      <MegaMenuContent>
        <MegaMenuGroups>
          <MegaMenuGroup>
            <MegaMenuGroupHeading>Group</MegaMenuGroupHeading>
            <MegaMenuList>
              <MegaMenuListItem href="#">Item</MegaMenuListItem>
            </MegaMenuList>
          </MegaMenuGroup>
        </MegaMenuGroups>
      </MegaMenuContent>
    </MegaMenuPanel>
  </MegaMenu>
  ```

## 1.65.1

### Patch Changes

- a41099d: Fixed `compute-scroll-into-view` not being listed as a dependency.
- 562f2e6: - Refactored `Spinner` so its size and stroke width are driven by CSS density tokens rather than computed in JavaScript. Density changes no longer cause `Spinner` to re-render.
  - Fixed the small `Spinner` rendering at a smaller size than intended in high density.

## 1.65.0

### Minor Changes

- 2516755: Added `Toolbar`, `ToolbarContent`, and `Tooltray` for composing horizontal toolbars with responsive overflow, grouped controls, and keyboard navigation.

  Renamed from `ToolbarNext`, `ToolbarContentNext`, and `TooltrayNext` in lab.

  **Basic Toolbar** — place `Tooltray` components directly inside `Toolbar`; use `align="end"` for trailing actions

  ```tsx
  import { Toolbar, Tooltray } from "@salt-ds/core";

  <Toolbar aria-label="Data controls">
    <Tooltray>{/* controls */}</Tooltray>
    <Tooltray align="end" role="group" aria-label="View and actions">
      {/* controls */}
    </Tooltray>
  </Toolbar>;
  ```

  **Centered Toolbar With Named Overflow** — use `ToolbarContent` when you need explicit start, center, and end regions

  ```tsx
  import { ToolbarContent, Toolbar, Tooltray } from "@salt-ds/core";

  <Toolbar aria-label="Centered actions">
    <ToolbarContent position="start">
      <Tooltray overflowGroup="filters" overflowLabel="Filters">
        {/* controls */}
      </Tooltray>
    </ToolbarContent>
    <ToolbarContent position="center">
      <Tooltray overflowMode="none" role="group" aria-label="View options">
        {/* controls */}
      </Tooltray>
    </ToolbarContent>
    <ToolbarContent position="end">
      <Tooltray align="end">{/* controls */}</Tooltray>
    </ToolbarContent>
  </Toolbar>;
  ```

- 027f8c4: Added a `render` prop to `Avatar` so teams can render the avatar root as a custom interactive element such as a button or link.

### Patch Changes

- 906c94e: Fixed `Avatar` to use the notation text characteristic tokens for `font-family` and `font-weight`, aligning with its existing `font-size` and `line-height` values.
- 027f8c4: Fixed `mergeProps` discarding the host component's inline `style` when the render element supplied its own `style`. Both `style` objects are now shallow-merged, so CSS custom properties set internally by the component are preserved. Conflicting keys still resolve in favor of the render element's value.

## 1.64.1

### Patch Changes

- 1a48c1a: Fixed Pagination page button focus outline being covered by a sibling button's hover state.

## 1.64.0

### Minor Changes

- 52daa64: Added an `initialFocus` prop to `Drawer` to allow customizing which element receives focus when the drawer opens.
- ed2779c: Added `appearance` and `sentiment` props to `FileDropZoneTrigger`. `sentiment` accepts `'accented' | 'neutral'` (defaults to `'neutral'`) and `appearance` accepts `'solid' | 'bordered' | 'transparent'` (defaults to `'solid'`).

  ```tsx
  <FileDropZoneTrigger appearance="bordered" sentiment="accented" />
  ```

  Also widened the props type so all native `<button>` attributes (e.g. `type`, `name`, `form`, `value`) are now accepted.

### Patch Changes

- 9729a10: Fixed the status indicator in Banner being visible to screen readers.
- 07e4d5d: Fixed an issue where the visually hidden "Opens in a new tab" text on `Link` (when `target="_blank"`) was included when users selected and copied the link's contents.

## 1.63.0

### Minor Changes

- fcf295b: Added `Tree`, `TreeNode`, `TreeNodeTrigger`, and `TreeNodeLabel`.

  `Tree` displays hierarchical data as an expandable and collapsible structure. Users can navigate nested items and optionally select one or more nodes.

  ```tsx
  <Tree aria-label="File browser" defaultExpanded={["documents"]}>
    <TreeNode value="documents" label="Documents">
      <TreeNode value="reports" label="Reports">
        <TreeNode value="annual-report" label="Annual Report" />
      </TreeNode>
    </TreeNode>
  </Tree>
  ```

## 1.62.0

### Minor Changes

- 8980f01: A side panel is a persistent, side-by-side workspace that keeps supporting information and controls available while users continue their main task. It’s intended for ongoing parallel work—such as referencing details, inspecting data, filtering results, or editing attributes—where maintaining visibility and context improves accuracy and efficiency.

  ```tsx
  <SidePanelProvider>
    <SidePanelTrigger>
      <Button />
    </SidePanelTrigger>
    <SidePanel>
      <SidePanelHeader>
        <SidePanelTitle>Section Title</SidePanelTitle>
        <SidePanelCloseButton />
      </SidePanelHeader>
      <SidePanelContent>
        <Text>Side panel content goes here.</Text>
      </SidePanelContent>
    </SidePanel>
  </SidePanelProvider>
  ```

## 1.61.0

### Minor Changes

- 2db14be: Added `Rating`.

  `Rating` component allows users to submit feedback and view average scores on a defined scale, reflecting your product, service or experience.

  ```tsx
  <Rating aria-label="Rating" defaultValue={3} />
  ```

- 7ffd0fd: Added `Tab`, `TabAction`, `TabBar`, `TabList`, `TabPanel`, `Tabs`, `TabTrigger`.

  `Tabs` allow users to move between different views of related content without leave the current page.

  ```tsx
  <Tabs defaultValue="Home">
    <TabBar>
      <TabList aria-label="Example tablist">
        <Tab value="Home">
          <TabTrigger>Home</TabTrigger>
        </Tab>
        <Tab value="Transactions">
          <TabTrigger>Transactions</TabTrigger>
        </Tab>
        <Tab value="Checks">
          <TabTrigger>Checks</TabTrigger>
        </Tab>
      </TabList>
    </TabBar>
  </Tabs>
  ```

### Patch Changes

- e74d4d8: Fixed `aria-controls` on `NavigationItem` being applied to the outer wrapper element instead of the interactive trigger element.

## 1.60.0

### Minor Changes

- 5d4de6f: `AriaAnnouncer` prop `delay` is deprecated in favour of an `options` prop.

  The `options` prop provides `ariaLive` which can be set to either `polite` or `assertive` depending on the use case.
  It also provides `target`, which routes announcements to a specific `AriaAnnouncerProvider` target (useful for nested contexts such as dialogs/modals).

  ```diff
  const { announce } = useAriaAnnouncer();
  - announce("message", 500)
  + announce("message", { ariaLive: "polite" });
  + announce("message", { target: "date-picker-overlay", ariaLive: "polite" });
  ```

  The `delay` is replaced by two DOM elements that are used to announce messages.
  The first element is used for `assertive` messages and the second for `polite` messages.
  Messages are queued and remain in the DOM for 300 msecs before being removed, negating the need for a delay.

  By default using the options prop will default to `polite` announcements.

  In addition `Spinner`, `Pagination` and `ContentStatus` have been updated to default to `polite` announcements, to meet firmwide accessibility standards.

  As part of the refactor, fixed announcements triggered during component unmount/cleanup (e.g. `Spinner` `completionAnnouncement`) being blocked.

## 1.59.1

### Patch Changes

- e131baa: Improved `useEventCallback`'s stability.
- 2d2d62b: Changed Accordion's value prop to be optional.

## 1.59.0

### Minor Changes

- 5c36edc: Added `Toggletip`.

  `Toggletip` shows a user supplementary information on click.

  ```tsx
  <Toggletip>
    <ToggletipTrigger aria-label="More info about locked content">
      <HelpCircleIcon aria-hidden />
    </ToggletipTrigger>
    <ToggletipPanel>
      <Text>
        This setting is managed at a project level. Contact your administrator
        for assistance.
      </Text>
    </ToggletipPanel>
  </Toggletip>
  ```

### Patch Changes

- cfc1591: Simplify disabled styling across the system. This affected the following components:

  ## Core

  - Checkbox
  - Combo box
  - Dropdown
  - List box
  - Radio button
  - Slider
  - Switch

  ## Lab

  - Tree

- 89429e2: Updated accent token usage, to align to the recent theme change.
- 0a08ae0: Fixed `SaltProvider` and `SaltProviderNext` not applying inherited themes.
- 5c36edc: Update Overlay and Tooltip arrow sizes.
- Updated dependencies [49b3486]
  - @salt-ds/icons@1.18.0

## 1.58.0

### Minor Changes

- 23b5f53: Added tertiary variant support to `ComboBox`, `Dropdown`, `Input`, `MultilineInput` and `NumberInput`.
- 133a519: Added `Kbd`.

  Kbd is a decorative element used to represent specific keyboard keys.

  ```tsx
  <>
    <Kbd>cmd</Kbd>
    <Kbd variant="secondary">shift</Kbd>
    <Kbd variant="tertiary">ctrl</Kbd>
  </>
  ```

### Patch Changes

- aae0846: Fixed some controls having empty `aria-labelledby` or `aria-describedby` attributes when used outside a FormField.
- 503c186: - Fixed dialog accessible name to exclude interactive elements and added keyboard navigation for scrollable dialog content.
  - Deprecated `idProp` prop in Dialog component.

## 1.57.1

### Patch Changes

- 47a23b9: Removed a self-import that caused issues in module federation environments.

## 1.57.0

### Minor Changes

- 47d113d: Added tertiary variant to Drawer.

  ```tsx
  <Drawer variant="tertiary" />
  ```

- a16cbc5: Added RatingIcon, RatingSelectedIcon, RatingUnselectingIcon to SemanticIconProvider.

## 1.56.0

### Minor Changes

- 972e37e: Added mobile density tokens.
- 4507919: Added table components, `Table`, `TBody`, `TD`, `TFoot`, `TH`, `THead`, `TR`, `TableContainer`.

  `Table` is a basic HTML table intended for simple data display.

  ```tsx
  <TableContainer>
    <Table>
      <caption>Table name</caption>
      <THead>
        <TR>
          <TH>Header 1</TH>
          <TH>Header 2</TH>
        </TR>
      </THead>
      <TBody>
        <TR>
          <TD>Row 1, Col 1</TD>
          <TD>Row 1, Col 2</TD>
        </TR>
        <TR>
          <TD>Row 2, Col 1</TD>
          <TD>Row 2, Col 2</TD>
        </TR>
      </TBody>
      <TFoot>
        <TR>
          <TD>Footer 1</TD>
          <TD>Footer 2</TD>
        </TR>
      </TFoot>
    </Table>
  </TableContainer>
  ```

## 1.55.0

### Minor Changes

- 27c4338: - added experimental extended style support to a subset of Salt components
  - `Button`
  - `ComboBox`
  - `Dropdown`
  - `Input`
  - `NumberInput`
  - `ToggleButton`
  - `Tooltip`
- 27c4338: - added semantics icons to support status
  - `ErrorStatusAdornment`
  - `WarningStatusAdornment`
  - `SuccessStatusAdornment`
  - refactored `StatusIndicator` so icon can be provided through experimental API
- 472a1b4: Added support for read-only `Switch` via `readOnly` prop.

  Example usage:

  ```jsx
  <Switch readOnly label="Read-only" />
  ```

### Patch Changes

- 27c4338: Refactored type definitions to support extended types for experimental features. These changes are non-breaking and aim to improve type safety and flexibility.

  **Details**:

  - Refactored `FormFieldValidationStatus` type to omit `"info"` from `ValidationStatuses`.
  - Refactored `ValidationStatusValues` for consistency.

- Updated dependencies [27c4338]
  - @salt-ds/styles@0.3.0
  - @salt-ds/icons@1.17.1

## 1.54.2

### Patch Changes

- ee94785: Fixed duplicate option registered by list when using virtualization. Fixes #5930.
- Updated dependencies [f3a0eea]
- Updated dependencies [fcc4021]
  - @salt-ds/icons@1.17.0

## 1.54.1

### Patch Changes

- f670363: Fixed support for React 16 and 17.
- 9f9be9d: Fixed `Menu`, `Collapsible` and `Overlay` triggers not forwarding props.
- 0d3fc12: Fixed `SaltProvider`'s incorrectly being marked as root when an empty theme name is passed in.
- f670363: Fixed `ComboBox` scrolling to the top when trying to scroll to the bottom of its list with a value in the input.
- Updated dependencies [0c664ed]
- Updated dependencies [ee16c19]
- Updated dependencies [ee16c19]
  - @salt-ds/icons@1.16.0

## 1.54.0

### Minor Changes

- 64afd57: Introduced a PillGroup component.
  This enhancement allows for multi-selection functionality, making it easier to capture user choices in grouped pill interfaces.

  Usage example:

  ```tsx
  <PillGroup>
    <Pill value="one">Pill 1</Pill>
    <Pill value="two">Pill 2</Pill>
    <Pill value="three">Pill 3</Pill>
  </PillGroup>
  ```

- 1511c0d: Based on consumer feedback, we have enhanced our button's solid appearance hover state to include a fill color change along with the border, improving visual affordance. Additionally, for the transparent button appearance, the border is now removed in both hover and active states, and the fill uses a subtler style—applying a black alpha in light mode and a white alpha in dark mode.

### Patch Changes

- 89779b5: Updated foreground tokens used in Avatar, Badge and Tag.
- 10ffed9: Fixed disabled `MenuItem`s opening submenus on hover.
- 12ef4c9: Fixed right click behavior on `NumberInput` and `Slider`.

  Previously, when users right-clicked on the increment/decrement buttons of the `NumberInput` or the thumb of the `Slider`, these components could remain stuck in a pressed state. The components have been updated to properly handle right-clicks and other pointer events by canceling the pressed state when such interactions occur.

- e31acee: Removed `useLayoutEffect` usage to fix warnings being logged during SSR.

## 1.53.0

### Minor Changes

- d86bccf: Added `NumberInput`.

  `NumberInput` displays a default numeric value that users can increase or decrease using the controls or by keyboard actions. Users can also manually enter a specific value.

  ```tsx
  <NumberInput
    defaultValue={0}
    onNumberChange={(_event, newValue) =>
      console.log(`Number changed to ${newValue}`)
    }
  />
  ```

### Patch Changes

- 7d0dc56: Fixed an issue with ComboBox where the first option was not always correctly auto-selected.
- 7d0dc56: Improved the keyboard navigation of ComboBox so that it is more consistent with other implementations.
- 01e4bde: Fixed Dialog flickering when its content is short but scrollable. This mostly affected small screens.
- 7d0dc56: - Improved affordance for focused pills inside multiselect `ComboBox`.
  - Fixed two focus rings appearing when an interactive adornment is focused.

## 1.52.1

### Patch Changes

- b898c9d: Fixed disabled Button's having active style when `focusableWhenDisabled` is true.
- d8d34a1: Removed the hardcoded aria-live="polite" from Banner to address accessibility concerns.
- fdbe053: Fixed Button's active styling when triggered with the space or enter key.
- 3449625: Updated the accessible labelling for pills in multi-select ComboBoxes.

## 1.52.0

### Minor Changes

- e77729f: Buttons throughout the system have received a visual uplift in response to consumer feedback. The improvements focus on the hover and active states of buttons, as well as the selected states in toggle buttons, utilizing more vibrant colors to help differentiate between sentiments. Additionally, the handling of disabled states has been simplified for greater consistency across all buttons.

### Patch Changes

- 4458f8a: Fixed button hover styles sticking on mobile and other touch devices.

## 1.51.0

### Minor Changes

- fef411f: Replaced `SuccessTickIcon` usage with `SuccessCircleSolidIcon`.

### Patch Changes

- 61c2bad: - Fixed VerticalNavigation's indicator not growing when the item grows in height.
  - Fixed the alignment of VerticalNavigation's expansion indicator.
- Updated dependencies [d6dc07b]
- Updated dependencies [d6dc07b]
- Updated dependencies [d6dc07b]
  - @salt-ds/icons@1.15.0

## 1.50.0

### Minor Changes

- 3ad2fc4: Added `OverlayProps` prop to `ComboBox` and `Dropdown`. This can be used to provide a max height to their overlays.

### Patch Changes

- 3b02e9e: Fixed VerticalNavigation having double focus rings
- 31e992a: Fixed Accordions with `status="success"` showing an incorrect focus ring.
- 9e27ba2: Reverted a fix to `DialogContent` that caused issues.

## 1.49.0

### Minor Changes

- 378fc01: Improved the experience of using `FileDropZoneTrigger`.
- 1f53f12: Enhanced `FlexLayout`, `StackLayout` and `SplitLayout` components by extending `LayoutDirection` to support both `column-reverse` and `row-reverse` directions, providing more flexible layout options.

  ```tsx
  direction = {{ xs: "column-reverse", sm: "row-reverse" }}
  ```

### Patch Changes

- 22fed0d: Fixed `CollapsiblePanel` not supporting passing a ref.
- 770bc9c: Improved Avatar image loading logic. This should improve image flickering and make image loading more consistent.
- 54e4b19: Fixed FileDropZone's `status` prop type.
- bbb7dba: Fixed Dialog having a scrollbar when its content has uses `height: 100%`.
- c3df8d8: - Fixed `Checkbox`, `RadioButton` and `Switch`'s clickable areas taking full width of containers.
  - Reduced the width of `FormFieldLabel` when `labelPlacement="top"` this prevents its whitespace triggering focus of the associated form control.

## 1.48.0

### Minor Changes

- f1dc9fc: Added `VerticalNavigation` and related components.

  `VerticalNavigation` has been introduced to replace the existing `NavigationItem` component for vertical navigation. The new component provides a more structured and flexible way to create vertical navigation. For now you can continue to use the `NavigationItem` component, but we recommend migrating to the new `VerticalNavigation` component as the `NavigationItem` component will be deprecated in a future release and removed in the future major release.

  ```tsx
  <VerticalNavigation aria-label="Basic sidebar" appearance="indicator">
    <VerticalNavigationItem active>
      <VerticalNavigationItemContent>
        <VerticalNavigationItemTrigger>
          <VerticalNavigationItemLabel>Item 1</VerticalNavigationItemLabel>
        </VerticalNavigationItemTrigger>
      </VerticalNavigationItemContent>
    </VerticalNavigationItem>
  </VerticalNavigation>
  ```

- f1dc9fc: Added `Collapsible` and related components.

  `Collapsible` enables content to be either collapsed (hidden) or expanded (visible). It has two elements: a trigger and a panel whose visibility is controlled by the button.

  ```tsx
  <Collapsible>
    <CollapsibleTrigger>
      <Button>Click</Button>
    </CollapsibleTrigger>
    <CollapsiblePanel>
      <p>Content</p>
    </CollapsiblePanel>
  </Collapsible>
  ```

### Patch Changes

- 9560539: Fixed foreground color not being applied explicitly to Banner.

## 1.47.5

### Patch Changes

- 846d975: Fixed Pagination active border color.
- 8538730: Removed text selection background color override.
- 8261887: Fixed Tooltip showing when content is null.
- e6445dc: Fixed Stepper using incorrect font styles in steps.
- ff646e2: Fixed Dialog having an unnecessary scrollbar.
- 9a25824: Updated `DialogHeader`'s responsive behaviour to meet WCAG 2.1 Reflow success criterion.
- 64ef723: Updated read-only style for RadioButton and Checkbox to meet color contrast requirements.

## 1.47.4

### Patch Changes

- c58279f: Fixed `Step` description's color being incorrect.
- 239d20c: - Fixed MutilineInput's end adornments scrolling off-screen when a max-height is applied.
  - Fixed MultilineInput's start adornments appearing at the top of the field when its width is reduced.
- fe8da62: Fixed `StatusIndicator` crashing if given invalid `status` prop.

## 1.47.3

### Patch Changes

- 55e7bc5: Replaced deprecated success icons with their improved counterparts in Checkbox, Switch and Stepper. These icons should now look more visibily balanced.
- 3481308: Updated target="blank" Link's hidden accessibility text.
- 851e4cb: Updated Dialog to ensure content always spans the full width.

## 1.47.2

### Patch Changes

- cdce628: Fixed FormField having extra bottom padding when it's used without a label or helper text.
- 454686b: Removed invalid styling from ComboBox.
- f25a82b: Fixed Dialog's scroll indicator flickering at certain screen sizes.
- 6bc8e53: Fixed a bug in the ListBox component where clicking an option would temporarily select the first option before releasing the mouse button.

## 1.47.1

### Patch Changes

- 62975de: Fixed Tooltip not working with OverlayTrigger and MenuTrigger.
- b96166e: Fix option's in a Dropdown not being announced correctly by screenreaders.
- 73ccf6b: Updated Tooltip's max-width to from `230px` to `60ch`.
- 95dd874: - Fixed interacting with a loading button submitting forms.
  - Fixed interacting with a disabled and focusableWhenDisabled button submitting forms.
- c93c943: Fixed Dropdown's CSS referring to invalid variables.
- 104d776: Fixed inconsistent deletion when the pills inside a combobox are clicked before the combobox.
- 621253b: Refactored components and themes to use the new fixed tokens.

## 1.47.0

### Minor Changes

- b99afaa: - Updated Pagination styles to include a border on the selected state.
  - Updated Pagination to use default text styles instead of action text.
  - Fixed hover styles overriding selected styles on Pagination.

### Patch Changes

- edcd33d: Fixed clicking on `FormField` labels' not focusing/interacting with the associated form control.
- a3a0608: Fixed the alignment of the status indicator inside FormField's helper text.
- 0c140c0: Fixed `Checkbox`'s checked color styles applying when `Checkbox` is indeterminate.
- Updated dependencies [dd3e21d]
  - @salt-ds/icons@1.14.0

## 1.46.1

### Patch Changes

- f107d63: Fixed some internal import pointing to package name, preventing component loading in certain setup like module federation. Fixes
  #5118.

## 1.46.0

### Minor Changes

- ec1736e: Added `defaultSelected` prop to `ToggleButton` to control default selected state. Updated `ToggleButton` `appearance` JSDoc to be more clear around selected state.

### Patch Changes

- 8b4cbfb: Fixed Step component not working with Tooltip due to missing `forwardRef`.
- bbdf4a6: Removed `onPillRemove` callback from the ComboBox's type definitions. `onPillRemove` has never been supported nor is it intended to be supported. `onSelectionChange` can be used instead to detect the removed pill.

## 1.45.0

### Minor Changes

- c664e97: - Moved `SteppedTracker` component from labs to core, renamed as `Stepper`.

  - `Stepper` visually communicates a user’s progress through a linear process. It gives the user context about where they are, which steps have they completed, how many steps are left and if any errors or warnings have occurred.

  ```tsx
  import { Stepper, Step } from "@salt-ds/core";

  function Example() {
    return (
      <Stepper orientation="horizontal">
        <Step label="Step 1" stage="completed" />
        <Step label="Step 2" stage="active" />
        <Step label="Step 3" stage="pending" />
      </Stepper>
    );
  }
  ```

- 06232b0: Added `sentiment`, `appearance` and `readOnly` props to `ToggleButton` and `ToggleButtonGroup`.

  ```tsx
  <ToggleButton sentiment="positive" appearance="bordered">
    Home
  </ToggleButton>
  ```

  ```tsx
  <ToggleButtonGroup sentiment="accented" appearance="bordered">
    <ToggleButton> Home</ToggleButton>
  </ToggleButtonGroup>
  ```

  ```tsx
  <ToggleButtonGroup readOnly={true}>
    <ToggleButton> Home</ToggleButton>
  </ToggleButtonGroup>
  ```

  Added support for visually indicating the selected toggle button within a disabled toggle button group.

## 1.44.1

### Patch Changes

- 851b2eb: Fixed Dropdown and ComboBox throws error when moving focus via `keyDownCapture`, for example used as `cellRenderer` in Ag Grid. Closes #5011.

## 1.44.0

### Minor Changes

- 7fe2106: Promote updated `Slider` and `RangeSlider` components to core. The update includes:

  - Improved accessibility and focus behavior.
  - Enhanced API for slider customization, including options like `marks`, `showTicks`, and `showTooltip`.
  - Fixed touch interactions on mobile to allow dragging of the slider thumb without horizontal screen scrolling.
  - Set the default `max` value of the `Slider` and `RangeSlider` as 100 to be consistent with the HTML specification.

  ```tsx
  <Slider
    min={0}
    max={30}
    defaultValue={15}
    marks={[
      { value: 0, label: "Minimum" },
      { value: 30, label: "Maximum" },
    ]}
    showTicks={true}
  />
  ```

  ```tsx
  <RangeSlider
    min={0}
    max={30}
    defaultValue={15}
    marks={[
      { value: 0, label: "0" },
      { value: 10, label: "10" },
      { value: 15, label: "15" },
      { value: 19, label: "19" },
      { value: 30, label: "30" },
    ]}
    showTicks={true}
    minLabel="Very low"
    maxLabel="Very high"
    restrictToMarks={true}
  />
  ```

## 1.43.0

### Minor Changes

- 78eaee3: Promote updated `DialogHeader` component to core. `DialogHeader`'s update follows our standardized header for container components and app regions, and it can be added to provide a structured header for dialog. The header includes a title and actions that follows our Header Block pattern.

  - Fixed default `initialFocus` to close button (if used) as per accessibility guidance.
  - Updated bottom padding of DialogHeader from `--salt-spacing-300` to `--salt-spacing-100`
  - Updated close button position in `DialogHeader` to horizontally align with header icon using the new `actions` prop.
  - Updated overflow border to be above and below `DialogContent` instead of below `DialogHeader` to make scrolling area more evident.
  - Added `description` to `DialogHeader`. the description text is displayed just below the header.

  ```typescript
  <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogHeader
      header="Terms and conditions"
      actions={
        <Button
          aria-label="Close overlay"
          appearance="transparent"
          sentiment="neutral"
        >
          <CloseIcon aria-hidden />
        </Button>
      }
    />
    <DialogContent>
        Only Chase Cards that we determine are eligible can be added to the wallet.
    </DialogContent>
  </Dialog>;
  ```

  Prompted `OverlayHeader` component to core.

  - Fixed default `initialFocus` to close button (if used) as per accessibility guidance.
  - Updated close button position in `OverlayHeader` using the new `actions` prop.
  - Added `description` to `OverlayHeader`. the description text is displayed just below the header.

  ```tsx
  <Overlay {...args}>
    <OverlayTrigger>
      <Button>Show Overlay</Button>
    </OverlayTrigger>
    <OverlayPanel aria-labelledby={id}>
      <OverlayHeader
        id={id}
        header="Title"
        actions={
          <Button
            aria-label="Close overlay"
            appearance="transparent"
            sentiment="neutral"
          >
            <CloseIcon aria-hidden />
          </Button>
        }
      />
      <OverlayPanelContent>Content of Overlay</OverlayPanelContent>
    </OverlayPanel>
  </Overlay>
  ```

### Patch Changes

- 20abfb6: Fixed multiselect Option having nested interactive elements, impacted ComboBox, Dropdown and ListBox.

  Fixes #4737.

- c59472d: fix type error when `BorderLayout` has only one child or its conditionally rendered
- 2bdfbfb: Fixed ComboBox and Dropdown status adornment spacing, to align with rest of form controls.

  Closes #4794

- 0073384: Fixed invalid variant prop crashed Button
- ef8f30a: Fixed ComboBox having 2 popup lists due to browser's default `autoComplete` behaviour on `input`.
  You can still enable it via `inputProps={{autoComplete: "on"}}` if needed.

## 1.42.0

### Minor Changes

- 38da566: Added strong and small font weight support to `Text` when `styleAs="action"`.
  `<strong>` and `<small>` work in `Button` as well.
- aac1500: - Added `variant="ghost"` to Card with translucent background.
  - Added default shadow to all Card, Link Card and Interactable Card variants.
- 803d0c0: Added `underline` prop to `Link`. It controls when the underline text decoration is applied to a link.

  ```
  <Link underline="default">Underline default</Link>
  <Link underline="never">Underline never</Link>
  ```

- e783dd5: Added `lockScroll` prop to FloatingComponent that makes the page unscrollable when the floating component is open.

### Patch Changes

- 32de853: Refactored Pagination to simplify page button styling.
- 7a84d72: Fixed Accordion flashing blue when tapped on mobile devices.
- c30b6a4: Revert layout padding and margin defaults removal to avoid margins and paddings being inherited from parent containers.

## 1.41.0

### Minor Changes

- 90b85d4: Added accent colored Links.

  ```tsx
  <Link href="#" color="accent">
    Link text
  </Link>
  ```

- 9a75603: Added `color` prop to `Avatar`. Using `color` will change Avatar's background to one of the 20 categorical colors or accent.

  ```tsx
  <Avatar color="category-1" />
  ```

- 7510f56: Add `padding` and `margin` to `GridLayout`, `GridItem`, `BorderLayout` and `BorderItem`

  ```tsx
  <GridLayout padding={1} margin={1}>
    <GridItem padding={2} margin={2}>
      Item
    </GridItem>
  </GridLayout>
  ```

### Patch Changes

- 90b85d4: When Link is set to `color="inherit"` its hover, active and focus colors will now also be inherited.
  Fixed status colors being included in Link's `color` type. This was accidentally added when status color support was added to Text. If you need to achieve this behaviour you can use `color="inherit"`.
- fd86394: Fix layout paddings and margins beings set by default
- 56a997c: Fixed FormField incorrectly applying `align-self` when `labelPlacement` is `"left"` or `"right"`.
- 98d3aac: Improved screen-reader support for read-only combo boxes.
- ea5fc00: Improve screen reader support for Avatar.
- ba0f436: Added centered vertical alignment to MenuItem
- Updated dependencies [021e90d]
  - @salt-ds/icons@1.13.2

## 1.40.0

### Minor Changes

- 6a0db8d: Added `loading` prop/functionality to the Button component. This prop will display a spinner to indicate that the action is in progress. This is useful for actions that take some time to process, such as submitting a form or loading data.

  Added `loadingAnnouncement` prop/functionality to the Button component. This prop will announce a message to screen readers. Meant to be used in conjunction with the `loading` prop.

- 1436b36: Add `padding` and `margin` to `FlexLayout`, `FlexItem`, `FlowLayout`, `StackLayout` and `SplitLayout`

  ```tsx
  <FlexLayout padding={1} margin={1}>
    <FlexItem padding={2} margin={2}>
      Item
    </FlexItem>
  </FlexLayout>
  ```

- efb37a0: Add `inputRef` prop to `Checkbox` and `RadioButton`. The `inputRef` can be used to access the hidden `<input>` element.

### Patch Changes

- 3b1c265: Fixed standalone ToggleButton's corner radius not aligning to Button.
- 39bd967: Fixed secondary and tertiary InteractableCards having incorrect disabled styling.

## 1.39.0

### Minor Changes

- 373717d: Added `SkipLink`.

  ```tsx
  <body>
  <header>
    <SkipLink targetId="main">Skip to main content</SkipLink>
    <nav>
      {{...}}
    </nav>
  </header>
  <main>
    <h1 id="main">Main Content</h1>
  </main>
  </body>

  ```

- 225a61b: Added `render` prop to `Link`. The `render` prop enables the substitution of the default anchor tag with an alternate link, such as React Router, facilitating integration with routing libraries.

### Patch Changes

- c5d61e2: Fixed Toast icon alignment.

## 1.38.0

### Minor Changes

- 86d2a28: Added `LockedIcon` and `InProgressIcon` to the default icon map in SemanticIconProvider.

### Patch Changes

- dedbade: Fixed Salt Provider in floating ui adding extra attributes to root when mixing styling options.
- 0a5b68b: Marked CSS files as having side effects. This fixes Webpack tree-shaking CSS files when `sideEffects: true` is not set on style-loader rules.
- cd98ba5: Removed the validation status that was showing on the `Dropdown` when it is disabled. Closes #4548.
- bfea9b3: Updated `AccordionHeader`'s background color to `transparent` to align with Figma. Closes #4544.
- Updated dependencies [0a5b68b]
  - @salt-ds/icons@1.13.1

## 1.37.3

### Patch Changes

- 5cf214c: Fixed input alignment issue in form field when more than one item is in a row and some do not have helper text.
- bae6882: Fixed aria-activedescendant not being removed when Dropdown or ComboBox is closed.

## 1.37.2

### Patch Changes

- ae6e5c9: Updated ToggleButton's styling to align to Button's new styling.
- b395246: Fixed `color="secondary"` not working for the Link component.
- aced985: Replaced Button's deprecated `variant` prop with `sentiment` and `appearance` in:

  - ComboBox
  - DialogCloseButton
  - DrawerCloseButton
  - OverlayPanelCloseButton
  - CompactPaginator
  - Paginator
  - Pagination

- 7432f62: Fixed useResponsiveProp not being inclusive when calculating breakpoints e.g. not recognising `600px` as `sm`.
- 0730eb0: Fixed focus rings not appearing on Checkbox or Radio Button.
- 1a29b4e: Fixed disabled MenuItems triggering onClick.
- 6b1f109: Added padding between the content and scrollbar when `OverlayPanelContent` is scrollable.
- 26bf747: Fixed Tooltip to prioritize its `status` prop over the status inherited from a parent FormField.
- 6a08b82: Fixed circular dependencies in code.
- Updated dependencies [dc5b3b3]
  - @salt-ds/icons@1.13.0

## 1.37.1

### Patch Changes

- 62300f3: Fixed aria-multiselectable being incorrectly applied in the ComboBox and Dropdown.

## 1.37.0

### Minor Changes

- 4ccc245: Updated Card, LinkCard and InteractableCard accent bar color, which now stays the same across states.
- 97215f7: Added SemanticIconProvider to provide a mechanism to swap out built-in component icons to custom icons.

  ```tsx
  <SemanticIconProvider iconMap={iconMap}>
    <App />
  </SemanticIconProvider>
  ```

- 60a8d6a: Pill will now go into an active state when it's a menu trigger and has the menu is open. This aligns Pill with Button.

### Patch Changes

- dc9e1bd: Updated Pill's styling to align to Button's new styling.
- 7eac3b2: Fixed text contrast issues in Menu, Dropdown, ComboBox and ListBox.
- b2af86a: Updated MultilineInput so that it is easier to set a max-height.
- 9edf6c4: Added letter-spacing to `Text` for consistency.
- 65bfefb: Improved list based control's performance when lots of items are displayed.

## 1.36.0

### Minor Changes

- 1098fc1: Added `sentiment` (accented, neutral, positive, negative, caution) and `appearance` (solid, bordered, transparent) props for Button.

  _Note:_ Button's `variant` prop is now deprecated and will be removed in the next major version.

  | `variant`   | `appearance`  | `sentiment` |
  | ----------- | ------------- | ----------- |
  | `cta`       | `solid`       | `accented`  |
  | `primary`   | `solid`       | `neutral`   |
  | `secondary` | `transparent` | `neutral`   |

### Patch Changes

- 7a5215a: Fixed data-\* attributes not allowed on pass through props. Closes #3797.

  - `Checkbox.inputProps`
  - `Input.inputProps`
  - `MultilineInput.textAreaProps`
  - `PillInput.inputProps`
  - `RadioButton.inputProps`
  - `Switch.inputProps`

- dccd349: - Fixed bordered form controls' activation indicator and border combining to 3px instead of 2px in:

  - Dropdown
  - ComboBox
  - Input
  - MultilineInput
  - Fixed form controls' activation indicator changing color when an active field is hovered in:

    - Input
    - MultilineInput

  - Updated the token applied to form controls' activation indicator to use `--salt-size-border-strong` instead of `  --salt-editable-borderWidth-active`.

- 7ed6d4d: Fixed Tag's height being incorrect when box-sizing isn't set
- 3e49154: Updated Checkbox and Radio Button to have more robust styling.
- cee2b63: Fixed text inside Panel having the incorrect color when color-scheme is not set or doesn't change the default text color e.g. in Safari.
- f277c02: Updated controlled uncontrolled warning link
- 92299b6: Fixed the alignment of Checkbox and Radio Button when they don't have a label.
- 61e8502: Fixed Dialog's content being collapsed on Safari.

## 1.35.0

### Minor Changes

- b51bdb5: Added dot badge. A dot badge notifies users of changes in state e.g. new messages, notifications, or updates. Also the position of the badge will be at top right center of the Button/Icon.

  ```tsx
  <Badge>
    <Button aria-label="Notifications">
      <NotificationIcon aria-hidden />
    </Button>
  </Badge>
  ```

### Patch Changes

- 222c47a: Fixed the icon inside Navigation Item having the incorrect color when a parent item is also a link.
- 4a1bd04: Fixed the status adornment position in ComboBox where it would always be vertically centered when the field grows.
- 7acd0ed: Fixed multiselect combobox having incorrect pill styles in theme next.
- 16717fc: Fixed focusable when disabled button's having incorrect styling when in a disabled active state.
- c2972a1: - Fixed Checkbox and RadioButton shifting when selected outside of a flex layout.
  - Fixed Checkbox and RadioButton, sometimes having a gap between the border and the selected icon.
- 065d0ca: Fixed Dialog to have correct `z-index` variable assigned (1300).
- 3ff4448: - Fixed ComboBox calling onBlur when an option in the list is clicked.
  - Fixed Dropdown calling onBlur when an option in the list is clicked.
- 77dc32e: Fixed Accordion having status styling when disabled and status is set.
- 3045c38: - Fixed ComboBox breaking when `inputRef` is used.
  - Fixed ComboBox having an incorrect focus ring color when validation is applied.
  - Fixed ComboBox having incorrect active styling.

## 1.34.0

### Minor Changes

- 64be665: Update FormFieldHelperText to have status colors applied when `validationStatus` is applied to FormField.
- fc66238: Added `tertiary` variant to the `variant` prop for Card, LinkCard, InteractableCard and Panel.

  ```tsx
  <Card variant="tertiary">Example of a Tertiary Card</Card>
  <LinkCard variant="tertiary">Example of a Link Card</LinkCard>
  <InteractableCard variant="tertiary">Example of a Interactable Card</InteractableCard>
  <Panel variant="tertiary">Example of a Tertiary Panel</Panel>
  ```

### Patch Changes

- 4823df6: - Fixed the default NavigationItem being considered a parent.
  - Fixed NavigationItem not calling `onClick`.
- 1a0ca7f: Fixed read-only checked radio buttons having the incorrect icon color.
- 9837998: Fixed Pagination button having an incorrect color on hover when theme next is enabled.
- 3913dbb: Fixed list scroll when there is only one item in `ComboBox` and `Dropdown`.
- 5b735d9: Fixed ComboBox having a button when it has nothing to show.
- 31c3702: Fixed ListBox not scrolling to the active item in some circumstances
- 85997dc: Updated AccordionPanel to have less padding.
- e9c1287: Update gap to `--salt-spacing-75` for top aligned labels in `FormField`.
- 0eb21ae: Fixed `Accordion` becoming inaccessible when an id is passed to `AccordionPanel` or `AccordionHeader`.

## 1.33.0

### Minor Changes

- 533b590: - Updated `Listbox`, `Menu`, `ComboBox` and `Dropdown` to use `--salt-palette-corner` when their corners are rounded.
  - Updated `Menu`, `Dropdown` and `ComboBox` to have a 1px visual offset on floating panels.
- 34e8c9c: Added `render` prop to `NavigationItem`. The `render` prop enables the substitution of the default anchor tag with an alternate link, such as React Router, facilitating integration with routing libraries.

### Patch Changes

- bfe0f84: Cleaned up TypeScript types in multiple components.
- 0927a2d: Fixed the `initialFocus` prop not working on Dialog.
- b6070e7: Added JSDoc description to `SaltProviderNext` props.

## 1.32.0

### Minor Changes

- da92421: Added `getRefFromChildren`. This allows reading ref from a child component.
- 8b43adf: Updated `LinearProgress` to display a moving line to represent an unspecified wait time, when `value` is `undefined`.

  `<LinearProgress />`

  _Note_: `value` and `bufferValue` are no longer default to `0`. Previously above code would render a 0% progress bar, which was not a good reflection of intent. You can still achieve it by passing in `value={0}`.

- ce319ee: Added support for multiple themes to be passed to `SaltProvider`, e.g.,

  ```
  <SaltProvider theme="theme-1 theme-2">
  ```

- 9abf267: Marked `SaltProviderNext` being stable.

  If you're using existing type or variable with `UNSTABLE_` prefix, they are now deprecated but will still work.

### Patch Changes

- da92421: Fix warning logged when access a child ref on React 19.
- 7fa6e22: Fixed `Tooltip` not having correct height.

## 1.31.0

### Minor Changes

- 1d4d209: Added `bordered` prop to Dropdown. When set, a full border will be applied.

  ```tsx
  <Dropdown bordered />
  ```

  Dropdown is updated to be an inline element, aligning with other form controls like Input.

- ad6f7b4: - Added `indicatorSide` to `accordion` to allow right alignment.
  - Removed arrow animation in accordion.
  - Changed direction of accordion's arrow to be consistent with salt's expandable components.
    - Changed direction when `expanded=false` from right to down.
    - Changed direction when `expanded=true` from down to up.
- b199888: Added `bordered` prop for `ComboBox`. When set, a full border will be applied.

  ```tsx
  <ComboBox bordered>
    <Option value="Red" />
    <Option value="Blue" />
  </ComboBox>
  ```

  Added corner support for theme next.

### Patch Changes

- b199888: Updated `ComboBox` to show validation status when it's in a read-only state.
- 1d4d209: Updated outline color & background when in focus/active state for validation status `Dropdown` to match the color of the status.

  Updated border color when in hover state for validation status `Dropdown` to match the color of the status.

  Added corner support for theme next for `Dropdown`.

  Updates focus styling for `Dropdown`. Focus ring is shown on focus instead of focus-visible.

- 59da3f3: Fixed invalid HTML structure in AccordionHeader.
- 904ffa1: Fixed file drop zone not allowing the same file to be selected via `onChange` of `FileDropZoneTrigger`.
  Updated first argument event type of `onChange` to `ChangeEvent`, to better align with underlying event.

  Closes #3591.

- db527bc: Fixed Menu showing behind Drawer (#3636).

## 1.30.0

### Minor Changes

- e35a976: Added `Tag` component to core. Tags are non-interactive visual adornments that represent metadata or keywords associated with content, drawing the user's attention to categories without requiring interaction.

  ```typescript
    <Tag>Tag</Tag>
    <Tag bordered>Tag</Tag>
    <Tag variant="secondary">Tag</Tag>
    <Tag category={2}>Tag</Tag>
  ```

- f89189d: Added a new `actionFont` prop to `UNSTABLE_SaltProviderNext` with `"Open Sans"` or `"Amplitude"` option. To try it out, use

  ```
  <UNSTABLE_SaltProviderNext actionFont="Amplitude">
  ```

  Refer to [documentation](https://storybook.saltdesignsystem.com/?path=/docs/experimental-theme-next--docs) for more information.

- 0715454: Added `ListBox` component to core. `ListBox` allows the user to select an item from an array of options. Selected items are visually distinct from nonselected items. To ensure efficient space usage, long lists of items are in a scrolling pane that can provide access to options not immediately visible to the user.

  ```tsx
  <ListBox>
    <Option value="red" />
    <Option value="orange" />
    <Option value="yellow" />
    <Option value="green" />
    <Option value="blue" />
    <Option value="indigo" />
    <Option value="violet" />
  </ListBox>
  ```

- 6cde7ea: Added `Divider`.

  ```tsx
  <Divider />
  <Divider variant={variant} orientation={orientation} />
  ```

### Patch Changes

- 4697c25: Fixed content alignment of Option, OptionGroup, MenuItem and MenuGroup.
- 0486cbc: Added line-height, letter-spacing and font-family to Dropdown, MenuItem, Option and OptionGroup.
- f125982: Fixed Combo Box not picking `defaultValue` when `defaultSelected` is not set. Closes #3579.
- 55e7ced: Fixed combo box can be focused when disabled. Fixes #3369

## 1.29.0

### Minor Changes

- d0b6912: Added `Display4` text.

  ```
  <Display4>text</Display>
  <Text styleAs="display4">text</Text>
  ```

  It will be using different size when used in `SaltProvider` and `UNSTABLE_SaltProviderNext`.

- c36e8a4: Added `icon` prop to Toast to allow for a custom icon

  ```tsx
  <Toast icon={<InfoIcon />} status={"info"}>
    <ToastContent>
      <Text>
        <strong>Info with Custom Icon</strong>
      </Text>
      <div>Filters have been cleared</div>
    </ToastContent>
  </Toast>
  ```

- a0fff18: - Updated Input readonly state so that status adornment will be shown when `validationStatus` is set.

  - Added `bordered` prop for Input. When set, a full border will be applied.

  ```tsx
  <Input bordered />
  ```

  - Updated MultilineInput readonly state so that status adornment will be shown and background color to match status color when `validationStatus` is set.
  - Added rounded corner support for MultilineInput, when used in theme next.

### Patch Changes

- 72debf5: Fixed empty Switch label span being rendered. Closes #3505.
- 3b854ed: Fixed SegmentedButtonGroup incorrectly rounding when theme next is used and `corner="rounded"`.

## 1.28.1

### Patch Changes

- f8de151c: Fixed the chevron alignment for multi-line accordions.
- a5556028: Fixed Text components not applying `className` correctly, including `Code`, `Display1`, `Display2`, `Display3`, `TextAction`, `TextNotation`.

## 1.28.0

### Minor Changes

- 25e38e48: Added status color support to Text.

  ```tsx
      <Text color="info">This is error color of Text</Text>
      <Text color="error">This is error color of Text</Text>
      <Text color="warning">This is warning color of Text</Text>
      <Text color="success">This is success color of Text</Text>
  ```

  - Checkbox will now have the correct border color on focus when it is in an error or warning state.
  - Checkbox now uses `--salt-status-error-foreground-decorative` and `--salt-status-warning-foreground-decorative` instead of `--salt-status-error-foreground` and `--salt-status-warning-foreground`.
  - RadioButton will now have the correct border color on focus when it is in an error or warning state.
  - RadioButton now uses `--salt-status-error-foreground-decorative` and `--salt-status-warning-foreground-decorative` instead of `--salt-status-error-foreground` and `--salt-status-warning-foreground`.
  - StatusAdornment now uses `--salt-status-error-foreground-decorative`, `--salt-status-warning-foreground-decorative` and `--salt-status-success-foreground-decorative` instead of `--salt-status-error-foreground`, `--salt-status-warning-foreground` and `--salt-status-success-foreground`.
  - StatusIndicator now uses `--salt-status-info-foreground-decorative`, `--salt-status-error-foreground-decorative`, `--salt-status-warning-foreground-decorative` and `--salt-status-success-foreground-decorative` instead of `--salt-status-info-foreground`, `--salt-status-error-foreground`, `--salt-status-warning-foreground`, `--salt-status-success-foreground`.

- 5ef28178: Added a new `accent` prop to `UNSTABLE_SaltProviderNext` with `"blue"` or `"teal"` option. To try it out, use

  ```
  <UNSTABLE_SaltProviderNext accent="teal">
  ```

  Refer to [documentation](https://storybook.saltdesignsystem.com/?path=/docs/experimental-theme-next--docs) for more information.

- e1d4aab8: Added a new `headingFont` prop to `UNSTABLE_SaltProviderNext` with `"Open Sans"` or `"Amplitude"` option. To try it out, use

  ```
  <UNSTABLE_SaltProviderNext headingFont="Amplitude">
  ```

  Refer to [documentation](https://storybook.saltdesignsystem.com/?path=/docs/experimental-theme-next--docs) for more information.

### Patch Changes

- 33ffe0ef: Remove padding bottom and padding right from `DialogContent`
- 88711e3b: Fixed `onBlur` and `onFocus` not working with FormField.
- 1cfefb63: Added flex 1 to `DialogContent` so the dialog actions stick to the bottom
- d5b968fd: Fixed dialog border styling was not set correctly
- b266a075: Made `status` prop optional in Toast, allowing for Toast to have no status.
  The default for the `status` prop changed from `"info"` to `undefined`. Toasts intended to have "info" status must refactor as beflow.

  **Note:** This change is a bug fix but a breaking change for Toasts that were intended to have "info" status, but did not explicitly set the `status` prop.

  Before:

  ```tsx
  <Toast>
    <ToastContent>
      A new version of this file is available with 37 updates.
    </ToastContent>
  </Toast>
  ```

  After:

  ```tsx
  <Toast status="info">
    <ToastContent>
      A new version of this file is available with 37 updates.
    </ToastContent>
  </Toast>
  ```

## 1.27.1

### Patch Changes

- 067bc00f: Make `SegmentedButtonGroup` CSS selectors apply divider styles only to `.saltButton`, preventing dividers appearing when using floating-ui components like `Menu`.
- 5ff98b54: Fixed ComboBox logging event errors in React 16.
- 88961433: Changed RadioButton's display to `inline-flex` so the hit area only covers the label.
- d972d206: Fixed `Tooltip` not displaying when the `content` prop value is falsy e.g. 0
- 88961433: Changed Checkbox's display to `inline-flex` so the hit area only covers the label.

## 1.27.0

### Minor Changes

- 542b6228: Added `Menu`, `MenuItem`, `MenuTrigger`, `MenuPanel` and `MenuGroup`.

  ```tsx
  <Menu>
    <MenuTrigger>
      <Button variant="secondary" aria-label="Open Menu">
        <MicroMenuIcon aria-hidden />
      </Button>
    </MenuTrigger>
    <MenuPanel>
      <MenuItem>Copy</MenuItem>
      <MenuItem>Paste</MenuItem>
      <MenuItem>Export</MenuItem>
      <MenuItem>Settings</MenuItem>
    </MenuPanel>
  </Menu>
  ```

### Patch Changes

- 3f9febe3: Fix pills not being removed when they are not in the displayed list in a combo box.
- 04b5e51b: Fixed Tooltip not being fully disabled when `disabled=true`.

## 1.26.0

### Minor Changes

- d885e02d: Added `useBreakpoint` which returns on object containing matchedBreakpoints and `breakpoint`.

  - `matchedBreakpoints` - is an array of all matched breakpoints e.g. when the viewport matches the M breakpoint this array contains M, SM and XS.
  - `breakpoint` - is the current matched breakpoint.

- d885e02d: Added support for passing a string gap values to FlexLayout and GridLayout.

  ```tsx
  <FlexLayout gap="spacing-100" />
  <GridLayout gap="spacing-100" rowGap="spacing-100" columnGap="spacing-100" />
  ```

  Added support for passing a string column and row template to GridLayout.

  ```tsx
  <GridLayout columns="1fr 1fr 2fr" rows="1fr 2fr" />
  ```

### Patch Changes

- 51e164e3: Fixed Combo box and Dropdown options not growing in height with their content.
- f2f88a0d: Fixed Switch's alignment when it's used with a left/right aligned FormFieldLabel.
- 8ebd9138: Fixed deprecated `--salt-size-accent` references to `--salt-size-bar`. Fixed deprecated `--salt-size-unit` references to `--salt-spacing-100`.

## 1.25.0

### Minor Changes

- 884ce037: Promoted `ParentChildLayout` from labs to core.

  ```tsx
  const parent = <div>Parent</div>;

  const child = <di>Child</div>;

  export const Default = (): ReactElement => (
    <ParentChildLayout parent={parent} child={child} />
  );
  ```

### Patch Changes

- afe3d590: Updated Button to use active styles, when a menu or overlay is open.
- bb3b682f: Fixed ComboBox's nested button going into an active state when ComboBox is open.

## 1.24.0

### Minor Changes

- ae971d21: Add `Overlay`, `OverlayTrigger`, `OverlayPanel`, `OverlayPanelCloseButton`, and `OverlayPanelContent` to core.

  ```tsx
  export const DefaultOverlay = (): ReactElement => {
    return (
      <Overlay>
        <OverlayTrigger>
          <Button>Show Overlay</Button>
        </OverlayTrigger>
        <OverlayPanel>
          <OverlayPanelContent>Content of Overlay</OverlayPanelContent>
        </OverlayPanel>
      </Overlay>
    );
  };
  ```

### Patch Changes

- 6a9f8a9f: Fixed LinearProgress rendering unwanted 0 in DOM.
- 27536263: - Fixed uncontrolled `CheckboxGroup` throwing an uncontrolled to controlled error.
  - Fixed uncontrolled `RadioButtonGroup` throwing an uncontrolled to controlled error.
- 2b44227a: Updated `InteractableCard` to prevent hover effects from being applied while in a disabled state.
- 2bbdb790: Made `status` prop optional in Tooltip, allowing for Tooltip to have no status.
  The default for the `status` prop changed from `"info"` to `undefined`. Tooltips intended to have "info" status must refactor as below.

  **Note:** This change is a bug fix but a breaking change for Tooltips that were intended to have "info" status, but did not explicitly set the `status` prop.

  Before:

  ```tsx
  <Tooltip>Information</Tooltip>
  ```

  After:

  ```tsx
  <Tooltip status="info">Information</Tooltip>
  ```

- ca48936b: Fixed the gap between Tooltip's label and status icon not being affected by density.
- d3a7a753: Updated InteractableCard and LinkCard to support the new corner palette
- 0fe48b4f: Added `type="button"` to button elements to prevent some components submitting forms.

## 1.23.0

### Minor Changes

- ada5af31: Updates to `InteractableCard`:

  - Added `accent` prop for border positioning, deprecating `accentPlacement`.
  - Added `selected` prop for selected styling.
  - Added `value` prop for selectable use cases.

- ada5af31: Added `InteractableCardGroup` component to support selectable cards in a group. It allows users to select one or multiple values from a set of interactable cards.

  ```tsx
  <InteractableCardGroup multiSelect>
    <InteractableCard value="one">One</InteractableCard>
    <InteractableCard value="two">Two</InteractableCard>
    <InteractableCard value="three">Three</InteractableCard>
  </InteractableCardGroup>
  ```

- 96c2ca62: Added `SegmentedButtonGroup` to core.
  `SegmentedButtonGroup` shows a list of actionable buttons, flush with separators between them.

  ```tsx
  return (
    <SegmentedButtonGroup>
      <Button variant={variant}>Button</Button>
      <Button variant={variant}>Button</Button>
      <Button variant={variant}>Button</Button>
    </SegmentedButtonGroup>
  );
  ```

### Patch Changes

- 3e4e819c: `Card`, `LinkCard` and `InteractableCard` updated to only apply hover effects on non-touch devices.
- f6202615: Visual updates to Navigation item's active indicator due to `--salt-size-indicator` being updated.
- 8ffdfae1: Fixed Dialog children being unmounted twice unexpectedly when closing
- a726afcf: Improved the accessibility of Switch by applying `role="switch"`.

  **Note:** This might affect tests where you are targeting Switch by its role. For example, using React Testing Library-based selectors, tests will have to be updated like the following:

  ```diff
  - getByRole("checkbox")
  + getByRole("switch")
  ```

## 1.22.0

### Minor Changes

- 04743a73: `Text` has a new variant: `Code`. See [Text component](/salt/components/text) for more information.

  ```tsx
  <>
    <Code>Code text</Code>
    <Text as="code">Text styled as code</Text>
    <Text styleAs="code">Text styled as code</Text>
  </>
  ```

### Patch Changes

- 871585ac: Fixed `DialogHeader` not forwarding refs.
- 1b3e393a: Fixed Drawer children being unmounted twice unexpectedly when closing

## 1.21.0

### Minor Changes

- 53a7f22c: Added `Dropdown`, `Option`, `OptionGroup` and `ComboBox`.

  **Note:** These were `DropdownNext` and `ComboBoxNext` in lab.

  ```tsx
  <Dropdown aria-label="Colors">
    <OptionGroup label="Primary">
      <Option value="Red" />
      <Option value="Blue" />
    </OptionGroup>
    <OptionGroup label="Other">
      <Option value="Pink" />
    </OptionGroup>
  </Dropdown>
  ```

  ```tsx
  <ComboBox aria-label="Colors">
    <OptionGroup label="Primary">
      <Option value="Red" />
      <Option value="Blue" />
    </OptionGroup>
    <OptionGroup label="Other">
      <Option value="Pink" />
    </OptionGroup>
  </ComboBox>
  ```

- 9960fe8a: Added `bufferValue` to linear and circular progress.
  Updated linear and circular progress track token to use `--salt-size-bar` in order to improve density scale.

### Patch Changes

- d1e4f78a: Added export for DialogHeaderProps

  ```ts
  import { DialogHeaderProps } from "@salt-ds/core";
  ```

- 53a7f22c: Fix ComboBox and Dropdown's list appearing below other elements.

## 1.20.0

### Minor Changes

- ff69de19: Add `Dialog`, `DialogHeader`, `DialogContent`, `DialogActions`, and `DialogCloseButton` to core

  ```tsx
  export const Dialog = (): ReactElement => {
    const [open, setOpen] = useState(false);
    const id = useId();

    const handleRequestOpen = () => {
      setOpen(true);
    };

    const onOpenChange = (value: boolean) => {
      setOpen(value);
    };

    const handleClose = () => {
      setOpen(false);
    };

    return (
      <>
        <Button data-testid="dialog-button" onClick={handleRequestOpen}>
          Open default dialog
        </Button>
        <Dialog open={open} onOpenChange={onOpenChange} id={id}>
          <DialogHeader header="Terms and conditions" />
          <DialogContent>Dialog Content</DialogContent>
          <DialogActions>
            <Button onClick={handleClose}>Cancel</Button>
            <Button variant="cta" onClick={handleClose}>
              Accept
            </Button>
          </DialogActions>
          <DialogCloseButton onClick={handleClose} />
        </Dialog>
      </>
    );
  };
  ```

### Patch Changes

- 6c414eae: Allowed Tooltip to flip to any axis when space is limited. Previously, it was limited to flipping horizontally.
- 2d3fb09e: Add `box-sizing: border-box` to:

  - Multiline input
  - Navigation item
  - Panel

## 1.19.0

### Minor Changes

- f27ecfa7: Added `UNSTABLE_SaltProviderNext` for early adopters to test incoming theme next features. Refer to [documentation](https://storybook.saltdesignsystem.com/?path=/docs/experimental-theme-next--docs) for more information.
  Implemented corner radius for relevant components when used with theme next.
- cbe6c522: Added `LinkCard` to core.

  Use a Link card when the entire card should be clickable and navigate the user.

  ```tsx
  <LinkCard href="https://www.saltdesignsystem.com" target="_blank" />
  ```

- 8610999f: Add `Drawer` and `DrawerCloseButton` to core
  Drawer is an expandable panel that displays content and controls over the application content. It provides temporary access to additional or related content without navigating away from the current screen.

  ```tsx
  export const Default = (): ReactElement => {
    const [openPrimary, setOpenPrimary] = useState(false);

    return (
      <>
        <Button onClick={() => setOpenPrimary(true)}>
          Open Primary Drawer
        </Button>
        <Drawer
          open={openPrimary}
          onOpenChange={(newOpen) => setOpenPrimary(newOpen)}
          style={{ width: 200 }}
        >
          Drawer Content
          <DrawerCloseButton onClick={() => setOpenPrimary(false)} />
        </Drawer>
      </>
    );
  };
  ```

### Patch Changes

- 76351938: Fixed the external icon shown in Links with `target="_blank"` sometimes being misaligned.

## 1.18.1

### Patch Changes

- 9d23fdce: Added `box-sizing: border-box` to:

  - `Badge`
  - `Card`
  - `Checkbox`
  - `FileDropZone`
  - `FlexLayout`
  - `Input`
  - `CircularProgress`
  - `LinearProgress`
  - `RadioButton`
  - `Switch`

## 1.18.0

### Minor Changes

- fb4a0ce7: Updates default padding for Card to `--salt-spacing-200`.

  Added `accent` and `hoverable` props to Card.

  `accent` prop enables positioning of an optional accent.
  `hoverable` prop enables hover styling.

  ```tsx
  <Card accent="top" hoverable>
    {children}
  </Card>
  ```

### Patch Changes

- 55749302: Fixed multiline input not collapsing when the input value resets.
- 511a921e: Fix false positive error when a Salt Provider tries to stop multiple providers being root providers in different windows
- 92d5ebac: Removed auto scrolIntoView from Toast which caused issues for some users.

  If this is a feature you need, pass a ref to Toast like below

  ```
    const toastRef = useRef<HTMLDivElement>();

    useLayoutEffect(() => {
      toastRef.current?.scrollIntoView();
    }, []);

    return (
      <Toast ref={toastRef}>
      // ...
    )
  ```

- b769f3e9: Added CSS API variable `--saltFormField-label-width`, replacing deprecated `--formField-label-width`

  Usage should be changed:

  ```diff
  - style={{ "--formField-label-width": "100px" } as CSSProperties}
  + style={{ "--saltFormField-label-width": "100px" } as CSSProperties}
  ```

## 1.17.0

### Minor Changes

- 0e031a5c: A progress indicator gives the user an understanding of how long a system
  operation will take. You should use it when the operation will take more
  than a second to complete. Two components are available to accommodate
  different layout constraints: `CircularProgress` and `LinearProgress`.

  ```tsx
      <LinearProgress aria-label="Download" value={50}/>
      <CircularProgress aria-label="Download" value={50} />
  ```

- f266b3c5: Added resizing support to `MutilineInput`. `MultilineInput`s will now resize when typing and can be resized manually.

## 1.16.1

### Patch Changes

- 181afaf3: - Updated indeterminate `Checkbox` and `RadioButton` to use the native indeterminate attribute. This ensures screen readers correctly announce the control.
  - Fixed `Checkbox` as `RadioButtonGroup` not being announced as read-only by setting `aria-readonly`.
  - Updated external `Link`'s accessible text to remove the redundant text ("Link").
  - Fixed `Switch`'s thumb being announced when the switch receives focus.
  - Changed standalone `ToggleButton`'s role from checkbox to button and updated the necessary aria attributes.
  - Fixed `Tooltip` being announced as clickable and focusable.

## 1.16.0

### Minor Changes

- 8f0012b7: Added `FileDropZone`, `FileDropZoneIcon` and `FileDropZoneTrigger` to core.

  `FileDropZone` provides a target area for users to drag and drop files, such as documents or images, and automatically uploads them to the web application.

  ```tsx
  <FileDropZone>
    <FileDropZoneIcon />
    <strong>Drop files here or</strong>
    <FileDropZoneTrigger />
  </FileDropZone>
  ```

### Patch Changes

- 455c31dd: Fixed disabled Accordions not showing a disabled cursor.
- 10ea2ca2: Fixed Card and Panel setting text properties by mistake, impacting content within inheriting wrong values.
- cfeeb51d: Fixed Tooltips showing without any content.

## 1.15.0

### Minor Changes

- b2dd61d7: Added Pagination

  Pagination helps users navigate easily between content separated into multiple pages.

  ```tsx
  <Pagination count={5}>
    <Paginator />
  </Pagination>
  ```

- 69549229: Added `Scrim`.

  `Scrim` is a temporary, semi-transparent layer that makes underlying content less prominent.

  ```tsx
  <Scrim open={open} />
  ```

- 907397e2: Added NavigationItem

  NavigationItem allows users to navigate between distinct applications and website pages.

  ```tsx
  <NavigationItem href="#">Label</NavigationItem>
  ```

- 340ff478: Updated `useToggleButtonGroup` to return the orientation of the group.

## 1.14.0

### Minor Changes

- 91d22148: Added `Pill` to Core

  `PillNext` is a small visual element that can contain descriptive text and an icon. You can use pills to label, tag or categorize content. With pills, users can trigger actions, make selections or filter results.

  ```tsx
  <Pill onClick={handleClick}>Clickable Pill</Pill>
  ```

### Patch Changes

- 5f449172: Fixed incorrect aria attributes on `RadioButtonGroup` and `CheckboxGroup`, which caused Screen Readers to incorrectly report the group's label as the radio button or checkbox's accessible name.
- d9ce0737: Replaced incorrect usage of nullish operators.
- 32dbea7e: Update `ToggleButton` props to use `ComponentPropsWithoutRef`.
- 48f6c20c: Fixed Tooltip not honoring `disabled` prop when used in Form Field

## 1.13.4

### Patch Changes

- 70fad5a1: Updated @floating-ui/react to 0.26.5.
- c49c246e: Removed redundant Icon color overrides.
- b4d72c16: Fixed FloatingComponent types
- dbe8571b: Fixed Input placeholder color.

## 1.13.3

### Patch Changes

- f7fcbd11: Fixed issue where components are not injecting their styles.
- bb250947: Fixed `Badge` appearing over `Dialogs` due to an incorrect z-index.

## 1.13.2

### Patch Changes

- 2ca80cb7: Fixed Input and Multiline Input button adornments being clipped if they contain text.
  Fixed nested buttons being affected by overrides applied to Input and Multiline Input button adornments.
  Fixed Multiline Input button adornments being an incorrect size.
- d6e2e2c1: Fixed nested Salt Providers not inheriting a parent provider's `enableStyleInjection` value.

## 1.13.1

### Patch Changes

- 7f58c773: Fixed Tooltip breaking when used inside a Form Field with an invalid value passed to the `validationStatus` prop.

## 1.13.0

### Minor Changes

- c85334b5: `Text` component has two new variants: `TextAction` and `TextNotation`. See [Text component](/salt/components/text) for more information.

  ```tsx
  <Text styleAs="notation" as="span">Lorem ipsum</Text>
  <Text styleAs="action" as="span">Lorem ipsum</Text>
  ```

  ```tsx
  <TextNotation>Lorem ipsum</TextNotation>
  <TextAction>Lorem ipsum</TextAction>
  ```

## 1.12.0

### Minor Changes

- 966c362f: Supports turning off style injection via `SaltProvider`.

  ```tsx
  <SaltProvider enableStyleInjection={false} >
  ```

Expose a CSS file that allows Salt to be used without runtime CSS injection.

```tsx
import "@salt-ds/core/css/salt-core.css";
```

- feb80146: **_Theming and CSS updates_** with visual changes to Salt components:

  1. Minor changes in `Button` component width as font weight gets updated. Font weight for two button variants,`CTA` and `Primary` changed from bold to semi-bold. Expect components containing Salt `Button` to have similar change.

  ```diff
  - --salt-actionable-cta-fontWeight
  - --salt-actionable-primary-fontWeight
  - --salt-actionable-secondary-fontWeight
  + --salt-text-action-fontWeight
  ```

  ![Button before and after](/packages/core/images/buttons-old-and-new.png)

  2. Disabled `InteractableCard` component has default border color updated from blue to grey.

  ```diff
  - --salt-accent-borderColor-disabled
  + --salt-container-primary-borderColor-disabled
  ```

  ![Interactable Card before and after](/packages/core/images/card-old-and-new.png)

  3. `Avatar` component line height in HD updated from `11px` to `10px`.

  4. Small `Spinner` component size in HD updated from `12px` to `10px`.

  **_Theming and CSS updates_** with no visual change to Salt components, useful for teams overriding theme locally:

  - `Avatar` component CSS token name updated

  ```diff
  - --salt-icon-size-base
  + --salt-size-icon
  ```

- 01fa27ad: Added Badge.

  Badge is a numeric or alpha character annotation that represents a number of items. It appears either on the top-right of an element, or inline.

  ```
    <Badge value={9}>
      <Button>
        <NotificationSolidIcon />
      </Button>
    </Badge>
  ```

- c6f5feeb: Added a secondary variant to `Card` and `InteractableCard` via their `variant` prop.

  ```tsx
  <Card variant="secondary" />
  <InteractableCard variant="secondary" />
  ```

### Patch Changes

- 9dbe7f4c: Fixed component text properties (`font-weight`, `font-family`, `font-size`, `line-height`) incorrectly inheriting external global styles, which should follow the text characteristic from the Salt theme.

  - Avatar
  - Badge
  - Banner
  - Card
  - Form Field
  - Panel
  - Switch
  - Text
  - Toast
  - Tooltip

- bb41157b: Fixed alignment for Checkbox and Radio Button. They are now correctly aligned to their labels.
  Fixed alignment for Checkbox Group and Radio Button Group when in a Form Field with label left. The Form Field label is now inline with the groups.

## 1.11.1

### Patch Changes

- 1ae74f49: Fix Tooltip status icon alignment

## 1.11.0

### Minor Changes

- 90fa68a1: Added Switch.

  Switch is a binary control used to toggle between two different states. When interacted with, the thumb of the switch travels along the track to indicate state. Switch is used to control settings, preferences, or actions within an application or system.

  ```tsx
  const [checked, setChecked] = useState(false);

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    setChecked(event.target.checked);
    onChange?.(event);
  };

  return <Switch checked={checked} onChange={handleChange} />;
  ```

- 90abd261: Added `medium` size as an alias for `default` to Spinner component to make it more consistent with other components. `default` will be deprecated and removed in the future.

### Patch Changes

- 4f95aa96: Fixed the Viewport Provider not setting initial viewport measurements.
- e7cdafa4: Fixed Radio Button and Checkbox incorrectly inheriting text styles.

## 1.10.0

### Minor Changes

- 319140a6: Add `small` size to Spinner

### Patch Changes

- 7b8a169a: Added flex-grow to splitLayout so it takes 100% of the container's direction
- 7d846f2f: fix gap multiplier for StackLayout and FlexLayout touch

## 1.9.1

### Patch Changes

- 45eaeeb5: Fix `useId` not found error bundled by Webpack

## 1.9.0

### Minor Changes

- d972ead6: ## Added desktop support for Tooltips

  Advanced Desktop support can now be achieved for floating components such as `<Tooltip>`, `<Dropdown>` and `<Combobox>` by passing a [Floating UI Platform](https://floating-ui.com/docs/platform) via a new `<FloatingPlatformProvider>` component.

  This enables advanced use-cases e.g. on multi-window desktop applications for example where you may want to render a `Tooltip` in an external window, and position it relative to a global coordinate space such as a user's desktop.

  To support this use-case you can also pass a component to be used as the root for floating components such as `<Tooltip>`, overriding the default. This is done using the `<FloatingComponentProvider>`. The component used as the FloatingComponent will receive the Floating UI props used for positioning, as well as `open`, so you can hook into the Tooltip
  s lifecycle e.g. to activate external windows.

### Patch Changes

- 49614c3a: Remove Button's min-height
- d8470fee: Fixes extra padding below a control in Form Field when no helper text provided

## 1.8.2

### Patch Changes

- dfdf4c26: Checkbox and RadioButton readonly states made focusable by default
- 6c2d10d7: Added new internal --statusIndicator-Color css variable for StatusIndicator. Additionally StatusIndicator will now set `color` as well as the `saltIcon-color` css variable
- c7ce7642: Remove extra styling from `Card` and `InteractableCard`. This should make them more generic and easier to use.
- 2b34c155: Fixed bug in GridLayout where `columnGap` and `rowGap` couldn't be set to zero
- 402e13f7: Browser compatibility CSS changes.

  Added missing prefix to `appearance` and revert `padding-inline`, `padding-block` and `margin-block` to improve browser compatibility with Chrome 79

## 1.8.1

### Patch Changes

- fa77a894: Input and MultilineInput readonly states made focusable by default
- 83c537a5: Fix svg centering when used as icon in `Checkbox` and `RadioButton`.

## 1.8.0

### Minor Changes

- b2ca1f11: Add MultilineInput.

  Multiline Input provides an editable text area in which users can enter multiple lines of text and numeric values.

  ```tsx
  <MultilineInput defaultValue="Value" />
  ```

### Patch Changes

- ce0c73b7: Remove selected hover styles from Checkbox and Radio Button.
- 90e4604b: Add scrollIntoView on Toast mount
- 73bb60df: Add margin bottom on Toast
- a1c95484: Fixed spacing between status icon and helper text in Form Field
- e070e76d: Fix alignment of label in Form Field when positioned left or right
- a6f83794: Fix Radio Button read-only icon
- 1f10586c: Fixed spacing between necessity asterisk and label in Form Field
- 8f99ee39: Updated font-weight of strong Label to use --salt-text-label-fontWeight-strong
- 6fcf20a3: Fixed control size in Radio Button to match the shown icon size.
- ecb9893c: Fixed interactable card styles clashing with card styles in the production build
- 4c5fe903: Updated the Accordion styling.

  - Added `status` to the `Accordion` component.
  - Removed the hover styling from the `Accordion` component.
  - Moved the border from the bottom of the accordion to the top.
  - Added a fade animation to the accordion contents.
  - Updated the arrow rotation animation.

## 1.8.0-rc.5

### Minor Changes

- 6c86e078: Add Toast and ToastContent.

  Displays a small pop-up notification that’s usually short-lived and shown in response to a user action or system event unrelated to the user’s current focus.

  ```tsx
  <Toast>
    <ToastContent>Toast content</ToastContent>
    <Button variant="secondary">
      <CloseIcon />
    </Button>
  </Toast>
  ```

### Patch Changes

- 6099c82a: Removed "user-select:none" from Button
- 087496e3: Fixed placeholder styling in Input
  Fixed activation indicator width on readonly variant in Input when active
  Fixed spacing between multiple adornment buttons
  Fixed adornment button height and width
- b5e70f08: Fixed Checkbox Group crashing when a Checkbox was toggled in React 16
- 58a6de9a: The `pronounced` prop has been replaced with the `intent` prop.

  ```diff
  - <FormLabel pronounced />
  + <FormLabel intent="sentence" />
  ```

- abfc4364: Corrected the minimum supported version of React. It has been updated to 16.14.0 due to the support for the new [JSX transform](https://legacy.reactjs.org/blog/2020/09/22/introducing-the-new-jsx-transform.html)

## 1.8.0-rc.4

### Minor Changes

- 00f04b17: Add ToggleButton and ToggleButtonGroup.

  The Toggle Button Group allows users to make a mutually exclusive selection from a set of related commands—with only one option selected at a time.
  This Toggle Button allows users to enable or disable a single command.

  ```tsx
  <ToggleButtonGroup>
    <ToggleButton value="all">
      <AppSwitcherIcon aria-hidden />
      All
    </ToggleButton>
    <ToggleButton value="active">
      <VisibleIcon aria-hidden />
      Active
    </ToggleButton>
    <ToggleButton disabled value="search">
      <FolderClosedIcon aria-hidden />
      Archived
    </ToggleButton>
  </ToggleButtonGroup>
  ```

- 58cf03cf: Add AccordionGroup, AccordionPanel, Accordion, AccordionHeader.

  A pane containing summary content, which can then be expanded or collapsed to allow the user to show or hide content.

  ```tsx
  <AccordionGroup>
    <Accordion
      expanded={expanded === "accordion-0"}
      value="accordion-0"
      onToggle={onChange}
    >
      <AccordionHeader>AccordionHeader0</AccordionHeader>
      <AccordionPanel>AccordionPanel0</AccordionPanel>
    </Accordion>
    <Accordion
      expanded={expanded === "accordion-1"}
      value="accordion-1"
      onToggle={onChange}
    >
      <AccordionHeader>AccordionHeader1</AccordionHeader>
      <AccordionPanel>AccordionPanel1</AccordionPanel>
    </Accordion>
  </AccordionGroup>
  ```

### Patch Changes

- 89a3da4c: Fixed Checkbox and Radio Button border style incorrectly using `--salt-container-borderStyle`.

## 1.8.0-rc.3

### Minor Changes

- 0a1c9d9d: Refactored Checkbox to align styling.
  Add readOnly support to Checkbox.

  ```tsx
  <CheckboxGroup>
    <Checkbox readOnly label="readonly checkbox" />
    <Checkbox readOnly indeterminate label="readonly indeterminate checkbox" />
    <Checkbox readOnly checked label="readonly checked checkbox" />
  </CheckboxGroup>
  ```

- 21a76576: Refactored Radio Button to align styling.
  Added readOnly support to Radio Button.

  ```tsx
  <RadioButtonGroup readOnly>
    <RadioButton label="Readonly" value="Readonly" />
    <RadioButton label="Checked Readonly" value="Readonly-checked" checked />
  </RadioButtonGroup>
  ```

### Patch Changes

- 4329d8c7: Update Button and Toggle Button to have a fixed gap between icons and text.
- 0a1c9d9d: Fix inputProps overwriting internal Checkbox props
- 21a76576: Fixed inputProps overwriting internal Radio Button props
- 95188004: Alignment of StatusAdornment has been fixed

## 1.8.0-rc.2

### Major Changes

- 67199b0b: Removed `AdornmentButton`. Replace usages with the `Button` component.

  ```diff
  - <Input
  -   defaultValue="Value"
  -   startAdornment={<AdornmentButton>Test</AdornmentButton>}
  -   data-testid="test-id-3"
  - />
  + <Input
  +   defaultValue="Value"
  +   startAdornment={<Button>Test</Button>}
  +   data-testid="test-id-3"
  + />
  ```

  ```diff
  - <Input
  -   disabled
  -   defaultValue="Value"
  -   startAdornment={<AdornmentButton>Test</AdornmentButton>}
  -   data-testid="test-id-3"
  - />
  + <Input
  +   disabled
  +   defaultValue="Value"
  +   startAdornment={<Button disabled>Test</Button>}
  +   data-testid="test-id-3"
  + />
  ```

  **Note:** You will need to pass `disabled` to the `Button` component if the `Input` is disabled.

### Minor Changes

- 9668b500: Fixed invalid ARIA attribute console errors when using Input
- cdec98d2: Added `validationStatus` prop to RadioButton and Checkbox allowing for error and warning status
  Deprecated `error` prop in RadioButton and Checkbox: Use `validationStatus="error"` instead

  Added `validationStatus` prop to RadioButtonGroupContext and CheckboxGroupContext allowing for error and warning status on the group as a whole

- 598be79d: Added `necessity` prop to FormFieldLabel
- b3e511e9: Add support for Checkbox/RadioButton used alone (not in group context) within a Form Field with status

  Disables Checkbox/RadioButton focus ring when parent Form Field is disabled

  `AdornmentValidationStatus` type exposed for status adornments. Type of `validationStatus` changed in Checkbox and RadioButton to `AdornmentValidationStatus`.

- feda4061: **_Significant styling change_**

  Removed disabled error style variant from Checkbox. Error styling will now only show if component is not disabled.

- 3de30c35: Added stories to show Form Field Group as a pattern, with usage of Stack and Grid Layout components and shared props across Form Fields and controls

  Added "right" as an option to `FormFieldLabelPlacement` type used in FormField `labelPlacement` prop

- e851d2ba: Removed the `FormFieldControlWrapper` component and `useControlWrapper` hook.
  To replace usages of the wrapper for Form Fields with multiple children, use the `StackLayout` component with a `gap` of `1` to get the recommended layout and set the `role` to `"group"` or `as` to `"fieldset"` for accessibility. The `variant` on each child should be set directly or with shared props.
- 52c2e1ce: Fixed Form Field label incorrectly inheriting text alignment.
- 82b162d3: `Checkbox` and `RadioButton` updated to use FormFieldContext
  When wrapped within a FormField component, values from Form Field now have precedence in these controls over any directly applied disabled and error validation status
- 3425ea96: **_Significant styling change_**

  Removed disabled error style variant from Radio Button. Error styling will now only show if component is not disabled.

### Patch Changes

- 5b60aa72: Increased spacing between Checkbox/Radio Button and value, and spacing between each when horizontally grouped
- 7ca8c510: Design fix on Form Field

  - Left aligned label on wrapped text: Ensures label stays in line with Input text.
  - Success status adornment color corrected.
  - Spacing changes between adornments.

- 62bb0f8d: - Sort breakpoints in `useResponsiveProps` so it can handle unordered props.
  - Fix flickering bug on breakpoint change when values passed to `useResponsiveProps` are the same.

## 1.8.0-rc.1

### Minor Changes

- 287cb5fa: Form Field supports helper text within a nested Tooltip

  Tooltip uses FormFieldContext which has precedence over any disabled and status given to Tooltip when wrapped within a FormField component

- 2da87f0b: Added `placeholder` prop to Input: Placeholder can be used when no default value is given to promopt user input
- 49fa6ad5: Added `AdornmentButton` component as an interactive adornment to be used within Input
- 8d5a8c9f: Added `startAdornment` and `endAdornment` props to Input: Allows for custom adornments to be used within the Input component

### Patch Changes

- c4df0491: The default Card design has been changed to include a border to enhance visual accessibility.

## 1.8.0-rc.0

### Minor Changes

- 58c6699f: Input: `aria-describedby` is now merged between the value from Form Field context if present and the value from inputProps
- bf5a9441: Updated `RadioButtonGroup` to use renamed token from `FormFieldLegacy`
- 9d68637a: Moved form-field-next and form-field-context-next to core as form-field and form-field-context

  `FormField`: First version of Form Field built with a compositional API by providing the following components alongside:
  `FormFieldHelperText`: Helper text component
  `FormFieldLabel`: Form label component (compatible with left and top placement)
  `FormFieldControlWrapper`: Styling container for controls used within Form Field

  `FormFieldContext`, `useFormFieldProps`: Context and hook for inner controls to respond to disabled, readonly, and validation state on the parent Form Field

- eb3db91c: Removed `startAdornment` and `endAdornment` props from `InputNext`. Props will be added back once adornments come in v2

  Moved input-next to core as input

  `Input`: First version of `InputNext` renamed to Input

  - All tokens prefixed `--saltInputNext-` changed to prefix `--saltInput-`

  Moved status-adornment to core

  `StatusAdornment`: Component to be used for validation status indication

- d78ff537: Refactored all components to use new style injection mechanism provided by `@salt-ds/styles`

### Patch Changes

- 46af9f8c: Move Banner to core

## 1.7.1

### Patch Changes

- 1e9ef1a2: Fix duplicate Salt libraries being installed when multiple libraries are installed

## 1.7.0

### Minor Changes

- d7ed50d5: Remove text decoration of inner text in Card when wrapped in a link

### Patch Changes

- 9f3800d2: Update Tooltip props to account for the new content attribute introduced in @types/react@18.2.4
- 528aa923: Fix Checkbox having incorrect icon style when in the disabled state and hovered over
- 7f83323a: Fix mergeProps not respecting null values

## 1.6.0

### Minor Changes

- bf66b578: Deprecated -emphasize tokens in status and palette; replaced with default tokens

  `--salt-status-error-background-emphasize` replaced with `--salt-status-error-background`
  `--salt-status-info-background-emphasize` replaced with `--salt-status-info-background`
  `--salt-status-success-background-emphasize` replaced with `--salt-status-success-background`
  `--salt-status-warning-background-emphasize` replaced with `--salt-status-warning-background`

  `--salt-palette-error-background-emphasize` replaced with `--salt-palette-error-background`
  `--salt-palette-info-background-emphasize` replaced with `--salt-palette-info-background`
  `--salt-palette-success-background-emphasize` replaced with `--salt-palette-success-background`
  `--salt-palette-warning-background-emphasize` replaced with `--salt-palette-warning-background`

- ea857f24: Deprecated `--salt-size-icon-base`, replaced with `--salt-icon-size-base`
  Added `--salt-icon-size-status-adornment`
- 47132c22: Added `FormFieldNext` component with associated `FormFieldLabel` and `FormFieldHelperText` components
  Added `FormFieldContextNext`, `useFormFieldPropsNext`
  Added `InputNext` component
- a6ede40d: Render Tooltip in a portal to avoid it being cut off

  Add mergeProps to utils.

  Upgraded @floating-ui//react to v0.23.0

### Patch Changes

- fe818c66: Fix Tooltip having incorrect text styles when being nested in elements with custom text styles.

## 1.5.0

### Minor Changes

- 9bee69f4: Move `Checkbox` from lab to core
- ea010ffa: New `--salt-size-container-spacing` and `--salt-size-adornmentGap` tokens

  ```diff
  +  --salt-size-container-spacing: calc(3 * var(--salt-size-unit));
  +  --salt-size-adornmentGap: calc(0.75 * var(--salt-size-unit));
  ```

- 4a51e4c6: Add Radio Button and Radio Button Group
- 9edfa980: Panel color css attribute changed from `inherit` to `initial`
- 85647494: Move capitalize util from lab to core
- f301f43c: Deprecated `interactable` and `disabled` props in Card
  Created `InteractableCard` component for Cards which can perform an action, e.g. linking to a different page or content

  To migrate from the previous to new implementation:

  ```diff
  -    import { Card } from "@salt-ds/core";
  -
  -    const MyInteractableCard = () => (
  -        <Card interactable />
  -    );

  -    const MyInteractableDisabledCard = () => (
  -        <Card interactable disabled />
  -    );

  +  import { InteractableCard } from "@salt-ds/core";
  +
  +   const MyInteractableCard = () => (
  +       <InteractableCard />
  +   );
  +
  +   const MyInteractableDisabledCard = () => (
  +       <InteractableCard disabled />
  +   );
  ```

- 8d54ce2a: Make hiding icons in external links easier

  ```tsx
  <Link IconComponent={null} href="#root" target="_blank">
    This has no icon
  </Link>
  ```

### Patch Changes

- 0c33a60c: Fix Avatar fallback not working
- 8d29c01f: - Fix Text components missing a font family.
  - Apply new font family variables from `@salt-ds/theme` to Text components

## 1.4.0

### Minor Changes

- 974c92da: - New characteristics introduced in `accent`, new palette token

  ```diff
  + --salt-accent-background-disabled: var(--salt-palette-accent-background-disabled);
  + --salt-palette-accent-background-disabled
  ```

  - New characteristics introduced in `selectable`, new palette tokens

  ```diff
  + --salt-selectable-foreground: var(--salt-palette-interact-foreground);
  + --salt-selectable-foreground-disabled: var(--salt-palette-interact-foreground-disabled);
  + --salt-selectable-foreground-hover: var(--salt-palette-interact-foreground-hover);
  + --salt-selectable-foreground-selected: var(--salt-palette-interact-foreground-active);
  + --salt-selectable-foreground-selectedDisabled: var(--salt-palette-interact-foreground-activeDisabled);
  + --salt-palette-interact-foreground-active
  + --salt-palette-interact-foreground-activeDisabled
  + --salt-palette-interact-foreground-hover
  ```

  Updated values in light mode

  ```diff
  - --salt-palette-interact-foreground: var(--salt-color-gray-900);
  + --salt-palette-interact-foreground: var(--salt-color-gray-200);
  - --salt-palette-interact-foreground-disabled: var(--salt-color-gray-900-fade-foreground);
  + --salt-palette-interact-foreground-disabled: var(--salt-color-gray-200-fade-foreground);
  - --salt-palette-interact-foreground-hover: var(--salt-color-gray-500);
  + --salt-palette-interact-foreground-hover: var(--salt-color-blue-500);
  ```

  Updated values in dark mode

  ```diff
  - --salt-palette-interact-foreground: var(--salt-color-white);
  + --salt-palette-interact-foreground: var(--salt-color-gray-90);
  - --salt-palette-interact-foreground-disabled: var(--salt-color-white-fade-foreground);
  + --salt-palette-interact-foreground-disabled: var(--salt-color-gray-90-fade-foreground);
  - --salt-palette-interact-foreground-hover: var(--salt-color-gray-500);
  + --salt-palette-interact-foreground-hover: var(--salt-color-blue-500);
  ```

  - Deprecated the following `selectable` tokens, use `--salt-text-primary-foreground` and `--salt-text-primary-foreground-disabled` as replacements

  ```diff
  - --salt-selectable-cta-foreground
  - --salt-selectable-cta-foreground-disabled
  - --salt-selectable-primary-foreground
  - --salt-selectable-primary-foreground-disabled
  - --salt-selectable-secondary-foreground
  - --salt-selectable-secondary-foreground-disabled
  - --salt-selectable-foreground-partial
  - --salt-selectable-foreground-partialDisabled
  ```

  - `Measured` characteristic replaced with `Track`

  Deprecated tokens prefixed by `--salt-measured-` and corresponding palette tokens
  New `--salt-track-` tokens and corresponding palette tokens

  The following are a direct replacement mapping:

  ```diff
  - --salt-measured-borderStyle
  - --salt-measured-borderStyle-active
  - --salt-measured-borderStyle-complete
  - --salt-measured-borderStyle-incomplete
  + --salt-track-borderStyle
  + --salt-track-borderStyle-active
  + --salt-track-borderStyle-complete
  + --salt-track-borderStyle-incomplete
  - --salt-measured-borderWidth
  - --salt-measured-borderWidth-active
  - --salt-measured-borderWidth-complete
  - --salt-measured-borderWidth-incomplete
  + --salt-track-borderWidth
  + --salt-track-borderWidth-active
  + --salt-track-borderWidth-complete
  + --salt-track-borderWidth-incomplete
  - --salt-measured-fontWeight
  - --salt-measured-textAlign
  + --salt-track-fontWeight
  + --salt-track-textAlign
  - --salt-measured-background: var(--salt-palette-measured-background);
  - --salt-measured-background-disabled: var(--salt-palette-measured-background-disabled);
  - --salt-measured-borderColor: var(--salt-palette-measured-border);
  + --salt-track-background: var(--salt-palette-track-background);
  + --salt-track-background-disabled: var(--salt-palette-track-background-disabled);
  + --salt-track-borderColor: var(--salt-palette-track-border);
  + --salt-track-borderColor-disabled: var(--salt-palette-track-border-disabled);
  - --salt-palette-measured-background
  - --salt-palette-measured-background-disabled
  - --salt-palette-measured-border
  - --salt-palette-measured-border-disabled
  + --salt-palette-track-background
  + --salt-palette-track-background-disabled
  + --salt-palette-track-border
  + --salt-palette-track-border-disabled
  ```

  The following should be replaced with the corresponding `selectable` tokens:

  ```diff
  - --salt-measured-foreground: var(--salt-palette-measured-foreground);
  - --salt-measured-foreground-disabled: var(--salt-palette-measured-foreground-disabled);
  - --salt-measured-foreground-hover: var(--salt-palette-measured-foreground-active);
  - --salt-measured-foreground-active: var(--salt-palette-measured-foreground-active);
  - --salt-measured-foreground-activeDisabled: var(--salt-palette-measured-foreground-activeDisabled);
  - --salt-measured-borderColor-disabled: var(--salt-palette-measured-border-disabled);
  ```

  The following should be replaced with the corresponding `accent` background tokens:

  ```diff
  - --salt-measured-fill: var(--salt-palette-measured-fill);
  - --salt-measured-fill-disabled: var(--salt-palette-measured-fill-disabled);
  ```

  - Usages of `measured` tokens in core and labs components updated to use appropriate characteristic replacement

  - Deprecated the following tokens, use hex value as replacement if needed:

  ```diff
  - --salt-measured-foreground-undo: #2670a9
  - --salt-palette-measured-fill: #2670A9
  - --salt-palette-measured-fill-disabled: #2670A966
  - --salt-palette-measured-foreground-active: #2670A9
  - --salt-palette-measured-foreground-activeDisabled: #2670A966
  - --salt-palette-interact-foreground-partial: #155C93
  - --salt-palette-interact-foreground-partialDisabled: #155C93B3
  ```

- a483ca9b: Added new `basis` prop to FlexItem to control flex-basis

## 1.3.0

### Minor Changes

- 242941c9: Move `Avatar` from lab to core
- 9cae606a: Deprecated differential characteristic; replaced tokens with below
  Moved differential tokens to status characteristic
  Added 'static' status variant

  ```diff
  - --salt-differential-positive-foreground
  - --salt-differential-negative-foreground
  + --salt-status-positive-foreground
  + --salt-status-negative-foreground
  + --salt-status-static-foreground
  ```

### Patch Changes

- 8b58e28b: Fix AriaAnnouncer not removing announced text from the DOM

## 1.2.0

### Minor Changes

- afe57829: Add text background color for highlighted text globally and on Text component
- 1e69cf3b: Move `Tooltip` from lab to core
  Move `useFloatingUI` from lab to core
- b1c5c32e: Move Spinner from lab to core
- 88673e4a: Add `disabled` prop to Text component
- 598991f8: Move `SplitLayout` from lab to core
  Changes in `SplitLayout`

  - Removed `FlexItem` wraps around `SplitLayout` children.
  - `SplitLayout` uses `startItem` and `endItem` props as children to allow for direction.
  - Added `direction` prop to `SplitLayout`.
  - Remove `wrap` since `SplitLayout` has `direction` to control wrap by breakpoints.
  - End Aligned `endItem` so the element is always at the end of the layout.

## 1.1.0

### Minor Changes

- dfecfc12: extending `as` property from `FlexLayout` to `StackLayout` and `FlowLayout` so they can use polymorphic behaviour
- 380bbb91: Remove foundations from 'characteristic' type and add missing characteristic 'differential'

  ```diff
  -  "delay"
  -  "disabled"
  -  "icon"
  -  "shadow"
  -  "size"
  -  "spacing"
  +  "differential"
  ```

- 7e660a8d: More Card from lab to core
- 4a282d10: - Removed `div` wrapper with `display:content` from `FlexLayout` childrens with separators. This allows styles like `.classname > div` to be passed.
  - Add separators to `StackLayout`.
  - Add direction to `StackLayout` to allow horizontal stacks.
- b39e51b3: Move `Panel` from lab to core

### Patch Changes

- 7a0effdb: Fix Link not removing underline on hover or focus.
- a0724642: Fix SSR support
- ed76bb21: Fixed an issue where Text styles would leak into nested text.

## 1.0.0

### Major Changes

- c1bc7479: Salt is the J.P. Morgan design system, an open-source solution for building exceptional products and digital experiences in financial services and other industries. It offers you well-documented, accessible components as well as comprehensive design templates, style libraries and assets.

  With this initial release we're providing:

  - AG Grid Theme
  - Border Layout
  - Button
  - Data Grid
  - Flex Layout
  - Flow Layout
  - Grid Layout
  - Icon
  - Link
  - Salt Provider
  - Stack Layout
  - Status Indicator
  - Text
  - Theme

  And a number of other lab components.
