import { FormField, FormFieldLabel, Input } from "@salt-ds/core";
import { useState } from "react";

export const Controlled = () => {
  const [name, setName] = useState("Annual review");

  return (
    <FormField style={{ width: "100%", maxWidth: 256 }}>
      <FormFieldLabel>Project name</FormFieldLabel>
      <Input
        value={name}
        onChange={(event) => setName(event.currentTarget.value)}
      />
    </FormField>
  );
};
