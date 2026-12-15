import { AdapterLuxon } from "@salt-ds/date-adapters/luxon";
import { describe } from "vitest";
import {
  registerMultiselectTests,
  registerSingleTests,
} from "./calendar-single.suite";

describe("Calendar (single)", () => {
  registerSingleTests(new AdapterLuxon());
});

describe("Calendar (single, multiselect)", () => {
  registerMultiselectTests(new AdapterLuxon());
});
