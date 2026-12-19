import { Dropdown, FormField, FormFieldLabel, Option } from "@salt-ds/core";
import { type LargeCity, largestCities } from "./exampleData";

/**
 * type LargeCity = {
 *   name: string;
 *   countryCode: CountryCode;
 * }
 */

export const ObjectValues = () => {
  return (
    <FormField style={{ width: "266px" }}>
      <FormFieldLabel>City</FormFieldLabel>
      <Dropdown<LargeCity> valueToString={(city) => city.name}>
        {largestCities.map((city) => (
          <Option value={city} key={city.name} />
        ))}
      </Dropdown>
    </FormField>
  );
};
