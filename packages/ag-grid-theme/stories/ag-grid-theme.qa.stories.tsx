/** biome-ignore-all lint/style/noNonNullAssertion: Non-Null assertion make tests easier. */
/** biome-ignore-all lint/suspicious/noNonNullAssertedOptionalChain: Non-Null assertion make tests easier. */
import { Button, type Density, SaltProvider, useDensity } from "@salt-ds/core";
import type { StoryObj } from "@storybook/react-vite";
import type { CellClassParams, ColDef } from "ag-grid-community";
import { AgGridReact } from "ag-grid-react";
import { useState } from "react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import dataGridExampleColumns from "../src/dependencies/dataGridExampleColumns";
import dataGridExampleData from "../src/dependencies/dataGridExampleData";
import { shortColorData } from "../src/dependencies/dataGridExampleDataCellEditors";
import {
  validationCellClassRules,
  validationCellExampleColumns,
} from "../src/dependencies/validationExampleColumns";
import { validationExampleData } from "../src/dependencies/validationExampleData";
import {
  ColumnGroup,
  ContextMenu as ContextMenuGrid,
  CustomFilter,
  Default,
  HDCompact,
  HeaderVariants as HeaderVariantsGrid,
  InfiniteScroll,
  ProvidedCellEditors,
  ToolPanel,
  VariantZebra,
  WrappedHeader,
} from "../src/examples";

import "ag-grid-community/styles/ag-grid.css";
import "@salt-ds/ag-grid-theme/salt-ag-theme.css";
import "../src/dependencies/setupAgGrid";

export default {
  title: "Ag Grid/Ag Grid Theme/Ag Grid Theme QA",
  component: AgGridReact,
  parameters: {
    // Make all ag grid examples go through chromatic
    chromatic: {
      disableSnapshot: false,
      delay: 200,
      modes: {
        // Only 1 menu will appear on screen, so not using side-by-side mode
        dual: { mode: "dark", viewport: { width: 800 + 24 * 2 } },
      },
    },
    test: {
      // This is needed to avoid AG Grid's license check failing the tests.
      dangerouslyIgnoreUnhandledErrors: true,
    },
  },
};

export const SingleCellFocusWithRangeSelection: StoryObj<
  typeof AgGridReact
> = () => {
  return <Default />;
};
SingleCellFocusWithRangeSelection.play = async ({ canvasElement }) => {
  const canvas = within(canvasElement);

  // Do findAll here so this will also work in `side-by-side` mode
  const azCells = await canvas.findAllByText("AZ");

  for (const cell of azCells) {
    await userEvent.click(cell);

    // classname has focus ring, which we want to snapshot, #3290
    await expect(cell).toHaveClass("ag-cell-range-single-cell");
  }
};

export const HeaderTooltip: StoryObj<typeof AgGridReact> = () => {
  // hover tirgger doesn't work in Chromatic, use focus trigger here
  return (
    <Default tooltipShowDelay={0} tooltipInteraction tooltipTrigger="focus" />
  );
};
HeaderTooltip.play = async ({ canvasElement }) => {
  const canvas = within(canvasElement);

  // Do findAll here so this will also work in `side-by-side` mode
  const headerCells = await canvas.findAllByText("Capital");

  for (const cell of headerCells) {
    const gridRoot: HTMLElement = cell.closest(".ag-root-wrapper")!;

    cell.closest<HTMLElement>(".ag-header-cell")?.focus();

    // Snapshot the tooltip, mainly ensuring bg color match
    await expect(
      await within(gridRoot).findByRole("dialog", { name: "Tooltip" }),
    ).toBeInTheDocument();
  }
};

export const ColumnMenuGeneral: StoryObj<typeof AgGridReact> = () => {
  return <Default />;
};
ColumnMenuGeneral.play = async ({ canvasElement }) => {
  const canvas = within(canvasElement);

  // Do findAll here so this will also work in `side-by-side` mode
  const nameHeaderCells = await canvas.findAllByText("Name");

  for (const cell of nameHeaderCells) {
    const gridRoot: HTMLElement = cell.closest(".ag-root-wrapper")!;

    await userEvent.click(
      cell
        .closest(".ag-header-cell-comp-wrapper")
        ?.querySelector(".ag-icon.ag-icon-menu-alt")!,
    );

    const menu = within(gridRoot).getByRole("presentation", {
      name: "Column Menu",
    });

    await userEvent.hover(
      within(menu).getByRole("menuitem", { name: /Pin Column/i }),
    );

    // snapshot the menu
    await expect(menu).toBeInTheDocument();
  }
};

export const ColumnMenuFilter: StoryObj<typeof AgGridReact> = () => {
  return <Default />;
};
ColumnMenuFilter.play = async ({ canvasElement }) => {
  const canvas = within(canvasElement);

  // Do findAll here so this will also work in `side-by-side` mode
  const nameHeaderCells = await canvas.findAllByText("Name");

  for (const cell of nameHeaderCells) {
    const gridRoot: HTMLElement = cell.closest(".ag-root-wrapper")!;

    await userEvent.click(
      cell
        .closest(".ag-header-cell-comp-wrapper")
        ?.querySelector(".ag-icon.ag-icon-filter")!,
    );

    const menu = within(gridRoot).getByRole("presentation", {
      name: "Column Filter",
    });

    const searchInput = within(menu).getByRole("textbox", {
      name: "Search filter values",
    });
    await expect(searchInput).toBeInTheDocument();
    // Hide the caret color so snapshot will be consistant
    searchInput.style.caretColor = "transparent";

    // snapshot the menu
    await expect(menu).toBeInTheDocument();
  }
};
export const ColumnMenuFilterFiltered: StoryObj<typeof AgGridReact> = () => {
  return <Default />;
};

