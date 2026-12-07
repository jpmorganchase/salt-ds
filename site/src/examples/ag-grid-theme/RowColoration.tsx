import type { ColDef } from "ag-grid-community";
import { AgGridReact } from "ag-grid-react";
import { defaultData } from "./data";
import { useAgGridHelpers } from "./useAgGridHelpers";

const columnDefs: ColDef<(typeof defaultData)[number]>[] = [
  { field: "name", pinned: "left" },
  { field: "capital" },
  { field: "population", type: "numericColumn" },
];

const rowHighlight = "var(--salt-category-3-subtle-background)";

export const RowColoration = () => {
  const { containerProps, agGridProps } = useAgGridHelpers();

  return (
    <div {...containerProps}>
      <AgGridReact
        {...agGridProps}
        columnDefs={columnDefs}
        rowData={defaultData}
        rowSelection={{ mode: "multiRow", enableClickSelection: true }}
        getRowStyle={({ data }) =>
          data?.code === "AK" || data?.code === "AZ"
            ? {
                "--ag-data-background-color": rowHighlight,
                "--ag-odd-row-background-color": rowHighlight,
              }
            : undefined
        }
      />
    </div>
  );
};
