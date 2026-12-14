import { StackLayout, useTheme } from "@salt-ds/core";
import { AgGridReact } from "ag-grid-react";
import { clsx } from "clsx";
import dataGridExampleColumns from "../src/dependencies/dataGridExampleColumns";
import dataGridExampleData from "../src/dependencies/dataGridExampleData";

import "./ZebraSurfaces.css";

const zebraSurfacesSideBar = {
  toolPanels: ["columns", "filters"],
  defaultToolPanel: "columns",
};

const ZebraSurfacesGrid = ({
  variant,
  rowData,
}: {
  variant?: "secondary" | "tertiary";
  rowData: typeof dataGridExampleData;
}) => {
  const { mode } = useTheme();
  return (
    <div
      className={clsx(
        `ag-theme-salt-${mode}`,
        variant && `ag-theme-salt-variant-${variant}`,
        "ag-theme-salt-variant-zebra",
      )}
      style={{ width: 800, height: 300 }}
    >
      <AgGridReact
        theme="legacy"
        autoSizeStrategy={{ type: "fitGridWidth" }}
        rowData={rowData}
        rowClassRules={{
          "important-row": ({ data }) => data?.code === "AZ",
        }}
        columnDefs={dataGridExampleColumns}
        defaultColDef={{
          // Text filters have editable floating filter inputs, unlike the read-only set filter
          filter: "agTextColumnFilter",
          floatingFilter: true,
        }}
        pagination
        sideBar={zebraSurfacesSideBar}
      />
    </div>
  );
};

// Zebra variants only stripe the rows. The grid frame, pagination panel, side bar, floating filter inputs, the space
// below the last row and an empty grid keep the variant background.
export const ZebraSurfaces = () => {
  const rowData = dataGridExampleData.slice(0, 3);

  return (
    <StackLayout>
      <ZebraSurfacesGrid rowData={rowData} />
      <ZebraSurfacesGrid variant="secondary" rowData={rowData} />
      <ZebraSurfacesGrid variant="tertiary" rowData={rowData} />
      <ZebraSurfacesGrid rowData={[]} />
    </StackLayout>
  );
};