ColumnMenuFilterFiltered.play = async ({ canvasElement }) => {
  const canvas = within(canvasElement);

  // Do findAll here so this will also work in `side-by-side` mode
  const nameHeaderCells = await canvas.findAllByText("Name");

  for (const cell of nameHeaderCells) {
    const gridRoot: HTMLElement = cell.closest(".ag-root-wrapper")!;

    await userEvent.click(
      cell
        .closest(".ag-header-cell-comp-wrapper")
        ?.querySelector(".ag-icon.ag-icon-filter")!,
    );

    const menu = within(gridRoot).getByRole("presentation", {
      name: "Column Filter",
    });

    const alaskaOption = await within(menu).findByRole("option", {
      name: /Alaska/,
    });

    await userEvent.click(within(alaskaOption).getByText("Alaska"));

    await expect(within(alaskaOption).getByRole("checkbox")).not.toBeChecked();

    await userEvent.click(
      within(menu).getByRole("button", {
        name: /Apply/,
      }),
    );

    await userEvent.click(within(gridRoot).getByText(/Total Rows/));

    await expect(menu).not.toBeInTheDocument();

    const nameHeader = canvas.getByRole("columnheader", { name: "Name" });

    await userEvent.click(within(nameHeader).getByText("Name"));
    await expect(nameHeader).toHaveAttribute("aria-sort", "ascending");

    await userEvent.click(within(gridRoot).getByText(/Total Rows/));
    // Capture active filter, sorted header
  }
};

export const ColumnMenuColumns: StoryObj<typeof AgGridReact> = () => {
  return <Default />;
};
ColumnMenuColumns.play = async ({ canvasElement }) => {
  const canvas = within(canvasElement);

  // Do findAll here so this will also work in `side-by-side` mode
  const nameHeaderCells = await canvas.findAllByText("Name");

  for (const cell of nameHeaderCells) {
    const gridRoot: HTMLElement = cell.closest(".ag-root-wrapper")!;

    await userEvent.click(
      cell
        .closest(".ag-header-cell-comp-wrapper")
        ?.querySelector(".ag-icon.ag-icon-menu-alt")!,
    );

    const menu = within(gridRoot).getByRole("presentation", {
      name: "Column Menu",
    });

    await userEvent.click(
      within(menu).getByRole("menuitem", { name: /Choose Column/i }),
    );

    const columnDialog = await within(gridRoot).findByRole("dialog", {
      name: "Choose Columns",
    });

    // snapshot the menu dialog
    await expect(columnDialog).toBeInTheDocument();
  }
};

export const ColumnMenuNumberFilter: StoryObj<typeof AgGridReact> = () => {
  return <ColumnGroup />;
};
ColumnMenuNumberFilter.play = async ({ canvasElement }) => {
  const canvas = within(canvasElement);

  // Do findAll here so this will also work in `side-by-side` mode
  const nameHeaderCells = await canvas.findAllByText("Population");

  for (const cell of nameHeaderCells) {
    const gridRoot: HTMLElement = cell.closest(".ag-root-wrapper")!;

    await userEvent.click(
      cell
        .closest(".ag-header-cell-comp-wrapper")
        ?.querySelector(".ag-icon.ag-icon-filter")!,
    );

    const menu = within(gridRoot).getByRole("presentation", {
      name: "Column Filter",
    });

    await userEvent.click(
      await within(menu).findByRole("combobox", {
        name: "Filtering operator",
      }),
    );

    const dropDown = within(gridRoot).getByRole("listbox", {
      name: "Select Field",
    });
    await userEvent.click(
      within(dropDown).getByRole("option", { name: "Not blank" }),
    );

    // Snapshot radio buttons, which comes from icon in v31
    await expect(within(menu).getByText("AND")).toBeInTheDocument();
    await expect(within(menu).getByText("OR")).toBeInTheDocument();
  }
};

export const ToolPanelColumns: StoryObj<typeof AgGridReact> = () => {
  return <ToolPanel />;
};
ToolPanelColumns.play = async ({ canvasElement }) => {
  const canvas = within(canvasElement);

  // Do findAll here so this will also work in `side-by-side` mode
  const columnsTabs = await canvas.findAllByRole("tab", { name: "Columns" });

  for (const tab of columnsTabs) {
    await userEvent.click(tab);

    await expect(tab).toHaveAttribute("aria-expanded", "true");
  }
};

// At the default panel width, larger densities need to wrap the filter actions.
export const ToolPanelFilterActionsLow: StoryObj<typeof AgGridReact> = {
  render: () => <ToolPanel />,
  globals: { density: "low" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const filtersTabs = await canvas.findAllByRole("tab", { name: "Filters" });

    for (const tab of filtersTabs) {
      await userEvent.click(tab);
      const gridRoot = tab.closest<HTMLElement>(".ag-root-wrapper")!;
      const panel = within(gridRoot).getByRole("tabpanel", { name: "Filters" });
      await userEvent.click(
        within(panel).getByText("Name", {
          selector: ".ag-filter-toolpanel-group-title",
          exact: true,
        }),
      );

      const reset = await within(panel).findByRole("button", { name: "Reset" });
      const apply = within(panel).getByRole("button", { name: "Apply" });
      const actions = reset.closest<HTMLElement>(".ag-filter-apply-panel")!;
      actions.scrollIntoView({ block: "nearest" });

      // DOM visibility alone does not detect a button clipped by overflow:hidden.
      const actionBounds = actions.getBoundingClientRect();
      const panelBounds = panel.getBoundingClientRect();
      for (const button of [reset, apply]) {
        const bounds = button.getBoundingClientRect();
        await expect(bounds.width).toBeGreaterThan(0);
        await expect(bounds.height).toBeGreaterThan(0);
        await expect(bounds.left).toBeGreaterThanOrEqual(actionBounds.left);
        await expect(bounds.right).toBeLessThanOrEqual(actionBounds.right);
        await expect(bounds.top).toBeGreaterThanOrEqual(actionBounds.top);
        await expect(bounds.bottom).toBeLessThanOrEqual(actionBounds.bottom);
        await expect(bounds.top).toBeGreaterThanOrEqual(panelBounds.top);
        await expect(bounds.bottom).toBeLessThanOrEqual(panelBounds.bottom);
      }

      const alaskaCheckbox = within(panel).getByRole("checkbox", {
        name: "Alaska",
      });
      await expect(alaskaCheckbox).toBeChecked();
      await expect(
        within(gridRoot).getByRole("gridcell", { name: "Alaska" }),
      ).toBeInTheDocument();
      await userEvent.click(alaskaCheckbox);
      await expect(alaskaCheckbox).not.toBeChecked();
      await userEvent.click(apply);
      await waitFor(async () => {
        await expect(
          within(gridRoot).queryByRole("gridcell", {
            name: "Alaska",
          }),
        ).not.toBeInTheDocument();
      });
      await userEvent.click(reset);
      await waitFor(async () => {
        await expect(
          within(panel).getByRole("checkbox", { name: "Alaska" }),
        ).toBeChecked();
        await expect(
          within(gridRoot).getByRole("gridcell", {
            name: "Alaska",
          }),
        ).toBeInTheDocument();
      });
      actions.scrollIntoView({ block: "nearest" });
    }
  },
};

