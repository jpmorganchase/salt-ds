import {
  Button,
  Checkbox,
  FormField,
  FormFieldLabel,
  Input,
  StackLayout,
  Tooltip,
} from "@salt-ds/core";
import { CloseIcon, UndoIcon } from "@salt-ds/icons";
import { useRef, useState } from "react";

const originalName = "Quarterly report";

export const ButtonAdornments = () => {
  const [name, setName] = useState(originalName);
  const [readOnly, setReadOnly] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  function updateName(value: string) {
    setName(value);
    inputRef.current?.focus();
  }

  return (
    <StackLayout style={{ width: "100%", maxWidth: 280 }}>
      <FormField readOnly={readOnly}>
        <FormFieldLabel>Report name</FormFieldLabel>
        <Input
          inputRef={inputRef}
          value={name}
          onChange={(event) => setName(event.currentTarget.value)}
          startAdornment={
            <Tooltip content="Restore original name">
              <Button
                appearance="transparent"
                aria-label="Restore original name"
                disabled={readOnly || name === originalName}
                onClick={() => updateName(originalName)}
              >
                <UndoIcon aria-hidden />
              </Button>
            </Tooltip>
          }
          endAdornment={
            <Tooltip content="Clear report name">
              <Button
                appearance="transparent"
                aria-label="Clear report name"
                disabled={readOnly || !name}
                onClick={() => updateName("")}
              >
                <CloseIcon aria-hidden />
              </Button>
            </Tooltip>
          }
        />
      </FormField>
      <Checkbox
        label="Make read-only"
        checked={readOnly}
        onChange={(event) => setReadOnly(event.currentTarget.checked)}
      />
    </StackLayout>
  );
};
