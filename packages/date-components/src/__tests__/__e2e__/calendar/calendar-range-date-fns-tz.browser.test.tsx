import { AdapterDateFnsTZ } from "@salt-ds/date-adapters/date-fns-tz";
import { describe } from "vitest";
import {
  registerMultiselectTests,
  registerRangeTests,
} from "./calendar-range.suite";

describe("Calendar (range)", () => {
  registerRangeTests(new AdapterDateFnsTZ());
});

describe("Calendar (range, multiselect)", () => {
  registerMultiselectTests(new AdapterDateFnsTZ());
});
