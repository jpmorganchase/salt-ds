import { AdapterMoment } from "@salt-ds/date-adapters/moment";
import { describe } from "vitest";
import {
  registerMultiselectTests,
  registerRangeTests,
} from "./calendar-range.suite";

describe("Calendar (range)", () => {
  registerRangeTests(new AdapterMoment());
});

describe("Calendar (range, multiselect)", () => {
  registerMultiselectTests(new AdapterMoment());
});
