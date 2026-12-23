# @salt-ds/highcharts-theme

## 1.0.9

### Patch Changes

- 27433a7: Added the `"use client"` directive to modules that use React, so Salt components can be imported directly from React Server Components, such as pages in the Next.js App Router. Server-safe utilities in unmarked modules, such as `makePrefixer`, `getCurrentBreakpoint` and `resolveResponsiveValue`, can still be called on the server. Utilities that access browser APIs still require a browser environment. Utilities and constants defined alongside components or hooks, such as `DEFAULT_ICON_SIZE`, can only be used in Client Components.

  You can replace imports from a wrapper that only re-exports Salt components with direct imports from the Salt package. Keep a Client Component when it supplies handlers, hooks or a date adapter. See the [React Server Components guide](https://www.saltdesignsystem.com/salt/getting-started/server-components) for examples.

- Updated dependencies [4ab4cb3]
- Updated dependencies [ff4da1a]
- Updated dependencies [ff4da1a]
- Updated dependencies [9c73d47]
- Updated dependencies [398b1b0]
- Updated dependencies [0364cdd]
- Updated dependencies [83ff188]
- Updated dependencies [d1dcfbc]
- Updated dependencies [fdede25]
- Updated dependencies [a6f8adb]
- Updated dependencies [234cfe9]
- Updated dependencies [234cfe9]
- Updated dependencies [4091186]
- Updated dependencies [c6bb58c]
- Updated dependencies [ed8a548]
- Updated dependencies [cb7ff84]
- Updated dependencies [fdede25]
- Updated dependencies [fbe5374]
- Updated dependencies [27433a7]
  - @salt-ds/core@1.78.0
  - @salt-ds/styles@0.4.4
  - @salt-ds/window@0.1.4

## 1.0.8

### Patch Changes

- e1e38ea: Packages are now built with tsdown and their type declarations are generated with TypeScript 7. Entry points, export maps and existing deep import paths are unchanged. The compiled output now includes shared compiler helper modules under `_virtual/`.
- Updated dependencies [520e189]
- Updated dependencies [e1d9036]
- Updated dependencies [00bb4ab]
- Updated dependencies [2fa23b6]
- Updated dependencies [2fa23b6]
- Updated dependencies [2fa23b6]
- Updated dependencies [ff895b8]
- Updated dependencies [ff895b8]
- Updated dependencies [2fa23b6]
- Updated dependencies [ea6b309]
- Updated dependencies [d44aefd]
- Updated dependencies [ff895b8]
- Updated dependencies [fcea857]
- Updated dependencies [2fa23b6]
- Updated dependencies [2fa23b6]
- Updated dependencies [2fa23b6]
- Updated dependencies [2fa23b6]
- Updated dependencies [fff2ebb]
- Updated dependencies [520e189]
- Updated dependencies [42b9e94]
- Updated dependencies [ea6b309]
- Updated dependencies [d62c57e]
- Updated dependencies [e1e38ea]
  - @salt-ds/theme@1.49.0
  - @salt-ds/core@1.76.0
  - @salt-ds/styles@0.4.3
  - @salt-ds/window@0.1.3

## 1.0.7

### Patch Changes

- c15db95: Updated stack labels to use Salt typography and the primary foreground color, so stack totals are readable in dark mode.
- Updated dependencies [20db4be]
- Updated dependencies [0ac88c9]
- Updated dependencies [20db4be]
- Updated dependencies [3a74bce]
- Updated dependencies [20db4be]
- Updated dependencies [cdae245]
- Updated dependencies [cdae245]
- Updated dependencies [3a74bce]
  - @salt-ds/core@1.74.0

## 1.0.6

### Patch Changes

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

- Updated dependencies [fd5ae98]
- Updated dependencies [4f1b504]
- Updated dependencies [75f2d7d]
- Updated dependencies [61228a7]
- Updated dependencies [c319c14]
- Updated dependencies [f8925a2]
- Updated dependencies [825f63d]
- Updated dependencies [825f63d]
- Updated dependencies [4aa4585]
- Updated dependencies [55f27de]
- Updated dependencies [602ddb5]
- Updated dependencies [fd1bf44]
- Updated dependencies [75f2d7d]
- Updated dependencies [7182ee8]
- Updated dependencies [7182ee8]
- Updated dependencies [825f63d]
- Updated dependencies [825f63d]
- Updated dependencies [825f63d]
- Updated dependencies [825f63d]
- Updated dependencies [cb2e335]
- Updated dependencies [825f63d]
  - @salt-ds/core@1.73.0
  - @salt-ds/styles@0.4.2
  - @salt-ds/theme@1.48.0

## 1.0.5

### Patch Changes

- d578674: Deprecated `--salt-text-label-fontFamily`. Use `--salt-text-fontFamily` instead. The deprecated token remains available as an alias of `--salt-text-fontFamily` for compatibility but may be removed in a future major version.
- 550c4c1: Simplified typography tokens so all heading levels share `--salt-text-heading-fontFamily` and `--salt-text-heading-fontWeight` tokens, while all display levels share `--salt-text-display-fontFamily` and `--salt-text-display-fontWeight` tokens. The `small` and `strong` variants follow the same shared naming.

  The level-specific font family and weight tokens are deprecated. They remain available as aliases for compatibility but may be removed in a future major version.

- Updated dependencies [ff312fb]
- Updated dependencies [d578674]
- Updated dependencies [24b5b04]
- Updated dependencies [83d7f9c]
- Updated dependencies [f9f5198]
- Updated dependencies [fbe1e48]
- Updated dependencies [394af0d]
- Updated dependencies [d578674]
- Updated dependencies [e990c46]
- Updated dependencies [8e59c5d]
- Updated dependencies [e990c46]
- Updated dependencies [d578674]
- Updated dependencies [8e59c5d]
- Updated dependencies [8e59c5d]
- Updated dependencies [cf3afb3]
- Updated dependencies [0b65f84]
- Updated dependencies [8e59c5d]
- Updated dependencies [8e59c5d]
- Updated dependencies [8e59c5d]
- Updated dependencies [d578674]
- Updated dependencies [8e59c5d]
- Updated dependencies [b434b9e]
- Updated dependencies [e75a32d]
- Updated dependencies [59a14d2]
- Updated dependencies [e990c46]
- Updated dependencies [550c4c1]
- Updated dependencies [8e59c5d]
- Updated dependencies [2a5cb0d]
  - @salt-ds/core@1.72.0
  - @salt-ds/styles@0.4.1
  - @salt-ds/theme@1.47.0
  - @salt-ds/window@0.1.2

## 1.0.4

### Patch Changes

- f943db1: Fixed legend titles to use Salt typography.
- Updated dependencies [2e1da8e]
- Updated dependencies [5da6723]
- Updated dependencies [0f92b84]
- Updated dependencies [1417fa9]
- Updated dependencies [0f92b84]
- Updated dependencies [be5eb93]
- Updated dependencies [dd17c26]
- Updated dependencies [0f92b84]
- Updated dependencies [d7e777c]
- Updated dependencies [86080e7]
- Updated dependencies [f705932]
- Updated dependencies [d7e777c]
- Updated dependencies [5ab650a]
- Updated dependencies [be5eb93]
  - @salt-ds/theme@1.46.0
  - @salt-ds/core@1.71.0

## 1.0.3

### Patch Changes

- Updated dependencies [8aaa8d0]
- Updated dependencies [fc112cb]
- Updated dependencies [8aaa8d0]
- Updated dependencies [7a828e4]
- Updated dependencies [87a8a85]
- Updated dependencies [8156149]
  - @salt-ds/core@1.68.0
  - @salt-ds/styles@0.4.0

## 1.0.2

### Patch Changes

- 8762118: Styled the reset zoom button to (imperfectly) match Salt Button solid neutral appearance, including hover and focus states.

  Salt defaults now set `chart.zooming.resetButton.theme` and `accessibility.keyboardNavigation.focusBorder`. When Highcharts accessibility is loaded, `useChart` also applies the reset button hover state while its accessibility proxy has keyboard focus.

- Updated dependencies [1a48c1a]
  - @salt-ds/core@1.64.1

## 1.0.1

### Patch Changes

- ed7fc43: Fixed `useChart` so charts rendered before web fonts finish loading re-measure their text once the fonts are ready. Highcharts caches text bounding boxes without accounting for font family, so labels measured against a fallback font (e.g. pie and donut data labels and their connectors) previously stayed mispositioned until the chart was remounted. Charts now re-layout once `document.fonts.ready` resolves, making first-load rendering consistent with subsequent renders.
- Updated dependencies [9729a10]
- Updated dependencies [52daa64]
- Updated dependencies [ed2779c]
- Updated dependencies [07e4d5d]
  - @salt-ds/core@1.64.0

## 1.0.0

### Major Changes

- cb08502: Salt's Highchart theme is now stable.

  The package provides Salt styling and default chart options for Highcharts through the `useChart` hook. `useChart` reads Salt theme and density values, builds the Salt defaults for the chart, and injects the required Highcharts theme CSS so consumers no longer need to manage those styles manually.

  Consumer chart options are still supplied as regular Highcharts options. Salt defaults are applied first, then the user-supplied options are merged on top, so product-specific chart configuration takes priority while keeping the Salt baseline styling, accessibility patterns, and optional Salt color-axis support available through the hook.

  This stable release supports Highcharts v10, v11, and v12.

  See the Chart usage docs for further setup details, module-loading guidance, and examples of supported chart types.

  ```tsx
  import Highcharts from "highcharts";
  import HighchartsReact from "highcharts-react-official";
  import { useRef } from "react";
  import { useChart } from "@salt-ds/highcharts-theme";

  export function MyChart({ chartOptions }) {
    const chartRef = useRef(null);
    const options = useChart(chartRef, chartOptions);

    return (
      <HighchartsReact
        ref={chartRef}
        highcharts={Highcharts}
        options={options}
      />
    );
  }
  ```

### Patch Changes

- 92d15e9: Fixed `useChart` to update merged chart options when the active Salt theme changes and widen types for Highcharts v12

## 0.3.0

### Minor Changes

- 3b2dbc2: Drive Salt Highcharts styling through chart options and `useChart` instead of package-level CSS imports.

  The Highcharts theme now injects its required CSS and builds Salt defaults from tokens in the hook, so consumers no longer need to import `highcharts/css/highcharts.css`, `@salt-ds/highcharts-theme/index.css`, or wrap charts with the previous theme/pattern class names.

  Accessibility patterns are now enabled with `useChart(chartRef, chartOptions, { fillPatterns: true })` after loading the Highcharts `pattern-fill` module. The hook also supports Salt color-axis configuration for token-aware continuous, threshold, and data-class color scales.

### Patch Changes

- 3b2dbc2: Added Heatmap chart support. The `saltColorAxis` option on `useChart` can now be used with heatmaps so color scales align with Salt design tokens (continuous gradients, data classes, or discrete ranges).

  To see an example configuration, see the Heatmap Options example in the Chart example section, and the Color axis section of the Chart usage docs.

- Updated dependencies [7bd425f]
- Updated dependencies [5d4de6f]
  - @salt-ds/theme@1.43.0
  - @salt-ds/core@1.60.0

## 0.2.2

### Patch Changes

- 66ed273: Use passive effect in useChart to ensure CSS tokens are read after ThemeApplicator applies root density classes
- Updated dependencies [23b5f53]
- Updated dependencies [23b5f53]
- Updated dependencies [40cdcb4]
- Updated dependencies [aae0846]
- Updated dependencies [fdb9cfc]
- Updated dependencies [23b5f53]
- Updated dependencies [133a519]
- Updated dependencies [503c186]
  - @salt-ds/theme@1.41.0
  - @salt-ds/core@1.58.0

## 0.2.1

### Patch Changes

- 8a643e1: Added stroke to Bubble Chart data labels to ensure contrast requirements are met when pattern fills are applied.
- Updated dependencies [47d113d]
- Updated dependencies [a16cbc5]
- Updated dependencies [c7079b6]
- Updated dependencies [a16cbc5]
  - @salt-ds/core@1.57.0
  - @salt-ds/theme@1.40.0

## 0.2.0

### Minor Changes

- 972e37e: Added mobile density tokens.

### Patch Changes

- Updated dependencies [972e37e]
- Updated dependencies [972e37e]
- Updated dependencies [4507919]
  - @salt-ds/theme@1.39.0
  - @salt-ds/core@1.56.0

## 0.1.0

### Minor Changes

- df46ef9:

  ### Rationale

  A theme-only package for Highcharts offers a lightweight solution focused solely on styling, making it easier to maintain and update visual consistency across charts. Unlike a full React wrapper, it doesn't impose additional abstraction layers, allowing developers to leverage Highcharts' native capabilities directly. This approach minimizes overhead and complexity, providing flexibility to integrate with various frameworks or environments without being tied to a specific implementation.

  ### Supported charts

  This package provides styling for the following chart types:

  - Area
  - Bar
  - Box Plot
  - Bubble
  - Bullet
  - Candlestick
  - Column
  - Donut
  - Line
  - Pie
  - Scatter
  - Stacked Bar
  - Waterfall

  ### Usage

  Please see the package [README.md](https://github.com/jpmorganchase/salt-ds/blob/main/packages/highcharts-theme/README.md) for guidance on usage.

  ### License

  A license is required to use Highcharts.

  ### Migration

  The Salt Highcharts theme replaces previous approaches that bundled a chart wrapper with styling. Because this package contains **only** theme assets (CSS + Highcharts options), you can keep using any Highcharts integration you prefer and simply apply the theme.

  For detailed setup instructions, refer to the [Chart usage documentation](https://www.saltdesignsystem.com/salt/components/chart/usage).

- df46ef9: - `useChart` hook is density-aware. When Salt density changes, it triggers a `chart.redraw()` and returns a `legendIconSize` mapped to Salt size tokens, enabling responsive legend symbol sizing.

  - Salt theme defaults (styled mode): 20-color palette, vertical right-aligned legend with consistent spacing, larger title/axis-title margins, and line markers disabled by default.
  - Type compatibility: expose `HighchartsOptionsCompat` so newer fields (e.g. `plotOptions.pie.borderRadius`) type-check while staying assignable to upstream `Options` across Highcharts v10–v12.
  - CSS and usage guidance: import Salt base styles before the Highcharts theme, and wrap charts with `highcharts-theme-salt`; add `salt-fill-patterns` to opt into pattern fills.
    Example: `import "@salt-ds/theme/index.css"; import "@salt-ds/highcharts-theme/index.css";`

  Includes a Donut chart example using `useDensity` + `useChart` to demonstrate density reactivity and optional pattern fills.

- df46ef9: Added Area chart

  To see an example Options object required to configure a basic area chart, see the examples section.

- df46ef9: Added Bar Chart

  To see an example Options object required to configure a basic bar chart, see the examples section.

- df46ef9: Added Box plot chart

  To see an example Options object required to configure a basic box plot chart, see the examples section.

- df46ef9: Add Bubble Chart

  To see an example Options object required to configure a basic bubble chart, see the examples section.

- df46ef9: Added Bullet Chart

  To see an example Options object required to configure a basic bullet chart, see the examples section.

- df46ef9: Added Candlestick Chart

  To see an example Options object required to configure a basic candlestick chart, see the examples section.

- df46ef9: - Added PieChart

  - Since DonutChart is a variant of PieChart,the plotOptions.pie.innerSize setting is moved out of the global options; otherwise, a default PieChart would automatically become a DonutChart
  - Consumers are instructed to supply the innerSize setting themselves in documentation.
  - Documentation reordered to show PieChart first due to the above.

- df46ef9: Added Stacked bar chart

  To see an example Options object required to configure a basic stacked bar chart, see the examples section.

### Patch Changes

- Updated dependencies [ee94785]
- Updated dependencies [df46ef9]
- Updated dependencies [afe9104]
  - @salt-ds/core@1.54.2
  - @salt-ds/theme@1.38.0
