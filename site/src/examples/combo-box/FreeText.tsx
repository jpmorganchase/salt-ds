import { ComboBox, Option } from "@salt-ds/core";
import {
  type ChangeEvent,
  type ReactElement,
  type SyntheticEvent,
  useState,
} from "react";
import { shortColorData } from "./exampleData";

export const FreeText = (): ReactElement => {
  const [value, setValue] = useState("");
  const [selectedValues, setSelectedValues] = useState<string[]>([]);

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value;
    setValue(value);
  };

  const handleSelectionChange = (
    _event: SyntheticEvent,
    newSelected: string[],
  ) => {
    setSelectedValues(newSelected);
    setValue("");
  };

  const options = Array.from(new Set(shortColorData.concat(selectedValues)));

  return (
    <ComboBox
      multiselect
      onChange={handleChange}
      inputProps={{ "aria-label": "Colors", "aria-autocomplete": "list" }}
      onSelectionChange={handleSelectionChange}
      value={value}
      style={{ width: "266px" }}
      onBlur={() => {
        setValue("");
      }}
    >
      {options
        .filter((color) =>
          color.toLowerCase().includes(value.trim().toLowerCase()),
        )
        .map((color) => (
          <Option value={color} key={color} />
        ))}
      {value && !options.includes(value) && (
        <Option value={value} key={value}>
          Add &quot;{value}&quot;
        </Option>
      )}
    </ComboBox>
  );
};
