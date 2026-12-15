import { AdapterDayjs } from "@salt-ds/date-adapters/dayjs";
import { describe } from "vitest";
import {
  registerMultiselectTests,
  registerSingleTests,
} from "./calendar-single.suite";

describe("Calendar (single)", () => {
  registerSingleTests(new AdapterDayjs());
});

describe("Calendar (single, multiselect)", () => {
  registerMultiselectTests(new AdapterDayjs());
});