export const ToolPanelFilterActionsTouch: StoryObj<typeof AgGridReact> = {
  ...ToolPanelFilterActionsLow,
  globals: { density: "touch" },
};

export const EditableCellFocus: StoryObj<typeof AgGridReact> = () => {
  return <ColumnGroup />;
};
EditableCellFocus.play = async ({ canvasElement }) => {
  const canvas = within(canvasElement);

  // Do findAll here so this will also work in `side-by-side` mode
  const alaskaPopulationCells = await canvas.findAllByText("5492139");

  for (const cell of alaskaPopulationCells) {
    await userEvent.click(cell);

    await expect(cell).toHaveClass("ag-cell-focus", "editable-cell");
  }
};

export const EditableCellLongTextFocus: StoryObj<typeof AgGridReact> = () => {
  return <ProvidedCellEditors />;
};
EditableCellLongTextFocus.play = async ({ canvasElement }) => {
  const canvas = within(canvasElement);

  // Wait until the grid fully loaded
  await sleep(200);

  // Do findAll here so this will also work in `side-by-side` mode
  const textEditorCells = await canvas.findAllByText(/Lorem ipsum/);

  for (const cell of textEditorCells) {
    await userEvent.click(cell);

    await expect(cell).toHaveClass(
      "ag-cell-not-inline-editing",
      "editable-cell",
    );
    // Tests focus style of long text, it should still be truncated
  }
};

// Function to emulate pausing between interactions
function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export const EditableCellEditing: StoryObj<typeof AgGridReact> = () => {
  return <ProvidedCellEditors />;
};
EditableCellEditing.play = async ({ canvasElement }) => {
  const canvas = within(canvasElement);

  // Wait until the grid fully loaded
  await sleep(200);

  // Do findAll here so this will also work in `side-by-side` mode
  const textEditorCells = await canvas.findAllByText("USD");

  for (const cell of textEditorCells) {
    await userEvent.dblClick(cell);

    await expect(cell).toHaveClass("ag-cell-inline-editing", "editable-cell");
    await expect(await within(cell).findByRole("textbox")).toHaveClass(
      "ag-input-field-input",
    );
  }
};

export const EditableCellLongTextEditing: StoryObj<typeof AgGridReact> = () => {
  return <ProvidedCellEditors />;
};
EditableCellLongTextEditing.play = async ({ canvasElement }) => {
  const canvas = within(canvasElement);

  // Wait until the grid fully loaded
  await sleep(200);

  // Do findAll here so this will also work in `side-by-side` mode
  const textEditorCells = await canvas.findAllByText(/Lorem ipsum/);

  for (const cell of textEditorCells) {
    await userEvent.dblClick(cell);

    await expect(
      await canvas.findByRole("textbox", { name: "Input Editor" }),
    ).toHaveClass("ag-input-field-input", "ag-text-area-input");
  }
};

export const EditableCellSelectEditing: StoryObj<typeof AgGridReact> = () => {
  return <ProvidedCellEditors />;
};
EditableCellSelectEditing.play = async ({ canvasElement }) => {
  const canvas = within(canvasElement);

  // Wait until the grid fully loaded
  await sleep(200);

  // Do findAll here so this will also work in `side-by-side` mode
  const textEditorCells = await canvas.findAllByText("English");

  for (const cell of textEditorCells) {
    await userEvent.dblClick(cell);
    // Editor will render a different value in the editor, not the same "cell"
    await userEvent.click(await within(cell).findByText("English"));

    await expect(cell).toHaveClass("ag-cell-inline-editing", "editable-cell");
    await expect(await canvas.findByRole("listbox")).toHaveClass(
      "ag-select-list",
    );
  }
};

export const EditableCellRichSelectEditing: StoryObj<
  typeof AgGridReact
> = () => {
  return <ProvidedCellEditors />;
};
EditableCellRichSelectEditing.play = async ({ canvasElement }) => {
  const canvas = within(canvasElement);

  // Wait until the grid fully loaded
  await sleep(200);

  // Do findAll here so this will also work in `side-by-side` mode
  const textEditorCells = await canvas.findAllByText("Black");

  for (const cell of textEditorCells) {
    await userEvent.dblClick(cell);

    await expect(cell).toHaveClass("ag-cell-inline-editing", "editable-cell");
    await expect(await canvas.findByRole("listbox")).toHaveClass(
      "ag-rich-select-virtual-list-container",
    );
  }
};

const richSelectHitTestingColumns: ColDef[] = [
  {
    field: "color",
    editable: true,
    cellClass: "editable-cell",
    cellEditor: "agRichSelectCellEditor",
    cellEditorParams: {
      values: shortColorData,
      valueListMaxHeight: 180,
    },
  },
];

const RichSelectHitTestingGrid = () => {
  const [rowData] = useState(() => [{ color: "Black" }]);

  return (
    <div className="ag-theme-salt" style={{ height: 500, width: 800 }}>
      <AgGridReact rowData={rowData} columnDefs={richSelectHitTestingColumns} />
    </div>
  );
};

// Rich Select computes the clicked row from the list's outer top edge.
export const RichSelectOptionHitTesting: StoryObj<typeof AgGridReact> = {
  render: () => <RichSelectHitTestingGrid />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const cells = await canvas.findAllByRole("gridcell", { name: "Black" });

    for (const cell of cells) {
      const gridRoot = cell.closest<HTMLElement>(".ag-root-wrapper")!;

      for (const { value, bottomInset, scroll } of [
        { value: "Baby blue", bottomInset: 4, scroll: false },
        { value: "Baby blue", bottomInset: 1, scroll: false },
        { value: "White", bottomInset: 1, scroll: true },
      ]) {
        await userEvent.dblClick(cell);
        const listbox = await within(gridRoot).findByRole("listbox");
        const list = listbox.closest<HTMLElement>(".ag-rich-select-list")!;

        if (scroll) {
          await userEvent.keyboard("{End}{ArrowUp}");
          await waitFor(async () => {
            await expect(list.scrollTop).toBeGreaterThan(0);
          });
        }

        // Virtual rows can exist before their scroll position has settled.
        const { target, coords } = await waitFor(async () => {
          const option = within(listbox).getByText(value, { exact: true });
          const row = option.closest<HTMLElement>(".ag-virtual-list-item")!;
          const bounds = row.getBoundingClientRect();
          const coords = {
            clientX: bounds.left + bounds.width / 2,
            clientY: bounds.bottom - bottomInset,
          };
          const target = canvasElement.ownerDocument.elementFromPoint(
            coords.clientX,
            coords.clientY,
          )!;
          await expect(row.contains(target)).toBe(true);
          return { target, coords };
        });

        // Default synthetic clicks have no row-relative clientY and miss this regression.
        await userEvent.pointer({ keys: "[MouseLeft]", target, coords });
        await waitFor(async () => {
          await expect(cell).not.toHaveClass("ag-cell-inline-editing");
          await expect(cell).toHaveTextContent(value);
        });
      }
    }
  },
};

