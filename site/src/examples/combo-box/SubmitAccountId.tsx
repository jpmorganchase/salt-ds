import {
  Button,
  ComboBox,
  FormField,
  FormFieldLabel,
  Option,
  StackLayout,
} from "@salt-ds/core";
import { type ChangeEvent, type ReactElement, useState } from "react";

type Account = { id: string; name: string };

const accounts: Account[] = [
  { id: "A17", name: "Operating account" },
  { id: "B25", name: "Operating account" },
  { id: "C32", name: "Reserve account" },
];

const accountLabel = (account: Account) => `${account.name} (${account.id})`;

export const SubmitAccountId = (): ReactElement => {
  const [text, setText] = useState("");
  const [selected, setSelected] = useState<Account[]>([]);
  const [result, setResult] = useState("");

  return (
    <StackLayout
      as="form"
      style={{ width: "18rem", maxWidth: "100%" }}
      gap={1}
      onSubmit={(event) => {
        event.preventDefault();
        const accountId = new FormData(event.currentTarget).get("accountId");
        if (accountId) {
          setResult(`Submitted account ID ${accountId}`);
        }
      }}
    >
      <FormField>
        <FormFieldLabel>Account</FormFieldLabel>
        <ComboBox<Account>
          value={text}
          selected={selected}
          selectOnTab={false}
          valueToString={accountLabel}
          inputProps={{ "aria-autocomplete": "list" }}
          onChange={(event: ChangeEvent<HTMLInputElement>) => {
            setText(event.target.value);
            setSelected([]);
            setResult("");
          }}
          onSelectionChange={(_event, selection) => {
            setSelected(selection);
            setText(selection.length ? accountLabel(selection[0]) : "");
            setResult("");
          }}
        >
          {accounts
            .filter((account) =>
              accountLabel(account)
                .toLowerCase()
                .includes(text.trim().toLowerCase()),
            )
            .map((account) => (
              <Option key={account.id} value={account} />
            ))}
        </ComboBox>
      </FormField>
      {selected.length > 0 && (
        <input type="hidden" name="accountId" value={selected[0].id} />
      )}
      <Button type="submit" disabled={!selected.length}>
        Submit
      </Button>
      <output>{result}</output>
    </StackLayout>
  );
};
