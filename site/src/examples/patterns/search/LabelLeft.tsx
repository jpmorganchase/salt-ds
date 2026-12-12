import {
  Button,
  FormField,
  FormFieldHelperText,
  FormFieldLabel,
  Input,
} from "@salt-ds/core";
import { CloseIcon, SearchIcon } from "@salt-ds/icons";
import { type ChangeEventHandler, useRef, useState } from "react";

export const LabelLeft = () => {
  const [value, setValue] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const handleChange: ChangeEventHandler<HTMLInputElement> = (event) => {
    const newValue = event.target.value;
    setValue(newValue);
  };

  const handleClear = () => {
    setValue("");
    inputRef.current?.focus(); // focus goes back to input
  };

  return (
    <FormField labelPlacement="left">
      <FormFieldLabel>Find a page</FormFieldLabel>
      <Input
        inputRef={inputRef}
        startAdornment={<SearchIcon />}
        endAdornment={
          value && (
            <Button
              onClick={handleClear}
              aria-label="Clear input"
              appearance="transparent"
            >
              <CloseIcon aria-hidden />
            </Button>
          )
        }
        value={value}
        onChange={handleChange}
        style={{ width: 200 }}
      />
      <FormFieldHelperText>Enter part of a page title.</FormFieldHelperText>
    </FormField>
  );
};