export const ContextMenu: StoryObj<typeof AgGridReact> = () => {
  return <ContextMenuGrid />;
};
ContextMenu.play = async ({ canvasElement }) => {
  const canvas = within(canvasElement);

  // Do findAll here so this will also work in `side-by-side` mode
  const azCells = await canvas.findAllByText("AZ");

  for (const cell of azCells) {
    await userEvent.pointer({ keys: "[MouseRight>]", target: cell });

    const gridRoot: HTMLElement = cell.closest(".ag-root-wrapper")!;
    await expect(
      within(gridRoot).getByRole("presentation", { name: "Context Menu" }),
    ).toBeInTheDocument();
  }
};

export const IndependentSavedFilters: StoryObj<typeof AgGridReact> = {
  render: () => (
    <>
      <section aria-label="First grid">
        <CustomFilter animateRows={false} />
      </section>
      <section aria-label="Second grid">
        <CustomFilter animateRows={false} />
      </section>
    </>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const first = within(canvas.getByRole("region", { name: "First grid" }));
    const second = within(canvas.getByRole("region", { name: "Second grid" }));

    await first.findByText("Arkansas");
    await second.findByText("Alabama");
    await userEvent.click(first.getByRole("button", { name: "Pop > 100k" }));
    await userEvent.click(second.getByRole("button", { name: "Pop < 100k" }));
    await waitFor(async () => {
      await expect(first.queryByText("Arkansas")).not.toBeInTheDocument();
      await expect(second.queryByText("Alabama")).not.toBeInTheDocument();
    });

    for (const grid of [first, second]) {
      await userEvent.click(grid.getByRole("button", { name: "Save Filters" }));
      await userEvent.click(
        grid.getByRole("button", { name: "Clear Filters" }),
      );
    }
    await first.findByText("Arkansas");
    await second.findByText("Alabama");

    for (const grid of [first, second]) {
      await userEvent.click(
        grid.getByRole("button", { name: "Restore Saved Filters" }),
      );
    }
    await waitFor(async () => {
      await expect(first.getByText("Alabama")).toBeInTheDocument();
      await expect(first.queryByText("Arkansas")).not.toBeInTheDocument();
      await expect(second.getByText("Arkansas")).toBeInTheDocument();
      await expect(second.queryByText("Alabama")).not.toBeInTheDocument();
    });
  },
};

export const FloatingFilterFocus: StoryObj<typeof AgGridReact> = () => {
  return <CustomFilter />;
};
FloatingFilterFocus.play = async ({ canvasElement }) => {
  const canvas = within(canvasElement);
  const codeFloatingFilterInputs = await canvas.findAllByRole("textbox", {
    name: "Code Filter Input",
  });
  for (const input of codeFloatingFilterInputs) {
    await userEvent.click(input);

    await userEvent.type(input, "A");
    await userEvent.tab();
    await userEvent.tab();
    await userEvent.tab();

    // Rows will animate due to filter
    await sleep(500);
    // Snapshot floating input focus ring & active button in first column
  }
};

// Regression of #3351, icon should match Default
export const WithExtraContainerClass = () => {
  return <Default containerClassName="foo" />;
};

// Regression of #5056, zebra variant row selection border color
export const ZebraVariantRowSelection: StoryObj<typeof AgGridReact> = () => {
  return <VariantZebra />;
};
ZebraVariantRowSelection.play = async ({ canvasElement }) => {
  const canvas = within(canvasElement);

  // Wait for the data row, not just any `role="row"` (headers resolve first).
  const coloradoCells = await canvas.findAllByText("Colorado");

  for (const cell of coloradoCells) {
    const row = cell.closest("[row-index]") as HTMLElement;
    await userEvent.click(within(row).getByRole("checkbox"));
    await expect(row).toHaveClass("ag-row-selected");
  }
};

// Explicit header variants must take precedence over combined body variants.
export const HeaderVariants: StoryObj<typeof AgGridReact> = {
  render: () => (
    <HeaderVariantsGrid containerClassName="ag-theme-salt-variant-secondary ag-theme-salt-variant-zebra" />
  ),
};
HeaderVariants.play = async ({ canvasElement }) => {
  const canvas = within(canvasElement);

  await userEvent.click(canvas.getByRole("radio", { name: "Tertiary" }));

  const rows = (await canvas.findAllByRole("row"))
    .filter((row) => row.hasAttribute("row-index"))
    .slice(0, 2);

  for (const row of rows) {
    await userEvent.click(within(row).getByRole("checkbox"));
  }

  for (const row of rows) {
    await expect(within(row).getByRole("checkbox")).toBeChecked();
  }
};

// Regression of selected-row top border spanning the flex-fill gap before a right-pinned checkbox.
export const WrappedHeaderRowSelection: StoryObj<typeof AgGridReact> = () => {
  return <WrappedHeader />;
};
WrappedHeaderRowSelection.play = async ({ canvasElement }) => {
  const canvas = within(canvasElement);

  const rows = (await canvas.findAllByRole("row"))
    .filter((row) => row.hasAttribute("row-index"))
    .slice(0, 1);

  for (const row of rows) {
    await userEvent.click(within(row).getByRole("checkbox"));
    await expect(row).toHaveClass("ag-row-selected");
  }
};

// Validation status adornments must not replace the range selection border on cells at the edge of a range.
export const CellValidationInRangeSelection: StoryObj<
  typeof AgGridReact
