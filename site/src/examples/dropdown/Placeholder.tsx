import { Dropdown, FormField, FormFieldLabel, Option } from "@salt-ds/core";
import { shortColorData } from "./exampleData";

export const Placeholder = () => {
  return (
    <FormField style={{ width: "266px" }}>
      <FormFieldLabel>Color</FormFieldLabel>
      <Dropdown placeholder="Choose a color">
        {shortColorData.map((color) => (
          <Option value={color} key={color} />
        ))}
      </Dropdown>
    </FormField>
  );
};
