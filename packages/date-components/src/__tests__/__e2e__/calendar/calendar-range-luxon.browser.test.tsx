import { AdapterLuxon } from "@salt-ds/date-adapters/luxon";
import { describe } from "vitest";
import {
  registerMultiselectTests,
  registerRangeTests,
} from "./calendar-range.suite";

describe("Calendar (range)", () => {
  registerRangeTests(new AdapterLuxon());
});

describe("Calendar (range, multiselect)", () => {
  registerMultiselectTests(new AdapterLuxon());
});