> = () => {
  return (
    <div className="ag-theme-salt" style={{ height: 500, width: 800 }}>
      <AgGridReact
        rowData={validationExampleData}
        columnDefs={validationCellExampleColumns}
        cellSelection
        onFirstDataRendered={({ api }) => {
          // Rows 6 - 8 are error / warning / error, so every edge of the range has validation cells
          // in editable (Status, Value) and read-only (Color) columns.
          api.addCellRange({
            rowStartIndex: 6,
            rowEndIndex: 8,
            columnStart: "status",
            columnEnd: "color",
          });
        }}
      />
    </div>
  );
};
CellValidationInRangeSelection.play = async ({ canvasElement }) => {
  const canvas = within(canvasElement);

  // Do findAll here so this will also work in `side-by-side` mode
  const grids = await canvas.findAllByRole("grid");

  for (const grid of grids) {
    const anchorCell = grid.querySelector<HTMLElement>(
      '[row-index="6"] [col-id="status"]',
    )!;

    // Focus an editable error cell, then extend the range from it, so the top left corner of the range
    // shows the edit flag, range border and status adornment together.
    await userEvent.click(anchorCell);
    await userEvent.keyboard(
      "{Shift>}{ArrowDown}{ArrowDown}{ArrowRight}{ArrowRight}{/Shift}",
    );

    await expect(anchorCell).toHaveClass(
      "error-cell",
      "ag-cell-focus",
      "ag-cell-range-top",
      "ag-cell-range-left",
    );
    // Read-only error cell at the top right corner of the range
    await expect(
      grid.querySelector('[row-index="6"] [col-id="color"]'),
    ).toHaveClass("error-cell", "ag-cell-range-top", "ag-cell-range-right");
  }
};

const rightAlignedColumnIds = [
  "columnType",
  "typeAndClass",
  "numericCell",
  "editableNumericCell",
];

// Each way of right-aligning a cell, with validation classes added by cellClassRules.
const rightAlignedValidationColumns: ColDef[] = [
  {
    headerName: "Status",
    field: "status",
    editable: true,
    cellClass: "editable-cell",
    cellClassRules: validationCellClassRules,
  },
  {
    headerName: "Column type",
    colId: "columnType",
    field: "value",
    editable: true,
    type: "numericColumn",
    cellClassRules: validationCellClassRules,
  },
  {
    headerName: "Type and class",
    colId: "typeAndClass",
    field: "value",
    editable: true,
    type: "rightAligned",
    // A cellClass replaces the class the column type adds, so it's added back here
    cellClass: ["ag-right-aligned-cell", "editable-cell"],
    cellClassRules: validationCellClassRules,
  },
  {
    headerName: "Numeric cell",
    colId: "numericCell",
    field: "value",
    editable: true,
    type: "numericColumn",
    cellClass: ["numeric-cell", "editable-cell"],
    cellClassRules: validationCellClassRules,
  },
  {
    headerName: "Editable numeric",
    colId: "editableNumericCell",
    field: "value",
    editable: true,
    type: "numericColumn",
    cellClass: "editable-numeric-cell",
    cellClassRules: validationCellClassRules,
  },
];

const RightAlignedValidationGrid = ({
  enableRtl = false,
}: {
  enableRtl?: boolean;
}) => {
  return (
    <div className="ag-theme-salt" style={{ height: 500, width: 800 }}>
      <AgGridReact
        rowData={validationExampleData}
        columnDefs={rightAlignedValidationColumns}
        editType="fullRow"
        enableRtl={enableRtl}
        onFirstDataRendered={({ api }) => {
          // Editing the first row from its Status cell leaves the editors of the numeric columns unfocused
          api.startEditingCell({ rowIndex: 0, colKey: "status" });
        }}
      />
    </div>
  );
};

// The status adornment sits on the opposite side from the value, and an unfocused editor keeps the value's alignment.
async function expectRightAlignedValidation(
  canvasElement: HTMLElement,
  columnsWithValueOnLeft: string[],
) {
  const canvas = within(canvasElement);

  // Do findAll here so this will also work in `side-by-side` mode
  const grids = await canvas.findAllByRole("grid");

  for (const grid of grids) {
    for (const colId of rightAlignedColumnIds) {
      const valueOnLeft = columnsWithValueOnLeft.includes(colId);

      // Row 1 is a success row that isn't being edited
      const cell = await waitFor(() => {
        const element = grid.querySelector<HTMLElement>(
          `[row-index="1"] [col-id="${colId}"]`,
        );
        expect(element).toHaveClass("success-cell");
        return element!;
      });
      const adornmentLeft = Number.parseFloat(
        getComputedStyle(cell, "::after").left,
      );
      await expect(adornmentLeft < cell.clientWidth / 2).toBe(!valueOnLeft);
      const computed = getComputedStyle(cell);
      const leftPadding = Number.parseFloat(computed.paddingLeft);
      const rightPadding = Number.parseFloat(computed.paddingRight);
      await expect(valueOnLeft ? rightPadding : leftPadding).toBeGreaterThan(
        valueOnLeft ? leftPadding : rightPadding,
      );
      // The status background leaves the gap after the cell clear, as other cells do in a left-to-right grid
      if (cell.closest(".ag-ltr, .ag-rtl")?.classList.contains("ag-ltr")) {
        await expect(getComputedStyle(cell).backgroundClip).toBe("padding-box");
      }

      const input = await waitFor(() => {
        const element = grid.querySelector<HTMLInputElement>(
          `[row-index="0"] [col-id="${colId}"] .ag-cell-editor input`,
        );
        expect(element).toBeInTheDocument();
        return element!;
      });
      await expect(input).not.toHaveFocus();
      await expect(getComputedStyle(input).textAlign).toBe(
        valueOnLeft ? "left" : "right",
      );
    }
  }
}

export const CellValidationInRightAlignedColumns: StoryObj<
  typeof AgGridReact
> = () => {
  return <RightAlignedValidationGrid />;
};
CellValidationInRightAlignedColumns.play = async ({ canvasElement }) => {
  await expectRightAlignedValidation(canvasElement, []);
};

// AG Grid aligns its column types to the end, which is the left in a right-to-left grid.
// numeric-cell and editable-numeric-cell keep the value on the right.
export const CellValidationInRightAlignedColumnsRightToLeft: StoryObj<
  typeof AgGridReact
