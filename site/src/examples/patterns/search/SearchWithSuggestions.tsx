import {
  Button,
  ComboBox,
  FormField,
  FormFieldLabel,
  Option,
  StackLayout,
} from "@salt-ds/core";
import { type ChangeEvent, useState } from "react";

const pages = ["Cash balances", "Cash movements", "Trade history"];

export const SearchWithSuggestions = () => {
  const [query, setQuery] = useState("");
  const [result, setResult] = useState("");
  const suggestions = pages.filter((page) =>
    page.toLowerCase().includes(query.trim().toLowerCase()),
  );

  return (
    <StackLayout
      as="form"
      style={{ width: "21rem", maxWidth: "100%" }}
      gap={1}
      onSubmit={(event) => {
        event.preventDefault();
        if (query.trim()) {
          setResult(`Searched for “${query.trim()}”`);
        }
      }}
    >
      <StackLayout direction="row" align="end" gap={1}>
        <FormField>
          <FormFieldLabel>Find a page</FormFieldLabel>
          <ComboBox
            value={query}
            onChange={(event: ChangeEvent<HTMLInputElement>) => {
              setQuery(event.target.value);
              setResult("");
            }}
            inputProps={{ "aria-autocomplete": "list" }}
            selectOnTab={false}
            selected={[]}
            onSelectionChange={(_event, [page]) => {
              if (page) {
                setResult(`Opened ${page}`);
              }
            }}
          >
            {suggestions.map((page) => (
              <Option key={page} value={page} />
            ))}
          </ComboBox>
        </FormField>
        <Button type="submit" disabled={!query.trim()}>
          Search
        </Button>
      </StackLayout>
      <output>{result}</output>
    </StackLayout>
  );
};
