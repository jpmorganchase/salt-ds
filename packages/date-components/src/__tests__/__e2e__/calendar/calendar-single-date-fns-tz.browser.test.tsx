import { AdapterDateFnsTZ } from "@salt-ds/date-adapters/date-fns-tz";
import { describe } from "vitest";
import {
  registerMultiselectTests,
  registerSingleTests,
} from "./calendar-single.suite";

describe("Calendar (single)", () => {
  registerSingleTests(new AdapterDateFnsTZ());
});

describe("Calendar (single, multiselect)", () => {
  registerMultiselectTests(new AdapterDateFnsTZ());
});