> = () => {
  return <RightAlignedValidationGrid enableRtl />;
};
CellValidationInRightAlignedColumnsRightToLeft.play = async ({
  canvasElement,
}) => {
  await expectRightAlignedValidation(canvasElement, [
    "columnType",
    "typeAndClass",
  ]);
};

// The outer direction class models the grid ancestor in a mixed-direction master/detail grid.
export const CellValidationInNestedRightAlignedColumns: StoryObj<
  typeof AgGridReact
> = () => (
  <>
    <div className="ag-ltr" data-testid="outer-ltr">
      <RightAlignedValidationGrid enableRtl />
    </div>
    <div className="ag-rtl" data-testid="outer-rtl">
      <RightAlignedValidationGrid />
    </div>
  </>
);
CellValidationInNestedRightAlignedColumns.play = async ({ canvasElement }) => {
  const canvas = within(canvasElement);
  for (const container of await canvas.findAllByTestId("outer-ltr")) {
    await expectRightAlignedValidation(container, [
      "columnType",
      "typeAndClass",
    ]);
  }
  for (const container of await canvas.findAllByTestId("outer-rtl")) {
    await expectRightAlignedValidation(container, []);
  }
};

// Pinned, editable, validation and custom colored cells side by side. Custom colors fill the gap, while validation backgrounds stay inside it.
const cellGapColumns: ColDef[] = [
  { headerName: "Currency", field: "currency", pinned: "left", width: 120 },
  ...validationCellExampleColumns
    .slice(0, 3)
    .map((column) => ({ ...column, width: 120 })),
  {
    headerName: "Min",
    field: "min",
    type: "numericColumn",
    cellClass: "numeric-cell",
    cellStyle: { backgroundColor: "var(--salt-category-1-subtle-background)" },
    width: 120,
  },
  {
    headerName: "Max",
    field: "max",
    type: "numericColumn",
    cellClass: "numeric-cell",
    cellStyle: { backgroundColor: "var(--salt-category-2-subtle-background)" },
    width: 120,
  },
];

// Every cell leaves a 1px gap after it, matching the Figma column separator slot, and the pinned column separator fills the gap. Neighboring custom colored cells stay continuous across the gap.
export const CellGaps: StoryObj<typeof AgGridReact> = () => {
  return (
    <div className="ag-theme-salt" style={{ height: 500, width: 800 }}>
      <AgGridReact
        rowData={validationExampleData}
        columnDefs={cellGapColumns}
      />
    </div>
  );
};
CellGaps.play = async ({ canvasElement }) => {
  const canvas = within(canvasElement);

  // Do findAll here so this will also work in `side-by-side` mode
  const grids = await canvas.findAllByRole("grid");

  for (const grid of grids) {
    // The focus ring of a read-only cell stays inside its gap
    const readOnlyCell = grid.querySelector<HTMLElement>(
      '[row-index="0"] [col-id="color"]',
    )!;

    await userEvent.click(readOnlyCell);

    await expect(readOnlyCell).toHaveClass("ag-cell-focus", "warning-cell");
  }
};

// The range selection background covers the gaps, so the range reads as one area.
export const CellGapsInRangeSelection: StoryObj<typeof AgGridReact> = () => {
  return (
    <div className="ag-theme-salt" style={{ height: 500, width: 800 }}>
      <AgGridReact
        rowData={validationExampleData}
        columnDefs={cellGapColumns}
        cellSelection
      />
    </div>
  );
};
CellGapsInRangeSelection.play = async ({ canvasElement }) => {
  const canvas = within(canvasElement);

  // Do findAll here so this will also work in `side-by-side` mode
  const grids = await canvas.findAllByRole("grid");

  for (const grid of grids) {
    const anchorCell = grid.querySelector<HTMLElement>(
      '[row-index="1"] [col-id="currency"]',
    )!;

    // Extend the range from the pinned column across every kind of cell
    await userEvent.click(anchorCell);
    await userEvent.keyboard(
      "{Shift>}{ArrowDown}{ArrowDown}{ArrowRight}{ArrowRight}{ArrowRight}{ArrowRight}{ArrowRight}{/Shift}",
    );

    await expect(
      grid.querySelector('[row-index="3"] [col-id="max"]'),
    ).toHaveClass("ag-cell-range-bottom", "ag-cell-range-right");
  }
};

// A single-row range exercises both horizontal borders, including the separator before the right-pinned columns.
export const CellGapsInRightPinnedRangeSelection: StoryObj<
  typeof AgGridReact
> = () => {
  return (
    <div className="ag-theme-salt" style={{ height: 500, width: 800 }}>
      <AgGridReact
        rowData={validationExampleData}
        columnDefs={cellGapColumns.map((column) => ({
          ...column,
          pinned:
            column.field === "min" || column.field === "max"
              ? "right"
              : column.pinned,
        }))}
        cellSelection
      />
    </div>
  );
};
CellGapsInRightPinnedRangeSelection.play = async ({ canvasElement }) => {
  const canvas = within(canvasElement);
  const grids = await canvas.findAllByRole("grid");

  for (const grid of grids) {
    const anchorCell = grid.querySelector<HTMLElement>(
      '[row-index="1"] [col-id="currency"]',
    )!;

    await userEvent.click(anchorCell);
    await userEvent.keyboard(
      "{Shift>}{ArrowRight}{ArrowRight}{ArrowRight}{ArrowRight}{ArrowRight}{/Shift}",
    );

    await expect(
      grid.querySelector('[row-index="1"] [col-id="min"]'),
    ).toHaveClass(
      "ag-cell-first-right-pinned",
      "ag-cell-range-top",
      "ag-cell-range-bottom",
    );
    await expect(
      grid.querySelector('[row-index="1"] [col-id="max"]'),
    ).toHaveClass(
      "ag-cell-range-top",
      "ag-cell-range-bottom",
      "ag-cell-range-right",
    );
  }
};

// The focused cell the range started from isn't tinted, so its own custom color fills the gap after it.
export const CellGapsInRangeSelectionFromRightPinned: StoryObj<
  typeof AgGridReact
