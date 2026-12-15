import { AdapterMoment } from "@salt-ds/date-adapters/moment";
import { describe } from "vitest";
import {
  registerMultiselectTests,
  registerSingleTests,
} from "./calendar-single.suite";

describe("Calendar (single)", () => {
  registerSingleTests(new AdapterMoment());
});

describe("Calendar (single, multiselect)", () => {
  registerMultiselectTests(new AdapterMoment());
});
