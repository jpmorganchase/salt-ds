import {
  FormField,
  FormFieldHelperText,
  FormFieldLabel,
  Input,
  StackLayout,
} from "@salt-ds/core";
import { type ReactElement, useState } from "react";

export const Validation = (): ReactElement => {
  const [emailError, setEmailError] = useState(true);
  const [nameWarning, setNameWarning] = useState(true);
  const [usernameAvailable, setUsernameAvailable] = useState(true);

  return (
    <StackLayout style={{ width: "100%", maxWidth: 320 }}>
      <FormField validationStatus={emailError ? "error" : undefined}>
        <FormFieldLabel>Email address</FormFieldLabel>
        <Input
          defaultValue="alex@"
          inputProps={{
            type: "email",
            "aria-invalid": emailError || undefined,
          }}
          onChange={(event) =>
            setEmailError(event.currentTarget.validity.typeMismatch)
          }
        />
        {emailError && (
          <FormFieldHelperText>
            Enter an email address like alex@example.com.
          </FormFieldHelperText>
        )}
      </FormField>
      <FormField validationStatus={nameWarning ? "warning" : undefined}>
        <FormFieldLabel>Display name</FormFieldLabel>
        <Input defaultValue="Alex" onChange={() => setNameWarning(false)} />
        {nameWarning && (
          <FormFieldHelperText>
            Another user has this name. Consider adding your last name.
          </FormFieldHelperText>
        )}
      </FormField>
      <FormField validationStatus={usernameAvailable ? "success" : undefined}>
        <FormFieldLabel>Username</FormFieldLabel>
        <Input
          defaultValue="alex.chen"
          onChange={() => setUsernameAvailable(false)}
        />
        {usernameAvailable && (
          <FormFieldHelperText>This username is available.</FormFieldHelperText>
        )}
      </FormField>
    </StackLayout>
  );
};