> = () => {
  return (
    <div className="ag-theme-salt" style={{ height: 500, width: 800 }}>
      <AgGridReact
        rowData={validationExampleData}
        columnDefs={cellGapColumns.map((column) => ({
          ...column,
          pinned:
            column.field === "min" || column.field === "max"
              ? "right"
              : column.pinned,
        }))}
        cellSelection
      />
    </div>
  );
};
CellGapsInRangeSelectionFromRightPinned.play = async ({ canvasElement }) => {
  const canvas = within(canvasElement);
  const grids = await canvas.findAllByRole("grid");

  for (const grid of grids) {
    const anchorCell = grid.querySelector<HTMLElement>(
      '[row-index="1"] [col-id="min"]',
    )!;

    await userEvent.click(anchorCell);
    await userEvent.keyboard("{Shift>}{ArrowRight}{ArrowDown}{/Shift}");

    await expect(anchorCell).toHaveClass(
      "ag-cell-first-right-pinned",
      "ag-cell-focus",
      "ag-cell-range-top",
      "ag-cell-range-left",
    );
    await expect(
      grid.querySelector('[row-index="2"] [col-id="max"]'),
    ).toHaveClass("ag-cell-range-bottom", "ag-cell-range-right");
  }
};

// When the grid doesn't have focus, AG Grid colors the cell the range started from, so the gap after it is colored too.
export const CellGapsInBlurredRangeSelection: StoryObj<
  typeof AgGridReact
> = () => {
  return (
    <div className="ag-theme-salt" style={{ height: 500, width: 800 }}>
      <AgGridReact
        rowData={dataGridExampleData}
        columnDefs={dataGridExampleColumns}
        cellSelection
      />
    </div>
  );
};
CellGapsInBlurredRangeSelection.play = async ({ canvasElement }) => {
  const canvas = within(canvasElement);

  // Do findAll here so this will also work in `side-by-side` mode
  const grids = await canvas.findAllByRole("grid");

  for (const grid of grids) {
    const anchorCell = grid.querySelector<HTMLElement>(
      '[row-index="1"] [col-id="name"]',
    )!;

    await userEvent.click(anchorCell);
    await userEvent.keyboard(
      "{Shift>}{ArrowDown}{ArrowRight}{ArrowRight}{/Shift}",
    );
    (grid.ownerDocument.activeElement as HTMLElement | null)?.blur();

    await expect(anchorCell).toHaveClass(
      "ag-cell-focus",
      "ag-cell-range-selected",
    );
    await expect(grid.querySelector(".ag-has-focus")).toBeNull();
  }
};

const isColoredRow = ({ rowIndex }: CellClassParams) =>
  rowIndex === 1 || rowIndex === 2;

const coloredRowColumns: ColDef[] = [
  { headerName: "Name", field: "name", pinned: "left", width: 120 },
  { headerName: "Code", field: "code", width: 100 },
  {
    headerName: "Capital",
    field: "capital",
    width: 140,
    cellClassRules: { "error-cell": ({ rowIndex }) => rowIndex === 2 },
  },
  {
    headerName: "Population",
    field: "population",
    type: "numericColumn",
    editable: true,
    cellClass: ["numeric-cell", "editable-cell"],
    width: 140,
  },
  { headerName: "Date", field: "date", width: 120 },
  {
    headerName: "Rating",
    field: "rating",
    type: "numericColumn",
    cellClass: "numeric-cell",
    pinned: "right",
    width: 100,
  },
  { headerName: "Country", field: "country", pinned: "right", width: 100 },
];

// Rows colored with `cellStyle` stay continuous across the cell gaps, with the pinned column separators drawn over them, so
// they match the rows around them apart from their color.
export const CellGapsInColoredRows = () => {
  return (
    <div className="ag-theme-salt" style={{ height: 500, width: 800 }}>
      <AgGridReact
        autoSizeStrategy={undefined}
        rowData={dataGridExampleData}
        columnDefs={coloredRowColumns}
        defaultColDef={{
          cellStyle: (params) =>
            isColoredRow(params)
              ? {
                  backgroundColor: "var(--salt-category-3-subtle-background)",
                }
              : undefined,
        }}
      />
    </div>
  );
};

const rightPinnedScrollColumns: ColDef[] = [
  { headerName: "Name", field: "name", width: 160 },
  { headerName: "Code", field: "code", width: 160 },
  { headerName: "Capital", field: "capital", width: 160 },
  {
    headerName: "Population",
    field: "population",
    type: "numericColumn",
    cellClass: "numeric-cell",
    width: 160,
  },
  { headerName: "Date", field: "date", width: 160 },
  { headerName: "Country", field: "country", width: 160 },
  {
    headerName: "Actions",
    colId: "actions",
    valueGetter: () => "Edit",
    pinned: "right",
    width: 100,
  },
];

// The right-pinned column is the last visible column, so scrolled columns must not show above the vertical scrollbar.
// With overlay scrollbars, as in Chromatic, the header shows through the scrollbar spacer, so the last header's menu button stays visible.
export const RightPinnedColumnWithVerticalScroll = () => {
  return (
    <div className="ag-theme-salt" style={{ height: 500, width: 800 }}>
      <AgGridReact
        autoSizeStrategy={undefined}
        rowData={dataGridExampleData}
        columnDefs={rightPinnedScrollColumns}
        onFirstDataRendered={({ api }) => {
          api.ensureColumnVisible("code", "start");
        }}
      />
    </div>
  );
};

// AG Grid's own pagination panel. The Pagination example uses Salt components instead, so this covers the theme's paging panel styles.
export const NativePagination = () => {
  return (
    <div className="ag-theme-salt" style={{ height: 500, width: 800 }}>
      <AgGridReact
        rowData={dataGridExampleData}
        columnDefs={dataGridExampleColumns}
        pagination
        paginationPageSize={20}
        paginationPageSizeSelector={[20, 50, 100]}
      />
    </div>
  );
};

const columnDropChipColumns: ColDef[] = dataGridExampleColumns.map(
  (column) => ({
    ...column,
    enableRowGroup: true,
    rowGroup: column.field === "code" || column.field === "capital",
  }),
);
const columnDropChipsSideBar = {
  toolPanels: ["columns"],
  defaultToolPanel: "columns",
};

const ColumnDropChipsGrid = ({ pivotMode = false }) => {
  return (
    <div className="ag-theme-salt" style={{ height: 500, width: 800 }}>
      <AgGridReact
        rowData={dataGridExampleData}
        columnDefs={columnDropChipColumns}
        pivotMode={pivotMode}
        rowGroupPanelShow="always"
        sideBar={columnDropChipsSideBar}
      />
    </div>
  );
};

