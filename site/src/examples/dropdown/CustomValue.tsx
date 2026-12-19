import { Dropdown, FormField, FormFieldLabel, Option } from "@salt-ds/core";
import { useState } from "react";
import { shortColorData } from "./exampleData";

export const CustomValue = () => {
  const [selected, setSelected] = useState<string[]>([]);

  return (
    <FormField style={{ width: "266px" }}>
      <FormFieldLabel>Colors</FormFieldLabel>
      <Dropdown
        multiselect
        selected={selected}
        onSelectionChange={(_event, colors) => setSelected(colors)}
        value={
          selected.length > 1 ? `${selected.length} colors selected` : undefined
        }
      >
        {shortColorData.map((color) => (
          <Option value={color} key={color} />
        ))}
      </Dropdown>
    </FormField>
  );
};
