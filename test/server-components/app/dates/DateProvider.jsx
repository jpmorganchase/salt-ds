"use client";

import { AdapterDateFnsTZ } from "@salt-ds/date-adapters/date-fns-tz";
import { LocalizationProvider } from "@salt-ds/date-components";

// The date adapter is a class, which Server Components can't pass to Client
// Components, so the provider is set up in a Client Component.
export function DateProvider({ children }) {
  return (
    <LocalizationProvider DateAdapter={AdapterDateFnsTZ}>
      {children}
    </LocalizationProvider>
  );
}
