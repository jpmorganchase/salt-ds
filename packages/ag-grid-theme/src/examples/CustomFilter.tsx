import { Button, FlowLayout, StackLayout } from "@salt-ds/core";
import type { GridApi } from "ag-grid-community";
import { AgGridReact, type AgGridReactProps } from "ag-grid-react";
import { useState } from "react";
import customFilterExampleColumns from "../dependencies/customFilterExampleColumns";
import dataGridExampleData from "../dependencies/dataGridExampleData";

const CustomFilter = (props: AgGridReactProps) => {
  const [savedFilters, setSavedFilters] = useState<string | null>(null);
  const [api, setApi] = useState<GridApi>();

  const handlePopGt100kClick = async () => {
    await api?.setColumnFilterModel("population", {
      type: "greaterThan",
      filter: 100000,
      filterTo: null,
    });

    api?.onFilterChanged();
  };

  const handlePopLt100kClick = async () => {
    await api?.setColumnFilterModel("population", {
      type: "lessThan",
      filter: 100000,
      filterTo: null,
    });

    api?.onFilterChanged();
  };

  const filterNewYork = async () => {
    await api?.setColumnFilterModel("name", {
      type: "equals",
      filter: "New York",
      filterTo: null,
    });

    api?.onFilterChanged();
  };

  const saveFilters = () => {
    if (api) {
      // This example only uses built-in, JSON-serializable filter models.
      setSavedFilters(JSON.stringify(api.getFilterModel()));
    }
  };

  const restoreFilters = () => {
    if (savedFilters !== null) {
      api?.setFilterModel(JSON.parse(savedFilters));
    }
  };

  const clearFilters = () => {
    api?.setFilterModel(null);
  };

  const discardSavedFilters = () => {
    setSavedFilters(null);
  };

  return (
    <StackLayout gap={4}>
      <FlowLayout gap={2}>
        <Button disabled={!api} onClick={handlePopGt100kClick}>
          Pop &gt; 100k
        </Button>
        <Button disabled={!api} onClick={handlePopLt100kClick}>
          Pop &lt; 100k
        </Button>
        <Button disabled={!api} onClick={filterNewYork}>
          New York
        </Button>
        <Button disabled={!api} onClick={saveFilters}>
          Save Filters
        </Button>
        <Button
          disabled={!api || savedFilters === null}
          onClick={restoreFilters}
        >
          Restore Saved Filters
        </Button>
        <Button disabled={!api} onClick={clearFilters}>
          Clear Filters
        </Button>
        <Button disabled={savedFilters === null} onClick={discardSavedFilters}>
          Discard Saved Filters
        </Button>
      </FlowLayout>

      <div className="ag-theme-salt" style={{ height: 500, width: 800 }}>
        <AgGridReact
          {...props}
          onGridReady={(event) => {
            setApi(event.api);
            props.onGridReady?.(event);
          }}
          defaultColDef={{ floatingFilter: true, filter: true }}
          columnDefs={customFilterExampleColumns}
          rowData={dataGridExampleData}
        />
      </div>
    </StackLayout>
  );
};

export default CustomFilter;
