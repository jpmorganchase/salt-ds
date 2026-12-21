import { Button, Table, TableContainer, TBody, TD, TR } from "@salt-ds/core";
import { composeStories } from "@storybook/react-vite";
import { useState } from "react";
import { describe, expect, it } from "vitest";
import { page, userEvent } from "vitest/browser";
import { checkAccessibility } from "~browser-test-utils/accessibility";
import { renderWithSalt } from "~browser-test-utils/render";
import * as tableStories from "~stories/table/table.stories";

const composedStories = composeStories(tableStories);
const {
  Primary,
  ColumnHeaders,
  ScrollableVertically,
  ScrollableAriaLabelTable,
  ScrollableExternalLabelTable,
  ScrollableIdOverride,
  ScrollableAriaLabelledByOverride,
  ScrollableContainerAriaLabelOverride,
} = composedStories;

async function expectFocusableRegion(name: string) {
  await expect.element(page.getByRole("table", { name })).toBeVisible();
  const region = page.getByRole("region", { name });
  await expect.element(region).toBeVisible();
  await expect.element(region).toHaveAttribute("tabindex", "0");
  await userEvent.tab();
  await expect.element(region).toHaveFocus();
}

describe("GIVEN a Table", () => {
  checkAccessibility(composedStories);
});

describe("GIVEN a Table inside a TableContainer", () => {
  it("becomes a named focusable region when rows are added", async () => {
    function GrowingTable() {
      const [rows, setRows] = useState(2);
      return (
        <>
          <Button onClick={() => setRows(40)}>Add rows</Button>
          <TableContainer style={{ height: 200 }}>
            <Table aria-label="Orders">
              <TBody>
                {Array.from(
                  { length: rows },
                  (_, index) => `Order ${index + 1}`,
                ).map((order) => (
                  <TR key={order}>
                    <TD>{order}</TD>
                  </TR>
                ))}
              </TBody>
            </Table>
          </TableContainer>
        </>
      );
    }

    await renderWithSalt(<GrowingTable />);
    await expect.element(page.getByRole("region")).not.toBeInTheDocument();
    await page.getByRole("button", { name: "Add rows" }).click();
    await expectFocusableRegion("Orders");
  });

  it("is a named focusable region when vertically scrollable", async () => {
    await renderWithSalt(<ScrollableVertically />);
    await expectFocusableRegion("Scrollable vertically");
  });

  it("uses its caption as the scrollable region name", async () => {
    await renderWithSalt(<Primary />);
    await expectFocusableRegion("Sample data table");
  });

  it("uses aria-label as the scrollable region name", async () => {
    await renderWithSalt(<ScrollableAriaLabelTable />);
    await expectFocusableRegion("Aria Label Table");
  });

  it("uses aria-labelledby as the scrollable region name", async () => {
    await renderWithSalt(<ScrollableExternalLabelTable />);
    await expectFocusableRegion("External Table Name");
  });

  it("is not a region or a tab stop when it does not scroll", async () => {
    await renderWithSalt(<ColumnHeaders />);
    await expect
      .element(page.getByRole("table", { name: "Column headers" }))
      .toBeVisible();
    await expect.element(page.getByRole("region")).toHaveLength(0);
    const container = page.getByTestId("non-scrollable-container");
    await expect.element(container).toBeVisible();
    await expect.element(container).toHaveAttribute("tabindex", "-1");
    await expect.element(container).not.toHaveAttribute("role");
    await expect.element(container).not.toHaveAttribute("aria-labelledby");
    await expect.element(container).not.toHaveAttribute("aria-label");
    await userEvent.tab();
    await expect.element(container).not.toHaveFocus();
  });

  it("prioritizes a user-provided table id", async () => {
    await renderWithSalt(<ScrollableIdOverride />);
    await expect
      .element(page.getByRole("table", { name: "Caption Name" }))
      .toHaveAttribute("id", "user-provided-id");
    const region = page.getByRole("region", { name: "Caption Name" });
    await expect.element(region).toBeVisible();
    await userEvent.tab();
    await expect.element(region).toHaveFocus();
  });

  it("prioritizes user-provided aria-labelledby on the container", async () => {
    await renderWithSalt(<ScrollableAriaLabelledByOverride />);
    await expect
      .element(page.getByRole("table", { name: "External Table Name" }))
      .toBeVisible();
    const region = page.getByRole("region", {
      name: "External Table Container Name",
    });
    await expect
      .element(region)
      .toHaveAttribute("aria-labelledby", "user-provided-aria-labelledby");
    await userEvent.tab();
    await expect.element(region).toHaveFocus();
  });

  it("prioritizes user-provided aria-label on the container", async () => {
    await renderWithSalt(<ScrollableContainerAriaLabelOverride />);
    await expect
      .element(page.getByRole("table", { name: "Caption Name" }))
      .toBeVisible();
    const region = page.getByRole("region", {
      name: "User Provided Aria Label",
    });
    await expect
      .element(region)
      .toHaveAttribute("aria-label", "User Provided Aria Label");
    await userEvent.tab();
    await expect.element(region).toHaveFocus();
  });
});
