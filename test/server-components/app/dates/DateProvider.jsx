"use client";

import { AdapterDateFnsTZ } from "@salt-ds/date-adapters/date-fns-tz";
import { LocalizationProvider } from "@salt-ds/date-components";
import { useEffect, useState } from "react";

// The clock is fixed for prerendering and hydration, rather than depending on
// whether CI and the browser happen to be on the same calendar day.
function createAdapter(instant) {
  return class extends AdapterDateFnsTZ {
    now(timezone) {
      return this.date(instant, timezone);
    }
  };
}

const adapters = {
  boundary: createAdapter("2026-12-01T00:30:00Z"),
  sameMonth: createAdapter("2026-12-15T00:30:00Z"),
};

// The date adapter is a class, which Server Components can't pass to Client
// Components, so the provider is set up in a Client Component.
export function DateProvider({ testCase, children }) {
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);

  return (
    <div data-case={testCase} data-hydrated={hydrated}>
      <LocalizationProvider DateAdapter={adapters[testCase]}>
        {children}
      </LocalizationProvider>
    </div>
  );
}
