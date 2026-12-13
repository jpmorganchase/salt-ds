import { useTheme } from "@salt-ds/core";
import type { ColDef } from "ag-grid-community";
import { AgGridReact } from "ag-grid-react";
import { defaultData } from "./data";

const columnDefs: ColDef<(typeof defaultData)[number]>[] = [
  { field: "name", pinned: "left" },
  { field: "capital" },
  { field: "population", type: "numericColumn" },
];

const rowHighlight = "var(--salt-category-3-background)";

export const RowColoration = () => {
  const { mode } = useTheme();

  return (
    <div
      className={`ag-theme-salt-${mode}`}
      style={{ height: 500, width: "100%" }}
    >
      <AgGridReact
        theme="legacy"
        autoSizeStrategy={{ type: "fitGridWidth" }}
        columnDefs={columnDefs}
        rowData={defaultData}
        rowSelection={{ mode: "multiRow", enableClickSelection: true }}
        getRowStyle={({ data }) =>
          data?.code === "AK" || data?.code === "AZ"
            ? {
                "--ag-background-color": rowHighlight,
                "--ag-data-background-color": rowHighlight,
                "--ag-odd-row-background-color": rowHighlight,
              }
            : undefined
        }
      />
    </div>
  );
};