// Grouped columns show as chips in both the row group panel and the Row Groups drop zone of the columns tool panel.
export const ColumnDropChips = () => <ColumnDropChipsGrid />;

// Pivot Mode adds another drop zone; the column picker and every drop zone must remain usable when space is limited.
export const ColumnDropChipsInPivotMode: StoryObj<typeof AgGridReact> = () => {
  return <ColumnDropChipsGrid pivotMode />;
};
ColumnDropChipsInPivotMode.play = async ({ canvasElement }) => {
  const canvas = within(canvasElement);
  const pivotModeLabels = await canvas.findAllByText("Pivot Mode");

  for (const label of pivotModeLabels) {
    const panel = label.closest<HTMLElement>(".ag-column-panel")!;
    const pivotToggle = panel.querySelector<HTMLInputElement>(
      ".ag-pivot-mode-panel input",
    )!;

    await expect(pivotToggle).toBeChecked();

    const picker = panel.querySelector<HTMLElement>(".ag-column-select")!;
    const header = picker.querySelector<HTMLElement>(
      ".ag-column-select-header",
    )!;
    const list = picker.querySelector<HTMLElement>(".ag-column-select-list")!;

    // Visibility assertions alone do not detect the original zero-height, clipped picker.
    await expect(picker.getBoundingClientRect().height).toBeGreaterThan(
      header.getBoundingClientRect().height,
    );
    const search = within(picker).getByRole("textbox", {
      name: "Filter Columns Input",
    });
    await userEvent.type(search, "Capital");

    await waitFor(async () => {
      const column = within(picker).getByText("Capital");
      const row = column.closest<HTMLElement>(".ag-virtual-list-item")!;
      const rowBounds = row.getBoundingClientRect();
      const listBounds = list.getBoundingClientRect();

      await expect(rowBounds.height).toBeGreaterThan(0);
      await expect(listBounds.height).toBeGreaterThanOrEqual(rowBounds.height);
      await expect(rowBounds.top).toBeGreaterThanOrEqual(listBounds.top);
      await expect(rowBounds.bottom).toBeLessThanOrEqual(listBounds.bottom);
    });
    await userEvent.clear(search);

    // The last drop zone must be reachable even when it starts below the panel's viewport.
    panel.scrollTop = panel.scrollHeight;
    const lastDropZone = panel.querySelector<HTMLElement>(
      ".ag-column-drop-vertical-pivot",
    )!;
    await expect(panel).toBeInTheDocument();
    await expect(
      panel.querySelector(".ag-pivot-mode-panel input"),
    ).toBeChecked();
    await expect(lastDropZone.getBoundingClientRect().height).toBeGreaterThan(
      0,
    );
    await expect(
      lastDropZone.getBoundingClientRect().bottom,
    ).toBeLessThanOrEqual(panel.getBoundingClientRect().bottom);
    panel.scrollTop = 0;
  }
};

async function expectFirstRowHeight(container: HTMLElement, height: number) {
  await waitFor(() => {
    const row = container.querySelector<HTMLElement>(".ag-row[row-index='0']")!;
    expect(row).toBeInTheDocument();
    expect(row.getBoundingClientRect().height).toBe(height);
    expect(getComputedStyle(row.querySelector(".ag-cell")!).lineHeight).toBe(
      `${height - 1}px`,
    );
  });
}

const InfiniteScrollDensityGrid = () => {
  const [density, setDensity] = useState<Density>("high");

  return (
    <div data-testid="infinite-density-grid">
      <Button onClick={() => setDensity("touch")}>Touch density</Button>
      <SaltProvider density={density}>
        <InfiniteScroll />
      </SaltProvider>
    </div>
  );
};

export const InfiniteScrollDensityChange: StoryObj<typeof AgGridReact> = {
  render: () => <InfiniteScrollDensityGrid />,
};
InfiniteScrollDensityChange.play = async ({ canvasElement }) => {
  for (const container of await within(canvasElement).findAllByTestId(
    "infinite-density-grid",
  )) {
    await within(container).findAllByText("AL");
    await expectFirstRowHeight(container, 25);
    const gridRoot = container.querySelector(".ag-root-wrapper");

    await userEvent.click(
      within(container).getByRole("button", { name: "Touch density" }),
    );

    await expectFirstRowHeight(container, 61);
    // Changing density must resize the existing grid rather than discard its state.
    expect(container.querySelector(".ag-root-wrapper")).toBe(gridRoot);
  }
};

const CompactDensityGrid = () => {
  const density = useDensity();
  return (
    <div
      className={density === "high" ? "ag-theme-salt-compact" : "ag-theme-salt"}
      style={{ height: 500, width: 800 }}
    >
      <AgGridReact
        columnDefs={[{ field: "name" }]}
        rowData={[{ name: "Density row" }]}
      />
    </div>
  );
};

const NestedCompactDensityGrid = () => {
  const [density, setDensity] = useState<Density>("medium");
  return (
    <div data-testid="nested-compact-density-grid">
      <SaltProvider density="high">
        <Button onClick={() => setDensity("high")}>High density</Button>
        <SaltProvider density={density}>
          <CompactDensityGrid />
        </SaltProvider>
      </SaltProvider>
    </div>
  );
};

export const CompactUsesNearestDensity: StoryObj<typeof AgGridReact> = {
  render: () => <NestedCompactDensityGrid />,
};
CompactUsesNearestDensity.play = async ({ canvasElement }) => {
  for (const container of await within(canvasElement).findAllByTestId(
    "nested-compact-density-grid",
  )) {
    await expectFirstRowHeight(container, 37);
    await userEvent.click(
      within(container).getByRole("button", { name: "High density" }),
    );
    await expectFirstRowHeight(container, 21);
  }
};

export const CompactExampleOverridesOuterDensity: StoryObj<typeof AgGridReact> =
  {
    render: () => (
      <div data-testid="compact-example-density-grid">
        <SaltProvider density="medium">
          <HDCompact />
        </SaltProvider>
      </div>
    ),
  };
CompactExampleOverridesOuterDensity.play = async ({ canvasElement }) => {
  for (const container of await within(canvasElement).findAllByTestId(
    "compact-example-density-grid",
  )) {
    await expectFirstRowHeight(container, 21);
  }
};
