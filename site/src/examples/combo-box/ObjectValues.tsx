import { ComboBox, Option } from "@salt-ds/core";
import { type ChangeEvent, type ReactElement, useState } from "react";
import { type CityWithCountry, citiesWithCountries } from "./exampleData";

const cityLabel = (city: CityWithCountry) => `${city.value} (${city.country})`;

export const ObjectValues = (): ReactElement => {
  const [text, setText] = useState("");

  return (
    <ComboBox<CityWithCountry>
      inputProps={{ "aria-label": "City", "aria-autocomplete": "list" }}
      valueToString={cityLabel}
      value={text}
      onChange={(event: ChangeEvent<HTMLInputElement>) =>
        setText(event.target.value)
      }
      onSelectionChange={(_event, [city]) =>
        setText(city ? cityLabel(city) : "")
      }
      style={{ width: "266px" }}
    >
      {citiesWithCountries
        .filter((city) =>
          cityLabel(city).toLowerCase().includes(text.trim().toLowerCase()),
        )
        .map((city) => (
          <Option key={cityLabel(city)} value={city} />
        ))}
    </ComboBox>
  );
};
