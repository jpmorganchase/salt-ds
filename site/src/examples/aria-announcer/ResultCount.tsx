import {
  FormField,
  FormFieldLabel,
  Input,
  StackLayout,
  Text,
  useAriaAnnouncer,
} from "@salt-ds/core";
import { type ReactElement, useEffect, useState } from "react";

const currencies = [
  "Australian dollar",
  "Brazilian real",
  "British pound",
  "Canadian dollar",
  "Euro",
  "Hong Kong dollar",
  "Japanese yen",
  "Swiss franc",
  "US dollar",
];

// Match from the start of any word, including queries spanning multiple words.
const filterCurrencies = (query: string) => {
  const normalized = query.trim().toLowerCase();
  return currencies.filter((currency) => {
    const label = currency.toLowerCase();
    return label.startsWith(normalized) || label.includes(` ${normalized}`);
  });
};

const describeCount = (count: number) => {
  if (count === 0) return "No currencies match";
  return count === 1 ? "1 currency" : `${count} currencies`;
};

export const ResultCount = (): ReactElement => {
  // Keep the initial list silent. Clearing a previous query is an update.
  const [query, setQuery] = useState<string>();
  const { announce } = useAriaAnnouncer();
  const matches = filterCurrencies(query ?? "");

  useEffect(() => {
    if (query === undefined) return;
    const timeout = window.setTimeout(() => {
      announce(describeCount(matches.length));
    }, 500);
    return () => window.clearTimeout(timeout);
  }, [announce, matches.length, query]);

  return (
    <StackLayout gap={1} style={{ width: 256 }}>
      <FormField>
        <FormFieldLabel>Filter currencies</FormFieldLabel>
        <Input
          value={query ?? ""}
          inputProps={{
            onChange: (event) => setQuery(event.currentTarget.value),
          }}
        />
      </FormField>
      <Text color="secondary">{describeCount(matches.length)}</Text>
      {matches.length > 0 && (
        <StackLayout as="ul" gap={0.5} style={{ margin: 0, padding: 0 }}>
          {matches.map((currency) => (
            <Text as="li" key={currency}>
              {currency}
            </Text>
          ))}
        </StackLayout>
      )}
    </StackLayout>
  );
};
