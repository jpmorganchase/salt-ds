import { AdapterDayjs } from "@salt-ds/date-adapters/dayjs";
import { describe } from "vitest";
import {
  registerMultiselectTests,
  registerRangeTests,
} from "./calendar-range.suite";

describe("Calendar (range)", () => {
  registerRangeTests(new AdapterDayjs());
});

describe("Calendar (range, multiselect)", () => {
  registerMultiselectTests(new AdapterDayjs());
});
